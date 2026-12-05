/**
 * Form options shared by the client and the server.
 * Labels and messages live in the UI dictionaries (src/i18n/ui/<lang>.ts).
 */
import { isLocale, type Locale } from '../i18n/config';

export const PRIVACY_VERSION = '2026-12-05';

/** Stable values stored in the database (do not translate or rename). */
export const REGISTRATION_KINDS = [
  'testimonio',
  'traduccion',
  'fuentes',
  'tecnologia',
  'asociacion',
  'otro',
] as const;

/** Reads a locale from a form field; legacy 'ary' maps to Arabic. */
export const asLocale = (v: unknown): Locale => (v === 'ary' ? 'ar' : isLocale(v) ? v : 'en');
