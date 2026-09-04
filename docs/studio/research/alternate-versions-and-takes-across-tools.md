# Alternate versions of a text unit — Scrivener Snapshots, Ulysses versions, Final Draft Alternate Dialogue, and this studio's own Takes

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** DISCOVERY + GROUNDING on Takes' four named defects (grows-forever list, full-text labels, section-only grain, focus loss on switch — the owner's own "why not more, why not whole?"). Scrivener Snapshots (per-document, timestamp+optional-title rows, a Compare/Roll-back pair) and Final Draft's Alternate Dialogue (per-dialogue-paragraph, an "x of y" indicator + arrows, click-to-expand-menu — the exact tucked form the owner asked for) are transcribed in full. The section grain is independently corroborated (Scrivener/Ulysses' own document grain matches); "why not whole" is already answered by the separate, already-shipped VersionsTab/History, not a Takes gap. Names the tucked-summary-plus-expand pattern as the reusable, Inspector-wide answer to the grows-forever shape. Checked 2026-08-27. **Second pass, 2026-08-27 (second live-review batch, row 47):** the owner rejects ADR 0140's shipped "1 of 4" opener as still invented, naming the DROPPED Final Draft arrows as the exact gap. Transcribes Final Draft's real anatomy from two first-party sources (arrows LEFT of the paragraph, the "x of y" counter between them opening a menu, +/− RIGHT of the paragraph); checks two more real in-place-alternate switchers (Figma's per-property variant dropdown; iOS Photos' burst-selection filmstrip); finds the studio ALREADY ships the closer control to reuse (`FindReplaceBar.tsx`'s Previous/Next-match stepper, Tooltip-named icon buttons around an "N of M" readout) — though its vertical chevrons are the wrong geometry for an inline swap, so the horizontal `ChevronLeftIcon`/`ChevronRightIcon` pair is named instead; and specs the DATA model change arrows require (a stable ordered slot array plus a `currentId` pointer, so stepping moves the pointer without minting a new take id — replacing the current re-file-on-swap mechanism `chooseTakeForSection` uses), including the migration existing take data needs.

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

## Part 3 — SECOND PASS, 2026-08-27 (second live-review batch, register row 47): the owner rejects the shipped form, going deeper on the exact anatomy

The owner's own words: ADR 0140's "1 of 4" opener plus worded menu rows ("Remove: …")
is "just fucking made up, no conventional ui does it like that" — specifically naming
the DROPPED Previous/Next arrows as the exact point where the shipped form left the
convention. This pass goes deeper on Final Draft's real anatomy (confirmed from its own
first-party pages, not re-derived) and checks other real in-place-alternate switchers,
then answers the semantics question ADR 0140 used to justify dropping the arrows.

### 3a. Final Draft's Alternate Dialogue, transcribed exactly (two independent first-party sources)

Fetched directly 2026-08-27: Final Draft's own Knowledge Base article ("How do I add
alternate dialogue?", `kb.finaldraft.com`) and its own blog ("Tech Tips: Alternate
Dialogue", `finaldraft.com/blog`). Both agree on the anatomy, confirming and sharpening
Part 2a above (which had not yet separated "beside the paragraph" into its two sides):

- **Previous/Next arrows sit at the LEFT of the dialogue paragraph.** Left arrow = the
  previous alternate; right arrow = the next.
- **The "x of y" counter sits BETWEEN the two arrows** — the ordinal of the
  currently-displayed alternate and the total stored for this character at this
  location. **Clicking the counter itself opens a menu listing every alternate**;
  clicking one in the menu displays it in place.
- **A plus icon sits at the RIGHT of the paragraph** — click to add a new alternate.
- **A minus icon, also at the right**, deletes the CURRENTLY DISPLAYED alternate (not a
  separate list row — the one embedded in the page right now).
- Printing/exporting only ever outputs the currently-displayed alt; the others cost
  nothing in page count.

So the real anatomy is `[← ] [x of y → menu] [→]  … (paragraph text) …  [+] [−]` — arrows
and counter grouped on one side, add/remove grouped on the other, not interleaved.

### 3b. Other real switchers of an in-place alternate, checked for this pass

- **Figma's component-variant switcher** (Figma Help Center, `help.figma.com`, "Explore
  component properties," fetched 2026-08-27): when an instance of a component with
  variants is selected, the right-side properties panel shows one DROPDOWN per property
  (e.g. state, size) — picking a value swaps the instance to the matching variant in
  place. This is a real, shipped, first-party "switch the current alternate of one
  object" control, structurally different from Final Draft's stepper: a direct-select
  dropdown per axis, not a stepper over an ordered list. It corroborates that "a menu
  that lists every alternate and lets you pick one directly" (which ADR 0140 already
  kept) is itself a real, standard shape — independent of Final Draft.
- **iOS Photos' Burst-selection filmstrip** (multiple general how-to sources, checked
  2026-08-27 for the mechanism, not a single first-party spec page): a horizontal
  filmstrip of the burst's frames, swipe left/right through them, tap to mark a keeper
  (a checkmark badge appears). This is a real "step through several in-place alternates
  of one shot" control too, but it is a SELECTION mechanism (mark 1-or-more keepers) more
  than a SWAP mechanism (exactly one is live) — closer to the studio's own Removed/kept
  distinction than to "which one is embedded now," so it is evidence for the
  swipe/step interaction shape, not for the menu or the labelling.
- **No source checked, across either pass, renders alternate-switching as a plain HTML
  `<select>`.** This corroborates ADR 0140's own finding again: a custom compact
  stepper-plus-menu (Final Draft) or a set of per-property dropdowns (Figma) are the two
  real shapes; a native select is not.

### 3c. The shipped control already in this studio that is the closer transcription

`apps/studio/src/pages/editor/FindReplaceBar.tsx:79-80,140-173` already ships almost
exactly Final Draft's anatomy, for a different job (stepping through search matches):
a "`{current} of {total}`" readout (`ed-find-count`), plus a Previous-match icon button
and a Next-match icon button, each wrapped in the studio's own `Tooltip` (ADR 0142),
each carrying `aria-label` and `disabled={!hasMatches}`. The icons used there are
`ChevronUpIcon`/`ChevronDownIcon` (a vertical pair, appropriate to stepping through
positions DOWN a scrolling document). The Takes switcher's own stepper is not
positional in that sense — it swaps an ALTERNATE in place, inline, the same shape Final
Draft's own horizontal, left-right arrows draw — so `ChevronLeftIcon`/`ChevronRightIcon`
(already shipped and used for horizontal disclosure in `NavigatorDock.tsx`/
`PropertiesPanel.tsx`) are the closer transcription for THIS control, not the find
bar's vertical pair. **RTL note:** per this corpus's own `rtl-and-localization.md`
entry, a directional chevron pair used for "previous/next" is exactly the icon class
Material Design and Apple's HIG both say MUST mirror under RTL (the same rule already
named, unbuilt, for `ProjectBar.tsx`/`TrashPage.tsx`'s own back arrow) — a guard
obligation for whoever builds this, not a reason to avoid the icon.

### 3d. Facing the semantics problem: what the take DATA must become for arrows to be honest

ADR 0140 dropped Final Draft's arrows because "choosing a take re-files the outgoing
body as a brand-new take with a new id and a new timestamp… there is no stable ordinal
to step through." Read against `packages/core/src/takes.ts` directly (not re-derived):
that is exactly right about the CURRENT model, and the fix has to change the model, not
just the control — per the owner's row-47 ruling, "if the ordinal semantics fight [the
convention], the semantics get rethought, not the convention," and per direction 17
("adapt and extend… never passively copy" — this is the "product mechanisms may go
beyond found precedent" half, not the UI-form half, which stays conventional).

**Why today's model cannot support arrows.** `chooseTakeForSection` (`takes.ts:210-242`)
always (a) takes the target alternate's text and writes it into the section, and (b)
files the OUTGOING body as a brand-new `Take` with a fresh id and `createdAt: now`,
unshifted to the front of the array. So "alternate #2" is never the SAME stored object
from one swap to the next — every swap mints a new entry for whatever was just left
behind. There is no position 2 that stays position 2. Final Draft's arrows assume the
opposite: a STABLE, ordered array of N alternates plus a pointer to which one is
currently shown, where stepping moves the pointer and touches nothing else, and only
"+"/"−" change the array's membership.

**The shape that would work, named plainly (a design sketch for the build agent, not a
finished spec):**

1. Represent a section's alternates as one ordered array of version SLOTS (stable ids,
   creation order) plus a `currentId` pointing at which slot is presently embedded in the
   document body — replacing the current "body is implicitly live, takes are a
   recency-ordered side array" split.
2. **Stepping (Previous/Next) moves `currentId` to the adjacent slot and does NOT mint a
   new id.** If the writer had edited the live body since it was last chosen (so it no
   longer matches its own slot's stored text), the edit is written BACK into that same
   slot, in place, before the pointer moves — preserving the "nothing is ever lost"
   guarantee `chooseTakeForSection` currently gives by re-filing, without needing to
   re-file: the id and position never change, only the slot's own text does.
3. **"Add take" stays exactly what it is today** (file the current text as a new,
   separate slot; the writer keeps typing in the CURRENT slot) — this already matches
   Scrivener's "take a snapshot, keep working" convention (Part 2b(b) above), and does
   not need to change; it simply becomes "insert a new stable slot" instead of "unshift a
   new Take object."
4. **Removing the CURRENTLY-POINTED-AT slot** becomes possible for the first time under
   this model (today's UI can only ever remove a listed alternate, never the live body,
   because the live body isn't a `Take` at all) — Final Draft's own "−" removes the
   shown one. This is a natural CONSEQUENCE of the fix, not a requirement of it; flagged
   as an opening, not committed to.
5. **Migration.** Existing `DocTakes` data has no stable slot order today (`kept`/`cut`
   Takes are ordered by recency via `[take, ...rest]`). A one-time, lazy migration (the
   same "never silent" posture `reanchorTakes` already uses) would need to: mint a slot
   for the current live body (fresh id, `now`), then append the existing `kept` takes in
   their stored order as the remaining slots, set `currentId` to the live slot. `cut`
   takes and the anchor/re-pinning machinery (`TakeAnchor`, `reanchorTakes`) are
   UNTOUCHED by this — they operate one level up, on which SECTION an anchor points at,
   not on the internal order of one anchor's own slots.

This is a genuine model change (ADR 0140's own "what this does not do" said the take
model was explicitly out of scope) — naming it plainly rather than pretending the
existing model can grow arrows without one.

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
