import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

// Camada de acesso a dados sobre better-sqlite3.
//
// O modelo de dados (nomes de tabela e coluna) é o mesmo definido em
// prisma/schema.prisma — este cliente existe porque este ambiente de build
// não tem acesso de rede ao binário do Prisma Query Engine. Numa máquina
// com internet normal, o time pode migrar para "@prisma/client" sem alterar
// nenhum nome de tabela/coluna (ver README, seção "Sobre o Prisma").

const DB_PATH = process.env.DATABASE_FILE || path.join(process.cwd(), "db", "dev.db");
const SCHEMA_PATH = path.join(process.cwd(), "db", "schema.sql");

declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined;
}

function createConnection(): Database.Database {
  const isNew = !fs.existsSync(DB_PATH);
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  const schema = fs.readFileSync(SCHEMA_PATH, "utf-8");
  db.exec(schema);

  if (isNew) {
    // eslint-disable-next-line no-console
    console.log(`[db] novo banco criado em ${DB_PATH} — rode "npm run db:seed" para popular.`);
  }
  return db;
}

// Reaproveita a conexão entre hot-reloads do Next.js em dev.
export const db: Database.Database = global.__db ?? createConnection();
if (process.env.NODE_ENV !== "production") {
  global.__db = db;
}
