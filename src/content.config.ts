import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Historias (Nuestra lucha).
 * Toda historia nace como borrador (`draft: true`). Los borradores nunca se
 * generan en producción: no tienen página, no aparecen en la navegación ni en
 * el sitemap. Solo se ven en `npm run dev`, marcados como BORRADOR.
 */
const certainty = z.enum(['documentado', 'testimonio', 'por-verificar']);

const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    draft: z.boolean().default(true),
    publishedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    place: z.string().optional(),
    /** Testimonios familiares: se presentan como testimonio, no como hechos probados. */
    testimony: z
      .array(
        z.object({
          speaker: z.string(),
          relation: z.string().optional(),
          recordedAt: z.string().optional(),
          text: z.string(),
          consent: z.boolean().default(false),
        }),
      )
      .default([]),
    timeline: z
      .array(
        z.object({
          date: z.string(),
          event: z.string(),
          certainty,
          sources: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    sources: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          kind: z.string(),
          date: z.string().optional(),
          holder: z.string().optional(),
          url: z.url().optional(),
          establishes: z.string(),
          limits: z.string().optional(),
          publishable: z.boolean().default(false),
        }),
      )
      .default([]),
    openQuestions: z.array(z.string()).default([]),
  }),
});

/**
 * Directorio verificado de la Red de migrantes y diásporas.
 * Vacío a propósito: solo se añaden organizaciones reales y verificadas.
 */
const directory = defineCollection({
  loader: file('./src/content/directory/entries.json'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    kind: z.enum(['asociacion', 'interpretacion', 'servicio-publico', 'asesoria', 'otro']),
    country: z.string(),
    city: z.string(),
    languages: z.array(z.string()).min(1),
    services: z.array(z.string()).min(1),
    website: z.url().optional(),
    phone: z.string().optional(),
    email: z.email().optional(),
    verifiedAt: z.coerce.date(),
    verifiedBy: z.string(),
    notes: z.string().optional(),
  }),
});

export const collections = { stories, directory };
