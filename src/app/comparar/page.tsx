import { listarCandidatos } from "@/lib/queries";
import { CompararClient } from "@/components/CompararClient";

export const dynamic = "force-dynamic";

export default function CompararPage() {
  const candidatos = listarCandidatos({});
  return <CompararClient candidatos={candidatos} />;
}
