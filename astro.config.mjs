// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

/** Pages that must never appear in the sitemap (results, forms, errors). */
const NOT_IN_SITEMAP = [
  '/404', '/participate/thanks/', '/newsletter/', '/form-error/', '/api/',
  '/network/join/thanks/', '/verify/', '/manage/', '/admin/',
  '/memory-and-land-oujda', '/memoria-y-tierra-oujda',
];

export default defineConfig({
  site: 'https://pegasuslex.eu',
  // Deploy the Node server for form and newsletter routes. Public pages opt in
  // to pre-rendering so Node can serve them as built files.
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  // Old URLs (Spanish-only site and Darija pages) → new multilingual URLs.
  redirects: {
    '/nuestra-lucha': '/es/our-story/',
    '/iniciativas': '/es/initiatives/',
    '/iniciativas/memoria-y-tierra-oujda': '/es/initiatives/stories-and-evidence/',
    '/initiatives/memory-and-land-oujda': '/initiatives/stories-and-evidence/',
    '/fr/initiatives/memory-and-land-oujda': '/fr/initiatives/stories-and-evidence/',
    '/es/initiatives/memory-and-land-oujda': '/es/initiatives/stories-and-evidence/',
    '/ar/initiatives/memory-and-land-oujda': '/ar/initiatives/stories-and-evidence/',
    '/iniciativas/red-de-migrantes-y-diasporas': '/es/initiatives/migrant-diaspora-network/',
    '/iniciativas/ia-para-defender-derechos': '/es/initiatives/ai-for-rights/',
    '/iniciativas/asociacion-pegasus': '/es/initiatives/pegasus-association/',
    '/manifiesto': '/es/manifesto/',
    '/colabora': '/es/participate/',
    '/privacidad': '/es/privacy/',
    '/darija': '/ar/',
    '/darija/manifiesto': '/ar/manifesto/',
    // Visitor-centred structure (PJ-08): permanent /redouane/ and the network directory.
    '/our-story/barceloneta': '/redouane/',
    '/fr/our-story/barceloneta': '/fr/redouane/',
    '/es/our-story/barceloneta': '/es/redouane/',
    '/ar/our-story/barceloneta': '/ar/redouane/',
    '/directory': '/network/organisations/',
    '/fr/directory': '/fr/network/organisations/',
    '/es/directory': '/es/network/organisations/',
    '/ar/directory': '/ar/network/organisations/',
  },
  security: {
    // Astro's CSRF protection (checks Sec-Fetch-Site / Origin on POST).
    checkOrigin: true,
    // Trusted X-Forwarded-Host values (Hostinger proxy).
    allowedDomains: [
      { hostname: 'pegasuslex.eu', protocol: 'https' },
      { hostname: 'www.pegasuslex.eu', protocol: 'https' },
      { hostname: '**.hostingersite.com', protocol: 'https' },
    ],
  },
  integrations: [
    sitemap({
      filter: (page) => !NOT_IN_SITEMAP.some((p) => page.includes(p)),
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', fr: 'fr', es: 'es', ar: 'ar' },
      },
    }),
  ],
});
