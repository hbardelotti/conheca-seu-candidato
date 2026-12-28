import { corPorCpf } from "@/lib/colors";
import { initials } from "@/lib/format";

export function Avatar({ cpf, nome, size = "md" }: { cpf: string; nome: string; size?: "md" | "lg" }) {
  const cls = size === "lg" ? "avatar-lg" : "avatar";
  return (
    <div className={cls} style={{ background: corPorCpf(cpf) }}>
      {initials(nome)}
    </div>
  );
}
