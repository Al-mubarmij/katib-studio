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

## Addendum 2026-08-27 — the Safari stall: the retired hypothesis was right, in the browser the probes never ran

**The report.** After the transport unit landed, the owner reported: "the prompter
works in chrome but not in safari." That is the new report the honest-limit line above
anticipated — and it names the missing variable in the whole diagnosis: the browser.

**The mechanism.** The play loop advanced the scroll by reading it back from the DOM:
`scroller.scrollTop += (now - last) * pxPerMs`. At reading pace that per-frame delta
is well under 1px. Chrome stores fractional scroll offsets, so the tiny additions
accumulate — which is exactly why four real-Chromium probes (commit `0350097`) could
not reproduce a stall and the sub-pixel hypothesis was retired. Safari rounds
`scrollTop` to whole pixels on write and read, so the read-modify-write rounds back to
its starting value every frame and the scroll never moves. The hypothesis was correct;
the probes only ever ran it in the engine that cannot exhibit it.

**The fix.** The loop now keeps its position as a LOCAL float and assigns it, never
reading it back: `position` starts at `scroller.scrollTop`, each frame runs
`position = min(distance, position + (now − last) × pxPerMs)` then writes
`scroller.scrollTop = position`, and the end check reads `position`, not the DOM. This
is the real prompter engines' own shape — Cuevora and Eyevinn (the corpus's cited
scroll engines, `research/video-player-and-preview-patterns.md` §7) both drive
position as their own accumulated delta-time variable. One exception, because only
the WHEEL pauses playback (the lens's "any manual interaction wins" rule has no
scroll-event pause, so a scrollbar drag would otherwise be snapped back by the float):
when the DOM position has drifted from the loop's own float by more than
`MANUAL_SCROLL_EPSILON_PX` (2px — more than Safari's rounding can explain), the loop
adopts the reader's position and reads on from there. The step arithmetic is
`playheadStep()` in `teleprompterView.ts`, unit-tested including a simulated
integer-rounding DOM; `e2e/teleprompter.spec.ts` additionally pins the SUB-PIXEL
regime (two 1-second samples must advance by >5px and <200px), so a future
"just scroll faster" change cannot mask this stall class.

**The honest verification limit.** Real Safari cannot be driven by this repo's
harness: Playwright's WebKit is Apple's engine, not the Safari app
(`playwright.config.ts`'s own header states it, per ADR 0126) — and that WebKit build
passed the spec even BEFORE this fix, so it demonstrably does not share the Safari
app's rounding. The closing verification is therefore the OWNER's next try in real
Safari, stated plainly rather than implied covered.

## Addendum 2 — 2026-08-27: §2's pause glyph was audited and corrected — the countdown numeral ships instead (G4-i)

The build-wave audit ([`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
§G4(i), grounded by [`research/teleprompter-apps-and-view-controls.md`](../research/teleprompter-apps-and-view-controls.md)
eighth pass) checked §2's own reasoning — "the way a player shows pause while it
buffers" — against real sources, and it does not hold. The real buffering convention
is a **spinner**, a separate element (Video.js ships `vjs-loading-spinner` distinct
from `PlayToggle`, the very component this transport's icon pair was transcribed
from), never a repurposed pause icon. And the grounding §2 cited (T1(a)) had offered
exactly two forms — keep "Starting…" as text, or show the countdown numeral — stating
plainly it found no icon precedent for a countdown; the pause glyph was an invented
third path.

**What ships now:** during the 3-2-1 the button face shows the **countdown numeral**
— the grounding's own second option, the same number the stage already draws, so a
viewer reads it as what it is: a timer running down before the start. `aria-pressed`
stays on through the countdown (the audit confirmed this half independently: the
second press genuinely cancels the start, so the control is honestly in an "on"
state), the accessible name is unchanged, and the numeral is `aria-hidden` because
the stage's `role="status"` countdown already announces it. §2's cancel-visibility
point (register F2) is preserved — carried now by the pressed state and the counting
face rather than a borrowed glyph. Pinned by `e2e/teleprompter.spec.ts` ("the
transport is the icon pair"): the numeral during the countdown, the pause icon only
after it clears.

## Addendum 3 — 2026-08-27: the two opacity transitions now route through the central reduced-motion tokens (G23/B5)

The build-wave craft audit
([`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
§G23, grounded by
[`research/interaction-craft-and-polish.md`](../research/interaction-craft-and-polish.md)'s
B5 finding) found the one real accessibility regression in the whole 34-dimension
craft audit sitting in this lens: `teleprompter.css:179` (`.tp-line`'s focus/dim fade)
and `teleprompter.css:335` (`.tp-head--reading`'s auto-hide fade) each hardcoded a
plain `150ms ease` / `200ms ease` transition, sitting entirely outside the app's own
central reduced-motion mechanism (`packages/ui/src/tokens/warraq.css:324-331`, which
zeroes `--w-motion-overlay` under `prefers-reduced-motion: reduce` in ONE place so
every token-based transition respects it automatically). A user with the OS
reduced-motion preference set still got both fades.

**The fix**, a mechanical swap, not a redesign: both transitions now read
`transition: opacity var(--w-motion-overlay) var(--w-motion-easing);` — the exact
shape every other compliant transition in this app already uses (`preview.css`,
`clips.css`, `coverage.css`). No other behaviour changes: the fade still runs at the
same 150/240ms-scale pace it always has (`--w-motion-overlay` is 150ms), only its
source moved from a literal to the shared token, and reduced motion now silences it
the same way it silences everything else.

Pinned by `apps/studio/src/pages/editor/teleprompterReducedMotion.test.ts`, which
reads `teleprompter.css` directly (jsdom cannot observe a real transition) and
asserts both rules use the token pair, no hardcoded `Nms` duration remains anywhere
in the file, and the token itself really does zero under
`prefers-reduced-motion: reduce` in `warraq.css`.
