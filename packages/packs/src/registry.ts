/**
 * The pack registries — formats and project types are DATA, resolved by id (ADR 0002).
 * First-party only for now: no plugin SDK, no marketplace (salvage §5 — first-party packs
 * are the correct end state for now). A type whose records arrive with a project of its kind
 * is read here beside the ones the start holds (`lateTypes.ts`).
 */
import { sourceRoleLabelFor, type Format } from '@katib/core'
import {
  ARTICLE_FORMAT,
  LONG_VIDEO_FORMAT,
  NEWSLETTER_FORMAT,
  SHORT_VIDEO_FORMAT,
  THREAD_FORMAT,
} from './formats'
import { LATE_TYPES, arrivedTypes } from './lateTypes'
import {
  BLANK_PROJECT_TYPE,
  LONG_VIDEO_PROJECT_TYPE,
  landingSeed,
  type ProjectType,
} from './projectTypes'
import { TUTORIAL_PROJECT_TYPE } from './tutorialProject'

const FORMATS: Record<string, Format> = {
  [LONG_VIDEO_FORMAT.id]: LONG_VIDEO_FORMAT,
  [SHORT_VIDEO_FORMAT.id]: SHORT_VIDEO_FORMAT,
  [NEWSLETTER_FORMAT.id]: NEWSLETTER_FORMAT,
  // N9's two repurpose targets (ADR 0038). Registered like any other Format, so they are
  // offered by File ▸ New, resolvable by `formatFor`, and reachable as a repurpose target
  // only because the Video script's own `repurposeTargets` names them.
  [THREAD_FORMAT.id]: THREAD_FORMAT,
  [ARTICLE_FORMAT.id]: ARTICLE_FORMAT,
}

/** Every registered format whose record is here, in registration order. */
export function listFormats(): Format[] {
  return [...Object.values(FORMATS), ...arrivedTypes().flatMap(({ formats }) => formats)]
}

/** Those of the types a writer may start: what a list of all of them shows (ADR 0007), once
 *  `fetchOfferedTypeData` has brought them. A page its type has one of, made with the project (a
 *  podcast's Ideas), is none a writer starts or brings writing in as. */
export function listOfferedFormats(): Format[] {
  return [...Object.values(FORMATS), ...arrivedTypes().flatMap(({ type, formats }) => (type.hidden ? [] : formats.filter(({ id }) => !type.singleDocumentFormatIds?.includes(id))))]
}

/**
 * The Formats that can be started from scratch, for `File > Add document`'s greyed rows with
 * no project open. A late type's are named by the start's own record of it.
 */
export function listStandaloneFormats(): { id: string; label: string; standaloneCreation: true }[] {
  return [
    ...Object.values(FORMATS).filter(({ standaloneCreation }) => standaloneCreation),
    ...LATE_TYPES.flatMap(({ hidden, startsBlank }) => (hidden ? [] : startsBlank)),
  ].map(({ id, label }) => ({ id, label, standaloneCreation: true }))
}

/** Strict lookup for callers that must distinguish an unknown id from the fallback policy. */
export function findFormat(id: string): Format | undefined {
  if (FORMATS[id]) return FORMATS[id]
  for (const { formats } of arrivedTypes()) {
    const found = formats.find((format) => format.id === id)
    if (found) return found
  }
  return undefined
}

/**
 * Resolve a format by id. Falls back to the Video script format so an unknown id
 * never crashes the shell (the fallback-pack rule; salvage §6).
 */
export function formatFor(id: string): Format {
  return findFormat(id) ?? LONG_VIDEO_FORMAT
}

/* ---- project types (ADR 0023) ------------------------------------------------
 *
 * The level ABOVE a Format: the production kind of a whole project. Registered the
 * same way formats are, so File ▸ New project is one row per type with no code change
 * when another is added.
 */
const PROJECT_TYPES: Record<string, ProjectType> = {
  [LONG_VIDEO_PROJECT_TYPE.id]: LONG_VIDEO_PROJECT_TYPE,
  // The productions whose records arrive with a project of their kind, the Campaign first
  // (roadmap row 0, ADR 0158). Until then each is its name and its line, and no more
  // (`lateTypes.ts`); `resolve` below puts the whole record in its place.
  ...Object.fromEntries(
    LATE_TYPES.map(({ id, label, blurb, hidden, fromMaterial }) => [
      id,
      { id, label, blurb, hidden, fromMaterial, documents: [], rootNodes: [], deliverableSetIds: [] } satisfies ProjectType,
    ]),
  ),
  // Registered and resolvable like any other, but `hidden`: it is the FALLBACK every
  // untyped project and every unknown pack id resolves to (`projectTypeFor` below), not
  // a production a writer picks. Removing it would orphan those projects; offering it
  // would put "no production kind" in a menu of production kinds.
  [BLANK_PROJECT_TYPE.id]: BLANK_PROJECT_TYPE,
  // Registered like any other, and resolvable like any other, so a tutorial project
  // already on disk keeps its tree and its Packaging. `hidden` is what keeps it out of
  // the New project rows; it is offered from Help instead (N6).
  [TUTORIAL_PROJECT_TYPE.id]: TUTORIAL_PROJECT_TYPE,
}

/** A type's whole record where it has arrived, else what the start holds of it. */
const resolve = (id: string): ProjectType | undefined =>
  arrivedTypes().find(({ type }) => type.id === id)?.type ?? PROJECT_TYPES[id]

/**
 * The types the New project window offers — every registered type that is not hidden.
 *
 * Separate from `listProjectTypes` on purpose: one answers "what may be OFFERED" and
 * the other "what EXISTS". Collapsing them would either put the tutorial and the blank
 * fallback in the New project window, or make a tutorial project on disk unresolvable, and
 * both are wrong.
 *
 * It is deliberately the ONE filter: every surface that lists creatable types reads this,
 * so a type can never be offered on one screen and withheld on another.
 */
export function listOfferedProjectTypes(): ProjectType[] {
  return listProjectTypes().filter((type) => type.hidden !== true)
}

/** Every registered project type, in registration order — hidden ones included. */
export function listProjectTypes(): ProjectType[] {
  return Object.keys(PROJECT_TYPES).flatMap((id) => resolve(id) ?? [])
}

/**
 * The source role a menu names when NOTHING is open (ADR 0167).
 *
 * `File ▸ Add document ▸ Add document from …` names the open document's own source role,
 * and in the library there is no open document — but the submenu is still drawn, greyed,
 * with one row saying "Open a document first" (greyed, never hidden, ADR 0013). It needs
 * a name, and the honest one is the source document of the production `File ▸ New
 * project` offers first, which is what a fresh tab is one click from making.
 *
 * DATA, not a literal: reorder the offered types, or change what the first one starts
 * with, and this word follows. Today it resolves to "Script", which is exactly what the
 * library's File menu has always shown.
 */
export function defaultSourceRoleLabel(): string {
  for (const type of listOfferedProjectTypes()) {
    const seed = landingSeed(type)
    if (!seed) continue
    const label = sourceRoleLabelFor(formatFor(seed.formatId))
    if (label) return label
  }
  // Unreachable with first-party packs (the video type is offered and seeds a Script);
  // `formatFor` never returns undefined, so this names the fallback pack rather than
  // leaving the submenu with an empty word.
  return sourceRoleLabelFor(formatFor('')) ?? LONG_VIDEO_FORMAT.label
}

/**
 * Every Format a project of this type can hold, by the pack's own declarations (ADR 0002):
 * the documents it starts with, the ones it offers from scratch, and everything those
 * derive into, followed until nothing new is reached.
 *
 * It exists so a part of the studio that belongs to ONE kind of writing — a spoken read,
 * a shot list, a mark for a Short — can ask whether this KIND OF PROJECT has any use for
 * it at all, before the open document's own Format says whether it is live right now
 * (`isSpokenSurface`, `deliverableNodesFor`). A campaign derives ads and pages from a
 * Message and never a spoken word, so its toolbar has no pronunciation button rather
 * than a greyed one; a YouTube video job is spoken from its first seed. Both answers are
 * read here, from the same fields `File ▸ New project` and `File ▸ Add document` already
 * read, and no project type is named in the code that asks (CLAUDE.md's
 * feature-availability rule, sharpening ADR 0002).
 *
 * A dangling id stays inert, exactly as the Format pack's leaf ids do: an id that
 * resolves to no registered Format adds nothing and stops nothing.
 */
export function formatsOfProjectType(type: ProjectType): Format[] {
  const held = new Map<string, Format>()
  const queue = [
    ...type.documents.map((seed) => seed.formatId),
    ...(type.standaloneFormatIds ?? []),
  ]
  while (queue.length > 0) {
    const id = queue.shift() as string
    if (held.has(id)) continue
    const format = findFormat(id)
    if (!format) continue
    held.set(id, format)
    queue.push(...format.repurposeTargets)
  }
  return [...held.values()]
}

/**
 * What a sentence calls the open document: "script", "message", "web page", "ad". With none
 * open it is the word for the document a project of this type starts from.
 *
 * The word is the document's Format's own (`Format.word`, else its source role,
 * `sourceRoleLabel`, ADR 0167, else its label), in the case a sentence uses. It is DATA, not a literal, so
 * that "Linking from the script", "Materials beside the script" and "There is no Arabic
 * in this script yet" stop saying the video's word to a copywriter (the surface audit of
 * 2026-09-25) and say the type's own instead, with no component learning a type's id.
 *
 * A type that seeds nothing — the blank fallback every untyped project resolves to —
 * takes the word of the production `File ▸ New project` offers first, the same rule
 * `defaultSourceRoleLabel` above follows for the same reason: those projects hold what
 * that production holds, and the library's own greyed rows already name it.
 */
export function documentWordFor(type: ProjectType, open?: Format | null): string {
  const seed = landingSeed(type)
  const format = open ?? (seed && formatFor(seed.formatId))
  return (format?.word ?? sourceRoleLabelFor(format) ?? defaultSourceRoleLabel()).toLocaleLowerCase()
}

/** Strict lookup for callers that must tell an unknown id apart from the fallback policy. */
export function findProjectType(id: string): ProjectType | undefined {
  return resolve(id)
}

/**
 * Resolve a project type by stored id. A project written before types existed has no
 * id at all, and an id from a pack that is no longer installed is unknown — both
 * resolve to the plain BLANK type, so an existing project keeps working and never
 * grows a tree node with nothing behind it (the lossless rule, ADR 0023). Mirrors
 * `formatFor`'s fallback-pack policy.
 */
export function projectTypeFor(id: string | null | undefined): ProjectType {
  if (!id) return BLANK_PROJECT_TYPE
  return resolve(id) ?? BLANK_PROJECT_TYPE
}
