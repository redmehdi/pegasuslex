import { createHash, createHmac, randomBytes } from 'node:crypto';
import { ipHashSalt } from './env';

/** IP seudonimizada (HMAC). No se guarda la IP en claro. */
export function hashIp(ip: string | undefined): string | null {
  const salt = ipHashSalt();
  if (!ip || !salt) return null;
  return createHmac('sha256', salt).update(ip).digest('hex');
}

export const newToken = (): string => randomBytes(32).toString('base64url'); // 43 caracteres
export const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

/** Límite sencillo en memoria: N envíos por ventana y por clave. */
const buckets = new Map<string, number[]>();
export function rateLimited(key: string, max = 8, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= max) {
    buckets.set(key, hits);
    return true;
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return false;
}

export function clientIp(request: Request, fallback?: string): string | undefined {
  const fwd = request.headers.get('x-forwarded-for');
  // El proxy añade la IP real al final de la lista.
  if (fwd) return fwd.split(',').map((s) => s.trim()).filter(Boolean).pop();
  return request.headers.get('x-real-ip') ?? fallback;
}
