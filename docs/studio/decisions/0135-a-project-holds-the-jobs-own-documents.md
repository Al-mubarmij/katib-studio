# ADR 0135 — A project holds the job's own documents: standalone Shorts as data; the generic add, Duplicate and Move to cut

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner rulings 2026-08-27 (the goal directive and its follow-ups;
  [`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md)
  issues 8–10; OPEN-QUESTIONS §A18, now decided).
- **Grounding:** [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G5 and [`research/menu-ordering-and-command-names.md`](../research/menu-ordering-and-command-names.md)
  (third pass §a — Microsoft's ≥3-item submenu floor and the collapse-a-single-item-submenu
  move; second pass §f — Obsidian's no-built-in-cross-vault-move finding).
- **Refines:** ADR 0029 and ADR 0037 (both stand — see "The model, refined not changed").
  Cross-references ADR 0038 (`repurposeTargets` is the sibling field of the new flag).
  Supersedes ADR 0049 §2's re-homing of Move to (the act itself is now cut) and
  ADR 0029's addendum A2f (Duplicate's cap check dies with Duplicate).

## Context

The owner's live review asked a product question underneath three File-menu rows
(register issues 8–10): why does a project offer "Add document" beside "Add document
from Script"; does Duplicate belong inside a project at all; is "Move to" needed?
ADR 0134 settled only the words (all standard) and §A18 held the model question for the
owner. The owner has now ruled:

**A YouTube video project holds the script and the documents RELATED to it.** A project
is one video's job (ADR 0029). A document belongs in it because it is part of that job —
derived from the script, or planned and shot with the video. A free-standing, unrelated
document (a blank Newsletter beside a Script that never derived it) contradicts the
one-video-job model by ADR 0029/0037's own logic.

And the one refinement that keeps the ruling honest: **a Short is legitimately BOTH
derived and original.** Marking a passage and promoting it is the derived route
(ADR 0037 §4). An original Short — planned alongside the episode, shot with the video —
is related **by production, not derivation**, so from-scratch creation of a Short is
part of the job too.

## Decision

### The model, refined not changed

ADR 0029 (one project = one video's job, exactly one Script) and ADR 0037 (the job's
many documents) both **stand**. What this ADR does is close the routes that contradicted
them: the generic any-format blank add, the same-format copy, and the cross-project
move. Nothing about what a project IS moved; what changed is that the menu no longer
offers acts the model never meant.

### 1. `standaloneCreation` — from-scratch creation is per-Format pack DATA

New optional field on `Format` (`packages/core/src/types.ts`): `standaloneCreation?:
boolean`, default/omitted = false = derive-only. It is the sibling of ADR 0038's
`repurposeTargets`: that field says what a document turns INTO; this one says what can
be made WITHOUT turning from anything. Declared `true` on `SHORT_VIDEO_FORMAT` only
(`packages/packs/src/formats.ts`) — the one Format with a real, owner-confirmed
from-scratch use. This is ADR 0002's rule (capability is data, never hardcoded), in the
same optional shape as `aspectRatio` and `deliverableSetIds`, so a second project type
can never wrongly inherit or wrongly lack the capability.

### 2. The menu row — "Add a Short", a single direct row, not a one-item submenu

The registry generator (`apps/studio/src/app/commands.ts`) now filters
`ctx.formats` on `standaloneCreation`. With today's data that is exactly one row, which
sits **below Microsoft's own submenu floor** ("the submenu would have three or more
items"), so there is no `Add document ▸` submenu at all: the row collapses to a direct
File-menu row named for the thing it makes — **"Add a Short"** (the Format's own pack
label) — beside `Add document from Script ▸`, matching the modifier-in-the-label rule
that already governs that pair. The transition back is mechanical: three or more
declared Formats regroup under `File ▸ Add document ▸` automatically; one or two stay
direct named rows. `fileMenuNamesAndGroups.test.ts` pins the form on each side of the
floor. **Ids never moved** (ADR 0039): the surviving row is still
`file.addDocument.format.short-video`, and `addDocument`/`createDocument` are untouched.

### 3. Both Short routes preserved

- **Derived:** `edit.promoteShort` (mark a passage, promote it — ADR 0037 §4) is
  structurally untouched; `promoteShortToDocument` and its wiring did not change.
- **Original:** "Add a Short" — which previously existed ONLY as one row of the generic
  blank-add list. Cutting that list without the flag would have silently killed this
  route (the blast-radius risk §G5 mapped); the flag is what keeps it alive as a
  declared capability instead of a side effect.

### 4. The cuts — acts, not just rows

- **The generic blank "Add document ▸ <any format>" list is CUT.** A derive-only Format
  (Video script, Newsletter, Thread, Article) has **no** from-scratch creation row.
  This is a data fact of the pack, not a greyed state — greyed-never-hidden (ADR 0013)
  governs a command that exists but does not apply right now; a capability the pack
  never declares simply is not a command.
- **File ▸ Duplicate is CUT — the act, every route.** The registry row, its ⌘D shortcut
  (the chord is free again; the mechanical shortcut guards enforce uniqueness, nothing
  pinned ⌘D), the tree right-click route, the palette row (the palette reads the
  registry, so it disappeared with the row — verified), and the provider act
  (`duplicateDocument` in `StudioProvider.tsx`) are all gone. The evidence beside the
  owner's ruling: on the document a writer actually lives in — the Script, capped at one
  since ADR 0029 — Duplicate was **permanently greyed** (A2f), so the row's main career
  was explaining why it refused; and a same-format copy inside a one-job project is
  exactly the "second Script" the model forbids. The core pure function
  `duplicateDocument` (`packages/core/src/document.ts`) **stays**: it is the data-layer
  definition of how a copy carries lineage, marks and attachments, exercised by core's
  own semantics tests, and removing a core API is out of this unit's scope — no
  writer-facing surface reaches it any more.
- **File ▸ Move to ▸ is CUT — the act, every route.** The registry generator (both the
  destination rows and the greyed `file.moveTo.none` placeholder), the palette rows, the
  provider act (`moveDocumentToProject` and its private `fileDocument` helper, with the
  move's Undo notice), and AppShell's `moveTargets` derivation are all gone. The
  corroborating precedent (§A18/the survey): Obsidian, the closest closed-unit
  precedent, ships **no built-in cross-vault move at all**. A project is one video's
  job; a document that is part of that job has nowhere else to belong, so the act had
  no place in the model. (ADR 0049 §2 re-homed the act to the File menu when the old
  library surface died; this ADR retires the act itself, so that section is history.)

### 5. Existing data opens fine forever — the tolerant promise

Nothing changed in `createDocument`, `document.ts`, stored `formatId`s, or any
open/read path. A `.ktb` archive or an already-open project holding blank companion
documents of any Format — or several Scripts, made before the cap — keeps opening,
editing, saving and exporting exactly as before. The cut is at the CREATION and
document-object menu routes only. `.ktb` import stays tolerant of any document mix
(`ktbArchive.ts` untouched). The tutorial and seeded projects create documents through
`createDocumentAction`, not through the menu row, and are unaffected (verified: the
command was the only caller of `addDocument`).

## What was deleted, by name (ADR 0008 — nothing dropped by omission)

Code:

- `commands.ts`: the `file.addDocument.*` any-format generator (replaced by the
  filtered one), the `file.duplicate` entry (with ⌘D), the `file.moveTo.*` generator
  with `file.moveTo.none`.
- `CommandContext`: the `duplicate` and `moveDocumentTo` actions and the `moveTargets`
  data field.
- `AppShell.tsx`: the `moveTargets` memo and the two context wirings.
- `StudioProvider.tsx`: `duplicateDocument` (the studio act, ~160 lines incl. the C-025
  crash-backup handling that existed only for it), `moveDocumentToProject` + its
  `fileDocument` helper (incl. the move's sticky Undo notice), their `StudioValue`
  entries, and the now-orphaned imports (`duplicateDocumentPure`,
  `replaceVersionsVerified`, `replaceCutsVerified`, `writeTakesVerified`, `HeldBeat`,
  `RangeComment`).
- `contextMenus.ts`: the `tree-document` menu's `file.duplicate` row and its separator.

Tests (each tested a cut act; a test for a cut feature is deleted with its reason here,
never skipped):

- `MoveToProject.integration.test.tsx` — whole file; it existed to prove the Move
  SURFACE worked (menu → submenu → destination click). The surface is cut on purpose.
- `StudioProvider.test.tsx` — six tests: three Duplicate ("duplicates visible state…",
  "clears the original's crash backup… (C-025)", "announces the switch and writes no
  backup…") and three Move ("blocks a cross-Project Move…", "keeps identity and
  membership unchanged when the Move destination write fails", "says so when the Move's
  own Undo write fails… (ADR 0128)").
- `oneScript.test.ts` — the A2f describe block ("File ▸ Duplicate refuses a second
  Script exactly where Add document does", four tests). **A2f's logic dies with the
  feature**: the cap seam (`formatsAtLimit`) lives on under the surviving Add row, but
  Duplicate's reading of it has no subject any more.
- `fileMenuNamesAndGroups.test.ts` — the "Save is nowhere near Duplicate" adjacency
  test, replaced by an absence pin (no `file.duplicate`, no `file.moveTo.*`, anywhere).
- `newFromScript.test.ts` — the tree-document menu's Duplicate/separator expectations.

Prose: the Help formats page's "Add document greys the Video script row" paragraph
(rewritten for the new model); stale comment references across
`StudioProvider.tsx`/`projectsView.ts`/`CommandPalette.tsx`/`vocabulary.test.ts`.

New guards: `fileMenuNamesAndGroups.test.ts` pins the sub-three-collapse form (1 / 2 /
3 / 0 declared Formats) and the cut ids' absence; `oneScript.test.ts` pins that the add
rows equal the pack's declarations, the collapsed row's pack-derived label, the cap
greying, and the library greying.

## Consequences

- The File menu's creation group now reads: `New project ▸` · **Add a Short** ·
  `Add document from Script ▸` — every row a thing that belongs to the one video's job.
- The `document` group holds `Rename…` alone.
- ⌘D is unbound and free for a future command.
- A second project type gets from-scratch creation right by DATA: its pack declares
  which of its Formats are standalone-creatable, or none.
- The counts: studio tests 1755 → 1753 (deleted 12, added 10 across the reshaped
  files); core tests 1113 unchanged (the pure `duplicateDocument` and its tests stay).

## Records

- OPEN-QUESTIONS §A18 — marked DECIDED (owner, 2026-08-27), built here.
- `reference/owner-feedback-2026-08-27.md` issues 8, 9, 10 — stamped
  FIXED/CUT 2026-08-27, this ADR.
- FEATURE-REGISTER.md — checked: no `FR-U###` row covers the generic add, Duplicate or
  Move to, so no row moves; the mechanical guard ran green.

## Addendum, 2026-08-27 — one "Add document" entry point (§G13, owner register row 31)

**Owner's point:** "Add a Short" should be a part of "Add document", not a separate
one — the File menu should carry ONE creation entry point, not two top-level rows for
one idea. Closes **register row 31**
(`reference/owner-feedback-2026-08-27.md`).

**Grounded by:** `reference/build-wave-grounding-2026-08-27.md` §G13, its corpus
extension in `research/menu-ordering-and-command-names.md` (fifth pass, 2026-08-27).
Checked against Docs' own several-different-apps New menu, Word's template gallery,
Scrivener's binder-add control (the closest precedent — several genuinely different
KINDS of creatable object offered from one control), and Notion's "+"/New page menu.

**The model is untouched — this is a MENU-STRUCTURE revision only.** Every real tool
checked funds exactly one entry point for "make something new here," so ONE File-menu
row is evidenced; but no tool merges create-from-scratch and derive-from-source into
one INDISTINGUISHABLE gesture — even Scrivener keeps a leaf row and a nested submenu
apart under its one entry point. So the fix nests both of this ADR's own creation acts
as distinguishable sibling rows under one new parent, `Add document ▸`, rather than
merging the two mechanisms into one pick:

```
Add document ▸
  Add a Short              (file.addDocument.format.short-video — this ADR's own
                             standaloneCreation row, unchanged act and id)
  Add document from Script ▸  (file.newFromScript.* — this ADR's own repurposeTargets
                                rows, unchanged act, id and greyed states)
```

**What changed, precisely:**

- `apps/studio/src/app/commands.ts` — both generators' `menu` paths grew one segment:
  `file.addDocument.*` now declares `['File', 'Add document']` (was `['File']` or
  `['File', 'Add document']` depending on the old ≥3-format floor); `file.newFromScript.*`
  now declares `['File', 'Add document', 'Add document from Script']` (was
  `['File', 'Add document from Script']`). No id, label, `run`, `enabled` or
  `whyDisabled` moved.
- **The old ≥3-declared-Format collapse is retired, not relocated.** Before this
  addendum, Microsoft's submenu floor governed a bare-row-versus-further-nested-submenu
  choice for the from-scratch rows sitting directly in File. Now that they already live
  one level inside the new `Add document ▸` parent, a SECOND nested `Add document ▸` for
  the format list would repeat the parent's own label two levels deep — no precedent
  does that — so every declared Format is now a plain leaf row inside the one parent, at
  any count (pinned at 0/1/2/3 in `fileMenuNamesAndGroups.test.ts`).
- `apps/studio/src/pages/editor/MenuBar.tsx`, `commands.ts`'s `buildMenus`, and
  `apps/studio/src/pages/editor/MobileMenu.tsx` — generalized from a fixed two-level
  menu (top level, one submenu of plain actions) to an arbitrary-depth PATH, because a
  submenu's own row can now be a further submenu. `MenuBarSubmenu.items` widened from
  `MenuBarAction[]` to `MenuBarItem[]`; the bar's open/close state moved from a single
  `openSub` id to an `openSubPath` chain; keyboard (Enter/Right opens one level deeper,
  Escape/Left closes one level and returns focus to its own trigger), hover-to-switch,
  and the "grey a submenu whose children are all unavailable" pass all walk however
  many levels a command's `menu` actually names. Nothing else in the studio declares a
  path deeper than two segments today — the mechanism is general because the DATA that
  drives it already is (ADR 0002), not because more nesting is expected.
- `apps/studio/src/app/contextMenus.ts` — the `tree-document` right-click's `menuPath`
  grew the same one segment, so it still matches the (relocated) `file.newFromScript.*`
  rows; the menu it renders is unchanged.
- `apps/studio/src/pages/help/helpContent.ts` — the two prose paragraphs naming the old
  flat paths ("File > Add a Short", "File > Add document from Script") now read
  "File > Add document > Add a Short" / "File > Add document > Add document from
  Script" (ADR 0108's plain `>` convention).

**Guards.** `fileMenuNamesAndGroups.test.ts` re-pins the merged shape: the top level
carries one `Add document ▸` submenu (not two rows), holding a leaf `Add a Short` beside
a nested `Add document from Script ▸`; the from-scratch leaf rows are pinned at 0/1/2/3
declared Formats the way the original ADR pinned its now-retired collapse; the
`LEADING_WORD_EXCEPTIONS` "add" row is DELETED — the merge is exactly what removes the
three-top-level-row pile-up it used to excuse, so the guard's own "a stale licence
cannot outlive its need" check now holds it to zero. `newFromScript.test.ts` and
`vocabulary.test.ts` updated for the deeper path; `precedents.test.ts` unchanged (a
restructuring of already-cited rows, not a new surface, per §G13). Context menus and the
command palette are unaffected in what they show — both already read `command.menu`
generically.
