// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://pegasuslex.eu',
  // Páginas estáticas por defecto; solo las rutas de formularios
  // (`export const prerender = false`) se ejecutan en el servidor Node.
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  security: {
    // Protección CSRF de Astro (comprueba Sec-Fetch-Site / Origin en los POST).
    checkOrigin: true,
    // Cabeceras X-Forwarded-Host de confianza (proxy de Hostinger).
    allowedDomains: [
      { hostname: 'pegasuslex.eu', protocol: 'https' },
      { hostname: 'www.pegasuslex.eu', protocol: 'https' },
      { hostname: '**.hostingersite.com', protocol: 'https' },
    ],
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/404') &&
        !page.includes('/gracias/') &&
        !page.includes('/formulario/') &&
        !page.includes('/newsletter/') &&
        !page.includes('/api/'),
      i18n: {
        defaultLocale: 'es',
        locales: { es: 'es', darija: 'ary' },
      },
    }),
  ],
});
