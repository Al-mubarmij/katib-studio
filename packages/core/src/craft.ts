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
