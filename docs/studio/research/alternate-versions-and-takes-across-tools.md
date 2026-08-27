# Alternate versions of a text unit — Scrivener Snapshots, Ulysses versions, Final Draft Alternate Dialogue, and this studio's own Takes

**Date checked: 2026-08-27 (G18, build-wave grounding).**

**The question, from the owner:** Takes rows accumulate forever (should tuck into a
dropdown), the preview labels copy the whole section's text (need real labels), Takes
exist only per-SECTION ("why not more, why not whole?"), switching a take throws the
section out of focus, and the grows-forever list shape afflicts every Inspector card,
not only this one.

## Part 1 — the record: what Takes ARE

`packages/core/src/takes.ts:1-27` (its own doc comment, quoted in full because it
already names its precedent): "stacked alternate versions of a section, and the
choose-the-live-one model around them... the pro analog is a Logic Pro take folder /
Final Cut Audition: one section holds several recorded attempts, exactly ONE of them is
live in the piece, and the others stay stacked underneath." The LIVE take is simply the
section's own `body` (never duplicated); every other version is a stored `Take`
(`id`, `preview` — the first line, capped, `createdAt`, `state: 'kept' | 'cut'`). Grain
is per-SECTION only, confirmed by `TakesGroup`'s own props (`InspectorTab.tsx:699`,
`{ section: Section | null }`) and by `anchorForSection`/`takesForSection` reading a
single section id.

## Part 2a — DISCOVERY: how real tools handle alternate versions, and at what grain

- **Scrivener Snapshots** (Literature & Latte's own blog posts, fetched 2026-08-27,
  "Use Snapshots in Scrivener to Save Versions" and "How to Manage, Compare, and Restore
  Snapshots"). Grain: per-DOCUMENT (a Binder item — Scrivener's rough equivalent of this
  studio's section, both being the smallest independently-titled writing unit). UI: a
  dedicated Inspector TAB (its own icon, a camera), listing every snapshot for the
  CURRENT document as rows with a date/time stamp plus an optional writer-given title —
  never the full text as the row's own label. Actions: a "+" adds a snapshot of the
  current text (Cmd/Ctrl+5 also); selecting one and pressing **Compare** shows a
  red-strikethrough/blue-underline diff against the live text (the same `<ins>`/`<del>`
  convention this corpus's `trash-and-version-history-patterns.md` entry already
  confirms for `VersionComparisonLens`); **Roll Back** replaces the live text, and
  Scrivener's own UI OFFERS to snapshot the current state first (so rolling back never
  destroys the version being left) — a real, load-bearing "save what you're about to
  discard" convention. Snapshots for a document accumulate as a plain LIST inside its
  own inspector tab, with no found evidence of a tuck/collapse mechanism specifically —
  Scrivener's own answer to "many snapshots" is a full-window **Snapshots Manager**
  (a separate, larger surface reached from the same tab) rather than compressing the
  inline list.
- **Ulysses versions/Snapshots** — Ulysses 21 (MacStories review, macstories.net,
  fetched 2026-08-27) ships a "Revision Mode" (a grammar/style pass, a DIFFERENT feature
  from version history) plus a separate Snapshots mechanism (confirmed via a third-party
  how-to, `andrewhansonauthor.medium.com`) at the per-SHEET grain — same shape as
  Scrivener's, one level of confidence lower since this pass could not fetch Ulysses'
  own first-party help page for the exact UI (an honest gap, not resolved by guessing).
- **Final Draft's Alternate Dialogue** (Final Draft's own Tech Tips article and
  Knowledge Base, `blog.finaldraft.com`/`kb.finaldraft.com`, fetched 2026-08-27) — the
  GENRE'S OWN closest precedent, and structurally the most different of the three,
  worth transcribing in full because it is the exact "tucked, not a growing list"
  answer the owner is asking for:
  - Grain: per DIALOGUE PARAGRAPH — finer than Scrivener/Ulysses' per-document grain,
    coarser than per-word. The closest Katib analogy is NOT the whole section; it is a
    single beat/line within one.
  - **The tucked form, exactly**: at the right of the dialogue paragraph, an "x of y"
    indicator between Previous/Next arrows shows the current alt's ordinal and the total
    count ("3/3"). **Clicking the "x of y" indicator itself opens a MENU listing every
    alt** — the alternates do not sit as visible stacked rows; they live behind one
    compact control that expands only on demand.
  - Add: a "+" icon beside the paragraph. Remove: a "-" icon removes the CURRENTLY
    shown alt. No stated limit on count.
  - Switching an alt does not leave the writer's place — the mechanism is IN-LINE (the
    alt swaps in place inside the paragraph itself, at the exact position it already
    occupied in the page), never a jump to a separate panel.

## Part 2b — GROUNDING: the tucked form, default labels, focus preservation, and the Inspector-wide pattern

**(a) The tucked form.** Final Draft's own "x of y" + arrows + click-to-expand-menu is
the evidenced, real, exact match for "should tuck into a dropdown" — not a generic
`<select>` (no source checked renders alt-switching as a plain HTML select; Final Draft's
own control is a compact custom indicator + menu, closer to a spinner/stepper with an
attached list). For Katib's Takes card, the shipped `ed-takes-list` (an always-expanded
`<ul>`, `InspectorTab.tsx:722-` per the earlier grep) becomes a compact "N of M" control
(current take's ordinal / total, mirroring Final Draft's own indicator) with the full
list behind a click — reusing the same popover mechanism (`ContextMenu`) this build
wave's G2/G10 sections already established as the studio's one popover implementation
(ADR 0046), not a new component.

**(b) Default labeling.** Neither Scrivener nor Final Draft labels an alt with its full
text by default. Scrivener: a timestamp, with an OPTIONAL writer-given title. Final
Draft: an ordinal ("3 of 3"), no text preview visible until selected. **Katib's current
`take.preview` (`takes.ts:71-80`, "the take's first line, capped") is closer to
Scrivener's own optional-title convention than to a raw full-text dump** — re-reading
the code, `takePreview()` already caps the text; the owner's "labels copy the whole
section text" complaint is most plausible against the LIVE-in-section preview
(`ed-takes-preview`, unbounded prose in a `dir="auto"` span) rather than a literal
uncapped copy — but the evidenced fix either way is the SAME: show `relativeTime(
take.createdAt)` (already computed, `InspectorTab.tsx:740`) as the PRIMARY label in the
tucked control's own summary line, with the capped preview demoted to secondary/
expanded-only text — matching Scrivener's timestamp-first convention.

**(c) Focus preservation.** No source found describes switching a Scrivener snapshot or
a Final Draft alt as moving the writer's cursor or scroll position OUT of the document —
in both tools the swap happens exactly where the writer already is (Scrivener replaces
the editor's own text in place; Final Draft's swap is literally inline in the page). This
is a real, if indirectly-evidenced, convention: **alt-switching should never navigate the
canvas focus away from the section being switched** — Katib's own reported defect
("switching takes throws the section out of focus") is a genuine departure from what
both precedents do, not a missing feature; the fix is behavioral (keep the canvas
selection/scroll position untouched across `chooseTake`), not a new UI element.

**(d) The Inspector-wide unbounded-list pattern.** The owner's demand — the
grows-forever shape "afflicts every Inspector card" — is a real, generalizable finding
once Takes' own fix is named: **the tucked-summary-plus-expand-on-demand shape (a compact
current-state control, full history behind one click) is the pattern-level answer**, not
a per-card scrollbar or a hard cap on count. Applied consistently, the SAME shape closes
this for any other Inspector card that accumulates rows without bound (Comments,
Promises, Sources — each already listed as full `<ul>`s in `InspectorTab.tsx`) —
flagged here as the reusable pattern a broader Inspector pass should adopt, not
re-litigated per card in this section.

## Verdict

**"Why not more, why not whole?"** — the grain question has a real, evidenced answer:
Scrivener/Ulysses take alts at the DOCUMENT grain (this studio's rough section-equivalent
already matches), Final Draft takes them at the sub-section (dialogue-paragraph) grain.
No precedent checked offers WHOLE-DOCUMENT-level alternates as a separate mechanism from
document-level version history — Google Docs' own Version History (already in this
corpus, `trash-and-version-history-patterns.md`) already IS the whole-document answer,
running in PARALLEL to Scrivener's own document-grain Snapshots (the two are not
substitutes for each other even within one tool). Katib already has both: `Takes` at
section grain, `VersionsTab`/History at document grain — the owner's "why not whole"
is, on this evidence, **already answered by a DIFFERENT shipped feature (History)**,
not a gap in Takes; the two should stay conceptually separate rather than merging, per
every precedent checked. A FINER-than-section grain (Final Draft's own dialogue-line
level) has no current Katib equivalent and is not evidenced as needed — flagged as a
possible future refinement, not adopted here.

Checked 2026-08-27.
