-- Schema SQL para SQLite — espelha prisma/schema.prisma (mesmos nomes de
-- tabela/coluna via @@map/@map) para que a migração futura para
-- Prisma + PostgreSQL não exija renomear nada, apenas trocar o driver.
--
-- Por que este arquivo existe além do schema.prisma: o ambiente usado para
-- construir este projeto não tem acesso de rede ao binário do query engine
-- do Prisma (binaries.prisma.sh), então a camada de acesso a dados deste
-- build roda sobre better-sqlite3 + SQL puro. Em uma máquina com internet
-- normal, "npm run prisma:generate" + "prisma migrate dev" criam este mesmo
-- schema automaticamente a partir do schema.prisma — ver README.

CREATE TABLE IF NOT EXISTS pessoa (
  nr_cpf_candidato   TEXT PRIMARY KEY,
  nm_candidato       TEXT NOT NULL,
  dt_nascimento      TEXT,
  ds_genero          TEXT,
  ds_grau_instrucao  TEXT,
  ds_ocupacao        TEXT
);

CREATE TABLE IF NOT EXISTS eleicao (
  ano_eleicao  INTEGER NOT NULL,
  nr_turno     INTEGER NOT NULL,
  ds_eleicao   TEXT NOT NULL,
  dt_eleicao   TEXT,
  sg_uf        TEXT NOT NULL,
  PRIMARY KEY (ano_eleicao, nr_turno)
);

CREATE TABLE IF NOT EXISTS partido (
  sg_partido TEXT PRIMARY KEY,
  nm_partido TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS candidatura (
  sq_candidato            TEXT PRIMARY KEY,
  nr_cpf_candidato        TEXT NOT NULL REFERENCES pessoa(nr_cpf_candidato),
  ano_eleicao             INTEGER NOT NULL,
  nr_turno                INTEGER NOT NULL,
  sg_partido              TEXT NOT NULL REFERENCES partido(sg_partido),
  nm_urna_candidato       TEXT NOT NULL,
  nr_candidato            TEXT NOT NULL,
  ds_cargo                TEXT NOT NULL,
  sg_uf                   TEXT NOT NULL,
  ds_situacao_candidatura TEXT NOT NULL,
  ds_sit_tot_turno        TEXT NOT NULL,
  FOREIGN KEY (ano_eleicao, nr_turno) REFERENCES eleicao(ano_eleicao, nr_turno)
);
CREATE INDEX IF NOT EXISTS idx_candidatura_cpf ON candidatura(nr_cpf_candidato);
CREATE INDEX IF NOT EXISTS idx_candidatura_ano ON candidatura(ano_eleicao);
CREATE INDEX IF NOT EXISTS idx_candidatura_partido ON candidatura(sg_partido);

CREATE TABLE IF NOT EXISTS bem (
  id                       TEXT PRIMARY KEY,
  sq_candidato             TEXT NOT NULL REFERENCES candidatura(sq_candidato),
  nr_ordem_bem_candidato   INTEGER NOT NULL,
  cd_tipo_bem_candidato    TEXT NOT NULL,
  ds_tipo_bem_candidato    TEXT NOT NULL,
  ds_bem_candidato         TEXT NOT NULL,
  dt_registro              TEXT,
  vr_bem_candidato         REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_bem_candidato ON bem(sq_candidato);

CREATE TABLE IF NOT EXISTS receita (
  sq_receita        TEXT PRIMARY KEY,
  sq_candidato      TEXT NOT NULL REFERENCES candidatura(sq_candidato),
  dt_receita        TEXT,
  vr_receita        REAL NOT NULL,
  ds_fonte_receita  TEXT NOT NULL,
  nm_doador         TEXT
);
CREATE INDEX IF NOT EXISTS idx_receita_candidato ON receita(sq_candidato);

CREATE TABLE IF NOT EXISTS despesa (
  sq_despesa       TEXT PRIMARY KEY,
  sq_candidato     TEXT NOT NULL REFERENCES candidatura(sq_candidato),
  dt_despesa       TEXT,
  vr_despesa       REAL NOT NULL,
  ds_tipo_despesa  TEXT NOT NULL,
  nm_fornecedor    TEXT
);
CREATE INDEX IF NOT EXISTS idx_despesa_candidato ON despesa(sq_candidato);
