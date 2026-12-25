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
import type { Format, PublishRecipe } from '@katib/core'
import type { BriefProfile } from './briefProfiles'
import type { DeliverablesProfile } from './deliverableSpecs'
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
}

/** What the start holds of a type whose records arrive later. */
export interface LateType extends Pick<ProjectType, 'id' | 'label' | 'blurb' | 'hidden'> {
  /** Every Format its data holds, by id. */
  formatIds: readonly string[]
  /** Those `File > Add document` offers from scratch, for its greyed rows with nothing open. */
  startsBlank: readonly { id: string; label: string }[]
  fetch: () => Promise<{ TYPE_DATA: TypeData }>
}

export const LATE_TYPES: readonly LateType[] = [
  {
    id: 'project.campaign',
    label: 'Campaign',
    blurb: 'One message, and every asset cut from it, handed over as one deck.',
    formatIds: [
      'format.message',
      'format.google-search-ad',
      'format.microsoft-search-ad',
      'format.meta-ad',
      'format.naming',
      'format.lines',
      'format.landing-page',
      'format.web-page',
      'format.microcopy',
      'format.sales-page',
    ],
    startsBlank: [
      { id: 'format.message', label: 'Message' },
      { id: 'format.naming', label: 'Naming sheet' },
      { id: 'format.microcopy', label: 'Strings sheet' },
    ],
    fetch: () => import('./campaign'),
  },
  {
    id: 'project.podcast',
    label: 'Podcast',
    blurb: 'A show and its episodes, from the first idea to the recording.',
    hidden: true,
    formatIds: ['interview', 'conversation', 'solo', 'template', 'ideas', 'questions', 'guest'].map((id) => `format.podcast-${id}`),
    startsBlank: [
      { id: 'format.podcast-interview', label: 'Interview' },
      { id: 'format.podcast-conversation', label: 'Conversation' },
      { id: 'format.podcast-solo', label: 'Solo' },
    ],
    fetch: () => import('./podcast'),
  },
]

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
  const asked = new Set(ids)
  const missing = LATE_TYPES.filter(
    (late) =>
      (asked.has(late.id) || late.formatIds.some((id) => asked.has(id))) &&
      !arrived.some(({ type }) => type.id === late.id),
  )
  if (missing.length === 0) return undefined
  return Promise.all(missing.map((late) => late.fetch())).then((modules) => addTypeData(modules.map(({ TYPE_DATA }) => TYPE_DATA)))
}

/** The records of every type a writer may start, for a list of all of them (Help, an import). */
export const fetchOfferedTypeData = (): Promise<void> | undefined =>
  fetchTypeData(LATE_TYPES.flatMap(({ id, hidden }) => (hidden ? [] : id)))
