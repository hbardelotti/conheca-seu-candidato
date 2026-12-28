import { NextRequest, NextResponse } from "next/server";
import { buscarCandidatoPorCpf } from "@/lib/queries";

function toCsv(rows: Record<string, string | number>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: string | number) => {
    const s = String(v ?? "");
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(";"), ...rows.map((r) => headers.map((h) => escape(r[h])).join(";"))];
  return lines.join("\n");
}

export async function GET(req: NextRequest, { params }: { params: { cpf: string } }) {
  const cpf = decodeURIComponent(params.cpf);
  const formato = req.nextUrl.searchParams.get("format") || "json";
  const candidato = buscarCandidatoPorCpf(cpf);

  if (!candidato) {
    return NextResponse.json({ erro: "Candidato não encontrado" }, { status: 404 });
  }

  if (formato === "csv") {
    const linhas: Record<string, string | number>[] = [];
    for (const e of candidato.eleicoes) {
      for (const b of e.bens) {
        linhas.push({
          candidato: candidato.nome,
          cpf: candidato.cpf,
          ano: e.ano,
          categoria: "bem",
          tipo: b.descricaoTipo,
          descricao: b.descricao,
          valor: b.valor,
          data: b.data || "",
        });
      }
      for (const r of e.receitas) {
        linhas.push({
          candidato: candidato.nome,
          cpf: candidato.cpf,
          ano: e.ano,
          categoria: "receita",
          tipo: r.fonte,
          descricao: r.doador || "",
          valor: r.valor,
          data: r.data || "",
        });
      }
      for (const d of e.despesas) {
        linhas.push({
          candidato: candidato.nome,
          cpf: candidato.cpf,
          ano: e.ano,
          categoria: "despesa",
          tipo: d.tipo,
          descricao: d.fornecedor || "",
          valor: d.valor,
          data: d.data || "",
        });
      }
    }
    const csv = toCsv(linhas);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${candidato.cpf.replace(/\D/g, "")}.csv"`,
      },
    });
  }

  return new NextResponse(JSON.stringify(candidato, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${candidato.cpf.replace(/\D/g, "")}.json"`,
    },
  });
}
