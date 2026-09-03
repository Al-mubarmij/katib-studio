# ADR 0155 — The copy deck: the studio's second production kind, and its first that is not a video

- **Status:** **PROPOSED — built and green, NOT adopted.** Read the next paragraph before
  anything else in this file.
- **Date:** 2026-09-03
- **Authority: none, and that is the point.** This was built against
  `reference/copy-deck-project-type-spec-2026-09-03.md`, which the owner **rejected and
  archived on the same day** — the spec now sits at
  `docs/_archive/2026-09-03/reference/copy-deck-project-type-spec-2026-09-03-REJECTED.md`
  and the ruling is recorded in commit `948e9ab`: *"The first spec copied the video type's
  skeleton: a brief plus a prose document plus a hand-off folder. The owner ruled that is a
  text editor, not a studio, and that nothing from the video type carries over by
  assumption."* That is an exact description of what this ADR records. The live direction is
  [`reference/copywriting-studio/INDEX.md`](../reference/copywriting-studio/INDEX.md), whose
  part 1 recommends the **Campaign** as the first type and leaves four calls open for the
  owner, with nothing to be built until they are answered.

  This file is kept, unadopted, for one reason: two of the changes it carries are true
  whatever the first non-video type turns out to be (see "The two places the studio really
  did assume a video" below), and one finding — the hand-off page captioning a document that
  will never be spoken — is a live defect nobody had recorded. Everything else here is a
  design against a rejected premise, and the owner's decision on the Campaign supersedes it
  in full.
- **Grounding:** [`research/copywriting-deliverables-and-tools.md`](../research/copywriting-deliverables-and-tools.md)
  (discovery pass, checked 2026-09-03 — three practitioner sources agreeing on the copy
  deck's structure; §3's Arabic finding is why the Arabic overlay says what it says).
- **Builds on:** ADR 0023 (project types as data, and the lossless-migration rule),
  ADR 0002 (packs and formats are data; capability follows the pack), ADR 0026 (the brief
  as a profile), ADR 0027 (the hand-off recipe), ADR 0021 (the packet engine and its
  deliverable sets), ADR 0029 (one job, one document of its kind), ADR 0039 (one word, one
  thing), ADR 0081 and ADR 0149 phase 2b (a capability follows the FORMAT, not the studio).

## The decision, in one sentence

The studio's second production kind is the **copy deck** — every piece of copy for one
client project in one document, handed over to be approved and built from — and it ships as
pack DATA alone, so the only code that changed is the two places that had quietly assumed
every project is a video.

## Why the copy deck, and not another non-video type

The engagement unit and the hand-off unit are different sizes, and the research settles
both. A copywriter is engaged per project — a website, a campaign, one asset — and what
they physically hand over at the end is one document called a copy deck: a single file
holding every piece of copy for that project, laid out so the client can approve it and the
designer can implement it without asking what goes where. Three independent practitioner
sources converge on this and on the deck's own parts (research §1).

That makes the copy deck the smallest honest first type of the Copywriting family, and it
makes most of the family's other members **sections of a deck** rather than separate
projects: a campaign's deck holds its ads, its emails, its landing page. The members that
need a surface of their own — ad-slot matrices, naming galleries, email sequences, brand
voice — each get their own discovery pass and their own spec, and are named in the spec
page's §4 so they cannot be lost by omission.

## What shipped — unit 1, all of it data

- **`COPY_DECK_PROJECT_TYPE`** (`packages/packs/src/projectTypes.ts`) — id
  `project.copy-deck`, label **Copy deck**. One landing document; `brief`, `documents` and
  `materials` at the root; `singleDocumentFormatIds` so one client job holds one deck, the
  same rule that gives a video project one script (ADR 0029).
- **`COPY_DECK_FORMAT`** (`formats.ts`) — a prose surface, measured in words, at the cited
  reading pace (ADR 0042 §1). Four slots, each transcribed from the sources rather than
  composed: **Style notes**, **Common elements**, **Straplines** (`seed: false`) and
  **Page**. Its lane is `takes` and nothing else; its ship presets are Word and PDF.
- **`COPY_DECK_BRIEF_PROFILE`** (`briefProfiles.ts`) — six lines. Three are the video
  brief's own, word for word; the other three are **objective**, **tone of voice** and
  **mandatories** — precisely the canon fields that file's own header recorded as
  deliberately left out of the video brief, arriving now for the production kind whose
  front matter recaps exactly those three. The video's four fields are untouched.
- **`COPY_DECK_PUBLISH_RECIPE`** (`publishRecipes.ts`), its Arabic overlay
  (`publishRecipeVocab.ts`) and its registration as a deliverable set (`deliverables.ts`)
  — two folders: the deck, and the writer's own material named and OFF.
- **Registration** (`registry.ts`) — the Format and the type, each one line. `File ▸ New
  project` grew its second row with no code that knows what a copy deck is.

## What it declares by NOT declaring it

Three absences carry as much of the design as the declarations, and each one is the proof
that a video assumption never leaked:

- **No packaging profile.** Nobody uploads a copy deck anywhere, so it has no destination,
  so it shows no Packaging node and none of YouTube's published limits exist for it.
- **No spoken anything.** No teleprompter, no shot list, no caption draft, no Shorts, no
  spoken clock — and none of that is written as a rule about copy decks. Every one of those
  instruments already followed the FORMAT's own surface and declared capabilities
  (ADR 0081, ADR 0149 phase 2b), so they gate themselves off. That is what the unit set out
  to test, and it held.
- **No deliverables profile yet.** The designer's per-page notes are the deck's most
  load-bearing convention and they are unit 2's whole subject. The type declares the node's
  position and nothing behind it, which draws no row.

## The two places the studio really did assume a video

Both were found by building, not by reading, and both are fixed at the seam rather than
per-instance:

1. **Hand off required a deliverables profile it never used.** `EditorPage.tsx` rendered
   `PublishView` only when the project type declared a recipe **and** a deliverables
   profile, so a copy-deck project pressing Hand off landed on the empty project-node
   placeholder. What a folder holds is the RECIPE's business; the gate now asks for the
   recipe. `PublishView`'s own prop is nullable, and the delivery-language picker — whose
   option list happens to live on the deliverables profile — simply has no options, which
   is the behaviour every packet had before ADR 0102 added the picker.
2. **`exportLabelsFor` could not be handed "no deliverables".** It now answers that case
   with the ABSENCE — empty headings, ids resolving to themselves — rather than borrowing
   another production kind's words. Its own comment states the limit plainly: a recipe that
   named a deliverable artifact while declaring no vocabulary would produce a visibly blank
   heading, and making that unreachable is roadmap row 5's guard, not a default hidden in a
   bridge function.

## Where this departed from the rejected spec page, and why

**The one-page hand off is not in unit 1's folder.** The spec named two out-files:
`copy-deck.md` and `copy-deck.html` (`publish.deliverables.handoff`, called format-neutral
by ADR 0081). Building it disproved that for this production kind. Handed a copy deck, that
page titles itself "editor handoff", says "The script and everything derived from it", and
appends a **Captions** block built from the client's copy — a video artifact derived from a
document that will never be spoken. So the deck's folder is the deck, which is also exactly
what the trade hands over, and the page waits for unit 2 to give it something of the deck's
own to show, with chrome that says what it is.

The caption leak itself is **not fixed here and not ignored**: it reaches every non-spoken
document in a video job today — a Newsletter, Thread or Article handed off from a video
project gets a Captions block built from prose that nobody will read aloud — which is a
wider defect than one recipe, and it survives this ADR being superseded. It belongs to
whichever unit next touches `editorHandoffHtml`; the seam is `publish.ts`'s serializer,
where the Format (and so `isSpokenSurface`) is already in scope.

**The three owner calls (spec §6) were taken as the spec recommended**, and each is cheap
to overturn — a label, a recipe line, a `seed` flag:

1. **The name** is "Copy deck" for both the type and the document. The trade's own word for
   the artifact; the type is the job it is made for.
2. **The Word file** is not inside the folder. The packet engine writes text and `.docx` is
   bytes built in the app behind a lazy import (ADR 0143); File ▸ Export ▸ Microsoft Word
   produces one. Putting it in the folder is unit 3's question.
3. **The first page** is seeded: a new deck starts with Style notes, Common elements and one
   Page, so it is never a blank canvas. Straplines is the one slot a writer gives.

## Guards this unit answered

- **Vocabulary (ADR 0039).** Two new rows: `copy deck` (the two-word phrase only — bare
  "copy" stays the ordinary English word the studio already uses for "Download a copy") and
  `strapline`. Both were checked free of a second sense before the row was written.
  **"Page" is deliberately NOT reserved**, and that is a decision: it is an ordinary English
  word already doing ordinary work across Help and the hand-off page, and the reserved table
  is for product nouns with a real second-meaning risk. A ban on it would refuse hundreds of
  correct uses.
- **Precedents (ADR 0046 addendum).** Unit 1 adds no writer-facing surface file, only data,
  so the census is unchanged.
- **Deliverable sets.** `productionPacketFoundation.test.ts` moves from "there is exactly
  one set" to "one per production kind, and each Format names its own" — the assertion the
  roadmap predicted would have to move.
- **New tests.** `apps/studio/src/app/theCopyDeck.test.ts` — the type out of data alone, its
  own hand-off folder assembled with nothing refused, and every video instrument staying
  away by its own rule. `LibraryFrontDoor.test.tsx` now exercises the front door's
  type-MENU branch, which two offered kinds made the real one, and makes a project of every
  offered kind rather than only the first.

## The honest limits

- **The Arabic is a first pass and is flagged as one.** The video recipe's terms were
  transcribed from a corpus entry written for that purpose; no equivalent exists for
  copywriting, and the research found no settled MENA trade term for "copy deck" at all. The
  overlay's literal compositions are marked ⚠ where that is what they are, and the entry
  names stay English where no plain term covers them. Owner verification before any real
  Arabic delivery, exactly as ADR 0101/0102 require.
- **A deck is not yet something the studio helps you WRITE differently.** Unit 1 gives the
  copy deck a project, a shape, a brief and a hand off. The per-page notes (unit 2), the
  version panel (unit 3) and the platform character limits (unit 4) are what make it a
  copywriter's tool rather than a well-shaped document.
- **No walkthrough in a browser.** The suite covers the data and the packet; a human still
  has to make a copy deck in a fresh tab and read it. That look is the walkthrough's job and
  it has not happened.
