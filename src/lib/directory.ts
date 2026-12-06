/**
 * The organisations directory merges editorial features (static, sourced) with
 * organisations registered through the network (MySQL). If the database is
 * unavailable, the editorial features are still shown.
 */
import { FEATURES, type Feature } from '../data/network-features';
import type { Locale } from '../i18n/config';
import { listOrgs, splitCsv, type OrgRow } from './server/network';
import { countryName, languageName, token } from './display';

export interface DirectoryEntry {
  slug: string;
  name: string;
  type: Feature['type'];
  country: string;
  countryLabel: string;
  place: string;
  languages: string[];
  serviceArea: string;
  eligibility: string;
  member: boolean;
  feature: Feature | null;
  org: OrgRow | null;
}

export async function directory(locale: Locale): Promise<{ entries: DirectoryEntry[]; dbOk: boolean }> {
  let orgs: OrgRow[] = [];
  let dbOk = true;
  try {
    orgs = await listOrgs();
  } catch {
    dbOk = false;
  }
  const claimed = new Map(orgs.filter((o) => o.feature_key).map((o) => [o.feature_key!, o]));
  const fromFeatures = FEATURES.map((f): DirectoryEntry => ({
    slug: f.slug,
    name: f.name,
    type: f.type,
    country: f.country,
    countryLabel: countryName(f.country, locale),
    place: [f.region, countryName(f.country, locale)].filter(Boolean).join(', '),
    languages: f.languages.map((l) => languageName(l, locale)),
    serviceArea: f.serviceArea[locale],
    eligibility: f.eligibility[locale],
    member: claimed.has(f.key),
    feature: f,
    org: claimed.get(f.key) ?? null,
  }));
  const fromDb = orgs
    .filter((o) => !o.feature_key || !FEATURES.some((f) => f.key === o.feature_key))
    .map((o): DirectoryEntry => ({
      slug: o.slug,
      name: o.name,
      type: o.profile_type,
      country: o.country,
      countryLabel: countryName(o.country, locale),
      place: [o.city, o.region, countryName(o.country, locale)].filter(Boolean).join(', '),
      languages: splitCsv(o.languages),
      serviceArea: o.service_area,
      eligibility: o.eligibility,
      member: true,
      feature: null,
      org: o,
    }));
  const collator = new Intl.Collator(locale);
  return { entries: [...fromFeatures, ...fromDb].sort((a, b) => collator.compare(a.name, b.name)), dbOk };
}

export const entryTokens = (e: DirectoryEntry) => ({
  type: e.type,
  country: e.country,
  language: e.languages.map(token).join('|'),
});
