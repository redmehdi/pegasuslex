import { getCollection, type CollectionEntry } from 'astro:content';
import { LOCALES, localePath, type Locale } from '../i18n/config';

export type PageEntry = CollectionEntry<'pages'>;
export type PageKey = PageEntry['data']['translationKey'];
export type Story = CollectionEntry<'stories'>;
/** Path of a page in each language, or null when the translation is missing. */
export type Alternates = Record<Locale, string | null>;

const pagesPromise = () => getCollection('pages');

/** A translatable page in one language (throws if that translation is missing). */
export async function getPage(key: PageKey, locale: Locale): Promise<PageEntry> {
  const entry = (await pagesPromise()).find(
    (p) => p.data.translationKey === key && p.data.lang === locale,
  );
  if (!entry) throw new Error(`Missing translation: page "${key}" in "${locale}"`);
  return entry;
}

/** Locales in which a translation key exists. */
export async function pageLocales(key: PageKey): Promise<Locale[]> {
  const all = await pagesPromise();
  return LOCALES.filter((l) => all.some((p) => p.data.translationKey === key && p.data.lang === l));
}

/** Builds alternates for a page whose neutral path is shared by all languages. */
export async function pageAlternates(key: PageKey, neutralPath: string): Promise<Alternates> {
  const available = await pageLocales(key);
  return Object.fromEntries(
    LOCALES.map((l) => [l, available.includes(l) ? localePath(l, neutralPath) : null]),
  ) as Alternates;
}

export const INITIATIVE_KEYS = [
  'initiative-memory',
  'initiative-network',
  'initiative-ai',
  'initiative-association',
] as const satisfies readonly PageKey[];

export async function getInitiatives(locale: Locale): Promise<PageEntry[]> {
  const all = await pagesPromise();
  return all
    .filter(
      (p) =>
        p.data.lang === locale &&
        (INITIATIVE_KEYS as readonly string[]).includes(p.data.translationKey),
    )
    .sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));
}

/* ------------------------------------------------------------------ */
/* Stories                                                             */
/* ------------------------------------------------------------------ */

/**
 * Visible stories.
 * - Production: only `draft: false`, in every language.
 * - Development: drafts too, so they can be reviewed.
 */
export async function getVisibleStories(locale?: Locale): Promise<Story[]> {
  const all = await getCollection('stories', ({ data }) =>
    (import.meta.env.PROD ? data.draft === false : true) && (!locale || data.lang === locale),
  );
  return all.sort(
    (a, b) => (b.data.publishedAt?.getTime() ?? 0) - (a.data.publishedAt?.getTime() ?? 0),
  );
}

/** The slug of a story is its file name, without the language folder. */
export const storySlug = (s: Story) => s.id.split('/').slice(1).join('/');

export const storyPath = (s: Story) => localePath(s.data.lang, `/our-story/${storySlug(s)}/`);

/** Alternates of a story across languages, linked by translationKey. */
export async function storyAlternates(story: Story): Promise<Alternates> {
  const siblings = (await getVisibleStories()).filter(
    (s) => s.data.translationKey === story.data.translationKey,
  );
  return Object.fromEntries(
    LOCALES.map((l) => {
      const match = siblings.find((s) => s.data.lang === l);
      return [l, match ? storyPath(match) : null];
    }),
  ) as Alternates;
}
