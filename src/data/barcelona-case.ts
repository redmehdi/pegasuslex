/**
 * Barcelona case — the single source for dates and links, shared by all four
 * editions of the founder's story so they can never disagree.
 *
 * Fill in ONLY with verifiable sources. While a field is null, the matching
 * block is not shown: the story then contains only Redouane Mehdi's own account
 * (first person, in src/content/pages/<lang>/founder-story.md → barcelonaAccount).
 *
 * Dates use ISO format (YYYY-MM-DD) and are formatted per language.
 */
export interface SourceLink {
  /** As published: outlet or issuing body. Not translated. */
  publisher: string;
  /** Title as published, in its original language. Not translated. */
  title: string;
  /** ISO date of publication / issue. */
  date: string;
  url: string;
  /** Language of the source (BCP 47), so it is marked up correctly. */
  lang: string;
}

export const BARCELONA_CASE: {
  /** Original municipal sanction — official document, if it can be published. */
  sanction: SourceLink | null;
  /** Annulment of the sanction — official document (resolution, ruling…). */
  annulment: SourceLink | null;
  /** Media coverage, kept separate from the documented outcome. */
  media: SourceLink[];
} = {
  sanction: null,
  annulment: null,
  media: [],
};
