import type { APIRoute } from 'astro';
import { ROUTES, localeFromParam, localePath, tn } from '../../../i18n';
import { listNews, newsText } from '../../../lib/server/network';

export const prerender = false;
const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

export const GET: APIRoute = async ({ params, site }) => {
  const locale = localeFromParam(params.lang);
  if (!locale) return new Response(null, { status: 404 });
  const u = tn(locale).newsUi;
  let items: Awaited<ReturnType<typeof listNews>> = [];
  try {
    items = (await listNews()).slice(0, 50);
  } catch {
    items = [];
  }
  const base = site!.href.replace(/\/$/, '');
  const channelLink = `${base}${localePath(locale, ROUTES.news)}`;
  const entries = items
    .map((item) => {
      const tx = newsText(item, locale);
      const link = `${base}${localePath(locale, `${ROUTES.news}${item.slug}/`)}`;
      const date = new Date(`${item.substantive_updated_at ?? item.published_at}T00:00:00Z`).toUTCString();
      return `<item><title>${esc(tx.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${date}</pubDate><category>${esc(u.types[item.type])}</category><description>${esc(tx.summary)}</description></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Pegasus Justice — ${esc(u.title)}</title><link>${channelLink}</link><description>${esc(u.lede)}</description><language>${locale}</language>${entries}</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
};
