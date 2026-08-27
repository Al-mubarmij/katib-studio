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
 *     "Test & compare" all keep the set; only the choice moves.)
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
 */
import { type MaterialItem, type Section, type StudioDocument } from './document'
import { screenNotesOfKind, shortPlanFor, type Deliverables } from './documentDeliverables'
import { frontTimes, runtimeMinutesForText } from './runtime'
import { countGraphemes } from './textRange'

/**
 * One candidate line the writer is choosing between. It has a stable id so the
 * PRIMARY mark survives editing the text, and so an option keeps its identity when
 * the list is re-rendered.
 */
export interface PackagingOption {
  id: string
  text: string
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

function readOptions(value: unknown): PackagingOption[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const options: PackagingOption[] = []
  for (const item of value) {
    if (!isOption(item) || seen.has(item.id)) continue
    seen.add(item.id)
    options.push({ id: item.id, text: item.text })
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
  next[index] = { id, text }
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
 * Set or clear the premiere moment (ADR 0144). Residue-free: clearing the control
 * DELETES the key rather than storing an empty string, the same rule a chapter-label
 * override and a sponsor field already follow.
 */
export function setPremiereAt(packaging: Packaging, value: string): Packaging {
  const next = value.trim()
  if ((packaging.premiereAt ?? '') === next) return packaging
  const updated: Packaging = { ...packaging }
  if (next) updated.premiereAt = next
  else delete updated.premiereAt
  return updated
}

/**
 * The premiere moment written out for a reader, or an empty string when there is none.
 *
 * It reads back the LOCAL wall-clock parts the writer typed and never converts them —
 * the date is built from those same five numbers, so the hour that comes out is the
 * hour that went in. A value that is not a moment at all prints ITSELF rather than
 * becoming "Invalid Date": the studio would rather show you exactly what it holds.
 *
 * The reader's own locale decides the words and the numerals, which is the same
 * `toLocaleString` convention every other date the studio prints already follows
 * (`VersionsTab`, `LineageLine`, the save stamp) — one pattern, not a second one.
 */
export function premiereTimeText(value: string | undefined): string {
  const raw = (value ?? '').trim()
  if (!raw) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(raw)
  if (!match) return raw
  const [, year, month, day, hour, minute] = match
  const at = new Date(
    Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute),
  )
  if (Number.isNaN(at.getTime())) return raw
  return at.toLocaleString([], { dateStyle: 'long', timeStyle: 'short' })
}

/**
 * Override one chapter's label. Blanking it DELETES the key rather than storing an
 * empty string, so a chapter with no override goes back to following its section's
 * title — the same residue-free posture as `reel` and the scene-card fields.
 */
export function setChapterLabel(
  packaging: Packaging,
  sectionId: string,
  label: string,
): Packaging {
  const labels = { ...(packaging.chapterLabels ?? {}) }
  const next = label.trim()
  if (next) {
    if (labels[sectionId] === label) return packaging
    labels[sectionId] = label
  } else {
    if (!(sectionId in labels)) return packaging
    delete labels[sectionId]
  }
  const remaining = Object.keys(labels).length > 0 ? labels : undefined
  const packagingNext: Packaging = { ...packaging }
  if (remaining) packagingNext.chapterLabels = remaining
  else delete packagingNext.chapterLabels
  return packagingNext
}

/** One sponsor-disclosure field's text, or `''` when it has never been written. */
export function sponsorField(packaging: Packaging, fieldId: string): string {
  return packaging.sponsor?.[fieldId] ?? ''
}

/**
 * Write one sponsor-disclosure field (P5, ADR 0080). Blanking it DELETES the key rather
 * than storing an empty string — the same residue-free posture `setChapterLabel` and
 * `Brief`'s own `setBriefField` take, so a field filled in and cleared again is
 * byte-identical to one that was never touched.
 */
export function setSponsorField(packaging: Packaging, fieldId: string, text: string): Packaging {
  const current = packaging.sponsor?.[fieldId]
  const next = text.trim()
  if (!next) {
    if (current === undefined) return packaging
    const sponsor = { ...packaging.sponsor }
    delete sponsor[fieldId]
    const remaining = Object.keys(sponsor).length > 0 ? sponsor : undefined
    const packagingNext: Packaging = { ...packaging }
    if (remaining) packagingNext.sponsor = remaining
    else delete packagingNext.sponsor
    return packagingNext
  }
  if (current === text) return packaging
  return { ...packaging, sponsor: { ...packaging.sponsor, [fieldId]: text } }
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
      return { id, text: option.text }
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

/* ---- counting ------------------------------------------------------------
 * Counted in grapheme clusters — user-perceived characters — because half the
 * writing here is Arabic and an emoji in a title is ordinary. `text.length` would
 * count an emoji as two and some Arabic letter-plus-diacritic pairs as two, and then
 * the number under the field would disagree with the writer's own eyes.
 */

export interface PackagingCount {
  /** Characters as a reader counts them. */
  used: number
  /** The destination's limit. */
  max: number
  /** How many are left. Negative when the field is over the limit. */
  remaining: number
  over: boolean
  /**
   * UTF-8 bytes. YouTube's Help page states the description limit in characters and
   * its API states the same number in bytes; for Arabic those are very different
   * numbers, so the byte count is carried as a second plain fact rather than picking
   * one and hoping.
   */
  bytes: number
}

/** UTF-8 byte length, without allocating an encoder per call in hot paths. */
const utf8 = new TextEncoder()

export function packagingCount(text: string, max: number): PackagingCount {
  const used = countGraphemes(text)
  return {
    used,
    max,
    remaining: max - used,
    over: used > max,
    bytes: utf8.encode(text).length,
  }
}

/** Words in a thumbnail-text candidate — the only count that convention, not a limit. */
export function thumbnailWordCount(text: string): number {
  const trimmed = text.trim()
  return trimmed === '' ? 0 : trimmed.split(/\s+/).length
}

/* ---- chapters, DERIVED from the script ------------------------------------
 *
 * A chapter list is not a thing the writer maintains twice. It is the script's own
 * sections, timed by the speaking clock the studio already computes (ADR 0015): the
 * word-derived speaking proxy plus whatever exact held silence the writer entered.
 *
 * That makes the ORDER and the BOUNDARIES real — they are the writer's sections —
 * while the times are a proxy and are labelled as one. Nothing here pretends to know
 * how long the recorded audio will run.
 */

export interface DerivedChapter {
  /** The section this chapter is, so a jump and a label override have a target. */
  sectionId: string
  /** What the line will say: the writer's override, or the section's own title. */
  label: string
  /** True when the label is the writer's override rather than the section title. */
  edited: boolean
  /** Whole seconds from the start of the video. The first is always 0. */
  startSeconds: number
  /** Whole seconds this chapter runs, as the timestamps themselves describe it. */
  durationSeconds: number
  /** The timestamp exactly as it will be written, e.g. `00:00`, `04:31`, `1:02:03`. */
  stamp: string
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

/** How a section's own spoken length is measured. Injected so core stays pack-free. */
export interface ChapterClock {
  /** The speaking pace, in words a minute — the Format's own tempo (ADR 0015). */
  speakingWpm: number
  /** Exact writer-entered held silence for one section, or 0 when unsupported. */
  heldSecondsForSection?: (sectionId: string) => number
}

/**
 * The chapter list this script currently makes.
 *
 * Every section becomes a chapter, including a section with nothing written in it —
 * an empty section is a real part of the writer's outline, and hiding it would make
 * the list quietly disagree with the tree. It will simply be a chapter with no time
 * in it, which the findings below then say plainly.
 *
 * Starts are cumulative whole seconds and each duration is the gap to the next start
 * (the last runs to the end), so the durations are exactly what the destination
 * would compute from the timestamps themselves rather than from our floating-point
 * arithmetic.
 */
export function derivedChapters(
  doc: StudioDocument,
  clock: ChapterClock,
  labels: Record<string, string> | undefined = undefined,
): DerivedChapter[] {
  const held = clock.heldSecondsForSection ?? (() => 0)
  const exact = doc.sections.map(
    (section: Section) =>
      runtimeMinutesForText(section.body, clock.speakingWpm) * 60 + held(section.id),
  )
  // The cumulative front-time derivation lives in core now (ADR 0051), so a chapter start
  // here and a marked Short's position elsewhere are the same arithmetic and cannot drift.
  const { starts, totalSeconds: total } = frontTimes(exact)
  return doc.sections.map((section, index) => {
    const override = labels?.[section.id]?.trim()
    const start = starts[index] ?? 0
    const nextStart = index + 1 < starts.length ? (starts[index + 1] ?? start) : total
    return {
      sectionId: section.id,
      label: override || section.title || 'Untitled section',
      edited: Boolean(override),
      startSeconds: start,
      durationSeconds: Math.max(0, nextStart - start),
      stamp: formatChapterStamp(start),
    }
  })
}

/**
 * The chapter SHOWING at front-time `T` — `derivedChapters()` read the other direction
 * (ADR 0074, the script-timed Preview lens).
 *
 * Scrubbing a preview to a moment is the inverse of the chapter derivation: instead of
 * "section N → its start", it is "given `T`, which section's `[startSeconds, startSeconds
 * + durationSeconds)` contains it". That half-open interval-containment scan is exactly
 * the shape the browser's own `TextTrack.activeCues` runs on every `timeupdate` — the set
 * of cues whose interval contains the current position — and it reuses the numbers
 * `derivedChapters()` already derived, so the preview invents no new clock (ADR 0051).
 *
 * Two edges, handled the way the interval model itself dictates. An empty section has
 * `durationSeconds` 0, so no `T` ever satisfies `T < start + 0`; it is skipped, which is
 * right — it takes no time on the running clock. And at or past the end of the last
 * chapter, where the half-open intervals no longer reach, the last chapter is returned,
 * so a playhead dragged to the very end still resolves to "what is on screen" rather than
 * to nothing. Returns null only for an empty list.
 */
export function sectionAtFrontTime(
  chapters: readonly DerivedChapter[],
  seconds: number,
): DerivedChapter | null {
  if (chapters.length === 0) return null
  const t = Math.max(0, seconds)
  for (const chapter of chapters) {
    if (t >= chapter.startSeconds && t < chapter.startSeconds + chapter.durationSeconds) {
      return chapter
    }
  }
  return chapters[chapters.length - 1] ?? null
}

/** The whole running length a chapter list describes: the last chapter's end. */
export function chaptersTotalSeconds(chapters: readonly DerivedChapter[]): number {
  const last = chapters[chapters.length - 1]
  return last ? last.startSeconds + last.durationSeconds : 0
}

/** The destination's chapter rules, passed in so core never imports a pack. */
export interface ChapterRules {
  firstStamp: string
  minCount: number
  minSeconds: number
}

/**
 * What is and is not true of this chapter list, stated as plain facts.
 *
 * Deliberately NOT a score and NOT a pass/fail badge on the writing: each entry says
 * what the destination requires, what the list currently is, and — where it matters —
 * exactly which chapters are involved, so the writer can act on it. A list that does
 * not satisfy a rule is not "bad"; the destination will just not read it as chapters.
 */
export interface ChapterFinding {
  id: 'first-stamp' | 'count' | 'length'
  /** True when this list already satisfies the destination's rule. */
  met: boolean
  /** One plain sentence, stating the rule and what the list currently is. */
  text: string
  /** The chapters this finding is about, when it names specific ones. */
  sectionIds: string[]
}

export function chapterFindings(
  chapters: readonly DerivedChapter[],
  rules: ChapterRules,
): ChapterFinding[] {
  const first = chapters[0]
  const short = chapters.filter((chapter) => chapter.durationSeconds < rules.minSeconds)
  return [
    {
      id: 'first-stamp',
      met: first !== undefined && first.stamp === rules.firstStamp,
      text:
        first === undefined
          ? `The first chapter has to be ${rules.firstStamp}. There are no sections to make chapters from yet.`
          : first.stamp === rules.firstStamp
            ? `The first chapter is ${rules.firstStamp}.`
            : `The first chapter has to be ${rules.firstStamp}; this list starts at ${first.stamp}.`,
      sectionIds: first ? [first.sectionId] : [],
    },
    {
      id: 'count',
      met: chapters.length >= rules.minCount,
      text:
        chapters.length >= rules.minCount
          ? `${chapters.length} chapters — at least ${rules.minCount} are needed.`
          : `${chapters.length} ${chapters.length === 1 ? 'chapter' : 'chapters'} so far; at least ${rules.minCount} are needed.`,
      sectionIds: [],
    },
    {
      id: 'length',
      met: short.length === 0,
      text:
        short.length === 0
          ? `Every chapter runs at least ${rules.minSeconds} seconds.`
          : `${short.length} ${short.length === 1 ? 'chapter runs' : 'chapters run'} under ${rules.minSeconds} seconds: ${short
              .map((chapter) => chapter.label)
              .join(', ')}.`,
      sectionIds: short.map((chapter) => chapter.sectionId),
    },
  ]
}

/** The chapter block as it goes into a description: one `stamp label` line each. */
export function chapterLines(chapters: readonly DerivedChapter[]): string {
  return chapters.map((chapter) => `${chapter.stamp} ${chapter.label}`).join('\n')
}

/**
 * The sources block as it goes into a description — the materials already attached
 * to the script, as plain lines. Plain text, not Markdown: a description is not
 * rendered, so `**bold**` would publish literally.
 *
 * A material with nothing but a body is left out: a line of quoted research is not a
 * source credit, and putting it in a public description would be worse than omitting
 * it.
 */
export function sourceLines(materials: readonly MaterialItem[]): string {
  return materials
    .map((material) => {
      const title = material.title.trim().replace(/\s+/g, ' ')
      const source = material.source.trim().replace(/\s+/g, ' ')
      if (!title && !source) return null
      if (title && source) return `${title} — ${source}`
      return title || source
    })
    .filter((line): line is string => line !== null)
    .join('\n')
}

/**
 * The sponsorship line "Add a sponsorship line" appends (P5, ADR 0080) — the profile's
 * fixed `disclosureLine` composed from the writer's own `funder`/`restriction` fields
 * once either is filled, or the fallback fixed sentence when neither is (so an empty
 * project still gets a reasonable starting line, matching the Brief's own "an empty
 * brief is a good brief" rule). Takes the two well-known field ids directly, the same
 * way `chapterLines`/`sourceLines` take a known shape rather than an arbitrary one — a
 * second destination profile that wants composition names its own fields `funder` and
 * `restriction` too, the same contract `chapterLabels` fields key by section id.
 *
 * Plain sentence-joining, not grammar: the writer's own words for the restriction are
 * appended as their own sentence rather than folded into the first one, matching how
 * every other composer here (`sourceLines`, `chapterLines`) joins the writer's own text
 * rather than rewriting it.
 */
export function sponsorshipLine(disclosureLine: string, sponsor: Record<string, string> | undefined): string {
  const funder = (sponsor?.funder ?? '').trim()
  const restriction = (sponsor?.restriction ?? '').trim()
  if (!funder && !restriction) return disclosureLine
  // A funder's own name often already ends in a stop ("Acme Co.", "Acme Inc."): only add
  // the sentence's own period when the writer's text does not already end in one.
  const stop = /[.!?]$/.test(funder) ? '' : '.'
  const lines = [funder ? `This video is sponsored by ${funder}${stop}` : 'This video is sponsored.']
  if (restriction) lines.push(restriction)
  return lines.join(' ')
}

/**
 * Append a block to the description, separated by a blank line, skipping the append
 * entirely when the block is empty or the exact block is already in there. Returning
 * the same string on a no-op is what lets the button be honest about doing nothing.
 */
export function appendToDescription(description: string, block: string): string {
  const trimmedBlock = block.trim()
  if (!trimmedBlock) return description
  if (description.includes(trimmedBlock)) return description
  const base = description.replace(/\s+$/, '')
  return base ? `${base}\n\n${trimmedBlock}` : trimmedBlock
}

/**
 * Where the destination's "Show more" fold is estimated to fall in this text, as a
 * character offset — or the text's own length when it is shorter than that.
 *
 * Returned in UTF-16 units because the only caller slices the string with it. It
 * lands on a grapheme boundary, so the marker can never cut an emoji or an Arabic
 * letter away from its diacritic.
 */
export function descriptionFoldIndex(description: string, estimate: number): number {
  if (estimate <= 0) return 0
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  let seen = 0
  for (const item of segmenter.segment(description)) {
    if (seen === estimate) return item.index
    seen += 1
  }
  return description.length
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
  const hookSection =
    doc.sections.find((section) => section.role === 'hook') ?? doc.sections[0]
  const firstLine =
    hookSection?.body
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line !== '') ?? ''
  return { idea: idea.trim(), title: primaryOptionText(packaging, 'title'), hook: firstLine }
}

/* ---- the story spine (PUB-017) --------------------------------------------- */

/** One place along the trace: what it is called, and the text found there. */
export interface StorySpineRow {
  id: string
  label: string
  /** Empty when nothing is written yet — rendered as an honest empty state, never hidden. */
  text: string
}

/**
 * The story spine, traced across every downstream surface Packaging can already read
 * (PUB-017, `reference/p6-grounding-2026-08-22.md` §3) — the trade's own "message
 * map" (one core idea, read beside everywhere it should show up), generalised from the
 * three-item `videoPromise()`/`PromiseStrip` shape already shipped to N items, with the
 * identical rule: **no comparison logic whatsoever**. This returns plain text side by
 * side; the writer's own eye does the checking.
 *
 * The angle/idea line is a fixed slot: it always has a row, empty state included,
 * because it is a fact about the DOCUMENT the trace always has a place for (ADR 0026
 * never gates on an empty field). The Short and quote-card rows are different in kind
 * — a row exists only for a candidate the writer actually marked, because there is no
 * document-level slot to show empty for a Short nobody has marked. A project whose
 * Format declares neither carries neither kind of section, so those rows are simply
 * never produced — the same per-type gating every other packaging reader already gets
 * for free by reading real records rather than a hardcoded list.
 */
export function storySpineTrace(
  doc: StudioDocument,
  packaging: Packaging,
  deliverables: Deliverables,
  /**
   * The Brief's own angle line, passed IN rather than read here: which field that is
   * belongs to the pack (`BriefProfile.storySpineFieldId`), and core knows no pack's
   * field ids — the same division `videoPromise`'s `idea` parameter already draws.
   */
  angle = '',
): StorySpineRow[] {
  const firstDescriptionLine =
    packaging.description
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line !== '') ?? ''

  const rows: StorySpineRow[] = [
    { id: 'angle', label: 'The angle (Brief)', text: angle.trim() },
    { id: 'title', label: 'Packaging title', text: primaryOptionText(packaging, 'title') },
    { id: 'description', label: 'Description opens with', text: firstDescriptionLine },
  ]

  for (const section of doc.sections) {
    if (!section.reel) continue
    const plan = shortPlanFor(deliverables, section.id)
    const short = section.title.trim() || 'Untitled short'
    rows.push(
      { id: `short:${section.id}:title`, label: `${short} — Short title`, text: plan.title },
      { id: `short:${section.id}:hook`, label: `${short} — Short hook`, text: plan.hook },
      { id: `short:${section.id}:cover`, label: `${short} — Cover line`, text: plan.coverLine },
      { id: `short:${section.id}:caption`, label: `${short} — Short caption`, text: plan.caption },
    )
  }

  for (const note of screenNotesOfKind(deliverables, 'quote-card')) {
    rows.push({ id: `quote:${note.id}`, label: 'Quote card', text: note.quoteText ?? '' })
  }

  return rows
}
