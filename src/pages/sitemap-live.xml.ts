/**
 * Sitemap for server-rendered pages (homepage, Redouane's story, news,
 * network directories and profiles), with reciprocal hreflang in all languages.
 * Pre-rendered pages are listed by @astrojs/sitemap in sitemap-index.xml.
 */
import type { APIRoute } from 'astro';
import { LOCALES, ROUTES, localePath } from '../i18n';
import { FEATURES } from '../data/network-features';
import { listNews, listOpportunities, listOrgs } from '../lib/server/network';

export const prerender = false;

export const GET: APIRoute = async ({ site }) => {
  const base = site!.href.replace(/\/$/, '');
  const paths: { path: string; lastmod?: string }[] = [
    { path: '/' }, { path: ROUTES.redouane }, { path: ROUTES.news }, { path: ROUTES.orgs },
    { path: ROUTES.lawyers }, { path: ROUTES.board },
    ...FEATURES.map((f) => ({ path: `${ROUTES.orgs}${f.slug}/`, lastmod: f.checked })),
  ];
  try {
    for (const o of await listOrgs()) if (!o.feature_key) paths.push({ path: `${ROUTES.orgs}${o.slug}/` });
    for (const n of await listNews()) paths.push({ path: `${ROUTES.news}${n.slug}/`, lastmod: n.substantive_updated_at ?? n.published_at });
    for (const o of await listOpportunities()) paths.push({ path: `${ROUTES.board}${o.id}/` });
  } catch {
    /* database unavailable: list the fixed pages only */
  }
  const urls = paths
    .flatMap(({ path, lastmod }) =>
      LOCALES.map((l) => {
        const links = LOCALES.map((a) => `<xhtml:link rel="alternate" hreflang="${a}" href="${base}${localePath(a, path)}"/>`).join('')
          + `<xhtml:link rel="alternate" hreflang="x-default" href="${base}${path}"/>`;
        return `<url><loc>${base}${localePath(l, path)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${links}</url>`;
      }),
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`,
    { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } },
  );
};
