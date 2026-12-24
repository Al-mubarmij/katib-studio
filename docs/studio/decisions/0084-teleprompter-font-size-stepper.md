# ADR 0084 — Teleprompter font-size stepper: a continuous pt range, not three steps

- Status: accepted. **ADR 0257 VD-10** (2026-12-24) changes two things here: there is a size for Arabic and one for English, each with its font, and the two steppers stand in the settings gear, not in the head. They are kept for the reader on the device. The form of the stepper, its range, its step and the 48pt it opens at stand.
- Date: 2026-08-23
- Phase: a self-contained, display-only fix to the teleprompter read lens (ADR 0036 §1,
  ADR 0083). Not a numbered roadmap phase — the same "self-contained capability
  addition to a shipped lens" shape ADR 0083 itself used.
- Grounding: `research/shot-type-depiction-and-prompter-font-size.md` (Q2, checked
  2026-08-23) — a DISCOVERY pass over five real prompter apps' font-size controls
  (Teleprompter.com, Teleprompter Pro, PitchHub Studio Teleprompter, CuePrompter,
  VideoMyJob) plus generic keyboard-driven prompters.
- Relates: ADR 0083 (shipped the type size's three fixed steps as already-correct
  baseline; **this ADR reverses that call with new evidence** — see below), ADR 0036
  (the lens itself), ADR 0004 (no invented precision — the range stated below is named
  as a judgement call, not a spec figure), ADR 0046 (the precedent table — the stepper
  transcribes a real control, not an invented one).

## In plain terms

The teleprompter's type size used to be three buttons: 48pt, 60pt, 72pt. A research pass
looked at how real teleprompter apps let you change size and found that **every one of
them gives a continuous control** — a slider, or a ± stepper — never a closed set of
three choices. The reason is simple: how big the text needs to be depends on how far you
are sitting from the screen, and the studio has no way to know that. So the three
buttons are replaced with a stepper: a number in points, with a − button and a + button
beside it, the same shape Google Docs and Word use for their own font-size box. The
default is still 48pt. The range is now much wider — 24pt to 120pt, moving 4pt at a
time — instead of only three fixed choices.

## Why this reverses ADR 0083's grounding, and the evidence in hand

ADR 0083's own grounding pass (`reference/teleprompter-options-grounding-2026-08-23.md`)
judged the shipped three steps as **"already covered... no 4th step warranted"** — see
that file's "Size (unchanged, no new mapping needed)" line, and
`docs/studio/OPEN-QUESTIONS.md` §A8's "Size — already covered (48/60/72pt); no 4th step
warranted." That call was reasonable on the evidence available at the time (a narrower
first pass, four apps, focused on Speed and Mirror). It undersold Size.

The new DISCOVERY pass looked specifically and only at font-size controls, across five
apps, and found a consistent pattern the first pass never checked for:

- **Teleprompter.com** — a font-size **slider bar**.
- **Teleprompter Pro** (iPhone/iPad/Mac) — a **+/− stepper**: "Use the `–` and `+`
  buttons to adjust the text size."
- **PitchHub Studio Teleprompter** — Small/Medium/Large presets **plus a free slider on
  top** — the one app with named steps at all, and even it pairs them with a continuous
  control rather than shipping presets alone.
- **VideoMyJob** — **+/− icons**.
- Generic keyboard-driven prompters — **arrow keys**, a continuous nudge.

Not one of the five is a closed set of named sizes with no free control. The honest gap
the research also found: almost no app publishes hard min/max numbers, so a range has to
be a stated judgement call, not a transcribed spec figure — which the section below
states plainly, per ADR 0004.

**Per "the owner's live decisions outrank the written record," this is recorded beside
the original rather than by erasing it** (the same practice ADR 0083 used for ADR 0036's
mirror reversal): `reference/teleprompter-options-grounding-2026-08-23.md` and
`docs/studio/OPEN-QUESTIONS.md` §A8 both gain a dated note pointing here, and this ADR's
own text states the reversal rather than hiding it.

## What was built

**The control form — transcribed, not invented.** A compact `− 48 pt +` stepper: two
buttons (`ed-control tp-size-step`, the shared button primitive already used for
Play/Back-to-the-top/section-jump in this same head row) around a numeric readout
(`tp-size-readout`). This is the Google Docs / Microsoft Word font-size box's own shape —
a numeric pt value with − and + steppers — chosen because it is the familiar,
already-known form for "pick a point size," and because the corpus's own closest analog
(Teleprompter Pro, VideoMyJob) is exactly a ± stepper, not a slider. The studio has no
shipped range-input (slider) pattern, so a slider would have been a new control family
for one feature; the stepper reuses what already exists.

**Range and step.** `SIZE_MIN_PT = 24`, `SIZE_MAX_PT = 120`, `SIZE_STEP_PT = 4`,
`SIZE_DEFAULT_PT = 48` (`teleprompterView.ts`). The default is unchanged from the old
floor. The range is a **deliberately wide, sane band**, named honestly as a judgement
call rather than a transcribed number, because the research's own honest finding is that
almost no app publishes hard min/max figures: 24pt is low enough to be a genuinely
useful small size on a laptop screen held close (well under the old 48pt floor, which
existed only because it was ADR 0036/R10's *starting* recommendation, not a technical
floor); 120pt is well above the old 72pt ceiling, high enough for real distance reading
on a large external monitor or a physical prompter rig, and still a plain round number a
few presses past the old top step. 4pt steps keep the ladder fine enough to feel
continuous (24 steps end to end) without being fussy to press through.

**The pt→px ratio is unchanged.** The three old steps rendered at 48pt→64px,
60pt→80px, 72pt→96px — exactly ×4/3. `sizePxOf(pt)` applies that same ratio to every pt
value the stepper can now reach, so 48pt still renders identically to before, and the
new range extends the same relationship rather than introducing a second one.

**Clamped at both ends, with a real accessible name.** `stepSizePt(pt, direction)`
clamps to `[SIZE_MIN_PT, SIZE_MAX_PT]`; the − button is `disabled` at the floor and the
+ button `disabled` at the ceiling, rather than silently no-op-ing. The group keeps the
exact `aria-label="Prompter type size"` the three old chips carried, so nothing about
the control's accessible name changed; the readout carries `aria-live="polite"` so a
screen-reader user hears the new value on every press, and each button has its own
`aria-label` ("Decrease type size" / "Increase type size").

**Where it lives.** _(Superseded 2026-12-24, ADR 0257 VD-10: two rows in the settings gear, a
font and a size for each language. As built here:)_ In the head, in the exact place the three
chips were — not moved into the settings gear. Size is a primary reading control (the research treats it as the
first thing a reader adjusts), so it stays visible at all times, the same posture ADR
0083 already gave it.

**The math moved to `teleprompterView.ts`.** `clampSizePt`, `stepSizePt` and `sizePxOf`
join the file's other pure option arithmetic (`stepSpeed`, `lineHeightOf`, `measureChOf`
etc.), unit-tested there (`teleprompterView.test.ts`) rather than only through the
browser harness, which HANDOFF's constraint 7 already documents as unreliable for key
events and animation timing. `TeleprompterLens.tsx` stays a thin shell over it: the `size`
state is now a plain `number` (previously a three-value id union), and the two
`fontSize` applications, the measure/scroll effect dependency arrays, and the px
derivation all read the same `size` value they always did — nothing downstream needed a
second update beyond swapping the id-union type for `number`.

## What did NOT change

- **Nothing else about the lens.** No other ADR 0083 control (speed, cue line,
  focus/dim, countdown, clocks, keyboard, auto-hide, mirror, line spacing, column width,
  reading theme, alignment, section jump) is touched.
- **No persistence.** _(Superseded 2026-12-24, ADR 0257 VD-10: kept with the reader's preferences on
  the device, never with the document.)_ The size stays session-only `useState`, matching every other view
  option's no-persistence (ADR 0036/0083).
- **Text characters, not a new icon.** The − and + glyphs are plain Unicode text
  characters inside the existing button primitive, not a new inline `<svg>` — the
  studio's one icon component set (`shared/icons.tsx`) is untouched, and
  `patterns.test.ts`'s drawn-icon row is not implicated.

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** No new reserved word needed. "Size" is
  not in the reserved table at all (only `reel`, `thread`, `youtube` are), so the
  existing `aria-label="Prompter type size"` wording carries over unchanged with no
  collision to check.
- **`patterns.test.ts` (one pattern, one implementation).** The two stepper buttons are
  the shared `.ed-control` button primitive already used four times in this same head
  row (Play, Back to the top, and the two section-jump buttons) — not a new control
  family. No `role`, no hand-rolled radio/tablist/splitter, no new `<svg>`. Green with no
  new row needed.
- **`precedents.test.ts` (one surface, one named precedent).** `TeleprompterLens.tsx` was
  already in the CENSUS with a `Precedent:` line; that comment gains a sentence citing
  `research/shot-type-depiction-and-prompter-font-size.md` (Q2) for the stepper's form,
  alongside the file's existing citations. The corpus entry exists on disk.
- **`studio:a11y` (jsx-a11y strict + patterns).** Both buttons are ordinary focusable
  `<button>` elements with their own `aria-label`s and a `disabled` state at each bound;
  the readout is a plain `<span aria-live="polite">`. Green, no new exception.

## `PUBLISH_BUILDER_REVISION`

Display-only. This changes only how the type size is CHOSEN and RENDERED inside the
teleprompter lens — it does not touch `toAutocue()`, the `.txt` teleprompter export, or
any packet builder (grep-confirmed: `size`/`SIZES`/the new size functions appear only in
`TeleprompterLens.tsx` and `teleprompterView.ts`, neither of which any export or
publish-packet code imports). `PUBLISH_BUILDER_REVISION` is **not** bumped.

## Feature Register

No `FR-U###` row moves. This is a display fix to an already-shipped capability (the
teleprompter lens's type-size control, under ADR 0036 §1 / ADR 0083), not a recovery, a
disposition change, or a new registered capability.

## Consequences

- The teleprompter's type size is now a genuinely wide, continuous-feeling range instead
  of three fixed points, matching what every real prompter app checked in this pass
  offers.
- `reference/teleprompter-options-grounding-2026-08-23.md` and
  `docs/studio/OPEN-QUESTIONS.md` §A8 both carry a dated note recording that their
  "Size — no 4th step warranted" call is superseded here, rather than being silently
  edited or left to quietly disagree with the shipped app.
- `docs/studio/decisions/0083-teleprompter-view-options.md` is left as written — it never
  claimed anything about Size beyond describing the baseline, so no note was needed
  there itself; the superseded claim lived in its grounding document and in
  OPEN-QUESTIONS, both of which are now corrected in place.

## What was deferred, not built

- **An editable numeric field.** The readout is a `− 48 pt +` display, not a typable
  text box a writer could enter an arbitrary number into (the way a real Word/Docs box
  also accepts direct typing). The research's cited precedents (Teleprompter Pro,
  VideoMyJob) are stepper-only with no typed entry, so a plain readout is the
  transcribed form; a typable field is a real, larger feature (validation, clamping
  on blur, IME/RTL digit entry) that was not asked for and is not built here.
- **A slider.** PitchHub is the one app that pairs presets with a slider, but the studio
  ships no range-input pattern anywhere, and inventing one for a single control would be
  exactly the kind of unchecked new-primitive the precedent rule exists to stop. A
  stepper needed no new primitive; a slider would have.
