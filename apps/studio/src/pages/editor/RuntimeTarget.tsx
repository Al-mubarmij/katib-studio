import { useEffect, useRef } from 'react'
import {
  chromeCount,
  clockTempos,
  formatMinutes,
  isSpokenSurface,
  MAX_TARGET_MINUTES,
  MAX_TARGET_WPM,
  MIN_TARGET_WPM,
  paceBasis,
  plansLengths,
  runtimeTargetOf,
  setTargetMinutes,
  setTargetWpm,
  targetMethod,
  targetReadout,
} from '@katib/core'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useStudio } from '@/features/session/StudioProvider'
import { NumberField } from '@/shared/NumberField'
import { Row } from './InspectorTab'

/**
 * The runtime GOAL and how far in the script is (`targets.ts`, ledger §4d).
 *
 * A goal is two numbers and it never gates anything: it is here to be glanced at, and
 * going past it is a fact rather than an error. Every writing tool that has targets —
 * Scrivener's Project Targets, Ulysses' Goals — behaves this way, and none of them
 * blocks a keystroke.
 *
 * The pace is the Format's own speaking clock unless the writer sets their own, which
 * every real timing tool lets them do; the readout always says which pace it counted
 * at, so the number can never read as a fact about their delivery. The word budget is
 * plain arithmetic and carries its own method line (ADR 0004) — 15% is taken off for
 * the pauses and breaths a read has and a page does not.
 */
export function RuntimeTarget({ label, reveal = false, onRevealed }: { label: string; reveal?: boolean; onRevealed?: () => void }) {
  const minutes = useRef<HTMLInputElement>(null)
  // The row is the last of the last card in a panel that scrolls (about 1,300 px down at 720, C-051),
  // so it is brought to view as well as focused.
  useEffect(() => {
    if (!reveal || !minutes.current) return
    minutes.current.focus()
    minutes.current.scrollIntoView({ block: 'nearest' })
    onRevealed?.()
  }, [reveal, onRevealed])
  const { activeDocument, activeFormat, editTarget } = useStudio()
  // The writer's studio-wide pace (N6). It sits between the Format's clock and this
  // document's own override: an empty pace field here now reads as "my usual pace"
  // rather than as the Format's, which is what the setting means.
  const { pace } = usePreferences()
  const target = activeDocument ? runtimeTargetOf(activeDocument) : undefined
  const readout = activeDocument
    ? targetReadout(activeDocument, target, activeFormat, pace)
    : null
  // The honest clock (ADR 0042 §1) — the SAME sentence every other pace-bearing surface
  // renders, so this hint reads as "the ladder, explained here" rather than a fifth
  // sentence about the same number.
  const basis = activeDocument ? paceBasis(activeDocument, activeFormat, pace) : null
  const formatPace = clockTempos(activeFormat, pace).speakingWpm
  if (!activeDocument) return null
  // A runtime target is "I am aiming at an eight-minute video": it is stated in minutes
  // of SPEECH and counted on the speaking clock (`targets.ts`'s own rule 2). For a
  // Newsletter, Thread or Article there is no such number to aim at, so the whole group
  // is HIDDEN rather than greyed — the Inspector's rule for a surface that belongs to
  // another Format (ADR 0149 phase 2b's split, applied again here by ADR 0169). A target
  // stored before this stays on disk untouched; it is simply not shown or edited.
  if (!isSpokenSurface(activeFormat)) return null
  return (
    <>
      <div className="ed-insp-row">
        {/* "Runtime target", not the bare "Target" it said until F6 (C-051). A writer
            hunting for how long the video should be searched two other surfaces and
            gave up, on a page whose own word for the fact was one that could mean a
            word count, an audience or a deadline. The word is label-only — the field
            id, the record and every stored byte are untouched — and it now matches what
            Help, Preferences and both pointers already call this number. The Section
            card's "Runtime" above is the same word doing the same job one row down: what
            plays, measured there and aimed at here. */}
        <label className="w-label ed-insp-key" htmlFor="ed-insp-target-minutes">
          {label}
        </label>
        <span className="w-value ed-insp-val ed-insp-target">
          <NumberField
            ref={minutes}
            id="ed-insp-target-minutes"
            className="w-value ed-insp-number"
            min={1}
            max={MAX_TARGET_MINUTES}
            placeholder="—"
            value={target?.minutes}
            onChange={(minutes) => editTarget((current) => setTargetMinutes(current, minutes), 'target:minutes')}
          />
          <span className="w-meta ed-insp-unit">minutes</span>
        </span>
      </div>
      {readout ? (
        <>
          <div className="ed-insp-row">
            <label className="w-label ed-insp-key" htmlFor="ed-insp-target-wpm">
              Pace
            </label>
            <span className="w-value ed-insp-val ed-insp-target">
              <NumberField
                id="ed-insp-target-wpm"
                className="w-value ed-insp-number"
                min={MIN_TARGET_WPM}
                max={MAX_TARGET_WPM}
                placeholder={String(formatPace)}
                value={target?.wpm}
                onChange={(wpm) => editTarget((current) => setTargetWpm(current, wpm), 'target:wpm')}
              />
              <span className="w-meta ed-insp-unit">words a minute</span>
            </span>
          </div>
          {plansLengths(activeFormat) ? null : <><Row label="Words">
            {chromeCount(readout.words)} of{' '}
            {chromeCount(readout.budgetWords)}
            {readout.over
              ? ` — ${chromeCount(Math.abs(readout.remainingWords))} over`
              : ` — ${chromeCount(readout.remainingWords)} to go`}
          </Row>
          <Row label="Plays">≈ {formatMinutes(readout.playsMinutes)}</Row>
          <p className="w-note ed-insp-note">{basis ? targetMethod(basis, readout) : null}</p></>}
        </>
      ) : plansLengths(activeFormat) ? null : (
        <p className="w-note ed-insp-note">
          No runtime target yet. Enter the runtime you are aiming at and this says how
          many words that is — a guide.
        </p>
      )}
    </>
  )
}
