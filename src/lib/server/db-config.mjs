import { readFileSync } from 'node:fs';

/** @param {string} key */
const read = (key) => (process.env[key] ?? '').trim();

export function dbConfig() {
  const host = read('DB_HOST');
  const user = read('DB_USER');
  const database = read('DB_NAME');
  if (!host || !user || !database) return null;

  const caFile = read('DB_TLS_CA_FILE');
  const ssl = read('DB_TLS') === 'true' || caFile
    ? { verifyIdentity: true, ca: caFile ? readFileSync(caFile, 'utf8') : undefined }
    : undefined;

  return {
    host,
    port: Number(read('DB_PORT') || 3306),
    user,
    password: process.env.DB_PASSWORD ?? '',
    database,
    ssl,
  };
}
