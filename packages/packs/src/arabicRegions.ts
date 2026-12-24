/**
 * WHERE EACH DIALECT IS SPOKEN (ADR 0257 VD-18), for the two readers that know Arabic by country and
 * not by dialect: a Word file, whose languages are "Arabic Egyptian" and "Arabic Kuwaiti"
 * (`ar-EG`, `ar-KW`), and a device's voices, which name themselves the same way.
 *
 * The first of each is the one CLDR gives the dialect (its likely subtags), and it is the one a
 * Word file is written with. The rest are the other countries CLDR counts its speakers in, and for
 * Gulf, which CLDR does not count, those Glottolog lists its dialects by
 * (`research/register-and-language-variety.md`).
 *
 * Fetched with the Word file and with Read Aloud, never at the start (ADR 0129).
 */
const REGIONS: Readonly<Record<string, readonly string[]>> = {
  arz: ['EG'],
  apc: ['SY', 'LB', 'JO', 'PS'],
  afb: ['KW', 'BH', 'QA', 'AE'],
  ary: ['MA'],
}

/** The countries of a dialect as language tags, its own first; none for a tag not listed. */
export const regionalArabic = (dialect: string): readonly string[] => (REGIONS[dialect] ?? []).map((region) => `ar-${region}`)
