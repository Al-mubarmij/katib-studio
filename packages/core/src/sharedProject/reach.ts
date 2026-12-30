/**
 * THE WALL OF A SHARED PROJECT (ADR 0259 point 10): what a person invited to some pages is sent, what
 * they may change, and until when. The one place it is decided: the project server asks it for every
 * frame, every file, every version and every email, and nothing leaves by another way.
 *
 * It holds back. A collection with no rule here does not compile (`RULES`), a name that is no
 * collection is sent to nobody, and a field of the project's own record or of a page's that is not
 * named below is held back too. What each rule gives is the table in ADR 0259 point 10, line for line
 * (`apps/share/src/somePages.test.ts`).
 *
 * Whoever is on the whole project never comes through here: their `only` is `null`, and the server
 * sends them what it sent before.
 */
import { folderOf } from '../pageOrder'
import { addDays, isDay, todayIn } from '../posts'
import type { ProjectFact } from '../project'
import {
  DOCUMENT_COLLECTION,
  type DOCUMENT_FIELD_HOMES,
  isSharedCollection,
  type LineFact,
  mayWriteCollection,
  metadataFromRecord,
  PROJECT_COLLECTION,
  PROJECT_DOCUMENTS_COLLECTION,
  type PROJECT_FIELD_HOMES,
  PROJECT_LINES,
  PROJECT_MATERIALS_COLLECTION,
  type SharedCollection,
} from './collections'
import { projectDocumentIds, sharedProjectRecordId, type RecordsView } from './read'
import type { ServerFrame } from './frames'
import { MOST_CHOSEN, MOST_CHOSEN_BYTES } from './limits'
import type { RecordOp, RecordProperties, RecordsSnapshot } from './records'
import { documentRecordId } from './seed'
import { isProjectRole, may, ROLE_RANK, type GeneralAccess, type ProjectAbility, type ProjectRole } from './roles'

type Collections = RecordsSnapshot['collections']

/** What somebody is invited to, where it is not the whole project: pages and folders by their ids, and
 *  what the project keeps for all its pages, each only where it was ticked. */
export interface Chosen {
  readonly pages: readonly string[]
  readonly folders: readonly string[]
  readonly facts?: true
  readonly terms?: true
  readonly materials?: true
}
export const CHOSEN_KINDS = ['facts', 'terms', 'materials'] as const

/** A page's id and a folder's are `crypto.randomUUID()`'s wherever the studio makes one, and always were. */
const ID = /^[A-Za-z0-9_-]{1,64}$/

const isIds = (value: unknown): value is string[] => Array.isArray(value) && value.every((id) => typeof id === 'string' && ID.test(id))

/** A choice as somebody sent it, or `null` for anything that is not one. */
export function readChosen(value: unknown): Chosen | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const { pages, folders, ...rest } = value as Record<string, unknown>
  if (!isIds(pages) || !isIds(folders) || pages.length + folders.length > MOST_CHOSEN) return null
  if (Object.entries(rest).some(([key, ticked]) => !(CHOSEN_KINDS as readonly string[]).includes(key) || ticked !== true)) return null
  const chosen = { pages: [...new Set(pages)], folders: [...new Set(folders)], ...rest }
  return JSON.stringify(chosen).length <= MOST_CHOSEN_BYTES ? chosen : null
}

const NOTHING: Chosen = { pages: [], folders: [] }

/** A choice as the database holds it: `null` is the whole project, and one that cannot be read is
 *  nothing of it. */
export function chosenFrom(text: string | null | undefined): Chosen | null {
  if (text === null) return null
  try {
    return readChosen(JSON.parse(text ?? '')) ?? NOTHING
  } catch {
    return NOTHING
  }
}

/** What a person may do in a project now, and where. */
export interface Access {
  readonly role: ProjectRole
  /** `null`: the whole project. */
  readonly only: Chosen | null
  /** The moment it ends, in milliseconds; `null`: it does not. */
  readonly until: number | null
}

/** A member's place: their role, or their role with their limits. */
export type Place = ProjectRole | Access

/** A place as another part of the server says it, or `null` for anything else. */
export function readPlace(value: unknown): Access | null {
  if (isProjectRole(value)) return { role: value, only: null, until: null }
  if (typeof value !== 'object' || value === null || Object.keys(value).length !== 3) return null
  const { role, only, until } = value as Record<string, unknown>
  if (!isProjectRole(role) || only === undefined || until === undefined) return null
  const chosen = only === null ? null : readChosen(only)
  if ((only !== null && chosen === null) || (until !== null && !Number.isSafeInteger(until))) return null
  return { role, only: chosen, until: until as number | null }
}

/** How a project stands towards one person: its link, and their own place in it. */
export interface AccessRow {
  readonly generalAccess: GeneralAccess
  readonly memberRole: ProjectRole | null
  readonly only: Chosen | null
  readonly until: number | null
}

/**
 * What this person has now, or `null` for nothing. Two ways in, as ever: their own invitation and the
 * link. The link is open to everybody, so where it gives as much as the invitation or more it is what
 * they have, whole, and until it is closed; a stronger invitation stands as it was given, to its pages
 * and until its day. The owner is never limited.
 */
export function accessNow({ generalAccess, memberRole, only, until }: AccessRow, now: number): Access | null {
  const link: Access | null = generalAccess === 'off' ? null : { role: generalAccess, only: null, until: null }
  if (memberRole === 'owner') return { role: memberRole, only: null, until: null }
  if (memberRole === null || isPast(until, now)) return link
  return link && ROLE_RANK[link.role] >= ROLE_RANK[memberRole] ? link : { role: memberRole, only, until }
}

/**
 * May somebody with this access do this? Their role's abilities, less what reaches past their own
 * limits: whoever has some pages, or a last day, gives nobody anything, or they could give themselves
 * the rest.
 */
export function mayWith(access: Access | null, ability: ProjectAbility): boolean {
  if (access === null || !may(access.role, ability)) return false
  return (access.only === null && access.until === null) || !PAST_THEIR_LIMITS.has(ability)
}
const PAST_THEIR_LIMITS: ReadonlySet<ProjectAbility> = new Set(['share', 'change-role', 'remove-member', 'transfer-ownership', 'delete-project', 'delete-for-good'])

/** A moment that is not a number is past. */
export const isPast = (until: number | null, now: number): boolean => until !== null && !(now < until)

/**
 * The moment a day ends in a time zone, in milliseconds: the first of the next one there, whatever the
 * clocks do that night. `null` for what is not a day or not a zone.
 */
export function endOfDay(day: unknown, zone: unknown): number | null {
  if (!isDay(day) || typeof zone !== 'string') return null
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone })
  } catch {
    return null
  }
  const midnight = Date.parse(`${addDays(day, 1)}T00:00:00Z`)
  // No zone is a whole day from UTC. In between, the last moment that is still the day.
  let [still, over] = [midnight - 86_400_000, midnight + 86_400_000]
  while (over - still > 1) {
    const middle = Math.floor((still + over) / 2)
    if (todayIn(zone, new Date(middle)) > day) over = middle
    else still = middle
  }
  return over
}

// ---------------------------------------------------------------------------
// What they see
// ---------------------------------------------------------------------------

/** What somebody with a choice of pages has before them, as the project stands. */
export interface Sight {
  readonly pages: ReadonlySet<string>
  /** The folders they were invited to, which are the only ones whose names they read. */
  readonly folders: ReadonlySet<string>
  readonly facts: boolean
  readonly terms: boolean
  readonly materials: boolean
  /** The ids of what is there, or was, and is held back: anything that names one goes with it. */
  readonly held: ReadonlySet<string>
  /** The materials before them, and those that stood there. What names any other goes with it, whether that
   *  one is hidden, was hidden or never was: a link to a material carries its words. */
  readonly known: ReadonlySet<string>
}

/** What the sight is read from: the records; the id of every page there is, the deleted ones too; and
 *  every material, by its own id, with its page (`null`: the project's), those that were taken out too. */
export interface SightSource extends RecordsView {
  documentIds(): Iterable<string>
  materialsHeld(): Iterable<{ id: string; page: string | null; gone?: boolean }>
}

/** A page is seen that was chosen itself, or stands in a chosen folder now, as the pages' tree has it
 *  (`folderOf`), and is not deleted. */
export function sightOf(chosen: Chosen, source: SightSource): Sight {
  const project = sharedProjectRecordId(source)
  const documentIds = projectDocumentIds(source)
  const tree = { documentIds, metadata: metadataFromRecord((project !== null && source.record(PROJECT_COLLECTION, project)) || {}) as Record<string, unknown> | undefined }
  const [own, folders] = [new Set(chosen.pages), new Set(chosen.folders)]
  const pages = new Set(documentIds.filter((id) => own.has(id) || folders.has(folderOf(tree, id) ?? '')))
  const held = new Set([...documentIds, ...source.documentIds()].filter((id) => !pages.has(id)))
  const known = new Set<string>()
  const [stood, hidden, projects] = [new Set<string>(), new Set<string>(), new Set<string>()]
  for (const { id, page, gone } of source.materialsHeld()) {
    if (page === null ? chosen.materials === true : pages.has(page)) (gone ? stood : known).add(id)
    else for (const set of page === null ? [hidden, projects] : [hidden]) set.add(id)
  }
  // One material may stand on two pages, theirs and another. One that stood on theirs stays known, or Undo
  // could not put it back, unless the project's own list took it from there: it says what is said there now.
  // A page's id is never opened by a material that has it.
  for (const id of stood) if (!projects.has(id)) known.add(id)
  for (const id of hidden) if (!known.has(id)) held.add(id)
  return { pages, folders, facts: chosen.facts === true, terms: chosen.terms === true, materials: chosen.materials === true, held, known }
}

/** The same sight once these materials are before them too. One that is held back stays so. */
export function sightWith(sight: Sight, materials: readonly string[]): Sight {
  const more = materials.filter((id) => !sight.known.has(id) && !sight.held.has(id))
  return more.length === 0 ? sight : { ...sight, known: new Set([...sight.known, ...more]) }
}

/** The materials on their pages in these records, by their own ids: of a version, which says what stood there. */
export const materialsOnTheirs = (sight: Sight, collections: Collections): string[] =>
  Object.entries(collections.materials ?? {}).flatMap(([id, properties]) => (typeof properties.id === 'string' && seenRecord(sight, 'materials', id, properties) ? [properties.id] : []))

/** The material this change makes on a page of theirs, where they may make it, or `null`. */
export const materialMadeHere = (sight: Sight, op: RecordOp, stored: RecordProperties | undefined): string | null =>
  op.op === 'create' && op.collection === 'materials' && stored === undefined && typeof op.properties.id === 'string' && mayChangeHere(sight, op, stored) === 'yes' ? op.properties.id : null

/** Do two sights show the same things of the project? The materials too: what names one comes and goes
 *  with it. */
export function sameSight(a: Sight, b: Sight): boolean {
  const same = (one: ReadonlySet<string>, two: ReadonlySet<string>) => one.size === two.size && [...one].every((id) => two.has(id))
  return same(a.pages, b.pages) && same(a.folders, b.folders) && same(a.known, b.known) && a.facts === b.facts && a.terms === b.terms && a.materials === b.materials
}

/** Does this change have to do with who sees what: the folders, the list, the Trash, the materials? */
export const changesSight = ({ collection }: RecordOp): boolean => collection === PROJECT_COLLECTION || collection === PROJECT_DOCUMENTS_COLLECTION || collection === PROJECT_MATERIALS_COLLECTION || collection === 'materials'

/** Does a value name something held back, anywhere in it? */
function names(value: unknown, sight: Sight): boolean {
  if (typeof value === 'string') return sight.held.has(value)
  if (typeof value !== 'object' || value === null) return false
  if (Array.isArray(value)) return value.some((one) => names(one, sight))
  return Object.entries(value).some(([key, one]) => sight.held.has(key) || (key === 'materialId' && typeof one === 'string' && !sight.known.has(one)) || names(one, sight))
}

/** The properties that pass. */
function only(properties: RecordProperties, passes: (key: string, value: unknown) => boolean): RecordProperties {
  return Object.fromEntries(Object.entries(properties).filter(([key, value]) => passes(key, value)))
}

/**
 * The fields of a page's own record. `own`: the page's, unless it names something held back. `source`:
 * the words and the name of the page it was made from, seen only where that page is. `held`: never.
 */
type FieldRule = 'own' | 'source' | 'held'
type InRecord<Homes> = { [K in keyof Homes]: Homes[K] extends 'record' ? K : never }[keyof Homes]
const PAGE_FIELDS: Readonly<Record<string, FieldRule>> = {
  formatId: 'own',
  status: 'own',
  finalFor: 'own',
  notes: 'own',
  projectId: 'own',
  sectionLinks: 'source',
  ancestry: 'source',
  importRecord: 'own',
  beatSheet: 'own',
  scaffoldSheets: 'own',
  sequenceStep: 'own',
  episodeStage: 'own',
  season: 'own',
  episodeNumber: 'own',
  episodeType: 'own',
  day: 'own',
  hour: 'own',
  makes: 'own',
  pinned: 'own',
  creator: 'own',
  goesTo: 'own',
  leadsTo: 'own',
  place: 'own',
  toldFrom: 'own',
  picture: 'own',
  publishedAt: 'own',
  // A part's id on the page of ideas, with nothing beside it that says whose.
  fromIdea: 'held',
  guestIds: 'own',
  // The finished file's length and, on its parts, their times in it: whoever has the episode has its chapters.
  cutSeconds: 'own',
  spark: 'own',
  obviousTakes: 'own',
  packaging: 'own',
  deliverables: 'own',
  target: 'own',
  brief: 'own',
  translatorNotes: 'own',
  createdAt: 'own',
  updatedAt: 'own',
} satisfies Readonly<Record<InRecord<typeof DOCUMENT_FIELD_HOMES>, FieldRule>>

const sourceOf = (properties: RecordProperties): unknown => (properties.ancestry as { sourceDocumentId?: unknown } | null | undefined)?.sourceDocumentId

function pageFields(sight: Sight, properties: RecordProperties): RecordProperties {
  const source = sourceOf(properties)
  return only(properties, (key, value) => {
    const rule = Object.hasOwn(PAGE_FIELDS, key) ? PAGE_FIELDS[key] : 'held'
    if (rule === 'held') return false
    // The page it was made from, by name, and the words it had there.
    if (rule === 'source') return typeof source === 'string' && sight.pages.has(source)
    return !names(value, sight)
  })
}

/**
 * What of the project's own record is seen: its name, what its pages are read by, and the lines of the
 * pages and folders before them. Its Brief, its calendar's notes, what went out and to whom, and everything
 * else are not. Three lists, and a new name in any of them does not compile until it is decided here: the
 * record's fields, what stands in its `metadata`, and what is said there a line at a time.
 */
const PROJECT_FIELDS: Readonly<Record<string, boolean>> = {
  title: true,
  createdAt: true,
  updatedAt: false,
  // By the two lists under it.
  metadata: false,
} satisfies Readonly<Record<InRecord<typeof PROJECT_FIELD_HOMES>, boolean>>

type FactRule = (sight: Sight) => boolean
const shown: FactRule = () => true
const hidden: FactRule = () => false
const PROJECT_FACTS: Readonly<Record<string, FactRule>> = {
  projectTypeId: shown,
  nameChosen: shown,
  language: shown,
  numerals: shown,
  calendar: shown,
  timeZone: shown,
  weekStarts: shown,
  lexicon: ({ terms }) => terms,
  // Which page goes out and which are set aside, each with its reason: it names the others.
  liveDocument: hidden,
  brief: hidden,
  briefReadBack: hidden,
  constraints: hidden,
  reviewList: hidden,
  // Another project, by its name.
  cameFrom: hidden,
} satisfies Readonly<Record<Exclude<ProjectFact, LineFact>, FactRule>>

type LineRule = (sight: Sight, line: string, value: unknown) => boolean
const LINE_RULES: Readonly<Record<LineFact, LineRule>> = {
  folders: ({ folders }, folder) => folders.has(folder),
  folderOrder: ({ folders }, folder) => folders.has(folder),
  inFolder: ({ pages, folders }, page, folder) => pages.has(page) && typeof folder === 'string' && folders.has(folder),
  otherLanguage: ({ pages }, page, tie) => pages.has(page) && pages.has(String((tie as { page?: unknown } | null)?.page)),
  dayNotes: hidden,
  mergeFields: hidden,
  senders: hidden,
  owed: hidden,
  // What went out and what came back is between the project and whoever was handed it.
  outKeys: hidden,
  adNames: hidden,
  refused: hidden,
  adFigures: hidden,
}

/** Every name a project keeps something by, each decided above. */
export const DECIDED_FACTS: readonly string[] = [...Object.keys(PROJECT_FACTS), ...Object.keys(LINE_RULES)]

function projectFields(sight: Sight, properties: RecordProperties): RecordProperties {
  const out: Record<string, unknown> = only(properties, (key, value) => {
    if (Object.hasOwn(PROJECT_FIELDS, key)) return PROJECT_FIELDS[key]!
    const line = PROJECT_LINES.find(([, prefix]) => key.startsWith(prefix))
    return line !== undefined && LINE_RULES[line[0]](sight, key.slice(line[1].length), value)
  })
  const metadata = properties.metadata
  if (typeof metadata === 'object' && metadata !== null) out.metadata = only(metadata as RecordProperties, (key) => Object.hasOwn(PROJECT_FACTS, key) && PROJECT_FACTS[key]!(sight))
  return out
}

/** A settled fact, as it is said now. One still open, or overruled, is talk about the work; so is who
 *  settled it, why, what it said before and what was asked about it. */
const FACT_FIELDS: ReadonlySet<string> = new Set(['id', 'createdAt', 'name', 'condition', 'state', 'on'])
function settledFact(properties: RecordProperties): RecordProperties | null {
  if (properties.state !== 'settled') return null
  const now = new Map<string, string>()
  const wordings = Object.entries(properties).filter(([key, value]) => key.startsWith('wording:') && typeof value === 'object' && value !== null) as [string, { language?: string; at?: string }][]
  for (const [key, { language = '', at = '' }] of wordings) {
    const last = now.get(language)
    const lastAt = last === undefined ? '' : ((properties[last] as { at?: string }).at ?? '')
    // The last said, and of two said at one moment the later by its id, as `wordingsOf` has it.
    if (last === undefined || at > lastAt || (at === lastAt && key > last)) now.set(language, key)
  }
  const said = new Set(now.values())
  return only(properties, (key) => FACT_FIELDS.has(key) || said.has(key))
}

/**
 * Does a page's record say one page, by its id and by its `documentId`? The studio finds a part's fields
 * by the id and a list's by the other, so a record that says two stands on both. Every studio has made
 * the id from the page's (`documentRecordId`) since the first shared project.
 */
export const saysOnePage = (id: string, { documentId }: RecordProperties): boolean => typeof documentId === 'string' && id.startsWith(documentRecordId(documentId, ''))

const onTheirPage = (sight: Sight, id: string, properties: RecordProperties): boolean => saysOnePage(id, properties) && sight.pages.has(properties.documentId as string)

/** A page's own things: seen with the page, each unless it names something held back, since most of
 *  them carry words of what they name. */
const ofPage = (sight: Sight, id: string, properties: RecordProperties): RecordProperties | null => (onTheirPage(sight, id, properties) && !names(properties, sight) ? properties : null)

/** The pages a question holds up that they do not see. */
const holdsUnseen = (sight: Sight, holds: unknown): unknown[] => (Array.isArray(holds) ? holds.filter((page) => typeof page !== 'string' || !sight.pages.has(page)) : [])

/** The pages a question holds up are said beside it and carry none of their words: those they do not see are
 *  left out, and the question reaches whom it is for. Everything else that names a hidden page goes whole. */
function withSeenHolds(sight: Sight, properties: RecordProperties): RecordProperties {
  const unseen = holdsUnseen(sight, properties.holds)
  if (unseen.length === 0) return properties
  const { holds, ...rest } = properties
  const seen = (holds as unknown[]).filter((page) => !unseen.includes(page))
  return seen.length > 0 ? { ...rest, holds: seen } : rest
}

/** What is said on a page. What is said on a fact is the project's, whatever page it names beside it. */
const ofComments = (sight: Sight, id: string, properties: RecordProperties): RecordProperties | null => ((properties.factId ?? null) === null ? ofPage(sight, id, withSeenHolds(sight, properties)) : null)

/** Their change of what a question holds up, with the pages it holds up that they are not shown: those stay. */
export function keepingHolds(sight: Sight, op: RecordOp, stored: RecordProperties | undefined): RecordOp {
  if (op.op !== 'set' || op.collection !== 'comments' || !Object.hasOwn(op.properties, 'holds')) return op
  const unseen = holdsUnseen(sight, stored?.holds)
  const { holds } = op.properties
  return unseen.length === 0 ? op : { ...op, properties: { ...op.properties, holds: [...(Array.isArray(holds) ? (holds as unknown[]) : []), ...unseen] } }
}

/** Those of a part, field by field: one that names something held back goes, and the rest stay. */
const ofPart = (sight: Sight, id: string, properties: RecordProperties): RecordProperties | null => (onTheirPage(sight, id, properties) ? only(properties, (_key, value) => !names(value, sight)) : null)

/** A kept version is its page whole, as it was: the same rules, one level down. */
function ofVersion(sight: Sight, id: string, properties: RecordProperties): RecordProperties | null {
  if (!onTheirPage(sight, id, properties)) return null
  const { snapshot, ...rest } = properties
  if (typeof snapshot !== 'object' || snapshot === null || names(rest, sight)) return null
  return { ...rest, snapshot: pageAsItWas(sight, snapshot as RecordProperties) }
}

function pageAsItWas(sight: Sight, page: RecordProperties): RecordProperties {
  const source = sourceOf(page)
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(page)) {
    const rule = Object.hasOwn(PAGE_FIELDS, key) ? PAGE_FIELDS[key] : 'own'
    if (rule === 'held' || (rule === 'source' && !(typeof source === 'string' && sight.pages.has(source)))) continue
    if (key === 'sections' && Array.isArray(value)) out[key] = value.map((part: RecordProperties) => only(part, (_field, held) => !names(held, sight)))
    else if (Array.isArray(value)) out[key] = value.filter((one) => !names(one, sight))
    else if (!names(value, sight)) out[key] = value
  }
  return out
}

type Rule = (sight: Sight, id: string, properties: RecordProperties) => RecordProperties | null
const never: Rule = () => null

/** One rule to a collection. A new collection has none, and does not compile until it is given one. */
const RULES = {
  // A record of nothing that is seen has not even its id told.
  project: (sight, _id, properties) => {
    const seen = projectFields(sight, properties)
    return Object.keys(seen).length > 0 ? seen : null
  },
  // An entry of the list names its page, or has its id (`projectDocumentIds`).
  projectDocuments: (sight, id, properties) => (sight.pages.has(typeof properties.documentId === 'string' ? properties.documentId : id) ? properties : null),
  sharedMaterials: (sight, _id, properties) => (sight.materials ? properties : null),
  deletedMaterials: never,
  facts: (sight, _id, properties) => (sight.facts ? settledFact(properties) : null),
  // Who was handed what, and every page as it went.
  handOvers: never,
  wentOut: never,
  document: (sight, id, properties) => (sight.pages.has(id) ? pageFields(sight, properties) : null),
  sections: ofPart,
  promises: ofPage,
  motifs: ofPage,
  usual: ofPage,
  keptPromises: ofPage,
  heldBeats: ofPage,
  comments: ofComments,
  breathMarks: ofPage,
  passageLinks: ofPage,
  markedPassages: ofPage,
  materials: ofPage,
  links: ofPage,
  dismissedFindings: ofPage,
  worries: ofPage,
  constraints: ofPage,
  piles: ofPage,
  counted: ofPage,
  translations: ofPage,
  takes: ofPage,
  cuts: ofPage,
  savedLines: ofPage,
  versions: ofVersion,
} satisfies Readonly<Record<SharedCollection, Rule>>

/** What this person is sent of one record, or `null` for nothing of it. */
export function seenRecord(sight: Sight, collection: string, id: string, properties: RecordProperties | undefined): RecordProperties | null {
  if (properties === undefined || !isSharedCollection(collection)) return null
  return (RULES as Readonly<Record<string, Rule>>)[collection]?.(sight, id, properties) ?? null
}

/** What this person is sent of a project's records, a version's records among them. */
export function seenRecords(sight: Sight, collections: Collections): Collections {
  const out: Record<string, Record<string, RecordProperties>> = {}
  for (const [collection, records] of Object.entries(collections)) {
    for (const [id, properties] of Object.entries(records)) {
      const seen = seenRecord(sight, collection, id, properties)
      if (seen) (out[collection] ??= {})[id] = seen
    }
  }
  return out
}

const sameValue = (a: unknown, b: unknown): boolean => a === b || JSON.stringify(a) === JSON.stringify(b)

/**
 * One record's change, as this person is told of it: from what they saw of it before (`earlier`: what
 * was before them then) to what they see of it now. A fact that is settled arrives, one opened again
 * goes, and what they never saw is not said.
 */
export function seenChange(sight: Sight, earlier: Sight, collection: string, id: string, before: RecordProperties | undefined, after: RecordProperties | undefined): RecordOp | null {
  const was = seenRecord(earlier, collection, id, before)
  const now = seenRecord(sight, collection, id, after)
  if (!now) return was && { op: 'delete', collection, id }
  if (!was) return { op: 'create', collection, id, properties: now }
  const properties: Record<string, unknown> = {}
  for (const key of new Set([...Object.keys(was), ...Object.keys(now)])) if (!sameValue(was[key], now[key])) properties[key] = now[key] ?? null
  return Object.keys(properties).length === 0 ? null : { op: 'set', collection, id, properties }
}

/** One record as it was and as it is: `undefined` where it is not there. */
export interface Changed {
  readonly collection: string
  readonly id: string
  readonly before: RecordProperties | undefined
  readonly after: RecordProperties | undefined
}

/** Whom a frame goes to, and what stands behind it. */
export interface Towards {
  readonly sight: Sight
  readonly userId: string
  readonly clientId: string | null
  /** The records a `records` frame changed. */
  readonly changed?: readonly Changed[]
  /** What was before them until that change; as now, where it is not given. */
  readonly earlier?: Sight
  /** The number a frame to this person has in place of the project's, which counts every change. */
  readonly seq: number
}

type FrameRule<K extends ServerFrame['t']> = (frame: Extract<ServerFrame, { t: K }>, towards: Towards) => ServerFrame | null

/** One rule to a kind of frame, as one to a collection: a new kind does not compile without. */
const FRAMES: { readonly [K in ServerFrame['t']]: FrameRule<K> } = {
  project: ({ t, role, ref, limits, seq: _all, collections: records, documents: every, colors: everyones, ...more }, { sight, userId, seq }) => {
    // A new field of it is decided above: until then this does not compile.
    void (more satisfies Readonly<Record<string, never>>)
    const collections = seenRecords(sight, records)
    const documents = every.filter(({ documentId }) => sight.pages.has(documentId))
    // Whose colours: those named in what is sent, and their own.
    const said = JSON.stringify([collections, documents])
    const colors = Object.fromEntries(Object.entries(everyones).filter(([id]) => id === userId || said.includes(JSON.stringify(id).slice(1, -1))))
    return { t, role, ref, seq, collections, documents, colors, ...(limits && { limits }) }
  },
  steps: (frame, { sight }) => (sight.pages.has(frame.documentId) ? frame : null),
  document: (frame, { sight }) => (sight.pages.has(frame.documentId) ? frame : null),
  records: (frame, { sight, earlier = sight, clientId, changed = [], seq }) => {
    const ops = changed.map(({ collection, id, before, after }) => seenChange(sight, earlier, collection, id, before, after)).filter((op) => op !== null)
    // Their own change is answered whatever it changed: their studio waits for it.
    return ops.length > 0 || frame.origin === clientId ? { ...frame, seq, ops } : null
  },
  // Who is on their pages, and themselves. Who is anywhere else is not said, nor that they are here.
  presence: (frame, { sight, userId }) => ({ ...frame, people: frame.people.filter((person) => person.userId === userId || (person.documentId !== null && sight.pages.has(person.documentId))) }),
  role: (frame) => frame,
  requests: () => null,
  returned: (frame, { sight }) => (sight.pages.has(frame.documentId) ? frame : null),
  // An answer to what they sent themselves, worded alike for what is hidden and what is not there.
  refused: (frame) => frame,
  // Whole frames are cut into pieces after this.
  piece: () => null,
}

/** What of a frame goes to somebody with some pages; `null` for none of it. */
export function seenFrame(frame: ServerFrame, towards: Towards): ServerFrame | null {
  const rule = (FRAMES as unknown as Readonly<Record<string, FrameRule<ServerFrame['t']> | undefined>>)[frame.t]
  return rule ? rule(frame as never, towards) : null
}

// ---------------------------------------------------------------------------
// What they may change
// ---------------------------------------------------------------------------

/** The collections of a page's own things. */
const PAGE_RULES: ReadonlySet<Rule> = new Set<Rule>([ofPage, ofComments, ofPart, ofVersion])
const isOfPages = (collection: string): boolean => PAGE_RULES.has((RULES as Readonly<Record<string, Rule>>)[collection] ?? never)

/** Would this change make a page's record that says two pages? No studio makes one, and it is taken from
 *  nobody: a part's fields would stand on a page the writer of them never had, and take the place of its own. */
export const saysTwoPages = (op: RecordOp): boolean =>
  op.op !== 'delete' && isOfPages(op.collection) && typeof op.properties.documentId === 'string' && !saysOnePage(op.id, op.properties)

/** What page this one was made from: it opens the words of that page (`pageFields`), so it is never theirs
 *  to say. No studio says it after the page is made, and they make none. */
const saysSource = (collection: string, key: string): boolean => collection === DOCUMENT_COLLECTION && key === 'ancestry'

/**
 * May somebody with some pages make this change, where their role may? The record is judged as it would
 * stand after: every field they set must be one they would be shown, and no other may come into sight or
 * go out of it. `nothing`: the record is not there for them, whether or not it is there, so a change of
 * it changes nothing and says nothing.
 */
export function mayChangeHere(sight: Sight, op: RecordOp, whole: RecordProperties | undefined): 'yes' | 'no' | 'nothing' {
  const { collection, id } = op
  // The pages a question holds up that they do not see are kept for them (`keepingHolds`).
  const stored = whole && collection === 'comments' ? withSeenHolds(sight, whole) : whole
  if (!isSharedCollection(collection) || !mayWriteCollection('editor', collection)) return 'no'
  if (collection !== DOCUMENT_COLLECTION && !isOfPages(collection)) return 'no'
  const seen = seenRecord(sight, collection, id, stored)
  if (op.op === 'delete') return collection === DOCUMENT_COLLECTION ? 'no' : seen ? 'yes' : 'nothing'
  if (!seen && (op.op === 'set' || stored !== undefined)) return op.op === 'create' ? 'no' : 'nothing'
  const after = { ...stored, ...op.properties }
  const then = seenRecord(sight, collection, id, after)
  if (!then) return 'no'
  for (const [key, value] of Object.entries(after)) {
    if (!Object.hasOwn(op.properties, key)) {
      if (!sameValue(then[key], seen?.[key])) return 'no'
      continue
    }
    if (!sameValue(then[key], value) || saysSource(collection, key)) return 'no'
    // Nor over a field that is there and was not shown, nor another id: a material's is what names it.
    if (stored && (!sameValue(seen?.[key], stored[key]) || (key === 'id' && value !== stored.id))) return 'no'
  }
  return 'yes'
}

/**
 * Of the changes that put a version of a page back, those somebody with some pages makes (`history.ts`,
 * worked out from what they see of the page and of the version). What they are not shown stands as it
 * is now, and what they are shown now and the version holds back from them stands too.
 */
export function putBackHere(sight: Sight, ops: readonly RecordOp[], now: RecordsView, version: RecordsView): RecordOp[] {
  const hides = (view: RecordsView, collection: string, id: string, key: string): boolean => {
    const record = view.record(collection, id)
    return record !== undefined && !sameValue(record[key], seenRecord(sight, collection, id, record)?.[key])
  }
  /** Is there one by this name that they are not shown? They would make it twice. */
  const isHidden = ({ collection, properties }: Extract<RecordOp, { op: 'create' }>): boolean =>
    typeof properties.id === 'string' && now.recordIds(collection).some((id) => {
      const record = now.record(collection, id)
      return record?.id === properties.id && record?.documentId === properties.documentId && seenRecord(sight, collection, id, record) === null
    })
  return ops.flatMap((op): RecordOp[] => {
    if (op.op === 'create' && isHidden(op)) return []
    const change = op.op !== 'set' ? op : { ...op, properties: only(op.properties, (key) => !saysSource(op.collection, key) && !hides(now, op.collection, op.id, key) && !hides(version, op.collection, op.id, key)) }
    if (change.op === 'set' && Object.keys(change.properties).length === 0) return []
    return mayChangeHere(sight, change, now.record(change.collection, change.id)) === 'yes' ? [change] : []
  })
}

/** The keys of the files these records name: a material's, a picture's, an answer's. */
export function fileKeysIn(collections: Collections): Set<string> {
  const keys = new Set<string>()
  const look = (value: unknown): void => {
    if (typeof value !== 'object' || value === null) return
    for (const [name, one] of Object.entries(value)) {
      if (name === 'key' && typeof one === 'string') keys.add(one)
      else look(one)
    }
  }
  look(collections)
  return keys
}
