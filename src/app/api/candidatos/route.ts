import { NextRequest, NextResponse } from "next/server";
import { listarCandidatos } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const resultados = listarCandidatos({
    q: sp.get("q") || undefined,
    cargo: sp.get("cargo") || undefined,
    uf: sp.get("uf") || undefined,
    partido: sp.get("partido") || undefined,
    ano: sp.get("ano") || undefined,
  });
  return NextResponse.json({ total: resultados.length, resultados });
}
