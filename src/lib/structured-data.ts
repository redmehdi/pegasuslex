/**
 * JSON-LD (schema.org) for every page: the organisation, the website and the page
 * itself, plus any page-specific nodes (e.g. a NewsArticle). Agents and search
 * engines read it to learn what Pegasus Justice is and how to reach it.
 */
import { ORG, SITE } from '../config/site';
import { ROUTES, localePath, t, type Locale } from '../i18n';

export type PageType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'ItemPage';

const abs = (p: string) => new URL(p, SITE.url).href;
export const ORG_ID = `${SITE.url}/#organization`;
export const WEBSITE_ID = `${SITE.url}/#website`;

export function organization(locale: Locale) {
  const email = SITE.contactEmail;
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    url: abs('/'),
    logo: { '@type': 'ImageObject', url: abs('/favicon.svg') },
    image: abs(SITE.ogImage('en')),
    description: t(locale).meta.siteDescription,
    ...(email ? { email } : {}),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'general enquiries',
      url: abs(localePath(locale, ROUTES.contact)),
      ...(email ? { email } : {}),
      availableLanguage: [...ORG.languages],
    },
    founder: { '@type': 'Person', name: ORG.founder.name, url: abs(ORG.founder.path) },
    knowsLanguage: [...ORG.languages],
    ...(ORG.sameAs.length ? { sameAs: [...ORG.sameAs] } : {}),
  };
}

export function website() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE.name,
    url: abs('/'),
    inLanguage: [...ORG.languages],
    publisher: { '@id': ORG_ID },
  };
}

export interface PageLd {
  locale: Locale;
  canonical: string;
  title: string;
  description: string;
  type: PageType;
  isHome: boolean;
  extra?: Record<string, unknown>[];
}

/** The full @graph for a page, ready to embed. */
export function pageGraph(p: PageLd) {
  const page = {
    '@type': p.type,
    '@id': `${p.canonical}#webpage`,
    url: p.canonical,
    name: p.title,
    description: p.description,
    inLanguage: p.locale,
    isPartOf: { '@id': WEBSITE_ID },
    ...(p.isHome || p.type === 'AboutPage' || p.type === 'ContactPage' ? { about: { '@id': ORG_ID } } : {}),
  };
  return { '@context': 'https://schema.org', '@graph': [organization(p.locale), website(), page, ...(p.extra ?? [])] };
}

/** Serialises JSON-LD so it is safe inside a <script> element. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
