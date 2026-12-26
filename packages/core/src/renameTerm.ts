/**
 * Katib core — rename one of the project's own words in every document of the job
 * (ADR 0225).
 *
 * ONE REPLACER, NOT TWO. The swap itself is `replaceAll` in `editsInPlace.ts`, untouched:
 * it already walks every section's TITLE and BODY, and it already carries the writer's
 * formatting across the edit through `remapTextMarks` — which is what stops a rename
 * breaking a bold run, a comment or a link. Find and replace's scope is one document, in
 * its own first lines; this file adds only what a JOB-wide caller needs. A second
 * replacer written here would be the same interactive behaviour implemented twice
 * (ADR 0046).
 *
 * EXACT MATCH, AND THAT INCLUDES THE CASE. Find and replace defaults to
 * case-insensitive, which is the familiar default for someone hunting a phrase. A name is
 * not a phrase: "Nimbus" and "nimbus" are two spellings, and deciding the second one
 * meant the first is a near-match judgement. ADR 0186's Limits refused near-match for the
 * term-consistency check it did not build, because this studio has not measured one
 * (ADR 0173), and that refusal holds here too. So `caseSensitive: true`.
 *
 * AN ARTICLE'S CAPITAL IS THE SENTENCE'S, NOT THE NAME'S: "The Starter Box" is "the Starter Box"
 * inside a sentence. All the rest is the same, so it is the same name and changes too, and a new
 * name that starts with an article takes the small letter there (`inASentence`).
 *
 * TWO THINGS THE MATCHER STILL READS AS THE SAME, whatever the case: Arabic letters that differ
 * only in alef form, diacritics or tatweel («احمد» changes with «أحمد»), and the word inside a
 * longer one ("Ali" in "Alignment"). Both are `findReplace.ts`'s own, so a name's page shows
 * them as places before the act is pressed (`termPlaces.ts`, ADR 0257 VD-2).
 *
 * AN EXACT QUOTE KEEPS ITS WORDS (ADR 0257 VD-5): a name in it is spelled as its source spells it.
 *
 * A DOCUMENT WITH NO MATCH IS LEFT OUT rather than returned with a count of 0. The caller
 * shows this list to the writer as the places the word changed, and a document where
 * nothing changed is not one of them.
 */
import { type StudioDocument } from './document'
import { replaceAll } from './editsInPlace'

/** One document the word changed in, as a reader of the list needs it. */
export interface TermRenamePlace {
  /** The document's id — what the caller saves, and what a row opens. */
  id: string
  /** The document's title, as the caller already knows it. */
  title: string
  /** How many places changed in this document. Never 0. */
  count: number
}

/** The same row, carrying the changed document for the caller to persist. */
export interface TermRenameResult extends TermRenamePlace {
  document: StudioDocument
}

/** One document handed in, with the title the caller reads it by. */
export interface TermRenameInput {
  document: StudioDocument
  title: string
}

/** A name that starts with an article, with the article's first letter in the other case; null for
 *  any other name. */
export function inASentence(name: string): string | null {
  const words = name.trim()
  const first = words.charAt(0)
  return /^(the|an?)\s+\S/i.test(words) ? (first === first.toLowerCase() ? first.toUpperCase() : first.toLowerCase()) + words.slice(1) : null
}

/**
 * Replace `from` with `to` everywhere it appears in these documents, in the order they
 * were handed in. Pure: every input document is left as it was, and each result carries
 * a new one.
 *
 * Nothing happens for a blank `from`, or when the two words are the same — there is no
 * rename in either, and doing the work would rewrite every document for no change.
 */
export function renameTermInDocuments(
  documents: readonly TermRenameInput[],
  from: string,
  to: string,
): TermRenameResult[] {
  if (from.length === 0 || from === to) return []
  const places: TermRenameResult[] = []
  for (const input of documents) {
    let { doc, count } = replaceAll(input.document, from, to, { caseSensitive: true })
    const fromInside = inASentence(from)
    // Where the new name holds these very words, a second pass would change it again.
    if (fromInside && !to.includes(fromInside)) {
      const small = fromInside.charAt(0) === fromInside.charAt(0).toLowerCase()
      const other = inASentence(to)
      const toInside = other && (other.charAt(0) === other.charAt(0).toLowerCase()) === small ? other : to
      const inside = replaceAll(doc, fromInside, toInside, { caseSensitive: true })
      doc = inside.doc
      count += inside.count
    }
    if (count === 0) continue
    places.push({ id: input.document.id, title: input.title, count, document: doc })
  }
  return places
}

/** How many places changed across the whole job — the one number the act reports. */
export function termRenameTotal(places: readonly TermRenamePlace[]): number {
  return places.reduce((total, place) => total + place.count, 0)
}
