# 0040 — All the materials beside the script

- **Status:** Accepted (owner-directed, 2026-08-19); §1 and its addenda revised by ADR 0244 point 3 (2026-09-26): the pane shows one material read as a page, beside the writing at full height, not an accordion of text boxes
- **Supersedes:** two clauses of ADR 0031 — the one-material budget for the companion pane,
  and (second addendum, same day, owner-directed) its "reading is not editing" rule for that
  pane. Everything else in ADR 0031 stands: the Centre has at most ONE companion pane, and
  the `<textarea>` selection seam is the one measure ADR 0020's link completion reads.
- **Evidence:** the 2026-08-18 production run, consolidated as C-001…C-011 in
  [`../reference/production-run-2026-08-18-review/CONSOLIDATED-FINDINGS.md`](../reference/production-run-2026-08-18-review/CONSOLIDATED-FINDINGS.md).
  This is F1 of the owner-adopted fix sequence
  ([`FIX-PHASES.md`](../reference/production-run-2026-08-18-review/FIX-PHASES.md)).

## What the run proved

Three sittings, no sight of the code, one verdict: the studio holds research perfectly and has
no surface to read it on. The read-beside pane rendered its 28,235-character body at **0px
computed height** (C-001) — title, source, quotation and links visible, the document itself
invisible, no scrollbar, no error, no empty state. The dock card's Notes box is a bounded edit
field (correct since N1) that a writer was forced to use as a reading surface (C-007). "Open
in full" replaces the script — the opposite of "beside" (C-002). One material at a time was a
hard budget, so two sources could never be consulted together (C-003). The pane took 40% of
the Centre unconditionally, squeezing a three-word Arabic heading onto three lines (C-004).
And the way IN took a guided tour: nothing near the manuscript points at reading research
beside it (C-005), while "Open" and "Read beside the script" sit as two look-alike controls
with opposite behaviours (C-006).

The owner's directive (2026-08-19, his top priority of the whole fix run): the material sits
side by side with the script, easily accessible, able to hold really long text — and several
materials live in ONE pane as an accordion, each collapsed to a title-only row, expanded to
its full text. Follow the industry pattern, not an invention.

## Why the body rendered at 0px — the root, named

The pane was a column flexbox in which every section competed for the pane's own height, and
`.mr-body` was the only member allowed to shrink (`flex: 1; min-block-size: 0` — every other
child kept `min-block-size: auto`). The moment the header, source line, quotation and links
outgrew the pane, the flexbox took ALL of the shortfall out of the one shrinkable child: the
reading body. The document the pane exists to show was structurally the first thing it
sacrificed. The fix is not a taller floor; it is refusing the competition: **the pane is one
scrolling document, and nothing inside it is height-capped or shrinkable.**

## The decision

1. **One pane, all the materials.** The companion pane shows the project's materials as a
   stack of independently collapsible sections — the WAI-ARIA APG Accordion pattern the left
   dock has used since N2, not a second invented shape. Each material is a header row: its
   title, bidi-isolated, with a chevron; expanded, it shows the material's reading surface —
   the complete body, the direct quotation, the passage links, and an "Open in full" route to
   its editable page. Any number may be expanded at once; collapsed rows are title-only; the
   collapsed body is genuinely `hidden`. The pattern's citations: Scrivener's Copyholder and
   merged Quick Reference panels (a pinned reference beside the editor), VS Code's stacked
   views, DEVONthink's inspectors, Apple Notes' collapsible sections.
2. **The body renders at its full length.** The read-only body auto-grows to its content
   (the shared `autoGrow` seam the dock cards already use) and the PANE scrolls as one
   document. Nothing between the pane's edge and the text is `flex`-shrinkable or
   height-capped, and a stylesheet guard enforces that no reading-surface rule reintroduces
   the competition. The body stays a `<textarea>` for ADR 0031's stated reason — its
   selection IS the offsets the link path measures.
3. **The script keeps its measure.** The pane's width is a draggable split, persisted beside
   the dock widths in the saved layout (one new read-forward rung; older layouts read as the
   default). The manuscript carries a floor so a three-word heading can never wrap to three
   lines while the pane is open; below the width where two real columns fit, the pane stacks
   under the manuscript, script first, exactly as before.
4. **One obvious way in.** A **Materials** chip joins the masthead's existing chip row — the
   same icon-plus-label grammar as Focus · Skim · Shorts · Coverage · Teleprompter, with
   `aria-pressed` — toggling the pane. It is the same word as the dock section and the tree
   node because it is the same fact (ADR 0039: one word, one thing — one meaning on many
   surfaces is the law working, not a collision). The per-material "Read beside the script"
   action now opens the pane WITH that material expanded and revealed; the View menu and
   palette rows stay in parity through the registry, as ever. "Open" keeps meaning the full
   editable page; the two controls stop dressing alike.
5. **An empty pane says so.** No materials → one sentence and the way to add one. Never a
   blank cream void (C-001's second face).
6. **The dock's Materials section scrolls its own content** (C-008), and adding a material
   reveals the new card's Title (C-011's first half). C-011's second half — the dirty mark on
   adding an empty material — is **not a defect**: pressing "Add" creates a real record, and
   the mark is honest.

## Refused, and named so it cannot be lost by omission

- **A second companion pane** — the budget stays one; the accordion is why one is enough.
- **Editing in the pane** — the pane is for reading; every field's editor stays where it was.
- **File attachments on a material** (C-010) — new scope, its own owner decision, not smuggled
  in here.
- **Any change to the link model** — C-073 (linking reads only the Notes selection) and C-074
  (the stale "Not linked" line) are real and belong to F4; this ADR does not touch them.

## Addendum (same day): the dock's Materials panel, judged against the standards

The owner directed (2026-08-19): do not assume the current architecture was chosen — judge the
left dock's Materials panel against the standards of the field, including whether it should
exist at all. Judged:

**No surveyed tool edits research in a sidebar form.** Scrivener lists research in the Binder
and edits it in the editor; VS Code lists in the Explorer and edits in the editor; Ulysses
lists sheets and edits in the sheet; Final Cut's browser LISTS clips and marks the used ones.
The dock section's full edit-form cards — Title, Source, a Notes box, Direct quotation and
Rights stacked into a ~232px column — are the anomaly, and the run paid for it three separate
ways: the unusable fixed boxes (C-007), a new material's form opening off-screen (C-011), and
the "cramped strip" that needed a second Open (C-009).

**Decided:** the Materials SECTION stays — N2's stacked-dock shape is itself the standard —
but its content becomes a **compact list**: the count and usage filter (All · Used · Unused,
unchanged), the Add action, and one row per material — its title (bidi-isolated), its
used/unused mark, its read-beside affordance — and clicking it opens the material's full page
in the Centre. (An earlier draft of this addendum said the row "remains the drag-to-link
source"; checked against the code and its history, no materials drag source has ever existed —
cross-panel drag-to-link is the roadmap's own unbuilt, separately-sequenced item, and this
phase does not invent it.) The full edit forms leave the
dock: a material is EDITED only in `MaterialView`, READ beside the script only in the pane,
LISTED in the dock. ADR 0020's "Materials completes the link from a valid Notes selection"
moves with the Notes surface itself: a link is completed wherever the source body actually
is — the pane or the full view — never in a sidebar card that no longer holds a body.

**Named as not done here:** the project tree's per-material child rows and the dock list are
now two lists of one thing; consolidating them is F6's navigation pass, recorded there, not
smuggled into this phase.

## Second addendum (same day): the owner tried it, and two more clauses fall

The owner, at the keyboard on the built pane (2026-08-19): the side-by-side material cannot
be edited or added to, and the left dock's Materials section — even as a list — is not
justifiable against the standards. Both judged, both agreed, both decided:

1. **The pane is EDITABLE, and can add.** The read-only pane was ADR 0031's caution, not an
   industry pattern: Scrivener's split editor and Copyholder, Word's View Side by Side and
   Obsidian's panes all present the reference surface as a real editor. The stated reason for
   read-only — whose caret owns ⌘Z — was already answered by ADR 0024: every Materials field
   rides the provider's edit ledger like every other field the writer types into, wherever it
   is mounted. So each expanded material in the pane is the SAME editable surface as the full
   page — Title · Source · body · Direct quotation · Rights — and the pane carries **Add
   material** (header action and empty state), which creates the material, expands it, and
   focuses its Title. The manuscript remains the only ProseMirror canvas; the pane's fields
   are ordinary provider-backed fields, exactly as they were in the dock for two weeks.
2. **The dock's Materials section is REMOVED — the tree's Materials branch is the one list.**
   The first addendum kept a dock list and named the tree/dock duplication as F6 work; the
   owner's session showed the duplication itself is the confusion (the run's "cramped strip",
   the walkthrough's dock-vs-tree flip). No surveyed tool keeps a second sidebar research
   list beside its tree — Scrivener has the Binder, VS Code the Explorer, one list each. So:
   the tree's **Materials branch header carries the Add action** (VS Code's section-action
   convention), each material child row carries its **used/unused mark** and its actions
   (Open · Read beside · Remove) on the row and in its context menu, and the **usage filter
   (All · Used · Unused) moves to the pane header** — the survey surface, which is where
   Final Cut keeps its own used/unused filter. The Cuts section stays a dock section: it is
   a tray of removed things, not tree content, and duplicates nothing.

## Consequences

`ReadBesidePane` becomes the accordion pane (session state: pane open + expanded ids);
`besideMaterialId` becomes that pair; the layout record gains the pane width; the dock's
Materials section becomes a list and `MaterialView` becomes the one editing surface. No data
model, no persistence shape, no export and no container changes — the pane remains the
Centre's one companion under ADR 0031/0013. `Section.body`, links, comments and every count
are untouched.

## Addendum — 2026-08-21: the materials chrome moves to the studio's own conventions

The owner's test pass reported the Materials surfaces element by element; the audit
(`research/research-materials-and-reference-readers.md`) checked each report against
Scrivener's Research folder/Copyholder, Notion, Obsidian, Ulysses, Zotero and the studio's
own shipped conventions. What shipped, each item transcribed:

- **The two labeled "Add material" buttons became the icon `+`** (the tree's own add
  affordance one file away; Material Design's icon-button guidance) — the exact string
  stays as the accessible name and tooltip; the empty state keeps its sentence.
- **The pane's text "Close" button became the docks' own collapse icon** — literally the
  `ed-dock-collapse` class NavigatorDock and PropertiesPanel already wear, chevron toward
  the trailing edge the pane sits on. Accessible name unchanged.
- **The pane shows a material's name once.** The accordion header is now the one place the
  name is read AND renamed (double-click, `useInlineRename` — the project bar's own
  pattern); the field stack's Title row is omitted in the pane (`showTitle=false`) and kept
  on the full page, where it is the page title. No surveyed tool prints an item's name
  twice in a row.
- **The Used/Unused stamp says it is computed** — a tooltip carrying the Help glossary's
  own sentence verbatim (Zotero's citation-derived status and Final Cut's clip filter are
  the precedents: derived, never hand-set; the mechanism was already right, only its
  legibility was missing).
- **The full page lost its "Read beside the script" toggle** — a second look-alike control
  for a fact three surfaces already carry (the status bar's Materials chip, View ▸ Read
  beside, the tree row's menu). Docs and Notion ship exactly one control for such a
  toggle. A test pins the absence and names the three remaining routes.
- **The pane's "Materials" heading stays** — the audit CONFIRMED the category label as the
  convention (VS Code's required view-container title; Docs' "Comments" pane), so the
  owner's report on this one element is answered with the evidence, not a change.

`MaterialReader.tsx` moved from the precedent guard's exceptions into its census, citing
the audit. **Left untouched on purpose, waiting on the owner (OPEN-QUESTIONS A4):** the
Direct-quotation field (removing it breaks ADR 0052's quote-card pull — its sole data
source) and the Rights field (a real Zotero field name with zero live consumers here).
The 70ch reading measure and text size belong to the reading-comfort unit (its own ADR).
