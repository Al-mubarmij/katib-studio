/**
 * The Arabic stem list, loaded on demand and never before.
 *
 * 48 kB gzipped is too much to put in a bundle every writer downloads for a check most
 * of them will never run, so the data sits in its own module and this is the only thing
 * that imports it — Vite therefore emits it as its own chunk, with its own budget in
 * `.size-limit.json`. The list is read once and kept for the session; running the checks
 * a second time costs nothing.
 *
 * Decoding is core's (`decodeFrontCodedStems`), because the format is core's, and comes with the list.
 */
import type { ArabicStemLexicon } from '@katib/core'

let loaded: ArabicStemLexicon | null = null

/** The stem list, fetching it the first time and reusing it after. */
export async function loadArabicStemLexicon(): Promise<ArabicStemLexicon> {
  if (loaded) return loaded
  const [{ ARABIC_STEMS_FRONT_CODED }, { decodeFrontCodedStems, stemLexicon }] = await Promise.all([import('./arabicStems.data'), import('@katib/core/arabicSpelling')])
  loaded = stemLexicon(decodeFrontCodedStems(ARABIC_STEMS_FRONT_CODED))
  return loaded
}
