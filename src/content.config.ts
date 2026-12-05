import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { LOCALES } from './i18n/config';

const locale = z.enum(LOCALES);

/**
 * Translatable pages: src/content/pages/<lang>/<key>.md
 * Entries in different languages are linked by `translationKey`.
 */
export const PAGE_KEYS = [
  'founder-story',
  'manifesto',
  'initiative-memory',
  'initiative-network',
  'initiative-ai',
  'initiative-association',
  'privacy',
  'cookies',
] as const;

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    translationKey: z.enum(PAGE_KEYS),
    lang: locale,
    title: z.string(),
    description: z.string(),
    eyebrow: z.string().optional(),
    lede: z.string().optional(),
    // Initiatives
    urlSlug: z.string().optional(),
    number: z.string().optional(),
    order: z.number().optional(),
    status: z.enum(['active', 'preparing', 'design', 'proposal']).optional(),
    summary: z.string().optional(),
    // Manifesto
    titleSecond: z.string().optional(),
    commitments: z
      .array(z.object({ id: z.string(), title: z.string(), body: z.array(z.string()) }))
      .optional(),
    closingTitle: z.string().optional(),
    closingText: z.string().optional(),
    // Founder story: first-person account of the Barcelona sanction and its annulment
    barcelonaAccount: z.array(z.string()).optional(),
    // Privacy
    controllerIntro: z.string().optional(),
    contactIntro: z.string().optional(),
    contactFallback: z.string().optional(),
    updatedLabel: z.string().optional(),
  }),
});

/**
 * Stories (Our story): src/content/stories/<lang>/<slug>.md
 * Every story starts as a draft (`draft: true`). Drafts are never built in
 * production: no page, no link, no sitemap entry, in any language.
 */
const certainty = z.enum(['documentado', 'testimonio', 'por-verificar']);

const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: z.object({
    translationKey: z.string(),
    lang: locale,
    title: z.string(),
    description: z.string(),
    draft: z.boolean().default(true),
    publishedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    place: z.string().optional(),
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
 * Verified directory (Migrant and diaspora network). Empty on purpose:
 * only real, checked organisations are added.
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

export const collections = { pages, stories, directory };
