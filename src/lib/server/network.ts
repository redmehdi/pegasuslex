/**
 * Pegasus Network data layer (PJ-11 → PJ-16).
 *
 * Flow for organisations, lawyers and requests for help:
 *   apply → verify contact (email link) → editorial review → publish → update / withdraw
 * Private fields (representative email, professional registration, responder
 * emails) are stored here and never rendered on public pages.
 */
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { z } from 'astro/zod';
import { ROUTES, localePath, tn, isLocale, type Locale } from '../../i18n';
import { db } from './db';
import { sendMail } from './mail';
import { notifyEmail, siteUrl } from './env';
import { newToken, sha256 } from './security';

/* ------------------------------------------------------------------ */
/* Vocabularies (stable values stored in the database)                 */
/* ------------------------------------------------------------------ */

export const PROFILE_TYPES = ['ond', 'ngo', 'migrant_led', 'housing', 'research'] as const;
export const LAWYER_AREAS = ['housing', 'discrimination', 'immigration', 'employment', 'criminal', 'administrative'] as const;
export const LAWYER_MODES = ['remote', 'in_person'] as const;
export const LAWYER_OFFERS = ['free_first', 'reduced_fee', 'pro_bono', 'workshop', 'referrals'] as const;
export const CONTACT_METHODS = ['email', 'phone', 'website'] as const;
export const NEWS_TYPES = ['news', 'case_update', 'research', 'event'] as const;
export const CASES = ['redouane', 'hamid'] as const;
export const OPP_STATUSES = ['open', 'filled', 'completed'] as const;

export type ProfileType = (typeof PROFILE_TYPES)[number];
export type NewsType = (typeof NEWS_TYPES)[number];

const VERIFY_DAYS = 7;
const csv = (xs: readonly string[]) => xs.map((x) => x.trim()).filter(Boolean).join(',');
export const splitCsv = (s: string | null | undefined) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean);

/* ------------------------------------------------------------------ */
/* Small read cache, invalidated on every write in this process        */
/* ------------------------------------------------------------------ */

const cache = new Map<string, { at: number; value: unknown }>();
const TTL = 60_000;
async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value as T;
  const value = await load();
  cache.set(key, { at: Date.now(), value });
  return value;
}
export const invalidate = () => cache.clear();

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const str = (max: number) => z.preprocess((v) => (typeof v === 'string' ? v.trim() : ''), z.string().min(1).max(max));
const opt = (max: number) =>
  z.preprocess((v) => (typeof v === 'string' ? v.trim() : ''), z.string().max(max)).transform((v) => (v === '' ? null : v));
const email = z.preprocess((v) => (typeof v === 'string' ? v.trim().toLowerCase() : ''), z.string().max(254).pipe(z.email()));
const optEmail = z
  .preprocess((v) => (typeof v === 'string' ? v.trim().toLowerCase() : ''), z.union([z.literal(''), z.string().max(254).pipe(z.email())]))
  .transform((v) => (v === '' ? null : v));
const url = z.preprocess((v) => (typeof v === 'string' ? v.trim() : ''), z.string().max(300).regex(/^https?:\/\/\S+\.\S+/));
const optUrl = z
  .preprocess((v) => (typeof v === 'string' ? v.trim() : ''), z.union([z.literal(''), z.string().max(300).regex(/^https?:\/\/\S+\.\S+/)]))
  .transform((v) => (v === '' ? null : v));
const checked = z.preprocess((v) => v === 'on' || v === 'true' || v === '1', z.literal(true));
const multi = <T extends readonly [string, ...string[]]>(values: T) => z.array(z.enum(values)).min(1);
const date = z.preprocess((v) => (typeof v === 'string' ? v.trim() : ''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/));
const optDate = z
  .preprocess((v) => (typeof v === 'string' ? v.trim() : ''), z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]))
  .transform((v) => (v === '' ? null : v));

export const orgSchema = z.object({
  name: str(160),
  org_website: optUrl,
  profile_type: z.enum(PROFILE_TYPES),
  country: str(80),
  region: opt(80),
  city: opt(80),
  service_area: str(300),
  languages: str(200),
  services: str(2000),
  eligibility: str(2000),
  how_to_ask: opt(2000),
  public_email: optEmail,
  public_phone: opt(40),
  public_url: optUrl,
  resource_title: opt(200),
  resource_url: optUrl,
  feature_key: opt(40),
  rep_name: str(120),
  rep_role: opt(120),
  rep_email: email,
  authorised: checked,
  consent: checked,
});

export const lawyerSchema = z.object({
  name: str(160),
  firm: opt(160),
  jurisdictions: str(300),
  practice_areas: multi(LAWYER_AREAS),
  languages: str(200),
  modes: multi(LAWYER_MODES),
  offers: multi(LAWYER_OFFERS),
  capacity: opt(200),
  contact_method: z.enum(CONTACT_METHODS),
  contact_value: str(300),
  bar_name: str(160),
  bar_number: str(60),
  private_email: email,
  consent: checked,
});

export const oppSchema = z.object({
  org_name: str(160),
  title: str(200),
  description: str(3000),
  location: str(160),
  languages: str(200),
  time_needed: str(120),
  deadline: optDate,
  how_respond: opt(1000),
  contact_name: str(120),
  private_email: email,
  consent: checked,
});

export const responseSchema = z.object({
  name: str(120),
  email,
  message: str(3000),
  consent: checked,
});

export const resourceSchema = z.object({ title: str(200), url });

export const newsSubmitSchema = z.object({
  type: z.enum(NEWS_TYPES),
  territory: str(120),
  source_name: str(160),
  source_url: url,
  published_at: date,
  lang: z.enum(['en', 'fr', 'es', 'ar']),
  title: str(250),
  summary: str(1500),
  body: opt(8000),
  related_case: z.union([z.enum(CASES), z.literal('')]).transform((v) => (v === '' ? null : v)),
});

/** FormData → object; repeated fields (checkbox groups) become arrays. */
export function formObject(form: FormData, arrays: readonly string[] = []): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of new Set(form.keys())) {
    const values = form.getAll(key).filter((v): v is string => typeof v === 'string');
    out[key] = arrays.includes(key) ? values : values[0];
  }
  for (const a of arrays) out[a] ??= [];
  return out;
}

/** Validates and returns field errors translated for the visitor. */
export function check<T extends z.ZodType>(schema: T, raw: Record<string, unknown>, locale: Locale) {
  const parsed = schema.safeParse(raw);
  if (parsed.success) return { data: parsed.data as z.infer<T>, errors: null };
  const m = tn(locale).messages;
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0] ?? 'form');
    if (errors[field]) continue;
    const value = raw[field];
    errors[field] =
      field === 'consent' || field === 'authorised'
        ? m.fieldConsent
        : /email/.test(field) && value
          ? m.fieldEmail
          : /(url|website)/.test(field) && value
            ? m.fieldUrl
            : Array.isArray(value)
              ? m.fieldChoose
              : /date|deadline|published_at/.test(field) && value
                ? m.fieldDate
                : issue.code === 'too_big'
                  ? m.fieldTooLong
                  : m.fieldRequired;
  }
  return { data: null, errors };
}

/* ------------------------------------------------------------------ */
/* Tokens & email links                                                */
/* ------------------------------------------------------------------ */

type Kind = 'o' | 'l' | 'w';
const TABLE: Record<Kind, 'org_profiles' | 'lawyers' | 'opportunities'> = { o: 'org_profiles', l: 'lawyers', w: 'opportunities' };

/** Tokens carry a one-letter prefix so a single /verify/ or /manage/ page can route them. */
export function parseToken(raw: string | null): { kind: Kind; token: string } | null {
  const m = (raw ?? '').match(/^([olw])\.([A-Za-z0-9_-]{43})$/);
  return m ? { kind: m[1] as Kind, token: m[2]! } : null;
}
const link = (locale: Locale, path: string, query = '') => `${siteUrl()}${localePath(locale, path)}${query}`;
const asLoc = (v: unknown): Locale => (isLocale(v) ? v : 'en');

async function notifyEditors(subject: string, text: string) {
  const to = notifyEmail();
  if (to) await sendMail(to, `[Pegasus editorial] ${subject}`, `${text}\n\n${siteUrl()}/admin/`);
}

async function sendVerify(kind: Kind, token: string, to: string, locale: Locale) {
  const e = tn(locale).emails;
  return sendMail(to, e.verifySubject, e.verifyBody(link(locale, ROUTES.verify, `?token=${kind}.${token}`)));
}

/* ------------------------------------------------------------------ */
/* Applications                                                        */
/* ------------------------------------------------------------------ */

function slugify(name: string) {
  const base = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return base || 'organisation';
}

export async function createOrg(d: z.infer<typeof orgSchema>, locale: Locale, ipHash: string | null) {
  const pool = await db();
  const token = newToken();
  let slug = slugify(d.name);
  const [exists] = await pool.execute<RowDataPacket[]>('SELECT slug FROM org_profiles WHERE slug LIKE ?', [`${slug}%`]);
  if (exists.length) slug = `${slug}-${exists.length + 1}`;
  const [res] = await pool.execute<ResultSetHeader>(
    `INSERT INTO org_profiles (slug, status, feature_key, name, website, profile_type, country, region, city,
       service_area, languages, services, eligibility, how_to_ask, public_email, public_phone, public_url, lang,
       rep_name, rep_role, rep_email, verify_token_hash, verify_expires_at, consent_at, ip_hash)
     VALUES (?, 'pending_verification', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
       UTC_TIMESTAMP() + INTERVAL ${VERIFY_DAYS} DAY, UTC_TIMESTAMP(), ?)`,
    [slug, d.feature_key, d.name, d.org_website, d.profile_type, d.country, d.region, d.city, d.service_area,
     d.languages, d.services, d.eligibility, d.how_to_ask, d.public_email, d.public_phone, d.public_url, locale,
     d.rep_name, d.rep_role, d.rep_email, sha256(token), ipHash],
  );
  if (d.resource_title && d.resource_url) {
    await pool.execute('INSERT INTO org_resources (org_id, title, url, lang) VALUES (?, ?, ?, ?)', [
      res.insertId, d.resource_title, d.resource_url, locale,
    ]);
  }
  await sendVerify('o', token, d.rep_email, locale);
}

export async function createLawyer(d: z.infer<typeof lawyerSchema>, locale: Locale, ipHash: string | null) {
  const pool = await db();
  const token = newToken();
  await pool.execute(
    `INSERT INTO lawyers (status, name, firm, jurisdictions, practice_areas, languages, modes, offers, capacity,
       contact_method, contact_value, bar_name, bar_number, private_email, availability_confirmed_at, lang,
       verify_token_hash, verify_expires_at, consent_at, ip_hash)
     VALUES ('pending_verification', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), ?, ?,
       UTC_TIMESTAMP() + INTERVAL ${VERIFY_DAYS} DAY, UTC_TIMESTAMP(), ?)`,
    [d.name, d.firm, d.jurisdictions, csv(d.practice_areas), d.languages, csv(d.modes), csv(d.offers), d.capacity,
     d.contact_method, d.contact_value, d.bar_name, d.bar_number, d.private_email, locale, sha256(token), ipHash],
  );
  await sendVerify('l', token, d.private_email, locale);
}

export async function createOpportunity(d: z.infer<typeof oppSchema>, locale: Locale, ipHash: string | null) {
  const pool = await db();
  const token = newToken();
  await pool.execute(
    `INSERT INTO opportunities (status, org_name, title, description, location, languages, time_needed, deadline,
       how_respond, contact_name, private_email, lang, verify_token_hash, verify_expires_at, consent_at, ip_hash)
     VALUES ('pending_verification', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP() + INTERVAL ${VERIFY_DAYS} DAY,
       UTC_TIMESTAMP(), ?)`,
    [d.org_name, d.title, d.description, d.location, d.languages, d.time_needed, d.deadline, d.how_respond,
     d.contact_name, d.private_email, locale, sha256(token), ipHash],
  );
  await sendVerify('w', token, d.private_email, locale);
}

/** Email verification: pending_verification → pending_review. */
export async function verifyToken(raw: string | null): Promise<boolean> {
  const p = parseToken(raw);
  if (!p) return false;
  const pool = await db();
  const [res] = await pool.execute<ResultSetHeader>(
    `UPDATE ${TABLE[p.kind]} SET status = 'pending_review', verified_at = UTC_TIMESTAMP(),
       verify_token_hash = NULL, verify_expires_at = NULL
     WHERE verify_token_hash = ? AND status = 'pending_verification' AND verify_expires_at > UTC_TIMESTAMP()`,
    [sha256(p.token)],
  );
  if (res.affectedRows === 1) {
    await notifyEditors('New verified submission', `A ${TABLE[p.kind]} submission is waiting for review.`);
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Public reads                                                        */
/* ------------------------------------------------------------------ */

export interface OrgRow extends RowDataPacket {
  id: number; slug: string; status: string; feature_key: string | null; name: string; website: string | null;
  profile_type: ProfileType; country: string; region: string | null; city: string | null; service_area: string;
  languages: string; services: string; eligibility: string; how_to_ask: string | null; public_email: string | null;
  public_phone: string | null; public_url: string | null; lang: string; published_at: Date | null;
  pending_changes: string | null;
}
const ORG_PUBLIC = `id, slug, status, feature_key, name, website, profile_type, country, region, city, service_area,
  languages, services, eligibility, how_to_ask, public_email, public_phone, public_url, lang, published_at, pending_changes`;

export const listOrgs = () =>
  cached('orgs', async () => {
    const [rows] = await (await db()).query<OrgRow[]>(
      `SELECT ${ORG_PUBLIC} FROM org_profiles WHERE status = 'published' ORDER BY name`,
    );
    return rows;
  });

export async function orgBySlug(slug: string) {
  return (await listOrgs()).find((o) => o.slug === slug) ?? null;
}

export interface ResourceRow extends RowDataPacket { id: number; org_id: number | null; feature_key: string | null; title: string; url: string; lang: string }
export const listResources = () =>
  cached('resources', async () => {
    const [rows] = await (await db()).query<ResourceRow[]>(
      `SELECT r.id, r.org_id, COALESCE(r.feature_key, o.feature_key) AS feature_key, r.title, r.url, r.lang
       FROM org_resources r LEFT JOIN org_profiles o ON o.id = r.org_id
       WHERE r.status = 'published' AND (r.org_id IS NULL OR o.status = 'published') ORDER BY r.id DESC`,
    );
    return rows;
  });

export interface LawyerRow extends RowDataPacket {
  id: number; name: string; firm: string | null; jurisdictions: string; practice_areas: string; languages: string;
  modes: string; offers: string; capacity: string | null; contact_method: string; contact_value: string;
  bar_verified: number; availability_confirmed_at: Date | null;
}
export const listLawyers = () =>
  cached('lawyers', async () => {
    const [rows] = await (await db()).query<LawyerRow[]>(
      `SELECT id, name, firm, jurisdictions, practice_areas, languages, modes, offers, capacity, contact_method,
         contact_value, bar_verified, availability_confirmed_at
       FROM lawyers WHERE status = 'published' ORDER BY availability_confirmed_at DESC`,
    );
    return rows;
  });

export interface OppRow extends RowDataPacket {
  id: number; status: string; org_name: string; title: string; description: string; location: string;
  languages: string; time_needed: string; deadline: string | null; how_respond: string | null; lang: string;
  published_at: Date | null;
}
const OPP_PUBLIC = `id, status, org_name, title, description, location, languages, time_needed,
  DATE_FORMAT(deadline, '%Y-%m-%d') AS deadline, how_respond, lang, published_at`;
export const listOpportunities = () =>
  cached('opps', async () => {
    const [rows] = await (await db()).query<OppRow[]>(
      `SELECT ${OPP_PUBLIC} FROM opportunities WHERE status IN ('open','filled','completed')
       ORDER BY FIELD(status,'open','filled','completed'), published_at DESC`,
    );
    return rows;
  });
export async function opportunity(id: number) {
  return (await listOpportunities()).find((o) => o.id === id) ?? null;
}

/* ------------------------------------------------------------------ */
/* News                                                                */
/* ------------------------------------------------------------------ */

export interface NewsItem {
  id: number; slug: string; type: NewsType; territory: string; source_name: string; source_url: string;
  published_at: string; substantive_updated_at: string | null; original_lang: Locale; editor: string | null;
  org_key: string | null; related_case: string | null; status: string;
  translations: Partial<Record<Locale, { title: string; summary: string; body: string | null }>>;
}
interface NewsRow extends RowDataPacket { [k: string]: unknown }

async function loadNews(where: string, params: unknown[] = []): Promise<NewsItem[]> {
  const pool = await db();
  const [items] = await pool.query<NewsRow[]>(
    `SELECT id, slug, type, territory, source_name, source_url, DATE_FORMAT(published_at,'%Y-%m-%d') AS published_at,
       DATE_FORMAT(substantive_updated_at,'%Y-%m-%d') AS substantive_updated_at, original_lang, editor, org_key,
       related_case, status
     FROM news_items WHERE ${where} ORDER BY COALESCE(substantive_updated_at, published_at) DESC, id DESC`,
    params,
  );
  if (!items.length) return [];
  const [tr] = await pool.query<NewsRow[]>(
    `SELECT news_id, lang, title, summary, body FROM news_translations WHERE news_id IN (?)`,
    [items.map((i) => i.id)],
  );
  return items.map((i) => ({
    ...(i as unknown as NewsItem),
    original_lang: asLoc(i.original_lang),
    translations: Object.fromEntries(
      tr.filter((t) => t.news_id === i.id).map((t) => [t.lang, { title: t.title, summary: t.summary, body: t.body }]),
    ),
  }));
}

export const listNews = () => cached('news', () => loadNews(`status = 'published'`));

/** Translation for a locale, falling back to the original language. */
export function newsText(item: NewsItem, locale: Locale) {
  const own = item.translations[locale];
  const lang: Locale = own ? locale : item.original_lang;
  const text = own ?? item.translations[item.original_lang] ?? Object.values(item.translations)[0]!;
  return { ...text, lang, translated: !!own };
}

export interface Revision { changed_at: string; note: string | null }
export async function newsRevisions(newsId: number, locale: Locale): Promise<Revision[]> {
  const [rows] = await (await db()).query<NewsRow[]>(
    `SELECT DATE_FORMAT(changed_at,'%Y-%m-%d') AS changed_at, note_en, note_fr, note_es, note_ar
     FROM news_revisions WHERE news_id = ? ORDER BY changed_at DESC, id DESC`,
    [newsId],
  );
  return rows.map((r) => ({ changed_at: String(r.changed_at), note: (r[`note_${locale}`] ?? r.note_en ?? null) as string | null }));
}

/* ------------------------------------------------------------------ */
/* Private responses to "Work together" requests                       */
/* ------------------------------------------------------------------ */

export async function respondToOpportunity(
  id: number, d: z.infer<typeof responseSchema>, locale: Locale, ipHash: string | null,
): Promise<boolean> {
  const pool = await db();
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT id, title, private_email, lang FROM opportunities WHERE id = ? AND status = 'open'`, [id],
  );
  const opp = rows[0];
  if (!opp) return false;
  await pool.execute(
    `INSERT INTO opportunity_responses (opportunity_id, name, email, message, lang, consent_at, ip_hash)
     VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(), ?)`,
    [id, d.name, d.email, d.message, locale, ipHash],
  );
  const orgLocale = asLoc(opp.lang);
  const eo = tn(orgLocale).emails;
  // The responder's address goes only to the organiser, as Reply-To.
  await sendMail(opp.private_email, eo.responseSubject(opp.title), eo.responseBody(opp.title, d.name, d.message), {
    replyTo: d.email,
  });
  const er = tn(locale).emails;
  await sendMail(d.email, er.responseCopySubject, er.responseCopyBody(opp.title));
  return true;
}

/* ------------------------------------------------------------------ */
/* Manage links (update / withdraw)                                    */
/* ------------------------------------------------------------------ */

export type Managed =
  | { kind: 'o'; row: OrgRow & { rep_email: string } }
  | { kind: 'l'; row: LawyerRow & { status: string; lang: string; pending_changes: string | null } }
  | { kind: 'w'; row: OppRow };

export async function byManageToken(raw: string | null): Promise<Managed | null> {
  const p = parseToken(raw);
  if (!p) return null;
  const pool = await db();
  const cols = p.kind === 'o' ? `${ORG_PUBLIC}, rep_email` : p.kind === 'l' ? '*' : OPP_PUBLIC;
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT ${cols} FROM ${TABLE[p.kind]} WHERE manage_token_hash = ? LIMIT 1`, [sha256(p.token)],
  );
  return rows[0] ? ({ kind: p.kind, row: rows[0] } as Managed) : null;
}

const ORG_EDITABLE = ['org_website', 'service_area', 'languages', 'services', 'eligibility', 'how_to_ask', 'public_email', 'public_phone', 'public_url'] as const;
export const orgUpdateSchema = orgSchema.pick({
  org_website: true, service_area: true, languages: true, services: true, eligibility: true, how_to_ask: true,
  public_email: true, public_phone: true, public_url: true,
});
export const lawyerUpdateSchema = lawyerSchema.pick({
  jurisdictions: true, languages: true, modes: true, offers: true, capacity: true, contact_method: true, contact_value: true,
});

export async function manageAction(m: Managed, action: string, form: FormData, locale: Locale) {
  const pool = await db();
  const id = m.row.id;
  const table = TABLE[m.kind];
  invalidate();
  if (action === 'withdraw') {
    await pool.execute(`UPDATE ${table} SET status = 'withdrawn' WHERE id = ?`, [id]);
    return { ok: true as const };
  }
  if (m.kind === 'o' && action === 'update') {
    const { data, errors } = check(orgUpdateSchema, formObject(form), locale);
    if (!data) return { ok: false as const, errors };
    await pool.execute(`UPDATE org_profiles SET pending_changes = ? WHERE id = ?`, [JSON.stringify(data), id]);
    await notifyEditors('Profile changes to review', `Organisation #${id} submitted changes.`);
    return { ok: true as const };
  }
  if (m.kind === 'o' && action === 'resource') {
    const { data, errors } = check(resourceSchema, formObject(form), locale);
    if (!data) return { ok: false as const, errors };
    await pool.execute('INSERT INTO org_resources (org_id, title, url, lang) VALUES (?, ?, ?, ?)', [id, data.title, data.url, locale]);
    await notifyEditors('New resource to review', `Organisation #${id} shared a guide or report.`);
    return { ok: true as const };
  }
  if (m.kind === 'o' && action === 'news' && m.row.status === 'published') {
    const { data, errors } = check(newsSubmitSchema, formObject(form), locale);
    if (!data) return { ok: false as const, errors };
    await insertNews({ ...data, org_key: m.row.feature_key ?? `org:${m.row.slug}`, status: 'pending_review', submitted_by_org: id, editor: null });
    await notifyEditors('News update to review', `Organisation #${id} submitted an update.`);
    return { ok: true as const };
  }
  if (m.kind === 'l' && action === 'update') {
    const { data, errors } = check(lawyerUpdateSchema, formObject(form, ['modes', 'offers']), locale);
    if (!data) return { ok: false as const, errors };
    await pool.execute(`UPDATE lawyers SET pending_changes = ?, availability_confirmed_at = UTC_TIMESTAMP() WHERE id = ?`, [
      JSON.stringify({ ...data, modes: csv(data.modes), offers: csv(data.offers) }), id,
    ]);
    await notifyEditors('Lawyer changes to review', `Lawyer #${id} updated availability.`);
    return { ok: true as const };
  }
  if (m.kind === 'l' && action === 'confirm') {
    await pool.execute(`UPDATE lawyers SET availability_confirmed_at = UTC_TIMESTAMP() WHERE id = ?`, [id]);
    return { ok: true as const };
  }
  if (m.kind === 'w' && action === 'status') {
    const status = String(form.get('status') ?? '');
    if (!(OPP_STATUSES as readonly string[]).includes(status) || !(OPP_STATUSES as readonly string[]).includes(m.row.status)) {
      return { ok: false as const, errors: {} };
    }
    await pool.execute(`UPDATE opportunities SET status = ? WHERE id = ?`, [status, id]);
    return { ok: true as const };
  }
  return { ok: false as const, errors: {} };
}

/* ------------------------------------------------------------------ */
/* Editorial (used by /admin)                                          */
/* ------------------------------------------------------------------ */

export async function insertNews(d: {
  type: NewsType; territory: string; source_name: string; source_url: string; published_at: string; lang: Locale;
  title: string; summary: string; body: string | null; related_case: string | null; org_key: string | null;
  status: 'pending_review' | 'published'; submitted_by_org: number | null; editor: string | null;
}) {
  const pool = await db();
  const slugBase = `${d.published_at}-${slugify(d.title)}`.slice(0, 100);
  const [dupes] = await pool.execute<RowDataPacket[]>('SELECT slug FROM news_items WHERE slug LIKE ?', [`${slugBase}%`]);
  const slug = dupes.length ? `${slugBase}-${dupes.length + 1}` : slugBase;
  const [res] = await pool.execute<ResultSetHeader>(
    `INSERT INTO news_items (slug, type, territory, source_name, source_url, published_at, original_lang, editor,
       org_key, related_case, status, submitted_by_org) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [slug, d.type, d.territory, d.source_name, d.source_url, d.published_at, d.lang, d.editor, d.org_key,
     d.related_case, d.status, d.submitted_by_org],
  );
  await pool.execute('INSERT INTO news_translations (news_id, lang, title, summary, body) VALUES (?, ?, ?, ?, ?)', [
    res.insertId, d.lang, d.title, d.summary, d.body,
  ]);
  invalidate();
  return { id: res.insertId, slug };
}

export async function saveTranslations(newsId: number, form: FormData) {
  const pool = await db();
  for (const l of ['en', 'fr', 'es', 'ar'] as const) {
    const title = String(form.get(`title_${l}`) ?? '').trim();
    const summary = String(form.get(`summary_${l}`) ?? '').trim();
    const body = String(form.get(`body_${l}`) ?? '').trim();
    if (title && summary) {
      await pool.execute(
        `INSERT INTO news_translations (news_id, lang, title, summary, body) VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title), summary = VALUES(summary), body = VALUES(body)`,
        [newsId, l, title.slice(0, 250), summary, body || null],
      );
    } else if (!title && !summary) {
      await pool.execute('DELETE FROM news_translations WHERE news_id = ? AND lang = ? AND lang <> (SELECT original_lang FROM news_items WHERE id = ?)', [newsId, l, newsId]);
    }
  }
  invalidate();
}

export interface Queue {
  orgs: RowDataPacket[]; lawyers: RowDataPacket[]; opps: RowDataPacket[]; resources: RowDataPacket[];
  news: NewsItem[]; orgChanges: RowDataPacket[]; lawyerChanges: RowDataPacket[];
}
export async function editorialQueue(): Promise<Queue> {
  const pool = await db();
  const q = async (sql: string) => (await pool.query<RowDataPacket[]>(sql))[0];
  return {
    orgs: await q(`SELECT * FROM org_profiles WHERE status = 'pending_review' ORDER BY verified_at`),
    lawyers: await q(`SELECT * FROM lawyers WHERE status = 'pending_review' ORDER BY verified_at`),
    opps: await q(`SELECT * FROM opportunities WHERE status = 'pending_review' ORDER BY verified_at`),
    resources: await q(`SELECT r.*, o.name AS org_name FROM org_resources r JOIN org_profiles o ON o.id = r.org_id
                        WHERE r.status = 'pending_review' AND o.status = 'published'`),
    news: await loadNews(`status = 'pending_review'`),
    orgChanges: await q(`SELECT id, slug, name, pending_changes FROM org_profiles WHERE pending_changes IS NOT NULL AND status = 'published'`),
    lawyerChanges: await q(`SELECT id, name, pending_changes FROM lawyers WHERE pending_changes IS NOT NULL AND status = 'published'`),
  };
}

export const allNewsForEditors = () => loadNews(`status IN ('published','withdrawn','pending_review')`);

function publicLinkFor(kind: Kind, row: RowDataPacket, locale: Locale) {
  if (kind === 'o') return link(locale, `${ROUTES.orgs}${row.slug}/`);
  if (kind === 'l') return link(locale, ROUTES.lawyers, `#lawyer-${row.id}`);
  return link(locale, `${ROUTES.board}${row.id}/`);
}
const privateEmailOf = (kind: Kind, row: RowDataPacket) => (kind === 'o' ? row.rep_email : row.private_email) as string;

/** Approve or reject an application; on approval a fresh manage link is emailed. */
export async function decide(kind: Kind, id: number, approve: boolean, editor: string, note: string, barVerified = false) {
  const pool = await db();
  const table = TABLE[kind];
  const [rows] = await pool.execute<RowDataPacket[]>(`SELECT * FROM ${table} WHERE id = ? AND status = 'pending_review'`, [id]);
  const row = rows[0];
  if (!row) return false;
  const locale = asLoc(row.lang);
  const e = tn(locale).emails;
  if (approve) {
    const manage = newToken();
    const status = kind === 'w' ? 'open' : 'published';
    await pool.execute(
      `UPDATE ${table} SET status = ?, manage_token_hash = ?, reviewed_by = ?, reviewed_at = UTC_TIMESTAMP(),
         review_note = ?, published_at = UTC_TIMESTAMP() ${kind === 'l' ? ', bar_verified = ?' : ''} WHERE id = ?`,
      kind === 'l' ? [status, sha256(manage), editor, note || null, barVerified ? 1 : 0, id] : [status, sha256(manage), editor, note || null, id],
    );
    if (kind === 'o') await pool.execute(`UPDATE org_resources SET status = 'published', reviewed_at = UTC_TIMESTAMP() WHERE org_id = ? AND status = 'pending_review'`, [id]);
    await sendMail(privateEmailOf(kind, row), e.publishedSubject, e.publishedBody(publicLinkFor(kind, row, locale), link(locale, ROUTES.manage, `?token=${kind}.${manage}`)));
  } else {
    await pool.execute(
      `UPDATE ${table} SET status = 'rejected', reviewed_by = ?, reviewed_at = UTC_TIMESTAMP(), review_note = ? WHERE id = ?`,
      [editor, note || null, id],
    );
    await sendMail(privateEmailOf(kind, row), e.rejectedSubject, e.rejectedBody(note));
  }
  invalidate();
  return true;
}

export async function decideChanges(kind: 'o' | 'l', id: number, approve: boolean) {
  const pool = await db();
  const table = TABLE[kind];
  const [rows] = await pool.execute<RowDataPacket[]>(`SELECT pending_changes FROM ${table} WHERE id = ?`, [id]);
  const raw = rows[0]?.pending_changes;
  if (!raw) return false;
  if (approve) {
    const c = JSON.parse(raw) as Record<string, string | null>;
    if (kind === 'o') {
      await pool.execute(
        `UPDATE org_profiles SET website = ?, service_area = ?, languages = ?, services = ?, eligibility = ?, how_to_ask = ?,
           public_email = ?, public_phone = ?, public_url = ?, pending_changes = NULL WHERE id = ?`,
        [...ORG_EDITABLE.map((k) => c[k] ?? null), id],
      );
    } else {
      await pool.execute(
        `UPDATE lawyers SET jurisdictions = ?, languages = ?, modes = ?, offers = ?, capacity = ?, contact_method = ?,
           contact_value = ?, pending_changes = NULL WHERE id = ?`,
        [c.jurisdictions, c.languages, c.modes, c.offers, c.capacity ?? null, c.contact_method, c.contact_value, id],
      );
    }
  } else {
    await pool.execute(`UPDATE ${table} SET pending_changes = NULL WHERE id = ?`, [id]);
  }
  invalidate();
  return true;
}

export async function decideResource(id: number, approve: boolean) {
  await (await db()).execute(`UPDATE org_resources SET status = ?, reviewed_at = UTC_TIMESTAMP() WHERE id = ?`, [approve ? 'published' : 'rejected', id]);
  invalidate();
}

export async function setNewsStatus(id: number, status: 'published' | 'withdrawn' | 'rejected', editor: string) {
  await (await db()).execute(`UPDATE news_items SET status = ?, editor = COALESCE(editor, ?) WHERE id = ?`, [status, editor, id]);
  invalidate();
}

/** Editor update of a news item. A correction note creates a public revision entry. */
export async function updateNews(id: number, form: FormData, editor: string) {
  const pool = await db();
  const g = (k: string) => String(form.get(k) ?? '').trim();
  const type = g('type');
  const relatedCase = g('related_case');
  await pool.execute(
    `UPDATE news_items SET type = ?, territory = ?, source_name = ?, source_url = ?, published_at = ?, org_key = ?,
       related_case = ?, editor = ? WHERE id = ?`,
    [(NEWS_TYPES as readonly string[]).includes(type) ? type : 'news', g('territory'), g('source_name'), g('source_url'),
     g('published_at'), g('org_key') || null, (CASES as readonly string[]).includes(relatedCase) ? relatedCase : null, editor, id],
  );
  await saveTranslations(id, form);
  const notes = { en: g('note_en'), fr: g('note_fr'), es: g('note_es'), ar: g('note_ar') };
  if (Object.values(notes).some(Boolean)) {
    await pool.execute(
      `INSERT INTO news_revisions (news_id, editor, note_en, note_fr, note_es, note_ar) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, editor, notes.en || null, notes.fr || null, notes.es || null, notes.ar || null],
    );
    if (form.get('substantive') === 'on') {
      await pool.execute(`UPDATE news_items SET substantive_updated_at = UTC_DATE() WHERE id = ?`, [id]);
    }
  }
  invalidate();
}
