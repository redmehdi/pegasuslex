/**
 * Agent-friendly homepages (/, /fr/, /es/, /ar/ are rendered on demand):
 * - `Accept: text/markdown` gets the homepage as Markdown instead of HTML.
 * - Every answer advertises llms.txt, the Markdown version and the MCP server card
 *   in an RFC 8288 `Link` header.
 * Pre-rendered pages are served as files and never reach this code.
 */
import { defineMiddleware } from 'astro:middleware';
import { SITE } from './config/site';
import { LLMS_PATH, SERVER_CARD_PATH } from './lib/agent';
import { homeLive, homeMarkdown } from './lib/server/agent-tools';
import { isLocale, localePath, type Locale } from './i18n';

/** Locale of a homepage path, or null for any other page. */
function homeLocale(pathname: string): Locale | null {
  if (pathname === '/' || pathname === '') return 'en';
  const m = pathname.match(/^\/([a-z]{2})\/?$/);
  return m && isLocale(m[1]) && m[1] !== 'en' ? m[1] : null;
}

/** Quality value of each media type in an Accept header (q=1 by default). */
function acceptQ(header: string, type: string): number {
  let best = 0;
  for (const part of header.split(',')) {
    const [mt, ...params] = part.trim().toLowerCase().split(';');
    if (mt !== type && mt !== `${type.split('/')[0]}/*` && mt !== '*/*') continue;
    const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
    const v = q ? Number(q.slice(2)) : 1;
    // An exact match decides; otherwise the best matching wildcard.
    if (mt === type) return Number.isFinite(v) ? v : 0;
    best = Math.max(best, Number.isFinite(v) ? v : 0);
  }
  return best;
}

/** True when the client explicitly asks for Markdown and prefers it to HTML. */
function wantsMarkdown(accept: string | null): boolean {
  if (!accept || !/text\/markdown/i.test(accept)) return false;
  const md = acceptQ(accept, 'text/markdown');
  return md > 0 && md >= acceptQ(accept, 'text/html');
}

const linkHeader = (locale: Locale) => {
  const abs = (p: string) => new URL(p, SITE.url).href;
  return [
    `<${abs(localePath(locale, '/'))}>; rel="alternate"; type="text/markdown"`,
    `<${abs(LLMS_PATH)}>; rel="describedby"; type="text/plain"; title="llms.txt"`,
    `<${abs(SERVER_CARD_PATH)}>; rel="service-desc"; type="application/json"; title="MCP server card"`,
    `<${abs('/sitemap-index.xml')}>; rel="sitemap"; type="application/xml"`,
  ].join(', ');
};

export const onRequest = defineMiddleware(async (context, next) => {
  if (context.isPrerendered) return next();
  const locale = homeLocale(context.url.pathname);
  const method = context.request.method;
  if (!locale || (method !== 'GET' && method !== 'HEAD')) return next();

  if (wantsMarkdown(context.request.headers.get('accept'))) {
    const body = homeMarkdown(locale, await homeLive(locale));
    return new Response(method === 'HEAD' ? null : body, {
      headers: {
        'content-type': 'text/markdown; charset=utf-8',
        'content-language': locale,
        vary: 'Accept',
        link: linkHeader(locale),
        'cache-control': 'public, max-age=300',
      },
    });
  }

  const res = await next();
  const out = new Response(res.body, res);
  out.headers.append('vary', 'Accept');
  out.headers.set('link', linkHeader(locale));
  return out;
});
