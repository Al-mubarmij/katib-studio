# F6 acceptance walkthrough — 2026-08-20

_The cross-step pass for ADR 0050, run in a fresh tab against the dev server at the
native 1280×720 viewport, after each of the phase's six build steps had passed its own
isolated walkthrough. Method per HANDOFF working constraint 7: JS IIFEs for measurement,
`scrollTop` set by script, canonical DOM key names, positive control beside every
negative. **Zero console errors for the entire session.**_

## Result: every checklist item passed

- **A. Back × menus × Hand off (steps 2+4+7):** back reads "← Library" on the
  manuscript, "← Script" on a project view, "← Deliverables" on a deliverable's own
  page; the View menu's first row says the same sentence; the Hand off button is the
  bar's last child, opens the surface with `aria-current="page"`, and **survives
  `View ▸ Hide panels`** — the defect state C-045 was about. The File menu shows step
  7's exact groups (Save alone; Delete fenced both sides) and the full APG keyboard walk
  works, greyed rows in the arrow order with their reasons.
- **B. Sticky bar × scrollport (steps 5+6):** "Make the folder" visible at
  `scrollTop 0` on a 4.25-screen page; at max scroll the bar rests in flow with 24px
  clear of the last content; `.pb-view` is correctly the scrollport rule's one written
  exception; `scroll-padding-block-end` protects keyboard focus.
- **C. The fold (step 6):** on the Inspector, the tree and the Brief, real content
  straddles the fold at the top of scroll and the true end shows the 48px+ blank nothing
  mid-list can imitate. Transcripts scrolls a 22,771-character transcript with the
  footer reachable — it could not scroll at all before this phase.
- **D. Runtime-target pointers (step 8):** from the Brief with the dock HIDDEN and from
  Packaging with the dock on History, the pointer opened the dock, selected Inspector,
  scrolled the panel 1,017px and focused the "Runtime target" input — with the writer
  left exactly where they were (Packaging's own scroll position unchanged).
- **E. Marking stays put (step 2):** the mark landed with the manuscript still the one
  exposed landmark; the notice named the destination, survived **≥61 seconds** (with a
  timer positive control proving the page clock is honest), and cleared itself when
  "Open it" was taken.
- **F. Landmarks (step 1):** exactly one exposed main landmark on every surface, named
  for what is showing.
- **G. Empty branches (steps 1+3):** "Shorts to cut" and Comments expand to their
  greyed sentences (byte-identical to `ClipsTab`'s); no tree row is a silent no-op.
- **H. Sweep:** zero horizontal overflow on every surface; Arabic document title renders
  RTL-inside-LTR in the back control with the arrow staying leading.

## Six findings, and what happened to each

1. **Fixed before the commit:** step 7's rename missed ONE string — pack data
   (`publishRecipes.ts`) still told writers "File ▸ Save a Project Copy" on the Hand off
   page and in the handed-off index file. Fixed, and the rule got a guard:
   `fileMenuNamesAndGroups.test.ts` now sweeps pack prose for retired menu paths
   (proved by breaking).
2. **Known limit (OPEN-QUESTIONS B7h):** a deliverable's own page takes its parent's
   landmark name ("Deliverables") while its heading says "On-screen text".
3. **Known limit (B7h):** with Hand off up, the tree still shows the previous row as
   selected — Hand off has no tree row to take the selection.
4. **B7d re-measured and updated:** the File menu is now 791px (+18px from step 7's two
   separators) and the View menu 785px — F6's own `view.back` row is what pushed "Save
   current layout" below a 720p fold. Recorded honestly; the fix stays B7d's own pass.
5. **Out of F6's scope (new row B7i):** Library "Open" on a zero-document project is a
   silent no-op (positive control: same click on a one-document project opens it).
6. **Records nit, corrected in ADR 0050 §3:** Cuts is not a branch row (it opens the
   Navigator's Cuts panel); the four empty-note branches are Documents, Sections,
   Comments, Shorts-to-cut.

## Harness findings (all recorded in HANDOFF constraint 7)

- **The pane resized itself mid-session** (1280×720 → 1144×843, no resize call), after
  which clicks drifted ×1.1187 — two clicks aimed at "Rename…" landed on "Duplicate"
  and minted real documents. New rule: re-derive the scale with a live click probe
  whenever a screenshot's dimensions change.
- **The self-resize exposed a REAL pre-existing defect:** those accidental Duplicates
  produced a project with three `Video script` documents — `File ▸ Duplicate` was never
  put behind ADR 0029's one-Script limit (`Add document` and `Move to` are). Confirmed
  by the owner from the live tree; recorded as OPEN-QUESTIONS **A2f** for the next
  session.
- `requestAnimationFrame` fires ZERO frames here; ten rAF-scheduled focus sites are
  structurally unverifiable — activate menu rows by keyboard before believing a focus
  move broken (both "broken" rows proved fine that way).
- `setTimeout` runs at real time (10s → 10,444ms), so timer observations are valid.

## Browser-store side effects (nothing on disk, owner's to clean)

In the "YouTube video" project: one sentence typed into the Hook and marked as
On-screen text; two accidental duplicate documents, one renamed to `نص الفيديو الطويل`
for the Arabic check; a transcript set and cleared. The scratch projects from earlier
walkthroughs ("F5 walkthrough", "Rome's roads", "Untitled project") also remain.
