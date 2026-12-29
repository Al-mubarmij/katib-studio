/**
 * PROJECT TYPES WHOSE RECORDS ARRIVE WITH A PROJECT OF THEIR KIND (ADR 0238).
 *
 * A registry is read at once, on every screen, and a type's whole record is thousands of
 * words of Formats, brief and hand-off that a writer of another kind never needs. So the
 * start holds only what is read before such a project is open: the type's name and line, for
 * the Library, the New project window and a shared project's row; and the Formats it owns, so
 * a document read from the store says which type it needs. The rest is a module of its own.
 *
 * `fetchTypeData` brings it. It answers undefined when nothing is missing, so a caller that
 * has everything goes on in the same turn. The session's provider awaits it before it puts a
 * document on the page, and every registry's finder reads `arrivedTypes()` beside its own
 * table, so nothing past that point can meet a type half there.
 */
import { DEFAULT_PROJECT_TITLE, HOME_TYPE_ID, type Format, type PublishRecipe } from '@katib/core'
import type { BriefProfile } from './briefProfiles'
import type { DeliverablesProfile } from './deliverableSpecs'
import type { HelpPage } from './helpPage'
import type { PreviewFrame } from './previewFrames'
import type { ProjectType } from './projectTypes'
import type { PublishRecipeVocabOverlay } from './publishRecipeVocab'

/** Everything one late type adds to the registries. */
export interface TypeData {
  type: ProjectType
  /** The Formats of its own, in the order they are listed. */
  formats: readonly Format[]
  brief?: BriefProfile
  deliverables?: DeliverablesProfile
  recipe?: PublishRecipe
  /** The recipe's words in another delivery language, by its code. */
  recipeIn?: Readonly<Record<string, PublishRecipeVocabOverlay>>
  /** The frames its Formats are previewed in (`previewFrames.ts`). */
  frames?: readonly PreviewFrame[]
  /** Its own pages of Help, after the studio's. */
  help?: readonly HelpPage[]
}

/** What the start holds of a type whose records arrive later. */
export interface LateType extends Pick<ProjectType, 'id' | 'label' | 'blurb' | 'hidden' | 'fromMaterial'> {
  /** Which Formats its data holds, by how their ids begin: the start carries no list of them (ADR 0129). */
  owns: RegExp
  /** Those `File > Add document` offers from scratch, for its greyed rows with nothing open. */
  startsBlank: readonly { id: string; label: string }[]
  /** What a note of the Notebook's can be there: a part of the page that has them all (`notes/noteToPart.ts`). */
  fromNote?: { label: string; formatId: string }
  fetch: () => Promise<{ TYPE_DATA: TypeData }>
}

export const LATE_TYPES: readonly LateType[] = [
  {
    id: 'project.campaign',
    label: 'Campaign',
    blurb: 'One message, and every asset cut from it, handed over as one deck.',
    owns: /^format\.(message|google|microsoft|meta|naming|lines|landing|web|microcopy|sales|profile|replies|creator|phone-message|instagram|x|tiktok|snapchat)\b/,
    startsBlank: [
      { id: 'format.message', label: 'Message' },
      { id: 'format.naming', label: 'Naming sheet' },
      { id: 'format.microcopy', label: 'Strings sheet' },
      { id: 'format.profile', label: 'Profile' },
      { id: 'format.replies', label: 'Replies' },
      { id: 'format.creator', label: 'Creator page' },
      { id: 'format.phone-message', label: 'Phone message' },
    ],
    fetch: () => import('./campaign'),
  },
  {
    id: 'project.podcast',
    label: 'Podcast',
    blurb: 'A show and its episodes, from the first idea to the recording.',
    owns: /^format\.podcast/,
    startsBlank: [
      { id: 'format.podcast-interview', label: 'Interview' },
      { id: 'format.podcast-conversation', label: 'Conversation' },
      { id: 'format.podcast-solo', label: 'Solo' },
    ],
    fetch: () => import('./podcast'),
  },
  {
    id: 'project.stand-up',
    label: 'Stand-up',
    blurb: 'Your jokes, with every way you have told them, and your sets in order.',
    owns: /^format\.(jokes|set|gig)\b/,
    fromNote: { label: 'Joke', formatId: 'format.jokes' },
    startsBlank: [],
    fetch: () => import('./standUp'),
  },
  {
    id: 'project.count',
    label: 'Count it yourself',
    blurb: 'One question, asked of every example in a list.',
    fromMaterial: true,
    owns: /^format\.count\b/,
    startsBlank: [{ id: 'format.count', label: 'Count' }],
    fetch: () => import('./count'),
  },
  {
    // The place above the projects (ADR 0262). It is nobody's to start: everybody has it.
    id: HOME_TYPE_ID,
    label: DEFAULT_PROJECT_TITLE,
    blurb: 'Everything you write with nothing chosen.',
    hidden: true,
    owns: /^format\.note\b/,
    startsBlank: [],
    fetch: () => import('./notebook'),
  },
]

/** What a note can be a part of a project as, by its type. */
export type NotePart = { typeId: string; label: string; formatId: string }
export const NOTE_PARTS: readonly NotePart[] = LATE_TYPES.flatMap(({ id, fromNote }) => (fromNote ? [{ typeId: id, ...fromNote }] : []))

let arrived: readonly TypeData[] = []

/** The late types whose records are here, in the order `LATE_TYPES` lists them. */
export const arrivedTypes = (): readonly TypeData[] => arrived

export function addTypeData(added: readonly TypeData[]): void {
  arrived = LATE_TYPES.flatMap(({ id }) => [...added, ...arrived].find(({ type }) => type.id === id) ?? [])
}

/**
 * Bring the records these ids need, project types' and Formats' alike. Undefined when they
 * are all here; rejects when a module could not be fetched, and then nothing has changed.
 */
export function fetchTypeData(ids: Iterable<string | null | undefined>): Promise<void> | undefined {
  const asked = [...new Set(ids)]
  const missing = LATE_TYPES.filter((late) => asked.some((id) => id && (id === late.id || late.owns.test(id))) && !arrived.some(({ type }) => type.id === late.id))
  if (missing.length === 0) return undefined
  return Promise.all(missing.map((late) => late.fetch())).then((modules) => addTypeData(modules.map(({ TYPE_DATA }) => TYPE_DATA)))
}

/** Every late type's records, for a list of all of them (Help, an import). */
export const fetchOfferedTypeData = (): Promise<void> | undefined => fetchTypeData(LATE_TYPES.map(({ id }) => id))
