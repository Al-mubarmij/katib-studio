# Teleprompter view options, "Elgato-style" — grounding, 2026-08-23

> **Superseded 2026-08-23 (research, ADR 0084).** Every "Size (unchanged, no new mapping
> needed)" / "no 4th step warranted" line below judged the shipped three fixed type-size
> steps (48/60/72pt) as already correct, on the narrower four-app pass available at the
> time. A follow-up DISCOVERY pass focused specifically on font-size controls
> (`research/shot-type-depiction-and-prompter-font-size.md`, Q2) found that call too
> narrow: all five apps it checked ship a continuous size control (a slider, or a ±
> stepper), never a closed named set. ADR 0084 replaces the three steps with a `− 48 pt
> +` stepper over 24–120pt. Left standing below rather than edited, per "the owner's
> live decisions outrank the written record" — see ADR 0084 for the full reasoning.

**Grounds:** `OPEN-QUESTIONS.md` §A8 (owner-restated 2026-08-23). **Owner's words:** the
teleprompter should have view options "like Elgato" — change the SIZE, the VIEW, the
SPEED, "and the like" — "not necessarily all the option, just enough, or all the high-ROI
that fits the studio." A curated subset modelled on the real Elgato Prompter app, not a
kitchen sink.

**Research base:** [`../research/teleprompter-apps-and-view-controls.md`](../research/teleprompter-apps-and-view-controls.md)
(new this pass, four real apps checked) plus
[`../research/video-player-and-preview-patterns.md` §7–§8](../research/video-player-and-preview-patterns.md#7-teleprompter-playback--already-shipped-and-it-already-uses-the-real-mechanism)
(2026-08-22, the first Elgato pass and the confirmed rAF scroll-engine precedent). This
spec adds nothing neither entry already backs; it turns their findings into file:line
build instructions.

**No application code was touched producing this spec.** Every file:line below was read at
HEAD of this worktree (branch `tp-options-grounding`) on 2026-08-23.

---

## 0. Baseline, verified against the running code (not assumed)

`apps/studio/src/pages/editor/TeleprompterLens.tsx` — the fourth read lens (ADR 0036 §1).
Verified, with corrections to the brief's summary where the code says something more
precise:

- **Size**: three named steps, `SIZES` at `TeleprompterLens.tsx:59-63` — `small` (48pt/64px
  rendered), `medium` (60pt/80px), `large` (72pt/96px), ADR 0057. State is a plain
  `useState<SizeId>('small')` (`:139`), rendered as a `role="group"` of PLAIN BUTTONS with
  `aria-pressed` (`:294-306`) — **not** `ChipRadioGroup` and **not** a native radio group.
  This predates ADR 0046 (N7 shipped before the guard existed) and is not currently
  flagged: `patterns.test.ts`'s single-choice-control row only fires on a literal
  `role="radio"`/`role="radiogroup"`, and this group uses neither role, so it passes the
  guard today without matching its own newer convention. Flagged as an incidental finding
  below, not something this spec's recommendation set changes.
- **Measure**: `MEASURE_CH = 60` (`:82`), a CSS `max-inline-size` in `ch`, never rewrapping
  the stored text.
- **Play/scroll**: constant-rate auto-scroll timed to the studio's ONE speaking clock
  (`spokenWpm`/`paceBasis`, `packages/core/src/targets.ts:157-194`), computed at
  `TeleprompterLens.tsx:226-255` as `pxPerMs = distance / (seconds * 1000)`, stepped every
  `requestAnimationFrame` tick by `(now - last) * pxPerMs`. `words`/`tempo` come from
  `:153` and `:159-167`. This is independently confirmed (not a studio invention) against
  two real open-source teleprompters' identical delta-time rAF engines
  (`video-player-and-preview-patterns.md` §7).
- **Explicitly refused, in the component's own header comment (`:34-36`) and formally in
  ADR 0036 (`decisions/0036-the-read-and-the-record.md:39,95`)**: NO MIRROR MODE ("mirroring
  exists for beam-splitter glass... would imply hardware the studio cannot know is
  attached") and no manual scroll-speed control (the rate IS the labelled clock, never "a
  pixels-per-second knob"). **This is also published, writer-facing Help copy today** —
  `apps/studio/src/pages/help/helpContent.ts:1037-1040`, a `term`/`note` pair titled "No
  mirror mode" stating the identical reason to the reader. Any build that adds Mirror must
  touch this Help entry in the same commit, or the Help page will assert a fact the app no
  longer has.
- **The Preview lens's gear (ADR 0076)** — the studio's own freshest "small set of view
  options on a playback surface" precedent, `apps/studio/src/pages/editor/PreviewLens.tsx:457-542`:
  a `pv-settings` wrapper holding a gear `<button aria-expanded>` (`:461-469`,
  `SettingsIcon` from `@/shared/icons`), which toggles a flat `role="group"` menu
  (`:470-541`, one level, no nested flyout — ADR 0076's own stated "no nested submenu"
  decision) containing: toggle buttons with `aria-pressed` for overlay layers (`:472-490`),
  a divider `<span className="pv-settings__sep">` (`:492`), `<select>` rows each wrapped in
  `<label className="pv-settings__row">` (`:494-528`, Frame and Language), and a `Size`
  row using a real `ChipRadioGroup` (`:530-539`, `apps/studio/src/pages/editor/ChipRadioGroup.tsx`).
  This is the exact shape to reuse for the teleprompter's new options — it already solved
  "toggle + picker + chip-radio, one flat menu, on a lens with a scroll surface under it."

---

## 1. What real apps actually ship — the enumerated controls

Full detail and sources in the new corpus entry
[`teleprompter-apps-and-view-controls.md`](../research/teleprompter-apps-and-view-controls.md).
Summary:

| Control | Elgato | PromptSmart | Parrot | Teleprompter Pro | BIGVU |
|---|---|---|---|---|---|
| Font size | yes | yes | yes (100 steps) | yes (+/-) | yes |
| Scroll speed (raw, absolute) | yes | yes + VoiceTrack (voice-follow) | yes (100 steps) | yes, plus Timed/Paging modes | yes, a plain WPM number, default 160 |
| Mirror / flip | yes — **beam-splitter glass, explicitly** | yes — **beam-splitter rigs, explicitly** | yes — **"if you're using optional teleprompter hardware," explicitly** | yes — **"a standard on-camera Teleprompter setup," explicitly** | "Mirror Front Camera" — a **different feature** (live camera preview, not text) |
| Margins / line spacing / colour | yes (Appearance group) | — | foreground/background colour | yes, plus a cue-indicator line and countdown timer | — |
| Auto-loop | yes | — | — | — | — |
| Reading position / current-line highlight | yes (with Constant or Voice Sync) | — | — | — | — |
| Per-line adaptive pacing | — | — | — | — | yes — "Adjust speed per line" |

**Universal across every app that has it at all**: font size, some form of scroll speed.
**Elgato-specific, not found elsewhere in this set**: Auto-loop, Reading Position +
current-line highlight (both from the 2026-08-22 pass; not re-disputed here).
**The one control every mirror-shipping app agrees on the REASON for**: it exists to
correct for a beam-splitter rig's optical reflection — see Finding 1 in the corpus entry
for the exact quotes.

---

## 2. The recommended high-ROI subset for THIS studio

The teleprompter is a **pre-production, script-rehearsal lens** — a writer previewing how
their own script reads, not a production rig with a camera or glass attached (the studio's
own stated pre-production boundary, and literally the reason ADR 0036 already refused
Mirror once). Judged against that:

### SIZE — extend, don't replace (worth it, low risk)

Already shipped and already correctly grounded (ADR 0057, the 48–72pt band). The owner
asked "extend or keep?" — **keep the three named steps; there is no evidenced reason to
add a fourth.** Every source in both passes (broadcast guides, Elgato, this studio's own
band research) converges on a narrow useful range around 48–72pt; none of the four newly
checked apps suggests the studio's steps are missing a rung a real workflow needs. If
anything is worth doing here, it's the pre-existing, unrelated incidental finding above
(the button group doesn't use `ChipRadioGroup`) — not a new size step.

### VIEW (Mirror) — DO NOT SHIP by default; a genuine tension, not a build item

**Recommendation: do not add Mirror**, on the strength of Finding 1 (corpus entry): four
for four real apps that ship it tie it explicitly and exclusively to a physical
beam-splitter/glass rig, which this studio cannot know is attached and, being
pre-production, has no reason to assume ever will be (the writer rehearsing in this lens
is looking at their own screen directly, not through reflective glass). This is not a new
conclusion — it CONFIRMS, at higher external-evidence confidence, the decision the studio
already made and already TOLD THE WRITER about (`helpContent.ts`'s own "No mirror mode"
Help entry). Building it now would mean deleting or falsifying that Help copy in the same
commit, and shipping a control that does nothing useful for the overwhelming majority of
writers who own no such rig — while doing active harm if toggled by accident (mirrored
text is not a "different view," it is unreadable without the glass).

**This is exactly the tension the standing rules ask to be surfaced, not resolved
silently**: the owner named Mirror by direct analogy to Elgato, and "the owner's live
decisions outrank the written record" — but that rule exists for cases where the owner
has actually reconsidered a specific fact, not for carrying an analogy across a context
the source app doesn't share. See §6 (owner confirmation) for the one question this
turns on.

### SPEED — worth it, but as a multiplier over the honest clock, not a raw number

**Recommendation: add it**, as a bounded **practice-speed multiplier** applied only to the
rehearsal scroll rate — see §3 for the full reasoning and §4 for the mechanism. This is
the one truly new, logic-bearing control in the subset, and it is the one the owner named
that has no existing lever in the lens today (Size already exists; Mirror has no honest
use here; Speed is the real gap).

**Verdict on "and the like":** the owner did not name a fourth control, and this spec
does not invent one. Auto-loop and current-line highlight remain real, already-grounded,
available candidates from the prior pass (`video-player-and-preview-patterns.md` §8) if a
later pass is asked to extend further — they are correctly excluded from THIS high-ROI
subset because the owner named three things, not five.

---

## 3. The SPEED tension, resolved

The teleprompter's scroll rate is deliberately not an arbitrary number — it IS the
labelled speaking clock (`spokenWpm`), the same figure the status bar, the chapters and
the Shorts lens all read (ADR 0015's "Two Clocks," ADR 0004's "no invented precision").
Three options, weighed:

- **(a) A pace multiplier around the measured clock** (e.g. 0.75×–1.5×, applied only to
  the scroll animation). **RECOMMENDED.** It never contradicts or replaces the honest
  number — the readout keeps stating the real measured wpm, and the multiplier is stated
  separately and honestly ("scrolling at 1.25× — about 188 wpm equivalent"). This is the
  same shape as a video player's playback-speed control (YouTube's own 0.25x–2x named
  steps over the video's real, fixed runtime — never presented as a new runtime, just a
  multiplier on the existing one), already shipped one lens over in this studio's own
  Preview lens family and grounded directly against Google's own help page (see the
  corpus entry, Finding 2).
- **(b) A raw speed control** (an absolute number or dial, independent of the measured
  clock) — what all four apps checked actually ship. **NOT recommended for this studio.**
  It is real practice, but only because none of those apps has a measured pace to anchor
  to; introducing one here would create a second "speed" fact with no stated relationship
  to the wpm the readout already prints beside it — the exact "two clocks disagreeing"
  failure ADR 0015 exists to prevent.
- **(c) Leave speed out entirely, as against the lens's honest-clock identity.** A
  legitimate, defensible position — but the owner explicitly named Speed as wanted, and
  option (a) satisfies the same want (rehearsing faster or slower than your own measured
  pace, a completely normal thing to want to do) without the identity conflict (c) is
  worried about. Recommending (a) over (c) because it is available and honest, not because
  (c) is wrong.

**Recommendation: (a).** What the owner must confirm: the exact named steps (a first
proposal below, §6) and whether the multiplier should reset to 1× on leaving the lens or
persist for the session — both are cheap either way.

---

## 4. Mapping to shipped seams — file:line

| Control | Where it lives (shipped seam to extend) | Mechanism |
|---|---|---|
| **Gear housing all three** | New `tp-settings`/`tp-gear` pair beside the existing `tp-head` controls (`TeleprompterLens.tsx:274-333`), copying `PreviewLens.tsx:457-542`'s `pv-settings`/`pv-gear`/`pv-settings__menu` shape verbatim (same `SettingsIcon` from `@/shared/icons`, same `aria-expanded` toggle button, same flat one-level `role="group"` menu — no nested flyout, matching ADR 0076's own decision). Alternative: keep Size as its own always-visible chip row (as today) and put only Mirror + Speed behind the gear, since Size already has a working, visible control — a form call for the build brief, not this spec. |
| **Size** (unchanged, no new mapping needed) | `SIZES`, `TeleprompterLens.tsx:59-63`; rendered `:294-306`. No change recommended. |
| **Mirror** (if the owner overrides §2's recommendation) | CSS-only. Target `.tp-scroll` (`TeleprompterLens.tsx:335-340`, styled `teleprompter.css:65-80`) with `transform: scaleX(-1)` when the toggle is on. `transform` does not affect `scrollTop`/scroll behaviour (it is a paint-time effect on a layer already independently scrolling), so the existing `scrollRef.current.scrollTop` code in the Play effect (`:226-255`) needs no change. State: a plain `useState<boolean>` beside `size`, same lifecycle. **Also touch**: `helpContent.ts:1002-1044`'s `TELEPROMPTER` Help page — the "No mirror mode" fact block (`:1037-1040`) must be replaced with a fact describing the real control, in the SAME commit (the vocabulary/precedent guards do not catch stale Help prose; this is a manual "same commit" obligation, not a build-failing check). |
| **Speed** | New `useState` for the multiplier (e.g. `speedMultiplier`, default `1`), read in the Play effect (`TeleprompterLens.tsx:226-255`): change `const pxPerMs = distance / (seconds * 1000)` (`:241`) to `const pxPerMs = (distance / (seconds * 1000)) * speedMultiplier`. The readout (`:319-324`) should state the multiplier plainly when it is not 1×, e.g. append `` · scrolling at {multiplier}× (~{Math.round(tempo * multiplier)} wpm equivalent)`` — never overwriting the honest `{tempo} wpm` figure already printed. |

---

## 5. Control shapes, transcribed — and guard obligations

- **Size**: unchanged (named steps, existing button group). *Incidental, not required by
  this spec*: the group does not use `ChipRadioGroup` and predates ADR 0046; bringing it
  in line with the Preview lens's own `ChipRadioGroup` Size row (`PreviewLens.tsx:530-539`)
  would be a small, separate, self-contained cleanup — flagged, not bundled into this
  ask.
- **Mirror** (if built): a single toggle — `aria-pressed` button, the exact pattern
  `PreviewLens.tsx:472-490`'s layer toggles already use (a boolean, not a choice among
  several options, so `ChipRadioGroup`/radio is the wrong shape here — a toggle button is
  the correct native-enough control for one on/off fact, matching `patterns.test.ts`'s own
  distinction between "a single choice among options" and a plain toggle).
- **Speed**: a `ChipRadioGroup` of named multiplier steps (single choice among several
  named options — the exact shape `patterns.test.ts:137-156` requires: a real
  `<input type="radio">` per option, reached through `ChipRadioGroup`), styled and placed
  the same way `PreviewLens.tsx:530-539`'s Size row is. NOT a slider and NOT a raw numeric
  field — per §3, this preserves ADR 0015's "no invented precision" rule and matches
  YouTube's own named-step convention rather than its newer free slider.

**Vocabulary guard (`apps/studio/src/app/vocabulary.test.ts`)**: checked directly —
"Mirror" is not a new word. It already appears as writer-facing text with exactly this
one meaning (`helpContent.ts:1038`, the "No mirror mode" Help term), so if built, this is
the SAME meaning going from absent to present, not a second meaning colliding with a
first — **no new vocabulary-table row is needed.** (For contrast: the codebase also uses
"mirror" as an internal, non-writer-facing engineering term for RTL interface mirroring
and for plain data-copying, e.g. `FR-U216`'s "mirroring stays as free as it was" —
irrelevant here because the guard only parses writer-facing string/JSX literals, and
neither of those senses is writer-facing prose.) "Speed" was checked too — no existing
writer-facing use found (`grep` clean), so it is a genuinely free word.

**Precedent guard (`apps/studio/src/app/precedents.test.ts`)**: `TeleprompterLens.tsx` is
already in the CENSUS and already carries a `Precedent:` line in its header comment. No
new census row is needed for this change — but the existing `Precedent:` line should gain
a pointer to `research/teleprompter-apps-and-view-controls.md` alongside its current
citation, so the file's own precedent trail states where the NEW controls (not just the
reading surface) were checked.

---

## 6. What the owner must confirm before build

1. **Mirror — build it or not?** The recommendation is NOT to build it (§2), on unanimous
   external evidence that it is a beam-splitter-hardware feature this studio cannot serve,
   corroborating the studio's own prior, already-published decision (ADR 0036, the Help
   page). If the owner has a real reason to want it anyway (e.g. writers who do rehearse
   against an actual glass rig), say so — the mechanism is trivial either way (§4).
2. **If Mirror ships anyway**: confirm the Help page copy is allowed to change in the same
   commit (it currently states a fact that would become false).
3. **Speed — confirm the multiplier framing** (§3, option a) rather than a raw absolute
   number, and confirm a first proposal for the named steps — e.g. **0.75× · 1× · 1.25× ·
   1.5×**, deliberately narrower than YouTube's own 0.25x–2x band (this is a rehearsal
   nudge around a real measured pace, not a skim-a-video range). The owner picks the exact
   steps; this spec does not.
4. **Where the controls live**: behind a new flat gear (matching the Preview lens, §4) vs.
   inline in the existing `tp-head` row the way Size is today. Both are shipped-pattern
   shapes; which one fits the teleprompter's narrower control-bar budget is a form call.
5. **Does the multiplier persist across a session**, or reset to 1× every time the lens is
   re-opened (matching Size's own current no-persistence behaviour)? Recommend matching
   Size for consistency, but it's the owner's call.

## 7. Risks / honest limits

- This spec's Mirror recommendation is a genuine reversal-of-analogy call, not a neutral
  fact — a person could reasonably read the owner's "like Elgato" instruction as already
  having settled it. It is surfaced rather than silently built OR silently dropped,
  per the standing rule that a live owner decision outranks a written record only where
  the owner has actually weighed the same fact this record turns on.
- The Speed multiplier's exact bounds (§6.3) are a genuine, unresolved product choice —
  too narrow and it does nothing useful, too wide and it invites treating the teleprompter
  as an arbitrary-speed device, which is the exact identity ADR 0015 protects.
- The `tp-sizes` button-group-vs-`ChipRadioGroup` inconsistency (§0, §5) is a real,
  pre-existing gap against ADR 0046's own newer convention, but it is not caused by and
  does not block this ask — flagged so it isn't lost, not folded into this build.
- The Elgato source itself could only be reached through third-party summaries a second
  time (403 both times); the finding this spec leans on hardest (Mirror = rig-only) does
  not depend on Elgato alone — it is corroborated by three OTHER apps fetched or
  search-aggregated independently, so the 403 does not weaken the conclusion, but the
  exact Elgato UI copy (control labels, exact wording) should still be re-verified from a
  screenshot or the app itself before any UI text is written to match Elgato's own words
  precisely.

---

## UPDATE 2026-08-23 — the owner decided ALL of it IN; the full 13-feature spec (as built, ADR 0083)

The sections above weighed the narrow Size/Mirror/Speed ask and recommended against Mirror.
The owner then decided the **full reading-option set IN** ("recommend and do"), including
Mirror. Everything below is the spec the build followed, mapped to the CURRENT post-P4
`TeleprompterLens.tsx` (ADR 0079 wrapped the readout in a basis card; line numbers here are
the built shape, not the pre-P4 spec). Wide research base:
[`../research/teleprompter-apps-and-view-controls.md`](../research/teleprompter-apps-and-view-controls.md),
"The WIDE discovery pass" section. Shipped as ADR 0083.

**Where the state and math live.** The option arrays and the honest-clock arithmetic are a
new pure module, `apps/studio/src/pages/editor/teleprompterView.ts`, unit-tested in
`teleprompterView.test.ts`. The component wires them to the DOM.

| # | Feature | Control shape | Shipped seam / mechanism |
|---|---|---|---|
| 1 | Speed multiplier | `ChipRadioGroup` 0.75/1/1.25/1.5× | Play effect `pxPerMs = (distance/(seconds*1000)) * speedFactor(speedId)`; readout appends "scrolling at N× (~M wpm equivalent)" only when factor ≠ 1. Honest `seconds` and wpm untouched (ADR 0015/0004). |
| 2 | Cue line | `aria-pressed` toggle (default on) | New `.tp-stage` non-scrolling wrapper; `.tp-cue-line-marker` child at `top: READING_POSITION%` (0.4). |
| 3 | Focus current line + dim | `aria-pressed` toggle (default off) | `updateReading()` reuses the per-`.tp-line` `getBoundingClientRect` walk; `classList` on the one current line; CSS `.tp-scroll.tp-focus-on .tp-line { opacity:.32 }` dims the rest. |
| 4 | Countdown before scroll | `aria-pressed` toggle (default on) + fixed ~3s | `countdown` state; Play sets it to 3; a `setTimeout` effect ticks to 0 then flips real `playing`. Centred numeral over the stage, `role="status"`. |
| 5 | Live clocks | text in head (always shown) | `playSeconds(words,tempo,factor)` + `clockAt(total,readFraction)`, both derived from the one pace; `formatFrontTime`; `readFraction` updated ~4/sec in `updateReading()`. |
| 6 | Keyboard control | scoped `document` keydown | FindReplaceBar's scoped-listener shape; Space play/pause, Esc/Home top, Arrows/± speed, `[`/`]`/PageUp/PageDown section; `e.key` only; stands aside for editable targets. |
| 7 | Auto-hide chrome | CSS keyed to `playing` | `.tp-head--reading { opacity:0; pointer-events:none }` with `:hover`/`:focus-within` reveal. |
| 8 | Mirror | `aria-pressed` toggle (default off) | `.tp-scroll--mirrored { transform: scaleX(-1) }` — paint-only, no scroll/measure impact. |
| 9 | Line spacing | `ChipRadioGroup` Standard/Relaxed/Loose | `--tp-line-height` inline → `.tp-scroll { line-height: var(--tp-line-height,1.5) }`; added to the `useLayoutEffect` deps so `measure()` re-runs. |
| 10 | Column width | `ChipRadioGroup` Narrow/Standard/Wide | `measureChOf(measureId)` → `.tp-stage` inline `maxInlineSize: Nch` (Standard=60ch, today's value). |
| 11 | Accessibility font | *(deferred)* | Fonts self-hosted, no CDN; neither OpenDyslexic nor Lexend vendored, and the pipeline needs network + a stale-path fix. Tracked follow-up (ADR 0083). |
| 12a | Reading theme | `ChipRadioGroup` Dark/Light (default Dark) | Two literal palettes on `.tp-stage[data-tp-theme='dark'\|'light'] .tp-scroll`, independent of app theme. |
| 12b | Text alignment | `ChipRadioGroup` Start/Center | `--tp-align` inline → `.tp-line { text-align: var(--tp-align, start) }` — LOGICAL, for per-line `dir="auto"` bidi. |
| 13 | Jump to section | "Section N of M" + two icon buttons in head | `data-section-index` on each `.tp-block`; `scrollIntoView`; current section tracked by the same `updateReading()` walk (`sectionIndexAt`); a jump pauses playback. |

**The gear layout** (transcribing PreviewLens's `pv-settings`, ADR 0076, as `tp-settings`):
toggles (Cue line, Focus current line, Countdown before play, Mirror), a divider, then the
chip-radio rows (Speed, Line spacing, Column width, Reading theme, Text alignment). The
head keeps Play, Back-to-the-top, Size, the section counter, and the live clock always
visible (auto-hide fades them during a read).

**Guards:** vocabulary (no reserved-word collision — Mirror/Cue/Focus/etc. are all free),
patterns (single-choice = `ChipRadioGroup`; booleans = `aria-pressed` buttons; icons from
`@/shared/icons`), precedents (the file's `Precedent:` line now cites the corpus entry and
this spec). `PUBLISH_BUILDER_REVISION` unchanged — display-only, no exported byte changes.

**The Mirror reversal** touches ADR 0036 (two dated notes), `helpContent.ts` (the "No
mirror mode" fact → a real Mirror fact) and the component header comment, all in the ADR
0083 commit.
