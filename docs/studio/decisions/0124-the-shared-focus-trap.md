# 0124 — The shared focus trap: CommandPalette and MobileMenu stop lying to the screen reader

**Status:** Accepted (2026-08-26). `MobileMenu`, one of the trap's two first users, was removed by ADR 0247 (PH-1, 2026-09-26); the phone's sheets and menus use the same trap. Unit 2 of the accessibility & real-browser hardening
phase (ADR 0122). Grounded by
[`../research/keyboard-and-popover-contracts.md`](../research/keyboard-and-popover-contracts.md)'s
2026-08-26 extension (the APG modal-dialog table); build spec
[`../reference/a11y-hardening-grounding-2026-08-26.md`](../reference/a11y-hardening-grounding-2026-08-26.md)
§"Work item 3".

## Context

The grounding pass found a real, confirmed inconsistency, not a hypothesis: the studio
has exactly three `role="dialog" aria-modal="true"` surfaces. `StudioWindow.tsx` (the
shared shell for Preferences and Help, ADR 0034/N6) has carried a correct Tab/Shift+Tab
wrap inline since N6, with its own comment stating the stakes: *"saying `aria-modal` and
then letting Tab walk out into the menu bar behind the scrim would be a lie to a screen
reader."* `CommandPalette.tsx` and `MobileMenu.tsx` both carry the identical
`aria-modal="true"` claim with **no trap behind it** — confirmed by reading their full
keyboard-handling code, not assumed.

**The orchestrator's own real-browser recon (chromium, the built bundle, 2026-08-26)
reproduced both gaps live, not just by code reading:**

- **CommandPalette.** With the palette open, two Tab presses walked focus
  `input → the listbox's own browser-assigned scrollable-region tab stop → <body>` —
  clean out of the open modal, while it stayed open. Once focus lands on `<body>`,
  Escape no longer reaches the palette's own handler and the writer is stranded.
- **MobileMenu** (Pixel-7 emulation). Escape closes the sheet, but focus lands on
  `<body>` — no return to the "Menu" trigger button.
- **StudioWindow**, by contrast: 25 Tabs stayed inside the dialog, Escape closed it,
  and focus returned to the trigger (verified: after Escape from Preferences, focus
  was back on the File menu button). The shipped trap is correct — the thing to
  extract, not change.

The APG Dialog (Modal) pattern, quoted directly (`keyboard-and-popover-contracts.md`):
Tab "moves focus to the next tabbable element inside the dialog. If focus is on the
last tabbable element inside the dialog, moves focus to the first," Shift+Tab the
mirror — and a modal dialog, by the pattern's own definition, provides "no means of
moving focus outside the dialog without closing it." The wrap is not decoration; it is
what makes the `aria-modal` claim true.

## Decision

_Rewritten 2026-09-11 to the current state (ADR 0221 rule 3); the path here is in the addendum below._


1. **Extracted, not rewritten.** `apps/studio/src/shared/useFocusTrap.ts` — a small
   hook, `useFocusTrap(panelRef)`, returning the exact Tab/Shift+Tab wrap
   `StudioWindow.tsx` already carried inline (`focusableWithin(panel)`, wrap at
   first/last, `document.activeElement` checks, `preventDefault`). Scoped to ONLY the
   Tab wrap — Escape-to-close and focus-on-open vary a little per window (a scrim
   click, what "first" means) and stay each caller's own business, matching how
   `StudioWindow` still handles Escape itself beside the hook call.
2. **`StudioWindow.tsx` adopts the hook** — a pure refactor. Its own `onKeyDown` now
   checks Escape first, then delegates to the hook's handler for everything else. Its
   existing test file (`StudioWindow.test.tsx`, including the `'traps Tab…'` test) was
   run unchanged and stayed green — proof the refactor preserved behavior exactly.
3. **`CommandPalette.tsx` adopts the hook** on its `.cmdk-panel` div (not the input),
   so it also catches Tab bubbling up from the input's own `onKeyDown` — the input
   never stops propagation for Tab, only for the keys it already handles (Escape,
   arrows, Enter). Focus-return-on-close was checked directly: the palette already had
   its own `previouslyFocused` pattern (`close()` calls `onClose()` then
   `previouslyFocused.current?.focus()`), so nothing needed adding there — a new test
   verifies it for the first time.
4. **`MobileMenu.tsx` adopts the hook** on its `.mobile-menu__sheet` div, the seam the
   grounding spec named, **and gains focus-return-on-close**, which it did not have
   before this unit. A `previouslyFocused` ref (StudioWindow's own pattern) is captured
   when the sheet opens; a shared `close()` (`setOpen(false)` then
   `previouslyFocused.current?.focus()`) now backs Escape, the Close button, the scrim,
   and running a command — all four paths that used to call `setOpen(false)` directly.
5. **`patterns.test.ts` gains a `keyComparisons` field and a `'a focus trap'` row.** A
   focus trap is neither markup nor a style, so neither the existing role/class/style/
   element node shapes fit; the new shape is a **keydown-contract literal** —
   `event.key === 'Tab'` (or `!==`, either side) — matched via a new `BinaryExpression`
   check in the parser (`keyComparisonLiteral`), the keydown equivalent of the existing
   style row's `visibility: 'hidden'` signature. The row's home is
   `shared/useFocusTrap.ts`; a second `'Tab'` key comparison written anywhere else in
   `apps/studio/src` or `packages/ui/src` fails the build. Confirmed by grep before
   and after: exactly one `'Tab'` comparison exists repo-wide, in the hook.
6. **The stronger alternative was taken, the same day, in ADR 0126.** `inert` on
   everything outside the open dialog — native `<dialog>.showModal()`'s own internal
   mechanism, and Ariakit's chosen strategy over a keydown trap — also blocks a mouse
   click and an assistive-technology virtual-cursor walk into hidden-behind-the-scrim
   content, neither of which a keydown trap addresses. This unit named it and did not
   take it, on the reasoning that the smallest correct change comes first. Unit 4's
   WebKit run settled it hours later: Safari's native Tab policy steps around a keydown
   trap entirely, so `inert` shipped in **ADR 0126** and this unit's trap stayed as the
   in-dialog wrap. The addendum below records what that cost. What this ADR still owns is
   the hook itself and its five other decisions.

> _The paragraph as it read on 2026-08-26, kept verbatim (rewritten 2026-09-11, ADR 0221 rule 3):_
> **The stronger alternative, named and not taken.** `inert` on everything outside the
> open dialog — native `<dialog>.showModal()`'s own internal mechanism, and Ariakit's
> chosen strategy over a keydown trap — also blocks a mouse click and an
> assistive-technology virtual-cursor walk into hidden-behind-the-scrim content,
> neither of which a keydown trap addresses. Recorded in the grounding spec and in
> `useFocusTrap.ts`'s own header comment as the real, cheaper-than-`<dialog>` stronger
> fix — not taken this unit: the smallest correct change (closing the confirmed
> Tab-trap gap) comes first, open to owner override.

## The guard, proved by breaking it (ADR 0046's own discipline)

A probe file (`shared/__probe-focus-trap.ts`, deleted immediately after) hand-wrote
`if (event.key === 'Tab') { /* hand-rolled, not useFocusTrap */ }` outside the hook.
`patterns.test.ts`'s "no surface hand-rolls a pattern the studio already ships" test
failed, naming the exact file, line, and home:

```
apps/studio/src/shared/__probe-focus-trap.ts:4 — event.key === 'Tab' · a focus trap
comes from useFocusTrap (shared/useFocusTrap.ts) — extracted from StudioWindow's own
original Tab/Shift+Tab wrap, built on focusableWithin (ADR 0124)
```

The probe was removed and the suite returned to green (4/4). The three other checks in
that file (name-collision, exception-still-carries, home-still-carries) were also run
and passed with the new row present, proving `keyComparisons` was wired into every
shared invariant, not only the main sweep.

## Tests

- `StudioWindow.test.tsx` — unchanged, all 8 tests still pass (behavior preserved).
- `CommandPalette.test.tsx` — two new tests. **Tab trap**: the palette has exactly ONE
  real tab stop inside `.cmdk-panel` (the input; result rows are deliberately
  unfocusable, APG combobox-style, so `focusableWithin` never selects them), so the
  wrap is a degenerate first-equals-last case. jsdom has no native Tab-advance to watch
  fail (HANDOFF blindness 6/7), so the observable proof is `defaultPrevented === true`
  on the dispatched `KeyboardEvent` — the same "assert the invariant, not an outcome
  jsdom cannot show" rule HANDOFF states for every other harness-blind fact. Verified
  as a real regression test: reverting the `onKeyDown={trapTab}` wiring made it fail
  with `defaultPrevented: false`, then the fix was restored and it passed again.
  **Focus return**: a new test (the palette already had the behavior; nothing like it
  existed before this unit) — Escape closes and focus returns to a synthetic opener
  button, matching `StudioWindow.test.tsx`'s own "gives the keyboard back" shape.
- `MobileMenu.test.tsx` — four new tests. **Tab trap**: unlike the palette, the sheet
  has several real tab stops (Close, Save, a nested submenu row, the Shelf toggle), so
  this is the same multi-element case `StudioWindow.test.tsx`'s own trap test
  exercises — `last.focus()`, dispatch Tab, assert `activeElement === first`; dispatch
  Shift+Tab, assert `activeElement === last`. Verified as a real regression test:
  removing the `onKeyDown` wiring made this fail (`activeElement` stayed on the last
  item's own SVG `<path>`, i.e. focus never wrapped). **Focus return** (three tests):
  Escape, the Close button, and running a command (Save) each close the sheet and
  return focus to a synthetically-focused "Menu" trigger. Verified as real regression
  tests: reverting `close()` to a bare `setOpen(false)` made all three fail with focus
  landing on `<body>` — the exact live-browser finding above, reproduced in jsdom.
- Test count: studio suite 1734 → 1740 (+6: 2 in `CommandPalette.test.tsx`, 4 in
  `MobileMenu.test.tsx`).

## Honest limits

jsdom cannot prove **where** focus visibly lands on a rendered screen (HANDOFF
constraint 7, blindness 6) — every assertion above reads `document.activeElement` or
`event.defaultPrevented`, real DOM state, not a rendered focus ring. The two fixed
dialogs (`CommandPalette`, `MobileMenu`) were already verified live in a real browser
BEFORE this unit (the recon quoted above, which is what confirmed the defect existed);
unit 4's cross-browser pass re-verifies the fix the same way, closing the loop rather
than taking jsdom's word alone.

## Consequences

- `apps/studio/src/shared/useFocusTrap.ts` is the one place a Tab/Shift+Tab wrap comes
  from; `patterns.test.ts` enforces it the same way `TabStrip`/`Resizer`/`icons.tsx`
  are enforced.
- `MobileMenu.tsx` gained a behavior it did not have before (focus-return-on-close) as
  part of closing the SAME `aria-modal` claim gap the Tab trap closes — both halves of
  one promise, not two separate changes.
- No `FR-U###` row moves — a guard and a keyboard fix are not a capability (ADR 0046's
  own reasoning, restated in ADR 0122/0123).
- `inert` stays a named, recorded, NOT-taken option (`useFocusTrap.ts`'s own header,
  this ADR, and the grounding spec) — open to owner override, not silently dropped.

## Addendum — 2026-08-26, same day: the `inert` alternative is now TAKEN (ADR 0126)

Unit 4's WebKit run proved the limit this record predicted: Safari's native Tab policy
(text fields and tabindexed elements only) steps around a keydown trap's wrap boundary
entirely — focus walked out of the open Preferences window into the content behind the
scrim, traced element by element. The stronger option recorded above — `inert` on the
shell content while a dialog is open — shipped in ADR 0126, with this unit's trap kept
as the in-dialog wrap. The close-restore consequently defers one frame (an inert target
cannot take focus until the close re-render lifts the attribute; Chromium forgave the
synchronous call, Firefox and WebKit correctly did not). Full evidence: ADR 0126.
