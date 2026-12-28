# Conheça seu Candidato

Consulta pública de patrimônio declarado e gastos de campanha de candidatos
ao longo de vários anos eleitorais, a partir dos dados abertos do TSE.

Este repositório é a primeira etapa de implementação do projeto descrito no
documento **"Conheça seu Candidato — Documento de Especificação"** (objetivo,
escopo, requisitos, DER, protótipos). Ele contém uma aplicação Next.js
funcional, um banco SQLite já populado com um dataset fictício de
demonstração, e os scripts de ETL prontos para importar dados reais do TSE.

## Sumário

- [Como rodar](#como-rodar)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Sobre os dados: fictícios vs. reais](#sobre-os-dados-fictícios-vs-reais)
- [Importando dados reais do TSE (ETL)](#importando-dados-reais-do-tse-etl)
- [Sobre o Prisma](#sobre-o-prisma)
- [API](#api)
- [Próximos passos](#próximos-passos)

## Como rodar

Pré-requisitos: Node.js 18+ e Python 3.10+ (para o ETL, opcional nesta etapa).

```bash
npm install
npm run db:seed   # cria db/dev.db com o dataset de demonstração
npm run dev
```

Abra http://localhost:3000 — o seed popula o banco `db/dev.db` com 6
candidatos fictícios (ver seção seguinte), então a aplicação funciona
imediatamente, sem passo adicional.

Para recriar o banco de demonstração do zero:

```bash
npm run db:seed
```

## Estrutura do projeto

```
src/app/                 rotas (App Router do Next.js)
  page.tsx                 → busca de candidatos
  candidato/[cpf]/page.tsx → perfil (visão geral, patrimônio, contas)
  comparar/page.tsx        → comparação entre dois candidatos
  api/candidatos/...       → rotas de API (JSON)
src/components/          componentes de UI (client components)
src/lib/                 acesso a dados, formatação, tipos
prisma/schema.prisma     modelo de dados canônico (ver "Sobre o Prisma")
db/schema.sql            o mesmo modelo, em SQL puro
db/seed-data.ts          dataset fictício (nomes/partidos inventados)
db/seed.ts               popula db/dev.db com o dataset fictício
etl/download_tse.py      baixa os arquivos oficiais do TSE
etl/transform.py         limpa, junta e grava os dados reais em db/dev.db
```

## Sobre os dados: fictícios vs. reais

O banco vem pré-populado com **6 candidatos fictícios** (nomes, números e
siglas partidárias inventados — `PRC`, `ADT`, `MCB` não existem) distribuídos
em 3 eleições cada, com bens, receitas e despesas gerados a partir dos totais
usados no protótipo de alta fidelidade do documento de especificação. Isso é
proposital: como o objetivo desta etapa é entregar a aplicação funcionando
de ponta a ponta, evitamos atribuir valores financeiros a políticos reais
antes que o pipeline de ETL com a fonte oficial (TSE) seja executado — a
mesma cautela já registrada no protótipo de alta fidelidade e no documento
de especificação (Seção 2.3).

Um aviso fixo no topo de toda a aplicação lembra o visitante de que os dados
são fictícios enquanto isso for verdade.

## Importando dados reais do TSE (ETL)

Os scripts em `etl/` já apontam para as URLs reais e verificadas do Portal
de Dados Abertos do TSE. Rode-os na **sua máquina** (não neste ambiente de
build — veja o porquê abaixo):

```bash
pip install pandas --break-system-packages   # se necessário
python3 etl/download_tse.py --ano 2024
python3 etl/transform.py --ano 2024
```

`transform.py` grava direto em `db/dev.db` — não há passo de importação
separado; ao rodar `npm run dev` depois, a aplicação já está servindo dados
reais. Use `--uf SP` ou `--limite 500` em `transform.py` para um teste mais
rápido antes de processar o Brasil inteiro.

**Por que este passo não foi executado automaticamente durante a
construção deste projeto:** o ambiente de nuvem usado para gerar este
código tem acesso de rede restrito a um allowlist de domínios (registro
npm, PyPI, etc.) e não consegue abrir conexão com `dadosabertos.tse.jus.br`
nem `cdn.tse.jus.br` — testado diretamente via `curl`, ambos os domínios
retornam bloqueio de gateway (403 no CONNECT). Por isso os scripts foram
escritos e revisados com cuidado, e testados de ponta a ponta contra
arquivos CSV no formato real do TSE (mesmos nomes de coluna, mesmo
separador `;`, mesma codificação `latin1`, mesmos números com vírgula
decimal) — mas a execução real, no ano eleitoral que você escolher, precisa
acontecer numa máquina com internet normal.

**Nomes de coluna podem variar entre anos eleitorais.** O TSE ocasionalmente
renomeia colunas de uma eleição para outra. `transform.py` tenta várias
variações conhecidas e avisa no terminal quando não encontra uma coluna
esperada — se isso acontecer, abra o arquivo `leiame*.pdf` que vem dentro do
`.zip` baixado e ajuste a lista de aliases no topo do script (mesma
observação já registrada na Seção 7 do documento de especificação, sobre o
DER).

## Sobre o Prisma

O documento de especificação (Seção 10) define Prisma como ORM. O
`prisma/schema.prisma` deste repositório é o modelo de dados **canônico** —
mesmas entidades e nomes de coluna do DER (Pessoa, Eleição, Partido,
Candidatura, Bem, Receita, Despesa) — e funciona normalmente com
`npx prisma generate` / `npx prisma migrate dev` numa máquina com internet
normal, tanto com SQLite quanto (trocando o `provider`/`url`) com
PostgreSQL em produção.

Neste ambiente de build, porém, `prisma generate` falha: o Prisma precisa
baixar o binário do seu "query engine" de `binaries.prisma.sh`, host que
também está fora do allowlist de rede do ambiente (mesmo tipo de bloqueio
do TSE, confirmado da mesma forma). Por isso a camada de acesso a dados
deste build (`src/lib/db.ts`, `src/lib/queries.ts`) usa
[`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3) com SQL
direto contra `db/schema.sql` — que é **o mesmo schema**, só que escrito em
SQL puro em vez de gerado pelo Prisma. Isso significa que:

- A aplicação já roda de ponta a ponta hoje, sem depender de acesso de rede
  além do `npm install` inicial.
- Migrar para `@prisma/client` de fato (numa máquina com internet normal)
  não exige renomear nenhuma tabela ou coluna — apenas trocar as consultas
  SQL manuais em `src/lib/queries.ts` por chamadas do Prisma Client.

## API

| Rota | Descrição |
|---|---|
| `GET /api/candidatos?q=&cargo=&uf=&partido=&ano=` | Lista candidatos (um por pessoa/CPF), com filtros |
| `GET /api/candidatos/:cpf` | Perfil completo (todas as eleições, bens, receitas, despesas) |
| `GET /api/candidatos/:cpf/export?format=json\|csv` | Exporta o registro completo do candidato |

## Próximos passos

Conforme a Seção 11.2 (Próximos passos) do documento de especificação:

1. Rodar `etl/download_tse.py` + `etl/transform.py` numa máquina com
   internet normal para substituir o dataset fictício por dados reais de um
   ou mais anos eleitorais.
2. Migrar `src/lib/db.ts`/`queries.ts` de SQL manual para `@prisma/client`
   quando o projeto for hospedado num ambiente com acesso normal a
   `binaries.prisma.sh` (o schema já está pronto em `prisma/schema.prisma`).
3. Trocar SQLite por PostgreSQL em produção (Supabase/Neon), conforme a
   Seção 10 do documento de especificação.
4. Publicar em Vercel.
5. Testes automatizados (Vitest + Playwright), paginação da listagem para
   grandes volumes e cache das consultas agregadas.


---

Desenvolvido por **Henrique Ribeiro Bardelotti** — estudante de Análise e Desenvolvimento de Sistemas na Fatec Taquaritinga.
[LinkedIn](https://linkedin.com/in/henrique-r-2b9874138)
