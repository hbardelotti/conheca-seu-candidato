import { BuscaClient } from "@/components/BuscaClient";
import { listarFiltrosDisponiveis } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const opcoes = listarFiltrosDisponiveis();
  return <BuscaClient opcoes={opcoes} />;
}
