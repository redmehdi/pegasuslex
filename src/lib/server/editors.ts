/**
 * Editor accounts for /admin. Passwords: scrypt (N=16384) with a random salt.
 * Sessions: random token in an HttpOnly, SameSite=Strict cookie scoped to /admin;
 * only its SHA-256 hash is stored. Create editors with `npm run editor:create`.
 */
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { AstroCookies } from 'astro';
import type { RowDataPacket } from 'mysql2/promise';
import { db } from './db';
import { newToken, sha256 } from './security';

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
export const COOKIE = 'pj_editor';
const SESSION_HOURS = 12;

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, key] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !key) return false;
  const expected = Buffer.from(key, 'base64');
  const actual = await scrypt(password, Buffer.from(salt, 'base64'), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export interface Editor { id: number; email: string; name: string }

export async function login(email: string, password: string, cookies: AstroCookies, secure: boolean) {
  const pool = await db();
  const [rows] = await pool.execute<RowDataPacket[]>('SELECT id, email, name, password_hash FROM editors WHERE email = ?', [
    email.trim().toLowerCase(),
  ]);
  const row = rows[0];
  // Constant work even when the account does not exist.
  const ok = row ? await verifyPassword(password, row.password_hash) : (await hashPassword(password), false);
  if (!row || !ok) return false;
  const token = newToken();
  await pool.execute(
    `INSERT INTO editor_sessions (token_hash, editor_id, expires_at) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL ${SESSION_HOURS} HOUR)`,
    [sha256(token), row.id],
  );
  cookies.set(COOKIE, token, { path: '/admin', httpOnly: true, sameSite: 'strict', secure, maxAge: SESSION_HOURS * 3600 });
  return true;
}

export async function currentEditor(cookies: AstroCookies): Promise<Editor | null> {
  const token = cookies.get(COOKIE)?.value;
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const [rows] = await (await db()).execute<RowDataPacket[]>(
    `SELECT e.id, e.email, e.name FROM editor_sessions s JOIN editors e ON e.id = s.editor_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [sha256(token)],
  );
  return (rows[0] as Editor | undefined) ?? null;
}

export async function logout(cookies: AstroCookies) {
  const token = cookies.get(COOKIE)?.value;
  if (token) await (await db()).execute('DELETE FROM editor_sessions WHERE token_hash = ?', [sha256(token)]);
  cookies.delete(COOKIE, { path: '/admin' });
}
