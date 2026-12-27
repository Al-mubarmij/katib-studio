# ADR 0166 — A section divides where the writer is reading, and joins back

- **Status:** Accepted; the join rule rewritten 2026-09-26 by ADR 0242 point 4
- **Date:** 2026-09-03
- **Authority:** owner report, 2026-09-03: "in the studio's editor you can't break a
  section or add a new one in the middle of a big one. Say there's a big section, I read
  10 lines and decide a new section should start after them: the 10 lines become a
  section, then a new section, then the rest of the old one. Not doable and very hard to
  do manually."

## What was true before

The studio could add an EMPTY section after another and remove a whole one, and nothing
in between:

- `insertSectionAt` (`packages/core/src/document.ts:2292`) puts a section into the list at
  an index. `removeSection` (`:2304`) takes one out. `reorderSections` (`:859`) moves one.
  `updateSection` (`:1286`) rewrites one's title, body, lanes and formatting.
- `edit.addSection` (`apps/studio/src/app/commands.ts:1085`) inserts a BLANK section after
  the selected one.
- Nothing anywhere divides one section's body at a position.
- The canvas refuses the reflex keys on purpose. `apps/studio/src/pages/editor/canvas/keymap.ts`
  states it in its own header: Enter at the end of a section starts a new PARAGRAPH and
  never a new section, Backspace at the start of a section refuses, and Delete at the end
  refuses — because "deleting a section is a real event" and making one should be "a
  provider action with a name, an undo and a place in the binder". Those refusals were
  right and they stay; what they were waiting for is this record.

So the writer's only route was to select the words, cut them, add a section, and paste
them back. That is not a slow version of the act — it is a **lossy** one: every comment,
material passage link, shot row, on-screen note, do-not-translate mark, pronunciation
anchor and breath mark on the moved words is anchored to text that was deleted, so it
detaches or dies. The owner's "very hard to do manually" understates it.

## What the trade actually ships

One discovery pass, written to `research/splitting-and-joining-text-units.md` (checked
2026-09-03). Every claim below is transcribed from a first-party source named there.

- **The act exists everywhere and the pair is always named together.** Scrivener
  `Documents ▸ Split ▸ at Selection` / `Documents ▸ Merge`; Ulysses `Split Here…` /
  `Merge Sheets`; memoQ `Split Segment` / `Join Segments` in one ribbon group literally
  called "Split/join"; Obsidian's `Note composer` core plugin; Descript's typed `/` and
  its inverse `Delete boundary`.
- **Split is a caret gesture and lives in the TEXT; join acts on a unit and lives on the
  unit LIST.** Ulysses: "right-click the sheet right where you want to split it." Its
  merge is on the sheet list. Scrivener splits from the text and merges from the Binder.
- **What happens to everything attached is a stated RULE, never a prompt** — this is
  unanimous, and Literature & Latte publish theirs: on a split, "Any synopsis or notes
  will remain with the first text, snapshots will remain, and all other metadata will be
  duplicated in the second text"; on a merge everything is retained and a field that
  cannot be held twice "uses the data of the topmost item".
- **A derived text does not get guessed at.** memoQ: "The target text will remain in the
  first segment. The newly created segment will be empty." And on the way back: "if there
  is text in the target cells, they are also joined."
- **Join defaults downward with nothing selected.** memoQ: "If you do not select the
  segments, memoQ will join the current segment with the next."
- **Split = insert a divider, join = delete the divider.** Word's own `SplitTable` is
  documented as "Inserts an empty paragraph above the first row in the selection"; you
  rejoin two Word tables by deleting that paragraph. Descript names its inverse after the
  boundary rather than the units. Backspace-at-start is the same identity.
- **There is no shortcut convention.** Ulysses ⇧⌘B; Scrivener's own two first-party
  sources disagree (⌥⌘K on the KB page, ⌘K in the L&L PDF) though both give Merge as
  ⇧⌘M; memoQ Ctrl+T / Ctrl+J; Obsidian none. Splits get a chord more often than joins.
- **Nobody documents the caret, the new unit's title, or whether it is one undo step.**
  L&L's own answer to "how do I undo a split" is "select the two texts and merge them."
  Google's Drive API says outright that comment "Anchors are immutable, and their position
  relative to the content of a document cannot be guaranteed between revisions" — so the
  vendor with the world's most-used commenting system does not promise an anchored comment
  survives a structural edit. **The anchored-record question is a genuine hole in the
  public record**, which is why the rule below is decided and tested here rather than
  copied.

## Decision

### 1. Two pure operations, and they are each other's inverse

`packages/core/src/sectionSplit.ts`.

- `splitSectionAt(doc, sectionId, at, { mintId })` divides the body at a UTF-16 offset.
  The FIRST half keeps the section's id, and therefore every record in the document that
  names that id. The SECOND half is a new section immediately after it.
- `joinSectionWithNext(doc, sectionId)` puts a section back together with the one after
  it — memoQ's downward default, and the act Scrivener names as the recovery route for a
  split. The bodies concatenate with **nothing between them**, which is what makes
  `join(split(doc, at))` equal `doc` byte for byte.
- `at` must be a **grapheme boundary**. A cut between an Arabic letter and its diacritic,
  or inside an emoji cluster, is refused — the one thing a text operation in this studio
  may never do.
- Both ends are allowed. `at === 0` leaves the first half empty; `at === body.length`
  leaves the second empty, which is what "Add section after this one" already does. Word's
  `SplitTable` degrades the same way at the first row rather than erroring.
- Both return the SAME document reference when they refuse, so the app layer drops a
  no-op instead of landing an empty undo step.

### 2. A record goes where its own words went — and says so when it cannot

For all six range-anchored families (comments, Material passage links' manuscript end,
on-screen text and quote cards, shot rows, do-not-translate marks, a pronunciation term's
first-mention anchor):

| The anchor | Where it lands |
|---|---|
| ends at or before the cut | stays on the first half, context re-captured against the shorter body |
| starts at or after the cut | moves to the new section, offsets shifted, context re-captured |
| **straddles the cut** | stays on the first half and goes **`detached`** |
| already detached | stays on the first half, untouched |

`detached` is the studio's own existing word for "this anchor's exact place in the text
was lost" (ADR 0079, `textRange.ts`), and it is the honest answer: the quote the record
holds no longer exists in either half. Truncating it to the half it starts in would
silently change what the writer's comment points at.

**A join re-matches every detached anchor against the joined body**, the way
`updateSection` already does on any edit: when the words come back, the record finds them
again. That is what makes a join undo the detach the cut had to cause.

A **breath mark** is a point, not a range, so it is placed by its offset: strictly after
the cut it moves and shifts; at or before it stays. A mark sitting exactly ON the cut
stays at the very end of the first half, after the words it follows.

**Formatting marks** (ADR 0035) are the text's own property, not records pointing at it,
so they follow the characters: a bold run crossing the cut becomes a bold run to the end
of the first half and a bold run from the start of the second. On a join they merge back
into one run.

### 3. Three-way division of everything else — Scrivener's published rule, with one departure

- **Stays with the half that keeps the identity** (the authored prose ABOUT the section,
  and its history): held beats, promises' setup/payoff marks, the scene card's intention
  and obstacle, the translations, the translator's note, a derived section's birth record,
  and the takes filed against the section's anchor.
- **Copied onto the new section** (what CLASSIFIES the writing, and both halves are still
  that writing): the Format role, the lanes (`Section.threads`), and the Material links,
  the last with fresh ids and the writer's original `createdAt`. Dropping a lane would
  make half of it vanish when soloed; dropping a link would invent a coverage gap in
  `coverageForDocument` over words that are sourced.
- **The one departure from Scrivener's rule:** the **Short mark and its plan** stay on the
  first half rather than being copied. A Short is one named moment carrying its own title,
  hook, cover line and caption keyed to one section — authored content, not a
  classification.
- **The new section is untitled.** No source documents what a real tool titles it; the
  evidence that a blank is the norm is that Scrivener ships a whole second command,
  `Split with Selection as Title`, precisely so the writer does not have to type one. The
  studio reveals the new section instead, which puts the caret in its empty title.

### 4. The translation goes stale on purpose

The section's translated text and its `reviewedSource` fingerprint both stay on the first
half, whose body is now shorter — so `translationStaleness` reads it as "the source
changed since this was confirmed" (LEX-035), which is exactly true. The new section is
untranslated. That is memoQ's rule verbatim.

On a join the two translated texts concatenate, and the fingerprints concatenate with
them. When only one half carried a fingerprint, the joined one is shorter than the joined
source, so the section correctly reads STALE rather than a missing key's "not stale".

### 5. Where a single-valued fact collides on a join, the first section's wins

Title, Format role, scene-card intention and obstacle, the Short plan, the birth record: the
first section's value is kept and the second's is dropped, unless the first has none, in
which case the second's moves over. That is Scrivener's own "the next text uses the data
of the topmost item". Inventing a merged value out of two the writer authored separately
is the alternative, and it is worse. The menu row names the section it will take in, so
nothing about which text survives is a surprise, and the whole join is one undo step.

### 6. Three rows, in Insert, beside Add and Remove

- **`Split "<section>" here`** — ⌥⌘K. "here" is Ulysses' own word for this act, and it is
  the word that says the command acts on the caret. The chord follows Scrivener's
  K-structure; ⌘K is the palette in this studio, so it takes the ⌥ the Navigator and
  Properties rows already use. The gate is "is there a place in the writing at all", the
  same one `edit.addBreathMark` uses; an impossible offset is refused by the provider with
  its own sentence.
- **`Insert a section here`** — the same cut with an EMPTY section standing between the
  halves, which is the owner's own sentence read literally ("the 10 lines become a
  section, then a new section, then the rest of the old one"). Descript draws exactly this
  distinction with one gesture: `/` mid-script divides and carries the words on, `/` on an
  empty line opens an empty scene. `edit.addSection` cannot reach it — it adds after the
  WHOLE section, not at the place the writer is reading.
- **`Join with "<next section>"`** — **⌥⇧⌘K**, which is the split's own chord plus Shift.
  Neither published precedent transfers: ⇧⌘M names a command Scrivener calls *Merge*, a
  word this studio does not use, and it is Chrome's own profile switcher; memoQ's Ctrl+J is
  the Shelf here, and ⌥⌘J is the browser's console on macOS. The corpus is clear that no
  standard chord for this act exists at all (§11), so nothing is being diverged from — and
  where the world has no convention, the studio's own decides: **Shift inverts**, the way
  this registry already writes ⌘Z and ⇧⌘Z. A writer who knows the split knows the join.

Split and Join sit together because a row's nearest neighbour should be its own opposite —
this studio's own rule for that group, and Microsoft's published one ("For pairs of
complementary commands, choose clearly complementary names"). Neither takes an ellipsis:
they ask nothing and confirm nothing.

**Four routes, no invisible ones.** All three rows are in `Insert`, so all three are in
the palette. All three also sit in the **"/" menu** at the caret — the studio's nearest
thing to Descript's typed `/` and Ulysses' caret right-click. **Join alone** also sits on
a section's right-click row in the tree, because a join acts on the row under the pointer
and needs no caret, while a row a writer right-clicked is not where their caret is — which
is exactly why Scrivener and Ulysses both put merge on the unit list and split in the text.

### 7. Nothing goes to the Cuts tray, and the whole thing is one undo step

A cut section goes to Cuts because its words leave the document. Nothing leaves here: on a
split every word and every record is still in the document on one side or the other, and
on a join the second section's words are carried into the first rather than removed. Both
land as one `commitEdit`, so ⌘Z takes back the whole division — including the
`Insert a section here` variant, which is two pure operations in one step.

### 8. The two keys every block editor binds, and why this one does not

Both of the calls this record first left open were decided the same day it was written,
from evidence already on disk rather than by asking. The chord is above; this is the other.

The obvious move, once a section can divide at the caret and join back, is to hand the act
to Enter and Backspace — the two keys a block editor binds to exactly this. **It is not
made, and the corpus is the reason.** Of every tool in
`research/splitting-and-joining-text-units.md` that carries a UNIT like a section, not one
binds the division to a bare Enter or the join to a bare Backspace: Ulysses splits a sheet
on ⇧⌘B, Scrivener on a K chord, memoQ on Ctrl+T, Descript on a typed `/`; the joins are
⇧⌘M, Ctrl+J and a right-click; and Final Draft's "entirely new scene" is ⌘⇧Enter — Enter
carrying a modifier, never Enter alone (§11). Enter belongs to the paragraph in all of
them. The claim that "every editor binds split and join to those two keys" is true of a
BLOCK — a Notion line, a paragraph — and false of a unit, and a Katib section is a unit.

Backspace carries a second, sharper problem the chords do not. At a section's start it
would mean *join* on a written section and *delete* on an empty one, and the writer holding
the key down cannot tell which they are about to get. That ambiguity is precisely the loss
`canvas/keymap.ts` refused the key to prevent, and the arrival of a named join does not
answer it — it only supplies one of the two meanings.

So the refusals stand on their own merits, not on inertia, and the header comment in
`canvas/keymap.ts` now carries this evidence beside them so a later session does not read
a justification that has gone stale. **The owner overturns either decision in one line**
— a chord is one field on the registry row, and lifting the refusals is deleting two
entries from one keymap.

**A numbered row is the exception** (ADR 0258 §11, 2026-12-26). A carousel's slide is a section that is one line of a list, and in a list Return on an empty line and Backspace in an empty item are the writer's own keys. So Return on an empty line of a slide starts the next slide, and Backspace in a slide with nothing in it takes it away; with words in it Backspace still refuses, so neither meaning is a guess. Which parts are rows is the Format's record. A film's shot is such a row in three columns (ADR 0258 §12, 2026-12-27): there Return starts the next shot from any cell, Backspace takes away a shot with nothing in any of them, and a shot is divided and joined whole. Every other section keeps both refusals.

## Stated limits

1. **A join orphans the second section's takes.** Takes are filed against a `TakeAnchor`
   that re-pins by section id and then by text match (`takes.ts`), and the second section
   is gone. `reanchorTakes` will report them as unplaced on the next open or save —
   nothing is deleted and nothing is quietly re-pinned, which is the existing shipped
   promise, and it is the same thing that already happens when a section is removed.
2. **A join drops the second section's title, role, scene-card notes, Short plan and
   birth record when the first has its own.** §5 says why. Undo takes it back.
3. **`join(split(x))` is `x` exactly for every record the split did not detach.** A record
   that was ALREADY detached before the split gets the same quote re-match a join gives
   everything, which may re-attach it if the join has put its words back within reach.
   That is `updateSection`'s shipped behaviour, not a new rule.
4. **A split does not try to place an already-detached record into a half.** Its offsets
   say nothing about where it was, so it stays with the section that keeps the identity.
5. **The canvas's key refusals are unchanged — re-examined, and kept (§8).** Enter still
   never starts a section and Backspace still never merges two. This was the one thing that
   looked like it should change once the named acts existed, so it was checked against the
   corpus rather than assumed; the answer is in §8 and the reason is now written into
   `canvas/keymap.ts`'s own header, where the next session reads it.
6. **`Split with Selection as Title` is not built.** Scrivener's second split row is real
   and genuinely useful; it needs the selection to become the title AND leave the body,
   which is a different operation with its own anchor consequences. Recorded, not shipped.
7. **The precedent guard does not net this.** No new writer-facing surface FILE was added
   — the three rows are registry data — so `precedents.test.ts`'s suffix net has nothing to
   catch. The citations live in the code heads and in this record, and only a person
   looking at the real products beside the shipped rows proves them true.
