import { db } from "./db";
import type { CandidatoDetalhe, CandidatoResumo, EleicaoDetalhe, Filtros } from "./types";

/** Lista candidatos (uma linha por pessoa/CPF), com a candidatura mais
 * recente como resumo, aplicando os filtros de busca. */
export function listarCandidatos(filtros: Filtros): CandidatoResumo[] {
  const where: string[] = [];
  const params: Record<string, unknown> = {};

  if (filtros.q) {
    where.push("(pe.nm_candidato LIKE @q OR c.nm_urna_candidato LIKE @q)");
    params.q = `%${filtros.q}%`;
  }
  if (filtros.cargo) {
    where.push("c.ds_cargo = @cargo");
    params.cargo = filtros.cargo;
  }
  if (filtros.uf) {
    where.push("c.sg_uf = @uf");
    params.uf = filtros.uf;
  }
  if (filtros.partido) {
    where.push("c.sg_partido = @partido");
    params.partido = filtros.partido;
  }
  if (filtros.ano) {
    where.push(
      "pe.nr_cpf_candidato IN (SELECT nr_cpf_candidato FROM candidatura WHERE ano_eleicao = @ano)"
    );
    params.ano = filtros.ano;
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  // Para cada pessoa, pega a candidatura de maior ano_eleicao (a "mais recente").
  const rows = db
    .prepare(
      `
      SELECT pe.nr_cpf_candidato AS cpf, pe.nm_candidato AS nome,
             c.nm_urna_candidato AS urna, c.ds_cargo AS cargo, c.sg_uf AS uf,
             c.sg_partido AS partido, p.nm_partido AS nmPartido, c.nr_candidato AS numero,
             c.ds_sit_tot_turno AS situacao, c.ano_eleicao AS anoMaisRecente,
             COALESCE((SELECT SUM(vr_bem_candidato) FROM bem WHERE sq_candidato = c.sq_candidato), 0) AS patrimonioMaisRecente
      FROM pessoa pe
      JOIN candidatura c ON c.sq_candidato = (
        SELECT c2.sq_candidato FROM candidatura c2
        WHERE c2.nr_cpf_candidato = pe.nr_cpf_candidato
        ORDER BY c2.ano_eleicao DESC LIMIT 1
      )
      JOIN partido p ON p.sg_partido = c.sg_partido
      ${whereSql}
      ORDER BY pe.nm_candidato ASC
      `
    )
    .all(params) as CandidatoResumo[];

  return rows;
}

export function listarFiltrosDisponiveis() {
  const cargos = db.prepare(`SELECT DISTINCT ds_cargo FROM candidatura ORDER BY ds_cargo`).all() as Array<{
    ds_cargo: string;
  }>;
  const ufs = db.prepare(`SELECT DISTINCT sg_uf FROM candidatura ORDER BY sg_uf`).all() as Array<{ sg_uf: string }>;
  const partidos = db
    .prepare(`SELECT sg_partido, nm_partido FROM partido ORDER BY sg_partido`)
    .all() as Array<{ sg_partido: string; nm_partido: string }>;
  const anos = db
    .prepare(`SELECT DISTINCT ano_eleicao FROM candidatura ORDER BY ano_eleicao DESC`)
    .all() as Array<{ ano_eleicao: number }>;

  return {
    cargos: cargos.map((c) => c.ds_cargo),
    ufs: ufs.map((u) => u.sg_uf),
    partidos: partidos,
    anos: anos.map((a) => a.ano_eleicao),
  };
}

export function buscarCandidatoPorCpf(cpf: string): CandidatoDetalhe | null {
  const pessoa = db
    .prepare(
      `SELECT nr_cpf_candidato AS cpf, nm_candidato AS nome, ds_genero AS genero,
              ds_grau_instrucao AS grauInstrucao, ds_ocupacao AS ocupacao, dt_nascimento AS nascimento
       FROM pessoa WHERE nr_cpf_candidato = ?`
    )
    .get(cpf) as CandidatoDetalhe | undefined;

  if (!pessoa) return null;

  const candidaturas = db
    .prepare(
      `SELECT c.sq_candidato AS sqCandidato, c.ano_eleicao AS ano, c.ds_cargo AS cargo, c.sg_uf AS uf,
              c.sg_partido AS partido, p.nm_partido AS nmPartido, c.nr_candidato AS numero,
              c.ds_situacao_candidatura AS situacaoCandidatura, c.ds_sit_tot_turno AS situacaoTotalizacao
       FROM candidatura c
       JOIN partido p ON p.sg_partido = c.sg_partido
       WHERE c.nr_cpf_candidato = ?
       ORDER BY c.ano_eleicao ASC`
    )
    .all(cpf) as Array<Omit<EleicaoDetalhe, "totalPatrimonio" | "totalReceitas" | "totalDespesas" | "bens" | "receitas" | "despesas">>;

  const eleicoes: EleicaoDetalhe[] = candidaturas.map((c) => {
    const bens = db
      .prepare(
        `SELECT id, ds_tipo_bem_candidato AS descricaoTipo, ds_bem_candidato AS descricao,
                vr_bem_candidato AS valor, dt_registro AS data
         FROM bem WHERE sq_candidato = ? ORDER BY nr_ordem_bem_candidato ASC`
      )
      .all(c.sqCandidato) as EleicaoDetalhe["bens"];

    const receitas = db
      .prepare(
        `SELECT sq_receita AS id, ds_fonte_receita AS fonte, nm_doador AS doador, vr_receita AS valor, dt_receita AS data
         FROM receita WHERE sq_candidato = ? ORDER BY dt_receita ASC`
      )
      .all(c.sqCandidato) as EleicaoDetalhe["receitas"];

    const despesas = db
      .prepare(
        `SELECT sq_despesa AS id, ds_tipo_despesa AS tipo, nm_fornecedor AS fornecedor, vr_despesa AS valor, dt_despesa AS data
         FROM despesa WHERE sq_candidato = ? ORDER BY dt_despesa ASC`
      )
      .all(c.sqCandidato) as EleicaoDetalhe["despesas"];

    return {
      ...c,
      totalPatrimonio: bens.reduce((s, b) => s + b.valor, 0),
      totalReceitas: receitas.reduce((s, r) => s + r.valor, 0),
      totalDespesas: despesas.reduce((s, d) => s + d.valor, 0),
      bens,
      receitas,
      despesas,
    };
  });

  return { ...pessoa, eleicoes };
}
