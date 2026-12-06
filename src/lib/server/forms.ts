import { z } from 'astro/zod';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { PRIVACY_VERSION, REGISTRATION_KINDS, asLocale } from '../../config/forms';
import { ROUTES, localePath, t, type Locale } from '../../i18n';
import { db, DbNotConfiguredError } from './db';
import { mailEnabled, sendMail } from './mail';
import { notifyEmail, siteUrl } from './env';
import { newToken, sha256 } from './security';

/* ------------------------------------------------------------------ */
/* Respuestas: JSON para fetch(), redirección 303 sin JavaScript       */
/* ------------------------------------------------------------------ */

export interface FormResult {
  ok: boolean;
  status: number;
  message: string;
  errors?: Record<string, string>;
  /** Página a la que redirigir cuando el navegador no usa JavaScript. */
  redirect: string;
}

export function respond(request: Request, result: FormResult): Response {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  if (wantsJson) {
    return new Response(
      JSON.stringify({ ok: result.ok, message: result.message, errors: result.errors ?? {} }),
      {
        status: result.status,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      },
    );
  }
  return new Response(null, { status: 303, headers: { location: result.redirect } });
}

export const errorPage = (locale: Locale) => localePath(locale, ROUTES.formError);

export function failure(
  locale: Locale,
  kind: 'invalid' | 'rate' | 'unavailable' | 'error',
  errors?: Record<string, string>,
): FormResult {
  const status = { invalid: 422, rate: 429, unavailable: 503, error: 500 }[kind];
  return { ok: false, status, message: t(locale).messages[kind], errors, redirect: errorPage(locale) };
}

const unavailableDbCodes = new Set([
  'ER_ACCESS_DENIED_ERROR', 'ER_DBACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR',
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENOTFOUND', 'EAI_AGAIN',
  'PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED', 'HANDSHAKE_NO_SSL_SUPPORT', 'ERR_TLS_CERT_ALTNAME_INVALID',
  'SELF_SIGNED_CERT_IN_CHAIN', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
]);

export function serverFailure(locale: Locale, err: unknown): FormResult {
  if (err instanceof DbNotConfiguredError) {
    console.error('[forms] database not configured');
    return failure(locale, 'unavailable');
  }
  const code = err instanceof Error && 'code' in err && typeof err.code === 'string' ? err.code : undefined;
  console.error('[forms] database error:', code ?? 'unknown error');
  if (code && unavailableDbCodes.has(code)) return failure(locale, 'unavailable');
  return failure(locale, 'error');
}

/* ------------------------------------------------------------------ */
/* Validación                                                          */
/* ------------------------------------------------------------------ */

/** Campo de texto opcional: ausente o vacío → null. */
const text = (max: number) =>
  z
    .preprocess((v) => (typeof v === 'string' ? v : ''), z.string().trim().max(max))
    .transform((v) => (v === '' ? null : v));

const emailField = z.string().trim().toLowerCase().max(254).pipe(z.email());
const checkbox = z.preprocess((v) => v === 'on' || v === 'true' || v === '1', z.boolean());
const kinds = REGISTRATION_KINDS;

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: emailField,
  phone: text(40).refine((v) => v === null || /^[+()\d\s.-]{6,40}$/.test(v)),
  country: text(80),
  city: text(80),
  languages: text(200),
  kind: z.enum(kinds),
  message: z.string().trim().min(10).max(4000),
  newsletter: checkbox,
  consent: checkbox.refine((v) => v === true),
});

export const newsletterSchema = z.object({
  email: emailField,
  name: text(120),
  consent: checkbox.refine((v) => v === true),
});

/** Convierte FormData en objeto y valida; devuelve errores por campo. */
export function validate<T extends z.ZodType>(
  schema: T,
  form: FormData,
  locale: Locale,
): { data: z.infer<T>; errors: null } | { data: null; errors: Record<string, string> } {
  const raw: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (typeof v === 'string') raw[k] = v;
  const parsed = schema.safeParse(raw);
  if (parsed.success) return { data: parsed.data, errors: null };
  const msgs = t(locale).messages;
  const labels = msgs.fields as Record<string, string>;
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0] ?? 'form');
    errors[field] ??= labels[field] ?? msgs.invalid;
  }
  return { data: null, errors };
}

/** Campo trampa para bots: si viene relleno, se descarta en silencio. */
export const isBot = (form: FormData) => String(form.get('website') ?? '').trim() !== '';

/* ------------------------------------------------------------------ */
/* Registro de colaboración                                            */
/* ------------------------------------------------------------------ */

export async function saveRegistration(
  data: z.infer<typeof registrationSchema>,
  locale: Locale,
  ipHash: string | null,
): Promise<void> {
  const pool = await db();
  const [registration] = await pool.execute<ResultSetHeader>(
    `INSERT INTO registrations
       (kind, name, email, phone, country, city, languages, message, locale,
        newsletter_opt_in, consent_privacy_version, consent_at, ip_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), ?)`,
    [
      data.kind,
      data.name,
      data.email,
      data.phone,
      data.country,
      data.city,
      data.languages,
      data.message,
      locale,
      data.newsletter ? 1 : 0,
      PRIVACY_VERSION,
      ipHash,
    ],
  );

  const to = notifyEmail();
  if (!to) return;

  const id = registration.insertId;
  if (!mailEnabled()) {
    console.warn(`[registration] notification for #${id} requires SMTP_HOST, SMTP_USER and SMTP_PASSWORD`);
    return;
  }

  const kindLabel = t('en').form.kinds[data.kind];
  const sent = await sendMail(
    to,
    `New Pegasus Justice registration #${id}`,
    [
      `Registration #${id} was saved on ${siteUrl()}.`,
      `The selected contribution is ${kindLabel} and the form language is ${locale}.`,
      'Open the registrations table in phpMyAdmin to review it.',
    ].join('\n\n'),
  );
  if (!sent) {
    console.warn(`[registration] notification delivery failed for #${id}`);
  }
}

/* ------------------------------------------------------------------ */
/* Boletín (doble confirmación)                                        */
/* ------------------------------------------------------------------ */

interface SubscriberRow extends RowDataPacket {
  id: number;
  status: 'pendiente' | 'confirmado' | 'baja';
  locale: string;
  unsubscribe_token: string;
}

const confirmLink = (locale: Locale, token: string) =>
  `${siteUrl()}${localePath(locale, ROUTES.newsletterConfirm)}?token=${token}`;
export const unsubscribeLink = (locale: Locale, token: string) =>
  `${siteUrl()}${localePath(locale, ROUTES.newsletterUnsubscribe)}?token=${token}`;

const CONFIRM_DAYS = 7;

/**
 * Alta o reactivación. Nunca revela si el correo ya existía.
 * Devuelve true si se envió (o no hacía falta) el correo de confirmación.
 */
export async function subscribe(
  email: string,
  name: string | null,
  locale: Locale,
  source: string,
  ipHash: string | null,
): Promise<{ mailed: boolean }> {
  const pool = await db();
  const [rows] = await pool.execute<SubscriberRow[]>(
    'SELECT id, status, locale, unsubscribe_token FROM newsletter_subscribers WHERE email = ? LIMIT 1',
    [email],
  );
  const existing = rows[0];

  if (existing?.status === 'confirmado') {
    const e = t(locale).emails;
    const mailed = await sendMail(
      email,
      e.alreadySubject,
      e.alreadyBody(unsubscribeLink(locale, existing.unsubscribe_token)),
    );
    return { mailed };
  }

  const token = newToken();
  const tokenHash = sha256(token);

  if (existing) {
    await pool.execute(
      `UPDATE newsletter_subscribers
          SET status = 'pendiente', name = COALESCE(?, name), locale = ?, source = ?,
              confirm_token_hash = ?, confirm_expires_at = UTC_TIMESTAMP() + INTERVAL ${CONFIRM_DAYS} DAY,
              consent_privacy_version = ?, consent_at = UTC_TIMESTAMP(),
              unsubscribed_at = NULL, ip_hash = ?
        WHERE id = ?`,
      [name, locale, source, tokenHash, PRIVACY_VERSION, ipHash, existing.id],
    );
  } else {
    await pool.execute(
      `INSERT INTO newsletter_subscribers
         (email, name, locale, status, source, confirm_token_hash, confirm_expires_at,
          unsubscribe_token, consent_privacy_version, consent_at, ip_hash)
       VALUES (?, ?, ?, 'pendiente', ?, ?, UTC_TIMESTAMP() + INTERVAL ${CONFIRM_DAYS} DAY,
               ?, ?, UTC_TIMESTAMP(), ?)`,
      [email, name, locale, source, tokenHash, newToken(), PRIVACY_VERSION, ipHash],
    );
  }

  if (!mailEnabled()) return { mailed: false };

  const e = t(locale).emails;
  const mailed = await sendMail(email, e.confirmSubject, e.confirmBody(confirmLink(locale, token), CONFIRM_DAYS));
  return { mailed };
}

export async function confirmSubscription(token: string): Promise<boolean> {
  const pool = await db();
  const [res] = await pool.execute<ResultSetHeader>(
    `UPDATE newsletter_subscribers
        SET status = 'confirmado', confirmed_at = UTC_TIMESTAMP(),
            confirm_token_hash = NULL, confirm_expires_at = NULL
      WHERE confirm_token_hash = ? AND status = 'pendiente'
        AND confirm_expires_at > UTC_TIMESTAMP()`,
    [sha256(token)],
  );
  return res.affectedRows === 1;
}

export async function findLocaleByUnsubscribeToken(token: string): Promise<Locale | null> {
  const pool = await db();
  const [rows] = await pool.execute<SubscriberRow[]>(
    'SELECT locale FROM newsletter_subscribers WHERE unsubscribe_token = ? LIMIT 1',
    [token],
  );
  return rows[0] ? asLocale(rows[0].locale) : null;
}

export async function unsubscribe(token: string): Promise<boolean> {
  const pool = await db();
  const [res] = await pool.execute<ResultSetHeader>(
    `UPDATE newsletter_subscribers
        SET status = 'baja', unsubscribed_at = UTC_TIMESTAMP(),
            confirm_token_hash = NULL, confirm_expires_at = NULL
      WHERE unsubscribe_token = ? AND status <> 'baja'`,
    [token],
  );
  return res.affectedRows === 1;
}

export const isTokenShaped = (t: string | null): t is string =>
  !!t && /^[A-Za-z0-9_-]{43}$/.test(t);
