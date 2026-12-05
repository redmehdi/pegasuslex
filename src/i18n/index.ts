import type { Dict } from './ui/en';
import { en } from './ui/en';
import { fr } from './ui/fr';
import { es } from './ui/es';
import { ar } from './ui/ar';
import type { Locale } from './config';

const DICTS: Record<Locale, Dict> = { en, fr, es, ar };

/** Typed UI dictionary for a locale. */
export const t = (locale: Locale): Dict => DICTS[locale];

export * from './config';
export type { Dict };
