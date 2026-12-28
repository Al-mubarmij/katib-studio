/**
 * Katib core — WHAT THE CRAFT DRAWER READS off a document and the saved lines (`craft.ts`, whose rules
 * hold here too). It writes nothing, and it is fetched with the drawer; `craft.ts` keeps what the
 * studio's start writes with (ADR 0129).
 */
import { BEAT_IDS, type SavedLine, type SceneCard } from './craft'
import type { Section, StudioDocument } from './document'
import { pickIndex } from './pick'
import { countWords } from './runtime'
import type { SectionOptions } from './takeOptions'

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

/** Is this beat ticked on this document? */
export function beatMarked(doc: StudioDocument, beatId: string): boolean {
  return (doc.beatSheet ?? []).includes(beatId)
}

/** How many of the fifteen are ticked (unknown ids from an older build don't count). */
export function markedBeatCount(doc: StudioDocument): number {
  const marked = new Set(doc.beatSheet ?? [])
  return BEAT_IDS.filter((id) => marked.has(id)).length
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
/**
 * THE SLOT-SCOPED MEMORY (ADR 0194) — the same "gentle resurfacing" one scope tighter.
 *
 * The ambient rule below is deliberately "anything BUT what is open". On a SLOT the rule
 * inverts: a writer working the Proposition wants the propositions they have written
 * before, this job's included, which is the whole of pain 6 (`reference/copywriting-
 * studio/01-pains-and-answers.md` §6). A scoped pool is the evidenced mechanism, not an
 * invented one — `research/ideation-and-thinking-tools.md` §C names it as one of the two
 * things real gentle-resurfacing implementations do that this studio did not yet.
 *
 * The pool is (a) saved lines kept from a section with this slot's own name, in any
 * document, and (b) every version filed against a section of that name in the document
 * in hand and NOT presently in it — kept and cut alike, because the killed line is the
 * one pain 6 is about. Whatever is on the page right now is excluded: offering a writer
 * back the words they are looking at is not a resurfacing.
 *
 * Same text twice keeps the FIRST occurrence, so a line saved and later set aside as a
 * take appears once, under the name the writer gave it.
 */
export interface RememberedLine {
  id: string
  text: string
  /** Where it came from, already worded for the reader. */
  from: string
  savedAt: string // ISO
}

const sameSlot = (a: string, b: string): boolean =>
  a.trim().toLowerCase() === b.trim().toLowerCase() && a.trim().length > 0

export function slotMemory(opts: {
  lines: readonly SavedLine[]
  options: readonly SectionOptions[]
  slot: string
  /** What is in the section now — never offered back. */
  liveText?: string
  /** How a set-aside version with no name of its own is described. */
  setAsideLabel?: string
}): RememberedLine[] {
  const live = (opts.liveText ?? '').trim()
  const setAside = opts.setAsideLabel ?? 'Set aside here'
  const pool: RememberedLine[] = []
  for (const line of opts.lines) {
    if (!sameSlot(line.sectionTitle, opts.slot)) continue
    pool.push({
      id: line.id,
      text: line.text,
      from: line.docTitle.trim(),
      savedAt: line.savedAt,
    })
  }
  for (const group of opts.options) {
    if (!sameSlot(group.slot, opts.slot)) continue
    for (const take of group.alsoConsidered) {
      pool.push({
        id: take.id,
        text: take.text,
        from: take.name.length > 0 ? take.name : setAside,
        savedAt: take.createdAt,
      })
    }
  }
  const seen = new Set<string>()
  const out: RememberedLine[] = []
  for (const item of pool) {
    const text = item.text.trim()
    if (text.length === 0 || text === live || seen.has(text)) continue
    seen.add(text)
    out.push(item)
  }
  return out
}

/**
 * One line from a pool the caller has already scoped. Deterministic from a seed, exactly
 * as `resurfacedLine` is, so "Show another" means the same thing on both.
 */
export function resurfacedFrom(
  pool: readonly RememberedLine[],
  seed: number,
): RememberedLine | null {
  if (pool.length === 0) return null
  return pool[pickIndex(pool.length, seed)] ?? null
}

export function resurfacedLine(
  lines: readonly SavedLine[],
  opts: { seed: number; excludeDocId?: string | null },
): SavedLine | null {
  const exclude = opts.excludeDocId ?? null
  const pool = exclude === null ? [...lines] : lines.filter((l) => l.docId !== exclude)
  if (pool.length === 0) return null
  return pool[pickIndex(pool.length, opts.seed)] ?? null
}
