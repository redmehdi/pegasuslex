// Create or reset an editor account for /admin.
//   npm run editor:create -- editor@example.org "Editor Name"
// Prints a generated password once (or uses EDITOR_PASSWORD if set).
// Reads DB_* from the environment or `.env`.
import { randomBytes, scrypt as scryptCb } from 'node:crypto';
import { existsSync } from 'node:fs';
import { promisify } from 'node:util';
import mysql from 'mysql2/promise';
import { dbConfig } from '../src/lib/server/db-config.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const scrypt = promisify(scryptCb);
const [email, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(' ') || 'Editor';
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Usage: npm run editor:create -- editor@example.org "Editor Name"');
  process.exit(1);
}
const cfg = dbConfig();
if (!cfg) {
  console.error('Missing DB_HOST, DB_NAME or DB_USER.');
  process.exit(1);
}
const password = process.env.EDITOR_PASSWORD || randomBytes(18).toString('base64url');
const salt = randomBytes(16);
const key = await scrypt(password, salt, 64);
const hash = `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
const conn = await mysql.createConnection({ ...cfg, charset: 'utf8mb4' });
try {
  await conn.execute(
    `INSERT INTO editors (email, name, password_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)`,
    [email.toLowerCase(), name, hash],
  );
  await conn.execute('DELETE s FROM editor_sessions s JOIN editors e ON e.id = s.editor_id WHERE e.email = ?', [email.toLowerCase()]);
  console.log(`Editor ${email} ready.`);
  if (!process.env.EDITOR_PASSWORD) console.log(`Password (shown once): ${password}`);
} finally {
  await conn.end();
}
