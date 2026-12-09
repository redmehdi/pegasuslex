/**
 * Idiomas del sitio.
 * - English is the default edition, served at the root (/).
 * - French, Spanish and Arabic (Modern Standard Arabic) live under /fr/, /es/, /ar/.
 * - URL slugs are shared across languages (/manifesto/, /fr/manifesto/…), so the
 *   equivalent page of any route is predictable and bookmarks stay in their language.
 */
export const LOCALES = ['en', 'fr', 'es', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_LABEL: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  ar: 'العربية',
};

export const OG_LOCALE: Record<Locale, string> = {
  en: 'en_GB',
  fr: 'fr_FR',
  es: 'es_ES',
  ar: 'ar_AR',
};

/** Locale tag for Intl date formatting (Arabic with Latin digits, as used in the Maghreb). */
export const INTL_LOCALE: Record<Locale, string> = {
  en: 'en-GB',
  fr: 'fr-FR',
  es: 'es-ES',
  ar: 'ar-u-nu-latn',
};

export const isLocale = (v: unknown): v is Locale =>
  typeof v === 'string' && (LOCALES as readonly string[]).includes(v);

export const dirOf = (l: Locale): 'ltr' | 'rtl' => (l === 'ar' ? 'rtl' : 'ltr');

/** Prefix for a locale: '' for English, '/fr' etc. for the others. */
export const prefixOf = (l: Locale): string => (l === DEFAULT_LOCALE ? '' : `/${l}`);

/**
 * Builds a localized URL path. `path` is the language-neutral path, starting and
 * ending with '/', e.g. '/manifesto/'. Hash fragments are kept.
 */
export function localePath(l: Locale, path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${prefixOf(l)}${clean}` || '/';
}

/** Reads the locale and the neutral path from a URL pathname. */
export function splitPath(pathname: string): { locale: Locale; path: string } {
  const m = pathname.match(/^\/(fr|es|ar)(\/.*)?$/);
  if (m) return { locale: m[1] as Locale, path: m[2] || '/' };
  return { locale: 'en', path: pathname || '/' };
}

/** getStaticPaths helper for `[...lang]` routes: undefined = English at the root. */
export function localeStaticPaths() {
  return LOCALES.map((locale) => ({
    params: { lang: locale === DEFAULT_LOCALE ? undefined : locale },
    props: { locale },
  }));
}

/** Resolves the `[...lang]` param of an on-demand route (null = not a valid locale). */
export function localeFromParam(param: string | undefined): Locale | null {
  if (param === undefined || param === '') return 'en';
  return isLocale(param) && param !== 'en' ? param : null;
}

/** Language-neutral paths of the main sections (identical in every edition). */
export const ROUTES = {
  home: '/',
  story: '/our-story/',
  // Permanent URL of the Barcelona documentary feature (never displaced by news).
  barcelona: '/redouane/',
  redouane: '/redouane/',
  support: '/support/',
  guideSpain: '/support/housing-discrimination-spain/',
  network: '/network/',
  orgs: '/network/organisations/',
  lawyers: '/network/lawyers/',
  board: '/network/work-together/',
  join: '/network/join/',
  joinOrg: '/network/join/organisation/',
  joinLawyer: '/network/join/lawyer/',
  joinOpportunity: '/network/join/opportunity/',
  news: '/news/',
  about: '/about/',
  contact: '/contact/',
  why: '/about/why-we-created-pegasus/',
  verify: '/verify/',
  manage: '/manage/',
  initiatives: '/initiatives/',
  directory: '/directory/',
  manifesto: '/manifesto/',
  participate: '/participate/',
  participateThanks: '/participate/thanks/',
  newsletterThanks: '/newsletter/thanks/',
  newsletterConfirm: '/newsletter/confirm/',
  newsletterUnsubscribe: '/newsletter/unsubscribe/',
  formError: '/form-error/',
  privacy: '/privacy/',
  cookies: '/cookies/',
} as const;

/** Alternates for a page that exists in every language under the same neutral path. */
export function allAlternates(path: string): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)])) as Record<Locale, string>;
}
