/**
 * WHAT IS BEING LOOKED FOR (ADR 0258 point 13): the words typed, what goes in their place, the places
 * found and which of them are ticked, held for as long as the studio is open, since the list, the
 * Inspector and a phone's sheet all read it and the writer comes back to it from every page opened.
 *
 * THE SEARCH runs a slice at a time and lets the keys in between, and one that a new letter has
 * overtaken stops. What is on screen stays until the new answer is whole.
 */
import { useEffect } from 'react'
import { statusOf, type StudioDocument } from '@katib/core'
import { placesIn, searchedPage, withCapitals, type Finder, type PageChange, type Place, type Searched } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import type { PagesActed } from '@/features/session/pagesAct'
import { stageIn } from '@/shared/outWords'
import { changed } from '../typeViews/heldPages'

/** As many places as are listed; more are a sign that the words say too little. */
export const MOST = 5000
/** How long one slice of the search holds the page. */
const SLICE_MS = 8

/** Which places are ticked: every one that can be, or none, and the ones that are otherwise. */
interface Ticks {
  on: boolean
  except: ReadonlySet<string>
}
export const EVERY: Ticks = { on: true, except: new Set() }
export const NONE: Ticks = { on: false, except: new Set() }

/** A line that changed in what somebody has to make again. */
export interface MadeAgain {
  pageId: string
  sectionId: string
  line: string
}

export interface Looking {
  typed: string
  to: string
  /** The last day of what is put there, where it has one (`lastDay.ts`). */
  until: string | null
  /** What the writer typed for one way the number is written, by its key. */
  said: Readonly<Record<string, string>>
  scope: string
  selected: string | null
  ticks: Ticks
  found: { finder: Finder; places: readonly Place[] } | null
  /** The last replacing: how it is taken back, and what is left to make again while it stands. */
  last: { acted: PagesActed; stands: boolean; again: readonly MadeAgain[] } | null
}
const FRESH: Looking = { typed: '', to: '', until: null, said: {}, scope: '', selected: null, ticks: EVERY, found: null, last: null }

let held: { projectId: string | null; now: Looking } = { projectId: null, now: FRESH }
export const looking = (projectId: string | null): Looking => (held.projectId === projectId ? held.now : FRESH)
export function look(projectId: string | null, next: Partial<Looking>) {
  held = { projectId, now: { ...looking(projectId), ...next } }
  changed()
}

export const isTicked = ({ on, except }: Ticks, place: Place) => (on && !place.inLonger && !place.otherCapitals && !place.ignored && !place.final) !== except.has(place.id)
export const withTick = (ticks: Ticks, places: readonly Place[], ticked: boolean): Ticks => {
  const except = new Set(ticks.except)
  for (const place of places) if (isTicked({ on: ticks.on, except }, place) !== ticked) if (!except.delete(place.id)) except.add(place.id)
  return { ...ticks, except }
}

/** The places of a page. One marked Final is not changed with the rest, as a fact's Replace all does not; a page with
 *  a stage goes by that. */
export function placesOn(page: StudioDocument, finder: Finder, most?: number): Place[] {
  const places = placesIn(searchedPage(page), finder, formatFor(page.formatId), most)
  return statusOf(page) === 'final' && !stageIn(page) ? places.map((place) => (place.restsOn === undefined ? { ...place, final: true } : place)) : places
}

/** Looks in every page, with what is listed before and after them, and again when one of them changes.
 *  What takes time to read is a function, read in its turn. */
export function useSearch(projectId: string | null, finder: Finder | null, pages: readonly StudioDocument[], before: readonly Searched[], after: readonly (Searched | (() => Searched))[]) {
  useEffect(() => {
    if (!finder) {
      if (looking(projectId).found) look(projectId, { found: null })
      return
    }
    const places: Place[] = []
    const all = [...before, ...pages, ...after]
    let next = 0
    let waits: ReturnType<typeof setTimeout>
    const slice = () => {
      const until = performance.now() + SLICE_MS
      while (next < all.length && places.length < MOST && performance.now() < until) {
        const at = all[next++]!
        const one = typeof at === 'function' ? at() : at
        places.push(...('texts' in one ? placesIn(one, finder, null, MOST - places.length) : placesOn(one, finder, MOST - places.length)))
      }
      if (next < all.length && places.length < MOST) waits = setTimeout(slice)
      else look(projectId, { found: { finder, places: withCapitals(places, finder) } })
    }
    waits = setTimeout(slice)
    return () => clearTimeout(waits)
  }, [projectId, finder, pages, before, after])
}

/** What of these changes is in a picture or a film. */
export const madeAgain = (done: readonly PageChange[], page: (id: string) => StudioDocument | undefined): MadeAgain[] =>
  done.flatMap(({ id, texts }) => {
    const doc = page(id)
    if (!doc) return []
    const slots = formatFor(doc.formatId).structureTemplate
    return texts.flatMap(({ kind, sectionId, before, places }) => {
      const role = doc.sections.find((section) => section.id === sectionId)?.role
      if (kind !== 'words' || !slots.some((slot) => slot.role === role && slot.madeInto)) return []
      let by = 0
      let text = before
      const at: number[] = []
      for (const edits of places)
        for (const { start, end, replacement } of edits) {
          text = text.slice(0, start + by) + replacement + text.slice(end + by)
          at.push(start + by)
          by += replacement.length - (end - start)
        }
      const lines = at.map((start) => text.slice(text.lastIndexOf('\n', start - 1) + 1).split('\n', 1)[0]!)
      return [...new Set(lines)].map((line) => ({ pageId: id, sectionId: sectionId!, line }))
    })
  })
