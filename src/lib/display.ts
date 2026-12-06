import { INTL_LOCALE, type Locale } from '../i18n/config';

/** Countries offered in network forms (ISO 3166-1 alpha-2; "XX" = other). */
export const COUNTRIES = ['ES', 'MA', 'FR', 'BE', 'NL', 'DE', 'IT', 'PT', 'GB', 'DZ', 'TN', 'SN', 'XX'] as const;

const cache = new Map<string, Intl.DisplayNames>();
function names(locale: Locale, type: 'region' | 'language') {
  const key = `${locale}:${type}`;
  if (!cache.has(key)) cache.set(key, new Intl.DisplayNames([INTL_LOCALE[locale], 'en'], { type, fallback: 'code' }));
  return cache.get(key)!;
}

/** Localized country name; "XX" or unknown codes are returned as written. */
export function countryName(code: string, locale: Locale, other = '—') {
  if (code === 'XX') return other;
  return /^[A-Z]{2}$/.test(code) ? (names(locale, 'region').of(code) ?? code) : code;
}

/** Localized language name for a BCP 47 code. */
export const languageName = (code: string, locale: Locale) => names(locale, 'language').of(code) ?? code;

export const token = (s: string) => s.trim().toLowerCase();

export function formatDate(iso: string | Date, locale: Locale, style: 'long' | 'medium' = 'long') {
  const d = typeof iso === 'string' ? new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso) : iso;
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: style, timeZone: 'UTC' }).format(d);
}
