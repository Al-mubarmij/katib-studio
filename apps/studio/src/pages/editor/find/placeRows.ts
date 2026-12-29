/**
 * THE PLACES AS THE LIST SHOWS THEM (ADR 0258 point 13): in their groups, each with what the writer
 * calls it and what its words are, or are made into.
 *
 * WHICH PLACES CAN STILL CHANGE is read from the stages of the page's own Format: one that is `out`
 * is listed under that stage's name and never ticked. A page whose Format has no stages stands under
 * its own title. Nothing here knows a kind of project.
 */
import { isOnlyItsKind, isolateAuto, partTitle, type Section, type StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { dayOf, hourOf, inOrder, makesOf, type DayWords } from '@katib/core/posts'
import { BRIEF, canTick, rowOfPlace, type Place, type TextKind } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import type { Cut } from '@/shared/persistence/cutsStore'
import { relativeTime } from '@/shared/when'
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

export const stageIn = (page: StudioDocument) => {
  const { stages } = formatFor(page.formatId)
  return stages ? stageOf(page, stages) : null
}
export const titleOf = (page: StudioDocument | undefined) => page?.title.trim() || 'Untitled'
const said = (word: string) => word.charAt(0).toLocaleUpperCase('en') + word.slice(1)

export function groupsOf(places: readonly Place[], known: Known): Group[] {
  const { pages } = known
  const on = new Map<string, Place[]>()
  const sources: PlaceRow[] = []
  const cuts: PlaceRow[] = []
  const facts: PlaceRow[] = []
  for (const place of places) {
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
  return [
    { id: 'waiting', name: 'Waiting', typed: false, rows: waiting },
    { id: 'brief', name: known.brief, typed: false, rows: brief },
    ...here.filter((page) => !stageIn(page)).map((page) => ({ id: page.id, name: titleOf(page), typed: page.title.trim() !== '', rows: on.get(page.id)!.map((place) => ofPart(place, page, known)) })),
    ...[...out].map(([name, rows]) => ({ id: `out ${name}`, name, typed: false, rows })),
    { id: 'facts', name: 'Facts', typed: false, rows: facts },
    { id: 'materials', name: 'Materials', typed: false, rows: sources },
    { id: 'cuts', name: 'Cuts', typed: false, rows: cuts },
  ].filter(({ rows }) => rows.length > 0)
}

const PLAIN = { facts: [], where: '', made: false, row: null, by: null, can: false }

/** A place of a page that has a stage: the page, and where in it. */
function ofPage(place: Place, page: StudioDocument, known: Known): PlaceRow {
  const [day, hour, stage] = [dayOf(page), hourOf(page), stageIn(page)!]
  const { days } = known
  const when = day && [`${days.weekday(day)} ${days.short(day)}`, ...(stage.out && hour ? [days.hour(hour)] : [])].join(days.rtl ? '، ' : ', ')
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
