/**
 * Configuración central del sitio.
 *
 * La dirección de contacto se configura con la variable de entorno
 * PUBLIC_CONTACT_EMAIL en el momento del build (ver README). Mientras esté
 * vacía, el sitio no muestra formularios ni botones de envío.
 */
const rawContact = (import.meta.env.PUBLIC_CONTACT_EMAIL ?? '').trim();
const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawContact);

export const SITE = {
  name: 'Pegasus Justice',
  url: 'https://pegasuslex.eu',
  defaultDescription:
    'Desde Oujda, una lucha por la memoria, la tierra y la justicia. Testimonios, documentos y herramientas para defender derechos en Marruecos, África y Europa.',
  ogImage: '/og/pegasus-justice-og.png',
  ogImageAlt: 'Pegasus Justice: un caballo alado oscuro sobre fondo negro, con una línea de luz roja en el ala.',
  contactEmail: looksLikeEmail ? rawContact : null,
} as const;

export type NavItem = { href: string; label: string };

export const NAV_ES: NavItem[] = [
  { href: '/', label: 'Inicio' },
  { href: '/nuestra-lucha/', label: 'Nuestra lucha' },
  { href: '/iniciativas/', label: 'Iniciativas' },
  { href: '/manifiesto/', label: 'Manifiesto' },
  { href: '/colabora/', label: 'Colabora' },
];

export const NAV_DARIJA: NavItem[] = [
  { href: '/darija/', label: 'الصفحة الرئيسية' },
  { href: '/darija/manifiesto/', label: 'البيان ديالنا' },
];

/** Páginas con versión en dariya: ruta en español → ruta en dariya. */
export const DARIJA_PAIRS: Record<string, string> = {
  '/': '/darija/',
  '/manifiesto/': '/darija/manifiesto/',
};

export function mailto(subject: string): string | null {
  if (!SITE.contactEmail) return null;
  return `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(subject)}`;
}

/**
 * Datos para la política de privacidad (/privacidad/).
 * COMPLETA `controller` con el nombre legal de la persona o entidad
 * responsable antes de abrir los formularios al público.
 */
export const PRIVACY = {
  controller: '' as string, // p. ej. «Nombre Apellido» o la futura asociación
  registrationRetentionMonths: 24,
  pendingNewsletterRetentionDays: 30,
  updatedAt: '2026-12-05',
};
