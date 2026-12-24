# ADR 0083 — Teleprompter view options: reading aids, speed, mirror, readability

- Status: accepted
- Date: 2026-08-23
- Phase: an owner-adopted reshape of the teleprompter read lens (ADR 0036 §1), decided
  with "recommend and do." Not a numbered roadmap phase; a self-contained capability
  addition to a shipped lens.
- Grounding: `reference/teleprompter-options-grounding-2026-08-23.md` (the 13-feature
  spec, each mapped to a shipped seam) and its corpus entry
  `research/teleprompter-apps-and-view-controls.md` (Elgato, Teleprompter Pro,
  PromptSmart, Parrot, Teleprompter.com and others, checked control by control).
- Relates: ADR 0036 (the teleprompter lens; **this ADR reverses its "no mirror mode" and
  amends its out-of-scope list** — see below), ADR 0015 (two clocks — speed is a
  multiplier over the one pace, never a second clock), ADR 0004 (no invented precision —
  the multiplier states its wpm-equivalent beside the honest figure, never in place of
  it), ADR 0076 (the flat settings gear this transcribes from the Preview lens), ADR 0044
  (the one-implementation pattern table — the single-choice controls are real
  `ChipRadioGroup` radios), ADR 0046 (the precedent table — the new controls cite the
  teleprompter corpus entry), ADR 0079 (the basis card the readout already sits in).

## In plain terms

The teleprompter used to be a scroll with three type sizes and a Play button. Real
teleprompter apps give the reader far more: a line to rest the eye on, a way to dim
everything but the line you are on, a countdown before it starts, a clock, keyboard
control, a mirror flip, and choices for spacing, width, theme and alignment. The owner
asked for that set, said "recommend and do," and this builds thirteen of those controls —
transcribed from what real prompter apps actually ship, not invented — while keeping the
studio's own honesty rules: the speed control is a **multiplier over the one measured
pace**, never a second competing number, and it states the wpm it is equivalent to beside
the real figure.

## What was built — the 13 features

All state is session-only _(but each language's font and size, kept for the reader on the device
since ADR 0257 VD-10)_, matching the type size's own no-persistence (the per-document
persistence ADR 0036 refused stays refused). Controls live either in the always-visible
head row or behind a **flat settings gear**, transcribed from the Preview lens's own gear
(ADR 0076): toggles above a divider, named-step chip-radio rows below.

1. **Speed multiplier** — named steps 0.75× · 1× · 1.25× · 1.5× (`ChipRadioGroup`),
   narrower than a video player's 0.25×–2× because this nudges a *measured* pace, not an
   arbitrary video. In the Play effect the honest `pxPerMs` is multiplied by the factor;
   the honest `wpm` figure in the readout is untouched, and when the factor is not 1 the
   readout appends "scrolling at N× (~M wpm equivalent)" — ADR 0004's labelled value
   applied to a rate (ADR 0015: it scales the one clock, never a second one).
2. **Cue line** — a fixed horizontal rule at 40% of the reading surface's height, drawn on
   a new non-scrolling **stage** wrapper so it holds its place over the moving text. Its
   position comes from one shared `READING_POSITION` constant.
3. **Focus current line + dim** — a toggle. The current line (the one at the reading
   position) is vivid; CSS dims every other line, so passed and upcoming lines dim
   identically. It reuses the SAME per-`.tp-line` `getBoundingClientRect` walk the estimate
   already does — no second measurement system — and applies the change by direct
   `classList` on the one current line inside the scroll loop, never a per-frame React
   re-render.
4. **Countdown before scroll** — a ~3s pre-roll (a big centred numeral over the stage, the script dimmed behind it,
   `role="status"`), on by default and toggleable in the gear. Play sets `countdown = 3`;
   a `setTimeout`-driven effect ticks it to zero and hands off to the real Play effect,
   which only ever sees `playing` flip once.
5. **Live clocks** — elapsed and remaining, in the head. Both derived from the same pace
   and multiplier the scroll uses (via `playSeconds`/`clockAt`), never an independent
   stopwatch, so they cannot drift from the labelled pace. Formatted with the shared
   `formatFrontTime`, updated ~4/sec.
6. **Keyboard control** — a scoped `document` keydown listener (the FindReplaceBar shape,
   not the app-wide registry): Space plays/pauses, Escape/Home go back to the top (Escape
   closes the gear first if open), Arrows and +/− step the speed ladder, brackets and
   PageUp/PageDown jump section. Matched on `e.key`, never `e.code`; stands aside for
   editable fields so a writer can still type a space.
7. **Auto-hide controls while scrolling** — pure CSS keyed to `playing`: the head fades and
   stops catching the pointer during a read, and hover or keyboard focus brings it
   straight back (the escape hatch is load-bearing — without it Pause is unreachable).
8. **Mirror** — a toggle that applies `transform: scaleX(-1)` to the scroll. Paint-only:
   it touches no `scrollTop` and no measurement, so no other feature changes to coexist
   with it. **This reverses ADR 0036's refusal** — see below.
9. **Line spacing** — named steps Standard (1.5) · Relaxed (1.75) · Loose (2), R4's own
   "1.5 to double" band, set as a CSS variable read by the scroll's `line-height`. The
   estimate re-measures through the existing code because it already reads the computed
   line height.
10. **Column width** — named steps Narrow (48ch) · Standard (60ch, today's value) · Wide
    (72ch), the View ▸ Editor-width named-step precedent. Standard is unchanged, so a
    writer who never opens the gear sees no difference.
11. **Reading theme** — the teleprompter's OWN two literal high-contrast palettes (Dark /
    Light), independent of the app theme, because a presenter reads under lights and wants
    maximum contrast, not "whichever theme my editor is in." Default Dark, the prompter
    convention every prompter app ships and the one the CSS already aspired to. Set on the
    stage so the panel and the overlays follow it together.
12. **Text alignment** — logical **Start · Center**, deliberately NOT physical left/center,
    because each `.tp-line` carries `dir="auto"` and resolves its own direction — `start`
    aligns each line to its own reading edge, Arabic and English alike (the studio's bidi
    principle; a code comment warns a future pass not to "fix" it back to left/center).
13. **Jump to prev/next section** — "Section N of M" plus two icon buttons in the head (the
    Find bar's match-counter shape). It reuses the existing `[section]` block data via a
    `data-section-index` attribute and `scrollIntoView`; the current section is tracked by
    the same reading walk as focus/dim. A manual jump pauses playback, matching the file's
    rule that manual interaction wins over the automated scroll.

The pure state and arithmetic (the option arrays and the honest-clock math) live in
`teleprompterView.ts` and are unit-tested in `teleprompterView.test.ts`, so the honesty
invariants are checkable without the browser harness (whose key events and animation clock
are unreliable — HANDOFF constraint 7).

## The honesty constraints kept

- **One clock (ADR 0015).** The speed is a factor on the measured pace; the readout's wpm
  and the derived word-per-screen estimate are unchanged. The live clocks derive elapsed
  and remaining from that same pace and factor — there is no second time source anywhere.
- **No invented precision (ADR 0004).** The multiplier states its own factor and its
  wpm-equivalent (`Math.round(tempo × factor)`) beside the honest figure, never replacing
  it. Nothing here fabricates a number.
- **Nothing persists per document.** Every option is session `useState`, so ADR 0036's
  "no prompter setting that persists per document" still holds.

## The accessibility reading font — deferred, not half-shipped

The spec's fork (§11) flagged OpenDyslexic/Lexend as not a pure code change: neither face
is vendored, the studio self-hosts every font with **no CDN by policy**
(`fonts.css` — "the VPS is the only origin; a blocked font CDN must never degrade Arabic
typography"), and the vendoring pipeline (`tools/fetch-fonts.sh` + `build-fonts-css.mjs`)
downloads from Google Fonts and, as it stands, writes to the legacy `app/public/fonts`
path rather than `apps/studio/public/fonts`. Vendoring cleanly needs network access this
build environment does not have and a fix to that stale path. Rather than ship a dead
`<select>` that silently falls back to the default face (which the spec explicitly forbids)
or route around the no-CDN policy with an `@import` (the exact thing the policy exists to
prevent), the accessibility font is a **tracked follow-up**: vendor both open-licence faces
through the repaired pipeline, then add the one `<select>` row and the CSS-variable
`font-family` it sets. The other twelve features ship now; the build is not blocked on it.

## The mirror reversal of ADR 0036

ADR 0036 refused Mirror in two places, on the ground that mirroring exists for
beam-splitter glass and drawing it would imply hardware the studio cannot know is attached.
The owner decided Mirror IN on 2026-08-23. Per "the owner's live decisions outrank the
written record," the reversal is recorded beside the original, not by erasing it:

- `decisions/0036-the-read-and-the-record.md` line 39 (the "No mirror mode" bullet) gains a
  dated **Superseded** note; its out-of-scope list (line 97) gains a dated **Amended** note
  removing Mirror, the countdown and the per-line cue (all three now ship) while keeping
  its still-true refusals (remote/foot-pedal control, per-document persistence).
- `apps/studio/src/pages/help/helpContent.ts` — the writer-facing "No mirror mode" Help
  fact is replaced by a real **Mirror** fact plus a **View options** fact, and the page's
  header comment no longer asserts the refusal.
- `TeleprompterLens.tsx`'s own header comment is rewritten: its stale "NO MIRROR MODE"
  bullet is gone, and it now states the reversal and the full option set.

Mirror ships as what it honestly is: a paint-only flip and a plain reading preference, off
by default. The studio still draws no hardware and makes no claim that a rig is attached.

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** The new writer-facing words — Mirror,
  Cue line, Focus current line, Speed, Line spacing, Column width, Reading theme, Text
  alignment, Start, Center, Dark, Light — were checked against the reserved table
  (`reel`, `thread`, `youtube`). None collides, so no new row was needed. "Mirror" moves
  from documented-as-absent to documented-as-present, the same meaning, not a second one.
- **`patterns.test.ts` (one pattern, one implementation).** Every single-choice control
  (Speed, Line spacing, Column width, Reading theme, Text alignment) is a real
  `ChipRadioGroup` (native `<input type="radio">`), not a hand-rolled `role="radio"` group.
  Every boolean (Cue line, Focus, Countdown, Mirror) is a plain `aria-pressed` button. The
  icons are shared `@/shared/icons` components, not hand-drawn `<svg>`. Green.
- **`precedents.test.ts` (one surface, one named precedent).** `TeleprompterLens.tsx`'s
  `Precedent:` head comment now cites `research/teleprompter-apps-and-view-controls.md`
  (extended this commit with the full researched landscape) and
  `reference/teleprompter-options-grounding-2026-08-23.md` (rewritten this commit as the
  full 13-feature spec) alongside `research/pronunciation-guides.md`. All three exist on
  disk. Green.
- **`studio:a11y` (jsx-a11y strict + patterns).** The keyboard listener is a document-level
  handler outside jsx-a11y's static view; the gear's own buttons and chip radios are
  ordinary focusable elements. Green.

## PUBLISH_BUILDER_REVISION

The teleprompter view options are DISPLAY-only: they change how the script is read on
screen, never any handed-off or exported byte. `toAutocue()`, the `.txt` teleprompter
export, and every packet builder are untouched (grep-confirmed: the new state lives only
in `TeleprompterLens.tsx`). `PUBLISH_BUILDER_REVISION` is **not** bumped.

## Feature Register

No `FR-U###` row moves. This adds view options to an already-`shipped` capability (the
teleprompter lens, ADR 0036 §1 / FR-U264's neighbourhood); it is not a recovery, a
disposition change, or a new registered capability. The register check passes unchanged.

## Consequences

- The teleprompter lens gains a stage wrapper, a settings gear, and thirteen session-only
  view options; the workspace budgets (ADR 0013) are untouched — a lens gains controls, not
  a pane.
- A new pure module `teleprompterView.ts` holds the option data and the honest-clock math,
  keeping the component a thin shell of DOM and effects and making the honesty invariants
  unit-testable.
- ADR 0036's refusals are updated to match the shipped app, in the same commit as the code.

## What was deferred, not built

- **The accessibility reading font** (OpenDyslexic / Lexend) — a tracked follow-up, above.
- **A cue-indicator STYLE picker** (arrow vs. shading vs. arrow+shading, as some apps
  ship) — the owner's set named the cue itself, not a style matrix; one treatment, on/off.
- **A tunable countdown length**, **paging scroll mode**, **tap-to-scroll**,
  **voice-follow**, **bionic reading**, and **per-document saved settings** — real in other
  apps, out of the decided set (and per-document persistence stays refused by ADR 0036).

## Addendum 2026-08-27 — text selection inside the reading theme (G23/E1, owner register row 44)

The interaction-craft audit (`docs/studio/research/interaction-craft-and-polish.md`, E1)
found no `::selection` styling anywhere in the app — text selection rendered in the
browser's OS-default blue against every theme. The app-wide fix
(`packages/ui/src/base.css`) reaches for the accent-tint family, keyed to the APP theme
(`data-theme`). Item 11 above — the reading theme — is deliberately independent of that:
its Dark/Light palettes are fixed, high-contrast, and never react to the app theme
(`--w-tp-*` tokens, `base.css`). Left alone, the app-wide rule would paint the wrong wash
inside the stage — in the worst real case (a Paper app theme under a Dark reading theme) a
pale accent wash under near-white text, close to unreadable.

**The fix:** two new tokens, `--w-tp-dark-selection-bg` / `--w-tp-light-selection-bg`
(`base.css`, beside the reading-theme tokens), each the reading theme's own ink mixed 20%
into its own surface — the same "ink into surface, never the app accent" shape every other
`data-tp-theme`-scoped rule in `teleprompter.css` already uses for `.tp-cue`/`.tp-guide`.
`teleprompter.css` gains two matching `.tp-stage[data-tp-theme='…'] .tp-scroll::selection`
rules that override the app-wide default inside the stage. Both pairs clear WCAG's 4.5:1
by a wide margin (11.9:1 dark, 10.5:1 light) — `colorContrast.test.ts` now checks them
alongside the existing paper/ink pairs.

No feature-register change: this is a fix inside an already-shipped capability (the
teleprompter lens), the same shape as this ADR's own body above.
