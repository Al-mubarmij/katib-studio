/**
 * Katib core — THE PACKAGING INSTRUMENT'S OWN HALF of packaging (ADR 0024): the premiere
 * moment, the chapter labels and the chapters derived from the script, the sponsor fields,
 * the blocks a description takes (chapters, sources, the sponsorship line), the fold, and the
 * story spine. `./packaging` holds the record and what the studio's start reads; this half is
 * reached only by the surfaces that draw the instrument and the exports that write it.
 *
 * It is a MODULE OF ITS OWN for a measured reason, not a tidiness one. Rollup assigns a whole
 * module to the entry chunk the moment anything in the entry reaches it, and the start reads a
 * few of packaging's functions, so while this half sat beside them every writer downloaded it
 * whether or not they ever opened Packaging (ADR 0129; the reason `./backCatalogueWordImport`
 * is its own module). The three rules at the head of `./packaging` hold here unchanged.
 */
import { nameInQuotes } from './deliveredWords'
import { materialCredit, type MaterialItem, type Section, type StudioDocument } from './document'
import { screenNotesOfKind, shortPlanFor, type Deliverables } from './documentDeliverables'
import { englishLocale } from './englishLocale'
import { formatChapterStamp, primaryOptionText, type Packaging } from './packaging'
import { partLength, plansLengths } from './plannedLength'
import { frontTimes, runtimeMinutesForText } from './runtime'
import type { Format } from './types'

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
 * In English, or in the Arabic of a file that goes out in it.
 */
export function premiereTimeText(value: string | undefined, arabic = false): string {
  const raw = (value ?? '').trim()
  if (!raw) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(raw)
  if (!match) return raw
  const [, year, month, day, hour, minute] = match
  const at = new Date(
    Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute),
  )
  if (Number.isNaN(at.getTime())) return raw
  return at.toLocaleString(arabic ? 'ar' : englishLocale(), { calendar: 'gregory', dateStyle: 'long', timeStyle: 'short' })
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

/* ---- counting ------------------------------------------------------------
 * The counter itself moved to `caps.ts` (ADR 0208). It was never packaging-specific:
 * the same "text against a maximum somebody else published" fact is a Format's hard
 * cap and a slot's own cap, and the studio was heading for three implementations of
 * it (ADR 0046 — one pattern, one implementation). `packagingCount` and
 * `PackagingCount` are gone; `capCount(text, rule)` and `CapCount` replace them, and
 * a `PackagingFieldRule` IS a `LengthCap`, so a profile's rule is passed straight in.
 */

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

/** How a section's own spoken length is measured. Injected so core stays pack-free. */
export interface ChapterClock {
  /** The speaking pace, in words a minute — the Format's own tempo (ADR 0015). */
  speakingWpm: number
  /** Exact writer-entered held silence for one section, or 0 when unsupported. */
  heldSecondsForSection?: (sectionId: string) => number
  /** The document's Format, whose parts may have a length of their own (ADR 0238). */
  format?: Format | null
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
      plansLengths(clock.format)
        ? (partLength(section, clock.format, clock.speakingWpm, held(section.id))?.seconds ?? 0)
        : runtimeMinutesForText(section.body, clock.speakingWpm) * 60 + held(section.id),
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
              .map((chapter) => nameInQuotes(chapter.label))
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
export function sourceLines(materials: readonly MaterialItem[], language = 'en'): string {
  return materials
    // EVERY source, not the first (ADR 0170) — a description's sources block is a
    // credit list, the same place the markdown export's `## Sources` puts them all.
    .map((material) => materialCredit(material, language) || null)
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
