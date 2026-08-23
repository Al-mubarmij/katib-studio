# ADR 0096 — P10 chrome honesty: version label, search scope, File-menu scroll, surface naming

- Status: accepted
- Date: 2026-08-23
- Phase: P10 (chrome debt & string honesty), items 2, 5 and 6 of the seven-item cut
  named by `reference/p10-grounding-2026-08-23.md`. Items 1, 3, 4 and 7 of that spec
  (the Shelf → Panel rename, the bidi-isolation seam, the `▸` path-separator debt, and
  `ScreenNotesView.tsx`'s sticky header) are **not** built here — out of this pass's
  scope by the launcher's own instruction, not closed or dropped.
- Grounding: `reference/p10-grounding-2026-08-23.md` §2, §5, §6.
- Relates: ADR 0004 (no fake or ambiguous status wording — a plainly labelled honest
  value), ADR 0046 (one pattern, one implementation — `isMilestone` reused rather than
  re-derived), ADR 0050 (the back control already tells parent/child surfaces apart),
  ADR 0013 (one fact, one home).

## In plain terms

Three small, unrelated pieces of chrome were each quietly saying something slightly
untrue about what the writer was looking at. None of them touch what gets written,
saved or handed off — every fix here is a label, a scroll bound, or which row a tree
marks as selected.

## Item 2a — the version-comparison A/B label no longer shows a raw timestamp

**The defect.** `VersionComparisonLens.tsx`'s `versionFact` printed `version.label`
unconditionally. For a plain auto-save, `label` defaults to the raw ISO `createdAt`
string — so the comparison strip showed a machine timestamp (`2026-08-23T09:14:02.113Z`)
on one line and the SAME moment, humanised (`toLocaleString()`), one line below it. Two
readings of one fact, one of them unreadable — exactly the kind of ambiguous value ADR
0004 rules out.

**The fix.** `VersionsTab.tsx` already carried the correct check —
`isMilestone(v) = v.label !== v.createdAt` — gating its own name/lock-glyph display
(`VersionsTab.tsx:117`). It was not exported, so `VersionComparisonLens.tsx` was the one
surface that skipped it. `isMilestone` is now exported and imported; the raw-label
`<span>` renders only when `isMilestone(version)` is true. A named milestone still shows
its name; a plain auto-save shows only the one, human date already on the line below —
no invention, ADR 0046's "reuse, don't re-derive" applied to a check that already
existed.

**Files.** `apps/studio/src/pages/editor/VersionsTab.tsx` (export), `VersionComparisonLens.tsx`
(gate), `VersionComparisonLens.test.tsx` (new case: an auto-save pairs with a milestone,
and only the milestone's name renders).

## Item 2b — `searchDocuments` states its own scope in its own doc comment

**The defect.** `packages/core/src/search.ts`'s `searchDocuments` has always searched
`section.body` only — never a document title, a section title, or a project name — but
its doc comment did not say so ("Search every section body across `docs`..." reads as
a scope statement only if the reader already knows the omission is deliberate). A caller
could not tell the difference between "titles are out of scope" and "the function just
happens not to mention them."

**The fix.** The comment now states the exclusion plainly: document titles, section
titles and project names get no hit here, stated as a fact rather than left to
inference — the same "plainly labelled" standard ADR 0004 asks of writer-facing values,
applied here to the function's own contract so a future caller does not have to re-derive
it by reading the implementation. Comment-only; `searchDocuments`'s behaviour is
unchanged, confirmed by `search.test.ts` passing unmodified.

**Files.** `packages/core/src/search.ts`.

## Item 5 — the File menu scrolls once it is taller than the viewport

**The defect.** `.ed-menu-drop` (`menubar.css`) had no `max-block-size` or `overflow`
rule at all. The File menu (13 top-level commands plus separators) measures 791px tall
— taller than a 720p viewport — so at that height the rows below the fold were not
clipped by any visible box; they were simply unreachable past whatever happened to sit
over that space, with no scrollbar and no way to know more existed (`OPEN-QUESTIONS.md`
B7d).

**The fix, transcribed from ordinary menu behaviour.** Every OS/browser menu bounds
itself to the screen and scrolls internally past that; the studio's own command palette
already does the identical thing on its own floating list (`.cmdk-list`, `app/styles.css`
— `max-block-size` + `overflow-y: auto`). `.ed-menu-drop` now carries
`max-block-size: calc(100vh - 16px)` (16px mirrors `MenuBar.tsx`'s own `FLOAT_MARGIN`,
8px, doubled for both edges — the same margin its position-clamp already reserves) and
`overflow-y: auto`. Because every open drop is always rendered through the portal with
`.ed-menu-drop--float` (`position: fixed`, measured by `useFloatStyle`), the capped
height is what gets MEASURED for positioning too, so the drop both fits and scrolls.

The CSS half alone is not the whole fix: a scrollable drop that the keyboard cannot
reveal is the same defect wearing a different hat. `MenuBar.tsx`'s roving keyboard focus
(`moveWithin`, `moveEdge`, and the pending-focus effect that runs when a menu first
opens) now calls a small `focusMenuItem(el)` helper — `el.focus()` followed by
`el.scrollIntoView({ block: 'nearest' })` — the same reveal-and-focus shape
`ScreenNotesView.tsx`'s own effect already uses for a freshly created card. `End`,
`Home`, and Up/Down now bring the focused row into view inside the menu's own scroll,
not only inside the page.

**Test infrastructure note.** jsdom 26 (this repo's test runtime) does not implement
`Element.prototype.scrollIntoView` at all — several reveal-and-focus effects had already
met this gap and each papered over it with its own local stub
(`app/handoffHasAHome.integration.test.tsx`'s `beforeEach`). `MenuBar.tsx`'s new caller
is a second one, so the stub moved to `testBrowserGaps.ts`, the file whose whole stated
purpose is "what jsdom does not have, filled in once for every test" — joining its
existing `getClientRects`/`getBoundingClientRect`/`animate` shims rather than growing a
third local copy.

**Files.** `apps/studio/src/pages/editor/menubar.css` (`.ed-menu-drop`),
`apps/studio/src/pages/editor/MenuBar.tsx` (`focusMenuItem`, wired into `moveWithin`,
`moveEdge`, `applyPendingFocus`), `apps/studio/src/testBrowserGaps.ts` (global
`scrollIntoView` stub), `apps/studio/src/pages/editor/menubar.test.ts` (new case: the
stylesheet declares the bound and the scroll), `MenuBar.reachability.test.tsx` (new
case: End/arrow-key navigation calls `scrollIntoView` on the item that receives focus).

## Item 6 — two "which surface is showing" disagreements

### 6a. A deliverable child's own page now names itself at the landmark, not only its parent

**The defect.** `EditorPage.tsx`'s one `role="main"` landmark
(`aria-label={projectViewTitle(projectView)}`) names itself from `projectViewTitle`,
which has exactly one entry per `ProjectViewId`. A deliverable CHILD page (e.g.
"On-screen text", its own `<h2>` via `DeliverablesView`'s `Head`) is not itself a
`ProjectViewId` — it is reached through `deliverables` plus `activeDeliverableId` — so
with a child open, the landmark still announced only "Deliverables" while the visible
heading read the child's own name. The back control already told the two levels apart
(ADR 0050); the landmark did not.

**The fix.** `projectViewTitle` itself is unchanged — it stays correctly scoped to the
five `ProjectViewId`s. A new local helper, `projectStageLabel(view, activeDeliverableId,
deliverablesProfile)`, sits at the one seam that owns the swap (right where the
`role="main"` div is rendered): when a deliverable child is open, it appends the child's
own name (`deliverableNodeFor(profile, id)?.label`, the studio's own existing lookup)
using the SAME `Parent ▸ Child` shape this file's own notices already use for the
identical pair (e.g. `` `Added under Deliverables ▸ ${where}.` ``, `EditorPage.tsx`) —
not an invented separator, the one already shipped for exactly this relationship.
Overview-level views are unaffected; the landmark reads `"Deliverables"` there, unchanged.

**Files.** `apps/studio/src/pages/editor/EditorPage.tsx` (`projectStageLabel`, the
landmark line), `mainLandmarkAndBranchRows.test.tsx` (new case: opening a deliverable
child names it `"Deliverables ▸ Shot list"`; returning to the overview drops the child's
name again).

### 6b. The Navigator drops a stale selection once Hand off is showing

**The defect.** Hand off (`'publish'`, a real `ProjectViewId`) deliberately has no row
of its own in the project tree (F6, C-044 — reached only from the project bar's trailing
control and `File ▸ Hand off`). `ProjectTree`'s `selectedId` prop is documented as "the
row whose destination is currently showing," but the only thing that ever SET the
backing state (`treeSelectedId` in `EditorPage.tsx`) was a tree-row click
(`activateTreeRow`'s `setTreeSelectedId(row.id)`). Opening Hand off never goes through
that function, so with Hand off on screen, the row last clicked before it (Packaging,
say) kept reading `aria-selected="true"` / `.is-selected` for a page it no longer named.

**The fix — the smaller of the two named in the grounding spec.** Giving Hand off a row
of its own would mean extending the `ProjectRootNodeId`/`ProjectDocumentNodeId` unions in
`packages/packs`, adding pack data per project type, and gating that data with a new
`showsHandoff`-shaped input threaded through `EditorPage.tsx` — a real, larger design
decision the spec itself declined to make. Clearing the stale id costs far less:
`buildProjectTree` already computes, per row, whether that row's own view is the one
`current`ly showing. A new pure function, `treeSelectionFor(rows, selectedId)`
(`projectTreeModel.ts`), asks the one question that answers this: if nothing in `rows`
is `current`, the shown surface has no row of its own, and the tree should show no
selection rather than repeat a stale one. `NavigatorDock.tsx` — the direct consumer that
already receives both `rows` and `treeSelectedId` — applies it at the one line that feeds
`ProjectTree`'s `selectedId` prop. `EditorPage.tsx` and `ProjectTree.tsx` are both
untouched; the fix lives entirely in the tree model plus its one immediate consumer.

**Files.** `apps/studio/src/pages/editor/projectTreeModel.ts` (`treeSelectionFor`),
`apps/studio/src/pages/editor/NavigatorDock.tsx` (applies it), `projectTreeModel.test.ts`
(new cases: a live selection survives; a selection naming a row that exists but is not
`current` — the Hand off shape — clears), `app/handoffHasAHome.integration.test.tsx`
(new case, through the real shell: clicking Packaging then opening Hand off via the bar
drops Packaging's `aria-selected`, and it returns once a real row is clicked again).

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** Unaffected — no new writer-facing
  noun. The `Parent ▸ Child` shape reused for the landmark (6a) is the same separator
  and grammar already shipped for this exact relationship elsewhere in the same file.
- **`patterns.test.ts` (one pattern, one implementation).** Unaffected — no new
  interactive pattern; `focusMenuItem` is a plain function wrapping two already-used
  calls, not a hand-rolled UI control.
- **`precedents.test.ts` (one surface, one named precedent).** Unaffected — no new
  writer-facing surface file; every touched file is either already censused/exempt or
  outside the guard's suffix net (`menubar.css`, `projectTreeModel.ts`,
  `NavigatorDock.tsx`'s existing head comment already stands).
- **`studio:a11y` (jsx-a11y strict + patterns).** Green — the keyboard change (item 5)
  is exactly the class of edit this guard exists to catch, and it passes with no new
  exception.

## `PUBLISH_BUILDER_REVISION`

**Unchanged.** None of the three fixes touch `packages/core/src/publish.ts`,
`deliverableExports.ts`, or any exporter/serializer — every change here is UI chrome
(a label, a CSS scroll bound, a keyboard reveal, which tree row reads as selected) or a
doc comment on a pure search function that was already correct. Confirmed by reading the
file after this build: `PUBLISH_BUILDER_REVISION` still reads `'2026-08-23g'`.

## Feature Register

No `FR-U###` row moves. All three items are chrome/wording fixes to already-shipped
surfaces, not a recovered capability.
