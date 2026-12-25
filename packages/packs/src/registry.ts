/**
 * The pack registries — formats and project types are DATA, resolved by id (ADR 0002).
 * First-party only for now: no plugin SDK, no marketplace, no dynamic loading
 * (salvage §5 — first-party packs are the correct end state for now).
 */
import { sourceRoleLabelFor, type Format } from '@katib/core'
import {
  ARTICLE_FORMAT,
  GOOGLE_SEARCH_AD_FORMAT,
  LINE_SHEET_FORMAT,
  LANDING_PAGE_FORMAT,
  LONG_VIDEO_FORMAT,
  MESSAGE_FORMAT,
  META_AD_FORMAT,
  MICROSOFT_SEARCH_AD_FORMAT,
  MICROCOPY_FORMAT,
  NAMING_FORMAT,
  NEWSLETTER_FORMAT,
  SALES_PAGE_FORMAT,
  SHORT_VIDEO_FORMAT,
  THREAD_FORMAT,
  WEB_PAGE_FORMAT,
} from './formats'
import {
  BLANK_PROJECT_TYPE,
  CAMPAIGN_PROJECT_TYPE,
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
  // Roadmap row 0's Format (ADR 0158) — the Campaign's source document, and the first
  // here that belongs to no video's job. Registered like any other, so `formatFor`
  // resolves it and File ▸ New lists it with the rest.
  [MESSAGE_FORMAT.id]: MESSAGE_FORMAT,
  // The campaign's ad assets (ADR 0206), registered like every other Format so
  // `formatFor` resolves them and a document written in one is an ordinary document.
  // They are reachable only as a repurpose target — the Message's own
  // `repurposeTargets` names them — because none of them declares `standaloneCreation`:
  // an ad set that is not cut from a Message is an ad set cut from nothing.
  [GOOGLE_SEARCH_AD_FORMAT.id]: GOOGLE_SEARCH_AD_FORMAT,
  [MICROSOFT_SEARCH_AD_FORMAT.id]: MICROSOFT_SEARCH_AD_FORMAT,
  [META_AD_FORMAT.id]: META_AD_FORMAT,
  // M14's Format (ADR 0207) — the campaign's names and taglines. Registered like any
  // other; which project type OFFERS it from scratch is the type's own declaration
  // (`standaloneFormatIds`), never this registry's business.
  [NAMING_FORMAT.id]: NAMING_FORMAT,
  // C6's Format (ADR 0214) — the campaign's load-bearing lines, and the first home the
  // studio gives the organic social caption. Registered like any other; it is offered
  // where the Message names it as a repurpose target, and nowhere else.
  [LINE_SHEET_FORMAT.id]: LINE_SHEET_FORMAT,
  // The page an ad sends people to (ADR 0211) — the other half of the campaign's first
  // two assets, registered on the same terms: derive-only, because a landing page written
  // for no campaign is a page with no offer on it.
  [LANDING_PAGE_FORMAT.id]: LANDING_PAGE_FORMAT,
  // The campaign's web page (ADR 0210), registered like every other Format so `formatFor`
  // resolves it and a page is an ordinary document. Reachable only as a repurpose target —
  // the Message's own `repurposeTargets` names it — because it declares no
  // `standaloneCreation`: a page cut from no message is a page with nothing to say.
  [WEB_PAGE_FORMAT.id]: WEB_PAGE_FORMAT,
  // C4's Format (ADR 0212) — the campaign's product strings. Registered like any other;
  // which project type OFFERS it from scratch is the type's own declaration.
  [MICROCOPY_FORMAT.id]: MICROCOPY_FORMAT,
  // The campaign's long sales page (ADR 0216), registered like every other Format so
  // `formatFor` resolves it and a sales page is an ordinary document on the one canvas.
  // Reachable only as a repurpose target — the Message's own `repurposeTargets` names it —
  // because it declares no `standaloneCreation`: a page that sells nothing in particular
  // is a page with nothing to say.
  [SALES_PAGE_FORMAT.id]: SALES_PAGE_FORMAT,
}

/** Every registered format, in registration order — for the "start any format" picker (ADR 0007). */
export function listFormats(): Format[] {
  return Object.values(FORMATS)
}

/** Strict lookup for callers that must distinguish an unknown id from the fallback policy. */
export function findFormat(id: string): Format | undefined {
  return FORMATS[id]
}

/**
 * Resolve a format by id. Falls back to the Video script format so an unknown id
 * never crashes the shell (the fallback-pack rule; salvage §6).
 */
export function formatFor(id: string): Format {
  return FORMATS[id] ?? LONG_VIDEO_FORMAT
}

/* ---- project types (ADR 0023) ------------------------------------------------
 *
 * The level ABOVE a Format: the production kind of a whole project. Registered the
 * same way formats are, so File ▸ New project is one row per type with no code change
 * when another is added.
 */
const PROJECT_TYPES: Record<string, ProjectType> = {
  [LONG_VIDEO_PROJECT_TYPE.id]: LONG_VIDEO_PROJECT_TYPE,
  // The second PRODUCTION a writer can start, and the first that is not a video (roadmap
  // row 0, ADR 0158). Not hidden — it is a production kind, so it belongs in File ▸ New
  // project, which is exactly what this line does and the only code change it needs.
  [CAMPAIGN_PROJECT_TYPE.id]: CAMPAIGN_PROJECT_TYPE,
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
  return Object.values(PROJECT_TYPES).filter((type) => type.hidden !== true)
}

/** Every registered project type, in registration order — hidden ones included. */
export function listProjectTypes(): ProjectType[] {
  return Object.values(PROJECT_TYPES)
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
    const format = FORMATS[id]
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
  return PROJECT_TYPES[id]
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
  return PROJECT_TYPES[id] ?? BLANK_PROJECT_TYPE
}
