// Utilidades de base de datos para ejecutar desde tu equipo o el terminal de Hostinger.
//   npm run db:migrate   → crea las tablas (db/schema.sql)
//   npm run db:cleanup   → aplica db/cleanup.sql
//   npm run db:check     → comprueba la conexión y cuenta filas
// Lee DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD del entorno o de `.env`.
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import mysql from 'mysql2/promise';

if (existsSync('.env')) process.loadEnvFile('.env');

const cmd = process.argv[2];
const files = { migrate: 'db/schema.sql', cleanup: 'db/cleanup.sql' };
if (!['migrate', 'cleanup', 'check'].includes(cmd)) {
  console.error('Uso: node scripts/db.mjs <migrate|cleanup|check>');
  process.exit(1);
}
const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
if (!DB_HOST || !DB_NAME || !DB_USER) {
  console.error('Faltan DB_HOST, DB_NAME o DB_USER.');
  process.exit(1);
}

const conn = await mysql.createConnection({
  host: DB_HOST,
  port: Number(DB_PORT || 3306),
  user: DB_USER,
  password: DB_PASSWORD ?? '',
  database: DB_NAME,
  charset: 'utf8mb4',
  multipleStatements: true,
});
try {
  await conn.query("SET time_zone = '+00:00'");
  if (cmd === 'check') {
    const [[v]] = await conn.query('SELECT VERSION() AS version');
    console.log(`Conectado a ${DB_NAME} (${v.version}).`);
    for (const t of ['registrations', 'newsletter_subscribers']) {
      try {
        const [[r]] = await conn.query(`SELECT COUNT(*) AS n FROM ${t}`);
        console.log(`  ${t}: ${r.n} filas`);
      } catch {
        console.log(`  ${t}: no existe (ejecuta npm run db:migrate)`);
      }
    }
  } else {
    const [result] = await conn.query(await readFile(files[cmd], 'utf8'));
    const list = Array.isArray(result) ? result : [result];
    const affected = list.reduce((n, r) => n + (r?.affectedRows ?? 0), 0);
    console.log(`${files[cmd]} aplicado.${cmd === 'cleanup' ? ` Filas borradas: ${affected}.` : ''}`);
  }
} finally {
  await conn.end();
}
