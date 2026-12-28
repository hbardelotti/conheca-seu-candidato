import { NextRequest, NextResponse } from "next/server";
import { buscarCandidatoPorCpf } from "@/lib/queries";

export async function GET(req: NextRequest, { params }: { params: { cpf: string } }) {
  const cpf = decodeURIComponent(params.cpf);
  const candidato = buscarCandidatoPorCpf(cpf);
  if (!candidato) {
    return NextResponse.json({ erro: "Candidato não encontrado" }, { status: 404 });
  }
  return NextResponse.json(candidato);
}
