/**
 * THE SET ON THE PAGE (ADR 0262 SU-2), as every surface of it reads it: the jokes there are, those in the set
 * with their starts and lengths, and what can be done to it. A joke is never copied: it is read from the
 * project's Jokes, and what is said of it here (its callbacks) is changed there.
 */
import { useMemo, type DragEvent } from 'react'
import { clockTempos, formatLength, isolateAuto, runtimeTargetOf, setTargetMinutes, spokenWpm, type Section } from '@katib/core'
import { alsoIn } from '@katib/core/inTwoLanguages'
import { lengthOfPart, moveIn, putIn, runOf, setCall, takeOut, type Call } from '@katib/core/lineUp'
import { publishedOn } from '@katib/core/nights'
import { dayOf, setDay, type Day } from '@katib/core/posts'
import { JOKES_FORMAT } from '@katib/packs/standUp'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { dayShort } from '@/shared/when'
import { useNights, useToldAt } from '../gigs/useNights'
import { isJokes } from '../jokes/jokesPage'
import { isWritten, jokeName, firstLine } from '../jokes/jokeName'
import { useType } from '../typeParts'
import { changed, useHeldPages } from '../typeViews/heldPages'


/** A row of the set. `title` is the name a drag says. */
export interface SetRow {
  id: string
  of: string
  title: string
  /** Its first line, under a name of its own; or that it is in Cuts. */
  line: string
  start: string
  length: string | null
  /** Off its page: in Cuts, or gone. */
  gone: boolean
  calls: { to: string; told: Call['told']; name: string }[]
  /** The room of its next gig has had it, and when; and that a clip of it is out: "told here 10 Dec";
   *  and which other joke of the set is this one in another language. */
  heard: boolean
  facts: string[]
}

/** The row pressed, kept while the studio is open. */
let picked: { set: string; of: string | null } | null = null

/** A joke with no words has no length. */
export const shown = (length: string | null) => length ?? '—'

const time = (seconds: number, about: boolean) => `${about ? '≈ ' : ''}${formatLength(seconds)}`

export function useSet() {
  const { activeDocument: set, changeDocument } = useStudio()
  const { cuts } = useStudioStorage()
  const { pace } = usePreferences()
  const acts = useType()?.acts
  const { pages, ready, change } = useHeldPages(isJokes)

  const { gigs, places, of: nights } = useNights()
  const place = set?.place ?? ''
  const heard = useToldAt(gigs, place)

  const jokes = useMemo(() => pages.flatMap(({ sections }) => sections).filter(isWritten), [pages])
  const wpm = pages[0] ? spokenWpm(pages[0], JOKES_FORMAT, pace) : clockTempos(JOKES_FORMAT, pace).speakingWpm
  const run = useMemo(() => set && runOf(set, jokes, wpm), [set, jokes, wpm])
  if (!set || !run) return null

  const byId = new Map(jokes.map((joke) => [joke.id, joke]))
  const cut = run.rows.some(({ part }) => !part) ? new Map(pages.flatMap(({ id }) => cuts.listCuts(id)).map(({ section }) => [section.id, section])) : null
  const nameOf = (id: string) => {
    const joke = byId.get(id) ?? cut?.get(id)
    return joke ? jokeName(joke) : 'Deleted joke'
  }
  const factsOf = (id: string): string[] => {
    const out = byId.get(id) && publishedOn(byId.get(id)!)
    return [...(heard.has(id) ? [`told here ${dayShort(heard.get(id)!)}`] : []), ...(out ? [`published ${dayShort(out)}`] : [])]
  }
  // Told in both languages in one night, a room hears the joke twice: the two say so where both are in it.
  const same = alsoIn(run.rows.flatMap(({ part }) => part ?? []))
  const rows = run.rows.map(
    ({ id, of, part, start, length, calls }): SetRow => ({
      id,
      of,
      title: nameOf(of),
      line: part ? (part.title.trim() ? firstLine(part) : '') : cut?.has(of) ? 'In Cuts' : '',
      start: formatLength(start),
      length: length && time(length.seconds, length.about),
      gone: part === null,
      calls: calls.map(({ to, told }) => ({ to, told, name: nameOf(to) })),
      heard: heard.has(of),
      facts: [...(same.get(of) ?? []).map((one) => `Same joke as ${isolateAuto(jokeName(one))}`), ...factsOf(of)],
    }),
  )
  const minutes = runtimeTargetOf(set)?.minutes
  const left = minutes === undefined || rows.length === 0 ? null : minutes * 60 - run.ends
  const pageOf = (id: string) => pages.find(({ sections }) => sections.some((joke) => joke.id === id))
  const edit = (run: Parameters<typeof changeDocument>[1], key?: string) => void changeDocument(set.id, run, key)
  const selected = picked?.set === set.id ? picked.of : null
  return {
    set,
    name: set.title.trim() || 'Untitled set',
    /** The jokes have been read. */
    ready,
    jokes,
    rows,
    selected: rows.find(({ of }) => of === selected) ?? null,
    pick: (of: string | null) => {
      picked = { set: set.id, of }
      changed()
    },
    minutes,
    ends: time(run.ends, run.about),
    /** "0:30 left", or null with no minutes given. */
    left: left === null ? null : { time: formatLength(Math.abs(left)), over: left < 0 },
    lengthOf: (joke: Section) => {
      const length = lengthOfPart(joke, wpm)
      return length && time(length.seconds, length.about)
    },
    factsOf,
    nightsOf: (of: string) => nights.get(of) ?? [],
    place,
    places,
    day: dayOf(set),
    setPlace: (value: string) => edit(({ place: _was, ...doc }) => (value === '' ? doc : { ...doc, place: value }), 'place'),
    setDay: (day: Day | null) => edit((doc) => setDay(doc, day)),
    has: (of: string) => rows.some((row) => row.of === of),
    add: (of: string, before?: string) => edit((doc) => putIn(doc, of, crypto.randomUUID(), before)),
    remove: (of: string) => edit((doc) => takeOut(doc, of)),
    move: (id: string, toId: string) => edit((doc) => moveIn(doc, id, toId)),
    setMinutes: (value: number | null) =>
      edit((doc) => {
        const { target: was, ...rest } = doc
        const target = setTargetMinutes(runtimeTargetOf(doc), value)
        return target === was ? doc : target ? { ...rest, target } : rest
      }, 'target'),
    open: (of: string) => {
      const page = pageOf(of)
      if (page) acts?.goToSection(page.id, of)
    },
    call: (of: string, to: string, calls: boolean) => {
      const page = pageOf(of)
      if (page) change(page.id, (doc) => setCall(doc, of, to, calls))
    },
  }
}

export type OpenSet = NonNullable<ReturnType<typeof useSet>>

/** A joke dragged from the list beside the set carries its id. */
const DRAG = 'application/x-katib-joke'
export function liftJoke({ dataTransfer }: DragEvent, id: string) {
  dataTransfer.setData(DRAG, id)
  dataTransfer.effectAllowed = 'copy'
}
export const jokeOf = ({ dataTransfer }: DragEvent) => dataTransfer.getData(DRAG)
export const isJokeDrag = ({ dataTransfer }: DragEvent) => dataTransfer.types.includes(DRAG)
