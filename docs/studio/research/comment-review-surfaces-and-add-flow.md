# Comments: the add flow, and a real "all comments" review surface

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** GROUNDING on the Inspector's Comments card (cannot start a comment; no whole-document view). Google Docs' own add flow (selection-first, toolbar or Ctrl+Alt+M) already MATCHES what the studio ships — the real gap is legibility of the Inspector's own already-selection-gated compose form, not a missing entry point. Docs' "Open all comments" sidebar and Word's Review-pane List view are the real precedent for a whole-document list (both RIGHT-docked, contextual-or-list toggle) — flagged, not decided, against OPEN-QUESTIONS §A11 (Shelf/Findings naming, its own "checks dock right not bottom" fork) and §A13 (the Inspector dock itself under live owner review). Checked 2026-08-27.

**Date checked: 2026-08-27 (G19, build-wave grounding).**

**The question, from the owner:** the Inspector's Comments card cannot ADD a comment;
long documents need a proper review view for comments, not just a per-section card.

## What is shipped today, confirmed by direct read (2026-08-27)

**Starting a comment is canvas-only.** `edit.addComment` (`apps/studio/src/app/
commands.ts:1120-`) and `FormattingToolbar.tsx`'s own toolbar button (already documented
in `toolbars-and-formatting-controls.md`, first/fifth passes — "Add comment," shares the
`ADD_COMMENT_SHORTCUT`) both require a live text SELECTION in the canvas first; the
`SelectionCommentBar` (already the fifth pass's own subject, `toolbars-and-formatting-
controls.md`) is the other route, also selection-first. **The Inspector's own
`CommentsGroup` (`InspectorTab.tsx:420-`) DOES render a compose form — but only while a
selection is already live** (its own doc comment, `:435-454`: "the composer only
renders while a selection is live"). There is no button INSIDE the Comments card that
starts a new comment from scratch — the card is a place to WRITE the comment once a
selection exists elsewhere, and to read/resolve/reopen/remove EXISTING ones
(`InspectorTab.tsx:390-418`, the per-comment `<article>`). This matches the owner's
complaint precisely: the card cannot itself INITIATE the act.

**There is no "all comments" surface at any scope wider than one section.**
`CommentsGroup` filters to `comment.anchor.sectionId === section?.id` (`:479-482`) —
one section's comments only. No file found renders every comment in the document in one
list.

## Real precedent — Google Docs' comment model

- **Adding a comment** (Google Docs Editors Help, `use-comments-action-items-emoji-
  reactions`, and How-To Geek's own walkthrough, both fetched 2026-08-27): select text,
  then EITHER the toolbar's comment icon (a `+`-in-speech-bubble glyph) OR
  Ctrl+Alt+M — both selection-first, matching this studio's own already-correct canvas
  route exactly. **Docs has no way to start a comment from inside the review sidebar
  either** — a real, confirmed structural match to what Katib already does, not a gap
  unique to this studio. The owner's complaint is therefore NOT "comments should be
  startable from the sidebar" (no precedent supports that) — it is specifically that the
  Inspector's OWN compose form, once a selection exists, might not be discoverable as
  the place to finish the act. Worth naming plainly: **the add-flow itself already
  matches the real convention; what may be missing is legibility, not a new entry
  point.**
- **The "Open all comments" / Comments sidebar** (Google Docs Editors Help, fetched
  2026-08-27): a dedicated icon at the top-right of the document chrome (a speech-bubble-
  with-lines glyph) toggles a persistent SIDEBAR listing every comment in the document —
  all sections, reverse-chronological by default — each entry showing the anchored quote,
  the comment thread, and Resolve/Reply controls inline. A filter control (a caret beside
  "Comments," or "All types") narrows to **For you / Open / Resolved**. This is the exact
  shape the owner is asking for: ONE list, whole-document scope, not per-section.
- **Word's Review pane** (Microsoft Support + Better Solutions, fetched 2026-08-27):
  Review ▸ "Show Comments" toggles between a CONTEXTUAL view (comments float beside
  their anchor point in the margin, the studio's own current per-section-card shape's
  closest analogue) and a single scrollable LIST — Word's own name for exactly this
  fork, corroborating that "per-location" and "one flat list" are the two real,
  established forms, not competitors to invent between.

## Mapping onto the shipped seams — both halves

**(a) The add flow — a legibility fix, not a new entry point.** Per Docs' own confirmed
match, no change to WHERE a comment starts (selection-first stays correct). The
evidenced fix is making the Inspector's Comments card visibly OFFER the compose step
the moment a selection exists — e.g., the card scrolling into view / lighting up when
`onSelectionChange` fires with a live selection (some of this mechanism already exists:
`reveal`/`onRevealed` props, `:424-425`, already move focus to a specific EXISTING
comment's card — the same mechanism, pointed at the compose form instead, closes the
gap without a new component).

**(b) A real all-comments view — the Shelf/Findings surface or a dock, per the survey.**
Google Docs' own sidebar and Word's own List view are BOTH persistent side panels, not a
bottom-docked strip — worth stating plainly since this studio's own Shelf/Findings
container is BOTTOM-docked (ADR 0013), a structurally different position from either
precedent. **Flagging the adjacency rather than deciding it**, per the brief: this
question sits on the same ground as **OPEN-QUESTIONS §A11** (the Shelf → Panel rename,
and its own second fork — "prose tools dock their checks RIGHT, not bottom," already
recorded there) and **§A13** (the Inspector tab itself under live owner review, "I'm
questioning it," 2026-08-24) — an all-comments view could be (i) a new group/mode
inside the existing Inspector dock (RIGHT-docked, matching Docs/Word's own precedent
exactly), (ii) a Shelf/Findings-family bottom panel (matching this studio's OWN existing
convention for cross-document lists, but with no real-world precedent found for comments
specifically living bottom-docked), or (iii) deferred until §A13 resolves what the
Inspector dock is FOR at all. **This section does not pick** — it names the real
precedent (right-docked, list-or-contextual toggle) and the two open records questions
it touches, for whoever resolves §A11/§A13 to weigh alongside this evidence.

## Data/code notes (no data model change needed)

The underlying `Comment`/`comments` array already carries everything an all-document
list needs (`activeDocument.comments`, already read per-section by `CommentsGroup`); a
whole-document list is a NEW RENDERING of existing data (remove the
`sectionId === section?.id` filter, add a per-comment "jump to section" affordance —
this studio's own tree/locator-row convention, already established elsewhere in the
Navigator per `projectTreeModel.ts`'s own `locator` action kind), not a new store or
field.

## Guard obligations

- Whichever surface hosts the all-comments view needs a `precedents.test.ts` citation
  to this entry (Docs' sidebar, Word's List view).
- If the view lands as a NEW Inspector mode/tab, ADR 0013's container-4 tab budget
  ("Anything after this replaces something here or needs its own ADR," quoted in
  OPEN-QUESTIONS §A13) is the binding constraint — a fourth tab needs its own ADR, per
  the record's own stated rule.
- No `vocabulary.test.ts` change is anticipated (no new writer-facing noun proposed
  here) unless the resolved surface introduces one (e.g., a "Review" label) — check at
  build time.

Checked 2026-08-27.
