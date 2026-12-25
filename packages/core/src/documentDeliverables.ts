/**
 * Katib core — DELIVERABLES: what the edit needs, derived from the script that is
 * already written (ADR 0025).
 *
 * NAMING, said once so it cannot drift. The project tree's node is "Deliverables" and
 * this is its record. It is NOT `deliverables.ts`, which is the recipient-neutral
 * Production Packet ENGINE (ADR 0021) — that file assembles files and manifests and
 * owns no document field. This file owns one optional document field and knows nothing
 * about packets.
 *
 * FOUR RULES, and between them they decide everything below.
 *
 *  1. **The studio makes WORDS, DATA and SPECS — never a visual design.** A lower
 *     third here is the two lines of text and nothing else; a quote card is the quote,
 *     who said it and where it came from. No image, no font, no layout, no colour. A
 *     preview frame is a drawing that says it is a drawing, and it never becomes a file.
 *  2. **Derived, not duplicated.** The shot list's rows ARE the script's sections. The
 *     caption draft IS the script's prose, re-chunked. The shorts list IS the sections
 *     already marked. Nothing here is a second copy the writer has to keep in step, so
 *     rewriting the script moves every one of them.
 *  3. **No invented facts (ADR 0004).** The clearest case is captions: real WebVTT and
 *     SRT need real timings, and the studio has no audio. So it produces an UNTIMED
 *     draft and says so in the header, rather than manufacturing timecodes from a
 *     words-per-minute proxy and letting them look like measurements.
 *  4. **Residue-free, like every field beside it.** A row the writer blanked deletes
 *     its key rather than storing empty strings, so a document nobody has opened
 *     Deliverables on carries no `deliverables` key at all.
 *
 * Every function is pure: it returns a NEW record, never mutates its input, and
 * returns the SAME reference on a no-op so a caller can skip a write — the convention
 * `document.ts`, `project.ts` and `packaging.ts` already use.
 */
import {
  type MaterialItem,
  type MaterialPassageLink,
  type RangeAnchor,
  type RangeComment,
  type StudioDocument,
} from './document'
import { reanchorDurableTextRangeAfterEdit, type DurableTextRange } from './textRange'

/* ---- the shot list, as anchored passages -----------------------------------
 *
 * ONE ROW PER WRITER-MARKED PASSAGE, on the durable-range substrate comments, exact
 * links and on-screen text already ride (ADR 0025 addendum, the de-personalization
 * pass's item #4). It is deliberately NOT one row per section any more: a section is a
 * whole outline beat, and no shot-list form the trade actually uses keys a row to it —
 * a camera shot list is one row per SHOT, a two-column AV script one row per
 * SYNCHRONISED MOMENT, a documentary paper edit one row per QUOTE
 * (`research/shot-lists-av-scripts-and-paper-edits.md`). What decides where a row
 * exists is the writer marking the passage it covers, not the studio handing every
 * section a row whether anyone wanted one or not.
 *
 * So a shot row is an ANCHORED record, exactly like a screen note: it carries the
 * passage as `anchor.quote` — never a field, so it cannot drift from the script and it
 * detaches visibly when the line is rewritten (ADR 0019) — and its hand-typed fields
 * say what is seen over that passage and where it comes from. Nothing derives footage
 * from the prose: the studio knows the script and knows nothing about the camera.
 * Zero-to-many per section, read back in script order.
 *
 * DELIVERY is a field ON THE ROW (`FR-U264`, restored by ADR 0058). The trade keys a
 * performance/delivery fact to the ITEM everywhere it is documented — an AV script's
 * audio column belongs to one synchronized moment, a broadcast rundown's PKG/VO/SOT is
 * a property of one story — and no surveyed tool puts an editable mode control in a
 * scene header (`research/shot-lists-av-scripts-and-paper-edits.md`, "Which attributes
 * are per-row and which per-scene"). The ADR 0025 addendum's per-SECTION `deliveries`
 * map was engineering continuity (it preserved the then per-section canvas gutter
 * marker), not a trade claim; with the marker per-passage too (ADR 0058), both reasons
 * point at the row. A record stored under the old map folds forward at READ — see
 * `foldSectionDeliveries` below — so nothing on disk is rewritten until the writer
 * edits (ADR 0037's pattern).
 *
 * The column names are still the trade's, with one trap avoided: "Shot Type" already
 * means CAMERA ANGLE in StudioBinder's own template, so the column that says where the
 * picture comes from is "Footage type". `Visual` is Boords' word; `Source` comes from
 * archival/stock and paper-edit practice; `Notes` is universal.
 */

export interface ShotRow {
  id: string
  /** The passage this shot covers. Carries the quote; detaches visibly (ADR 0019). */
  anchor: RangeAnchor
  /** The picture over this passage, in the writer's words. Boords calls it "Visual". */
  visual: string
  /**
   * Where the picture comes from, as a pack-declared id (`footage.stock`, …). Core
   * never interprets it: the vocabulary is DATA, so a different kind of production
   * declares a different list without touching this file. Empty means unset.
   */
  footageType: string
  /** The specific source — an archive, a stock library, a file, a person. */
  source: string
  /** Anything else the edit needs to know about this row. */
  notes: string
  /**
   * How this passage is performed ("To camera", "Voice-over"), as a pack-declared id
   * (`delivery.voice-over`, …) — `FR-U264`, on the row per ADR 0058 (see the header
   * note above for why the grain is the row). Core never interprets it: the vocabulary
   * is pack DATA, exactly like `footageType`. Absent rather than empty (residue-free,
   * the same rule a term's `ipa` follows).
   */
  delivery?: string
  /** Who speaks these words (ADR 0257 VD-13; `speakers.ts`). Absent when nobody is named. */
  speaker?: string
  createdAt: string // ISO
}

/** The blank hand-typed fields a freshly-marked shot row starts with. (`delivery` is
 *  absent-when-unset, so it is not among them.) */
const EMPTY_SHOT_FIELDS = { visual: '', footageType: '', source: '', notes: '' } as const

export type ShotRowField = 'visual' | 'footageType' | 'source' | 'notes' | 'delivery'

/* ---- on-screen text and quote cards ----------------------------------------
 *
 * ONE anchored record family, two kinds. Both are "words that go on screen, belonging
 * to an exact line of the script", so they share one storage array, one anchor
 * lifecycle and one re-anchoring path — the same durable-range substrate comments and
 * exact Material links already use (ADR 0019, ADR 0020). Their FIELDS and their views
 * differ; their plumbing does not. Duplicating the anchor lifecycle per kind would
 * have been the same code three times and three times the ways to get detachment
 * wrong.
 *
 * The two slots are named `primary` / `secondary` because what they hold depends on
 * the kind, and the pack spec supplies the label the writer actually sees:
 *
 *   lower-third   primary = the NAME          secondary = the ROLE
 *   quote-card    primary = the SPEAKER       secondary = the SOURCE (an override)
 *
 * The ANCHOR is never a field. It is `anchor.quote` — the exact words captured from the
 * script — so it detaches visibly when the line is rewritten (ADR 0019). For a quote
 * card that anchor is a POSITION: it marks WHERE in the script the card appears, not the
 * card's words. The card's own text is `quoteText`, an outside voice's words the writer
 * authors (de-personalization #5, superseding ADR 0032's three-state chooser — ADR 0025's
 * "the quote is never a field" is narrowed to the anchor, which is never a field; what a
 * card PRINTS is now its own field).
 */

export type ScreenNoteKind = 'lower-third' | 'quote-card'

export interface ScreenNote {
  id: string
  kind: ScreenNoteKind
  /** The exact line this belongs to. Carries the quote; detaches visibly (ADR 0019). */
  anchor: RangeAnchor
  /** Lower third: the name. Quote card: the speaker. */
  primary: string
  /**
   * Lower third: the role. Quote card: the source — and there an EMPTY value is not
   * "no source", it means "use the one the script already records" (see
   * `screenNoteSource`). Blanking it therefore returns the card to the attached
   * material rather than silently dropping the attribution.
   */
  secondary: string
  /**
   * QUOTE CARDS ONLY: the words the card SHOWS — an outside voice's own words, which the
   * writer types or copies in from a linked source Material (de-personalization #5,
   * superseding ADR 0032's three-state chooser). Absent is an empty card, residue-free.
   *
   * It is the writer's to author. The studio never fills it from the script, because a
   * quote card citing the script's own narration is nonsense; `anchor.quote` marks WHERE
   * the card appears, never what it says. Copying the source's words in (the "pull") is
   * a one-time copy the writer can then edit — not a live link, so a card cannot silently
   * change under the writer.
   */
  quoteText?: string
  /**
   * AUTHORED HOLD (ADR 0078) — how long this graphic stays up, in seconds, when the writer
   * has set it. A lower third's and a quote card's hold are DESIGN CHOICES, not spoken-time
   * facts: no source ties a graphic's duration to how many words its anchor spans
   * (`preview.ts`'s own note), so the honest model is an authored out, the same shape as
   * `HeldBeat.durationSeconds` (ADR 0017). Absent means "use the pack's declared default
   * hold" (`DeliverablesProfile.defaultGraphicHoldSeconds`), read at preview time — so an
   * unset graphic writes no key at all, residue-free exactly like `delivery?` / `quoteText?`.
   * Applies to BOTH kinds; a lower third and a quote card can each carry one.
   */
  holdSeconds?: number
  createdAt: string // ISO
}

/* ---- pronunciation ---------------------------------------------------------
 *
 * A respelling is for the person reading it aloud; IPA is the precise reference for
 * anyone who reads it. Both are the writer's own; nothing is generated, and no
 * pronunciation is ever guessed from spelling.
 *
 * Transliteration is a THIRD, different thing: the written Latin-letter form of a
 * name (or vice-versa), not a guide to saying it aloud. Confirmed against three
 * standards — the Library of Congress's ALA-LC romanization tables, MARC 21 field
 * 880 ("Alternate Graphic Representation," a name held in two scripts), and BGN/PCGN,
 * which states plainly that transliteration is a written-form mapping and explicitly
 * not a pronunciation guide (`research/transliteration-and-romanization.md`).
 */

export interface PronunciationTerm {
  id: string
  term: string
  /**
   * A plain read-it-like-this respelling, e.g. "chur-NOH-bil". The broadcast trade marks
   * the STRESSED syllable in CAPITALS and hyphenates syllables (BBC Pronunciation Unit,
   * AP; `research/pronunciation-guides.md` §A1/§A3). That caps-for-stress convention is a
   * written HINT only — the studio never parses it, enforces it, or auto-capitalises: a
   * guessed pronunciation is exactly the confident wrong answer this record refuses.
   */
  respelling: string
  /** Optional IPA, for whoever wants the exact form. Absent rather than empty. */
  ipa?: string
  /**
   * Optional Latin-letter written form of the term (or vice-versa) — a romanization,
   * not a pronunciation guide. Absent rather than empty, like `ipa`.
   */
  transliteration?: string
  /**
   * Optional variety/dialect LABEL for this reading — "British", "US", "Indian", or a
   * person's own preferred pronunciation (LEX-027). Free text on purpose, like `ipa`: a
   * variety is an open-ended, growing label the way OED's own regional-pronunciation set
   * is, never a closed enum a product could own (`research/pronunciation-guides.md` §C3).
   * Absent rather than empty.
   */
  variant?: string
  /**
   * Optional first-mention ANCHOR into the script (ADR 0073) — where the pronouncer is
   * shown INLINE, the broadcast/VO trade's at-first-mention convention
   * (`research/pronunciation-guides.md` §A2). A term without one is a standing-list
   * reference only; a term GAINS one when the writer selects its first mention. It rides
   * the same durable `RangeAnchor` substrate a screen note and a shot row use, so it
   * detaches visibly when the line is rewritten (ADR 0019) — and the TERM survives that
   * detach (its content is real, unlike a do-not-translate mark whose whole record IS the
   * anchor). Absent rather than a detached placeholder.
   */
  anchor?: RangeAnchor
}

/* ---- shorts ----------------------------------------------------------------
 *
 * The candidates are the sections the writer already marked (`section.reel === true`
 * — the code id stays `reel`, the writer's word is "Short"). This record adds only the
 * things a marked moment needs before it can be cut. Keyed by section, so unmarking a
 * section leaves its plan harmlessly parked rather than destroying it.
 *
 * FOUR fields, and the last two arrived with ADR 0030 for a researched reason: a
 * short's TITLE is its own, kept apart from the caption the way the destination's own
 * data model keeps them apart, and apart again from the parent video's Packaging
 * titles (ADR 0024); and the COVER LINE is the words saying which moment is the
 * cover, because cover choice is genuinely per-short — but this studio holds words,
 * never pictures (ADR 0025), so what it holds is the decision, not the frame.
 *
 * HASHTAGS ARE DELIBERATELY ABSENT. Every platform researched folds them into the
 * caption itself, so a second field would be a duplicate of what `caption` already
 * carries (ADR 0030).
 */

export interface ShortPlan {
  /** The short's own title — not the video's, and not the description. */
  title: string
  /** How the short opens — its first seconds. */
  hook: string
  /** Which line or moment is the cover, in words. Never an image or a frame number. */
  coverLine: string
  /** The line it is posted with. Hashtags live in here, as they do everywhere else. */
  caption: string
}

export const EMPTY_SHORT_PLAN: ShortPlan = { title: '', hook: '', coverLine: '', caption: '' }

/* ---- the teaser post (ADR 0144) --------------------------------------------
 *
 * The announcement a creator posts BEFORE the episode airs: on YouTube, a Community
 * post — an image plus a caption. Both halves are confirmed real and confirmed
 * UNSTRUCTURED by the platform: YouTube templatizes nothing about the content, so what
 * a pre-production tool can help with is exactly what is written down
 * (`research/episode-teaser-and-announcement-assets.md` §1a, §3).
 *
 * DOCUMENT-LEVEL, not keyed by section, and that is the grain the record itself has: a
 * teaser announces the whole episode, the way `ShortPlan` is one fact about one marked
 * moment. There is exactly one per document.
 *
 * TWO FIELDS, and the boundaries are the ones the research drew:
 *
 *  · `picture` is the SLOT, in words — which still, thumbnail or behind-the-scenes shot
 *    goes in the frame. It is the same rule `ShortPlan.coverLine` already follows: this
 *    studio holds the decision, never the picture (ADR 0025 + the owner directive on
 *    static template frames). It is never a file, a crop or an image.
 *  · `caption` is the post's own words. **The premiere time is typed in HERE** when the
 *    writer wants it announced, because that is what the platform does — a Community
 *    post has no premiere-time field, only caption text (§1a). The structured premiere
 *    date-time itself is a fact about the VIDEO and lives in Packaging
 *    (`packaging.premiereAt`), which this page reads back rather than copying.
 *
 * NOTHING IS DERIVED. The research found no precedent for deriving a teaser's words
 * from the script — a teaser announces the EPISODE, not one passage, so there is no
 * natural source in the manuscript the way a Short's opening line is its own section's
 * first words. The caption is written fresh, which is also what every real creator
 * account of the artifact describes. Deriving one would be inventing a fact (ADR 0004).
 */

export interface TeaserPlan {
  /** Which picture goes in the slot, in words. Never an image, a file or a frame. */
  picture: string
  /** The post's own words. Hashtags and the premiere time both live in here. */
  caption: string
}

export const EMPTY_TEASER_PLAN: TeaserPlan = { picture: '', caption: '' }

/* ---- do-not-translate (LEX-037, ADR 0072) ----------------------------------
 *
 * A passage the writer marks "keep as-is (do not translate)" — a brand, a legal name, a
 * quotation — so it is kept verbatim rather than translated. The web's own convention is
 * to mark a SPAN and keep it verbatim: HTML `translate="no"`, XLIFF `translate="no"`,
 * Weblate's `read-only` segment (target present but non-editable, source shown). Grain is
 * the EXACT PHRASE (owner decision), so it is an ANCHORED record on the same durable-range
 * substrate comments, exact links, screen notes and shot rows already ride: it carries the
 * phrase as `anchor.quote` — never a field, so it cannot drift and it detaches visibly when
 * the line is rewritten (ADR 0019) — and it holds nothing else, because the mark IS the
 * decision. Zero-to-many per section. It is the fifth member of the anchored family and
 * shares every one of that family's lifecycle paths (capture, re-anchor, Cut slice/restore,
 * `.ktb` validation + identity, Duplicate/import remint) rather than a second copy of them.
 */

export interface DoNotTranslate {
  id: string
  /** The exact phrase to keep verbatim. Carries the quote; detaches visibly (ADR 0019). */
  anchor: RangeAnchor
  createdAt: string // ISO
}

/* ---- the record ----------------------------------------------------------- */

export interface Deliverables {
  /** Shot rows, anchored to the passage each covers, in script order (ADR 0025 addendum).
   *  Each row carries its own `delivery` (`FR-U264`, ADR 0058) — the per-section
   *  `deliveries` map this record held between the ADR 0025 addendum and ADR 0058 is
   *  GONE from the live shape and folds onto the rows at read (`foldSectionDeliveries`). */
  shots?: ShotRow[]
  /** On-screen text and quote cards, in the order they were added. */
  screenNotes?: ScreenNote[]
  terms?: PronunciationTerm[]
  /** Hook and caption per marked short candidate, keyed by section. */
  shorts?: Record<string, ShortPlan>
  /** The one teaser post for this episode — the picture slot and the caption (ADR 0144).
   *  Absent, never blank: a document nobody has written a teaser on carries no key. */
  teaser?: TeaserPlan
  /** Passages marked "keep as-is (do not translate)", anchored to the phrase each covers,
   *  in the order they were added (LEX-037, ADR 0072). The fifth anchored kind. */
  doNotTranslate?: DoNotTranslate[]
}

const EMPTY: Deliverables = {}

function readText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/**
 * Shot rows, read as an ANCHORED array (ADR 0025 addendum) — the same shape and the
 * same tolerance `readScreenNotes` uses. A legacy per-SECTION `shots` object (a keyed
 * map, from before this addendum) is NOT an array, so it reads as no shots — there is
 * no legacy shot data to fold (the addendum's own record of the removed
 * `foldLegacyShotMap`), only tolerance so a stray old field can never crash a document.
 */
function readShots(value: unknown): ShotRow[] | undefined {
  if (!Array.isArray(value)) return undefined
  const seen = new Set<string>()
  const rows: ShotRow[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue
    if (!isAnchor(raw.anchor) || seen.has(raw.anchor.id)) continue
    seen.add(raw.id)
    seen.add(raw.anchor.id)
    const row: ShotRow = {
      id: raw.id,
      anchor: structuredClone(raw.anchor),
      visual: readText(raw.visual),
      footageType: readText(raw.footageType),
      source: readText(raw.source),
      notes: readText(raw.notes),
      createdAt: readText(raw.createdAt),
    }
    // Residue-free like it is written: only a non-blank id lands on the row.
    const delivery = readText(raw.delivery).trim()
    if (delivery) row.delivery = delivery
    const speaker = readText(raw.speaker).trim()
    if (speaker) row.speaker = speaker
    rows.push(row)
  }
  return rows.length > 0 ? rows : undefined
}

/** The old per-section delivery map — a keyed table of non-blank id strings. Read only
 *  so `foldSectionDeliveries` can interpret it; the live record never carries it. */
function readDeliveries(value: unknown): Record<string, string> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined
  const out: Record<string, string> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (!key.trim()) continue
    const id = readText(item).trim()
    if (id) out[key] = id
  }
  return Object.keys(out).length > 0 ? out : undefined
}

/**
 * THE READ-TIME FOLD for the old per-section delivery map (ADR 0058, by ADR 0037's
 * pattern). Between the ADR 0025 addendum and ADR 0058 the record kept delivery once
 * per SECTION (`deliveries: Record<sectionId, string>`); the live shape keeps it on
 * the ROW. "This section performs as X" means its marked passages perform as X, so a
 * stored map's value is read onto that section's rows that lack their own — a lossless
 * interpretation, applied at READ so nothing on disk is rewritten until the writer
 * edits (the `resolveProjectBrief` shape: a function, never a pass over the store).
 * A row's own value always wins. A section value with no rows to land on has no
 * per-row meaning and is not carried — stated here rather than hidden. Returns the
 * same reference when there is nothing to fold, so a caller can skip a write.
 */
export function foldSectionDeliveries(rows: ShotRow[], rawDeliveries: unknown): ShotRow[] {
  const map = readDeliveries(rawDeliveries)
  if (!map) return rows
  let changed = false
  const next = rows.map((row) => {
    if (row.delivery) return row
    const delivery = map[row.anchor.sectionId]
    if (!delivery) return row
    changed = true
    return { ...row, delivery }
  })
  return changed ? next : rows
}

function readShortPlan(value: unknown): ShortPlan | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Record<string, unknown>
  // A plan written before ADR 0030 has no `title` and no `coverLine`; both read as
  // blank, which is exactly "unset", so an older document reads forward unchanged.
  const plan: ShortPlan = {
    title: readText(raw.title),
    hook: readText(raw.hook),
    coverLine: readText(raw.coverLine),
    caption: readText(raw.caption),
  }
  return isBlankShortPlan(plan) ? null : plan
}

/** The teaser post, read with the same tolerance and the same residue rule (ADR 0144). */
function readTeaser(value: unknown): TeaserPlan | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Record<string, unknown>
  const plan: TeaserPlan = { picture: readText(raw.picture), caption: readText(raw.caption) }
  return isBlankTeaserPlan(plan) ? null : plan
}

function readKeyed<T>(value: unknown, read: (item: unknown) => T | null): Record<string, T> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined
  const out: Record<string, T> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (!key.trim()) continue
    const parsed = read(item)
    if (parsed) out[key] = parsed
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function isAnchor(value: unknown): value is RangeAnchor {
  if (typeof value !== 'object' || value === null) return false
  const raw = value as Partial<RangeAnchor>
  return (
    typeof raw.id === 'string' && raw.id.length > 0 &&
    typeof raw.sectionId === 'string' && raw.sectionId.length > 0 &&
    typeof raw.start === 'number' && typeof raw.end === 'number' &&
    typeof raw.quote === 'string' &&
    (raw.state === 'attached' || raw.state === 'detached')
  )
}

/**
 * Do-not-translate marks, read as an ANCHORED array (LEX-037) — the same shape and the
 * same tolerance `readShots`/`readScreenNotes` use. A non-array reads as none; a record
 * with no valid anchor, a blank id, or an id already seen (its own or its anchor's) is
 * skipped rather than throwing, so a damaged field can never be the reason a document
 * will not open.
 */
function readDoNotTranslate(value: unknown): DoNotTranslate[] | undefined {
  if (!Array.isArray(value)) return undefined
  const seen = new Set<string>()
  const marks: DoNotTranslate[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue
    if (!isAnchor(raw.anchor) || seen.has(raw.anchor.id)) continue
    seen.add(raw.id)
    seen.add(raw.anchor.id)
    marks.push({
      id: raw.id,
      anchor: structuredClone(raw.anchor),
      createdAt: readText(raw.createdAt),
    })
  }
  return marks.length > 0 ? marks : undefined
}

function readScreenNotes(value: unknown): ScreenNote[] | undefined {
  if (!Array.isArray(value)) return undefined
  const seen = new Set<string>()
  const notes: ScreenNote[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const raw = item as Record<string, unknown>
    const kind = raw.kind
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue
    if (kind !== 'lower-third' && kind !== 'quote-card') continue
    if (!isAnchor(raw.anchor)) continue
    seen.add(raw.id)
    const note: ScreenNote = {
      id: raw.id,
      kind,
      anchor: structuredClone(raw.anchor),
      primary: readText(raw.primary),
      secondary: readText(raw.secondary),
      createdAt: readText(raw.createdAt),
    }
    // The card's authored text, read TOLERANTLY like everything else here: an unknown
    // value is simply an empty card rather than a reason a document will not open. It is
    // quote-card-only, so a lower third carrying it is read past. A card saved under
    // ADR 0032's three-state chooser folds forward by this same read: its old `quoteFrom`
    // key is ignored (the chooser is gone), and only a card whose writer had typed their
    // own words (`quoteText`) carries text forward — a card that merely SHOWED the script's
    // or the source's words had authored none, so it reads as an empty card the writer
    // now fills, which is exactly what the reframe means (de-personalization #5).
    if (kind === 'quote-card') {
      const quoteText = readText(raw.quoteText)
      if (quoteText) note.quoteText = quoteText
    }
    // The authored hold (ADR 0078), read tolerantly like every other optional field: only a
    // finite POSITIVE number lands, so a damaged or absent value is simply "use the pack
    // default" rather than a reason a document will not open. Applies to both kinds.
    if (typeof raw.holdSeconds === 'number' && Number.isFinite(raw.holdSeconds) && raw.holdSeconds > 0) {
      note.holdSeconds = raw.holdSeconds
    }
    notes.push(note)
  }
  return notes.length > 0 ? notes : undefined
}

function readTerms(value: unknown): PronunciationTerm[] | undefined {
  if (!Array.isArray(value)) return undefined
  const seen = new Set<string>()
  const terms: PronunciationTerm[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue
    seen.add(raw.id)
    const term: PronunciationTerm = {
      id: raw.id,
      term: readText(raw.term),
      respelling: readText(raw.respelling),
    }
    const ipa = readText(raw.ipa).trim()
    if (ipa) term.ipa = ipa
    const transliteration = readText(raw.transliteration).trim()
    if (transliteration) term.transliteration = transliteration
    const variant = readText(raw.variant).trim()
    if (variant) term.variant = variant
    // The first-mention anchor (ADR 0073), read with the same tolerance the anchored
    // family uses (`readDoNotTranslate`): a term with a damaged or duplicate anchor reads
    // as an UNANCHORED term rather than a reason the document will not open. The anchor's
    // own id is deduped against every id already seen, exactly like a screen note's.
    if (isAnchor(raw.anchor) && !seen.has(raw.anchor.id)) {
      seen.add(raw.anchor.id)
      term.anchor = structuredClone(raw.anchor)
    }
    // A BLANK term is kept, unlike a blank shot row. The difference is who created it:
    // every section has a shot row whether anyone wanted one or not, so an empty one is
    // residue — while a pronunciation row exists only because the writer pressed "Add",
    // and dropping it here would delete the row out from under the cursor before the
    // first keystroke landed in it. (The same trap the fixed packaging option ids
    // avoid, ADR 0024.)
    terms.push(term)
  }
  return terms.length > 0 ? terms : undefined
}

/**
 * The document's deliverables, or an empty record when it has none.
 *
 * TOLERANT on purpose, exactly like `packagingOf`: a document written before this
 * existed has no field, and a damaged field reads as far as it can rather than
 * throwing. Deliverables must never be the reason a document will not open.
 */
export function deliverablesOf(doc: { deliverables?: unknown }): Deliverables {
  const raw = doc.deliverables
  if (typeof raw !== 'object' || raw === null) return EMPTY
  const value = raw as Record<string, unknown>
  const next: Deliverables = {}
  const shots = readShots(value.shots)
  // A record stored before ADR 0058 kept delivery per section; the fold reads it onto
  // the rows (see `foldSectionDeliveries`) and the map itself is never carried live.
  if (shots) next.shots = foldSectionDeliveries(shots, value.deliveries)
  const screenNotes = readScreenNotes(value.screenNotes)
  if (screenNotes) next.screenNotes = screenNotes
  const terms = readTerms(value.terms)
  if (terms) next.terms = terms
  const shorts = readKeyed(value.shorts, readShortPlan)
  if (shorts) next.shorts = shorts
  const teaser = readTeaser(value.teaser)
  if (teaser) next.teaser = teaser
  const doNotTranslate = readDoNotTranslate(value.doNotTranslate)
  if (doNotTranslate) next.doNotTranslate = doNotTranslate
  return next
}

export function isBlankShortPlan(plan: ShortPlan): boolean {
  return (
    plan.title.trim() === '' && plan.hook.trim() === '' &&
    plan.coverLine.trim() === '' && plan.caption.trim() === ''
  )
}

/** True when neither half of the teaser has been written (ADR 0144). */
export function isBlankTeaserPlan(plan: TeaserPlan): boolean {
  return plan.picture.trim() === '' && plan.caption.trim() === ''
}

export function isBlankTerm(term: PronunciationTerm): boolean {
  return (
    term.term.trim() === '' &&
    term.respelling.trim() === '' &&
    !term.ipa?.trim() &&
    !term.transliteration?.trim()
  )
}

/** True when nothing has been written into the deliverables record yet. */
export function isDeliverablesEmpty(deliverables: Deliverables): boolean {
  return (
    deliverables.shots === undefined &&
    deliverables.screenNotes === undefined &&
    deliverables.terms === undefined &&
    deliverables.shorts === undefined &&
    deliverables.teaser === undefined &&
    deliverables.doNotTranslate === undefined
  )
}

/* ---- writing the record ---------------------------------------------------- */

/**
 * Drop a key whose map has gone empty, so a record the writer has emptied leaves no
 * `shorts: {}` behind. The `delete` is on a fresh copy, never on the input.
 */
function withKeyed<K extends 'shorts'>(
  deliverables: Deliverables,
  key: K,
  map: Record<string, Deliverables[K] extends Record<string, infer V> | undefined ? V : never>,
): Deliverables {
  const next: Deliverables = { ...deliverables }
  if (Object.keys(map).length > 0) next[key] = map as Deliverables[K]
  else delete next[key]
  return next
}

/* ---- shot rows: the per-passage fields, delivery among them (ADR 0058) ------ */

/** Patch one field of one shot row, by its own id. A blank-fielded row is KEPT — its
 * anchor is the writer's mark, so unlike the old per-section rows it is not residue.
 * `delivery` is the one residue-free field: a blank value deletes its key (the same
 * rule a term's `ipa` follows), because absent is what "unset" means there. */
export function setShotRowField(
  deliverables: Deliverables,
  rowId: string,
  field: ShotRowField,
  value: string,
): Deliverables {
  const rows = deliverables.shots ?? []
  const index = rows.findIndex((row) => row.id === rowId)
  const current = rows[index]
  if (!current) return deliverables
  if (field === 'delivery') {
    const delivery = value.trim()
    if ((current.delivery ?? '') === delivery) return deliverables
    const next: ShotRow = { ...current }
    if (delivery) next.delivery = delivery
    else delete next.delivery
    const list = [...rows]
    list[index] = next
    return { ...deliverables, shots: list }
  }
  if (current[field] === value) return deliverables
  const list = [...rows]
  list[index] = { ...current, [field]: value }
  return { ...deliverables, shots: list }
}

/** This section's short plan, or an empty one. */
export function shortPlanFor(deliverables: Deliverables, sectionId: string): ShortPlan {
  return deliverables.shorts?.[sectionId] ?? EMPTY_SHORT_PLAN
}

export function setShortPlanField(
  deliverables: Deliverables,
  sectionId: string,
  field: keyof ShortPlan,
  value: string,
): Deliverables {
  const current = shortPlanFor(deliverables, sectionId)
  if (current[field] === value) return deliverables
  const plan: ShortPlan = { ...current, [field]: value }
  const map = { ...(deliverables.shorts ?? {}) }
  if (isBlankShortPlan(plan)) delete map[sectionId]
  else map[sectionId] = plan
  return withKeyed(deliverables, 'shorts', map)
}

/* ---- the teaser post (ADR 0144) -------------------------------------------- */

/** This document's teaser post, or a blank one. */
export function teaserPlanOf(deliverables: Deliverables): TeaserPlan {
  return deliverables.teaser ?? EMPTY_TEASER_PLAN
}

/**
 * Rewrite one half of the teaser. Residue-free like every field beside it: blanking
 * both halves DELETES the key rather than storing two empty strings, so a document
 * nobody has written a teaser on carries nothing.
 */
export function setTeaserField(
  deliverables: Deliverables,
  field: keyof TeaserPlan,
  value: string,
): Deliverables {
  const current = teaserPlanOf(deliverables)
  if (current[field] === value) return deliverables
  const plan: TeaserPlan = { ...current, [field]: value }
  const next: Deliverables = { ...deliverables }
  if (isBlankTeaserPlan(plan)) delete next.teaser
  else next.teaser = plan
  return next
}

/* ---- pronunciation list ---------------------------------------------------- */

export function addPronunciationTerm(deliverables: Deliverables, id: string): Deliverables {
  if (!id.trim() || (deliverables.terms ?? []).some((term) => term.id === id)) return deliverables
  return { ...deliverables, terms: [...(deliverables.terms ?? []), { id, term: '', respelling: '' }] }
}

export function setPronunciationField(
  deliverables: Deliverables,
  id: string,
  field: 'term' | 'respelling' | 'ipa' | 'transliteration' | 'variant',
  value: string,
): Deliverables {
  const terms = deliverables.terms ?? []
  const index = terms.findIndex((term) => term.id === id)
  if (index === -1) return deliverables
  const current = terms[index]
  if (!current) return deliverables
  const next: PronunciationTerm = { ...current }
  if (field === 'ipa' || field === 'transliteration' || field === 'variant') {
    if ((current[field] ?? '') === value) return deliverables
    // Residue-free: an emptied field loses its key rather than storing "" (the `ipa` rule).
    if (value.trim()) next[field] = value
    else delete next[field]
  } else {
    if (current[field] === value) return deliverables
    next[field] = value
  }
  const list = [...terms]
  list[index] = next
  return { ...deliverables, terms: list }
}

/**
 * Remove one term. Unlike a packaging candidate — which is a rejected idea worth
 * keeping — a pronunciation row is a plain list entry with nothing to preserve, so
 * removing it is ordinary and undoable through the provider's own ledger.
 */
export function removePronunciationTerm(deliverables: Deliverables, id: string): Deliverables {
  const terms = deliverables.terms ?? []
  if (!terms.some((term) => term.id === id)) return deliverables
  const next: Deliverables = { ...deliverables }
  const remaining = terms.filter((term) => term.id !== id)
  if (remaining.length > 0) next.terms = remaining
  else delete next.terms
  return next
}

/* ---- pronunciation anchoring (ADR 0073) ------------------------------------
 *
 * A pronunciation term GAINS a first-mention anchor when the writer selects its mention in
 * the script — the broadcast/VO at-first-mention convention (`research/pronunciation-
 * guides.md` §A2). The anchor rides the SAME durable-range substrate a screen note and a
 * shot row use, so capture, re-anchor and detach are the family's own moves; the capture
 * itself happens in `document.ts` (`createPronunciationAnchor`), through the one shared
 * `captureDurableTextRange`.
 *
 * The one place a pronunciation term differs from the do-not-translate mark: the mark IS
 * its anchor (nothing survives a detach), while a term has real content — `term`,
 * `respelling`, `variant` — that outlives its anchor. So a REWRITE of the anchored line
 * detaches the anchor but keeps the term in the standing list (`reanchorPronunciationTerms`
 * below). A CUT of the whole section is different: the anchored term travels with the cut
 * exactly like every other anchored deliverable (`removePronunciationTermsForSection` +
 * the slice/restore below), so a removed section leaves no term anchored to words that are
 * no longer there — and a restore brings the term and its anchor back together.
 */

export interface PronunciationAnchorStamp {
  termId: string
  anchorId: string
  now: string
}

/** A new pronunciation term over an already-captured durable range, pre-filled with the
 *  selected words as the term (the respelling is the writer's to add). */
export function makeAnchoredPronunciationTerm(
  sectionId: string,
  stamp: PronunciationAnchorStamp,
  captured: DurableTextRange,
): PronunciationTerm {
  return {
    id: stamp.termId,
    term: captured.quote.trim(),
    respelling: '',
    anchor: { ...captured, sectionId },
  }
}

/** Append an anchored term, refusing a duplicate term id or a duplicate anchor id (its own
 *  or any other term's). Same reference on refusal. */
export function addAnchoredPronunciationTerm(
  deliverables: Deliverables,
  term: PronunciationTerm,
): Deliverables {
  const terms = deliverables.terms ?? []
  const ids = new Set(terms.flatMap((item) => (item.anchor ? [item.id, item.anchor.id] : [item.id])))
  if (ids.has(term.id) || (term.anchor && ids.has(term.anchor.id))) return deliverables
  return { ...deliverables, terms: [...terms, term] }
}

export const pronunciationTermsForSection = (
  deliverables: Deliverables,
  sectionId: string,
): PronunciationTerm[] =>
  (deliverables.terms ?? []).filter((term) => term.anchor?.sectionId === sectionId)

/** Re-anchor every anchored term in one section against its new body — the screen-note
 *  move, so it detaches when a comment would. The TERM is kept; only its anchor changes
 *  (or becomes detached), because a term's content survives its anchor (ADR 0073).
 *  `previousBody` (only the `updateSection` funnel has it) keeps text typed at the word's
 *  edge outside it, as for every record about words (ADR 0245 §2). An edit INSIDE the word
 *  is not remapped (`inside: 'exact'`): the anchor marks one word's first mention, so a
 *  changed word detaches it. */
export function reanchorPronunciationTerms(
  deliverables: Deliverables,
  sectionId: string,
  nextBody: string,
  previousBody?: string,
): Deliverables {
  const terms = deliverables.terms
  if (!terms) return deliverables
  let changed = false
  const list = terms.map((term) => {
    if (term.anchor?.sectionId !== sectionId) return term
    const anchor: RangeAnchor = {
      ...reanchorDurableTextRangeAfterEdit(term.anchor, previousBody, nextBody, { inside: 'exact' }),
      sectionId,
    }
    if (JSON.stringify(anchor) === JSON.stringify(term.anchor)) return term
    changed = true
    return { ...term, anchor }
  })
  return changed ? { ...deliverables, terms: list } : deliverables
}

/** Drop the anchor from one term, keeping the term (ADR 0073) — the writer un-places a
 *  first mention without losing the respelling they wrote. Same reference when the term is
 *  missing or already unanchored. */
export function clearPronunciationAnchor(deliverables: Deliverables, termId: string): Deliverables {
  const terms = deliverables.terms ?? []
  const index = terms.findIndex((term) => term.id === termId)
  if (index === -1 || !terms[index]?.anchor) return deliverables
  const list = [...terms]
  const { anchor: _anchor, ...rest } = terms[index] as PronunciationTerm & { anchor: RangeAnchor }
  list[index] = rest
  return { ...deliverables, terms: list }
}

/** Drop every anchored term belonging to a section — the move a Cut makes (ADR 0073).
 *  Unanchored, document-wide terms are never touched. */
export function removePronunciationTermsForSection(
  deliverables: Deliverables,
  sectionId: string,
): Deliverables {
  const terms = deliverables.terms ?? []
  const remaining = terms.filter((term) => term.anchor?.sectionId !== sectionId)
  if (remaining.length === terms.length) return deliverables
  const next: Deliverables = { ...deliverables }
  if (remaining.length > 0) next.terms = remaining
  else delete next.terms
  return next
}

/* ---- shot rows: add, remove, re-anchor -------------------------------------
 *
 * A shot row is anchored exactly like a screen note, so these are its screen-note
 * siblings and detach by identical rules. The CAPTURE happens in `document.ts`
 * (`createShotRow`), through the same one `captureDurableTextRange` implementation.
 */

export interface ShotRowStamp {
  rowId: string
  anchorId: string
  now: string
}

/** A blank-fielded shot row over an already-captured durable range. */
export function makeShotRow(
  sectionId: string,
  stamp: ShotRowStamp,
  captured: DurableTextRange,
): ShotRow {
  return {
    id: stamp.rowId,
    anchor: { ...captured, sectionId },
    ...EMPTY_SHOT_FIELDS,
    createdAt: stamp.now,
  }
}

/** Append a shot row, refusing a duplicate row or anchor id. Same reference on refusal. */
export function addShotRow(deliverables: Deliverables, row: ShotRow): Deliverables {
  const rows = deliverables.shots ?? []
  const ids = new Set(rows.flatMap((item) => [item.id, item.anchor.id]))
  if (ids.has(row.id) || ids.has(row.anchor.id)) return deliverables
  return { ...deliverables, shots: [...rows, row] }
}

export function removeShotRow(deliverables: Deliverables, id: string): Deliverables {
  const rows = deliverables.shots ?? []
  if (!rows.some((row) => row.id === id)) return deliverables
  const next: Deliverables = { ...deliverables }
  const remaining = rows.filter((row) => row.id !== id)
  if (remaining.length > 0) next.shots = remaining
  else delete next.shots
  return next
}

export const shotRowsForSection = (
  deliverables: Deliverables,
  sectionId: string,
): ShotRow[] => (deliverables.shots ?? []).filter((row) => row.anchor.sectionId === sectionId)

/** Re-anchor every shot row in one section against its new body — the screen-note move.
 *  `previousBody` (only the `updateSection` funnel has it) keeps text typed at the row's edge
 *  outside it (ADR 0245 §2) and remaps an edit inside it (ADR 0139 addendum). */
export function reanchorShotRows(deliverables: Deliverables, sectionId: string, nextBody: string, previousBody?: string): Deliverables {
  const rows = deliverables.shots
  if (!rows) return deliverables
  let changed = false
  const list = rows.map((row) => {
    if (row.anchor.sectionId !== sectionId) return row
    const anchor: RangeAnchor = { ...reanchorDurableTextRangeAfterEdit(row.anchor, previousBody, nextBody), sectionId }
    if (JSON.stringify(anchor) === JSON.stringify(row.anchor)) return row
    changed = true
    return { ...row, anchor }
  })
  return changed ? { ...deliverables, shots: list } : deliverables
}

/** Drop every shot row belonging to a section — the move a Cut makes. */
export function removeShotRowsForSection(deliverables: Deliverables, sectionId: string): Deliverables {
  const rows = deliverables.shots ?? []
  const remaining = rows.filter((row) => row.anchor.sectionId !== sectionId)
  if (remaining.length === rows.length) return deliverables
  const next: Deliverables = { ...deliverables }
  if (remaining.length > 0) next.shots = remaining
  else delete next.shots
  return next
}

/* ---- do-not-translate: add, remove, re-anchor (LEX-037) --------------------
 *
 * A do-not-translate mark is anchored exactly like a shot row and a screen note, so these
 * are its siblings and detach by identical rules. The CAPTURE happens in `document.ts`
 * (`createDoNotTranslate`), through the same one `captureDurableTextRange` implementation.
 * There are no hand-typed fields: the mark carries only its anchor, so it is never blank
 * and never residue.
 */

export interface DoNotTranslateStamp {
  markId: string
  anchorId: string
  now: string
}

/** A do-not-translate mark over an already-captured durable range. */
export function makeDoNotTranslate(
  sectionId: string,
  stamp: DoNotTranslateStamp,
  captured: DurableTextRange,
): DoNotTranslate {
  return {
    id: stamp.markId,
    anchor: { ...captured, sectionId },
    createdAt: stamp.now,
  }
}

/** Append a mark, refusing a duplicate mark or anchor id. Same reference on refusal. */
export function addDoNotTranslate(deliverables: Deliverables, mark: DoNotTranslate): Deliverables {
  const marks = deliverables.doNotTranslate ?? []
  const ids = new Set(marks.flatMap((item) => [item.id, item.anchor.id]))
  if (ids.has(mark.id) || ids.has(mark.anchor.id)) return deliverables
  return { ...deliverables, doNotTranslate: [...marks, mark] }
}

export function removeDoNotTranslate(deliverables: Deliverables, id: string): Deliverables {
  const marks = deliverables.doNotTranslate ?? []
  if (!marks.some((mark) => mark.id === id)) return deliverables
  const next: Deliverables = { ...deliverables }
  const remaining = marks.filter((mark) => mark.id !== id)
  if (remaining.length > 0) next.doNotTranslate = remaining
  else delete next.doNotTranslate
  return next
}

export const doNotTranslateForSection = (
  deliverables: Deliverables,
  sectionId: string,
): DoNotTranslate[] => (deliverables.doNotTranslate ?? []).filter((mark) => mark.anchor.sectionId === sectionId)

/** Re-anchor every do-not-translate mark in one section against its new body — the
 *  screen-note move, through the same substrate, so it detaches when a comment would and
 *  keeps text typed at its edge outside as a comment does (`previousBody`, ADR 0245 §2). */
export function reanchorDoNotTranslate(deliverables: Deliverables, sectionId: string, nextBody: string, previousBody?: string): Deliverables {
  const marks = deliverables.doNotTranslate
  if (!marks) return deliverables
  let changed = false
  const list = marks.map((mark) => {
    if (mark.anchor.sectionId !== sectionId) return mark
    const anchor: RangeAnchor = { ...reanchorDurableTextRangeAfterEdit(mark.anchor, previousBody, nextBody), sectionId }
    if (JSON.stringify(anchor) === JSON.stringify(mark.anchor)) return mark
    changed = true
    return { ...mark, anchor }
  })
  return changed ? { ...deliverables, doNotTranslate: list } : deliverables
}

/** Drop every do-not-translate mark belonging to a section — the move a Cut makes. */
export function removeDoNotTranslateForSection(deliverables: Deliverables, sectionId: string): Deliverables {
  const marks = deliverables.doNotTranslate ?? []
  const remaining = marks.filter((mark) => mark.anchor.sectionId !== sectionId)
  if (remaining.length === marks.length) return deliverables
  const next: Deliverables = { ...deliverables }
  if (remaining.length > 0) next.doNotTranslate = remaining
  else delete next.doNotTranslate
  return next
}

/* ---- screen notes: add, edit, remove, re-anchor ----------------------------- */

export interface ScreenNoteStamp {
  noteId: string
  anchorId: string
  now: string
}

/**
 * A screen note over an already-captured durable range. The CAPTURE happens in
 * `document.ts` (`createScreenNote`), through the same one implementation comments and
 * exact links use — which is what keeps all three detaching by identical rules rather
 * than by three similar-looking copies.
 */
export function makeScreenNote(
  sectionId: string,
  kind: ScreenNoteKind,
  stamp: ScreenNoteStamp,
  captured: DurableTextRange,
): ScreenNote {
  return {
    id: stamp.noteId,
    kind,
    anchor: { ...captured, sectionId },
    primary: '',
    secondary: '',
    createdAt: stamp.now,
  }
}

/** Append a note, refusing a duplicate note or anchor id. Same reference on refusal. */
export function addScreenNote(deliverables: Deliverables, note: ScreenNote): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const ids = new Set(notes.flatMap((item) => [item.id, item.anchor.id]))
  if (ids.has(note.id) || ids.has(note.anchor.id)) return deliverables
  return { ...deliverables, screenNotes: [...notes, note] }
}

export function setScreenNoteField(
  deliverables: Deliverables,
  id: string,
  field: 'primary' | 'secondary' | 'quoteText',
  value: string,
): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const index = notes.findIndex((note) => note.id === id)
  const current = notes[index]
  if (!current) return deliverables
  if (field === 'quoteText') return setQuoteText(deliverables, notes, index, current, value)
  if (current[field] === value) return deliverables
  const list = [...notes]
  list[index] = { ...current, [field]: value }
  return { ...deliverables, screenNotes: list }
}

/**
 * The card's authored text (de-personalization #5, superseding ADR 0032). Residue-free:
 * blanking it deletes the key rather than storing `''`. The writer types it directly, or
 * the "pull" copies a linked source's words in — either way it is the writer's own field
 * and the studio never rewrites it.
 */
function setQuoteText(
  deliverables: Deliverables,
  notes: readonly ScreenNote[],
  index: number,
  current: ScreenNote,
  value: string,
): Deliverables {
  if ((current.quoteText ?? '') === value) return deliverables
  const next: ScreenNote = { ...current }
  if (value) next.quoteText = value
  else delete next.quoteText
  const list = [...notes]
  list[index] = next
  return { ...deliverables, screenNotes: list }
}

/**
 * Set (or clear) a screen note's AUTHORED HOLD (ADR 0078) — a numeric field, so it has its
 * own setter rather than riding `setScreenNoteField`'s string union, the same way a held
 * beat's `durationSeconds` is set apart from its text. Residue-free: `null`, or any value
 * that is not a finite positive number, DELETES the key so the graphic falls back to the
 * pack's declared default hold; only a real positive duration is stored. Same reference on
 * a no-op, like every writer here.
 */
export function setScreenNoteHold(
  deliverables: Deliverables,
  id: string,
  holdSeconds: number | null,
): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const index = notes.findIndex((note) => note.id === id)
  const current = notes[index]
  if (!current) return deliverables
  const valid = holdSeconds !== null && Number.isFinite(holdSeconds) && holdSeconds > 0
  if ((current.holdSeconds ?? null) === (valid ? holdSeconds : null)) return deliverables
  const next: ScreenNote = { ...current }
  if (valid) next.holdSeconds = holdSeconds as number
  else delete next.holdSeconds
  const list = [...notes]
  list[index] = next
  return { ...deliverables, screenNotes: list }
}

export function removeScreenNote(deliverables: Deliverables, id: string): Deliverables {
  const notes = deliverables.screenNotes ?? []
  if (!notes.some((note) => note.id === id)) return deliverables
  const next: Deliverables = { ...deliverables }
  const remaining = notes.filter((note) => note.id !== id)
  if (remaining.length > 0) next.screenNotes = remaining
  else delete next.screenNotes
  return next
}

export const screenNotesOfKind = (
  deliverables: Deliverables,
  kind: ScreenNoteKind,
): ScreenNote[] => (deliverables.screenNotes ?? []).filter((note) => note.kind === kind)

export const screenNotesForSection = (
  deliverables: Deliverables,
  sectionId: string,
): ScreenNote[] => (deliverables.screenNotes ?? []).filter((note) => note.anchor.sectionId === sectionId)

/**
 * Re-anchor every screen note in one section against the section's new body — the
 * same move `reanchorCommentsForSection` makes, through the same substrate, so a
 * screen note detaches under exactly the conditions a comment does.
 */
export function reanchorScreenNotes(deliverables: Deliverables, sectionId: string, nextBody: string, previousBody?: string): Deliverables {
  const notes = deliverables.screenNotes
  if (!notes) return deliverables
  let changed = false
  const list = notes.map((note) => {
    if (note.anchor.sectionId !== sectionId) return note
    const anchor: RangeAnchor = { ...reanchorDurableTextRangeAfterEdit(note.anchor, previousBody, nextBody), sectionId }
    if (JSON.stringify(anchor) === JSON.stringify(note.anchor)) return note
    changed = true
    return { ...note, anchor }
  })
  return changed ? { ...deliverables, screenNotes: list } : deliverables
}

/** Drop every screen note belonging to a section — the move a Cut makes. */
export function removeScreenNotesForSection(deliverables: Deliverables, sectionId: string): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const remaining = notes.filter((note) => note.anchor.sectionId !== sectionId)
  if (remaining.length === notes.length) return deliverables
  const next: Deliverables = { ...deliverables }
  if (remaining.length > 0) next.screenNotes = remaining
  else delete next.screenNotes
  return next
}

/**
 * Everything the record holds FOR one section, as a record of its own — the slice a
 * Cut keeps so that restoring the section brings its shot row, its short plan and its
 * on-screen text back with it. Empty when the section has nothing.
 */
export function sliceDeliverablesForSection(
  deliverables: Deliverables,
  sectionId: string,
): Deliverables {
  const slice: Deliverables = {}
  const notes = screenNotesForSection(deliverables, sectionId)
  if (notes.length > 0) slice.screenNotes = structuredClone(notes)
  // A row carries its own `delivery` (ADR 0058), so the slice needs no separate
  // delivery entry — the cut rows travel whole.
  const shots = shotRowsForSection(deliverables, sectionId)
  if (shots.length > 0) slice.shots = structuredClone(shots)
  const dnt = doNotTranslateForSection(deliverables, sectionId)
  if (dnt.length > 0) slice.doNotTranslate = structuredClone(dnt)
  // Anchored pronunciation terms travel with the cut (ADR 0073) — only the terms whose
  // first mention is IN this section; unanchored, document-wide terms never leave the list.
  const anchoredTerms = pronunciationTermsForSection(deliverables, sectionId)
  if (anchoredTerms.length > 0) slice.terms = structuredClone(anchoredTerms)
  const short = deliverables.shorts?.[sectionId]
  if (short) slice.shorts = { [sectionId]: { ...short } }
  return slice
}

/**
 * Put a Cut's slice back, refusing rather than half-applying when any identity in it
 * already exists — the same all-or-nothing rule `restoreRangeComments` follows, so a
 * conflicting restore leaves the document exactly as it was and the caller can say so.
 */
export function restoreDeliverablesForSection(
  deliverables: Deliverables,
  sectionId: string,
  slice: Deliverables,
): Deliverables {
  if (isDeliverablesEmpty(slice)) return deliverables
  // The anchored records (screen notes AND shot rows) are restored all-or-nothing on any
  // id clash, the `restoreRangeComments` rule, so a conflicting restore changes nothing.
  const notes = slice.screenNotes ?? []
  // The Cuts tray PERSISTS (localStorage), so a slice stored before ADR 0058 can still
  // carry the old per-section `deliveries` map. Fold it onto the slice's own rows,
  // exactly as `deliverablesOf` folds a stored document — an old cut restores with its
  // delivery on the rows, losslessly, and the map itself is never carried forward.
  const shots = foldSectionDeliveries(
    slice.shots ?? [],
    (slice as { deliveries?: unknown }).deliveries,
  )
  const dnt = slice.doNotTranslate ?? []
  // The slice's pronunciation terms are anchored ones (ADR 0073); an unanchored term is
  // never sliced. They restore all-or-nothing on any id clash, the family's own rule.
  const anchoredTerms = (slice.terms ?? []).filter((term) => term.anchor)
  const owned = new Set([
    ...(deliverables.screenNotes ?? []).flatMap((note) => [note.id, note.anchor.id]),
    ...(deliverables.shots ?? []).flatMap((row) => [row.id, row.anchor.id]),
    ...(deliverables.doNotTranslate ?? []).flatMap((mark) => [mark.id, mark.anchor.id]),
    ...(deliverables.terms ?? []).flatMap((term) => (term.anchor ? [term.id, term.anchor.id] : [term.id])),
  ])
  if (notes.some((note) => note.anchor.sectionId !== sectionId || owned.has(note.id) || owned.has(note.anchor.id))) {
    return deliverables
  }
  if (shots.some((row) => row.anchor.sectionId !== sectionId || owned.has(row.id) || owned.has(row.anchor.id))) {
    return deliverables
  }
  if (dnt.some((mark) => mark.anchor.sectionId !== sectionId || owned.has(mark.id) || owned.has(mark.anchor.id))) {
    return deliverables
  }
  if (anchoredTerms.some((term) => term.anchor?.sectionId !== sectionId || owned.has(term.id) || (term.anchor && owned.has(term.anchor.id)))) {
    return deliverables
  }
  let next: Deliverables = { ...deliverables }
  if (notes.length > 0) next.screenNotes = [...(deliverables.screenNotes ?? []), ...structuredClone(notes)]
  if (shots.length > 0) next.shots = [...(deliverables.shots ?? []), ...structuredClone(shots)]
  if (dnt.length > 0) next.doNotTranslate = [...(deliverables.doNotTranslate ?? []), ...structuredClone(dnt)]
  if (anchoredTerms.length > 0) next.terms = [...(deliverables.terms ?? []), ...structuredClone(anchoredTerms)]
  const short = slice.shorts?.[sectionId]
  if (short && !next.shorts?.[sectionId]) {
    next = withKeyed(next, 'shorts', { ...(next.shorts ?? {}), [sectionId]: short })
  }
  return next
}

/** Drop the per-section keyed records belonging to a section — the other half of a Cut.
 * (Anchored shot rows are dropped by `removeShotRowsForSection`, the screen-note move;
 * a row's `delivery` rides on the row, so `shorts` is the one keyed record left.) */
export function removeSectionKeyedDeliverables(deliverables: Deliverables, sectionId: string): Deliverables {
  let next = deliverables
  if (next.shorts?.[sectionId]) {
    const map = { ...next.shorts }
    delete map[sectionId]
    next = withKeyed(next, 'shorts', map)
  }
  return next
}

/* ---- the quote card's source, DERIVED from the link that already exists ------
 *
 * A quote card's attribution is not a field the writer types twice. When the quoted
 * line already carries an exact Material-passage link (ADR 0020), the source is that
 * material's own recorded source, and the card simply reads it. The writer's own
 * `secondary` is an OVERRIDE on top of that — the same posture as a chapter label.
 *
 * This is attribution, never fact checking: it repeats what the writer recorded about
 * where a passage came from and makes no claim that anything was verified.
 */

export interface ScreenNoteSource {
  /** The line to print. Empty when there is nothing recorded and nothing typed. */
  text: string
  /** Where that line came from, so the UI can say so rather than implying authorship. */
  origin: 'written' | 'linked' | 'none'
}

/**
 * Do these two ranges overlap at all? A card's quote need only touch its link — and
 * (LEX-038) a paragraph need only touch a mark's anchor to carry it. Exported so the
 * marks-survive-translation reader below shares this ONE overlap rule rather than a
 * second copy of it.
 */
export function overlaps(a: { start: number; end: number }, b: { start: number; end: number }): boolean {
  return a.start < b.end && b.start < a.end
}

/**
 * The exact source-passage link touching this note's words, if there is one.
 *
 * ONE finder, used by both the source LINE (below) and the source WORDS (ADR 0032), so
 * a card can never attribute to one material while quoting another — they would be two
 * similar-looking predicates that could drift apart, which is the duplication ADR 0025
 * refused when it kept one anchor lifecycle for two note kinds.
 */
export function linkTouchingNote(
  note: ScreenNote,
  passageLinks: readonly MaterialPassageLink[],
): MaterialPassageLink | undefined {
  return passageLinks.find(
    (candidate) =>
      candidate.manuscript.sectionId === note.anchor.sectionId &&
      candidate.manuscript.state === 'attached' &&
      note.anchor.state === 'attached' &&
      overlaps(candidate.manuscript, note.anchor),
  )
}

export function screenNoteSource(
  note: ScreenNote,
  passageLinks: readonly MaterialPassageLink[],
  materialSource: (materialId: string) => string,
): ScreenNoteSource {
  const written = note.secondary.trim()
  if (written) return { text: written, origin: 'written' }
  const link = linkTouchingNote(note, passageLinks)
  const linked = link ? materialSource(link.material.materialId).trim() : ''
  return linked ? { text: linked, origin: 'linked' } : { text: '', origin: 'none' }
}

/* ---- the quote card's source pull (de-personalization #5) ----------------------
 *
 * A quote card carries an outside voice's own words, which the writer AUTHORS in
 * `quoteText` — typing them, or copying in a linked source passage's exact captured
 * words with one "pull". This supersedes ADR 0032's three-state chooser (the
 * script's / source's / your own words): the script quoting its own narration is
 * nonsense, and "your own words" was only ever the field being editable.
 *
 * The pull is a one-time COPY, not a live link (the owner's call, 2026-08-21): copying
 * the source's words into the field the writer then owns and can edit, the way every
 * quote-graphic tool does it, rather than a card that changes under the writer when the
 * Material changes. The attribution LINE (`screenNoteSource`) still derives live from the
 * same link — where the words came from is a fact about provenance, which is not the same
 * as the words the writer chose to put on the card.
 *
 * A4 (ADR 0077) cut the Material's own free-text "Direct quotation" field. The pull now
 * reads the passage LINK's own captured quote (`MaterialPassageLink.material.quote` —
 * the exact substring the writer selected with "Link selection", set once and never
 * retyped) instead — the SAME words "In this source" already shows
 * (`MaterialReader.tsx`'s `PassageLinks`), so the pull reads a fact the studio already
 * captures rather than a second field the writer had to fill in separately.
 *
 * NOTHING HERE MATCHES OR CHECKS ANYTHING. Recording where words came from is
 * attribution, never a claim that a source or a fact was verified (ADR 0020 §9), and a
 * Material's Rights (cut by the same ADR) never travelled onto a card (`FR-U251`).
 */

/** What a linked Material offers a card — its name, so a card can say WHICH source it
 *  quotes. The words themselves come from the passage link (A4, ADR 0077), not here. */
export interface QuoteSourceMaterial {
  materialId: string
  /** The Material's own title. A card says which source it quotes, never an id. */
  title: string
}

/**
 * Whether a quote card can pull the source's exact words in, and why not when it cannot.
 * One value drives both the button in the view and the `pullScreenNoteSourceQuote` copy,
 * so what the affordance offers and what the copy does can never disagree. The two
 * reasons it cannot are fixed in two different places: link the passage in the script
 * (`no-link`), or the linked passage's own captured words are empty (`no-quotation` —
 * in practice this needs a link whose captured text is pure whitespace, since "Link
 * selection" already requires `end > start`).
 */
export type ScreenNoteSourcePull =
  | { status: 'available'; materialId: string; materialTitle: string; quotation: string; link: MaterialPassageLink }
  | { status: 'no-quotation'; materialId: string; materialTitle: string }
  | { status: 'no-link' }

/**
 * The one lookup every surface uses to answer "what does the Material this card links
 * to offer it?" — the views, the frames and every export, so a card cannot be named one
 * thing on screen and another in the file handed to an editor.
 *
 * An untitled Material gets the same words the Materials list gives it, because a card
 * must say WHICH source it quotes and an empty name says nothing (ADR 0013: internal
 * names never render).
 */
export function quoteSourceLookup(
  materials: readonly MaterialItem[],
): (materialId: string) => QuoteSourceMaterial | null {
  const byId = new Map(materials.map((material) => [material.id, material]))
  return (materialId) => {
    const material = byId.get(materialId)
    if (!material) return null
    return {
      materialId: material.id,
      title: material.title.trim() || 'Untitled material',
    }
  }
}

/**
 * The source's exact words this card could pull in, resolved through the exact passage
 * link touching its anchor — the SAME finder the attribution line uses (`linkTouchingNote`),
 * so a card can never pull from one Material while attributing to another. The words
 * themselves come from the link's own captured quote (A4, ADR 0077); `material` is only
 * consulted for the Material's title.
 */
export function screenNoteSourcePull(
  note: ScreenNote,
  passageLinks: readonly MaterialPassageLink[],
  material: (materialId: string) => QuoteSourceMaterial | null,
): ScreenNoteSourcePull {
  const link = linkTouchingNote(note, passageLinks)
  if (!link) return { status: 'no-link' }
  const linked = material(link.material.materialId)
  if (!linked) return { status: 'no-link' }
  const quotation = link.material.quote.trim()
  if (!quotation) return { status: 'no-quotation', materialId: linked.materialId, materialTitle: linked.title }
  return { status: 'available', materialId: linked.materialId, materialTitle: linked.title, quotation, link }
}

/* ---- the shot list, as rows ------------------------------------------------ */

/** What a list calls a section with no title, and one that is gone: the screen's words, or a file's in
 *  its own language (`PublishChrome.editorHandoff`). */
export interface SectionWords {
  untitledSection: string
  removedSection: string
}
const SCREEN_WORDS: SectionWords = { untitledSection: 'Untitled section', removedSection: 'Section removed' }

export interface ShotListRow {
  /** The shot row's own id — for the view's key, reveal target and edit/remove calls. */
  id: string
  /** The section the marked passage lives in. */
  sectionId: string
  /** 1-based position across the whole list — every published template carries one. */
  ordinal: number
  /** The section's own title, so the reader knows which part of the script this is. */
  sectionTitle: string
  /** The passage this shot covers — `anchor.quote`, the words the writer marked. */
  passage: string
  /** The line has moved out from under the anchor (ADR 0019). Visible, never dropped. */
  detached: boolean
  row: ShotRow
}

/**
 * The shot list this script makes: one row per WRITER-MARKED passage (ADR 0025
 * addendum), in script order — walked section by section, and within a section by where
 * the mark falls. A row whose section is gone is inert but kept (dropping it would
 * destroy words the writer typed), listed last with its section named "Section removed".
 * A section with no marked passages has no rows: who decides a row exists is the writer.
 */
export function shotListRows(doc: StudioDocument, deliverables: Deliverables, words: SectionWords = SCREEN_WORDS): ShotListRow[] {
  const rows = deliverables.shots ?? []
  const bySection = new Map<string, ShotRow[]>()
  for (const row of rows) {
    const list = bySection.get(row.anchor.sectionId) ?? []
    list.push(row)
    bySection.set(row.anchor.sectionId, list)
  }
  const out: ShotListRow[] = []
  let ordinal = 0
  const push = (row: ShotRow, sectionTitle: string): void => {
    ordinal += 1
    out.push({
      id: row.id,
      sectionId: row.anchor.sectionId,
      ordinal,
      sectionTitle,
      passage: row.anchor.quote,
      detached: row.anchor.state !== 'attached',
      row,
    })
  }
  for (const section of doc.sections) {
    const list = bySection.get(section.id)
    if (!list) continue
    bySection.delete(section.id)
    // Attached first, in the order the marks fall; a detached row's `start` is stale, so
    // it keeps its place in the section rather than jumping the queue on a dead number.
    list.sort((a, b) => Number(a.anchor.state !== 'attached') - Number(b.anchor.state !== 'attached') || a.anchor.start - b.anchor.start)
    for (const row of list) push(row, section.title || words.untitledSection)
  }
  // Whatever is left is anchored to a section this document no longer has — inert, kept.
  for (const list of bySection.values()) {
    for (const row of list) push(row, words.removedSection)
  }
  return out
}

/* ---- the shorts list, as rows ---------------------------------------------- */

export interface ShortRow {
  sectionId: string
  ordinal: number
  sectionTitle: string
  /** The section's own words, so the list says what the moment actually is. */
  text: string
  plan: ShortPlan
}

/**
 * The marked short candidates, in script order. `section.reel === true` is the mark
 * the writer already makes in the manuscript; nothing here infers a candidate.
 */
export function shortRows(doc: StudioDocument, deliverables: Deliverables, words: SectionWords = SCREEN_WORDS): ShortRow[] {
  const rows: ShortRow[] = []
  doc.sections.forEach((section, index) => {
    if (section.reel !== true) return
    rows.push({
      sectionId: section.id,
      ordinal: index + 1,
      sectionTitle: section.title || words.untitledSection,
      text: section.body.trim(),
      plan: shortPlanFor(deliverables, section.id),
    })
  })
  return rows
}

/* ---- duplication ------------------------------------------------------------
 *
 * Re-mint the record's owned ids and re-point its section references — the move a
 * document Duplicate and a `.ktb` import both make. Both halves matter: a copy shares
 * no id with its source, and a row keyed by a section that is not in this document
 * would silently stop showing.
 */
export function remapDeliverables(
  deliverables: Deliverables,
  mapOwnedId: (oldId: string) => string,
  mapSectionId: (sectionId: string) => string,
): Deliverables {
  const next: Deliverables = {}
  const remapKeyed = <T>(map: Record<string, T> | undefined): Record<string, T> | undefined => {
    if (!map) return undefined
    const out: Record<string, T> = {}
    for (const [sectionId, value] of Object.entries(map)) out[mapSectionId(sectionId)] = value
    return out
  }
  const shorts = remapKeyed(deliverables.shorts)
  if (shorts) next.shorts = shorts
  // The teaser owns no id and points at no section — it is one fact about the whole
  // document — so a copy carries it across unchanged. It still has to be NAMED here:
  // this function builds a fresh record, so a field nobody copies is a field a
  // Duplicate or a `.ktb` import silently drops.
  if (deliverables.teaser) next.teaser = { ...deliverables.teaser }
  if (deliverables.shots) {
    next.shots = deliverables.shots.map((row) => ({
      ...structuredClone(row),
      id: mapOwnedId(row.id),
      anchor: {
        ...row.anchor,
        id: mapOwnedId(row.anchor.id),
        sectionId: mapSectionId(row.anchor.sectionId),
      },
    }))
  }
  if (deliverables.screenNotes) {
    next.screenNotes = deliverables.screenNotes.map((note) => ({
      ...structuredClone(note),
      id: mapOwnedId(note.id),
      anchor: {
        ...note.anchor,
        id: mapOwnedId(note.anchor.id),
        sectionId: mapSectionId(note.anchor.sectionId),
      },
    }))
  }
  if (deliverables.doNotTranslate) {
    next.doNotTranslate = deliverables.doNotTranslate.map((mark) => ({
      ...structuredClone(mark),
      id: mapOwnedId(mark.id),
      anchor: {
        ...mark.anchor,
        id: mapOwnedId(mark.anchor.id),
        sectionId: mapSectionId(mark.anchor.sectionId),
      },
    }))
  }
  if (deliverables.terms) {
    // Re-mint the term id AND, where the term is anchored (ADR 0073), its anchor id and
    // section — a copy shares no id with its source and re-points at the copy's own
    // section, exactly like every other anchored kind above.
    next.terms = deliverables.terms.map((term) =>
      term.anchor
        ? {
            ...structuredClone(term),
            id: mapOwnedId(term.id),
            anchor: {
              ...term.anchor,
              id: mapOwnedId(term.anchor.id),
              sectionId: mapSectionId(term.anchor.sectionId),
            },
          }
        : { ...term, id: mapOwnedId(term.id) },
    )
  }
  return next
}

/* ---- marks survive translation, read-only (LEX-038) ------------------------
 *
 * When a source paragraph carries a comment, a shot-list passage, a screen note (an
 * on-screen-text note or a quote card), or an exact source-passage link, the
 * Translations grid says so beside that paragraph — so translating a line does not
 * hide the notes already sitting on it. NO NEW DATA: this only READS the anchored
 * records every one of those features already stores; nothing here writes, and
 * nothing here invents a per-paragraph identity of its own. Marks anchor SOURCE-side
 * only (XLIFF 2.0's `<pc>`/`<ph>`/`<mrk>` — the target reuses the source's own inline
 * ids, "a mark is an identity that survives translation";
 * `research/transcripts-captions-and-translation.md`, "Marks survive translation").
 */

/** Paragraphs split the same way the canvas does — on a blank line: the identical
 *  capturing regex `splitBody` (`apps/studio/…/canvas/sync.ts`) and `findBidiHazards`
 *  (`checks.ts`) both use. Kept local rather than imported: core has no dependency on
 *  the app-layer canvas module, and `checks.ts`'s own copy is private to that file. */
const PARAGRAPH_SPLIT = /(\n{2,})/

export type SourceMarkKind = 'comment' | 'sourceLink' | 'screenNote' | 'shotRow'

/** One anchored record a source paragraph carries — the shape `AnchoredRecordRef`
 *  (`apps/studio/…/canvas/chrome.ts`) already gives a click on a canvas mark, reused
 *  here structurally so the SAME "open its one home" routing handles both. */
export interface SourceMarkRef {
  kind: SourceMarkKind
  id: string
}

/**
 * Which of a section's already-anchored records touch EACH of its paragraphs — a
 * paragraph-indexed array, `result[i]` naming what paragraph `i` (0-based, in
 * `TranslationSectionRows`' own `splitBody` order) carries. A record belongs to a
 * paragraph when its anchor's range overlaps that paragraph's range in `section.body`
 * (`overlaps`, above). DETACHED anchors are excluded — their position is no longer
 * known, so they cannot be attributed to any one paragraph; the shot list and comment
 * surfaces already say so themselves, in their own place.
 *
 * The four lists are the section's own records, already filtered to it by the
 * caller's existing queries (`rangeCommentsForSection`, `passageLinksForSection`,
 * `screenNotesForSection`, `shotRowsForSection`) — this function only maps them onto
 * paragraphs, it does not re-filter by section.
 */
/** Each paragraph's UTF-16 range in a body, in `splitBody` order — the one splitter both
 *  paragraph-indexed readers below share, so a mark and a do-not-translate phrase land on
 *  the same paragraph index the Translations grid renders them under. */
function paragraphRanges(body: string): { start: number; end: number }[] {
  const parts = body.split(PARAGRAPH_SPLIT)
  const ranges: { start: number; end: number }[] = []
  let offset = 0
  for (let i = 0; i < parts.length; i += 2) {
    const text = parts[i] ?? ''
    const sep = parts[i + 1] ?? ''
    ranges.push({ start: offset, end: offset + text.length })
    offset += text.length + sep.length
  }
  return ranges
}

export function sourceMarksByParagraph(
  section: { body: string },
  comments: readonly RangeComment[],
  passageLinks: readonly MaterialPassageLink[],
  screenNotes: readonly ScreenNote[],
  shotRows: readonly ShotRow[],
): SourceMarkRef[][] {
  return paragraphRanges(section.body).map((paragraph) => {
    const marks: SourceMarkRef[] = []
    for (const comment of comments) {
      if (comment.anchor.state === 'attached' && overlaps(paragraph, comment.anchor)) {
        marks.push({ kind: 'comment', id: comment.id })
      }
    }
    for (const link of passageLinks) {
      if (link.manuscript.state === 'attached' && overlaps(paragraph, link.manuscript)) {
        marks.push({ kind: 'sourceLink', id: link.id })
      }
    }
    for (const note of screenNotes) {
      if (note.anchor.state === 'attached' && overlaps(paragraph, note.anchor)) {
        marks.push({ kind: 'screenNote', id: note.id })
      }
    }
    for (const row of shotRows) {
      if (row.anchor.state === 'attached' && overlaps(paragraph, row.anchor)) {
        marks.push({ kind: 'shotRow', id: row.id })
      }
    }
    return marks
  })
}

/* ---- do-not-translate, per paragraph, for the Translations grid (LEX-037) ----
 *
 * A paragraph containing do-not-translate marks lists them as "keep verbatim: …" beside
 * its pair in the Translations grid — a plain reference, because a textarea cannot protect
 * an inline span (there is deliberately no rich protected-span editor; the writer is
 * REMINDED to keep the phrase, the way Weblate's read-only segment shows the source).
 * `result[i]` is paragraph `i`'s own kept-as-is phrases, in the SAME `splitBody` order the
 * grid renders paragraphs in, so index `i` names the same paragraph on both sides. Each
 * entry is a `{ id, text }`: the text is the phrase to show (trimmed — an anchor may store
 * the writer's trailing space), the id is the mark's own, so the grid can offer to remove
 * it (the do-not-translate mark has no other home). DETACHED marks are excluded — their
 * position is no longer known, so they cannot be attributed to a paragraph.
 */
export interface DoNotTranslatePhrase {
  id: string
  text: string
}

export function doNotTranslateByParagraph(
  section: { body: string },
  marks: readonly DoNotTranslate[],
): DoNotTranslatePhrase[][] {
  return paragraphRanges(section.body).map((paragraph) => {
    const phrases: DoNotTranslatePhrase[] = []
    for (const mark of marks) {
      if (mark.anchor.state === 'attached' && overlaps(paragraph, mark.anchor)) {
        phrases.push({ id: mark.id, text: mark.anchor.quote.trim() })
      }
    }
    return phrases
  })
}
