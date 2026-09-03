# Repurposing that really links — the studio's own model (design, 2026-08-27)

**Index summary (moved from INDEX.md on 2026-09-03):** row 50's link-model design: every derived section keeps a birth record (source section id + the exact words it was cut from), so staleness is a real text comparison shown in place, reconciled only by explicit gestures — supersedes row 32's two fit picks as direction; the landscape entry stays the evidence.

**Register row 50 (P1 design directive).** The owner judged row 32's two fit picks too
weak — a per-section pull button is "as good as a google doc" — and directed a model
designed for THIS studio, from its own data model plus the full research landscape
(`research/derived-content-sync-models.md`), likely on paragraph identity. This is that
design. It is a document for the owner to read and adopt, change, or reject — no code
has been written from it.

The one-sentence version: **when a document is cut from the Script, every section of it
keeps a birth record — which script section it came from, and the exact words it was cut
from. From that one stored fact, the studio always knows, section by section, whether
the script has moved, can show exactly what changed, and can offer the writer honest
ways to catch up — without ever touching their text.**

---

## 1. What the writer sees

### Making a newsletter from the script — nothing new to learn

The writer finishes the script and picks **File ▸ New from Script ▸ Newsletter**, the
same as today. The newsletter opens, seeded with the script's own words, the same as
today. There is no new step, no dialog, no setting. The difference is invisible at this
moment: every section of the newsletter now silently remembers where it came from.

### The script changes — the newsletter knows, at the exact place

A week later the writer rewrites the script's hook. Nothing happens in their face — no
popup, no notification, nothing interrupts the writing.

The next time they open the newsletter, the section that was cut from that hook carries
a small marker at the section itself — the same quiet chip the Translations grid already
uses when a section's source has moved ("Source changed — re-check"). Sections whose
script sections have not changed show nothing at all. So a glance down the page answers
the question that today is unanswerable: *which parts of this are behind the script,
and which are fine?* Today's answer is one line about the whole document ("saved 3
times since"); the new answer is a mark at each exact place.

The document's row in the Navigator can carry the same quiet mark when any of its
sections is behind — named on hover, never a standing sentence (rows 39/45).

### Clicking the marker — see exactly what changed

Clicking the marker (or opening the section's Inspector) shows the section's **Script**
card:

- Which script section this came from ("Hook", with a **Show in Script** jump that
  opens the script at that section).
- **The words then and the words now, side by side** — the exact text this section was
  cut from, against what the script says today, with the changed parts visible. This is
  a real comparison of real words, not a count of saves: the studio can finally show it
  because it kept the words it copied. The two-text reading pane follows the shipped
  two-version comparison lens — nothing new is invented for it.

No verdict, no percentage, no "83% divergent". Two texts, side by side, and the writer
reads them (ADR 0004).

### The writer's gestures — three, all explicit, none destructive

On that card:

1. **Mark as caught up.** "I have seen what changed and my newsletter section is how I
   want it." The marker clears. The tracking re-arms: if the script moves again later,
   the marker returns, comparing against what the writer last confirmed. This never
   touches a character of their text. (It is the exact gesture "Mark reviewed" already
   is in Translations.)
2. **Use the script's current text** — offered **only while the section is still the
   script's words verbatim** (the writer has not rewritten it since deriving or since
   the last time they took the script's text). Then the replacement is provably
   lossless — nothing of the writer's own can be destroyed, because nothing of the
   writer's own is there. The moment they have rewritten even a word, this button is
   greyed with its reason (greyed, never hidden — ADR 0013), and the comparison view is
   how new script material gets carried over: by hand, by the writer, which is the only
   way that respects the rewrite (ADR 0038).
3. **Show in Script** — jump to the source section.

There is deliberately no fourth gesture. No merge, no "apply changes", no AI blend. A
merge would put words in the writer's document that neither they nor the script's
current text wrote, in that arrangement — the exact silent-rewrite ADR 0038 forbids.

### What never happens

- The newsletter's text **never changes by itself**. Not one character, ever. Every
  change to it is a click the writer makes, undoable like any edit.
- **No popups, no interruptions.** Staleness is a quiet mark in the margin of the exact
  section, read when the writer looks, ignored freely.
- **Nothing nags on the script side.** Editing the script never warns "this will
  outdate 3 documents". The script is the source of truth; it moves freely.
- **Nothing blocks.** Deleting a script section that a newsletter section came from is
  allowed and undramatic — see below.

### Editing on both sides, deleting, reordering — every case, plainly

- **The writer rewrites a newsletter section** (the normal case — that is the whole
  point of repurposing): nothing happens. The link quietly notes the section is now the
  writer's own voice, which is what turns off the "Use the script's current text"
  button. The link itself lives on — even a fully rewritten section still shows its
  marker when the script moves, still shows the comparison, still jumps to its source.
  *This is the heart of the difference from row 32's pull button, which died forever
  the moment a section was touched.*
- **The writer rewrites a script section**: every derived section cut from it, in every
  derived document, shows its marker on next view. Nothing else.
- **Both were rewritten**: the marker shows, the comparison shows, "Mark as caught up"
  works; only the verbatim replace is greyed with its reason.
- **A script section is deleted**: the derived section's card says the part of the
  script it came from was removed — and still shows the words it was cut from, because
  those were kept at birth. Nothing is ever lost, nothing goes silently blank (the
  Airtable failure the research flagged as the one real anti-pattern). Restore the
  script section from Trash or history and the link simply works again — it was never
  destroyed, only unanswered.
- **A newsletter section is deleted**: its link record goes with it, residue-free.
- **Sections reordered, on either side**: nothing changes. Section ids survive reorder
  (ADR 0011), so the links do not even notice.
- **The whole script is deleted**: the document-level line already says the source is
  missing (ADR 0038); every section card says the same, and every captured text is
  still readable.

### The script's side — the project finally reads as one unit

In the **script**, a section's Inspector shows where its words went: "Used in:
Newsletter, Thread" — computed live from the project's documents, jumpable. Nothing is
stored on the script for this (the same read-time posture "already a Short" takes,
`promotedShortSectionIds`). So the connection is visible from both ends: the newsletter
knows where each section came from; the script knows where each section went.

### Facts and quotes — a finer link, where a section is too coarse (later phase)

Sometimes the thing worth linking is not a section but a **specific stat or quote** —
the "$2.3 billion" in the newsletter that must match the script. For that, the writer
selects the passage in the derived document and links it to the exact words in the
Script — the same exact-passage link Materials already have (ADR 0020), lifted across
documents, exactly as ADR 0038 §3(c) named for later. It goes visibly stale when the
script's words move or vanish, and is repaired by one explicit act. This ships as its
own later phase (§6) — the section links above are the heart and stand alone.

### Promoted Shorts get the same link

A Short promoted from a marked section (ADR 0037 §4) is the same act — one section
copied once — so its script section gets the same birth record and the same marker
when the script's section moves. One mechanism, every copy-from-the-script route.

---

## 2. The owner's question answered — do paragraphs have ids?

**No. Paragraphs are not objects and have no identity in the studio today.**

What exists, grain by grain, checked in the code:

| Grain | Identity today | Where |
| --- | --- | --- |
| Document | Stable id from birth | `StudioDocument.id` (`document.ts`) |
| Section | Stable id from birth, survives edits and reorder (ADR 0011) | `Section.id` |
| Paragraph | **None.** A section's body is ONE plain string; paragraphs are re-derived every time by splitting on blank lines and evaporate on save | `Section.body`; `canvas/schema.ts` (`PARAGRAPH_BREAK`, splits on `\n{2,}`) |
| Text range | A durable anchor: the exact quote plus 32 characters of context either side, re-found after edits, honestly `detached` when it cannot be | `textRange.ts` (`DurableTextRange`), used by comments, passage links, screen notes, shot rows |

The editor engine (ProseMirror) does hold paragraph nodes while the writer types, but
they carry no id and are thrown away on every save — the stored form is the one plain
string. So "make paragraphs the way to link" would first mean *giving* paragraphs
stored identity, which is a real, deep change: every anchored record in the studio
(comments, formatting marks, source links, shot rows, screen notes, breath marks)
is an offset into that one plain string, and the string is what `.ktb`, versions,
Find/Replace and both word clocks read.

**The design below keeps the owner's actual goal — the project knowing, at a fine
grain, when the script moves — and gets there without paragraph ids**, because the
studio already owns two stronger tools for the two jobs an id would do: section ids for
*owning* a link, and kept-text comparison for *showing* change down to the exact words
— finer than a paragraph id could, and honest across rewrites where a paragraph id
would silently lie. §7 walks through the paragraph-id idea on its merits and why this
composition beats it.

---

## 3. The model underneath

### The one new stored fact: a per-section birth record

Everything in §1 hangs off a single small record, written once at derivation and
updated only by the writer's own reconcile gestures. On the **derived** document (the
dependent side — the same side translations keep their fingerprints on):

```
StudioDocument.sectionLinks?: {
  [derivedSectionId]: {
    sourceSectionId: string   // the script section this was cut from
    sourceTitle: string       // that section's title at capture — readable after deletion
    sourceText: string        // that section's exact body at capture — the fingerprint
    linkedAt: string          // ISO — when this was captured or last caught up
  }
}
```

Optional and residue-free, like every optional document record (`translations`,
`heldBeats`, `packaging`): a document with no links carries no key; removing the last
link deletes the key. The source *document* id is not repeated per section — the
document's existing `ancestry` stamp already names it, and one fact has one home.

Note what this record is: it is the translations feature's shipped `reviewedSource`
fingerprint (LEX-035, `translations.ts`) — "the exact source body at the moment this
was last confirmed" — plus the section correspondence `derivedDocument.ts` already
computes. Nothing in it is a new kind of thing.

### Derivation-time capture — the thrown-away correspondence, kept

`deriveDocumentFromSource` (`derivedDocument.ts`) already decides, for every copied
section, exactly which source section it came from — the role match, or the body-slot
placement. Today it mints the new section's id and drops that knowledge on the floor.
The change: as each section is copied, write its entry into `sectionLinks` —
`{ sourceSectionId, sourceTitle, sourceText: the body just copied, linkedAt: now }`.
Skeleton placeholder sections that took no script words get no entry.

`promoteShortToDocument` (`shortDocument.ts`) does the same for the one section it
copies. The hook section (typed by the writer into the plan, not copied from the
script) gets no entry — it never came from the script.

The existing whole-document `ancestry` stamp is unchanged and still written; the
section links extend it downward, they do not replace it.

### Everything else is computed at read time — pure, nothing stored, nothing to rot

A pure function (the sibling of `derivedSourceState` and `translationStaleness`):

```
linkedSectionState(link, liveSourceSection | undefined, derivedSectionBody) →
  script:   'in-step'          // sourceText === live source body
          | 'script-changed'   // live source body differs from sourceText
          | 'script-section-removed'  // sourceSectionId not found in the source
  ownText:  'still-the-scripts-words' // derivedSectionBody === sourceText
          | 'rewritten'               // it differs
```

Two string comparisons. From them, every surface in §1 falls out:

- the **marker** shows when `script` is not `'in-step'`;
- the **comparison view** is `sourceText` (the words then) beside the live source body
  (the words now) — both already in hand, no diff engine stored anywhere;
- **"Use the script's current text"** is enabled only when `ownText` is
  `'still-the-scripts-words'` and `script` is `'script-changed'`;
- the script-side **"Used in"** list is the same records read in reverse across the
  project's documents, exactly how `promotedShortSectionIds` already answers "already
  a Short" — computed live, never stored, so it can never go stale.

Read-time computation is also what makes deletion undramatic: restoring a deleted
script section (Trash, History) makes every link to it answer again, because nothing
was ever torn down.

- **`sourceText` versus the live body** is an honest comparison of TEXT — stronger than
  today's "saved N times since", which ADR 0038 chose only because saves were all the
  studio knew. Now it knows the words, because it kept them. The whole-document line
  can keep its save-based sentence or graduate to "N sections behind the Script"
  (counted from real comparisons) — a surface choice for the build, both honest.

### The reconcile gestures, mechanically

- **Mark as caught up**: set that entry's `sourceText` to the live source body (and
  `sourceTitle`/`linkedAt` with it). One small write on the derived document, through
  the ordinary document-write path — dirty mark, undo, Save, History all apply. The
  derived section's own text is untouched by construction (the function never receives
  it).
- **Use the script's current text**: one `updateSection` on the derived document —
  body set to the live source body, marks copied from the live source section (the
  same verbatim-copy-of-string-plus-spans rule derivation itself uses, ADR 0035) —
  then the fingerprint update above. Ordinary edit; ⌘Z undoes it.
- **Deleting a derived section** removes its `sectionLinks` entry in the same breath
  (the same sweep `removeSectionKeyedDeliverables` and friends already do for every
  section-keyed record).

### The later phase's finer grain: exact passage links across documents

Fact-grain links (§1's stats and quotes) reuse `MaterialPassageLink`'s shape (ADR
0020) with the material end generalised to "a section of the source document":

```
StudioDocument.scriptPassageLinks?: [{
  id: string
  source: { sectionId: string } & DurableTextRange   // words in the Script
  local:  { sectionId: string } & DurableTextRange   // words here
  createdAt: string
}]
```

Stored on the derived document (the dependent side, again). The **local** end
re-anchors in `updateSection`'s existing funnel like every anchored family. The
**source** end cannot re-anchor there (the script's edits happen in another document's
funnel), so it re-anchors **at read time** — `reanchorDurableTextRange(anchor,
liveSourceBody)` is already a pure function of exactly those two things — and the
result is persisted opportunistically when the derived document is next written.
Detached is loud and repairable by re-pinning, exactly as Material links repair today.

### `.ktb` round-trip and import — the row-44-era lesson applied

The `.ktb` parser builds every record from scratch: **an unparsed field is a field the
file silently drops** (`ktb.ts`'s own comment). So both new fields ship only with:

- **serialize + parse** in `ktb.ts`, validated strictly like their siblings
  (`sectionLinks` keys must name sections of this document; `sourceText`/`sourceTitle`
  strings; passage-link anchors validated exactly as comment anchors are);
- **round-trip tests** proving a document with links survives export → import
  byte-faithfully, and that an archive written *before* the field validates unchanged;
- **import re-keying**: import remints every id, so `sectionLinks` keys re-key through
  the section-id map (the exact orphaned-translations defect commit `ac2ec38` fixed —
  its test pattern is the template), and `sourceSectionId` / passage-link ends re-key
  through the *source document's* map when the archive carries that document, keeping
  the id verbatim when it does not (the same both-ends rule the `derived` ancestry
  stamp already follows in `ktb.ts`);
- **`duplicateDocument` remap**: a duplicate re-keys `sectionLinks` keys and passage
  links' local ends through the copy's own section map and reminted ids; source
  pointers carry as-is (the duplicate descends from the same script).

### Migration for existing projects — none, on purpose

Documents derived before this feature carry no `sectionLinks`; a missing key means "no
per-section links", and every reader treats it exactly as it treats a translation with
no fingerprint: not stale, nothing shown, the old whole-document line still works
(ADR 0008's tolerant-migration posture — nothing on disk is rewritten under the
writer). New derivations get links from birth. No backfill is attempted: inventing a
correspondence for a document whose sections were rewritten months ago would be
guessing, and the studio does not guess.

---

## 4. Why this beats the two fit picks and the landscape — honestly, costs included

### Against row 32's pick 1 (the per-section pull button)

The pull button stored nothing but the correspondence, so it could only ever offer a
blind pull, and its one protection — "hidden once you edit the section" — meant **the
link died forever the moment the writer did the very thing the feature exists for**
(rewriting in the new voice). After a week of real work, every section was touched and
the feature had nothing left to say: exactly "as good as a google doc". Here the link
is permanent — a fully rewritten section still knows its source, still flags when the
script moves, still shows precisely what changed, and "Mark as caught up" re-arms it
indefinitely. The relationship survives the writing instead of being killed by it.

### Against row 32's pick 2 (fact links)

Not beaten — absorbed. Fact-grain passage links are this design's later phase, riding
on the section links rather than standing alone. Alone they were too little: a writer
links a handful of stats, not every section, so most of the document stayed as
unlinked as today.

### Against the 23-model landscape

The research's own sharpest finding: **every tool that ships automatic live sync buys
it by giving up independent editing at the destination** (Confluence, Notion, Obsidian,
DITA — read-only mirrors or irreversible forks), and every tool that keeps the copy
independent keeps it blind (Scrivener, Ulysses, Descript, git cherry-pick — a one-time
fork with at most a provenance note). Google Docs' linked object — the current model's
own precedent — knows only "the source changed", whole-object, with a blind Update.
The one escape found was Figma's per-property override tracking: automatic propagation
AND local edits, by tracking divergence at a grain finer than the whole.

This design is that escape, translated to prose and made stronger by one move no tool
in the landscape makes for documents: **keeping the copied words as the fingerprint.**
Figma tracks *that* a property diverged; this tracks that AND holds the exact text
both sides diverged *from*, so it can show the writer a real then-versus-now instead
of a flag — while propagation stays a human act, which is what the landscape says
automatic sync structurally cannot combine with an independently-owned copy. The
research's "honest gap" section found no pre-production writing tool with any sync
model at all; this is designed for the studio's exact shape rather than transcribed
from an approximate neighbour — which row 50 explicitly licenses ("adapt and extend",
direction 17), with the landscape as evidence that the composition's every PART is
proven: the fingerprint is gettext/CAT-tools' fuzzy flag (shipped here already, twice),
the correspondence is the studio's own derivation math, the anchors are ADR 0020's,
and the divergence grain is Figma's idea.

### The costs, stated

- **Storage**: each derived section stores one copy of the source words it was cut
  from — the same cost `reviewedSource` already pays per translated section, accepted
  there. A few tens of kilobytes for a long script's worth of derived documents.
- **New `.ktb` surface**: two new fields to serialize, validate, re-key on import, and
  carry in duplicates — real, tested work (§3), and the known price of any new
  document record.
- **A third staleness mechanism to keep coherent**: the studio now tracks
  script→translation (shipped), script→derived section (this), and script→passage
  (later phase). They are deliberately the SAME mechanism at three grains — one
  vocabulary, one posture — but that unity is a discipline the ADR must state, not a
  law code enforces.
- **Section grain for ownership**: an edit anywhere in a script section marks every
  derived section cut from it — even if the writer's rewrite only used the half that
  did not change. The comparison view immediately shows the change is elsewhere, so
  the cost is one glance, but the marker itself cannot know better without
  paragraph-level ownership (§7).

---

## 5. Honest limits and risks

- **It cannot say whether the change MATTERS.** The marker means "the words moved",
  not "your newsletter is wrong". A typo fix in the script flags the same as a
  rewritten argument. The comparison view makes the difference obvious in one look,
  but the judgment is the writer's — by design (ADR 0004), and it should be said
  plainly in the ADR so nobody later "improves" it into a verdict.
- **Section split and merge in the script are imperfect.** Ids survive edits and
  reorder, but a script section split in two keeps one id and mints another: links
  follow the surviving id and read the moved half as "changed". Honest, visible,
  reconcilable in one gesture — but not a claim the studio tracks splits. Same for a
  merge. (Translations share this limit today.)
- **No push-back from the derived document to the script.** The flow is one-way; a
  brilliant line written in the newsletter travels to the script by hand. Figma's
  "push override to main" shows the two-way version exists; it is out of scope here
  because the script is the project's single source of truth (ADR 0029) and two-way
  sync doubles every failure mode for a gesture nobody has asked for.
- **The fingerprint reads the body text only, not formatting.** A bold added in the
  script with no word changed does not flag. Same limit as translations; stated, not
  hidden.
- **Old derived documents stay whole-document.** No retroactive links (§3, migration).
- **Performance**: the states are string equalities per linked section — micro-cost
  beside what every keystroke already does (`normaliseTextMarks` fingerprints every
  section today), and computed on view, not on keystroke. The later phase's read-time
  re-anchoring is quote-search per passage link, bounded by the handful of links a
  document carries, on the shipped grapheme-boundary cache (ADR 0131). The one real
  watch item: the script-side "Used in" list reads every project document's links —
  computed per Inspector open, on a project of at most a dozen documents. If a profile
  ever shows it hot, it memoises like any derived view.
- **Where it can be wrong**: if the writer independently retypes a section to exactly
  the script's current words, the studio will truthfully say "still the script's
  words" and offer the verbatim replace — a correct statement reached by an unusual
  road. Harmless, named for completeness.

---

## 6. Build phases — small committable units, in order

Each unit passes the whole gate and commits on its own; each carries its records in
the same commit (CLAUDE.md's commit rules). The owning ADR lands with phase 1 and the
later phases add dated sections to it.

**Phase 1 — core: the birth record and the pure states.**
`sectionLinks` on `StudioDocument` (residue-free); capture in
`deriveDocumentFromSource` and `promoteShortToDocument`; `linkedSectionState` (both
axes, §3); removal sweep when a derived section is deleted.
*Tests*: capture maps role-matched and body-slot sections correctly and skips
placeholders and the Short's hook; every state transition of both axes; residue-free
add/remove; deterministic under injected ids/timestamps (the file's own standard).

**Phase 2 — portability: `.ktb`, import re-keying, duplicate.**
Serialize/parse with strict shape validation; import re-keys both ends through the id
maps; `duplicateDocument` remaps; integrity function for the census `.ktb` validation
runs.
*Tests*: byte-faithful round-trip; pre-field archive validates unchanged; the
orphaned-keys test in the `ac2ec38` pattern; a duplicate's links point at the
duplicate's own sections.

**Phase 3 — the derived document's surface.**
The per-section marker (the Translations grid's shipped staleness chip pattern); the
Inspector's Script card: source name, then-versus-now reading pane (the shipped
two-version comparison pattern), Show in Script, Mark as caught up, and the verbatim
replace greyed-with-reason when it does not apply. No standing explainer sentences
(rows 39/45); names on hover via the shipped Tooltip.
*Tests*: marker only when stale; gestures write exactly what §3 says and nothing else;
replace disabled the keystroke after a rewrite; a11y and precedent-census obligations
(`precedents.test.ts` — the card cites the corpus entries for the chip and compare
patterns).

**Phase 4 — the script's side.**
"Used in" on the script section's Inspector, computed live; the Navigator's quiet
mark on a derived document with sections behind.
*Tests*: read-time truth (delete the newsletter, the list empties with nothing to
clean up); jump targets; no mark when in step.

**Phase 5 — exact passage links across documents (its own ADR, lifting ADR 0020).**
`scriptPassageLinks`; capture gesture from a selection; local-end re-anchoring in the
`updateSection` funnel; source-end read-time re-anchoring with opportunistic persist;
detach/repair surfaces per the Materials pattern; its own `.ktb`/duplicate/import
work, same obligations as phase 2.
*Tests*: the ADR 0020 suite's shape, cross-document; loud detach, never silent blank.

**Phase 6 — records reconciliation.**
ADR 0038 gains its dated owner-decision section (the "never anything that updates a
derived document" line is superseded by row 50's directive — the record moves to match
the owner, never the app back); rows 32/50 stamped; the whole-document lineage line
either keeps its save sentence or reads from section states (decided in phase 3's
walkthrough); Help updated.

---

## 7. What was weighed and not taken

- **The owner's literal suggestion — ids on paragraphs — diverged from, with this
  reason.** An id's job is to let something be *owned and found again*; the owner's
  goal needs change to be *owned* at some grain and *shown* at a fine grain. This
  design keeps ownership at the section (an identity the studio already keeps
  stable, ADR 0011) and gets the fine grain from kept text: because the fingerprint
  holds the exact words, the comparison localises change to the very words — finer
  than a paragraph id could. Persisted paragraph ids would also cost what nothing
  else here costs: the body is one plain string that every anchored record, `.ktb`,
  versions and both clocks read by offset, and paragraphs are re-derived from it on
  every open (`canvas/schema.ts`) — so ids would need either a new stored body shape
  (touching every substrate consumer) or a parallel id array kept true through every
  plain-text edit path (Find/Replace, take swaps, imports never see ProseMirror
  nodes). And across an independent rewrite, "same paragraph" stops being a fact: when
  one derived paragraph becomes three, an id must lie or die. The owner's rule (weigh
  my idea against the best answer) plus direction 17 is why the divergence is stated
  here rather than silently made.
- **Live transclusion / synced blocks** — refused again, on the landscape's converging
  evidence: automatic sync structurally requires giving up the writer's own copy
  (§G11's against-the-grain finding). Would delete the product's point.
- **Single-sourcing (MadCap-style conditions)** — the derived documents would become
  views of the script, not documents the writer owns; contradicts ADR 0038's opening
  promise, which row 50 did not touch.
- **Derive-at-export** — wrong axis; the writer's rewrite over time IS the product.
- **Automatic merge / three-way diff on pull** — a merge writes an arrangement of
  words nobody wrote; the verbatim-only replace is the most that is honest.
- **Two-way sync (push a derived line back to the script)** — real (Figma ships it
  upward as an explicit act), out of scope here; noted in §5 so it is a door, not an
  omission.
- **Storing a diff instead of the text** — a diff is against ONE pair of versions;
  keeping the words themselves answers every future comparison and survives the
  version cap (the same reasoning ADR 0038 used to store the version label beside
  the id).
- **A whole-project link table** (links as a project-level record rather than on the
  derived document) — would give a link a second home away from both its ends;
  document-owned records already ride Save, History, Trash, `.ktb` and duplication
  for free (the `translations` argument, verbatim).

---

*Design only — no app code, no tests, no commits from this pass. Evidence:
`research/derived-content-sync-models.md` (23 models), §G11 of
`build-wave-grounding-2026-08-27.md`, and the code as read on 2026-08-27:
`packages/core/src/document.ts`, `textRange.ts`, `derivedDocument.ts`,
`shortDocument.ts`, `translations.ts`, `ktb.ts`,
`apps/studio/src/pages/editor/canvas/schema.ts`.*

---

## 8. Build phases updated, 2026-08-29 — row 55's conditions folded in

The owner approved this model (register row 55) with three conditions, and the
session launcher's instruction was to fold them into the phase list before building.
Phases 1–6 above stand unchanged; three join them, and the sequence is stated here so
the gating lands before linked documents multiply:

- **Phase 2b — capability follows the format (row 55a), right after phase 2.** Every
  script-optimized surface visible or enabled on a Newsletter/Thread/Article document
  — the owner named Shorts derivation and video Packaging outright — gets its gate at
  an existing pack seam (`deliverableSetIds`, `timelineLanes`, `editorSurface`,
  `previewLenses`, `shipPresets`, or a new declared capability list if a leak fits no
  existing seam), always as DATA (ADR 0002, direction 14). A read-only leakage audit
  (dispatched 2026-08-29) produces the exact census — which surfaces are already
  gated, which leak, which seam carries each fix — and its report lands beside the
  gating unit's own record. Greyed-with-reason where the act is meaningful-but-absent,
  hidden where the whole surface is another format's (the studio's standing
  disabled-never-hidden rule applies per surface kind, as everywhere).
- **Phase 2c — the Short's own preview (row 55b).** A Short is a slice of the script
  and gets its OWN preview rather than inheriting the long-video one; a from-scratch
  Short keeps script-shaped features (it is a small script). Grounded on the
  `Format.previewLenses` seam the pack data already declares.
- **Phase 7 — per-written-format instrument sets (row 55c), its own later ADR.** What
  a Newsletter or Thread writer actually needs, from
  `research/newsletter-and-thread-tools.md`: the newsletter's several distinct
  metadata facts (subject line, preheader, from-identity, slug, social image — the
  same "several facts, not one" shape ADR 0024 gave video Packaging), the thread's
  platform-enforced lengths, each format's preview form. This is genuinely new
  surface area with its own grounding and lands after the link phases, not inside
  them.

Revised order from here: phase 2 (portability) → 2b (gating) → 3 (derived surface) →
4 (script's side) → 2c (Short preview) → 5 (passage links) → 6 (records
reconciliation) → 7 (instrument sets). Phase 1 shipped 2026-08-29 (ADR 0149).
