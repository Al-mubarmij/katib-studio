/**
 * WHAT A RENAME PASSES OVER, AND WHAT IT TAKES WITH IT (ADR 0225, ADR 0259 point 8). A rename changes a name
 * as it is spelled, in the headings and the words of every page that has not gone out. Every other place that
 * writes it is listed with why: other capitals, a page marked Final, another of the page's texts, and the Brief.
 * The studio does not decide that two spellings are one name, nor that a Final page is open again, so the writer
 * ticks the ones that are, and they change with the rest.
 *
 * Fetched with the list (`NotRenamed.tsx`).
 */
import { holdsTyped } from '@/shared/words'
import { isRenamed, renameTermInDocuments, type StudioDocument, type TermRenameInput, type TermRenameResult } from '@katib/core'
import { BRIEF, canReplace, changePage, changesAt, finderFor, placesIn, putAt, searchedPage, type Finder, type Place, type Searched } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import { isFinal } from '@/shared/outWords'
import { isPassed, passedRows, type Known, type Passed, type PlaceRow } from '../find/placeRows'

/** The texts a rename goes through, the usual words under some of them among them. */
const REACHED: ReadonlySet<string> = new Set(['words', 'heading', 'usual'])

/** Every place of `from` that a rename to `to` does not go to, in the project's order. */
export function notRenamed(pages: readonly StudioDocument[], brief: Searched, from: string, to: string, known: Known): PlaceRow[] {
  const finder = finderFor(from)
  if (!finder) return []
  const passed: Passed[] = []
  for (const page of [brief, ...pages.map(searchedPage)]) {
    const own = known.pages.get(page.id)
    for (const place of placesIn(page, finder, own && formatFor(own.formatId))) {
      if (place.restsOn !== undefined || isWithin(place, to)) continue
      const why = isPassed(place, own)
      if (why === 'out' && place.text.kind === 'usual') continue
      if (why) passed.push({ place, why })
      else if (!REACHED.has(place.text.kind)) passed.push({ place, why: 'place', can: page.id !== BRIEF && canReplace(place) })
      else if (own && isFinal(own)) passed.push({ place, why: 'final', can: true })
      else if (!isRenamed(place.found, from)) passed.push({ place, why: 'capitals', can: true })
    }
  }
  return passedRows(passed, known)
}

/** The place is part of the new name, where that holds the old one: "Box" in "Starter Box". */
function isWithin({ line, at, found }: Place, to: string): boolean {
  if (!holdsTyped(found, to)) return false
  const [text, whole] = [line.toLowerCase(), to.toLowerCase()]
  for (let from = text.indexOf(whole); from !== -1; from = text.indexOf(whole, from + 1)) if (from <= at && at + found.length <= from + whole.length) return true
  return false
}

export const putThere = (place: Place, from: string, to: string): string | null => putAt(place, finderFor(from) as Finder, to, {})

/** The rename with the places ticked: they change first, so that nothing the rename puts in is looked for.
 *  On a page marked Final they are all that changes. */
export function renameWith(documents: readonly TermRenameInput[], from: string, to: string, ticked: readonly Place[]): TermRenameResult[] {
  const counts = new Map<string, number>()
  const changed = documents.map((row) => {
    const places = ticked.filter(({ pageId }) => pageId === row.document.id)
    if (places.length === 0) return row
    const { held, done } = changePage(row.document, { id: row.document.id, texts: changesAt(places, (place) => putThere(place, from, to)) })
    counts.set(row.document.id, done.texts.flatMap((text) => text.places).length)
    return { ...row, document: held }
  })
  const renamed = new Map(renameTermInDocuments(changed.filter((_, index) => !isFinal(documents[index]!.document)), from, to).map((one) => [one.id, one]))
  return changed.flatMap(({ document, title }) => {
    const count = counts.get(document.id) ?? 0
    const one = renamed.get(document.id)
    return one ? [{ ...one, count: one.count + count }] : count > 0 ? [{ id: document.id, title, count, document }] : []
  })
}
