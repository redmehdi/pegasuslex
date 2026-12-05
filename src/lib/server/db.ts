import mysql, { type Pool } from 'mysql2/promise';
import schemaSql from '../../../db/schema.sql?raw';
import { dbConfig } from './db-config.mjs';

let pool: Pool | null = null;
let schemaReady: Promise<void> | null = null;

export class DbNotConfiguredError extends Error {
  constructor() {
    super('Database is not configured (DB_HOST, DB_NAME, DB_USER).');
  }
}

function getPool(): Pool {
  if (pool) return pool;
  const cfg = dbConfig();
  if (!cfg) throw new DbNotConfiguredError();
  pool = mysql.createPool({
    ...cfg,
    charset: 'utf8mb4',
    connectionLimit: 5,
    waitForConnections: true,
    enableKeepAlive: true,
    timezone: 'Z',
  });
  // Todas las fechas se guardan en UTC.
  pool.pool.on('connection', (conn) => {
    conn.query("SET time_zone = '+00:00'");
  });
  return pool;
}

/** Sentencias del esquema, separadas por `;` al final de línea. */
export const schemaStatements = (): string[] =>
  schemaSql
    .split(/;\s*$/m)
    .map((s) => s.replace(/^\s*--.*$/gm, '').trim())
    .filter(Boolean);

/** Crea las tablas si no existen (una vez por proceso). */
export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      const p = getPool();
      for (const stmt of schemaStatements()) await p.query(stmt);
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

export async function db(): Promise<Pool> {
  await ensureSchema();
  return getPool();
}
