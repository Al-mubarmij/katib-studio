# 0061 — File ▸ Close drops the dead key, and a forbidden-key guard

**Status:** Accepted (2026-08-21, owner: "go with all five"). Phase-1 Tier-1 execution.
Closes **OPEN-QUESTIONS §A2d**.

**Relates to:** ADR 0048 / F5 (where the "one key, one command" duplicate-shortcut guard
`shortcuts.test.ts` was added) · ADR 0046 (a written rule does not hold here, an executable
one does — the same reasoning that made the vocabulary and patterns tables) · ADR 0004
(honest labels — a menu row must not advertise something that does not happen) ·
`research/keyboard-and-popover-contracts.md` (the reserved-chord finding).

## Context

`File ▸ Close` advertised **⌘W**. It never worked, and it never could: browsers reserve
accel+W (and accel+T, accel+N) for tab and window management and **do not dispatch them to
page content** — `preventDefault()` cannot rescue them (Mozilla bug 1052569, checked in the
corpus). So the row printed a key the runtime eats before the page sees it, which is a
`aria-keyshortcuts` lie announced to the reader least able to discover it.

This is a **different failure class** from the one F5's guard already catches. The
duplicate-shortcut guard (`shortcuts.test.ts`) catches two commands fighting over one key
(the loser goes silently dead). It cannot catch a chord the browser itself keeps — no
command in the registry is fighting for ⌘W; the browser simply never delivers it. The F5
research named this and left it for the owner, because "changing or dropping a File-menu key
is an owner decision."

## Decision

Two parts, both the owner's call (2026-08-21):

1. **Drop the dead ⌘W from `File ▸ Close`.** The row now shows **no shortcut** — Close stays
   fully reachable from the File menu, it just no longer advertises a key that cannot fire.
   The command's stable id (`file.close`) and everything else are untouched. A comment on the
   command records why, so a future session does not "helpfully" re-add it.

2. **Add a forbidden-key guard beside the duplicate check.** `shortcuts.test.ts` gains a
   small table of the browser-reserved accelerator chords — `Mod` (with or without `Shift`)
   + **W / T / N** — and asserts that no command in any context advertises one, in the same
   walk-the-real-registry shape as the "one key, one command" test. Adding `Option`/`Alt`
   changes the chord away from the browser's reservation (⌥⌘B is a real, dispatchable studio
   shortcut), so `alt` lifts the ban. Proved by construction, the way the vocabulary and
   patterns tables prove themselves.

**`Mod+,` (Preferences) is deliberately kept.** The research found ⌘, "contested the same
way" (it opens Chrome's own settings on macOS), but it is only *contested*, not universally
un-dispatchable like W/T/N, and it is the platform-standard Preferences chord. The owner's
call is to keep it, so it is **not** in the forbidden table — and the guard's own test
asserts `Mod+,` passes, so the decision is pinned rather than left to be re-litigated.

## Consequences

- No menu can advertise a browser-reserved chord again without failing the build, naming the
  offending command — the forward guard the F5 research asked for.
- The forbidden table is intentionally the **dead** chords (W/T/N), not the merely contested
  ones; ⌘, stays, with the reason recorded here and asserted in the guard.
- The guard also pre-validates **A2b**'s strikethrough chord: `isBrowserReserved('Mod+Shift+X')`
  is `false`, so ⌘⇧X clears the forbidden guard before it is wired (ADR 0062).
- Honest labels (ADR 0004) now hold for keys as well as text: a printed shortcut is one the
  runtime will actually deliver.

**No `FR-U###` row moved** — dropping a dead key and adding a guard is not a capability.
