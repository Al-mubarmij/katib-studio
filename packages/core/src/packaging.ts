/**
 * Katib core — PACKAGING: the words a video is met by before anyone watches it
 * (ADR 0024). Title options, thumbnail text options, the description, the chapters,
 * the tags and the pinned comment.
 *
 * Three rules decide everything in this file.
 *
 *  1. **The writer writes all of it.** Nothing here generates, suggests, rewrites,
 *     ranks or scores a line. The only things the studio produces are *derived from
 *     what the writer already wrote*: the chapter list comes from the script's own
 *     sections and its speaking clock, and the sources block comes from the
 *     materials already attached. Both are offered as text to drop in, never
 *     silently written into the writer's field.
 *  2. **Nothing is deleted.** A title option is a candidate, and the point of a
 *     candidate list is that yesterday's rejected line is still there tomorrow. So
 *     an option can be edited, and one of them is marked PRIMARY, but there is no
 *     remove. (Google Ads' headline bank, Mailchimp's variations and YouTube's own
 *     A/B test all keep the set; only the choice moves.)
 *  3. **Facts, never verdicts (ADR 0004).** A count is a count. A destination's
 *     limit is that destination's limit, and it is named as theirs. How much of a
 *     title a viewer *sees* is an estimate and is always said to be one. There is
 *     no score, no grade, no colour that means "good", and no claim that a title
 *     does or does not "match" the script.
 *
 * The record is DOCUMENT-owned. That is what buys it the studio's whole set of
 * guarantees for free and without a second persistence model: one undo route,
 * explicit Save, History, crash restore, Cuts, Duplicate/Trash/Move and `.ktb`
 * remint all already work on a document, and nothing here changes ADR 0011.
 *
 * Every function is pure: it returns a NEW record and never mutates its input, and
 * it returns the SAME reference on a no-op so a caller can skip a write — the same
 * convention as `document.ts` and `project.ts`.
 *
 * This module holds what the studio's start reads: the record, its options, the Duplicate's
 * remap, the front-time stamp and the promise strip. The Packaging instrument's own half (the
 * premiere, the chapters, the sponsor fields, the description's blocks and the story spine) is
 * `./packagingInstrument`, a module of its own so it rides in the chunks that draw the
 * instrument, not in the entry every writer loads (ADR 0129; the reason
 * `./backCatalogueWordImport` is its own module).
 */
import { type Section, type StudioDocument } from './document'

/**
 * One candidate line the writer is choosing between. It has a stable id so the
 * PRIMARY mark survives editing the text, and so an option keeps its identity when
 * the list is re-rendered.
 */
export interface PackagingOption {
  id: string
  text: string
  /** In the destination's A/B test (ADR 0257 VD-12). Absent on every other candidate. */
  test?: true
}

/** The two lists of candidates. Both behave identically; only their limits differ. */
export type PackagingOptionKind = 'title' | 'thumbnailText'

export interface Packaging {
  /** Title candidates, in the order the writer added them. Never emptied. */
  titles: PackagingOption[]
  /** Which title is the chosen one — the one the promise strip and previews show. */
  primaryTitleId?: string
  /** Thumbnail-text candidates: the words that go ON the image, not the image. */
  thumbnailTexts: PackagingOption[]
  primaryThumbnailTextId?: string
  description: string
  tags: string
  pinnedComment: string
  /**
   * The writer's own label for a derived chapter, keyed by the SECTION it came from.
   * Absent means "use the section's title", so renaming a section still moves its
   * chapter — the label is an override, not a copy.
   */
  chapterLabels?: Record<string, string>
  /**
   * The sponsor-disclosure fields the destination profile declares (P5, ADR 0080), keyed
   * by the profile's own field id — the SAME plain-keyed-bag shape `Brief.fields` uses,
   * for the same reason: the keys belong to pack DATA, not to this record. Absent or
   * empty means "compose the profile's fallback `disclosureLine` instead" (`sponsorshipLine`,
   * below). Residue-free: blanking a field deletes its key.
   */
  sponsor?: Record<string, string>
  /**
   * When the video premieres, if the destination has such a mechanism at all
   * (`PackagingProfile.premiere` declares that; ADR 0144).
   *
   * A LOCAL wall-clock moment as `YYYY-MM-DDTHH:mm` — exactly what the browser's own
   * date-time control produces and reads back, with no zone and no seconds. That is
   * deliberate rather than lazy: a premiere is announced in the local time of whoever
   * schedules it, and inventing a time zone the writer never stated would be inventing
   * a fact (ADR 0004). The studio never converts it, never counts down to it, and never
   * schedules anything — it holds what the writer wrote, and the teaser post reads it.
   *
   * Absent rather than empty, like `sponsor` and `chapterLabels` above.
   */
  premiereAt?: string
}

/**
 * How many blank candidates a fresh packaging record starts with. Three is the
 * number the destination's own comparison tool uses, and enough to make the list
 * read as "these are options" rather than "this is the field".
 */
export const DEFAULT_PACKAGING_OPTIONS = 3

/** Mint an option id for a candidate the writer ADDS. Only unique within one record. */
function optionId(): string {
  return `pkg_${Math.random().toString(36).slice(2, 10)}`
}

/**
 * The ids the three starting candidates always have.
 *
 * Fixed, not minted, and that is load-bearing rather than tidy. A document with no
 * packaging is read through `packagingOf`, which SUPPLIES the empty record — and it is
 * read again on the next keystroke. If those two reads produced different option ids,
 * an edit aimed at the row on screen would find no such row in the record it was
 * applied to, and every first keystroke into a fresh packaging panel would vanish.
 *
 * Ids only ever have to be unique inside one packaging record, so a fixed set is
 * sound; the moment the writer adds a fourth candidate the record is stored and every
 * id after that is minted.
 */
const DEFAULT_TITLE_IDS = ['title-1', 'title-2', 'title-3'] as const
const DEFAULT_THUMBNAIL_IDS = ['thumb-1', 'thumb-2', 'thumb-3'] as const

/** A fresh blank candidate. */
export function blankPackagingOption(id: string = optionId()): PackagingOption {
  return { id, text: '' }
}

/**
 * A fresh packaging record: three blank candidates in each list, the first of each
 * marked primary, and empty text everywhere else.
 *
 * The first option is primary from the start on purpose. A "choose one of these"
 * list with nothing chosen is a radio group with no selection — there is always a
 * line the previews and the promise strip are showing, even while it is still blank.
 */
export function emptyPackaging(mintId?: () => string): Packaging {
  const titles = Array.from({ length: DEFAULT_PACKAGING_OPTIONS }, (_, index) =>
    blankPackagingOption(mintId ? mintId() : (DEFAULT_TITLE_IDS[index] ?? optionId())),
  )
  const thumbnailTexts = Array.from({ length: DEFAULT_PACKAGING_OPTIONS }, (_, index) =>
    blankPackagingOption(mintId ? mintId() : (DEFAULT_THUMBNAIL_IDS[index] ?? optionId())),
  )
  return {
    titles,
    primaryTitleId: titles[0]?.id,
    thumbnailTexts,
    primaryThumbnailTextId: thumbnailTexts[0]?.id,
    description: '',
    tags: '',
    pinnedComment: '',
  }
}

/** Is this a usable option record? Used by the tolerant read below. */
function isOption(value: unknown): value is PackagingOption {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as PackagingOption).id === 'string' &&
    (value as PackagingOption).id.length > 0 &&
    typeof (value as PackagingOption).text === 'string'
  )
}

/** One candidate, with its test mark where it has one. Any other value is no mark, so a file
 *  someone damaged still opens. */
export const packagingOption = (id: string, text: string, test: unknown): PackagingOption =>
  test === true ? { id, text, test } : { id, text }

function readOptions(value: unknown): PackagingOption[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const options: PackagingOption[] = []
  for (const item of value) {
    if (!isOption(item) || seen.has(item.id)) continue
    seen.add(item.id)
    options.push(packagingOption(item.id, item.text, item.test))
  }
  return options
}

function readText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readLabels(value: unknown): Record<string, string> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined
  const labels: Record<string, string> = {}
  for (const [key, label] of Object.entries(value as Record<string, unknown>)) {
    if (typeof label === 'string' && label.trim()) labels[key] = label
  }
  return Object.keys(labels).length > 0 ? labels : undefined
}

/**
 * The document's packaging, or an empty record when it has none.
 *
 * TOLERANT on purpose, mirroring `projectTypeIdOf`: a document written before
 * packaging existed simply has no field, and a field that has somehow been
 * corrupted reads as far as it can rather than throwing. Packaging must never be the
 * reason a document will not open.
 *
 * Returns a record whose primary ids are guaranteed to point at options that are
 * really in the list, so no caller has to defend against a dangling primary.
 */
export function packagingOf(doc: { packaging?: unknown }): Packaging {
  const raw = doc.packaging
  if (typeof raw !== 'object' || raw === null) return emptyPackaging()
  const value = raw as Record<string, unknown>
  const titles = readOptions(value.titles)
  const thumbnailTexts = readOptions(value.thumbnailTexts)
  const primaryOf = (options: PackagingOption[], stored: unknown): string | undefined => {
    const id = typeof stored === 'string' ? stored : ''
    return options.some((option) => option.id === id) ? id : options[0]?.id
  }
  const packaging: Packaging = {
    titles,
    thumbnailTexts,
    description: readText(value.description),
    tags: readText(value.tags),
    pinnedComment: readText(value.pinnedComment),
  }
  const primaryTitleId = primaryOf(titles, value.primaryTitleId)
  if (primaryTitleId) packaging.primaryTitleId = primaryTitleId
  const primaryThumbnailTextId = primaryOf(thumbnailTexts, value.primaryThumbnailTextId)
  if (primaryThumbnailTextId) packaging.primaryThumbnailTextId = primaryThumbnailTextId
  const chapterLabels = readLabels(value.chapterLabels)
  if (chapterLabels) packaging.chapterLabels = chapterLabels
  const sponsor = readLabels(value.sponsor)
  if (sponsor) packaging.sponsor = sponsor
  const premiereAt = readText(value.premiereAt).trim()
  if (premiereAt) packaging.premiereAt = premiereAt
  return packaging
}

/** True when nothing has been written into the packaging record yet. */
export function isPackagingEmpty(packaging: Packaging): boolean {
  return (
    packaging.titles.every((option) => option.text.trim() === '') &&
    packaging.thumbnailTexts.every((option) => option.text.trim() === '') &&
    packaging.description.trim() === '' &&
    packaging.tags.trim() === '' &&
    packaging.pinnedComment.trim() === '' &&
    packaging.chapterLabels === undefined &&
    packaging.sponsor === undefined &&
    packaging.premiereAt === undefined
  )
}

/**
 * True when this record is EXACTLY what `packagingOf` would have supplied anyway — no
 * words, the starting three candidates in each list, and the first of each still
 * chosen.
 *
 * This is the test for "is it worth writing a `packaging` field onto this document",
 * and it is deliberately stricter than `isPackagingEmpty`. Adding a fourth blank
 * candidate, or moving the chosen mark onto a still-blank one, writes no WORDS but is
 * a real decision the writer made and must survive a reload — while a document nobody
 * has opened Packaging on still carries no key at all.
 */
export function isDefaultPackaging(packaging: Packaging): boolean {
  return (
    isPackagingEmpty(packaging) &&
    ![...packaging.titles, ...packaging.thumbnailTexts].some((option) => option.test) &&
    packaging.titles.length === DEFAULT_PACKAGING_OPTIONS &&
    packaging.thumbnailTexts.length === DEFAULT_PACKAGING_OPTIONS &&
    packaging.primaryTitleId === packaging.titles[0]?.id &&
    packaging.primaryThumbnailTextId === packaging.thumbnailTexts[0]?.id
  )
}

/* ---- the candidate lists ------------------------------------------------- */

const LIST_KEY = { title: 'titles', thumbnailText: 'thumbnailTexts' } as const
const PRIMARY_KEY = { title: 'primaryTitleId', thumbnailText: 'primaryThumbnailTextId' } as const

/** The candidates of one kind. */
export function packagingOptions(
  packaging: Packaging,
  kind: PackagingOptionKind,
): PackagingOption[] {
  return packaging[LIST_KEY[kind]]
}

/** The id of the chosen candidate of one kind, or undefined when the list is empty. */
export function primaryOptionId(
  packaging: Packaging,
  kind: PackagingOptionKind,
): string | undefined {
  return packaging[PRIMARY_KEY[kind]]
}

/** The chosen candidate's text, trimmed — empty string when nothing is written yet. */
export function primaryOptionText(packaging: Packaging, kind: PackagingOptionKind): string {
  const id = primaryOptionId(packaging, kind)
  const options = packagingOptions(packaging, kind)
  const chosen = options.find((option) => option.id === id) ?? options[0]
  return chosen?.text.trim() ?? ''
}

/** Add one blank candidate at the end. The list has no maximum. */
export function addPackagingOption(
  packaging: Packaging,
  kind: PackagingOptionKind,
  id: string = optionId(),
): Packaging {
  const key = LIST_KEY[kind]
  const next: Packaging = { ...packaging, [key]: [...packaging[key], blankPackagingOption(id)] }
  // A first option in an empty list becomes the chosen one, so the list is never a
  // choice with nothing chosen.
  if (!primaryOptionId(packaging, kind)) next[PRIMARY_KEY[kind]] = id
  return next
}

/** Rewrite one candidate's text. Same reference when the text has not moved. */
export function updatePackagingOption(
  packaging: Packaging,
  kind: PackagingOptionKind,
  id: string,
  text: string,
): Packaging {
  const key = LIST_KEY[kind]
  const options = packaging[key]
  const index = options.findIndex((option) => option.id === id)
  if (index === -1 || options[index]?.text === text) return packaging
  const next = [...options]
  next[index] = { ...options[index], id, text }
  return { ...packaging, [key]: next }
}

/**
 * Mark one candidate as the chosen one. Radio semantics: choosing a new primary
 * quietly demotes the old one, and an id that is not in the list is refused rather
 * than stored (which is what keeps `packagingOf`'s guarantee true).
 */
export function setPrimaryPackagingOption(
  packaging: Packaging,
  kind: PackagingOptionKind,
  id: string,
): Packaging {
  if (!packagingOptions(packaging, kind).some((option) => option.id === id)) return packaging
  if (primaryOptionId(packaging, kind) === id) return packaging
  return { ...packaging, [PRIMARY_KEY[kind]]: id }
}

/** Rewrite one plain text field. Same reference when unchanged. */
export function setPackagingText(
  packaging: Packaging,
  field: 'description' | 'tags' | 'pinnedComment',
  text: string,
): Packaging {
  if (packaging[field] === text) return packaging
  return { ...packaging, [field]: text }
}

/**
 * Re-mint a packaging record's owned ids and re-point its section references — the
 * move a document Duplicate makes.
 *
 * Both halves matter and for different reasons. The option ids are reminted because
 * a copy shares no id with its source, and the PRIMARY marks are re-pointed to the
 * copy's own options so the chosen line stays chosen. The chapter labels are re-keyed
 * through the copy's section map, because a label keyed by a section that is not in
 * this document would silently stop showing.
 */
export function remapPackaging(
  packaging: Packaging,
  mapOptionId: (oldId: string) => string,
  mapSectionId: (sectionId: string) => string,
): Packaging {
  const ids = new Map<string, string>()
  const remap = (options: readonly PackagingOption[]): PackagingOption[] =>
    options.map((option) => {
      const id = mapOptionId(option.id)
      ids.set(option.id, id)
      return { ...option, id }
    })
  const titles = remap(packaging.titles)
  const thumbnailTexts = remap(packaging.thumbnailTexts)
  const next: Packaging = {
    titles,
    thumbnailTexts,
    description: packaging.description,
    tags: packaging.tags,
    pinnedComment: packaging.pinnedComment,
  }
  const primaryTitleId = packaging.primaryTitleId && ids.get(packaging.primaryTitleId)
  if (primaryTitleId) next.primaryTitleId = primaryTitleId
  const primaryThumbnailTextId =
    packaging.primaryThumbnailTextId && ids.get(packaging.primaryThumbnailTextId)
  if (primaryThumbnailTextId) next.primaryThumbnailTextId = primaryThumbnailTextId
  if (packaging.chapterLabels) {
    const labels: Record<string, string> = {}
    for (const [sectionId, label] of Object.entries(packaging.chapterLabels)) {
      labels[mapSectionId(sectionId)] = label
    }
    next.chapterLabels = labels
  }
  // Sponsor fields (P5, ADR 0080) key by the profile's own static field id, not by a
  // section or option id that a duplicate remints — carried through unchanged, the same
  // way `Brief.fields` needs no remap at all.
  if (packaging.sponsor) next.sponsor = packaging.sponsor
  // The premiere moment is a plain fact with no id and no section behind it, so a copy
  // carries it unchanged — named here only because this function builds a fresh record.
  if (packaging.premiereAt) next.premiereAt = packaging.premiereAt
  return next
}

/** `00:00` / `04:31` / `1:02:03` — zero-padded minutes so the first line reads `00:00`. */
export function formatChapterStamp(totalSeconds: number): string {
  const whole = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const seconds = whole % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

/**
 * A front time written as the estimate it is: `~04:10` / `~1:02:03` (ADR 0051). The clock
 * format is `formatChapterStamp`'s, so a marked Short's position reads exactly like the
 * YouTube chapter it equals. The leading `~` is the honest label a proxy stacked on a
 * proxy must carry (ADR 0004): a position adds up estimated section lengths, so error
 * accrues down the list and it is rougher the further along the script it sits.
 */
export function formatFrontTime(totalSeconds: number): string {
  return `~${formatChapterStamp(totalSeconds)}`
}

/* ---- the promise ---------------------------------------------------------- */

/** The one line a video promises, and the line that opens it. */
export interface VideoPromise {
  /**
   * The ONE IDEA from the brief — the single-minded proposition, in the writer's own
   * words (ADR 0026). Empty when the brief has none, or when the production declares no
   * brief at all. It leads the strip because it is the promise proper: the title is how
   * the promise is sold, and this is what is being promised.
   */
  idea: string
  /** The chosen title, or empty while none is written. */
  title: string
  /** The script's own opening, taken from its hook section. Empty when there is none. */
  hook: string
}

/** The section a video opens on: the one the Format declares as the hook, or the first where a
 *  Format or a document names none. */
export const hookSection = (doc: { sections: readonly Section[] }): Section | undefined =>
  doc.sections.find((section) => section.role === 'hook') ?? doc.sections[0]

/**
 * What pins to the promise strip: the brief's one idea, the chosen title, and the
 * script's hook.
 *
 * The hook is DERIVED, never a second field to keep in step — it is the first line
 * of the section the Format declares as the hook (`role: 'hook'`), falling back to
 * the first section when a Format names no such role. Rewriting the hook in the
 * script therefore updates the strip, which is the entire point of pinning it.
 */
export function videoPromise(
  doc: StudioDocument,
  packaging: Packaging,
  /**
   * The brief's own promise line, passed IN rather than read here: which field that is
   * belongs to the pack (ADR 0026), and core knows no pack's field ids.
   */
  idea = '',
): VideoPromise {
  const firstLine =
    hookSection(doc)?.body
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line !== '') ?? ''
  return { idea: idea.trim(), title: primaryOptionText(packaging, 'title'), hook: firstLine }
}
