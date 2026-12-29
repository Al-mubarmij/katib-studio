/**
 * EVERY FACT WITH ITS PLACES, what the desk's view, the Inspector and a phone's screens read (ADR 0259
 * point 5). The places are found while one of them is up and never as a page is written: every page is read
 * by `heldPages.ts`, and what one page says of the facts is found once for as long as both stay the same.
 */
import { useMemo } from 'react'
import { projectBriefOf, statusOf } from '@katib/core'
import { holdersOfFact } from '@katib/core/factHolders'
import { untilsOf } from '@katib/core/lastDay'
import { canSayNow, factChanges, factsOnPage, findFacts, numberOf, type FactPlace } from '@katib/core/factPlaces'
import { changeFact, earlierOf, FACT_LANGUAGES, factsOf, linkIsRight, readNow, wordingOf, type Fact } from '@katib/core/projectFacts'
import { BRIEF, searchedBrief, type PageChange } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { momentIn } from '@katib/core/folderWords'
import { endsWords, stageIn } from '@/shared/outWords'
import { isPassed, passedRow, titleOf, whereIn, type PlaceRow, type Why } from '../find/placeRows'
import { noticeOf, some, useKnown } from '../find/useKnown'
import { useHeldPages } from '../typeViews/heldPages'

const everyPage = () => true

/** A place, as a row says it. */
export interface FactRow {
  place: FactPlace
  /** The page, or the Brief. */
  name: string
  /** Which part of it, and where that page stands. */
  under: readonly string[]
  /** It is in a picture or a film, and who makes that again. */
  made: string | null
  /** The new words can be put there. */
  can: boolean
  /** Replace all passes it over: where it is and why, as the list of what is not changed says it. */
  passed?: PlaceRow
}

export const STATES = { open: 'Not decided', settled: 'Settled', overruled: 'Overruled' } as const
export const stateOf = (fact: Fact) => STATES[fact.state ?? 'open']
const NONE: readonly FactRow[] = []

/** What a heading calls places that say the same: the number they have, or `other`. */
const calledBy = (words: readonly string[], other: string): string => {
  const numbers = new Set(words.map(numberOf))
  const [number] = numbers
  return numbers.size === 1 && number ? number : other
}
/** Where somebody ruled against it, every place that says it is one to change. */
/** Over the people who were given it so. */
export const HANDED_OVER = 'Handed over as it was'
export const nowCalled = (fact: Fact) => (fact.state === 'overruled' ? 'Still said' : calledBy(FACT_LANGUAGES.map((language) => wordingOf(fact, language)).filter(Boolean), 'Now'))
export function stillCalled(fact: Fact, rows: readonly FactRow[]): string {
  const old = new Set(rows.flatMap(({ place }) => place.wording?.words ?? []))
  const words = old.size > 0 ? [...old] : earlierOf(fact).map((one) => one.words).slice(0, 1)
  return `Still ${calledBy(words, words.length === 1 ? `“${words[0]}”` : 'as it was')}`
}

/** What its row says of the places to change, each kind as its page's heading calls it. One that nothing can be
 *  put at, in an email that was sent, is not waited for. */
export function leftOf(fact: Fact, rows: readonly FactRow[]): string[] {
  const stale = rows.filter(({ place }) => place.old)
  const old = stale.filter(({ passed, can }) => !passed || can)
  return [...(old.length > 0 ? [stillCalled(fact, old)] : []), ...(fact.state === 'overruled' && stale.length < rows.length ? [nowCalled(fact)] : [])]
}

export function useFacts() {
  const { activeProject, projectBrief, changeProject, actOnPages, showNotice } = useStudio()
  const facts = factsOf(activeProject)
  const { pages, ready, change } = useHeldPages(everyPage)
  const { known, profile } = useKnown(pages)
  const fields = profile && ((activeProject && projectBriefOf(activeProject)) ?? projectBrief).fields
  const rows = useMemo(() => {
    const by = new Map<string, FactRow[]>()
    if (facts.length === 0) return by
    const add = (places: readonly FactPlace[], rowOf: (place: FactPlace) => Omit<FactRow, 'place'>) => {
      const said = new Set(places.flatMap(({ old, text, start }) => (old ? [] : [`${text.path.map((part) => (typeof part === 'string' ? part : part.id)).join()} ${start}`])))
      for (const place of places) {
        const row = { place, ...rowOf(place) }
        // Words another fact is said in now are no old words of this one's to replace.
        const other = place.old && said.has(`${place.text.path.map((part) => (typeof part === 'string' ? part : part.id)).join()} ${place.start}`)
        const list = by.get(place.fact.id) ?? by.set(place.fact.id, []).get(place.fact.id)!
        list.push(other ? { ...row, can: false } : row)
      }
    }
    add(findFacts(searchedBrief(fields ?? {}), facts), (place) => ({ name: known.brief, under: [known.field(place.text.of!) ?? ''], made: null, can: canSayNow(place) }))
    for (const page of pages) {
      const stage = stageIn(page)
      const final = statusOf(page) === 'final'
      const one = formatFor(page.formatId).structureTemplate.length < 2
      const untils = untilsOf(page)
      /** Why Replace all leaves a place that says it as it was. */
      const passedBy = (place: FactPlace): PlaceRow | undefined => {
        if (!place.old) return undefined
        const why = isPassed(place, page) ?? (place.text.fixed ? 'place' : null)
        const until = place.text.kind === 'words' && untils.find(({ gone, sectionId, path, start, end }) => !gone && sectionId === place.text.sectionId && path.at(-1) === 'body' && start < place.end && place.start < end)
        const said = why ? undefined : until ? `Until ${endsWords(until.ends, known.days)}` : final && !stage && !place.link ? 'Final' : undefined
        return why || said ? passedRow({ place: { ...place, restsOn: undefined, start: place.start + place.shown.at - place.at, at: place.shown.at, found: place.line.slice(place.shown.at, place.shown.end) }, why: (why ?? 'place') satisfies Why, said }, known) : undefined
      }
      add(stage?.out ? factsOnPage(page, facts).filter(({ text }) => text.kind !== 'usual') : factsOnPage(page, facts), (place) => {
        const { where, row, made, by: maker } = whereIn({ ...place, restsOn: undefined }, page, known)
        const part = place.text.kind === 'title' ? 'Title' : one ? '' : [where, row].filter(Boolean).join(', ')
        return {
          name: titleOf(page),
          under: [made ? '' : part, stage?.label ?? '', final && !stage ? 'Final' : '', place.link ? 'linked to this fact' : ''].filter(Boolean),
          made: made ? [part, maker].filter(Boolean).join(', ') : null,
          can: !stage?.out && canSayNow(place),
          passed: passedBy(place),
        }
      })
    }
    return by
  }, [facts, pages, fields, known])

  const replace = async (places: readonly FactPlace[]) => {
    const ids = [...new Set(places.map(({ pageId }) => pageId))]
    const changes = ids.map((id): PageChange => ({ id, texts: factChanges(places.filter(({ pageId }) => pageId === id)) }))
    const acted = await actOnPages(changes)
    showNotice(
      noticeOf(
        acted,
        ({ done }) => {
          const count = done.flatMap(({ texts }) => texts.flatMap((text) => text.places)).length
          const inPages = done.filter(({ id, texts }) => id !== BRIEF && texts.length > 0).length
          return `${some(count, 'place')} replaced${inPages > 1 ? ` in ${some(inPages, 'page')}` : ''}.`
        },
        known,
      ),
    )
  }
  return {
    facts,
    ready,
    /** The places of one fact, in the project's order. */
    rowsOf: (id: string) => rows.get(id) ?? NONE,
    pageOf: (id: string) => known.pages.get(id),
    replace: (places: readonly FactPlace[]) => void replace(places),
    edit: (id: string, run: (fact: Fact) => Fact) => changeProject((project) => changeFact(project, id, run)),
    /** The words the writer linked were read against the fact as it is now, and are right. */
    right: ({ pageId, link, fact }: FactPlace) => link && change(pageId, (doc) => linkIsRight(doc, link, readNow(fact))),
  }
}
/** Who was handed pages that say a fact as it was, a row each. */
export function useHolders(fact: Fact, { facts }: Pick<Facts, 'facts'>) {
  const { activeProject } = useStudio()
  const { handOvers, wentOut } = activeProject ?? {}
  return useMemo(
    () => holdersOfFact({ handOvers, wentOut }, fact, facts).map(({ who, at, places }) => ({ who, facts: [some(places, 'place'), momentIn(at, { code: 'en', dir: 'ltr' })] })),
    [handOvers, wentOut, fact, facts],
  )
}
export type Facts = ReturnType<typeof useFacts>

/** A fact's places in the parts its page has: those that say it as it was, those Replace all passes over, and
 *  those that say it as it is. */
export function partsOf(rows: readonly FactRow[]) {
  const old = rows.filter(({ place, passed }) => place.old && !passed)
  return {
    old,
    all: old.filter(({ can }) => can),
    passed: rows.filter((row): row is FactRow & { passed: PlaceRow } => row.passed !== undefined),
    now: rows.filter(({ place }) => !place.old),
  }
}

/** Replace, on a place Replace all passes over where the writer can still say it there: a page marked Final, and
 *  words that have a last day. */
export const replaceOne = (passed: readonly FactRow[], facts: Facts) => ({ place }: PlaceRow) => {
  const row = passed.find((one) => one.place.id === place.id)
  return row?.can ? { label: `Replace: ${row.name}, ${place.line}`, run: () => facts.replace([row.place]) } : null
}
