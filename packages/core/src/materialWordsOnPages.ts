/**
 * Katib core: where a material's words stand on the pages (ADR 0259 point 2). Deleting a material
 * for good takes the material and its links; words the writer put on a page are the writer's to
 * take out, so the studio names each place they stand.
 *
 * TWO WAYS WORDS ARE KNOWN. A passage put on a page with a link is read from the link: its quote,
 * in its section, however short. Words that were pasted have no link, so a run of five or more
 * words that also stands in the material is one too, whatever marks or punctuation differ. Shorter
 * runs are everybody's words and are left alone.
 *
 * Read by the window that deletes a material, and loaded with it (ADR 0129). Pure.
 */
import type { MaterialItem, StudioDocument } from './document'
import type { WordsPlace } from './termPlaces'

/** The words to look for, taken before the material goes. */
export interface MaterialWords {
  readonly texts: readonly string[]
  readonly quotes: readonly { readonly documentId: string; readonly sectionId: string; readonly quote: string; readonly start: number }[]
}

export interface MaterialWordsPlace extends WordsPlace {
  readonly words: string
}

/** The fewest words in a row that are the material's and not everybody's. */
const RUN = 5
const WORDS = /[\p{L}\p{M}\p{N}\u0640]+/gu

interface Word {
  readonly text: string
  readonly start: number
  readonly end: number
}

function wordsOf(text: string): Word[] {
  return [...text.matchAll(WORDS)].map((match) => ({
    text: match[0].normalize('NFKD').replace(/[\p{M}\u0640]/gu, '').toLowerCase(),
    start: match.index,
    end: match.index + match[0].length,
  }))
}

const runAt = (words: readonly Word[], at: number) => words.slice(at, at + RUN).map(({ text }) => text).join(' ')

/** The words of these materials, with the passages of them that the pages took by a link. */
export function wordsOfMaterials(documents: readonly StudioDocument[], ids: ReadonlySet<string>, all: readonly MaterialItem[] = []): MaterialWords {
  const materials = [...documents.flatMap((document) => document.materials ?? []), ...all].filter((material: MaterialItem) => ids.has(material.id))
  return {
    texts: [...new Set(materials.map(({ body }) => body))],
    quotes: documents.flatMap((document) =>
      (document.passageLinks ?? [])
        .filter((link) => ids.has(link.material.materialId) && link.manuscript.state === 'attached')
        .map(({ manuscript }) => ({ documentId: document.id, sectionId: manuscript.sectionId, quote: manuscript.quote, start: manuscript.start })),
    ),
  }
}

/** Each place they stand on these pages now, in reading order. */
export function placesOfWords(documents: readonly StudioDocument[], { texts, quotes }: MaterialWords): MaterialWordsPlace[] {
  const runs = new Set<string>()
  for (const text of texts) {
    const words = wordsOf(text)
    for (let at = 0; at + RUN <= words.length; at += 1) runs.add(runAt(words, at))
  }
  const inText = (text: string): { start: number; end: number }[] => {
    const words = wordsOf(text)
    const found: { start: number; end: number }[] = []
    for (let at = 0; at + RUN <= words.length; at += 1) {
      if (runs.has(runAt(words, at))) found.push({ start: words[at]!.start, end: words[at + RUN - 1]!.end })
    }
    return found
  }
  return documents.flatMap((document) =>
    document.sections.flatMap((section) =>
      (['title', 'body'] as const).flatMap((field) => {
        const text = section[field]
        const linked = quotes
          .filter((one) => field === 'body' && one.documentId === document.id && one.sectionId === section.id && one.quote !== '')
          .flatMap(({ quote, start }) => {
            const at = text.startsWith(quote, start) ? start : text.indexOf(quote)
            return at === -1 ? [] : [{ start: at, end: at + quote.length }]
          })
        const places: { start: number; end: number }[] = []
        for (const range of [...inText(text), ...linked].sort((a, b) => a.start - b.start || a.end - b.end)) {
          const last = places.at(-1)
          // Two that meet, or have only a space or a mark between them, are one place.
          if (last && (range.start <= last.end || wordsOf(text.slice(last.end, range.start)).length === 0)) last.end = Math.max(last.end, range.end)
          else places.push({ ...range })
        }
        return places.map(({ start, end }) => ({ documentId: document.id, sectionId: section.id, field, start, end, words: text.slice(start, end) }))
      }),
    ),
  )
}
