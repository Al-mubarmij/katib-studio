# ADR 0204 — Renaming a project where one press already opens it

- **Status:** Accepted
- **Date:** 2026-09-05
- **Numbering:** 0204, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it. 0202 and 0203 went to other
  branches in the same minutes; the ledger's compare-and-swap handed this one 0204 on
  its second attempt, which is the mechanism working, not a gap.
- **Amends:** ADR 0138 (the project card's gestures). The card, its ⋯ menu and its
  press-anywhere opening are unchanged; one dead handler on it is replaced.

## The defect

On the Library front door, double-clicking a project's name to rename it has never
worked. `ProjectRow.tsx` carried both handlers on one control:

```tsx
onClick={onOpen}
onDoubleClick={rename.start}
```

The first click ran `onOpen`, the studio went into the project, and the card was gone
before a second click could land. Renaming from the front door existed only in the ⋯
menu — which does work — while the comment directly above those two lines said
"Double-click keeps the rename gesture."

Two things let it ship and stay shipped for a week, and both matter more than the
handler itself:

1. **The unit test proved the wrong thing.** `ProjectRow.test.tsx` asserted the rename
   by dispatching a bare `dblclick` at the control. jsdom delivers exactly the events a
   test dispatches. A browser never delivers `dblclick` without the `click` before it,
   so the test could pass forever on a gesture no writer could perform.
2. **Nothing in the build could see it.** Two handlers side by side read as
   complementary. The studio's own law for this shape (ADR 0044, ADR 0046) is that a
   written convention does not hold here and an executable one does, and there was no
   executable one for gestures.

## The three questions

**Does it augment the writer?** Yes, and this is the narrow claim: it makes an act the
studio already offers actually reachable, by the two routes a writer reaches for. The
⋯ menu's Rename… row keeps its place as the primary route. F2 gives the keyboard the
same act without opening the project to find it. Nothing new is invented, and no
gesture the writer has is taken away — the one being removed never fired.

**Does it follow the studio's soul?** Yes. A deliberate tool belongs on a menu, and it
is on one. The one-word-one-thing and one-pattern-one-implementation laws are
untouched: this reuses `useInlineRename`, `ContextMenu` and `formatShortcut`, adds no
component and no vocabulary. And it holds the line the owner's card ruling drew —
press anywhere opens — instead of weakening it with a click delay.

**Is it verified and grounded?** Yes, and the form is transcribed rather than composed.
The corpus had no entry on this gesture, so one was written and committed with the
work: `research/rename-on-a-single-click-opens-surface.md`, from VS Code's own shipped
source pinned at tag `1.108.0`. Its file Explorer is the same kind of surface — one
press opens, by default (`workbench.list.openMode`, `default: 'singleClick'`,
`listService.ts:1390-1393`) — and it binds rename to **F2** (mac: Enter) at
`fileActions.contribution.ts:51-61` plus a row in the Explorer's context menu at
`:635-646`, spelled `"Rename..."`. Double-click on that same list is already taken: it
opens with `pinned = true` (`listService.ts:737-755`). Reused from the corpus rather
than re-bought: Microsoft's published context-menu ordering, which puts Rename among a
menu's object commands (`menu-ordering-and-command-names.md`, checked 2026-08-20).

## The decision

**1. The rename gesture on the Library card is the ⋯ menu's Rename… row and F2 on the
card's own control. It is not a double-click.** The `onDoubleClick` is removed and the
comment that claimed it worked is replaced with the reason it could not.

**2. F2 is bound on the card's heading button** — its one tab stop — through
`formatShortcut('F2')`, the studio's ONE shortcut formatter (F5), so the key the
control answers and the key the menu prints cannot drift. `aria-keyshortcuts` carries
it to a screen reader on both the control and the menu row.

**Why F2 on both platforms, stated rather than glossed.** VS Code's macOS binding for
this act is Enter, and Enter is unavailable here: the card's name IS a `<button>`, so
Enter already activates it. The honest cost is that a Mac whose function keys default
to media controls needs Fn+F2. That is a real reduction against VS Code's mac
ergonomics, and it is why the menu row — reachable by pointer and by keyboard, and
already shipped — stays the primary route rather than the fallback.

**3. The house rule this pins:** a double-click renames a name that has no other job.
The studio's two working double-click renames sit on a plain `<span>` that does nothing
on a single click (`ProjectBar.tsx:205`, `MaterialReader.tsx:976`). The card's name was
the one place a name was also the way in.

**4. That rule becomes executable** — `apps/studio/src/app/gestures.test.ts`, "one
press, one meaning". It parses every `.tsx` under `apps/studio/src` and
`packages/ui/src` and fails when one JSX element carries `onDoubleClick` while it
already acts on the first press (it has an `onClick`, or it is an `<a>` with an
`href`). The exceptions list is empty, and that is a swept result rather than a
placeholder: the Library card was the only such element in the repository.

Its stated limits, in the file: a handler attached through a ref or `addEventListener`
is not seen; a `dblclick` listener on an ANCESTOR of the clickable control is the same
defect one level up and is not seen; a spread-in handler is not seen. It catches the
shape this repository actually shipped.

## What was verified, and how

- **In a real browser** (`e2e/libraryRename.spec.ts`, Chromium): F2 on the card opens
  the name field focused and renames without opening the project; a real double-click
  opens the project and leaves no name field behind; an Arabic name typed into that
  field resolves `direction: rtl` inside its `<bdi>` isolate on the card while the
  chrome stays LTR English (FR-U216). Three tests, all green. The suite is not in the
  per-commit gate (ADR 0122/0123); it was run for this unit.
- **The recurrence guard was proved to fail** on the defect before being trusted to
  pass on the fix: the pre-fix `ProjectRow.tsx` was restored to the tree under a scratch
  name and `gestures.test.ts` named it by file, line and reason, then passed again once
  removed.
- **The false unit test is replaced** by one that dispatches the real event order
  (click, then dblclick) and asserts the first press wins.
- The full gate is green; the run is in the pull request.

## What this does not do

- It does not add a selection state to the card grid. Finder's and Explorer's
  slow-second-click rename needs a row that SELECTS on the first press; this card opens
  on it, by the owner's own 2026-08-27 ruling, and re-opening that ruling to buy back a
  gesture is not this unit's business.
- It does not delay opening a project to disambiguate a second click. A press-anywhere
  card that hesitates on every open would pay for the rare act with the common one.
- It does not touch the ⋯ menu's content, ADR 0138's card form, or the Trash card.
- No `FR-U###` row moves. The register was checked: the Library front door's rename is
  not a named recovered capability, and this is a fix to a shipped gesture rather than
  a capability arriving.

## Sources

- `docs/studio/research/rename-on-a-single-click-opens-surface.md` (this unit's own
  entry: VS Code at tag 1.108.0, read 2026-09-05, with the file:line for every claim,
  and an honest list of the documentation sources this session's network could not
  reach).
- `docs/studio/research/menu-ordering-and-command-names.md` (Microsoft's context-menu
  ordering, checked 2026-08-20).
- `docs/studio/research/startup-and-project-models.md` §G10 (the card's form and its ⋯
  menu content, checked 2026-08-27).
