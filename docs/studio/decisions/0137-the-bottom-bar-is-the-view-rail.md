# ADR 0137 — The bottom bar is the view rail: go there from anywhere

- **Status:** Accepted Superseded in part by ADR 0250 (2026-09-27): the view rail's Skim and Coverage lenses are now one, Outline.
- **Date:** 2026-08-27
- **Authority:** owner directives 2026-08-27 — "all views should be on the bottom bar"
  and the view buttons "need to be accessed from everywhere not only when the script
  is the view" (verbatim in the build-wave grounding's owner-context head,
  [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)) —
  read together with the owner's standing rules for the pass: no invention, no
  personalizing, refine the studio's core principles rather than discard them for a
  directive's literal wording.
- **Grounding:** the same spec's §G3, and
  [`research/view-switchers-and-window-chrome.md`](../research/view-switchers-and-window-chrome.md)
  (third addendum, 2026-08-27: a real view rail's buttons never grey by the current
  view — Resolve's page bar, Premiere's header tabs; plus its "Where dock and panel
  toggles live" section for cluster placement) and
  [`research/bottom-panels-across-studios.md`](../research/bottom-panels-across-studios.md)
  (a panel is a structurally different citizen from a view).
- **Refines:** ADR 0013 (the workspace law — see the refinement section below), the F5
  lens-relocation record (C-055) and ADR 0033 §3 (the status-bar cluster). Builds on
  ADR 0047 (greyed-says-why), ADR 0002 (feature availability is pack data), ADR 0027
  (Hand off).

## Context

The status bar's trailing cluster held ten controls with two different contracts. Three
of them already behaved correctly: Materials clears the project view on its way (the
code's own "MATERIALS DOES NOT GREY" comment), and Navigator/Properties never grey
because the docks exist on every view. The six read lenses (Focus · Skim · Shorts ·
Coverage · Teleprompter · Preview) carried the OTHER contract: `aria-disabled` with
"Go back to the script first." the moment a Brief, Packaging or Deliverables view hid
the manuscript — the exact, reproducible mechanism behind the owner's complaint that
the view buttons only work "when the script is the view". And the three project views
were not commands at all: `setProjectView` was local `EditorPage` state, set only from
the Navigator tree's own click handlers, so three whole destinations had no menu row,
no palette entry and no button — a surface that had skipped ADR 0013's one-wiring-seam
law entirely.

## The evidenced form vs. the literal directive, stated plainly

"All views should be on the bottom bar" could be read as "throw every switchable state
— lenses, panels, project pages — into one flat, identically-behaved row." The evidence
refuses that reading on its own terms: the bottom-panels corpus already established
that a PANEL (Materials, the Shelf, a checks list — something that augments whichever
view is showing) is a structurally different citizen from a VIEW (a whole different
centre). So what ships is a SPLIT into two differently-governed groups, not one
undifferentiated row:

- **View switchers** — the six lenses and the three project views — one family, never
  greyed by the current view, pressing one always goes there.
- **Panel toggles** — Materials · Shelf · Findings, with Navigator and Properties at
  the bar's two ends — exactly as they were; they show/hide something that coexists
  with any view, which is a different promise and stays one.

**Hand off stays off the bar**, per §G3: `file.publish` and the project bar's trailing
control already carry the identical reachable-from-anywhere contract (F6, C-044), and a
second standing button would be a second home for one fact. A material's page also gets
no button: it is one of MANY (the tree's data-driven rows are its home, like
`view.readBeside.*`).

## Decision

1. **The six lens toggles are go-there commands from any view.** One press on a lens
   while a project view is showing clears the view (`setProjectView(null)`, the exact
   call `toggleBesidePane` already makes) and applies the lens — extending the
   studio's own already-correct sibling pattern to five/six more buttons in the same
   cluster, no new precedent needed. The seam is the page's own `pressReadLens` /
   `pressFocusLens`, and the command bridge's `toggleXxxLens` functions ARE those
   presses, so the status bar, the View menu and the ⌘K palette land identically.
   Applied, not toggled: a lens left switched on behind a Brief comes back SHOWING on
   the press, never silently flipped off.
2. **Every `NEEDS_MANUSCRIPT` row is retired — honestly, not silenced.** The six
   `view.lens.*` rows now carry `NEEDS_PROJECT` (they still grey in the Library, with
   "Open a project first."). The `NEEDS_MANUSCRIPT` availability pair and the
   `NEEDS_MANUSCRIPT_WHY` sentence are deleted, not reworded — a view switch has no
   "why disabled" (no rail surveyed greys a button because its own view is not the one
   showing). The grep §G3 required confirmed the six lens rows were the sentence's ONLY
   consumers, so nothing else inherited the retirement silently. Each row's `checked`
   became `manuscriptOnScreen && on` — the same formula the bar's pressed state always
   used — so a lens left on behind a project view does not tick a row whose press would
   visibly navigate.
3. **Brief, Packaging and Deliverables are real registry commands** — `view.brief`,
   `view.packaging`, `view.deliverables`, their own `projectViews` group in the View
   menu after the lenses, no shortcuts (no surveyed rail keys its pages). Each runs the
   page's one `showProjectView` seam (view in, deliverable child cleared — the tree's
   own `open-view` state change) and is gated on the SAME per-project-type pack data
   the Navigator tree reads to decide whether its row exists at all (`rootNodes` for
   the Brief; a declared document node plus the profile/outputs behind it for the other
   two), exposed on the bridge as `projectViews` — never hardcoded (ADR 0002). Where
   the tree would not draw the row, the menu row and the bar button GREY with an honest
   per-type sentence (`commandFacts.ts`: "This kind of project has no brief to fill
   in." family — the `HANDOFF_NO_RECIPE_WHY` shape), because a menu row that vanishes
   teaches the writer nothing (ADR 0047).
4. **The bar's cluster gains the second bounded run**: … lenses ×6 · ⟡ · Brief ·
   Packaging · Deliverables · ⟡ · Materials · Shelf · Findings … (Navigator and
   Properties keep the two ends). The three sit in the Navigator tree's own
   top-to-bottom order, which is also the workflow order a page bar reads in
   (Resolve's Media→…→Deliver). Icon-only with `title` tooltips, like the lens run
   beside them (F5's measured width constraint stands); the two sep dots are the bar's
   own existing separator idiom, drawing the view-switching family's internal split
   and its boundary from the panel toggles. The three glyphs are the standard
   Feather/Lucide vocabulary pictograms (`file-text` · `tag` · `package`), transcribed
   into `shared/icons.tsx`'s house stroke style, not composed.
5. **Pressed and second-press semantics are the bar's own shipped ones.** A view
   button reads `aria-pressed` while its view is the one showing; pressing it again
   goes home to the script. Resolve's rail has no second-press state because it has no
   home view — this studio does (the script), and both halves of the answer are
   already shipped here: the tree's active-document row returns to the script when
   clicked while current, and the Findings toggle un-presses to put its surface away.
   Deliverables reads pressed for the overview and for any child deliverable page
   (they are the one view family); the tree still distinguishes the children.

## The ADR 0013 refinement — named, not discarded

ADR 0013's law stands: Navigator · Canvas/Lenses · Inspector · Shelf · Deliverables,
one fact one home, status bar ≤ 6 slots. This ADR refines two readings of it:

- **The bottom bar is the VIEW RAIL beside the Navigator's tree.** "Where can I go" now
  has two standing surfaces with one seam behind them: the tree navigates the project's
  structure (its rows remain the only home for per-material and per-deliverable
  children), and the bar switches the centre's views. Both drive the same
  registry-reachable state, so they cannot disagree — one fact ("where am I") lives in
  `projectView`, projected to the tree's `current` row and the bar's pressed button.
- **The slot arithmetic is re-derived, and six stands.** The cluster grew ten →
  thirteen toggles, counted as the SAME one trailing slot: the three view buttons are
  an extension of the ONE view-switching slot, exactly the move ADR 0033 made when it
  counted Shelf + Findings as one — not a seventh slot. The bar's five readout slots
  are unchanged. (There is no executable slot-budget test; the arithmetic lives in the
  footer's own comment in `EditorPage.tsx`, re-derived there in this change.)

## Deliberately not done, said plainly

- **The bar's narrow-width clipping is NOT fixed here.** The status bar still clips
  with no overflow handling when the window is narrow — §G3 specs no fix, and the
  register's issue 17 row names that clipping as its second candidate, still waiting
  on the owner's pointing. Adding three icon buttons makes the threshold slightly
  wider; recorded here rather than silently absorbed. _(Closed by the addendum below,
  2026-08-27.)_
- **§A11 (the bottom-container NAMES) stays open.** This unit changed placement and
  behaviour only; every word on the bar ("Shelf", "Findings", the view names) is as it
  was, and the owner's naming row remains theirs. §A13 (the Inspector tab question) is
  adjacent to the same chrome and was deliberately not touched either.
- **`manuscriptOnScreen` remains on the bridge** as the pressed/checked fact — it is no
  longer anything's enabled condition, and its doc comment says so.

## Guards updated

- `viewRailCommands.test.ts` (new): the six lens rows live over any project view and
  still greyed in the Library; the three view commands' existence, group order,
  per-type gating with the honest sentences, radio-style `checked`, and the one run
  seam.
- `ViewRail.integration.test.tsx` (new): the navigate+apply pair at the page seam —
  press-to-go-there, pressed-while-there, second-press-goes-home, applied-not-toggled
  for a lens left on behind a view, and button/registry driving one state.
- `e2e/viewrail.spec.ts` (new): the real-browser landing — jsdom asserts the invariant
  calls, the e2e suite asserts where a press lands (HANDOFF constraint 7, blindness 6).
- `ReadAndRecord.integration.test.tsx`: the bar's pinned order grew the three buttons.
- `disabledSaysWhy.test.ts`: unchanged and still passing — the new rows carry the
  availability pair by type, and the retired grey needed no replacement sentence.
- `precedents.test.ts`: `EditorPage.tsx`'s head `Precedent:` line now cites the
  view-switchers corpus's third addendum beside its existing citations.
- The `.ed-statusbar-toggle[aria-disabled]` CSS stays (rewritten comment): the only
  grey left in the cluster is the per-TYPE one on an undeclared view button.

## Addendum, 2026-08-27 — the bar overflows into a kebab instead of clipping

This closes the deferral recorded above ("the bar's narrow-width clipping is NOT
fixed here") — the last open suspect on the owner's register row 17 ("the bottom bar
doesn't have all the buttons").

**Grounding, and a refuted premise on record.** The grounding pass
(`reference/continuation-grounding-2026-08-27.md` §Q2, written into the
view-switchers corpus as its fourth addendum) went looking for a real status bar's
own overflow handling and found there is none to copy: VS Code's status bar silently
clips items off its right edge (its own tracker asked for an overflow design in 2016
and never got one), and macOS's menu bar hides icons that don't fit with no
indicator at all — the familiar chevron is third-party software. The pass's own
starting assumption ("VS Code has a documented priority/hiding behaviour") was
checked directly and does not hold. So the evidenced mechanism is the studio's OWN:
the formatting toolbar's dynamic overflow (the ADR 0136 addendum), already live and
proven in a real browser.

**What ships.**

- The cluster's thirteen toggles are now DATA (`statusClusterEntries` in
  `EditorPage.tsx`): one declaration renders as the bar's buttons while they fit,
  and as rows of a "More actions" kebab menu when the bar runs out of width. The
  kebab opens the same `ContextMenu` every other menu here is (ADR 0046).
- Priority order = declaration order, trailing first: Properties, Findings, Shelf,
  Materials — the panel toggles — tuck away before any view switcher; the lenses go
  last. The Navigator toggle (outside the cluster) and the readouts never collapse.
- A collapsed row keeps everything its button had: its label, its glyph, its
  pressed state (a checkable menu row, ticked while its surface shows), its run,
  and its per-TYPE greyed reason. Nothing greys by the current view, on the bar or
  in the menu — this ADR's own contract, unchanged.
- The mechanism moved to ONE shared module, `shared/overflowCollapse.ts`
  (`useOverflowCollapse` + `useKebabMenu`), consumed by both the formatting toolbar
  and the status bar. `patterns.test.ts` gained a row for it, keyed on the one
  question every hand-rolled copy must ask (`scrollWidth` measured against
  `clientWidth`), so a third copy fails the build. `EditorPage.tsx`'s head
  `Precedent:` line now cites the corpus entry's fourth addendum.

**The red run first, because a test that has never failed proves nothing.** The new
real-browser spec (`e2e/statusBar.spec.ts`) was written and run against the code
BEFORE this fix: at 601×720 — the narrowest width at which this bar exists, since
the mobile shell replaces it at 600 and below — the narrow test failed on all three
engines (no "More actions" button anywhere), and the probe measured the bar's rigid
content at ~633px with the Properties button entirely outside the 601px viewport
(right edge 633). After the fix the same spec passes on chromium, firefox and
webkit: the kebab appears, nothing on the bar pokes past the viewport, all thirteen
controls are reachable once each across bar and menu, a collapsed row still runs
(Findings raises the shelf), and widening back to 1280 brings every button back
with no kebab.

**Found and fixed on the way.** The toolbar's observer attached once on mount; this
page renders nothing until its document loads, so the status bar's observer would
never have attached at all. The shared hook now attaches whenever the measured
element actually appears or changes — caught by
`ViewRail.integration.test.tsx`'s new collapse test before it ever shipped.

**Honest limits, stated.** The readouts keep their standing shrink-with-ellipsis
rule and give up their width before the collapse starts — the collapse answers
"does the bar's rigid content fit", the same question the toolbar asks, so at
middling widths the readouts still truncate first; that behaviour predates this
unit and is unchanged. And the greyed-reason-inside-the-menu path is proven at the
mechanism level (the toolbar's own kebab test drives the same `ContextMenu` row
shape); the one shipped project type declares all three views, so no live surface
currently greys in this cluster's menu.

**Tests.** `shared/overflowCollapse.test.tsx` (the measure loop, the reset, the
kebab latch, the separator stripping), `ViewRail.integration.test.tsx` (the full
page collapses at the mocked seam: thirteen checkable rows in order, states intact,
a row runs), `e2e/statusBar.spec.ts` (the geometry, three engines), and
`e2e/toolbar.spec.ts` still green over the extracted mechanism.

## Addendum (2026-08-28) — one toggle per panel: Findings folds into Shelf (owner directive, register row 54)

The owner, on the re-presented decision list: **"the bottom bar has two buttons that
do the same thing, they need to be one."** They were right about the mechanism, not
just the impression: the cluster shipped a "Shelf" toggle (show or hide the bottom
panel) AND a "Findings" toggle (raise the panel on Findings; hide it when already
there). The shelf holds two tabs and Findings is its default, so on most presses the
two buttons did exactly the same visible thing — and they sat side by side, the
cluster's only two worded buttons (the C-055 stragglers).

**The ruling this addendum records: the cluster's panel section toggles PANELS —
Materials · Shelf · Properties — and the tab is chosen inside the panel.** The
Findings toggle is removed. The Shelf toggle keeps its label, its ⌘J tooltip and its
press, and joins the cluster's icon family wearing the new `PanelBottomIcon` — the
lower-third-filled member of the exact family `PanelLeftIcon`/`PanelRightIcon`
already ship, VS Code's own Panel-toggle glyph (the same citation:
`research/view-switchers-and-window-chrome.md`, "Where dock and panel toggles live —
checked 2026-08-21"). The cluster is now TWELVE toggles, fully icon-only, and the
one-slot budget arithmetic is unchanged.

**What Findings keeps:** its tab in the shelf, its Tools ▸ Review writing menu row
(which runs the checks AND raises the tab — a distinct act the toggle never
performed), and its palette rows. Nothing about the checks themselves moved. The
§A11 question — what "Shelf" and "Findings" are ultimately CALLED, and whether the
checks belong bottom or right — is untouched and still the owner's.

**Proven red first.** The order pins in `ReadAndRecord.integration.test.tsx` (the
whole-bar order and the icon-family census, which now includes Shelf) and
`ViewRail.integration.test.tsx`'s kebab order ran against the pre-merge code and
failed — 3 assertions, both files — then green after the merge, full studio suite
1986.

**A second, measured win the merge paid out on its own:** the thirteen-toggle bar's
rigid content measured ~633px and needed the overflow kebab at 601px — the narrowest
width at which this bar exists (mobile replaces it at 600). The twelve-toggle,
fully-icon cluster FITS at 601, confirmed in all three engines: `statusBar.spec.ts`'s
narrow test flipped its claim from "overflows into the kebab, every control
reachable" to "everything fits, nothing clips, no kebab" — with the clip check still
measured, not assumed. The collapse mechanism stays armed for future growth; its live
geometry remains proven by `toolbar.spec.ts` over the same shared `overflowCollapse`,
and the cluster's menu contract stays pinned at `ViewRail`'s mocked seam. One latent
test race surfaced and was fixed alongside: `tooltip.spec.ts`'s Tab-brings-a-hint
read ran on the bare next tick and raced React's commit — it now waits for the bubble
with a sub-400ms ceiling, which keeps the "faster than the pointer delay" claim
honest.
