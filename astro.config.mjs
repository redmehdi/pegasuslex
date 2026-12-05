// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

/** Pages that must never appear in the sitemap (results, forms, errors). */
const NOT_IN_SITEMAP = ['/404', '/participate/thanks/', '/newsletter/', '/form-error/', '/api/'];

export default defineConfig({
  site: 'https://pegasuslex.eu',
  // Pages are pre-rendered (static). Only the form routes (`prerender = false`)
  // run on the Node server.
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    // Static pages go to the root of dist/ (Hostinger serves dist/ directly);
    // the Node server code goes OUTSIDE dist/ (dist-server/), so it is never public.
    client: './',
    server: '../dist-server',
  },
  // Old URLs (Spanish-only site and Darija pages) → new multilingual URLs.
  redirects: {
    '/nuestra-lucha': '/es/our-story/',
    '/iniciativas': '/es/initiatives/',
    '/iniciativas/memoria-y-tierra-oujda': '/es/initiatives/memory-and-land-oujda/',
    '/iniciativas/red-de-migrantes-y-diasporas': '/es/initiatives/migrant-diaspora-network/',
    '/iniciativas/ia-para-defender-derechos': '/es/initiatives/ai-for-rights/',
    '/iniciativas/asociacion-pegasus': '/es/initiatives/pegasus-association/',
    '/manifiesto': '/es/manifesto/',
    '/colabora': '/es/participate/',
    '/privacidad': '/es/privacy/',
    '/darija': '/ar/',
    '/darija/manifiesto': '/ar/manifesto/',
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
