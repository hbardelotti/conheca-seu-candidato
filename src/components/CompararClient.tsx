"use client";

import { useEffect, useMemo, useState } from "react";
import { Avatar } from "./Avatar";
import { ComparacaoChart } from "./ComparacaoChart";
import { corPorCpf } from "@/lib/colors";
import { fmtMoney, fmtMoneyShort } from "@/lib/format";
import type { CandidatoDetalhe, CandidatoResumo } from "@/lib/types";

export function CompararClient({ candidatos }: { candidatos: CandidatoResumo[] }) {
  const [cpfA, setCpfA] = useState(candidatos[0]?.cpf ?? "");
  const [cpfB, setCpfB] = useState(candidatos[1]?.cpf ?? candidatos[0]?.cpf ?? "");
  const [detA, setDetA] = useState<CandidatoDetalhe | null>(null);
  const [detB, setDetB] = useState<CandidatoDetalhe | null>(null);

  useEffect(() => {
    if (!cpfA) return;
    fetch(`/api/candidatos/${encodeURIComponent(cpfA)}`)
      .then((r) => r.json())
      .then(setDetA);
  }, [cpfA]);

  useEffect(() => {
    if (!cpfB) return;
    fetch(`/api/candidatos/${encodeURIComponent(cpfB)}`)
      .then((r) => r.json())
      .then(setDetB);
  }, [cpfB]);

  const ultimaA = detA?.eleicoes[detA.eleicoes.length - 1];
  const ultimaB = detB?.eleicoes[detB.eleicoes.length - 1];

  const anos = useMemo(() => {
    const set = new Set<number>();
    detA?.eleicoes.forEach((e) => set.add(e.ano));
    detB?.eleicoes.forEach((e) => set.add(e.ano));
    return Array.from(set).sort();
  }, [detA, detB]);

  const dadosChart = anos.map((ano) => ({
    ano,
    a: detA?.eleicoes.find((e) => e.ano === ano)?.totalPatrimonio ?? null,
    b: detB?.eleicoes.find((e) => e.ano === ano)?.totalPatrimonio ?? null,
  }));

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Comparação</span>
        <h1>Compare dois candidatos</h1>
        <p>Veja lado a lado o patrimônio mais recente, receitas e despesas de campanha de dois candidatos.</p>
      </div>

      <div className="compare-grid">
        <div className="compare-card">
          <select value={cpfA} onChange={(e) => setCpfA(e.target.value)} aria-label="Selecionar primeiro candidato">
            {candidatos.map((c) => (
              <option key={c.cpf} value={c.cpf}>
                {c.nome}
              </option>
            ))}
          </select>
          {detA && (
            <>
              <Avatar cpf={detA.cpf} nome={detA.nome} size="lg" />
              <div className="name">{detA.nome}</div>
              <div className="meta">
                {ultimaA?.cargo} · {ultimaA?.uf}
              </div>
            </>
          )}
        </div>
        <div className="vs">vs.</div>
        <div className="compare-card">
          <select value={cpfB} onChange={(e) => setCpfB(e.target.value)} aria-label="Selecionar segundo candidato">
            {candidatos.map((c) => (
              <option key={c.cpf} value={c.cpf}>
                {c.nome}
              </option>
            ))}
          </select>
          {detB && (
            <>
              <Avatar cpf={detB.cpf} nome={detB.nome} size="lg" />
              <div className="name">{detB.nome}</div>
              <div className="meta">
                {ultimaB?.cargo} · {ultimaB?.uf}
              </div>
            </>
          )}
        </div>
      </div>

      {detA && detB && ultimaA && ultimaB && (
        <>
          <div className="card" style={{ marginBottom: 22 }}>
            <h2>Evolução patrimonial</h2>
            <p className="sub">Soma dos bens declarados a cada eleição.</p>
            <ComparacaoChart dados={dadosChart} nomeA={detA.nome} nomeB={detB.nome} corA={corPorCpf(detA.cpf)} corB={corPorCpf(detB.cpf)} />
            <div className="legend">
              <span className="legend-item">
                <span className="legend-dot" style={{ background: corPorCpf(detA.cpf) }} /> {detA.nome}
              </span>
              <span className="legend-item">
                <span className="legend-dot" style={{ background: corPorCpf(detB.cpf) }} /> {detB.nome}
              </span>
            </div>
          </div>

          <div className="card">
            <h2>Última eleição registrada</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Indicador</th>
                  <th className="num">{detA.nome.split(" ")[0]}</th>
                  <th className="num">{detB.nome.split(" ")[0]}</th>
                  <th className="num">Diferença</th>
                </tr>
              </thead>
              <tbody>
                <LinhaComparacao label={`Ano da eleição`} a={ultimaA.ano} b={ultimaB.ano} fmt={(v) => String(v)} />
                <LinhaComparacao label="Patrimônio declarado" a={ultimaA.totalPatrimonio} b={ultimaB.totalPatrimonio} fmt={fmtMoney} diff />
                <LinhaComparacao label="Receitas de campanha" a={ultimaA.totalReceitas} b={ultimaB.totalReceitas} fmt={fmtMoney} diff />
                <LinhaComparacao label="Despesas de campanha" a={ultimaA.totalDespesas} b={ultimaB.totalDespesas} fmt={fmtMoney} diff />
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function LinhaComparacao({
  label,
  a,
  b,
  fmt,
  diff,
}: {
  label: string;
  a: number;
  b: number;
  fmt: (v: number) => string;
  diff?: boolean;
}) {
  const delta = a - b;
  return (
    <tr>
      <td>{label}</td>
      <td className="num tnum">{fmt(a)}</td>
      <td className="num tnum">{fmt(b)}</td>
      <td className="num tnum">
        {diff ? (
          <span className={`diff-pill ${delta >= 0 ? "up" : "down"}`}>
            {delta >= 0 ? "+" : ""}
            {fmtMoneyShort(delta)}
          </span>
        ) : (
          "—"
        )}
      </td>
    </tr>
  );
}
