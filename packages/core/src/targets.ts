/**
 * Katib core — the runtime TARGET: "I am aiming at an eight-minute video, so how many
 * words is that, and how far in am I?" (ledger §4d, Phase 4).
 *
 * It is pure arithmetic over numbers the studio already has, and it is deliberately
 * the smallest possible record: a target is two numbers, and one of them is optional.
 *
 * FOUR RULES, and they decide everything below.
 *
 *  1. **It never gates anything.** A target is something to glance at, not a limit.
 *     Going past it is a fact, not an error, and nothing anywhere refuses a keystroke
 *     because of it (ADR 0003 — the page is always editable).
 *  2. **It reuses the speaking clock.** The pace is the Format's own `tempoWpm` (ADR
 *     0015's speaking clock, 150 wpm for the video formats), so the target and the
 *     status bar can never disagree about how fast this piece is spoken. The writer
 *     may override the pace for their own delivery; that override is stored, and the
 *     readout always says which pace it counted at.
 *  3. **The budget is an ESTIMATE and says so.** `minutes × wpm × 0.85` is the plain
 *     script-writer's arithmetic: a spoken minute does not hold a full minute of
 *     words, because a read has pauses, breaths and beats in it. The 0.85 is a chosen
 *     allowance in exactly the sense `runtime.ts`'s per-kind factors are chosen — it
 *     is honest about being a round number, and it is stated wherever it is shown
 *     (ADR 0004: an honest labelled proxy, never a fake measure).
 *  4. **Nothing is derived twice.** How long the script currently PLAYS is not
 *     recomputed here; it is the same `documentPlayableRuntimeMinutes` the status bar,
 *     the chapters and the shot list already read, held silence included.
 *
 * PURE: no clock, no ids, no storage. Every function returns a NEW value, returns the
 * SAME reference on a no-op, and never mutates its input.
 */
import {
  documentPlayableRuntimeMinutes,
  documentWordCount,
  clockTempos,
  speakingClockBasis,
  type PaceBasis,
} from './document'
import { type StudioDocument } from './document'
import { normalisePaceDefaults, type PaceDefaults } from './pace'
import { type Format } from './types'
import { chromeCount } from './numerals'

/**
 * How much of a spoken minute is words. The rest is the pause, the breath and the beat
 * between sentences that a script has and a page does not.
 *
 * A ROUND NUMBER, chosen rather than measured, and never presented as anything else:
 * every place this shows a budget also says the sentence that explains it.
 */
export const SPOKEN_WORDS_ALLOWANCE = 0.85

/** The runtime a writer is aiming at for one script. */
export interface RuntimeTarget {
  /** The goal, in whole minutes. Always > 0 — "no target" is the absent record. */
  minutes: number
  /**
   * The writer's own speaking pace, in words a minute, when they have set one.
   * Absent means "use the Format's speaking clock", which is the honest default: a
   * stored copy of 150 would quietly stop following the Format the day it changed.
   */
  wpm?: number
}

/** The narrowest sane pace. A pace outside this range is refused rather than stored. */
export const MIN_TARGET_WPM = 60
export const MAX_TARGET_WPM = 400
/** The longest goal the field accepts, so a slipped keypress cannot store a 9,000-minute video. */
export const MAX_TARGET_MINUTES = 600

function isUsableNumber(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
}

/**
 * The document's target, or `undefined` when it has none.
 *
 * TOLERANT in the same way `packagingOf` is: a document written before targets existed
 * simply has no field, and a damaged value reads as no target rather than throwing. A
 * target must never be the reason a document will not open.
 */
export function runtimeTargetOf(doc: { target?: unknown }): RuntimeTarget | undefined {
  const raw = doc.target
  if (typeof raw !== 'object' || raw === null) return undefined
  const value = raw as Record<string, unknown>
  const minutes = value.minutes
  if (!isUsableNumber(minutes, 1, MAX_TARGET_MINUTES)) return undefined
  const target: RuntimeTarget = { minutes: Math.round(minutes) }
  if (isUsableNumber(value.wpm, MIN_TARGET_WPM, MAX_TARGET_WPM)) {
    target.wpm = Math.round(value.wpm)
  }
  return target
}

/**
 * Set the goal in minutes, keeping any pace override. `null` (or a value outside the
 * accepted range) clears the target entirely, which is what "no target" is: an absent
 * record, never a stored zero.
 */
export function setTargetMinutes(
  target: RuntimeTarget | undefined,
  minutes: number | null,
): RuntimeTarget | undefined {
  if (minutes === null || !isUsableNumber(minutes, 1, MAX_TARGET_MINUTES)) return undefined
  const whole = Math.round(minutes)
  if (target?.minutes === whole) return target
  const next: RuntimeTarget = { minutes: whole }
  if (target?.wpm !== undefined) next.wpm = target.wpm
  return next
}

/**
 * Set (or clear) the pace override. Clearing DELETES the key rather than storing the
 * Format's number, so a writer who typed a pace and then put it back carries no
 * residue and starts following the Format again — the `Section.reel` posture.
 */
export function setTargetWpm(
  target: RuntimeTarget | undefined,
  wpm: number | null,
): RuntimeTarget | undefined {
  if (!target) return target
  if (wpm === null || !isUsableNumber(wpm, MIN_TARGET_WPM, MAX_TARGET_WPM)) {
    if (target.wpm === undefined) return target
    const cleared: RuntimeTarget = { minutes: target.minutes }
    return cleared
  }
  const whole = Math.round(wpm)
  if (target.wpm === whole) return target
  return { minutes: target.minutes, wpm: whole }
}

/**
 * The pace this target counts at, nearest answer first: this document's own override,
 * then the writer's studio-wide pace (`pace.ts`, N6), then the Format's speaking clock.
 *
 * The ladder has three rungs rather than two because the two writer-set numbers answer
 * different questions and both are real. "I speak at 130" follows the WRITER and is set
 * once in Preferences; "this particular script is read fast" follows the SCRIPT and is
 * set on its target. The nearer record wins, which is the same rule a chapter label
 * override already follows over a section title (ADR 0024).
 */
export function targetWpm(
  target: RuntimeTarget | undefined,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): number {
  return target?.wpm ?? clockTempos(format, pace).speakingWpm
}

/**
 * The pace this DOCUMENT is spoken at: the writer's own override where they set one,
 * and otherwise the Format's labelled speaking clock (ADR 0015).
 *
 * One home for a rule that was previously only readable through a target: a marked
 * Short's estimated duration is counted at the same pace as the target readout, so the
 * two can never disagree about how fast this writer speaks (ADR 0030). It invents no
 * number — both halves are figures that already exist and are already labelled.
 */
export function spokenWpm(
  doc: StudioDocument,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): number {
  return targetWpm(runtimeTargetOf(doc), format, pace)
}

/**
 * The SPEAKING pace's basis, at the ladder's full three rungs (ADR 0042 §1): this
 * script's own target beats the writer's studio-wide pace, which beats the Format's
 * clock. It is `spokenWpm` explained rather than a new resolution — `paceBasis(doc,
 * format, pace).wpm` always equals `spokenWpm(doc, format, pace)`, so a surface that
 * renders this sentence and a surface that renders that number can never disagree.
 *
 * The one rung `document.ts` cannot see on its own is `'target'`: a runtime target is
 * this document's own record (`runtimeTargetOf`, above), a layer above `document.ts`,
 * so it is checked here first and `speakingClockBasis` (document.ts) is asked only once
 * it is absent — which is also why the Arabic caution (ADR 0042 §2) never fires on a
 * script that has set its own target: the writer has already answered "what pace", and
 * the caution exists to prompt exactly that answer.
 */
export function paceBasis(
  doc: StudioDocument,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): PaceBasis {
  const target = runtimeTargetOf(doc)
  if (target?.wpm !== undefined) {
    return {
      wpm: target.wpm,
      rung: 'target',
      caution: false,
      sentence: `at ${target.wpm} words a minute — this script's target.`,
    }
  }
  return speakingClockBasis(doc, format, pace)
}

/**
 * How many words a spoken runtime holds, at a pace: `minutes × wpm × 0.85`, rounded to
 * a whole word. Exported on its own because it is the one piece of arithmetic the
 * writer is being shown, and it should be testable without a document.
 */
export function wordBudget(minutes: number, wpm: number): number {
  if (!Number.isFinite(minutes) || !Number.isFinite(wpm) || minutes <= 0 || wpm <= 0) return 0
  return Math.round(minutes * wpm * SPOKEN_WORDS_ALLOWANCE)
}

/** Everything the readout states. Numbers only — the sentences are written where they show. */
export interface TargetReadout {
  /** The goal, in whole minutes. */
  minutes: number
  /** The pace it was counted at. */
  wpm: number
  /** True when that pace is the writer's own rather than the Format's. */
  ownPace: boolean
  /** `minutes × wpm × 0.85`, rounded — how many words fit in the goal. */
  budgetWords: number
  /** Words written so far, across every section body. The status bar's own number. */
  words: number
  /** Budget minus words. Negative once the script is longer than the goal. */
  remainingWords: number
  over: boolean
  /**
   * What the script currently plays at, in minutes — the SAME speaking-clock proxy the
   * status bar and the chapters read, held silence included. Not recomputed here.
   */
  playsMinutes: number
}

/**
 * The live readout for one document against its target.
 *
 * Returns `null` when there is no target: a writer who has not set one is not behind
 * on anything, and an absent goal must not become a zero to be measured against.
 */
export function targetReadout(
  doc: StudioDocument,
  target: RuntimeTarget | undefined,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): TargetReadout | null {
  if (!target) return null
  const wpm = targetWpm(target, format, pace)
  const budgetWords = wordBudget(target.minutes, wpm)
  const words = documentWordCount(doc)
  return {
    minutes: target.minutes,
    wpm,
    // True whenever the pace is the WRITER's rather than the Format's — from this
    // script's own target, or from the studio-wide pace in Preferences (N6). It reads
    // as "counted at your pace", and that sentence is equally true either way; which of
    // the two set it is answered where each is set, not here.
    ownPace: target.wpm !== undefined || normalisePaceDefaults(pace).speakingWpm !== undefined,
    budgetWords,
    words,
    remainingWords: budgetWords - words,
    over: words > budgetWords,
    playsMinutes: documentPlayableRuntimeMinutes(doc, wpm, format),
  }
}

/**
 * What the budget actually counted, in one plain sentence — the label that has to ride
 * with any proxy (ADR 0004). Never a verdict on the writing.
 *
 * `basis` is `paceBasis(doc, format, pace)` — the SAME sentence every other pace-bearing
 * surface renders (ADR 0042 §1), so this reads as "the honest clock, explained here"
 * rather than a fourth sentence about the same number. `basis.wpm` always equals
 * `readout.wpm`; both are `targetWpm` under the hood.
 */
export function targetMethod(basis: PaceBasis, readout: TargetReadout): string {
  return `${basis.sentence} ${readout.minutes} minutes is about ${chromeCount(readout.budgetWords)} words after 15% off for pauses and breaths — a rough guide, not a limit; nothing here stops you writing.`
}

/**
 * A DERIVED VALUE'S DISCLOSURE (ADR 0079, IDE-039/040/054) — the spreadsheet formula
 * bar's own three things, named as separate labelled fields instead of buried in one
 * prose sentence: the formula (and its inputs, which `PaceBasis.sentence` already
 * states together — nothing here holds them apart, because they were never held apart
 * anywhere else either), what the figure deliberately does NOT count, and whether it is
 * stale. A shared "basis card" component renders this shape for any pace-bearing
 * number; nothing here is a new computation, only a new shape for numbers `paceBasis`
 * and `targetReadout` already produce.
 */
export interface DerivedValueBasis {
  /** The plain-English formula-and-inputs sentence — never a bare number with no method. */
  formula: string
  /** What this figure deliberately leaves out, stated plainly. Absent when nothing is. */
  excludes?: string
}

/**
 * Builds a `DerivedValueBasis` from the pace ladder's own basis. Pass `readout` when
 * the figure being explained is a runtime TARGET's word budget — the one pace-bearing
 * number with a real exclusion (the 15% pause-and-breath allowance `wordBudget`
 * already applies) — so the card can name it as its own labelled field rather than
 * leaving it folded into `targetMethod`'s longer sentence. It carries `targetMethod`'s
 * own "not a limit" reassurance too, so promoting the tooltip into a card drops
 * nothing a writer could previously read. A duration or word count read straight off
 * the pace (Shorts, the teleprompter) excludes nothing, so `excludes` is absent rather
 * than a manufactured "nothing" sentence.
 */
export function paceValueBasis(basis: PaceBasis, readout?: TargetReadout | null): DerivedValueBasis {
  return {
    formula: basis.sentence,
    excludes: readout
      ? 'Pauses and breaths — 15% of a spoken minute is not counted as words. A rough guide, not a limit; nothing here stops you writing.'
      : undefined,
  }
}
