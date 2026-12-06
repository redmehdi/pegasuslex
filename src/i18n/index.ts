import type { Dict } from './ui/en';
import { en } from './ui/en';
import { fr } from './ui/fr';
import { es } from './ui/es';
import { ar } from './ui/ar';
import type { Locale } from './config';

const DICTS: Record<Locale, Dict> = { en, fr, es, ar };

/** Typed UI dictionary for a locale. */
export const t = (locale: Locale): Dict => DICTS[locale];

import { netEn, type NetDict } from './net/en';
import { netFr } from './net/fr';
import { netEs } from './net/es';
import { netAr } from './net/ar';

const NET: Record<Locale, NetDict> = { en: netEn, fr: netFr, es: netEs, ar: netAr };

/** Typed dictionary for support, network, news and about sections. */
export const tn = (locale: Locale): NetDict => NET[locale];

export * from './config';
export type { NetDict };
export type { Dict };
