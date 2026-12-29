/**
 * Katib core — THE SEQUENCE (roadmap M13; ADR 0205). The order a set of a job's
 * documents is meant to be read in, the writer's own spacing between them, and the
 * reason each one is there.
 *
 * WHAT IT IS NOT, said first because the word invites the wrong thing: this is not a
 * schedule and not a calendar. An email's day, hour and readers are the email's own facts
 * (ADR 0259 point 11), shown here where it has them and never worked out; there is no time
 * zone, no send and nothing to send with. The `campaign` row in `vocabulary.test.ts` already wrote that
 * distinction down — "the studio means neither a schedule nor a calendar; it means the
 * WORK" — and this module is what keeps the promise: the studio's place is BEFORE the
 * work goes out (CLAUDE.md, the de-personalization pass, (b)). A writer plans a series
 * of emails here and hands it over; whatever sends them is somebody else's software.
 *
 * WHERE THE ORDER COMES FROM: `Project.documentIds`, which the writer already orders in
 * the Navigator (project.ts). One fact, one home (ADR 0013) — the sequence stores no
 * second ordering of its own, so reordering the documents reorders the sequence, and
 * there is no way for the two to disagree.
 *
 * WHAT EACH STEP STORES: the GAP — how many days after the one before it — and the
 * writer's REASON for the step. The gap rather than an absolute "day 7" so that
 * inserting or reordering a step does not silently make every later number wrong: the
 * absolute day is DERIVED here and never stored. That the trade writes cadence as the
 * spacing between messages, in days, is the archive's own reading of the sources
 * (`docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
 * §1D and §2A: "cadence 1/day -> every 3-7 days", "cadence spacing between nodes").
 *
 * HONEST ABOUT WHAT THE WRITER HAS NOT SAID (ADR 0004): an undeclared gap is absent,
 * never a zero standing in for one, and the moment one gap is undeclared every day
 * after it is absent too — because it genuinely is not known. Nothing here invents a
 * number to fill a column.
 *
 * DOCUMENT-OWNED, for `craftInstruments.ts`'s own reason one line down from its header:
 * the writer types the reason, so Cmd-Z has to undo THAT, and being on the document buys
 * the one undo route, the dirty mark, crash backup, History, Duplicate, Trash and `.ktb`
 * with no second persistence model.
 *
 * PURE: no clock, no DOM, no I/O — `document.ts`'s contract. Core knows nothing about
 * which Formats are steps: that is pack data, handed in (`sequenceProfiles.ts`).
 */
import { type StudioDocument } from './document'

/**
 * One document's place in the sequence — what the writer declared about it, and
 * nothing derived. Both fields optional: the record exists once either is set, and
 * removing the last of them deletes the record (`setSequenceStep`).
 */
export interface SequenceStep {
  /**
   * Whole days after the step BEFORE it. `0` is a real answer — two emails the same
   * day — which is why absent and zero are different things here and everywhere below.
   */
  gapDays?: number
  /** Why this step is in the sequence, in the writer's own words. */
  reason?: string
}

/** One of a job's documents, as the read below needs it. */
export interface SequenceEntry {
  id: string
  title: string
  formatId: string
  step?: SequenceStep
  /** When it goes out and to whom, as the email itself says (ADR 0259 point 11). */
  day?: string
  hour?: string
  goesTo?: string
  /** The word for it once it has gone out (`goneOut.ts`). */
  out?: string
}

/** One step, as a writer reads it. Everything derived is derived here. */
export interface SequenceRow {
  id: string
  title: string
  /** 1-based place in the order. */
  place: number
  /**
   * Days after the step before it, as the writer declared it. Absent on the first step
   * — nothing comes before it — and absent wherever the writer has not said.
   */
  gapDays?: number
  /**
   * Days from the first step. Absent as soon as any gap at or before this step is
   * undeclared, because then it is genuinely not known.
   */
  dayOffset?: number
  /** The writer's reason, or an empty string when they have not written one. */
  reason: string
  day?: string
  hour?: string
  goesTo?: string
  /** The word for it once it has gone out (`goneOut.ts`). */
  out?: string
}

/** A gap the studio will store: whole days, never negative. */
function cleanGap(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  return Math.max(0, Math.round(value))
}

/**
 * The step record on a document, read tolerantly — a damaged value can never be the
 * reason a document will not open (`craftInstruments.ts`'s own posture). Returns
 * `undefined` when the document declares nothing.
 */
export function sequenceStepOf(doc: StudioDocument): SequenceStep | undefined {
  const raw = doc.sequenceStep
  if (!raw || typeof raw !== 'object') return undefined
  const gapDays = cleanGap((raw as SequenceStep).gapDays)
  const reasonRaw = (raw as SequenceStep).reason
  const reason = typeof reasonRaw === 'string' && reasonRaw.trim() !== '' ? reasonRaw : undefined
  if (gapDays === undefined && reason === undefined) return undefined
  return reason === undefined ? { gapDays } : gapDays === undefined ? { reason } : { gapDays, reason }
}

/**
 * Set part of a document's step. `null` clears a field. Residue-free: once neither the
 * gap nor the reason is set the key is DELETED, so a document nobody sequenced is
 * byte-identical to one written before this existed. Returns the SAME reference on a
 * no-op, so a caller can skip a write (`document.ts`'s convention).
 */
export function setSequenceStep(
  doc: StudioDocument,
  patch: { gapDays?: number | null; reason?: string | null },
): StudioDocument {
  const current = sequenceStepOf(doc)
  let gapDays = current?.gapDays
  let reason = current?.reason

  if ('gapDays' in patch) gapDays = patch.gapDays === null ? undefined : cleanGap(patch.gapDays)
  if ('reason' in patch) {
    const next = patch.reason ?? ''
    reason = next.trim() === '' ? undefined : next
  }

  if (gapDays === current?.gapDays && reason === current?.reason) return doc

  if (gapDays === undefined && reason === undefined) {
    if (doc.sequenceStep === undefined) return doc
    const { sequenceStep: _dropped, ...rest } = doc
    return rest
  }

  const step: SequenceStep = {}
  if (gapDays !== undefined) step.gapDays = gapDays
  if (reason !== undefined) step.reason = reason
  return { ...doc, sequenceStep: step }
}

/**
 * The sequence a job's documents make, in the order they were handed in (the project's
 * own order). Only documents whose Format the project TYPE declares a step are rows —
 * an article sitting in the same campaign is not a step in its email sequence, and the
 * list of step Formats is pack data, never a rule written in code (CLAUDE.md, feature
 * availability is data).
 */
export function readSequence(
  documents: readonly SequenceEntry[],
  stepFormatIds: readonly string[],
): SequenceRow[] {
  const steps = documents.filter((doc) => stepFormatIds.includes(doc.formatId))
  let running: number | undefined = 0
  return steps.map((doc, index) => {
    const gapDays = index === 0 ? undefined : doc.step?.gapDays
    if (index > 0) running = running === undefined || gapDays === undefined ? undefined : running + gapDays
    return {
      id: doc.id,
      title: doc.title,
      place: index + 1,
      ...(gapDays === undefined ? {} : { gapDays }),
      ...(running === undefined ? {} : { dayOffset: running }),
      reason: doc.step?.reason ?? '',
      ...(doc.day === undefined ? {} : { day: doc.day }),
      ...(doc.hour === undefined ? {} : { hour: doc.hour }),
      ...(doc.goesTo === undefined ? {} : { goesTo: doc.goesTo }),
      ...(doc.out === undefined ? {} : { out: doc.out }),
    }
  })
}
