# ADR 0170 — A Material holds every source it rests on, below its text

- **Status:** Accepted
- **Date:** 2026-09-03
- **Authority:** owner report, 2026-09-03, in their own words: *"in Materials it treats
  the materials as individual pieces with no option for making it have more; you need to
  add each one individually, so it can only have one source per material. This rights and
  sourcing section is not necessary and I prefer the source below the material text box.
  The margin around the material is so big it gives less room for long texts; this needs
  a good familiar design that gives bigger room without breaking conventions, and the
  sources box should hold as many sources as possible."*
- **Supersedes:** ADR 0080's Sourcing and Rights fact groups on `MaterialItem` (the six
  fields it added on 2026-08-23). ADR 0080 stands for everything else it decided.
- **Number:** the gap between 0160 and this one is claimed but not yet merged. Seven
  sibling units were started in parallel on 2026-09-03 from the owner's own list, and
  every branch claims its number before any of them merges, so the sequence is being
  filled out of order and lands here as those branches merge. This unit read every remote
  branch's `decisions/` tree immediately before committing and took a number no branch
  had claimed. A gap is harmless; a collision is not (0155, 0161 and 0163 were each taken
  twice within a day).

## What was there

`MaterialItem` carried exactly one `source: string` — *"Where it came from — a citation
or a URL"* — rendered as one text `<input>` with the placeholder "Link or citation",
positioned **above** the body textarea in the field stack both mounts share
(`MaterialReader.tsx`'s `MaterialFieldStack`). Beneath the body sat two more groups, the
six named facts ADR 0080 re-scoped from the field ADR 0077 had cut: **Sourcing** (how you
got this · access limits · what you don't know about this) and **Rights** (licence ·
restrictions · expires), plus an expiry stamp on each accordion row in the pane.

The one-line attribution a quote card, a lower third and the hand-off page put under a
quotation — `Title — source` — was written out four separate times, in
`deliverableExports.ts`, `HandoffView.tsx`, `ScreenNotesView.tsx` and `PreviewLens.tsx`,
six identical lines each. Two more places built their own variants of a sources list:
`export.ts`'s `## Sources` block and `packaging.ts`'s description block.

The full page capped its reading column at a literal `70ch`
(`materials.css`'s `.mr-view > *`), independent of View ▸ Editor width, which the
manuscript beside it has followed since N1.

## What was checked before anything was built

`research/many-sources-on-one-research-item.md` (2026-09-03), which begins by reusing
what `research/research-materials-and-reference-readers.md` already settled on
2026-08-21 rather than re-buying it.

1. **No surveyed reference tool ships a repeatable "Source" field.** Zotero — the tool
   most entitled to one — answers "more than one of this" with unbounded CHILD rows:
   attachments (including *"Attach Link to URI…"*), a Related list, annotations. Notion
   uses a relation property. Scrivener uses Inspector Bookmarks. That is a negative
   result worth recording, and it is why this decision adds a list of plain lines rather
   than importing a record model the studio does not have.
2. **The form of "one more of these" is old and unanimous.** GOV.UK's `add_another`: a
   stacked set of identical field groups, each with its own Remove, one "Add another"
   button after the last. Zotero's Creator rows are the same shape and supply the details
   — per-row controls at the row's END, **Move Up / Move Down rather than a drag handle**,
   and **Shift-Enter** to add the next row from the keyboard.
3. **Reorder is the honest negative.** GOV.UK's pattern offers none; Zotero uses menu
   items; only Notion's chip list drags. Two buttons, no drag, is the honest reading.
4. **"Below the body" is a spec-level confirmation, not a preference.** MDN, on the HTML
   specification: *"attribution for the quotation, if any, must be placed outside the
   `<blockquote>` element"*, and MDN's own worked example puts the `<cite>` line after
   the closing tag. APA, MLA, Chicago, Harvard and IEEE all place a block quotation's
   citation after the quote. A Material holds someone else's long text — it is a reading
   surface wearing a form's clothes — so the citation follows the words it attributes.
   The Title stays on top: MDN's example keeps the work's NAME in the trailing line too,
   so a title is precedented in both places and a citation only in one.
5. **The margin has two different causes on the two mounts.** Measured off the
   stylesheet: on the full page the 32px padding is a rounding error next to the auto
   margins the 70ch cap itself creates; in the pane there is no cap at all, and 16px of
   pane padding plus 16px of reading-box padding really did spend 64 of ~288 usable
   pixels at the pane's floor.
6. **WCAG 2.1 SC 1.4.8 (AAA) asks for "a mechanism"** by which a reader reaches ≤80
   characters — not for a hard cap. Firefox Reader View ships content width, line spacing
   and alignment as reader controls; Notion ships a per-page Full width toggle. This is
   the same conclusion the corpus reached on 2026-08-21 — *"a width control, not a flat
   full-width change"* — now with a standards body behind it.
7. **DACS contradicts the premise, and it is recorded rather than hidden.** DACS 5.2.3
   records several acquisitions as ONE narrative element pluralised in prose (*"gifts in
   1941 and 1953"*), not as rows. The most authoritative standard for "it came from more
   than one place" uses a sentence. This decision goes the other way because the studio's
   surface is a software list a writer edits, not an archival description someone
   composes — but the disagreement is on the record.

## Decision

1. **`MaterialItem.sources: MaterialSource[]` replaces `source: string`.** A
   `MaterialSource` is `{ id, text }`. The id is stable from birth (ADR 0011) for one
   concrete reason: the rows reorder, and two rows may legitimately hold the same text,
   so an index is not an identity. It is referenced from nowhere else in the document,
   which is why it stays out of the archive-wide id claim in `ktb.ts`.
2. **Four pure ops in core, four provider actions, one door.** `addMaterialSource`,
   `updateMaterialSource`, `removeMaterialSource`, `moveMaterialSource` — each returning
   the same document reference when it changes nothing, each landing its own undo step
   through `applyEdit`. Typing in one row coalesces with itself and nothing else.
3. **The list renders below the body, in GOV.UK's shape with Zotero's controls.** One
   heading "Sources"; one row per source; per-row move up · move down · remove, wearing
   the studio's own shipped `.ed-move` icon button (`Binder.tsx`'s section-reorder row)
   rather than a third copy of that look; one "Add another source" button after the last
   row; Shift-Enter in a row adds the next. Each row's ordinal is its accessible name
   ("Source 2 of 3") rather than a visible per-row heading, because a visible heading on
   a one-field row would double the height of the panel the owner reported as too airy.
4. **ADR 0080's Sourcing and Rights groups are retired** — from the panel, from the
   model, from the `.ktb` writer, from the Help page and from the accordion's expiry
   stamp. **Nothing a writer typed into them is deleted.** `migrateLegacyMaterial` carries
   each non-empty field into the sources list as its own row, under the label it was
   typed beneath: `How you got this: …`, `Access limits: …`, `What you don't know about
   this: …`, `Licence: …`, `Restrictions: …`, `Expires: …`. **This is the honest option,
   not the tidy one, and the trade is stated plainly:** a licence note is not literally a
   source, so those rows read slightly off-genre until the writer edits or deletes them.
   The alternative — carrying six invisible fields through parse and save forever — keeps
   the bytes while putting them where no writer can ever see them, which is silent
   deletion wearing a better name. Visible and editable beats tidy and hidden.
5. **The migration is READ-TIME, and it is the repository's existing rule, not a new
   one.** `migrateLegacyMaterial` folds one material; `migrateLegacyMaterials` folds a
   document and returns the SAME reference when nothing needed folding. It runs at every
   boundary where a document arrives from storage: the open path (beside
   `migrateLegacyNotes`, marking nothing dirty and leaving `updatedAt` alone), the
   version store's own read, the crash backup's read, and the `.ktb` reader for both
   per-document and project-shared materials. Nothing on disk is rewritten; an old
   document opens unchanged and re-saves in the new shape the first time the writer
   really edits it. It is idempotent, so no "have I migrated yet" flag exists anywhere.
6. **One attribution rule, one credit rule.** `materialAttribution(material, isolate?)`
   returns `Title — first source` and replaces the four copies. `materialCredit(material)`
   returns `Title — every source, joined with "; "` and is what a credit list uses
   (the description's sources block, the research hand-off file). `materialSourceTexts`
   is the one definition of "what counts as a recorded source". **The attribution line
   names only the FIRST source, deliberately:** an attribution under a quotation is one
   line of screen furniture, the writer orders the list, and every quote card already
   lets them type their own over the derived one — so nothing is lost, only defaulted.
7. **The full page's measure follows View ▸ Editor width.** `.mr-view > *` reads
   `--ed-column` instead of a frozen `70ch`. Standard IS 70ch, so nothing moves for a
   writer who never touches the setting; Wide gives 90ch and Full gives the whole pane.
   No new control, no new preference, no new word — the studio already shipped the
   mechanism WCAG asks for, and this surface joins it (ADR 0039).
8. **The pane's own padding steps down one rung** — 16px to 12px on the inline edges, and
   the same on the reading box inside it — giving the text 16px back at the pane's floor.
   Block padding stays 16px so the top and bottom still breathe. Both values are rungs of
   the studio's own 4 · 8 · 12 · 16 scale; neither is invented.
9. **Adding a material from the pane focuses its BODY**, not a source field. A new
   material has no sources, and the studio does not mint a blank row just to have
   somewhere to put the caret. The body is what the pane is for.

## What this does NOT do

- **Nothing is fetched, resolved, checked or de-duplicated.** A source is a line the
  writer typed (ADR 0004). Two identical rows are allowed, because a writer may mean it.
- **A source is still not a record.** It does not point at another Material, it has no
  type, and it cannot be linked to a passage — `MaterialRangeAnchor` still measures only
  into `material.body` (ADR 0047 §7). The precedents all point at record models; adopting
  one would be its own unit, and the research says so.
- **No rights tracking replaces what was retired.** `FR-U250` moves back to
  `cut/out-of-scope`, where ADR 0077 had it before ADR 0080 re-shipped it. If a rights
  tracker is ever wanted again it is designed from scratch for a stated consumer, the
  same condition ADR 0077 set the first time.
- **The pane still has no measure cap**, only its own width and the writer's drag. The
  research says the two mounts have different causes; this fixes each with the lever that
  actually moves it.

## Consequences

- Every surface that reads a material's source changed together: `deliverableExports.ts`,
  `export.ts`, `packaging.ts`, `publish.ts`'s research hand-off file, `HandoffView.tsx`,
  `ScreenNotesView.tsx`, `PreviewLens.tsx`, `MaterialReader.tsx`, the Help page.
- A `.ktb` written before this reads forward and loses nothing; a `.ktb` written after it
  carries `sources` and none of the seven retired keys. The strict reader rejects a
  damaged `sources` array rather than reading past it, the same as every other identified
  record in that file.
- The production packet's `sources` input digest changes shape for a document that
  migrates, so a packet built before the change reports as stale. That is honest: it was
  built from a different input.
- Coverage, the concordance, Find/Replace, the word count and the back-catalogue search
  are untouched — none of them ever read `material.source`.
