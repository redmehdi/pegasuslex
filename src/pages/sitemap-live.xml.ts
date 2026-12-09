/**
 * Sitemap for server-rendered pages (homepage, Redouane's story, news,
 * network directories and profiles), with reciprocal hreflang in all languages.
 * Pre-rendered pages are listed by @astrojs/sitemap in sitemap-index.xml.
 */
import type { APIRoute } from 'astro';
import { LOCALES, ROUTES, localePath } from '../i18n';
import { FEATURES } from '../data/network-features';
import { listLawyers, listNews, listOpportunities, listOrgs } from '../lib/server/network';

export const prerender = false;

/** YYYY-MM-DD of a date value, or null. */
const day = (d: Date | string | null | undefined): string | null => {
  if (!d) return null;
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? null : t.toISOString().slice(0, 10);
};
/** The most recent of several dates (YYYY-MM-DD strings compare in order). */
const newest = (...ds: (string | null)[]): string => ds.filter((d): d is string => !!d).sort().at(-1)!;

export const GET: APIRoute = async ({ site }) => {
  const base = site!.href.replace(/\/$/, '');
  // Code and editorial copy change with each deploy; database rows carry their own dates.
  const deployed = day(__CONTENT_UPDATED__)!;
  const paths: { path: string; lastmod: string }[] = [
    ...FEATURES.map((f) => ({ path: `${ROUTES.orgs}${f.slug}/`, lastmod: newest(deployed, f.checked) })),
  ];
  let newsDate: string | null = null;
  let orgsDate: string | null = null;
  let lawyersDate: string | null = null;
  let boardDate: string | null = null;
  try {
    for (const o of await listOrgs()) {
      orgsDate = newest(orgsDate, day(o.published_at));
      if (!o.feature_key) paths.push({ path: `${ROUTES.orgs}${o.slug}/`, lastmod: newest(deployed, day(o.published_at)) });
    }
    for (const n of await listNews()) {
      const d = n.substantive_updated_at ?? n.published_at;
      newsDate = newest(newsDate, d);
      paths.push({ path: `${ROUTES.news}${n.slug}/`, lastmod: d });
    }
    for (const o of await listOpportunities()) {
      boardDate = newest(boardDate, day(o.published_at));
      paths.push({ path: `${ROUTES.board}${o.id}/`, lastmod: newest(deployed, day(o.published_at)) });
    }
    for (const l of await listLawyers()) lawyersDate = newest(lawyersDate, day(l.availability_confirmed_at));
  } catch {
    /* database unavailable: list the fixed pages only */
  }
  paths.unshift(
    { path: '/', lastmod: newest(deployed, newsDate, boardDate) },
    { path: ROUTES.redouane, lastmod: deployed },
    { path: ROUTES.news, lastmod: newest(deployed, newsDate) },
    { path: ROUTES.orgs, lastmod: newest(deployed, orgsDate) },
    { path: ROUTES.lawyers, lastmod: newest(deployed, lawyersDate) },
    { path: ROUTES.board, lastmod: newest(deployed, boardDate) },
  );
  const urls = paths
    .flatMap(({ path, lastmod }) =>
      LOCALES.map((l) => {
        const links = LOCALES.map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${base}${localePath(a, path)}"/>`).join('')
          + `<xhtml:link rel="alternate" hreflang="x-default" href="${base}${path}"/>`;
        return `<url><loc>${base}${localePath(l, path)}</loc><lastmod>${lastmod}</lastmod>${links}</url>`;
      }),
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`,
    { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } },
  );
};
