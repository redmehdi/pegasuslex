/**
 * Machine-readable descriptions of the site for AI agents: llms.txt, the Markdown
 * homepage (Accept: text/markdown) and the MCP server. No database access here, so
 * pre-rendered routes can import it; live data is passed in by the caller.
 */
import { ORG, SITE } from '../config/site';
import { LOCALES, LOCALE_LABEL, ROUTES, localePath, t, tn, type Locale } from '../i18n';

export const MCP_PATH = '/mcp';
export const SERVER_CARD_PATH = '/.well-known/mcp/server-card.json';
export const LLMS_PATH = '/llms.txt';

const abs = (path: string) => new URL(path, SITE.url).href;

/** The key public pages, in reading order, with a one-line English description. */
const KEY_PAGES: { path: string; title: string; text: string }[] = [
  { path: ROUTES.support, title: 'Get support', text: 'Where to turn when facing discrimination: offices, associations and lawyers by place and language.' },
  { path: ROUTES.guideSpain, title: 'Housing discrimination in Spain — practical guide', text: 'What to write down, which evidence to keep and who can help, step by step.' },
  { path: ROUTES.redouane, title: 'Redouane’s story', text: 'The documented Barceloneta rental case that started Pegasus Justice: two answers to the same inquiry, a complaint and a municipal sanction.' },
  { path: ROUTES.network, title: 'Pegasus Network', text: 'Overview of the network of organisations, lawyers and activists.' },
  { path: ROUTES.orgs, title: 'Organisations directory', text: 'Anti-discrimination offices, NGOs, migrant-led associations, housing and research groups.' },
  { path: ROUTES.lawyers, title: 'Lawyers', text: 'Lawyers offering free first consultations, reduced fees or pro bono help.' },
  { path: ROUTES.board, title: 'Work together', text: 'Requests for help posted by organisations and activists (translations, workshops, legal hours).' },
  { path: ROUTES.join, title: 'Join the network', text: 'Register an organisation, a lawyer profile or a request for help.' },
  { path: ROUTES.news, title: 'News & reports', text: 'Sourced news, case updates, research and events, reviewed by an editor.' },
  { path: ROUTES.about, title: 'About Pegasus', text: 'Why Pegasus exists, its initiatives and its manifesto.' },
  { path: ROUTES.why, title: 'Why we created Pegasus', text: 'The founder’s account: Barcelona, Oujda and what this site is for.' },
  { path: ROUTES.manifesto, title: 'Manifesto', text: 'Dignity, memory, evidence and solidarity.' },
  { path: ROUTES.contact, title: 'Contact', text: 'How to reach Pegasus Justice.' },
  { path: ROUTES.privacy, title: 'Privacy policy', text: 'What personal data the forms collect and how long it is kept.' },
  { path: ROUTES.cookies, title: 'Cookies', text: 'Cookies and advertising on the site.' },
];

/** /llms.txt — a Markdown summary of the site for language models (llmstxt.org). */
export function llmsTxt(): string {
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${t('en').meta.siteDescription} The site is published in English, French, Spanish and Arabic.`,
    '',
    `${SITE.name} grew out of a documented case of housing discrimination in Barcelona. It helps people who face discrimination — especially migrants and their families in Europe — find support in their language, and connects them with the organisations, lawyers and activists already doing this work. It is not a law firm and does not give legal advice.`,
    '',
    `- Founder: ${ORG.founder.name} (${abs(ORG.founder.path)})`,
    ...(SITE.contactEmail ? [`- Contact: ${SITE.contactEmail}`] : []),
    `- Languages: ${LOCALES.map((l) => `${LOCALE_LABEL[l]} (${abs(localePath(l, '/'))})`).join(', ')}`,
    '- Every page exists at the same path in each language: /fr/…, /es/…, /ar/… (English at the root).',
    '- Ask for the homepage with `Accept: text/markdown` to get it as Markdown.',
    '',
    '## Key pages',
    '',
    ...KEY_PAGES.map((p) => `- [${p.title}](${abs(p.path)}): ${p.text}`),
    '',
    '## For agents',
    '',
    `- [MCP server](${abs(MCP_PATH)}): read-only tools to list news, organisations and open requests for help (Streamable HTTP, JSON-RPC over POST).`,
    `- [MCP server card](${abs(SERVER_CARD_PATH)})`,
    `- [News RSS feed](${abs(`${ROUTES.news}rss.xml`)})`,
    `- [Sitemap](${abs('/sitemap-index.xml')}) and [live sitemap](${abs('/sitemap-live.xml')})`,
    '',
    '## Optional',
    '',
    `- [Our story](${abs(ROUTES.story)}): the founder’s story in full.`,
    `- [Initiatives](${abs(ROUTES.initiatives)}): stories and evidence from Oujda, the diaspora network, AI tools for rights, the planned international association.`,
    '',
    'Content signals: search=yes, ai-input=yes, ai-train=no (see robots.txt).',
    '',
  ];
  return lines.join('\n');
}

export interface HomeLive {
  latest?: { title: string; summary: string; date: string; path: string } | null;
  request?: { title: string; org: string; location: string; path: string } | null;
}

/** The homepage as Markdown, in the visitor's language. */
export function homeMarkdown(locale: Locale, live: HomeLive = {}): string {
  const ui = t(locale);
  const n = tn(locale);
  const url = (p: string) => abs(localePath(locale, p));
  const out = [
    `# ${SITE.name} · ${ui.home.title}`,
    '',
    `> ${ui.home.subtitle}`,
    '',
    ui.meta.siteDescription,
    '',
    `- [${n.home.findSupport}](${url(ROUTES.support)})`,
    `- [${n.home.joinNetwork}](${url(ROUTES.join)})`,
    '',
    `## ${n.home.featureTitle}`,
    '',
    `*${n.home.featureEyebrow}*`,
    '',
    n.home.featureText,
    '',
    `[${n.home.featureCta}](${url(ROUTES.redouane)})`,
    '',
    `## ${n.home.guideTitle}`,
    '',
    n.home.guideText,
    '',
    `[${n.home.guideCta}](${url(ROUTES.guideSpain)})`,
    '',
  ];
  if (live.latest) {
    out.push(`## ${live.latest.title}`, '', `*${n.home.newsEyebrow} · ${live.latest.date}*`, '', live.latest.summary, '', `[${n.home.newsCta}](${url(live.latest.path)})`, '');
  }
  out.push(`## ${n.home.contributeEyebrow}`, '');
  if (live.request) {
    out.push(`**${live.request.title}** — ${live.request.org}, ${live.request.location}`, '', `[${n.home.contributeCta}](${url(live.request.path)})`, '');
  } else {
    out.push(n.home.contributeFallbackText, '', `[${n.home.contributeCta}](${url(ROUTES.board)})`, '');
  }
  out.push(
    '## Pages',
    '',
    `- [${n.nav.support}](${url(ROUTES.support)})`,
    `- [${n.nav.redouane}](${url(ROUTES.redouane)})`,
    `- [${n.nav.network}](${url(ROUTES.network)})`,
    `- [${n.nav.news}](${url(ROUTES.news)})`,
    `- [${n.nav.about}](${url(ROUTES.about)})`,
    `- [${n.nav.contact}](${url(ROUTES.contact)})`,
    `- [${ui.nav.privacy}](${url(ROUTES.privacy)})`,
    '',
    `Languages: ${LOCALES.map((l) => `[${LOCALE_LABEL[l]}](${abs(localePath(l, '/'))})`).join(' · ')}`,
    '',
  );
  if (SITE.contactEmail) out.push(`Contact: <${SITE.contactEmail}>`, '');
  return out.join('\n');
}
