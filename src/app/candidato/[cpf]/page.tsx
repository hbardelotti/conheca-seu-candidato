import { notFound } from "next/navigation";
import { buscarCandidatoPorCpf } from "@/lib/queries";
import { PerfilClient } from "@/components/PerfilClient";

export const dynamic = "force-dynamic";

export default function PerfilPage({ params }: { params: { cpf: string } }) {
  const cpf = decodeURIComponent(params.cpf);
  const candidato = buscarCandidatoPorCpf(cpf);
  if (!candidato) notFound();
  return <PerfilClient candidato={candidato} />;
}
