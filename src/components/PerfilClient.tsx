"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { PatrimonioChart } from "./PatrimonioChart";
import { fmtData, fmtMoney, fmtMoneyShort } from "@/lib/format";
import type { CandidatoDetalhe } from "@/lib/types";

type Tab = "geral" | "patrimonio" | "contas";

export function PerfilClient({ candidato }: { candidato: CandidatoDetalhe }) {
  const [tab, setTab] = useState<Tab>("geral");
  const eleicoes = candidato.eleicoes;
  const ultima = eleicoes[eleicoes.length - 1];
  const [anoSelecionado, setAnoSelecionado] = useState(ultima.ano);
  const eleicaoSelecionada = eleicoes.find((e) => e.ano === anoSelecionado) ?? ultima;

  const dadosChart = useMemo(() => eleicoes.map((e) => ({ ano: e.ano, valor: e.totalPatrimonio })), [eleicoes]);

  const cargoAtual = `${ultima.cargo} · ${ultima.uf} · ${ultima.partido} ${ultima.numero}`;

  return (
    <>
      <Link href="/" className="back-link">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M9 2.5 L4 7 L9 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Voltar para a busca
      </Link>

      <div className="profile-header">
        <Avatar cpf={candidato.cpf} nome={candidato.nome} size="lg" />
        <div className="profile-id">
          <h1>{candidato.nome}</h1>
          <div className="meta">{cargoAtual}</div>
        </div>
        <div className="profile-actions">
          <Badge situacao={ultima.situacaoTotalizacao} />
        </div>
      </div>

      <div className="tabs" role="tablist">
        {(
          [
            ["geral", "Visão geral"],
            ["patrimonio", "Patrimônio"],
            ["contas", "Receitas e despesas"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} className="tab" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "geral" && (
        <div className="two-col">
          <div className="card">
            <h2>Evolução do patrimônio declarado</h2>
            <p className="sub">Soma dos bens declarados a cada eleição em que {candidato.nome.split(" ")[0]} concorreu.</p>
            <PatrimonioChart dados={dadosChart} />
          </div>
          <div className="stat-stack">
            {eleicoes
              .slice()
              .reverse()
              .map((e) => (
                <div className="stat-tile" key={e.sqCandidato}>
                  <div className="k">
                    {e.ano} · {e.cargo}
                  </div>
                  <div className="v tnum">{fmtMoneyShort(e.totalPatrimonio)}</div>
                  <div className="d">{e.situacaoTotalizacao}</div>
                </div>
              ))}
          </div>
        </div>
      )}

      {tab === "patrimonio" && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2>Bens declarados</h2>
              <p className="sub">Itens declarados ao TSE na eleição selecionada.</p>
            </div>
            <select value={anoSelecionado} onChange={(e) => setAnoSelecionado(Number(e.target.value))} aria-label="Selecionar ano eleitoral" style={selectStyle}>
              {eleicoes.map((e) => (
                <option key={e.ano} value={e.ano}>
                  Eleição de {e.ano}
                </option>
              ))}
            </select>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Descrição</th>
                <th>Data</th>
                <th className="num">Valor</th>
              </tr>
            </thead>
            <tbody>
              {eleicaoSelecionada.bens.map((b) => (
                <tr key={b.id}>
                  <td>{b.descricaoTipo}</td>
                  <td>{b.descricao}</td>
                  <td>{fmtData(b.data)}</td>
                  <td className="num tnum">{fmtMoney(b.valor)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan={3}>
                  <strong>Total declarado</strong>
                </td>
                <td className="num tnum">
                  <strong>{fmtMoney(eleicaoSelecionada.totalPatrimonio)}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {tab === "contas" && (
        <div className="panel">
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
              <div>
                <h2>Receitas e despesas de campanha</h2>
                <p className="sub">Prestação de contas eleitorais na eleição selecionada.</p>
              </div>
              <select value={anoSelecionado} onChange={(e) => setAnoSelecionado(Number(e.target.value))} aria-label="Selecionar ano eleitoral" style={selectStyle}>
                {eleicoes.map((e) => (
                  <option key={e.ano} value={e.ano}>
                    Eleição de {e.ano}
                  </option>
                ))}
              </select>
            </div>

            <div className="two-col" style={{ marginTop: 6 }}>
              <div className="stat-tile">
                <div className="k">Total de receitas</div>
                <div className="v tnum">{fmtMoney(eleicaoSelecionada.totalReceitas)}</div>
              </div>
              <div className="stat-tile">
                <div className="k">Total de despesas</div>
                <div className="v tnum">{fmtMoney(eleicaoSelecionada.totalDespesas)}</div>
              </div>
            </div>

            <h3 style={{ fontSize: 15, marginTop: 22, marginBottom: 10 }}>Receitas por fonte</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fonte</th>
                  <th>Doador/origem</th>
                  <th>Data</th>
                  <th className="num">Valor</th>
                </tr>
              </thead>
              <tbody>
                {eleicaoSelecionada.receitas.map((r) => (
                  <tr key={r.id}>
                    <td>{r.fonte}</td>
                    <td>{r.doador || "—"}</td>
                    <td>{fmtData(r.data)}</td>
                    <td className="num tnum">{fmtMoney(r.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3 style={{ fontSize: 15, marginTop: 22, marginBottom: 10 }}>Despesas por tipo</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Fornecedor</th>
                  <th>Data</th>
                  <th className="num">Valor</th>
                </tr>
              </thead>
              <tbody>
                {eleicaoSelecionada.despesas.map((d) => (
                  <tr key={d.id}>
                    <td>{d.tipo}</td>
                    <td>{d.fornecedor || "—"}</td>
                    <td>{fmtData(d.data)}</td>
                    <td className="num tnum">{fmtMoney(d.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 22 }}>
        <h2>Exportar dados</h2>
        <p className="sub">Baixe o registro completo deste candidato (todas as eleições) em JSON ou CSV.</p>
        <div style={{ display: "flex", gap: 10 }}>
          <a className="btn btn-primary" href={`/api/candidatos/${encodeURIComponent(candidato.cpf)}/export?format=json`}>
            Baixar JSON
          </a>
          <a className="btn btn-ghost" href={`/api/candidatos/${encodeURIComponent(candidato.cpf)}/export?format=csv`}>
            Baixar CSV
          </a>
        </div>
        <div className="export-panel">{JSON.stringify({ cpf: candidato.cpf, nome: candidato.nome, eleicoes: candidato.eleicoes.length }, null, 2)}</div>
        <p className="export-note">Prévia resumida — os arquivos exportados contêm todos os itens de bens, receitas e despesas.</p>
      </div>
    </>
  );
}

const selectStyle: React.CSSProperties = {
  border: "1.5px solid var(--border-strong)",
  background: "var(--bg)",
  color: "var(--ink)",
  borderRadius: 10,
  padding: "8px 12px",
  fontSize: 13.5,
  fontWeight: 600,
  fontFamily: "inherit",
  cursor: "pointer",
};
