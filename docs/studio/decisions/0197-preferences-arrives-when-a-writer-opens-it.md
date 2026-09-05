# ADR 0197 — Preferences arrives when a writer opens it, now that the keyboard comes back

- **Status:** Accepted
- **Date:** 2026-09-04
- **Extends:** ADR 0188, which moved Preferences behind `import()` and then moved it back,
  and ADR 0189, which fixed the reason. It closes the follow-up ADR 0189 named and the
  last thing open-questions §B25 was still holding.
- **Authority:** the owner's decision rule, 2026-09-04: "does this augment the user? does
  it follow the studio's soul and purpose? is it verified and grounded?"
- **Numbering:** 0197, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.

## The three questions

**Does it augment the user?** Yes, twice over. The page a writer waits for is 2.96 kB
smaller, and nothing about Preferences got slower or worse — including the thing that made
this wait: Escape now returns the keyboard to the File menu on the first open, which it did
not do when ADR 0188 tried this.

**Does it follow the studio's soul and purpose?** Yes. Preferences is a window a writer
opens deliberately, rarely, and never before they have started. It belongs with Help, on
the same latch and the same shape.

**Is it verified and grounded?** Yes, and this one had to be: the last attempt shipped a
defect that only a real browser could see. `e2e/keyboard.spec.ts` now runs Preferences
through both opens in one Chromium session, the same measurement ADR 0188 used to reject
this and ADR 0189 used to prove the fix.

## What happened, in order

ADR 0130 made Help lazy and reasoned that its first-open latch left focus return (ADR 0124)
untouched. ADR 0188 moved Preferences the same way and MEASURED it: on the first open,
where the window is fetched on the press, Escape left the keyboard on `document.body`. So
ADR 0188 moved Preferences back to eager and wrote the finding down rather than shipping
it — the right call, and the reason this unit is three lines of change instead of a
regression hunt.

ADR 0189 then fixed the cause. The shell goes `inert` for the modal in the render that
opens it, which blurs the trigger to the body before a first-open window mounts and reads
`document.activeElement`. The window was asking after the answer was gone. Now the shell
remembers, in one `focusin` listener, and the window asks the shell.

With the reason gone, the chunk is worth having. Preferences takes Help's exact shape: a
`lazy()` import re-mapping the named export, a first-open latch so it stays mounted after,
and a `null` Suspense fallback because the window's own open transition is the visible
response.

## The numbers

Measured on this branch's base (`2ec3efe`) and its head.

| Budget row | Before | After | Limit |
|---|---|---|---|
| entry JS (gzip) | 181.14 kB | **178.18 kB** | 195 kB |
| all JS a writer loads (gzip) | 311.00 kB | **308.04 kB** | 340 kB |
| Preferences window chunk (gzip, on demand) | — | 3.62 kB | 6 kB (new row) |

2.96 kB off the entry — 3.62 kB of chunk less the module-boundary overhead.

## Verified

`e2e/keyboard.spec.ts` gains one test beside ADR 0189's Help test, written to the same
shape: both opens in one session, so a first-open regression cannot hide behind a correct
second. Both pass in Chromium, and the Help test still passes beside it. The window takes
its line in ADR 0188's `startupChunks.test.ts` table.

`paceRoute.test.tsx` gained a `lazyViewReady` wait: "Set your own pace" opens Preferences
and lands the caret in the Speaking field, and that field now appears one dynamic import
later. The assertion is unchanged — only the wait is new.

## Honest limits

- **Three `a11y.spec.ts` tests cannot run outside macOS, and that is not new.** They open
  the command palette with `Meta+K`, which does nothing on a Linux Chromium, so they fail
  on this branch and fail identically on its base — checked by stashing the change and
  re-running. Worth naming because a person reading a red local run should not go looking
  for it in this diff. Making the suite read the platform's own modifier is its own unit.
- **The latch means the chunk is never released.** Once a writer opens Preferences it
  stays mounted for the session, exactly as Help does. That is deliberate — unmounting on
  close is what would put ADR 0124's focus return back at risk — and it is why the saving
  is on the first paint rather than on memory.
- **Nothing was done about the shape this leaves.** Three windows now sit on three
  hand-written latches. A fourth would want the latch to be one thing; there is no fourth.
