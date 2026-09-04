/**
 * Katib core — the CRAFT drawer's data and pure operations (roadmap Phase 3:
 * "structure templates (plain, attributed names) · idea prompts (one small engine) ·
 * your saved-lines memory with gentle resurfacing").
 *
 * THE IP LINE (ADR 0004, hard):
 * A craft method is named PLAINLY and attributed in help text. A trademarked or
 * branded title NEVER appears in anything a writer reads — not as a template name,
 * not as a beat name, not in a caption. So the sheet below is "15-beat sheet", after
 * Snyder, and its fifteen beats carry plain descriptions written for this tool, not
 * the published set of names. Same rule for every method added later (Story Circle
 * after Harmon; hero's-journey lens after Vogler; and so on).
 *
 * THE POSTURE (Charter principle 6): craft is OPTIONAL, PULL-ONLY and POST-HOC. None
 * of this leads. Nothing here rewrites a writer's prose, scores it, or appears until
 * it is chosen: the ruler is a read-only overlay, the beat sheet is a checklist the
 * writer ticks, the scene card is two optional notes, the prompts are prompts (never
 * judgments), and the saved-lines memory resurfaces gently — never as a badge or a
 * reminder queue.
 *
 * PURE: no clock (timestamps are passed in), no DOM, no I/O — the same contract as
 * `document.ts`. The storage of saved lines lives in the app layer.
 */
import { type Section, type StudioDocument } from './document'
import { pickIndex } from './pick'
import { countWords } from './runtime'

/* ========================================================================== */
/* 1. The structure-template catalogue                                        */
/* ========================================================================== */

/**
 * One structure template a writer can lay over their piece. `name` is what they read
 * — always a plain, generic name; `attribution` is the help-text credit that sits
 * UNDER it as a caption, which is the only place a person's name ever appears.
 */
/** The templates this build actually ships. Adding one is adding a row + a view. */
export type CraftTemplateId = 'act-ruler' | 'beat-sheet' | 'scene-card'

/* ========================================================================== */
/* 2. Act-structure ruler — a READ-ONLY overlay, no data of its own           */
/* ========================================================================== */

/** The act counts the ruler offers. 3 is the traditional one, so it is the default. */
export const ACT_CHOICES = [2, 3, 4, 5] as const
export const DEFAULT_ACTS = 3

/** One section, measured as its share of the whole piece. */
export interface RulerSection {
  id: string
  title: string
  words: number
  /** Where this section starts and ends, as a percentage of the piece's words. */
  startPct: number
  endPct: number
}

/** One act break: where it falls, and which section it lands in. */
export interface ActMarker {
  /** The act that STARTS here — 'Act 2'. */
  label: string
  at: number
  /** The section the break falls inside; null when there is nothing written yet. */
  sectionId: string | null
}

export interface ActRulerView {
  acts: number
  totalWords: number
  sections: RulerSection[]
  markers: ActMarker[]
}

/** Keep percentages readable (and stable to compare) — one decimal place. */
const round1 = (n: number): number => Math.round(n * 10) / 10

/**
 * Where the breaks fall for an N-act ruler, as percentages of the whole.
 *
 * Three acts uses the traditional quarter / three-quarter breaks, and four is that
 * ruler with its midpoint drawn in. Everything else splits evenly — which is an
 * honest ruler, not a claim about how stories work (ADR 0004: no invented authority).
 */
export function actBreakPercents(acts: number): number[] {
  const n = Math.max(2, Math.min(5, Math.round(acts)))
  if (n === 3) return [25, 75]
  if (n === 4) return [25, 50, 75]
  return Array.from({ length: n - 1 }, (_, i) => round1(((i + 1) / n) * 100))
}

/** The section a percentage falls inside. Empty sections occupy no span, so they never match. */
function sectionAtPercent(sections: RulerSection[], at: number): RulerSection | null {
  return sections.find((s) => s.words > 0 && s.startPct <= at && at < s.endPct) ?? null
}

/**
 * Measure the piece and place the act breaks over it. Reads NOTHING but word counts
 * and writes nothing at all — selecting this template can never change a document.
 *
 * With nothing written yet every span is zero and every marker lands nowhere
 * (`sectionId: null`), which is the truth: a ruler measures words, and there are none.
 */
export function actRuler(doc: StudioDocument, acts: number): ActRulerView {
  const counts = doc.sections.map((s) => countWords(s.body))
  const totalWords = counts.reduce((sum, n) => sum + n, 0)
  let running = 0
  const sections: RulerSection[] = doc.sections.map((s, i) => {
    const words = counts[i] ?? 0
    const startPct = totalWords === 0 ? 0 : round1((running / totalWords) * 100)
    running += words
    const endPct = totalWords === 0 ? 0 : round1((running / totalWords) * 100)
    return { id: s.id, title: s.title, words, startPct, endPct }
  })
  const markers: ActMarker[] = actBreakPercents(acts).map((at, i) => ({
    label: `Act ${i + 2}`,
    at,
    sectionId: sectionAtPercent(sections, at)?.id ?? null,
  }))
  return { acts, totalWords, sections, markers }
}

/* ========================================================================== */
/* 3. The 15-beat sheet — a checklist, stored per document                    */
/* ========================================================================== */

/**
 * One beat: a plain description and where it usually falls.
 *
 * The names are DESCRIPTIONS written for this tool. The published set that goes with
 * this method is trademarked and never appears here (ADR 0004) — the positions are
 * the useful part, and positions are not ownable.
 */
/**
 * The fifteen beats, in sheet order — the IDS only. This is the half the DOCUMENT needs:
 * `toggleBeat` stores its list in this order, and `markedBeatCount` counts against it.
 *
 * The half a writer READS — each beat's plain name, its one-line note and where it
 * usually falls — is `BEAT_SHEET` in `craftCatalogue.ts`, which joins the two. They are
 * apart for one measured reason, the same one that split the constraints: a bundler
 * assigns whole MODULES, and this one is reached by the entry bundle (`StudioProvider`
 * ticks a beat, `savedLinesStore` keeps a line), while the prose is reached only by the
 * Craft drawer, which loads on demand (ADR 0187 §9, ADR 0129). A test fails if a beat
 * here loses its words there.
 */
export const BEAT_IDS = [
  'first-image',
  'what-its-about',
  'world-as-it-is',
  'the-disturbance',
  'the-hesitation',
  'crossing-over',
  'second-thread',
  'the-new-world',
  'middle-turn',
  'the-squeeze',
  'lowest-point',
  'dark-stretch',
  'last-push',
  'the-finish',
  'last-image',
] as const

/** One of the fifteen. Lets `craftCatalogue.ts` prove it has words for every beat. */
export type BeatId = (typeof BEAT_IDS)[number]

/** The same list as plain strings, for the membership tests below. */
const BEAT_ORDER: readonly string[] = BEAT_IDS

/** Is this beat ticked on this document? */
export function beatMarked(doc: StudioDocument, beatId: string): boolean {
  return (doc.beatSheet ?? []).includes(beatId)
}

/** How many of the fifteen are ticked (unknown ids from an older build don't count). */
export function markedBeatCount(doc: StudioDocument): number {
  const marked = new Set(doc.beatSheet ?? [])
  return BEAT_ORDER.filter((id) => marked.has(id)).length
}

/**
 * Tick a beat, or untick it. Stored in sheet order, so the saved list reads the same
 * way whatever order they were ticked in.
 *
 * Unticking the last one REMOVES the field rather than storing an empty array, so a
 * document that has been ticked and unticked is byte-identical to one that never was
 * — the same residue-free posture as `Section.reel`. Returns the SAME doc reference
 * (a no-op) for an id that is not on the sheet, and never mutates the input.
 */
export function toggleBeat(doc: StudioDocument, beatId: string): StudioDocument {
  if (!BEAT_ORDER.includes(beatId)) return doc
  const marked = new Set(doc.beatSheet ?? [])
  if (marked.has(beatId)) marked.delete(beatId)
  else marked.add(beatId)
  if (marked.size === 0) {
    if (doc.beatSheet === undefined) return doc
    const next = { ...doc }
    delete next.beatSheet
    return next
  }
  return { ...doc, beatSheet: BEAT_ORDER.filter((id) => marked.has(id)) }
}

/* ========================================================================== */
/* 4. Scene intention / obstacle card — two optional notes per section        */
/* ========================================================================== */

/** What the card holds. Both are plain writer's notes — never scored, never required. */
export interface SceneCard {
  /** Who wants what. */
  intention: string
  /** What blocks it. */
  obstacle: string
}

/** A section's card, with a missing field read as empty. */
export function sceneCard(section: Section): SceneCard {
  return { intention: section.intention ?? '', obstacle: section.obstacle ?? '' }
}

/** True when the writer has actually written something on this section's card. */
export function hasSceneCard(section: Section): boolean {
  const card = sceneCard(section)
  return card.intention.length > 0 || card.obstacle.length > 0
}

/**
 * Write one or both of a section's card fields. Blanking a field DELETES it rather
 * than storing an empty string (the `Section.reel` posture again), so a card that is
 * filled in and then cleared leaves nothing behind. Returns the SAME doc reference
 * when nothing changed, and never mutates the input.
 */
export function setSceneCard(
  doc: StudioDocument,
  sectionId: string,
  patch: Partial<SceneCard>,
): StudioDocument {
  let changed = false
  const sections = doc.sections.map((s) => {
    if (s.id !== sectionId) return s
    const next: Section = { ...s }
    for (const key of ['intention', 'obstacle'] as const) {
      const value = patch[key]
      if (value === undefined) continue
      const trimmed = value.trim()
      if (trimmed.length === 0) {
        if (next[key] === undefined) continue
        delete next[key]
        changed = true
      } else if (next[key] !== value) {
        next[key] = value
        changed = true
      }
    }
    return changed ? next : s
  })
  return changed ? { ...doc, sections } : doc
}

/* ========================================================================== */
/* 6. Saved lines — the memory, with GENTLE resurfacing                       */
/* ========================================================================== */

/**
 * One line the writer kept, and where it came from. A COPY: the words stay in the
 * document too, so nothing here is the only copy of anything.
 */
export interface SavedLine {
  id: string
  /** The words, verbatim — never truncated on the way in (Charter: nothing is lost). */
  text: string
  docId: string
  /** The document's title AS IT WAS when the line was kept, so the list reads without it. */
  docTitle: string
  sectionId: string | null
  sectionTitle: string
  savedAt: string // ISO
}

/** How many saved lines are kept. Past this, the oldest fall off the end. */
export const MAX_SAVED_LINES = 200

export interface SaveLineInput {
  text: string
  docId: string
  docTitle: string
  sectionId?: string | null
  sectionTitle?: string
}

/** Build a saved line. Mints its own id (like `makeVersion`); the clock is passed in. */
export function makeSavedLine(input: SaveLineInput, savedAt: string): SavedLine {
  return {
    id: crypto.randomUUID(),
    text: input.text.trim(),
    docId: input.docId,
    docTitle: input.docTitle,
    sectionId: input.sectionId ?? null,
    sectionTitle: input.sectionTitle ?? '',
    savedAt,
  }
}

/**
 * Add a line to the memory, newest first. Saving the SAME words from the same
 * document twice is a no-op that returns the list unchanged (so the caller can skip
 * the write) — keeping a line you already kept should not fill the list with copies.
 */
export function addSavedLine(lines: readonly SavedLine[], line: SavedLine): SavedLine[] {
  if (line.text.length === 0) return lines as SavedLine[]
  const already = lines.some((l) => l.docId === line.docId && l.text === line.text)
  if (already) return lines as SavedLine[]
  return [line, ...lines].slice(0, MAX_SAVED_LINES)
}

/** Take a line out of the memory. Returns the SAME list (a no-op) when the id is unknown. */
export function removeSavedLine(lines: readonly SavedLine[], id: string): SavedLine[] {
  if (!lines.some((l) => l.id === id)) return lines as SavedLine[]
  return lines.filter((l) => l.id !== id)
}

/**
 * GENTLE RESURFACING — "wake me when you've forgotten me".
 *
 * One line, from something OTHER than what is open right now (a line from the page in
 * front of you is not a resurfacing, it is a distraction). Deterministic from a seed,
 * so the caller decides when it changes: once when the tab is opened, and again when
 * the writer asks for another.
 *
 * Returns null when there is nothing to show — which is the whole design. There is no
 * badge, no unread count, no queue and no reminder: if the memory has nothing from
 * elsewhere, the drawer simply says nothing.
 */
export function resurfacedLine(
  lines: readonly SavedLine[],
  opts: { seed: number; excludeDocId?: string | null },
): SavedLine | null {
  const exclude = opts.excludeDocId ?? null
  const pool = exclude === null ? [...lines] : lines.filter((l) => l.docId !== exclude)
  if (pool.length === 0) return null
  return pool[pickIndex(pool.length, opts.seed)] ?? null
}
