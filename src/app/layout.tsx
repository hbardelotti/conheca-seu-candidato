import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Conheça seu Candidato",
  description: "Consulta pública de patrimônio declarado e gastos de campanha de candidatos ao longo dos anos eleitorais.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,500;8..60,600;8..60,700&family=Public+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div style={{ background: "var(--accent-strong)", color: "#fff" }}>
          <div
            style={{
              maxWidth: 1180,
              margin: "0 auto",
              padding: "8px 24px",
              fontSize: 13,
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <strong>Projeto acadêmico e dados fictícios de demonstração.</strong>
            <span style={{ opacity: 0.85 }}>
              Nomes, números e valores não correspondem a candidatos reais. Ver seção “Sobre o projeto”.
            </span>
          </div>
        </div>

        <header className="topbar" style={{ position: "sticky", top: 0, zIndex: 20, background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
          <div style={{ maxWidth: 1180, margin: "0 auto", display: "flex", alignItems: "center", gap: 28, padding: "14px 24px" }}>
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
              <BrandMark />
              <span style={{ fontFamily: "var(--font-display, 'Source Serif 4')", fontWeight: 700, fontSize: 18, color: "var(--ink)" }}>
                Conheça seu Candidato
              </span>
            </Link>
            <nav style={{ display: "flex", gap: 20, marginLeft: "auto", fontSize: 14, fontWeight: 600 }}>
              <Link href="/" style={{ color: "var(--ink-muted)", textDecoration: "none" }}>
                Buscar
              </Link>
              <Link href="/comparar" style={{ color: "var(--ink-muted)", textDecoration: "none" }}>
                Comparar
              </Link>
            </nav>
          </div>
        </header>

        <main style={{ maxWidth: 1180, margin: "0 auto", padding: "28px 24px 64px" }}>{children}</main>

        <footer style={{ borderTop: "1px solid var(--border)", padding: "24px", marginTop: 40 }}>
          <div style={{ maxWidth: 1180, margin: "0 auto", fontSize: 13, color: "var(--ink-muted)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <span>Conheça seu Candidato — projeto acadêmico, dados de demonstração fictícios.</span>
            <span>Fonte de dados oficial: Portal de Dados Abertos do TSE (dadosabertos.tse.jus.br).</span>
          </div>
        </footer>
      </body>
    </html>
  );
}

function BrandMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="13" fill="none" stroke="#1F3B60" strokeWidth="2" />
      <path d="M8 14.5 L12 18.5 L20 9.5" fill="none" stroke="#1F3B60" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
