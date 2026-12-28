/**
 * Katib core — every keyword in the job with the places that carry it, and the rename
 * that merges two of them into one (ADR 0229).
 *
 * THE TWIN OF `renameTerm.ts`, DELIBERATELY, AND NOT THE SAME FUNCTION. A term is a
 * word inside the prose, so renaming one is `replaceAll` over every section's title and
 * body. A keyword is not in the prose at all: it is an entry in `Section.threads` or in
 * `MarkedPassage.keywords` (ADR 0193, ADR 0228), so the rename is a swap in two small
 * lists and never touches a character the writer wrote. Running the text replacer over a
 * keyword would rewrite the prose that happens to contain the word, which is a different
 * act with a different undo. The two acts share their INPUT and OUTPUT shapes
 * (`TermRenameInput`, `TermRenameResult`) because the caller loop that reads the job,
 * saves each document and reports the places is one loop for both (`StudioProvider`).
 *
 * THE MERGE IS THIS RENAME, not a control of its own. Renaming "price" to "cost" where
 * "cost" is already a keyword leaves one keyword on every place that carried either, and
 * a section or a passage that carried both ends with one. That is Dovetail's own
 * recorded "merge related tags together" (research/copywriting-discovery-tools-of-the-
 * trade.md F25) expressed as the act the studio already has, which is what keeps the
 * board free of a second control that would do the same thing.
 *
 * EXACT MATCH, THE CASE INCLUDED, for `renameTerm.ts`'s reason: "Cost" and "cost" are
 * two keywords, and deciding the second meant the first is a near-match judgement this
 * studio has not measured (ADR 0186's own refusal, ADR 0173).
 *
 * A BLANK `to` IS REFUSED HERE, where the term rename allows one. An empty keyword is
 * not a keyword — `markedPassageIntegrity` refuses a passage that carries one, and a
 * section keyword the writer cannot see or pick is worse than none — so the swap simply
 * does not happen, and the caller's control is greyed for the same reason.
 *
 * A DOCUMENT WITH NO MATCH IS LEFT OUT, again as the term rename leaves one out: the
 * list is shown to the writer as the places the keyword changed.
 */
import { type MarkedPassage, type Section, type StudioDocument } from './document'
import { type TermRenameInput, type TermRenameResult } from './renameTerm'

/**
 * One place a keyword is carried. Flat and serialisable: everything a row needs to name
 * itself and to travel is on it, so nothing has to be looked up again where it is drawn.
 *
 * `kind` says which half of the vocabulary this is, and the fields below it come in
 * pairs by kind — a section place carries the section, a passage place carries the
 * material and the words. They are optional rather than a union so the row can be
 * written to `.ktb`-shaped JSON, held in React state and compared without a narrowing
 * step at every reader.
 */
export interface KeywordPlace {
  documentId: string
  /** The document's title as the caller knows it — never an id (ADR 0013). */
  documentTitle: string
  kind: 'section' | 'passage'
  /** A section place: which section, and what it is called. */
  sectionId?: string
  sectionTitle?: string
  /** A passage place: which Material, its raw title, the mark, and the words it holds. */
  materialId?: string
  materialTitle?: string
  passageId?: string
  quote?: string
  /** Where those words are in the Material, while they still are. */
  at?: { start: number; end: number }
}

/** One keyword in the job, with everywhere it is carried. */
export interface JobKeywordRow {
  keyword: string
  places: readonly KeywordPlace[]
  /** How many distinct documents those places are spread over. */
  documentCount: number
}

/**
 * Every keyword in the documents handed in, each with its places, keywords in the
 * studio's own alphabetical order (`localeCompare`, the order `documentKeywords` and the
 * source reader's own list already use) and places in document order, each document's
 * sections before its marked passages, each in the order the document holds them.
 *
 * Pure, and it reaches for nothing: the caller loads the job because the studio holds
 * summaries rather than every body, which is the posture `findJobObservations` and
 * `jobKeywords` both take.
 */
export function jobKeywordPlaces(documents: readonly TermRenameInput[]): JobKeywordRow[] {
  const byKeyword = new Map<string, KeywordPlace[]>()
  const add = (keyword: string, place: KeywordPlace): void => {
    const rows = byKeyword.get(keyword)
    if (rows) rows.push(place)
    else byKeyword.set(keyword, [place])
  }
  for (const input of documents) {
    const { document, title } = input
    for (const section of document.sections) {
      for (const keyword of section.threads ?? []) {
        add(keyword, {
          documentId: document.id,
          documentTitle: title,
          kind: 'section',
          sectionId: section.id,
          sectionTitle: section.title,
        })
      }
    }
    const materials = new Map((document.materials ?? []).map((item) => [item.id, item.title]))
    for (const passage of document.markedPassages ?? []) {
      for (const keyword of passage.keywords) {
        add(keyword, {
          documentId: document.id,
          documentTitle: title,
          kind: 'passage',
          materialId: passage.material.materialId,
          materialTitle: materials.get(passage.material.materialId) ?? '',
          passageId: passage.id,
          quote: passage.material.quote,
          ...(passage.material.state === 'attached' && { at: { start: passage.material.start, end: passage.material.end } }),
        })
      }
    }
  }
  return [...byKeyword.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([keyword, places]) => ({
      keyword,
      places,
      documentCount: new Set(places.map((place) => place.documentId)).size,
    }))
}

/**
 * Change `from` to `to` on every section and every marked passage that carries it, in
 * the documents handed in and in their order. Pure: each result carries a new document
 * and every input is left as it was.
 *
 * The count is places changed — one section is one place, one marked passage is one
 * place — which is the unit the caller reports and the same unit the term rename counts
 * in.
 */
export function renameKeywordInDocuments(
  documents: readonly TermRenameInput[],
  from: string,
  to: string,
): TermRenameResult[] {
  if (from.length === 0 || to.length === 0 || from === to) return []
  const results: TermRenameResult[] = []
  for (const input of documents) {
    let count = 0
    const sections: Section[] = input.document.sections.map((section) => {
      const threads = section.threads
      if (!threads?.includes(from)) return section
      count += 1
      return { ...section, threads: swap(threads, from, to) }
    })
    const marked: MarkedPassage[] = (input.document.markedPassages ?? []).map((passage) => {
      if (!passage.keywords.includes(from)) return passage
      count += 1
      return { ...passage, keywords: swap(passage.keywords, from, to) }
    })
    if (count === 0) continue
    const document: StudioDocument = { ...input.document, sections }
    // Residue-free, the posture every optional field here takes: a document that held no
    // marked passages does not gain an empty array by being touched.
    if (input.document.markedPassages !== undefined) document.markedPassages = marked
    results.push({ id: input.document.id, title: input.title, count, document })
  }
  return results
}

/**
 * One list of keywords with `from` renamed to `to`, and the duplicate that a merge
 * produces collapsed — the first position wins, so the order the writer put the
 * keywords in is otherwise untouched. This is the merge, in four lines: a passage or a
 * section carrying both words ends up carrying one, which is what the integrity check
 * requires of a passage anyway (`markedPassageIntegrity`).
 */
function swap(keywords: readonly string[], from: string, to: string): string[] {
  const kept: string[] = []
  for (const keyword of keywords) {
    const next = keyword === from ? to : keyword
    if (!kept.includes(next)) kept.push(next)
  }
  return kept
}
