# ADR 0132 — The teleprompter transport re-grounded: icons, the reading-line padding, and the compact readout

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27
  ([`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  issues 1–4 and found-item F1), built to the owner's stated rules for the pass: roots
  not patches, no invented implementations, conventional form only.
- **Grounding:** [`reference/owner-feedback-grounding-2026-08-27.md`](../reference/owner-feedback-grounding-2026-08-27.md)
  §T1 and [`research/teleprompter-apps-and-view-controls.md`](../research/teleprompter-apps-and-view-controls.md)
  seventh pass (Plyr/Video.js transport form; Cuevora/Eyevinn scroll padding).
- **Amends:** ADR 0036 (the lens's original transport), ADR 0083 (view options — its
  readout line), neither reverted: the lens's model, options and clock are untouched.

## Context

The owner's live review reported the teleprompter "not working when you press play,"
rejected the text-labelled transport ("no one puts play — every[one] uses icon"), the
text "Back to the top" button, and the sentence-long readout under the controls.

Diagnosis (real-Chromium Playwright probes, four scenarios, commit `0350097`) refuted
the first hypothesis — Play scrolls correctly at HEAD in Chromium at DPR 1 and 2, with
long, short and Arabic scripts. The grounding pass then found the real, structural
defect: **the scroll box had no lead-in/lead-out padding.** Real prompters pad
asymmetrically around the reading line — Cuevora (small top padding, `60vh` bottom,
focus line at 40%, independently matching this studio's own `READING_POSITION = 0.4`)
and Eyevinn (text enters from below the line) both ship it — so the first line starts
ON the reading line and the last line can scroll up to it. Without it, the cue line sat
over mid-script text at rest, the opening and closing lines could never be read at it,
and a short script had zero scroll distance, making Play a silent no-op (the
`distance <= 0` bail). That is "not how a prompter behaves" — most plausibly what the
owner saw.

## Decision

1. **Icon transport.** Play/Pause reuses `PlayTriangleIcon`/`PauseIcon`
   (`shared/icons.tsx`) — the glyphs the Preview lens already transcribed from
   Plyr/Video.js (ADR 0074 addendum) — with the name on the button
   (`aria-label`/`title`), never printed on its face. "Back to the top" becomes one new
   `RestartIcon` (the lucide/Feather `rotate-ccw` family; Plyr ships "Restart" as its
   own control, distinct from rewind), `aria-label="Restart"`.
2. **The countdown counts as playing.** While the 3-2-1 runs, the button shows the
   pause glyph and `aria-pressed` is on — the way a player shows pause while it
   buffers; the stage's own countdown numerals say what is happening. This also makes
   the previously silent press-during-countdown cancel a visible act (register F2).
3. **Reading-line padding.** `.tp-scroll` trades its flat `padding-block` for
   `calc(box × READING_POSITION)` lead-in and `calc(box × (1 − READING_POSITION))`
   lead-out, the fraction handed in as `--tp-lead` so the cue line's position keeps ONE
   home. The first line now rests on the cue line, the last line ends on it, and any
   non-empty script has real scroll distance — one change closes both the short-script
   silent no-op and the unreadable first/last screenful. (Cuevora's own numbers are
   evidence for the SHAPE; the studio derives its fractions from its own constant
   rather than copying `60vh`.)
4. **Compact readout.** The always-visible line is now `N words · N wpm` (plus the
   speed step when it isn't 1×). The method and the honest estimate wording — words a
   line, words a screen, "measured from this lens as it stands, an estimate" — moved
   into the readout's existing `BasisCard` body, the disclosure surface ADR 0079 built
   for exactly this. The honesty is relocated, not deleted (ADR 0004); the elapsed/left
   clock (§5 of ADR 0083) is untouched.

## Consequences

- `e2e/teleprompter.spec.ts` pins all of it in a real browser (the pane fires zero rAF
  frames and can never verify playback): Play scrolls at pace and keeps scrolling; the
  first line rests at the reading fraction; a one-line script has scroll room and
  plays; the transport is the icon pair with accessible names, Restart returns to
  rest.
- Play-at-the-end needs no new mechanism: the grounding found real players hand-roll
  this differently (MIXED), and Restart already gives the one-press "go again."
- The lens's Playwright-only verifiability stands: jsdom and the browser pane still
  cannot observe playback (HANDOFF constraint 7).
- Honest limit: the owner's original "press Play, nothing scrolls" was never
  reproduced as reported; the padding defect is the confirmed structural failure that
  presents that way. If the owner still sees a dead Play in a fresh tab after this,
  that is a new report against a now-pinned baseline.
