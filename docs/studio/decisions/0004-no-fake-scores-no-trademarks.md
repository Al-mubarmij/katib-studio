# 0004 — No fake metrics, no trademarked frameworks; status is a labeled value

**Status:** Accepted (2026-08-12, owner)

## Context
The owner flagged the colored status dots as "AI design nonsense." The audit agreed and traced it to a prior lesson of the owner's own — *"the labels lie"* — where `beat.kind`/`energy` were index/word-count cosmetics dressed as editorial analysis. The Katib charter independently bans the same class of thing.

## Decision
- **Status is a plainly-labeled value** (e.g. the word "Draft"), shown with restraint — never a rainbow dot carrying meaning by color alone. Color/shape is rendering only, never the signal.
- **No fake or universal scores**, including rendered visuals — no "Energy 4/5" slider, no universal pacing/quality score.
- **No trademarked frameworks.** Craft methods are optional, attributed, generically named (no "Save the Cat"™ beat names). Any framework is a pull-only lens, never a mandatory scaffold.
- Any computed readout must be an **honestly-labeled proxy** (e.g. "estimate at 150 wpm"), never presented as a verdict.

## Consequences
- The binder's colored status dots are removed/replaced with restrained labels.
- Format/craft packs may not introduce scores or trademarked names; the registry validates this.
- Directly serves the Charter anti-goal: *"no fake metrics or decorative AI behavior."*

## Addendum — 2026-08-27: an honest value is not the same as a redundant echo (G12b, owner register row 39)

The owner flagged a plain-text "Marked"/"Not marked" readout sitting beside the Short
toggle in the Inspector's Section card — the toggle's own label ("Mark as a Short"/"Remove
mark") and `aria-pressed` already say the state, so the readout told a sighted reader
nothing new, and the owner made it a global rule: no over-explaining a control that already
says its own state, anywhere in the studio. A systematic grep census across every
`aria-pressed` site and every `condition ? 'X' : 'Y'` state-word ternary in
`apps/studio/src` (`research/view-headers-and-standing-explainers.md`, G12b addendum,
`reference/build-wave-grounding-2026-08-27.md` §G12b) found the pattern was already the
exception, not the norm — one clean case (`InspectorTab.tsx`'s `ReelRow`) and one mixed
case (`InspectorTab.tsx`'s per-comment status line, `Open`/`Resolved` · `Attached`/
`Detached`).

This is the line the census drew, and it is this ADR's own distinction: a **redundant
echo** (a value with no other purpose than restating what a control's own label or
`aria-pressed` already communicates) is removed; an **honest value** (a fact with no other
on-screen representation at all) is kept, restrained, exactly as this ADR already requires.
So the Short row's echo span is gone — the toggle button carries its own state alone. The
comment status line's `Open`/`Resolved` half is gone too, since the Resolve/Reopen button
pair beneath it and the comment article's own `aria-label` already carry that fact; its
`Attached`/`Detached` half stays untouched, because it is the only place that fact appears
anywhere on screen — deleting it would have been removing a value, not an echo.

Both controls keep their existing `aria-pressed`/`aria-label` accessible state; only the
duplicate visible text is gone. `apps/studio/src/app/vocabulary.test.ts`'s now-unused
`ed-reel-state` allowlist entry was removed alongside it.
