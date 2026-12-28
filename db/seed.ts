/**
 * Popula o banco SQLite de desenvolvimento com o dataset fictício
 * (db/seed-data.ts), gerando itens individuais de bens, receitas e despesas
 * a partir dos totais anuais — para que as telas de detalhe (que listam
 * item a item, como os arquivos reais do TSE) tenham conteúdo realista.
 *
 * Uso: npm run db:seed
 */
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { CANDIDATOS, PARTIDOS, type Candidato, type EleicaoAno } from "./seed-data";

const DB_PATH = path.join(process.cwd(), "db", "dev.db");
const SCHEMA_PATH = path.join(process.cwd(), "db", "schema.sql");

// PRNG determinístico (mulberry32) para que o seed seja reprodutível.
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return h;
}

// Divide um total em N partes positivas somando exatamente ao total.
function splitAmount(total: number, weights: number[], rnd: () => number): number[] {
  const jittered = weights.map((w) => w * (0.7 + rnd() * 0.6));
  const sum = jittered.reduce((a, b) => a + b, 0);
  const parts = jittered.map((j) => Math.round((j / sum) * total));
  const diff = total - parts.reduce((a, b) => a + b, 0);
  parts[0] += diff; // ajusta arredondamento na primeira parte
  return parts;
}

const TIPOS_BEM: Array<{ codigo: string; descricao: string; tpl: (uf: string) => string }> = [
  { codigo: "12", descricao: "Casa", tpl: (uf) => `Casa residencial em ${uf}` },
  { codigo: "21", descricao: "Veículo automotor terrestre: automóvel", tpl: () => "Automóvel de passeio" },
  { codigo: "41", descricao: "Caderneta de poupança", tpl: () => "Caderneta de poupança" },
  { codigo: "49", descricao: "Outras aplicações e investimentos", tpl: () => "Fundo de investimento" },
  { codigo: "99", descricao: "Outros bens e direitos", tpl: () => "Outros bens móveis" },
];

const FONTES_RECEITA = [
  { fonte: "Recursos próprios", doador: null as string | null },
  { fonte: "Doações de pessoas físicas", doador: "Diversos doadores (pessoa física)" },
  { fonte: "Recursos de partido político", doador: null },
  { fonte: "Rendimentos de aplicações financeiras", doador: null },
];

const TIPOS_DESPESA = [
  { tipo: "Publicidade por materiais impressos", fornecedor: "Gráfica Ponto Certo Ltda." },
  { tipo: "Impulsionamento de conteúdos", fornecedor: "AdCampanha Digital Ltda." },
  { tipo: "Locação de veículos com motorista", fornecedor: "Transporte Executivo Ltda." },
  { tipo: "Serviços de consultoria", fornecedor: "Consultoria Estratégica ME" },
  { tipo: "Alimentação", fornecedor: "Buffet Sabor & Cia" },
];

function main() {
  if (fs.existsSync(DB_PATH)) fs.unlinkSync(DB_PATH);
  const journal = DB_PATH + "-journal";
  if (fs.existsSync(journal)) fs.unlinkSync(journal);

  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(fs.readFileSync(SCHEMA_PATH, "utf-8"));

  const insertPessoa = db.prepare(
    `INSERT OR IGNORE INTO pessoa (nr_cpf_candidato, nm_candidato, dt_nascimento, ds_genero, ds_grau_instrucao, ds_ocupacao)
     VALUES (@cpf, @nome, @nascimento, @genero, @grauInstrucao, @ocupacao)`
  );
  const insertPartido = db.prepare(
    `INSERT OR IGNORE INTO partido (sg_partido, nm_partido) VALUES (@sigla, @nome)`
  );
  const insertEleicao = db.prepare(
    `INSERT OR IGNORE INTO eleicao (ano_eleicao, nr_turno, ds_eleicao, dt_eleicao, sg_uf)
     VALUES (@ano, 1, @descricao, @data, @uf)`
  );
  const insertCandidatura = db.prepare(
    `INSERT INTO candidatura
      (sq_candidato, nr_cpf_candidato, ano_eleicao, nr_turno, sg_partido, nm_urna_candidato,
       nr_candidato, ds_cargo, sg_uf, ds_situacao_candidatura, ds_sit_tot_turno)
     VALUES (@sq, @cpf, @ano, 1, @partido, @urna, @numero, @cargo, @uf, @situacaoCand, @situacaoTot)`
  );
  const insertBem = db.prepare(
    `INSERT INTO bem (id, sq_candidato, nr_ordem_bem_candidato, cd_tipo_bem_candidato, ds_tipo_bem_candidato, ds_bem_candidato, dt_registro, vr_bem_candidato)
     VALUES (@id, @sq, @ordem, @codigo, @tipoDesc, @descricao, @data, @valor)`
  );
  const insertReceita = db.prepare(
    `INSERT INTO receita (sq_receita, sq_candidato, dt_receita, vr_receita, ds_fonte_receita, nm_doador)
     VALUES (@id, @sq, @data, @valor, @fonte, @doador)`
  );
  const insertDespesa = db.prepare(
    `INSERT INTO despesa (sq_despesa, sq_candidato, dt_despesa, vr_despesa, ds_tipo_despesa, nm_fornecedor)
     VALUES (@id, @sq, @data, @valor, @tipo, @fornecedor)`
  );

  Object.entries(PARTIDOS).forEach(([sigla, nome]) => insertPartido.run({ sigla, nome }));

  let totalCandidaturas = 0;
  let totalItens = 0;

  const insertAll = db.transaction((candidatos: Candidato[]) => {
    for (const c of candidatos) {
      insertPessoa.run({
        cpf: c.cpf,
        nome: c.nome,
        nascimento: c.nascimento,
        genero: c.genero,
        grauInstrucao: c.grauInstrucao,
        ocupacao: c.ocupacao,
      });

      for (const e of c.eleicoes) {
        insertEleicao.run({
          ano: e.ano,
          descricao: `Eleições Gerais ${e.ano}`,
          data: `${e.ano}-10-02`,
          uf: c.uf.split("/").pop(),
        });

        const sq = `${c.id}-${e.ano}`;
        const eleito = !/não/i.test(e.situacao);
        insertCandidatura.run({
          sq,
          cpf: c.cpf,
          ano: e.ano,
          partido: c.partido,
          urna: c.urna,
          numero: c.numero,
          cargo: c.cargo,
          uf: c.uf.split("/").pop(),
          situacaoCand: "Apto",
          situacaoTot: e.situacao,
        });
        totalCandidaturas++;

        const rnd = mulberry32(hashSeed(sq));

        // Bens: 3 a 4 itens
        const nBens = 3 + Math.floor(rnd() * 2);
        const bensEscolhidos = [...TIPOS_BEM].sort(() => rnd() - 0.5).slice(0, nBens);
        const valoresBens = splitAmount(
          e.patrimonio,
          bensEscolhidos.map(() => 1),
          rnd
        );
        bensEscolhidos.forEach((tipo, i) => {
          insertBem.run({
            id: `${sq}-bem-${i + 1}`,
            sq,
            ordem: i + 1,
            codigo: tipo.codigo,
            tipoDesc: tipo.descricao,
            descricao: tipo.tpl(c.uf),
            data: `${e.ano}-10-02`,
            valor: Math.max(valoresBens[i], 0),
          });
          totalItens++;
        });

        // Receitas: 3 itens (recursos próprios pesa mais para não eleitos, doações para eleitos)
        const pesosReceita = eleito ? [1, 2.5, 1.5, 0.5] : [2, 1, 0.8, 0.3];
        const valoresReceita = splitAmount(e.receitas, pesosReceita, rnd);
        FONTES_RECEITA.forEach((f, i) => {
          if (valoresReceita[i] <= 0) return;
          insertReceita.run({
            id: `${sq}-rec-${i + 1}`,
            sq,
            data: `${e.ano}-0${7 + (i % 3)}-1${i}`,
            valor: valoresReceita[i],
            fonte: f.fonte,
            doador: f.doador,
          });
          totalItens++;
        });

        // Despesas: 4 itens
        const despesasEscolhidas = [...TIPOS_DESPESA].sort(() => rnd() - 0.5).slice(0, 4);
        const valoresDespesa = splitAmount(
          e.despesas,
          despesasEscolhidas.map(() => 1),
          rnd
        );
        despesasEscolhidas.forEach((tipo, i) => {
          insertDespesa.run({
            id: `${sq}-desp-${i + 1}`,
            sq,
            data: `${e.ano}-0${8 + (i % 2)}-2${i}`,
            valor: Math.max(valoresDespesa[i], 0),
            tipo: tipo.tipo,
            fornecedor: tipo.fornecedor,
          });
          totalItens++;
        });
      }
    }
  });

  insertAll(CANDIDATOS);

  // eslint-disable-next-line no-console
  console.log(
    `[seed] OK — ${CANDIDATOS.length} pessoas, ${totalCandidaturas} candidaturas, ${totalItens} itens (bens+receitas+despesas) em ${DB_PATH}`
  );
  db.close();
}

main();
