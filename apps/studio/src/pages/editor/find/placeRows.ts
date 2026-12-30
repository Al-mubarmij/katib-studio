/**
 * THE PLACES AS THE LIST SHOWS THEM (ADR 0258 point 13): in their groups, each with what the writer
 * calls it and what its words are, or are made into.
 *
 * WHICH PLACES CAN STILL CHANGE is read from the page's own Format: one that has gone out (`goneOut.ts`)
 * is never ticked. A page with no stage stands under its own title. Nothing here knows a kind of project.
 *
 * NOT CHANGED (ADR 0259 point 8), once there are other words to put there: the last group, of every place
 * they are not put at, each with why. The same words in other capitals can be ticked there, and so can those the
 * writer said stand as they are and those on a page marked Final. It is worked out
 * each time, and is not there where nothing is passed over. Rename in every document and a fact's Replace all
 * have the same rows (`passedRows`).
 */
import { listComma } from '@katib/core/listComma'
import { isOnlyItsKind, isolateAuto, partTitle, type Section, type StudioDocument } from '@katib/core'
import { dayOf, hourOf, inOrder, makesOf, type DayWords } from '@katib/core/posts'
import { BRIEF, canTick, rowOfPlace, type Place, type TextKind } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import type { Cut } from '@/shared/persistence/cutsStore'
import { relativeTime } from '@/shared/when'
import { apart } from '@/shared/words'
import { endsWords, outWords, stageIn } from '@/shared/outWords'
import type { MadeAgain } from './looking'

/** What a text that is no part's own words is called, in the words of the screen it is written on. */
const CALLED: Partial<Record<TextKind, string>> = {
  title: 'Title',
  handoffNote: 'Notes',
  mustSay: 'Must say',
  soundCue: 'Sound cue',
  titleOption: 'Title',
  thumbnailText: 'Thumbnail text',
  description: 'Description',
  tags: 'Tags',
  pinnedComment: 'Pinned comment',
  chapter: 'Chapter',
  sponsor: 'Sponsor',
  shot: 'Shot list',
  onScreen: 'On-screen text',
  quoteCard: 'Quote card',
  short: 'Shorts to cut',
  teaser: 'Teaser post',
  take: 'Another take',
  comment: 'Comment',
  pile: 'Pile',
  place: 'Next gig',
  example: 'Example',
  usual: 'Usual words',
}

/** A place, as a row says it. */
export interface PlaceRow {
  place: Place
  /** The writer's own name for where it is: the page, or the part of it. */
  name: string
  /** What stands under the name: where a post goes, its day, its stage. */
  facts: readonly string[]
  /** What the words are, or what they are made into, with the row of it: "In the picture", "slide 6". */
  where: string
  made: boolean
  row: string | null
  /** Who makes it again: "Picture by Nora". */
  by: string | null
  can: boolean
}

/** The group of what is passed over. */
export const NOT_CHANGED = 'not-changed'

export interface Group {
  id: string
  name: string
  /** The name is the writer's own. */
  typed: boolean
  rows: readonly PlaceRow[]
}

/** What the list needs to know of the project. */
export interface Known {
  /** The project's pages, in its order. */
  pages: ReadonlyMap<string, StudioDocument>
  days: DayWords
  /** What the Brief is called, and each of its fields. */
  brief: string
  field: (id: string) => string | undefined
  /** What the note beside a part is called. */
  note: string | undefined
  /** The cut a place is in, where it is in one. */
  cut: (place: Place) => Cut | undefined
}

export const titleOf = (page: StudioDocument | undefined) => page?.title.trim() || 'Untitled'
const said = (word: string) => word.charAt(0).toLocaleUpperCase('en') + word.slice(1)

/** `passing`: there are words to put there, or there were; `timed`, until a day, which the Brief has none of. */
export function groupsOf(places: readonly Place[], known: Known, { passing = false, timed = false } = {}): Group[] {
  const { pages } = known
  const on = new Map<string, Place[]>()
  const sources: PlaceRow[] = []
  const cuts: PlaceRow[] = []
  const facts: PlaceRow[] = []
  for (const place of places) {
    // Nothing comes back to a page that has gone out.
    if (place.text.kind === 'usual' && pages.has(place.pageId) && stageIn(pages.get(place.pageId)!)?.out) continue
    if (place.text.kind === 'material') sources.push({ ...PLAIN, place, name: place.text.of?.trim() || 'Untitled' })
    else if (place.text.kind === 'fact') facts.push({ ...PLAIN, place, name: place.text.of?.trim() || 'Untitled' })
    else if (place.text.kind === 'cut') cuts.push({ ...PLAIN, place, name: place.text.of?.trim() || 'Untitled section', facts: [titleOf(pages.get(place.pageId)), `Cut ${relativeTime(known.cut(place)?.cutAt ?? '')}`] })
    else if (on.has(place.pageId)) on.get(place.pageId)!.push(place)
    else on.set(place.pageId, [place])
  }
  const waiting: PlaceRow[] = []
  const out = new Map<string, PlaceRow[]>()
  const here = [...pages.values()].filter(({ id }) => on.has(id))
  for (const page of inOrder(here)) {
    const stage = stageIn(page)
    if (!stage) continue
    const list = stage.out ? (out.get(stage.label) ?? out.set(stage.label, []).get(stage.label)!) : waiting
    list.push(...on.get(page.id)!.map((place) => ofPage(place, page, known)))
  }
  const brief = (on.get(BRIEF) ?? []).map((place): PlaceRow => ({ ...PLAIN, place, name: known.field(place.text.of!) ?? '', can: true }))
  const groups: Group[] = [
    { id: 'waiting', name: 'Waiting', typed: false, rows: waiting },
    { id: 'brief', name: known.brief, typed: false, rows: brief },
    ...here.filter((page) => !stageIn(page)).map((page) => ({ id: page.id, name: titleOf(page), typed: page.title.trim() !== '', rows: on.get(page.id)!.map((place) => ofPart(place, page, known)) })),
    ...[...out].map(([name, rows]) => ({ id: `out ${name}`, name, typed: false, rows })),
    { id: 'facts', name: 'Facts', typed: false, rows: facts },
    { id: 'materials', name: 'Materials', typed: false, rows: sources },
    { id: 'cuts', name: 'Cuts', typed: false, rows: cuts },
  ]
  const passed: Passed[] = []
  const left = !passing ? groups : groups.map((group) => ({
    ...group,
    rows: group.rows.filter(({ place }) => {
      const why = whyNot(place, pages.get(place.pageId), timed)
      if (why) passed.push({ place, why, can: why === 'capitals' || why === 'ignored' || why === 'final' })
      return why === null
    }),
  }))
  return [...left, { id: NOT_CHANGED, name: 'Not changed', typed: false, rows: passedRows(passed, known) }].filter(({ rows }) => rows.length > 0)
}

/* ---- Not changed ------------------------------------------------------------------------------ */

/** Why a place is passed over: other capitals, words the writer said stand as they are, a page marked Final, one that has
 *  gone out, words that are somebody else's, or a text the act does not go to. Null for one that is not. */
export type Why = 'capitals' | 'ignored' | 'final' | 'out' | 'quote' | 'place'
const ORDER: readonly Why[] = ['capitals', 'ignored', 'final', 'out', 'quote', 'place']
/** A place passed over, `said` in place of what its reason is called, and whether it can still be ticked. */
export interface Passed {
  place: Place
  why: Why
  can?: boolean
  said?: string
}
/** The part of it the three acts decide alike. An Ignore is about what a fact says, and a rename asks nothing of it. */
export const isPassed = (place: Place, page: StudioDocument | undefined): 'out' | 'quote' | null =>
  page && place.text.kind !== 'cut' && stageIn(page)?.out ? 'out' : place.quoted ? 'quote' : null
function whyNot(place: Place, page: StudioDocument | undefined, timed: boolean): Why | null {
  const passed = isPassed(place, page)
  if (passed) return passed
  if (place.text.fixed || (timed && place.pageId === BRIEF)) return 'place'
  if (place.ignored) return 'ignored'
  if (place.final) return 'final'
  // A line that rests on the words has none of them to change, and stays with its page to be put on hold.
  return place.restsOn === undefined && place.otherCapitals ? 'capitals' : null
}

const LIST: Partial<Record<TextKind, string>> = { fact: 'Fact', material: 'Material', cut: 'Cut' }

/** The rows of the list, one reason after another, and in each the pages as the tree has them: the Brief, the
 *  pages, and then what is in lists of its own. A row says the page, the part of it, and at the end the reason. */
export function passedRows(passed: readonly Passed[], known: Known): PlaceRow[] {
  const at = new Map([BRIEF, ...known.pages.keys()].map((id, index) => [id, index]))
  const place = ({ place: { pageId, text } }: Passed) => (LIST[text.kind] ? at.size : (at.get(pageId) ?? at.size))
  return [...passed].sort((a, b) => ORDER.indexOf(a.why) - ORDER.indexOf(b.why) || place(a) - place(b)).map((one) => passedRow(one, known))
}

export function passedRow({ place, why, can = false, said }: Passed, known: Known): PlaceRow {
  const page = place.text.kind === 'cut' ? undefined : known.pages.get(place.pageId)
  if (!page) {
    const list = LIST[place.text.kind]
    return { ...PLAIN, place, can, name: list ? place.text.of?.trim() || 'Untitled' : (known.field(place.text.of ?? '') ?? known.brief), where: said ?? list ?? known.brief }
  }
  const { where, made, row } = whereIn(place, page, known)
  const base = { place, name: titleOf(page), can, by: null }
  if (why === 'place' && !said) return { ...base, facts: [], where, made: false, row }
  const day = dayOf(page)
  // One that has gone out in a picture or a film says when beside its name, and what it is in at the end.
  if (why === 'out' && made) return { ...base, facts: [stageIn(page)!.label, ...(day ? [known.days.short(day)] : [])], where, made, row: null }
  const part = apart([formatFor(page.formatId).structureTemplate.length < 2 && place.text.kind === 'words' ? '' : where, row])
  return { ...base, facts: part ? [part] : [], where: said ?? (why === 'capitals' ? 'Other capitals' : why === 'ignored' ? 'Ignored' : why === 'final' ? 'Final' : why === 'quote' ? 'Exact quote' : outWords(page, known.days)), made: false, row: null }
}
const PLAIN = { facts: [], where: '', made: false, row: null, by: null, can: false }

/** A place of a page that has a stage: the page, and where in it. */
function ofPage(place: Place, page: StudioDocument, known: Known): PlaceRow {
  const [day, hour, stage] = [dayOf(page), hourOf(page), stageIn(page)!]
  const { days } = known
  const when = day && [`${days.weekday(day)} ${days.short(day)}`, ...(stage.out && hour ? [days.hour(hour)] : [])].join(listComma(days.rtl ? 'ar' : 'en'))
  return { place, name: titleOf(page), facts: [formatFor(page.formatId).label, ...(when ? [when] : []), ...(stage.out ? [] : [stage.label])], ...whereIn(place, page, known), can: !stage.out && canTick(place) }
}

/** A place under its page's own title: the part. */
function ofPart(place: Place, page: StudioDocument, known: Known): PlaceRow {
  const { where, ...rest } = whereIn(place, page, known)
  const format = formatFor(page.formatId)
  const section = page.sections.find(({ id }) => id === place.text.sectionId)
  const name = section?.standsFor !== undefined ? section.title.trim() || 'Untitled joke'
    : format.ownPage && place.text.kind === 'words' ? (format.ownWords ?? 'Your sentence') : section ? (rowOfPlace(place, page.sections, format) ? partTitle(section, page.sections, format) : partName(section, page)) : ''
  // A part's own words need no more than its name; another text of it says what it is.
  return { place, name: name || where, facts: name && place.text.kind !== 'words' ? [where] : [], ...rest, where: place.restsOn === undefined ? '' : where, can: canTick(place) }
}

/** What a part is called: its own title, or its kind, numbered where the page has more of it. */
function partName(section: Section, page: StudioDocument): string {
  const format = formatFor(page.formatId)
  const slot = format.structureTemplate.find(({ role }) => role === section.role)
  if (!slot || (section.title.trim() && !isOnlyItsKind(section.title, slot))) return partTitle(section, page.sections, format)
  const same = page.sections.filter(({ role }) => role === section.role)
  return same.length > 1 ? `${slot.label} ${same.indexOf(section) + 1}` : slot.label
}

/** What the words of a place are, on their page. */
export function whereIn(place: Place, page: StudioDocument, known: Known): Pick<PlaceRow, 'where' | 'made' | 'row' | 'by'> {
  const { kind, of } = place.text
  const format = formatFor(page.formatId)
  const section = page.sections.find(({ id }) => id === place.text.sectionId)
  const slot = section && format.structureTemplate.find(({ role }) => role === section.role)
  const row = rowOfPlace(place, page.sections, format)
  const plain = { made: false, row, by: null }
  if (place.restsOn !== undefined) return { ...plain, where: 'Linked to it in Materials' }
  if (kind === 'words' && slot?.madeInto) {
    const maker = makesOf(page).trim()
    return { where: slot.madeInto.where, made: true, row, by: maker && `${slot.madeInto.by} ${isolateAuto(maker)}` || null }
  }
  if (kind === 'words' || kind === 'heading') {
    const where = row ? said(row) : (section && partName(section, page)) || ''
    return kind === 'words' ? { ...plain, where, row: null } : { ...plain, where: 'Heading', row: where }
  }
  const called =
    kind === 'handoffNote' ? (known.note ?? CALLED.handoffNote)
    : kind === 'meaning' ? (slot?.meaning?.label ?? 'Meaning')
    : kind === 'translation' ? of
    : kind === 'translationNote' ? `${of} notes`
    : kind === 'usual' ? `After ${endsWords(place.text.ends!, known.days)}`
    : CALLED[kind]
  return { ...plain, where: called ?? '', row: kind === 'comment' || kind === 'example' ? (of || null) : row }
}

/** What somebody has to make again, as rows; a part gone since has none. */
export const againRows = (again: readonly MadeAgain[], known: Known): PlaceRow[] =>
  again.flatMap(({ pageId, sectionId, line }) => {
    const page = known.pages.get(pageId)
    if (!page?.sections.some(({ id }) => id === sectionId)) return []
    return ofPage({ id: `again ${pageId} ${sectionId} ${line}`, pageId, text: { kind: 'words', path: [], text: line, sectionId }, start: 0, end: 0, found: '', line, at: 0 }, page, known)
  })
