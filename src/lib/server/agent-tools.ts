/**
 * Read-only tools for AI agents, served by the MCP endpoint (/mcp) and mirrored in the
 * browser through WebMCP (src/scripts/webmcp.ts). They return public data only:
 * the same news, organisations and requests a visitor sees on the site.
 */
import { SITE } from '../../config/site';
import { FEATURES } from '../../data/network-features';
import { ROUTES, isLocale, localePath, type Locale } from '../../i18n';
import { homeMarkdown, llmsTxt, type HomeLive } from '../agent';
import { listNews, listOpportunities, listOrgs, newsText, splitCsv } from './network';

export { TOOLS } from '../agent-tools';

const url = (locale: Locale, path: string) => new URL(localePath(locale, path), SITE.url).href;

export class ToolInputError extends Error {}

const pickLocale = (v: unknown): Locale => {
  if (v === undefined) return 'en';
  if (!isLocale(v)) throw new ToolInputError('locale must be one of en, fr, es, ar');
  return v;
};

/** Runs a tool and returns its answer as Markdown. Throws ToolInputError on bad input. */
export async function callTool(name: string, args: Record<string, unknown>): Promise<string> {
  switch (name) {
    case 'get_site_overview':
      return llmsTxt();

    case 'list_news': {
      const locale = pickLocale(args.locale);
      const limit = args.limit === undefined ? 10 : Number(args.limit);
      if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new ToolInputError('limit must be an integer from 1 to 50');
      const items = (await listNews()).slice(0, limit);
      if (!items.length) return 'No news published yet.';
      return items
        .map((it) => {
          const tx = newsText(it, locale);
          const date = it.substantive_updated_at ?? it.published_at;
          return `## ${tx.title}\n\n${date} · ${it.type} · ${it.territory}\n\n${tx.summary}\n\n- Page: ${url(locale, `${ROUTES.news}${it.slug}/`)}\n- Original source: ${it.source_name} — ${it.source_url}`;
        })
        .join('\n\n');
    }

    case 'list_organisations': {
      const locale = pickLocale(args.locale);
      const country = typeof args.country === 'string' && args.country.trim() ? args.country.trim().toUpperCase() : null;
      const blocks: string[] = [];
      for (const f of FEATURES) {
        if (country && f.country.toUpperCase() !== country) continue;
        const contact = [f.contact.phone && `phone ${f.contact.phone}`, f.contact.email && `email ${f.contact.email}`, f.contact.url ?? f.website]
          .filter(Boolean)
          .join(' · ');
        blocks.push(`## ${f.name}\n\n${f.type} · ${[f.region, f.country].filter(Boolean).join(', ')} · languages: ${f.languages.join(', ')}\n\n${f.services[locale]}\n\n- Who can ask: ${f.eligibility[locale]}\n- How to ask: ${f.howToAsk[locale]}\n- Contact: ${contact}\n- Page: ${url(locale, `${ROUTES.orgs}${f.slug}/`)}`);
      }
      try {
        for (const o of await listOrgs()) {
          if (o.feature_key) continue;
          if (country && o.country.toUpperCase() !== country) continue;
          const contact = [o.public_phone && `phone ${o.public_phone}`, o.public_email && `email ${o.public_email}`, o.public_url ?? o.website]
            .filter(Boolean)
            .join(' · ');
          blocks.push(`## ${o.name}\n\n${o.profile_type} · ${[o.city, o.region, o.country].filter(Boolean).join(', ')} · languages: ${splitCsv(o.languages).join(', ')}\n\n${o.services}\n\n- Who can ask: ${o.eligibility}\n${o.how_to_ask ? `- How to ask: ${o.how_to_ask}\n` : ''}${contact ? `- Contact: ${contact}\n` : ''}- Page: ${url(locale, `${ROUTES.orgs}${o.slug}/`)}`);
        }
      } catch {
        /* database unavailable: editorial entries only */
      }
      return blocks.length ? blocks.join('\n\n') : 'No organisations match.';
    }

    case 'list_open_requests': {
      const locale = pickLocale(args.locale);
      const open = (await listOpportunities()).filter((o) => o.status === 'open');
      if (!open.length) return `No open requests right now. Offer help at ${url(locale, ROUTES.join)}`;
      return open
        .map((o) => `## ${o.title}\n\n${o.org_name} · ${o.location} · ${o.time_needed}${o.deadline ? ` · until ${o.deadline}` : ''}\n\n${o.description}\n\n- Respond: ${url(locale, `${ROUTES.board}${o.id}/`)}`)
        .join('\n\n');
    }

    default:
      throw new ToolInputError(`Unknown tool: ${name}`);
  }
}

/** Live data for the Markdown homepage (same items the HTML homepage shows). */
export async function homeLive(locale: Locale): Promise<HomeLive> {
  try {
    const latest = (await listNews())[0];
    const opp = (await listOpportunities()).find((o) => o.status === 'open');
    const tx = latest ? newsText(latest, locale) : null;
    return {
      latest: latest && tx ? { title: tx.title, summary: tx.summary, date: latest.published_at, path: `${ROUTES.news}${latest.slug}/` } : null,
      request: opp ? { title: opp.title, org: opp.org_name, location: opp.location, path: `${ROUTES.board}${opp.id}/` } : null,
    };
  } catch {
    return {};
  }
}

export { homeMarkdown };
