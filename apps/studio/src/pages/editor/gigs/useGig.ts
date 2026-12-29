/**
 * THE GIG ON THE PAGE (ADR 0262 SU-3), as every surface of it reads it: the jokes that were told, each with
 * the name it had that night, how it went and what came out new. The joke itself is read from the project's
 * Jokes, and may have changed or gone since: the night says what it said.
 */
import { useMemo } from 'react'
import { insertSectionAt, updateSection, type Section, type StudioDocument } from '@katib/core'
import { linesIn, type LineWithTakes } from '@katib/core/lineTakes'
import { mark, newLines, ofTheNight, outcomeOf, setToldTake, takeOff, tellIn, tellsOf, toldAs, toldRows, type NewLine, type Outcome, type ToldLine } from '@katib/core/nights'
import { dayOf, setDay, type Day } from '@katib/core/posts'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { isJokes } from '../jokes/jokesPage'
import { isWritten, jokeName } from '../jokes/jokeName'
import { useType } from '../typeParts'
import { changed, useHeldPages } from '../typeViews/heldPages'
import { gigName } from './gigActs'
import { useNights } from './useNights'

/** The row pressed, kept while the studio is open. */
let picked: { gig: string; id: string | null } | null = null

export interface GigRow {
  row: Section
  id: string
  /** The joke it stands for. */
  of: string
  /** What the joke was called that night. */
  name: string
  joke: Section | null
  outcome: Outcome | null
  lines: NewLine[]
  tells: ToldLine[]
}

export function useGig() {
  const { activeDocument: gig, changeDocument } = useStudio()
  const { cuts } = useStudioStorage()
  const acts = useType()?.acts
  const { pages, ready } = useHeldPages(isJokes)
  const nights = useNights()
  const jokes = useMemo(() => pages.flatMap(({ sections }) => sections).filter(isWritten), [pages])
  const rows = useMemo(() => {
    const byId = new Map(jokes.map((joke) => [joke.id, joke]))
    return gig ? toldRows(gig).map((row): GigRow => ({ row, id: row.id, of: row.standsFor, name: row.title.trim() || 'Untitled joke', joke: byId.get(row.standsFor) ?? null, outcome: outcomeOf(row), lines: newLines(row), tells: tellsOf(row) })) : []
  }, [gig, jokes])
  if (!gig) return null

  const edit = (run: (doc: StudioDocument) => StudioDocument, key?: string) => void changeDocument(gig.id, run, key)
  const own = ofTheNight(gig)
  const selected = picked?.gig === gig.id ? picked.id : null
  return {
    gig,
    name: gigName(gig),
    longName: gigName(gig, true),
    day: dayOf(gig),
    set: gig.toldFrom ?? null,
    /** The jokes have been read. */
    ready,
    jokes,
    page: pages[0] ?? null,
    rows,
    nights,
    selected: rows.find(({ id }) => id === selected) ?? null,
    pick: (id: string | null) => {
      if (id === selected) return
      picked = { gig: gig.id, id }
      changed()
    },
    /** What the night was like, in its own words, and its lines. */
    own,
    ownLines: own ? newLines(own) : [],
    isCut: (of: string) => pages.some(({ id }) => cuts.listCuts(id).some(({ section }) => section.id === of)),
    has: (of: string) => rows.some((row) => row.of === of),
    write: (id: string | null, body: string) =>
      edit((doc) => (id === null ? insertSectionAt(doc, { id: crypto.randomUUID(), title: '', body }, 0) : updateSection(doc, id, { body })), `new:${id}`),
    mark: (id: string, outcome: Outcome) => edit((doc) => mark(doc, id, outcome)),
    add: (joke: Section) => edit((doc) => tellIn(doc, joke, jokeName(joke), crypto.randomUUID())),
    remove: (id: string) => edit((doc) => takeOff(doc, id)),
    tell: (id: string, line: string, take: { take: string; words: string }) => edit((doc) => setToldTake(doc, id, line, take)),
    setPlace: (title: string) => edit((doc) => ({ ...doc, title }), 'title'),
    setDay: (day: Day | null) => edit((doc) => setDay(doc, day)),
    tellSet: (set: StudioDocument) => edit((doc) => toldAs(doc, set, new Map(jokes.map((joke) => [joke.id, joke])), jokeName, () => crypto.randomUUID())),
    open: (of: string) => pages[0] && acts?.goToSection(pages[0].id, of),
  }
}

export type OpenGig = NonNullable<ReturnType<typeof useGig>>

/** The lines of a joke that have several takes: which one was told is hers to say. */
export const linesToTell = (joke: Section | null): LineWithTakes[] => (joke ? linesIn(joke).filter(({ takes }) => takes.length > 1) : [])
