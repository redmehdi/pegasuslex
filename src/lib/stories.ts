import { getCollection, type CollectionEntry } from 'astro:content';

export type Story = CollectionEntry<'stories'>;

/**
 * Historias visibles.
 * - Producción (`npm run build`): solo las que tienen `draft: false`.
 * - Desarrollo (`npm run dev`): también los borradores, para revisarlos.
 */
export async function getVisibleStories(): Promise<Story[]> {
  const all = await getCollection('stories', ({ data }) =>
    import.meta.env.PROD ? data.draft === false : true,
  );
  return all.sort(
    (a, b) => (b.data.publishedAt?.getTime() ?? 0) - (a.data.publishedAt?.getTime() ?? 0),
  );
}

export const CERTAINTY_LABEL = {
  documentado: 'Documentado',
  testimonio: 'Testimonio',
  'por-verificar': 'Por verificar',
} as const;
