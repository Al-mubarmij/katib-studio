# 0062 — Strikethrough takes ⌘⇧X, the common web-editor chord

**Status:** Accepted (2026-08-21, owner: "go with all five"). Phase-1 Tier-1 execution.
Closes **OPEN-QUESTIONS §A2b** (its remaining sub-question — the shortcut).

**Relates to:** ADR 0035 addendum (strikethrough shipped as the sixth mark, deliberately
keyless — this ADR gives it the key it left to the owner) · ADR 0061 / A2d (the
forbidden-key guard this chord is checked against) · ADR 0048 / F5 (the duplicate-shortcut
guard) · `research/keyboard-and-popover-contracts.md` (the cohort survey).

## Context

Strikethrough shipped as the sixth formatting mark (ADR 0035 addendum) **without a
keyboard chord, on purpose**: unlike ⌘B / ⌘I / ⌘U there is no universal one — Google Docs
(Mac), Slack, GitHub and Discord use **⌘⇧X**; Notion uses ⌘⇧S; Word ships none by default —
so picking one would import a single app's convention as if it were the standard, the exact
move the de-personalization pass exists to avoid. ADR 0035 left the choice to the owner, and
the mark stayed fully reachable from the toolbar, the Edit menu and right-click in the
meantime.

## Decision

**Strikethrough takes `Mod+Shift+X` (⌘⇧X on a Mac, Ctrl+Shift+X elsewhere)** — the owner's
call, 2026-08-21. It is the **most common chord in the modern web-editor cohort** (Docs,
Slack, GitHub, Discord all use it), so it is the closest thing to a shared convention rather
than one app's private choice.

The chord clears both shortcut guards before it was wired, exactly as A2b required:

- **The one-key-one-command guard** (`shortcuts.test.ts`, ADR 0048): nothing else in the
  registry claims `Mod+Shift+X`, so it is not a duplicate that would silently kill one side.
- **The forbidden-key guard** (`shortcuts.test.ts`, ADR 0061): `X` is not one of the
  browser-reserved tab/window keys (W/T/N), so the chord is one the browser will actually
  dispatch — `isBrowserReserved('Mod+Shift+X')` is `false`, asserted in A2d's own test.

It is added as a data row in `FORMAT_MARK_SHORTCUTS`, so the Edit menu row, the toolbar
button's tooltip and its `aria-keyshortcuts` all pick it up from the one source, the same way
B/I/U already do. Highlight and text colour stay keyless — a bare chord would have to pick a
swatch for the writer.

## Consequences

- Strikethrough now behaves like B/I/U at the keyboard as well as on the page: press ⌘⇧X at
  a caret and the mark arms for what is typed next.
- The two tests that pinned strikethrough as keyless (ADR 0035 addendum) are flipped to
  assert `Mod+Shift+X`; the formatting Help paragraph now names the key.
- Adopting one cohort's chord is a small, deliberate exception to "no single app's
  convention", justified by it being the cohort-wide majority rather than any one app's — and
  it is the owner's explicit decision, recorded here.

**No `FR-U###` row moved** — a keyboard chord for a mark the studio already had is not a
capability.
