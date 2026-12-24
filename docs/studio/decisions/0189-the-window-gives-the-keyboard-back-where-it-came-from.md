# ADR 0189 — The window gives the keyboard back where it came from, on the first open too

- **Status:** Accepted
- **Date:** 2026-09-04
- **Numbering:** 0189, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.
- **Authority:** found by ADR 0188's own measurement pass and carried out as its follow-up.
  Decisions here are taken from measurement, open to owner override.
- **Grounding:** measured in real Chromium on this repository, before and after, with the
  test that now stands in `e2e/keyboard.spec.ts`. Extends **ADR 0124** (focus return) and
  **ADR 0126** (the `inert` shell); the defect arrived with **ADR 0130**'s lazy Help window.

## The defect, measured

The studio's windows give the keyboard back to whatever held it before they opened. That
is ADR 0124's contract and it is what makes Escape safe: press it and you are back where
you were, not stranded on the page with nothing focused.

Help has loaded on first open since ADR 0130, and ADR 0130 recorded that the latch leaves
focus return untouched. That was reasoned, never measured. Measured on `main` at
`a23d0f0`, in Chromium, opening Help from the Help menu and pressing Escape:

| open | where the keyboard ended up |
|---|---|
| **first** — the window arrives on the press | **`BODY`** |
| second — the window is already mounted | the Help menu button, correctly |

So every session's first Escape out of Help dropped the keyboard. A writer working by
keyboard had to Tab back in from the top of the page. ADR 0188 hit the same wall from the
other side: it moved the Preferences window behind `import()`, measured the same loss, and
moved it back rather than ship it — recording the question here as `reference/open-questions-archive-2026-09.md` §B25 (archived 2026-09-05).

## The cause

Order, not focus logic. When a window opens, the app shell marks the content behind it
`inert` (ADR 0126) in the same render. `inert` blurs whatever is focused inside it, and
focus goes to `document.body` — the browser's way of saying the keyboard was LOST, not
moved. `StudioWindow` then reads `document.activeElement` in its own mount effect to learn
where to return the keyboard.

With the window already on the page, that read happens before the blur and gets the real
control. With a window that arrives on the press, the module is fetched first, so the read
happens after, and it gets the body. `body.focus()` is a no-op, so Escape returns the
keyboard to nowhere.

The window asking after the fact is the mistake. By the time it exists, the answer is gone.

## The decision

**The shell remembers; the window asks the shell.** One `focusin` listener on the document
(`shared/focusHistory.ts`), started once by `AppShell` — always mounted, unlike the windows
— holding the last element that really took the keyboard. `document.body` is never held,
because focus arriving there means it was lost.

`StudioWindow` still prefers `document.activeElement` and falls back to that history only
when the live answer is the body or nothing. So the common path is unchanged, byte for
byte, and only the case that was broken behaves differently.

Three refusals in the history, each because handing back the wrong control is worse than
handing back none: an element that has left the page, an element inside the window that is
asking, and anything at all once the shell stops watching.

### The three questions

- **Does it augment the writer?** Directly. A writer who works by keyboard pressed Escape
  and lost their place, once per session, in the window they are most likely to open once.
- **Does it follow the studio's soul and purpose?** It restores a contract the studio
  already made (ADR 0124) rather than adding anything: the studio is non-modal and
  reversible, and a window you cannot leave cleanly is neither.
- **Is it verified and grounded?** Measured in Chromium before and after, on the real
  defect, with both opens in one session so a first-open regression cannot hide behind a
  correct second. `focusin` is the DOM's own bubbling focus event, which is why one
  listener at the document covers every control.

## What it costs, and what it unlocks

`focusHistory.ts` is 30 lines and one listener. It also removes the reason ADR 0188 gave
for keeping the Preferences window eager: with the shell remembering, a window may arrive
on the press without losing the keyboard, so Preferences can become its own chunk in a
later unit (3.62 kB, ADR 0188's table) — not done here, because this unit is the fix and
that is a bundle change with its own measurement.

## Honest limits

- **The history holds one element, not a stack.** Two windows open at once would both
  return to the same place. The studio opens one window at a time (`modalOpen` in the app
  shell is a single flag), so there is no case to serve; a second one would need a stack.
- **It cannot help when the control the writer pressed has genuinely gone** — a menu row
  that unmounts with its menu, for instance. The history refuses a detached element rather
  than focusing a node that is no longer on the page, so the keyboard stays where it is.
  In the measured case the menu bar gives the keyboard back before the window opens: to the
  page or the field it came from, else to its own trigger (since 2026-12-24;
  `MenuBar.tsx`, `menuGivesTheKeyboardBack.spec.ts`). That is the element the history holds,
  so a writer who closes Preferences goes on typing.
- **jsdom cannot judge the outcome**, only the bookkeeping. `focusHistory.test.ts` covers
  what is remembered and refused; the claim that the keyboard lands on the Help button is
  a real-browser test (HANDOFF constraint 7), which is exactly why the defect survived
  ADR 0130's reasoning for a fortnight.
