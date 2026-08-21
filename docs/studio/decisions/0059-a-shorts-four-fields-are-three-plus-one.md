# 0059 — A short's four fields are three plus one

**Status:** Accepted (2026-08-21, the owner-adopted end-to-end sequence — Batch A's
first item, "the shorts regrouping"). **Raises two label collisions to OPEN-QUESTIONS
§A** as owner rename decisions (never fixed here). Research:
`creator-content-types-and-project-axes.md` ("Per-short metadata", 2026-08-21).

**Relates to:** ADR 0030 (Shorts speak one language — where the four per-short fields
came from) · ADR 0037 §4 and `packages/core/src/shortDocument.ts` (the promotion that
PROVES the 3+1 split) · ADR 0024 (Packaging — what the three upload words are a
scoped-down version of) · ADR 0056 (a header is a title, not an explainer — why the
"why four fields" answer lives in Help) · ADR 0039 / D8 (the vocabulary table and the
label-only rename rule the two collisions defer to).

## Context

The owner, testing the Shorts deliverable: "what's this hook, title, cover line and
caption in shorts — why all 4 things, why are all needed? Do they all belong to
pre-production? Do they concern the writer?" The view showed the four as four flat
peers, in source order **Title · Hook · Cover line · Caption**, one labelled input
after another.

The corpus pass answered the question precisely, and not from taste — from the studio's
OWN promotion code. When a marked short becomes its own document
(`shortDocument.ts`), the four fields are treated as **two different kinds of thing**:

- **`title`, `coverLine`, `caption` all become PACKAGING** on the new document — the
  title candidate, the thumbnail-text candidate, and the description
  (`promotedPackaging`). Packaging (ADR 0024) is the studio's already-settled writer's
  job of deciding a video's upload words before the shoot. These three are that same
  job, scoped down from the whole video to one clip.
- **`hook` becomes SCRIPT** — the new document's own first section, under the target
  Format's opening slot. It is a beat of the short, not a posting word (the code even
  relabels it "Cold open" there, deliberately, to avoid "Hook" appearing twice).

So the honest structure behind "why 4 things" is **3 + 1**: three are the short's own
upload words, and one is the short's opening line of script. They are not four peers.
None duplicates another, and none duplicates the whole-video Packaging or the Captions
deliverable — all checked and confirmed platform-real and pre-production in the corpus.
The view simply did not show the shape.

## Decision

1. **The Shorts export view presents the fields as 3 + 1.** The **hook** sits with the
   short's own words — the marked passage is shown directly above it and both are
   script. The **three upload words** (title, cover line, caption) are ONE group, set
   apart from the script by the studio's own hairline, in the order the Packaging page
   states the same three facts (title candidates → thumbnail text → description), and
   drawn in the 9:16 frame beside them. The frame already draws exactly those three and
   never the hook — so the split is made visible by a surface that already existed.

2. **Nothing is renamed and no new heading strings are added.** The regrouping is
   expressed by ORDER, adjacency and a hairline — transcribed from the Packaging page's
   own field order and the studio's own per-row separators (ADR 0058), composed from
   nothing. The four field labels are unchanged. The **answer to "why four fields" is
   information**, so it lives in Help (ADR 0056's three-destination rule): the Shorts
   Help page now names the two kinds — the hook is a line of the short's script, the
   other three are its upload words, a smaller version of Packaging — and states that
   the per-short Caption is not the Captions deliverable.

3. **The two unpoliced label collisions are RAISED, not fixed.** Per-short **"Caption"**
   collides in writer-facing English with the **Captions** deliverable node (unrelated
   data — one is a hand-typed social-post line, the other a derived subtitle draft);
   per-short **"Hook"** collides with the Video-script Format's own **Hook** section
   role (the video's opening beat, a different thing from a short's opening line). The
   vocabulary table (ADR 0039) polices neither. A rename is label-only and needs
   broader-than-one-user evidence (D8), so it is the owner's call and its own ADR —
   recorded in OPEN-QUESTIONS §A5, not silently done here.

## Scope held

- **The data model is untouched.** A short still carries a `ShortPlan` of four plain
  strings; `promoteShortToDocument`, the CSV serializer and the frame are unchanged in
  behaviour. This is a presentation regrouping only.
- **The shorts CSV column order is untouched.** It still lists `hook` between `title`
  and `coverLine`. Reordering a handed-off file changes bytes a recipient may read, so
  aligning the CSV to the 3+1 shape is a packet-revision concern (Batch B), not a view
  change — the page and the file may present the same fields differently. Noted so the
  divergence is a decision, not an oversight (ADR 0008).

## Consequences

- The 3+1 shape is legible on the page with no new standing prose, respecting ADR 0056
  and the standing-prose table.
- The two label collisions are now on the owner's desk with the D8 bar stated, instead
  of living only in a research entry where the next session would rediscover them.
- The CSV/page presentation divergence is a small, named open item for Batch B.
- Guarded by `DeliverablesView.test.tsx` (the field order is now `['Hook', 'Title',
  'Cover line', 'Caption']` and the three upload words are pinned as one `.dl-short__pack`
  group), and by the `standingProse.test.ts` line reconciliation the field-split forced.

---

## Addendum — A5: the two labels are renamed (2026-08-21)

**Status:** Accepted (2026-08-21, owner: "go with all five"). Closes **OPEN-QUESTIONS
§A5** (the two label collisions ADR 0059 raised). Label-only; ids, fields, classes and
the handed-off CSV never move.

The parent ADR fixed the STRUCTURE (the 3+1 grouping) and deliberately left the two
label collisions for the owner, because a rename is label-only and needs
broader-than-one-user evidence (D8). The owner decided both renames:

- **Per-short "Caption" → "Description".** It IS the promoted short's description — the
  code already writes this field into the promoted document's `description`, and
  **YouTube Shorts' own word for the post text is "description"** (D8: it is the
  platform's own label, not one user's preference). The rename removes the one competing
  use of "caption": it no longer collides with the **Captions** subtitle deliverable, the
  literal source of the owner's "why caption AND captions" confusion.
- **Per-short "Hook" → "Opening line".** It is a line of the short's own script — its
  opening seconds. The rename removes the collision with the Video-script Format's own
  **Hook** section role (the whole video's opening beat), the collision the promotion code
  already had to dodge by relabelling a promoted hook "Cold open".

**No vocabulary-table row is needed (ADR 0039).** "Hook" and "Caption" are pervasive
legitimate words, not reserved ones, and the rename simply removes the one competing
writer-facing use of each. "Description" is not a second meaning: the video's own
Packaging already carries a **Description** field with the same meaning (the text a piece
of content is posted with), so — exactly like "Title", which is already both the video's
title and a short's title — "Description" is one meaning used in two places, which the
table permits. Verified: the guard reserves only `reel`, `thread`, `youtube`.

### Scope — what changed, and what did not

**Renamed (writer-facing labels and prose):** the two field labels in
`DeliverablesView.tsx` (`SHORT_SCRIPT_FIELDS` hook → "Opening line";
`SHORT_PACKAGING_FIELDS` caption → "Description") and the Title field's help ("not the
caption" → "not the description"); the short frame's empty state
(`ShortFrame.tsx`, "No caption yet" → "No description yet", matching the video Packaging
preview's own "No description yet"); the Shorts Help page glossary terms and its two
prose paragraphs, plus the "Add document from Script" para that lists what a promoted
short carries (`helpContent.ts`); the Shorts-export blurb and the shortDocument note
(`deliverableSpecs.ts`); the tutorial's own Shorts paragraph (`tutorialProject.ts`); a
JSDoc comment on the title field (`documentDeliverables.ts`). Search keywords keep
"hook"/"caption" and gain "opening line"/"description" so old and new words both find the
page.

**Not touched (ids, and the handed-off bytes = Batch B, ADR 0059):** the `hook` and
`caption` field keys in `ShortPlan`, the `dl-short__pack` / `dl-sframe__caption` classes,
`promoteShortToDocument`, and the shorts CSV columns (`deliverableSpecs.ts`
`shortColumns`), which still read **"Hook"/"Caption"** — reordering or relabelling a
handed-off file changes bytes a recipient reads, so it stays a packet-revision item (Batch
B), not a view change. The publish-recipe manifest note describing those shorts files
(`publishRecipes.ts`) is left aligned with the CSV it describes ("title, hook, cover line
and caption") for the same reason, and moves with the CSV when Batch B revises the packet.
So the studio's own surfaces now read "Opening line"/"Description" while the exported CSV
and its manifest line still read "Hook"/"Caption" — a named, temporary divergence, not an
oversight (ADR 0008).

**Guards reconciled:** `DeliverablesView.test.tsx` now pins the field order as
`['Opening line', 'Title', 'Cover line', 'Description']` and the pack group as `['Title',
'Cover line', 'Description']`; `helpContent.test.ts` asserts the Shorts page names
`['Title', 'Opening line', 'Cover line', 'Description']`; and the `standingProse.test.ts`
row for the Shorts pace note moved from line 952 to 955 (the field-comment rewrite added
three lines above it).
