import { isEleito } from "@/lib/format";

export function Badge({ situacao }: { situacao: string }) {
  const eleito = isEleito(situacao);
  return (
    <span className={`badge ${eleito ? "eleito" : "naoeleito"}`}>
      <svg viewBox="0 0 12 12" aria-hidden="true">
        {eleito ? (
          <path d="M2 6.5 L5 9.5 L10 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <circle cx="6" cy="6" r="3.4" fill="currentColor" />
        )}
      </svg>
      {situacao}
    </span>
  );
}
