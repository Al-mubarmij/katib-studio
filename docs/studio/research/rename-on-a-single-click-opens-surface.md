# Renaming a thing on a surface where ONE press already opens it

**Provenance:** claude-opus-5 · main session · 2026-09-05

**Index summary:** the gesture question the Library's card grid left open. Where a single
press ACTIVATES a row (opens it, navigates away), a double-click rename cannot fire at
all — the first click has already left. CONFIRMED from VS Code's own shipped source,
pinned at tag `1.108.0`: its Explorer opens on a single click by default
(`workbench.list.openMode`, default `'singleClick'`), and rename is bound to **F2** (mac:
Enter) plus a row in the Explorer's context menu — never to double-click, which on that
same list already means something else (open PINNED). Combined with the corpus's own
already-verified Microsoft rule that Rename belongs among a context menu's object
commands, the evidenced answer for such a surface is **a menu row plus F2**, and the
evidenced NON-answer is a double-click. Checked 2026-09-05.

---

## The question

The studio's Library front door is a grid of project cards. The owner's 2026-08-27 ruling
(ADR 0138, transcribed in `startup-and-project-models.md` §G10) made the card open on a
press ANYWHERE, through one real control on the card's heading. `ProjectRow.tsx` then hung
a rename on `onDoubleClick` of that same heading button, beside the `onClick` that opens.

That gesture has never been able to work, and the reason is in the DOM event order, not in
this codebase: `click` fires on the first press; `dblclick` fires only after a second
press, on an element that must still be there. The first click ran `onOpen`, the studio
navigated into the project, and the card was gone before a second click could land. So the
open question is not "why is our double-click broken" — it is **what the real gesture for
renaming is on a surface whose single press already opens.**

## Verdict: a context-menu row plus F2. Double-click is taken.

**CONFIRMED, from shipped source rather than documentation.** VS Code's file Explorer is
the closest structural match available: a list of named things where one press opens the
thing. All three findings below are from the repository at tag `1.108.0`, read
2026-09-05 (`https://raw.githubusercontent.com/microsoft/vscode/1.108.0/…`; the tag is
pinned deliberately, because `main` moves).

**1. A single click opens, by default.** `src/vs/platform/list/browser/listService.ts`
declares the setting and its default (lines 1390-1393):

```ts
[openModeSettingKey]: {
    type: 'string',
    enum: ['singleClick', 'doubleClick'],
    default: 'singleClick',
```

and the widget reads it as a negation, so anything but the explicit opt-out opens on one
press (line 694): `this.openOnSingleClick = options?.configurationService.getValue(openModeSettingKey) !== 'doubleClick'`.

**2. Rename is F2 and a menu row — never a click gesture.**
`src/vs/workbench/contrib/files/browser/fileActions.contribution.ts` binds the key
(lines 51-61):

```ts
const RENAME_ID = 'renameFile';
KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: RENAME_ID,
    …
    primary: KeyCode.F2,
    mac: {
        primary: KeyCode.Enter
    },
    handler: renameHandler
});
```

and the same file puts the same command in the Explorer's own context menu (lines
635-646), in the modification group, under the label `TRIGGER_RENAME_LABEL` — which
`fileActions.ts:69` spells `"Rename..."`, ellipsis included, the same word and the same
punctuation this studio already ships on its ⋯ menu.

**3. Double-click on that list is already spoken for.** `listService.ts` registers a
separate double-click handler (line 691) whose body opens the element with `pinned = true`
(lines 737-755) — a second, different meaning for the second click. So on a
single-click-opens list, double-click is not a free slot waiting for a rename; it is a
modifier on the open action.

**The mac half does not transfer, and that is worth stating rather than copying.** VS
Code binds Enter on macOS because its Explorer row is not itself a button. On a card whose
heading IS a `<button>`, Enter already activates it (the browser's own native button
behaviour), so the mac alternative is unavailable and F2 has to carry both platforms. The
honest cost: on a Mac whose function keys default to media controls, F2 needs Fn. That is
a real reduction against VS Code's mac ergonomics, and it is why the menu row — reachable
by mouse and by keyboard, and the route this studio already shipped — stays the primary
one rather than an alternative to a keyboard gesture.

## Already verified in this corpus, reused rather than re-bought

`menu-ordering-and-command-names.md` (checked 2026-08-20) carries Microsoft's published
context-menu ordering, quoted there from
[Microsoft, Menus](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus):
primary commands ⁄ secondary ⁄ transfer ⁄ object settings ⁄ **object commands (Delete,
Rename)** ⁄ Properties. Rename in the per-object menu is the published rule, not a
fallback for a gesture that failed — which is the second, independent line of evidence
that the ⋯ menu is the RIGHT home for this act and always was.

`startup-and-project-models.md` §G10 (checked 2026-08-27) already fixed the ⋯ menu's
content for a project card — Rename, Download a copy (.ktb)…, separator, Delete — against
Material 3's card-overflow rule. Nothing in this pass changes it.

## What this studio already does, checked in its own code

The two OTHER surfaces that rename by double-click both hang it on an element that does
nothing else on a single click, which is why they work:

- `apps/studio/src/pages/editor/ProjectBar.tsx:205` — `<span className="ed-project-name" …
  onDoubleClick={rename.start}>`, a plain span with no `onClick`.
- `apps/studio/src/pages/editor/materials/MaterialReader.tsx:976` — the same shape, and
  its own comment names ProjectBar's call as the one it copied.

So the studio's real rule was never "double-click renames". It was **"double-click renames
a name that does nothing else"** — and the Library card is the one place a name is also
the way in. That is the distinction this entry pins.

## What could not be checked from here

The session's network policy blocked every candidate documentation source: Heydon
Pickering's Inclusive Components (the card pattern this surface is transcribed from),
MDN's `dblclick` page, Microsoft's Windows keyboard-shortcut page, the W3C APG, and GNOME's
Nautilus help all returned no response. **UNVERIFIED, therefore, and stated as such:** that
Windows File Explorer, macOS Finder and GNOME Files bind F2/Return to rename, and that
Inclusive Components says anything about secondary actions on a card. Any of these would be
verified by one fetch of the named page from a session whose egress reaches it; none of
them is load-bearing for the verdict above, which rests on shipped source this pass read in
full.

## Found along the way

- **VS Code gives its own Explorer commands extra keybinding weight on purpose** —
  `const explorerCommandsWeightBonus = 10; // give our commands a little bit more weight
  over other default list/tree commands` (`fileActions.contribution.ts:49`). A real
  precedent for a surface-local key beating a global one, if this studio ever needs the
  same.
- **VS Code's rename keybinding is guarded by three context keys, one of which is
  writability** (`ExplorerResourceWritableContext`, same file, line 55), and the menu row
  carries the same as a `precondition` rather than being hidden. That matches this repo's
  own ADR 0047 law — a control that does not apply is greyed and says why, never removed.
- **The double-click handler deliberately ignores the twistie** (`listService.ts:743-749`):
  a double press on a folder's expand arrow does not count. Real evidence that a
  double-click gesture needs an explicit exclusion zone wherever a smaller control sits
  inside its target — the same hazard as this studio's ⋯ button sitting inside a card whose
  whole face is clickable.
- **`workbench.tree.expandMode` also defaults to `'singleClick'`** (`listService.ts:1473`),
  so VS Code's single-press-does-the-thing posture is a house position across its list and
  tree widgets, not one setting's accident.
