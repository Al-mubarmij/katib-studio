# ADR 0232 — Side by side

- **Status:** Accepted. Widened by ADR 0259 point 12 (2026-12-29): Side by side is two languages of one page as well as a campaign's alternatives, and two languages are written in there. The Decision below is as it now is.
- **Date:** 2026-09-11
- **Numbering:** 0232, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0231 (the live Message and the ones set aside — the record this
  reads), ADR 0223 §1 item 3 (C0 instrument 3), ADR 0137 (go there from anywhere: one
  press seam for every lens), ADR 0188 (the read lenses behind one chunk), ADR 0013 (the
  centre's budget of ten lenses, and the registry as the one wiring), ADR 0129 (a size row
  is raised with a measured number), ADR 0046, ADR 0039, ADR 0004, ADR 0222 §2, §3, §7, §8.
- **Answers:** roadmap C0 instrument 3, unit two of two. With it instrument 3 is whole.

## Context

A copywriter writes two or three whole alternatives from the same brief and hands over
one, and never hands one over bare: each carries a one-line reason for existing —
"straightforward, can feed into the SEO keyword" against "playful, with use of an
expression" (`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5, which
records the practice and no tool at all; the creative director's own cull is in the same
finding). ADR 0231 built the record — a job holds every alternative, one is live, the rest
can be set aside — and left the choice as a File-menu row acting on whichever document
happened to be open. That is the one place the choice cannot be judged: you choose between
things by looking at them together.

## Decision

### 0. One name, two things to stand beside each other

*Side by side*, in `View`, in the status bar, in the menu of a page and in Properties, is one
act: the open page and what belongs beside it.

- **A page with another language** (ADR 0259 point 12), in every project type: the two pages
  beside each other, English at the left and Arabic at the right, each part level with the
  other's part of the same role. The page is written in as always and a press in the other
  goes there, with the caret at the word pressed. It is the page itself, with room made in
  it, and no read lens: §§1 to 5 and §7 do not speak of it.
- **A campaign's Message, otherwise:** its alternatives, read and chosen between, which is the
  lens the rest of this Decision describes. On a Message that has another language the lens
  has a row of its own, *Alternatives side by side*, so neither takes the other's place.
- **Greyed** where a page has neither, with its reason (§6).

### 1. A seventh read lens, in the exclusive family

`view.lens.sideBySide`, **Side by side**, in `View`'s `lenses` group after Preview, no
shortcut — the rule Shorts, Coverage, the Teleprompter and Preview already state in the
registry: a lens reached for between passes, not one flipped mid-sentence. It is a lens
and not a project view because it is a way of READING what is already written, over the
same continuous page (ADR 0003): it joins `transitionReadLens`'s one seam, so turning it
on puts whichever other lens was up away, and it comes down the moment the writer goes
back to writing. The centre's budget is ten (ADR 0013); this is the seventh. A status-bar
chip beside the others drives the same state through the same press seam (ADR 0137), so
menu, palette and bar are three handles on one switch.

### 2. The translations grid is the form, and the ROLE is the alignment key

The form is the studio's own translations grid (`DeliverablesView.tsx`, whose own
precedent line cites the CAT/subtitle segment-pair grid): column heads, a banner row per
section spanning every column, one read-only cell per column under it — here generalised
from two columns to N through one custom property, and stacked to one column under 40rem
by the same container query at the same measure. The grounding
(`reference/c0-grounding-2026-09-11.md` §3) chose it because the Pair lens is not shipped;
`readLenses.ts` exported five.

The rows are the live Format's own `structureTemplate` slots, read through the Format and
never hard-coded, and a section lands in a row by its ROLE. Not by paragraph index, which
was the obvious alternative and is wrong: two alternatives written from one brief share
their roles and never their paragraph count, so index alignment would put a Proposition
beside a Pillar the moment one of them ran a sentence longer. A document with no section
in a role gets an empty cell and no coined sentence. Sections the template does not name
gather under one last banner, **Other sections**, which appears only when one exists.

### 3. The choice is a native radio in the column head

One `<input type="radio">` per column in one group named "In the hand-off", the document's
own title as each radio's label. A real input rather than a chip row or a menu-only act,
for the reason `patterns.test.ts` states: the browser brings arrow-key navigation and "3
of 3" with no code here to get wrong. Not menu-only, because the act's whole difficulty is
comparison — a row in a menu can only ever act on the document already open, which is the
gap this unit exists to close. Pressing one runs ADR 0231's `useDocumentInHandoff`, so ⌘Z
takes the choice back on the project ledger and nothing here is a second way to write the
same fact.

### 4. The one line of why, stored on the project record

One `<input dir="auto">` per column, labelled "Why this one", its accessible name carrying
the document's title. It is stored as `reasons: Record<documentId, string>` on ADR 0231's
own `liveDocument` key — beside the choice it explains, because it is a fact about which
document the job holds and not a line of the writing. One more pure helper,
`withDocumentReason`, residue-free at both grains: an emptied line deletes its entry, and
the last entry deleted takes the key with it, so the project ends byte-identical to one
that never carried a line. It writes through the project's own edit door, never stamps
`updatedAt`, and carries the coalesce key `handoff-reason:<id>` — the shape every typed
field in this studio uses, so a run of keystrokes about one document is one ⌘Z step and
the next document's line is its own.

### 5. Loading on demand, and the open document live

The job's other documents are summaries in the library, not sections in memory. The lens
reads them once when it opens and again only when the job's membership changes, copying
`PillarCarriersGroup`'s effect (the `alive` flag, `readDocument`, a document that fails to
load dropped rather than drawn as an empty column). The OPEN document's column comes from
`activeDocument`, so it is live as the writer types, with no fetch at all.

### 6. Availability is the project type's, in the sentence that already has a home

A page with another language has it whatever its type; any other page than a Message has it greyed. The alternatives are gated on `liveDocumentDeclared` — ADR 0231's `liveDocumentFormatId`, resolved through
`liveDocumentFormatFor`. A campaign names the Message as the document it hands off, so its
Messages are a set of alternatives; a video job names none and hands off every document it
holds, so there is no such set. Greyed with its reason, never hidden (ADR 0013), in the
menu and in the status bar and inside the overflow kebab.

The reason is now "Choose this document’s other language in Properties first.", since that is
what turns the row on in every type. As first built it was `NO_LIVE_DOCUMENT_WHY` — "This
kind of project hands off every document in it." — and **this is the one place the build did not do what the brief pinned.** The brief
pinned a fresh sentence, "This kind of project has one document to hand off.", which is
false of the kind of project that would read it: a video job hands off its Script, its
Shorts, its newsletter and its thread. The true sentence for this exact condition was
already written for ADR 0231's three File rows, and `commandFacts.ts`'s own head says why
it lives there: "a second surface reading the same fact must not spell it a second way."
Writing a second wording would have been a contradiction added rather than resolved
(ADR 0221 rule 8, ADR 0039).

### 7. What is out

No diff: two alternatives are not two versions of one text, and a word-level diff of
different writing is noise. No score, no ranking, no count of any kind (ADR 0004). No
colour carrying meaning (WCAG 1.4.1). No drag. No control for bringing a set-aside
document back — that is ADR 0231's menu row and the tree's right-click, and a second home
for it here would be a second way to write one fact. The set-aside ones are named in one
`w-meta` line under the grid and nothing more. The Cuts tray and Trash are untouched.

## Consequences

- The read-lenses chunk grew from **10.07 kB to 11.27 kB** gzipped, past its 11 kB row.
  Raised to **12 kB** on the measured number (ADR 0129), which leaves 0.73 kB of headroom
  — inside the band its neighbours keep (Help window 22.51/24, Hand-off surfaces 26.97/28)
  and the next whole kB, which is the shape every row in that file takes. No other row
  moved: every JS chunk 590.53 → 592.24 kB of 640, every CSS file 32.70 → 33.03 kB of 36.
- `ProseCanvas` takes one new prop and not two: the other five lenses carry an
  `on…Change` partner only so `pickSection` can leave the lens and drop the writer into
  the row they pressed, and this lens has no row to press.
- Help gains one facts row beside the other lenses. ADR 0013's own lens list now names the
  seven that ship (rewritten to the current state, ADR 0221 rule 3).

## Stated limits

- Walked on 2026-09-12 in a fresh tab at a narrow measure, two columns;
  `reference/side-by-side-walkthrough-2026-09-11.md` says what was seen and what still
  needs a real window: three columns, the arrow keys, a screen reader, the stacked layout,
  and the width of the why field, which was already tight at two columns.
- The one line of why has no history beyond ⌘Z: it is one string per document on the
  project record, and an older line is gone once a newer one is typed. Takes exist for the
  writing; nothing here is a Take.
- Under 40rem the columns stack, which is honest but is not reading side by side. On a
  phone this lens is a list of alternatives, one after another.
- Three alternatives fit a laptop's reading column; four or five will be narrow. No
  horizontal scroll and no column picker was built, because no evidence says how many a
  writer really keeps at once — the trade's own number is two to four (F5).

## History

- 2026-09-12, at merge, from the walkthrough. With one Message set aside the lens showed the one-document line ("Only one here so far. Write another…") beside the line naming the one set aside; the first now shows only when the job holds one Message in all. Walked on 2026-09-12 at a narrow measure; the walkthrough carries what was seen, and the three-column reading, the arrow keys, a screen reader and the stacked layout stay the reason a second look exists.
