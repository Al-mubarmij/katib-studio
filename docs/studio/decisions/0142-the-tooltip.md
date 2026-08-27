# ADR 0142 — The tooltip: one primitive over the `title=` scatter

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27
  ([`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  register row 44 — the craft-dimension pass), whose §G23 audit named this the worst of
  its five findings. Built to the owner's stated rules for the pass: roots not patches,
  no invented implementations, conventional form only.
- **Grounding:** [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G23 (the audit and the count) and
  [`research/interaction-craft-and-polish.md`](../research/interaction-craft-and-polish.md)
  — its F1 dimension, extended the same day with F1's own implementation-grounding pass
  (the APG Tooltip pattern's exact wording; Radix UI's shipped `delayDuration` /
  `skipDelayDuration`; NN/g's timing band; the touch answer).
- **Amends:** ADR 0046 (one pattern, one implementation) by adding a row to its table;
  ADR 0047 (greyed controls say why) in its mechanism only — the reason moves from a
  `title` to the tooltip, and is now reachable by keyboard for the first time. Nothing
  is reverted.

## Context

The craft audit's largest single finding, in its own words: **52 native `title=`
attributes on real DOM elements across the studio, and no tooltip component anywhere** —
in an app that had already built its own command palette, its own context menu and its
own portalled menu drops. (The audit's headline said 76; that was a raw grep, and two
thirds of `title=` in a React codebase is a component prop named `title` — a heading, not
the HTML attribute. The real count is 52, recorded in the corpus so the same mistake is
not made twice.)

A native `title` cannot express any convention at all. Its delay, its position, its
typography and its very existence belong to the browser and the OS; they differ on every
platform. Two of its failures are not cosmetic:

- **It never appears on keyboard focus.** Every greyed control in this studio explains
  itself through `aria-disabled` plus a reason — ADR 0047's whole point — and that reason
  was in a `title`, which means a keyboard user could reach the control, hear that it was
  disabled, and never be told why.
- **It never appears on touch.** Which is also why the migration owes touch no fallback:
  there is nothing to fall back to.

## Decision

**One shared primitive, `apps/studio/src/shared/Tooltip.tsx`, and the native attribute
retired from every control.**

### The contract

`<Tooltip label="…">{oneElement}</Tooltip>`. The child is **cloned, never wrapped** — no
DOM node is added, so nothing moves in anybody's flex row, which is what made a 40-site
sweep mechanical rather than a redesign. An empty or absent label renders the trigger
completely untouched (a great many sites are conditional — `greyed ? whyDisabled :
undefined`).

**Accessibility**, transcribed from the APG Tooltip pattern: the bubble is
`role="tooltip"`, never focusable, holds no controls, is `pointer-events: none` (so it
can never swallow a press meant for the page), and the trigger points at it with
`aria-describedby` — but only **while it is on screen**, since the element does not exist
otherwise and a dangling reference is an axe violation in its own right. One reading the
APG does not supply: when the tooltip merely repeats the control's own `aria-label`, no
`aria-describedby` is wired, because describing a control with its own name makes a
screen reader say it twice.

**Timing**, with each number's source named rather than chosen by feel:

| | Value | Where it comes from |
|---|---|---|
| Open delay (pointer) | **400ms** | the middle of NN/g's own 0.3–0.5s band |
| Open delay (keyboard focus) | **none** | a Tab is deliberate; the delay exists to filter accidental pointer travel. Radix does the same ("Tab: opens/closes the tooltip without delay") |
| Hide delay | **150ms** | NN/g's "similar small delay… to tolerate an unintentional exit" — a judgement inside a band NN/g describes qualitatively |
| Skip window | **300ms** | Radix UI's `skipDelayDuration` default, verbatim |

The skip window is the behaviour that makes a toolbar feel answerable: once one tooltip
has been earned, moving along a row of neighbouring controls shows each one at once
instead of re-serving the full delay at every step. It is module-level state on purpose —
warmth is a property of the app's tooltips as a set, which is precisely the case it
serves. **Radix's own open delay is 700ms and was not taken**: it sits outside NN/g's
band, and between a usability finding with reasoning behind it and one library's default,
the finding won.

It also **closes when the control is pressed** (Radix's behaviour: the question has been
answered, so the hint gets out of the way of the result), and **Escape dismisses it**
wherever the keyboard happens to be — and keeps it down until the pointer actually leaves,
or dismissing it while hovering would simply bring it back.

### Positioning — reused, not rebuilt

`useTooltipPosition` lives **in `shared/floatingMenu.ts`**, beside `useFloatingMenuStyle`,
so the studio still has one home for "measure a thing and float it beside its anchor". It
shares that module's margin, its viewport clamp, its RTL conversion, and its
`--fm-inline-start` / `--fm-block-start` custom properties, so no physical number ever
reaches a stylesheet as `left`/`top`. It also reuses `floatingMenuStyle` for the
hidden-until-measured frame — which is what keeps `patterns.test.ts`'s `visibility:
'hidden'` row honest: `Tooltip.tsx` never writes that literal.

Two differences from the menu hook, both from the tooltip's own form: it is **centred** on
its anchor rather than end-aligned, and it **flips above** when there is no room below
rather than shrinking (a menu can hand overflow to an internal scroll; one line of prose
cannot, and the studio's status bar lives on the window's bottom edge where "below" never
exists). What both keep is the harder half of the same rule: **the surface never covers
its own trigger.**

### Look

The studio's already-shipped overlay surface — `--w-surface-overlay`, the hairline,
`--w-shadow-popover` — at the smallest size in the type scale. No new colour, no new
token, no second visual language for floating things. Motion is a plain fade at
`--w-motion-overlay`/`--w-motion-easing`, so `prefers-reduced-motion` zeroes it through
the ONE central mechanism (`warraq.css`) with no media query of its own; no rise, no
scale, because a hint that moves pulls the eye off the control it is explaining.

### Touch

Nothing shows on a touch pointer, and there is no `title` fallback behind it, because a
`title` shows nothing on touch either. Stated as a limit rather than papered over:
anything a touch user must have belongs in the control's visible label or its accessible
name.

## The migration

**40 sites migrated, 12 kept**, of 52.

Migrated — every one a CONTROL whose name, hint or greyed reason was living in the
tooltip: the status bar's eleven toggles and lens buttons (`EditorPage`), the Find and
Replace bar's five (`FindReplaceBar`), the teleprompter's four transport buttons
(`TeleprompterLens`), the formatting toolbar's four (`FormattingToolbar`) and the mark
controls' three including the swatch chips (`FormatMarkControls`), both Add-material
buttons (`MaterialReader`), the project bar's back control and Hand off
(`ProjectBar`), the library kebab (`ProjectRow`), the Trash's way back (`TrashPage`), the
toast's ✕ (`NoticeToast`), the version chooser (`InspectorTab`), the milestone rename
(`VersionsTab`), the Shorts promote button (`ReelsLens`), the exposure segments
(`TimelineLanes`), the two Hand off buttons (`PublishView`), and every menu row's greyed
reason across `MenuBar` (two), `ContextMenu` and `MobileMenu`.

That last group is where the accessibility gain is real rather than cosmetic: a menu
row's disabled reason has never once been readable by keyboard in this app, and now is.

**Kept, each with its reason in the census table** (`app/titleAttribute.test.ts`) — all
of them inert furniture rather than controls: the prompter's breath glyph and
pronunciation chip; the section-ruler and sentence-rhythm bars inside their own named
`role="img"` graphics; the project name where it is clipped (the browser's own overflow
idiom for text that did not fit).

**And four kept as an honest deferral rather than a settled answer**: the derived-value
stamps (`EditorPage`'s two clocks, `InspectorTab`'s and `ReelsLens`'s position stamps,
`MaterialReader`'s usage/expiry stamps) carry a METHOD sentence, and a method sentence
belongs in a `BasisCard` disclosure — ADR 0079 exists *because* a basis hidden behind
hover is the wrong shape. Moving them to a nicer hover would re-bless what that ADR
rejected. Promoting them is that line of work, not this one. The same goes for the one
Shorts field help on an `<input>`: a field's help is visible prose the field points at,
not a bubble sitting on top of what the writer is typing.

## Guards

- **`app/patterns.test.ts` gains a row**: a tooltip comes from `shared/Tooltip.tsx`.
  Signature is `role="tooltip"` plus the `w-tooltip` class — a second hand-rolled hint
  fails the build.
- **`app/titleAttribute.test.ts` is new**: the `title=` census, in the same table shape
  as the vocabulary, pattern and precedent guards. A file outside the table that grows a
  native `title` on a DOM element fails; a row whose file no longer carries one is stale
  and fails too, so an excuse cannot outlive the code it excuses.
- The a11y gate (`pnpm run studio:a11y`) and the axe e2e pass unchanged, which is itself
  part of the result: the describedby wiring introduced no new violations.

## Tests

- `shared/Tooltip.test.tsx` — 14 cases with fake timers: the open delay, the crossing
  pointer that summons nothing, the hide delay, the warm skip window and its expiry,
  show-on-focus, Escape and its suppression, touch showing nothing, the describedby
  wiring in all three shapes (added, withheld when it would repeat the name, appended to
  one the trigger already had), the empty label, chained handlers, and press-to-dismiss.
- `e2e/tooltip.spec.ts` (new, 6 cases, run in real Chromium) — the half jsdom cannot see:
  a real pointer and a real clock for the delay and the crossing case, the warm move
  between two neighbours, Escape while still hovering, a mouse press leaving nothing
  behind against a real Tab bringing one at once, and the measured promise that the
  bubble never covers its own trigger at the window's bottom edge.
- `src/testTooltip.ts` — the one probe every other component test uses to ask what a
  control's tooltip says, replacing the `getAttribute('title')` reads across seven test
  files.

## Stated limits

- **The census sees literal JSX only.** A title set through `setAttribute`, spread in
  from an object, or written by ProseMirror's own `toDOM` is invisible to it — and one
  such site really ships: the comment mark's `⌘-click to open` hint, inside the document,
  where there is no React element to wrap. Named in the guard's header so its absence
  from the table is not read as a miss.
- **A natively `disabled` control still cannot show a tooltip**, because the browser
  sends it no pointer events at all. That is exactly why this studio greys with
  `aria-disabled` (ADR 0047); the one place a native `disabled` remains beside a tooltip
  (`ReelsLens`'s promote button) keeps the useful, enabled-case hint and loses nothing it
  had before.
- **The APG's tooltip pattern says of itself that it "does not yet have task force
  consensus."** It is the best published contract for this widget and is cited as the
  pattern, never as a requirement; every real implementation checked matches it anyway.
- **A moving page closes the bubble rather than following it.** A measured position goes
  stale the instant the page scrolls or resizes, so the tooltip hides — which is what the
  pointer leaving would have done a moment later, and leaves no chance of a hint pointing
  at nothing.
