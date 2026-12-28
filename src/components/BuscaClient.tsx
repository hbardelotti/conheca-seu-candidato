"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "./Avatar";
import { Badge } from "./Badge";
import { fmtMoneyShort } from "@/lib/format";
import type { CandidatoResumo } from "@/lib/types";

type Opcoes = {
  cargos: string[];
  ufs: string[];
  partidos: { sg_partido: string; nm_partido: string }[];
  anos: number[];
};

export function BuscaClient({ opcoes }: { opcoes: Opcoes }) {
  const [q, setQ] = useState("");
  const [cargo, setCargo] = useState("");
  const [uf, setUf] = useState("");
  const [partido, setPartido] = useState("");
  const [ano, setAno] = useState("");
  const [resultados, setResultados] = useState<CandidatoResumo[]>([]);
  const [carregando, setCarregando] = useState(true);

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (cargo) p.set("cargo", cargo);
    if (uf) p.set("uf", uf);
    if (partido) p.set("partido", partido);
    if (ano) p.set("ano", ano);
    return p.toString();
  }, [q, cargo, uf, partido, ano]);

  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    fetch(`/api/candidatos?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelado) {
          setResultados(data.resultados);
          setCarregando(false);
        }
      });
    return () => {
      cancelado = true;
    };
  }, [params]);

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Consulta pública</span>
        <h1>Encontre um candidato</h1>
        <p>Busque por nome ou nome de urna e filtre por cargo, UF, partido e ano eleitoral para consultar patrimônio declarado e gastos de campanha.</p>
      </div>

      <div className="search-panel">
        <div className="search-row">
          <div className="search-input-wrap">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.6" />
              <path d="M11 11 L14.5 14.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Nome ou nome de urna..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Buscar candidato"
            />
          </div>
        </div>
        <div className="filters">
          <select value={cargo} onChange={(e) => setCargo(e.target.value)} aria-label="Filtrar por cargo">
            <option value="">Todos os cargos</option>
            {opcoes.cargos.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select value={uf} onChange={(e) => setUf(e.target.value)} aria-label="Filtrar por UF">
            <option value="">Todas as UFs</option>
            {opcoes.ufs.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <select value={partido} onChange={(e) => setPartido(e.target.value)} aria-label="Filtrar por partido">
            <option value="">Todos os partidos</option>
            {opcoes.partidos.map((p) => (
              <option key={p.sg_partido} value={p.sg_partido}>
                {p.sg_partido} — {p.nm_partido}
              </option>
            ))}
          </select>
          <select value={ano} onChange={(e) => setAno(e.target.value)} aria-label="Filtrar por ano eleitoral">
            <option value="">Todos os anos</option>
            {opcoes.anos.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="result-count">
        {carregando ? "Buscando…" : `${resultados.length} candidato${resultados.length === 1 ? "" : "s"} encontrado${resultados.length === 1 ? "" : "s"}`}
      </p>

      {!carregando && resultados.length === 0 ? (
        <div className="empty-state">Nenhum candidato encontrado com esses filtros.</div>
      ) : (
        <div className="result-list">
          {resultados.map((r) => (
            <Link key={r.cpf} href={`/candidato/${encodeURIComponent(r.cpf)}`} className="candidate-card">
              <Avatar cpf={r.cpf} nome={r.nome} />
              <div className="card-main">
                <div className="name">{r.nome}</div>
                <div className="meta">
                  {r.cargo} · {r.uf} · {r.partido} {r.numero}
                </div>
              </div>
              <div className="card-right">
                <div className="card-stat">
                  <div className="k">Patrimônio ({r.anoMaisRecente})</div>
                  <div className="v tnum">{fmtMoneyShort(r.patrimonioMaisRecente)}</div>
                </div>
                <Badge situacao={r.situacao} />
                <svg className="chev" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M7 4.5 L11.5 9 L7 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
