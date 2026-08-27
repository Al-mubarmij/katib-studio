# ADR 0137 — The bottom bar is the view rail: go there from anywhere

- **Status:** Accepted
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
  wider; recorded here rather than silently absorbed.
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
