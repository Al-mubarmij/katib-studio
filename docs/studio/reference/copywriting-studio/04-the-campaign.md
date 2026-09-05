# The Campaign — the first copywriting project type (spec, 2026-09-03)

_Part 4 of the copywriting studio's one solution ([`INDEX.md`](INDEX.md)), in the pattern
part 3 set: a type as data, part by part, each part naming the precedent it transcribes
and the shipped seam it reuses. Part 1 recommends this type; part 2 is where each
feature's seam is looked up; part 3 is the hand-off chapter, and the copy deck it
describes is what this type hands over._

_Written alongside the build rather than before it, which is the one place this page
departs from part 3's practice. The reason is on the record: an earlier spec was written
first, approved by nobody, and rejected on the day it was built
(`docs/_archive/2026-09-03/reference/copy-deck-project-type-spec-2026-09-03-REJECTED.md`).
What is written here is what unit 1 actually ships, with every claim about the studio
citing a file and a line, so the page cannot describe a thing the code does not do. The
decision itself is [ADR 0158](../../decisions/0158-the-campaign.md)._

## 1. Why a campaign and not a deck

The rejected spec made the DELIVERABLE the project. A copy deck is a folder you hand
someone; a project built around it is a document with sections, which is a text editor —
the owner's own ruling, and it was right.

A campaign is the WORK, and it has the shape the studio is already built for:

| | A YouTube video project | A Campaign |
|---|---|---|
| The one document | the Script | the Message |
| What is cut from it | a Short, a newsletter, a thread (ADR 0029) | an email, a thread, an article |
| Capped at one | the Script | the Message |
| The rest | uncapped | uncapped |
| Handed over as | the production packet | the copy deck |
| Published to | YouTube | nowhere |

That is the same shape in a different medium, which is why the studio's existing
mechanisms are not BORROWED for a campaign — they are the right ones, each for a
campaign's own reason. The one row that differs is the last, and it is the row that
exposed the two video assumptions (ADR 0158, "the two places").

It is also the unit copywriters are engaged for, and the unit the copy deck is made for
(`research/copywriting-deliverables-and-tools.md` §1). The deck is where it belongs: as
what a Campaign hands over.

## 2. The type, as data — unit 1

Everything in this section is pack data. No code knows what a campaign is.

**The type** — `packages/packs/src/projectTypes.ts:294`.

| Field | Value | Why |
|---|---|---|
| `id` | `project.campaign` | Never moves (ADR 0023 §2) |
| `label` | Campaign | Reserved in the vocabulary table (ADR 0039) |
| `documents` | one Message, landing | A campaign starts in its message, not in a blank page |
| `singleDocumentFormatIds` | `['format.message']` | One campaign, one message — ADR 0029's rule |
| `rootNodes` | brief, documents, materials | No packaging: copy is published to nowhere |
| `briefProfileId` | `brief.campaign` | §3 |
| `publishRecipeId` | `publish.campaign` | §5 |
| `packagingProfileId` | absent | The absence IS the declaration |
| `deliverablesProfileId` | absent | Ditto; see §6 |

**The Format** — `packages/packs/src/formats.ts:403`. A prose surface measured in words at
the cited reading pace (ADR 0042 §1), the same pace the Newsletter uses.

| Slot | Cap | Seeded | Transcribed from |
|---|---|---|---|
| Proposition | 1 | yes | The single-minded proposition — the one thing the campaign promises |
| Pillar | — | yes | The three-to-five ideas a campaign carries; a campaign with no pillars has not been thought about |
| Proof | — | no | A number, a result, or a customer's own words. Real proof is gathered, not started with |
| Boilerplate | 1 | no | The standing paragraph about the client, written once here rather than pasted into every asset (research §1's de-duplication convention) |

Its lanes are `threads`, `promises` and `takes`, each earning its place: `threads` is the
pillar lane doing its real job, so a campaign can be read pillar by pillar; `promises`
because a campaign's promise is made in one document and paid off in another (part 1 §2);
`takes` because every line was chosen over others (part 1 §6). No held beats, no curves, no
exposure — those are a script's.

**What is deliberately NOT a slot:** the mandatories. Part 1 §10 lists them among what a
campaign holds, and the BRIEF asks for them. One fact, one home (ADR 0013).

## 3. The brief — `packages/packs/src/briefProfiles.ts:169`

Six lines, in this order: **objective**, **key message**, **audience**, **call to action**,
**tone of voice**, **mandatories**.

Three are the video brief's own fields, word for word, with "video" read as "campaign" —
the same ids, the same questions, the same cited sources. The other three (objective, tone
of voice, mandatories) are exactly the canon fields `briefProfiles.ts`'s own header had
recorded as deliberately left OUT of the video brief. They arrive now for the production
kind whose front matter recaps precisely those three (research §1). The video's four
fields are untouched.

`promiseFieldId` is `key-message`, so the promise strip pins the campaign's one idea above
the work. There is no `storySpineFieldId`: a campaign has no spine.

**Left for later, and why:** awareness stage and sophistication level. Part 1 §8 wants
them and they are real; `BriefFieldShape` has no closed-choice shape yet, and inventing one
inside this unit would be a control designed by taste rather than transcribed (ADR 0046).
That seam is part 2 §5's.

## 4. What a Message is cut into — `formats.ts:445`

`repurposeTargets: ['format.newsletter', 'format.article', 'format.thread']` — the same
declaration seam a Video script uses (ADR 0038), so `File ▸ Add document ▸ Add document
from …` is exactly this list, and adding an asset kind is adding an id here.

The **search-ad set** and the **landing page**, which part 1 names as a campaign's first
two assets, are deliberately absent. An ad set is only real once its slots carry the
platform's published caps and its card is drawn; a landing page once its search-result row
and its fold are. Both need the destination-profile seam (part 2 §5, first) and the
`'chars'`/`hardCap` seam (part 2 §5, sixth). An id here with nothing behind it would be a
promise kept in the menu and broken on the page.

**The known wart:** the menu literal says "from Script". A writer making an email from a
Message will read the wrong word. It appears 35 times across 12 files, including
`MenuBar.tsx` and `MobileMenu.tsx`; fixing it is its own unit, deliberately not bundled
into this one.

## 5. The hand off — `packages/packs/src/publishRecipes.ts:427`

The recipe is labelled **Copy deck**, which is what part 3 describes and what the trade
hands over. Two folders:

| Folder | Holds | Nature |
|---|---|---|
| `01-copy-deck` | the copy — the Message and every asset, each a document to read | out |
| `02-working-notes` | the brief, the research, the comments | internal, declared and OFF |

One folder per document inside `01-copy-deck` (ADR 0037 §3), which is what makes one
recipe line a deck rather than a file. The Arabic overlay is
`publishRecipeVocab.ts:273`.

**Four deliberate omissions**, each recorded in the recipe's own comment: the `.docx` (the
packet engine writes text; `.docx` is bytes built in the app behind a lazy import, ADR
0143, and `File ▸ Export ▸ Microsoft Word` produces one); the designer's per-page notes
(they need the deliverables seam); the one-page hand-off summary; and the turnover presets.

The third is the one worth reading. `publish.deliverables.handoff` is the one-page HTML
summary ADR 0081 called format-neutral. Handed a Message it titles itself "editor
handoff", says "The script and everything derived from it", and appends a **Captions**
block built from the client's copy. That is a live defect wider than this type — every
Newsletter, Thread or Article handed off from a VIDEO job gets it too — so it is recorded
in ADR 0158 with its seam rather than fixed here, and **ADR 0156 is the unit that fixes
it**, on that seam, independently of this one.

## 6. What the type says by saying nothing

- **No packaging profile** → no Packaging node, and none of YouTube's published limits
  exist for a campaign.
- **No deliverables profile** → the video's profile carries a title, a description and a
  thumbnail to YouTube. A campaign publishes to nowhere. Making Hand off work without one
  is seam fix 1 in ADR 0158.
- **No spoken anything** → no teleprompter, no shot list, no caption draft, no Shorts, no
  spoken clock. None of that is written as a rule about campaigns: every one of those
  instruments already follows the FORMAT's own surface (ADR 0081, ADR 0149 phase 2b), so
  they gate themselves off. Pinned in `apps/studio/src/app/theCampaign.test.ts`.

## 7. The units after this one

Each gets its own spec line before it is built, and each is named here so it cannot be
lost by omission. Part 2 §5 holds the seam every one of them needs.

1. **Destination profiles for copy** — the search-ad set and the landing page as real
   assets, with their platforms' published caps. Needs the destination seam and the
   `'chars'`/`hardCap` seam.
2. **The designer's per-page notes** — the deck's most load-bearing convention (part 3),
   and what gives `01-copy-deck` a second file worth having.
3. **The version panel and what changed** — part 1 §7.
4. **Cross-project reuse** — part 1 §14, and one of the owner's open calls.

## 8. The owner's four calls — all four now answered

Part 1 ends with four calls. One was answered by the owner; the other three were DECIDED on
2026-09-05 under the same standing instruction, "you recommend and continue"
([ADR 0202](../../decisions/0202-the-copywriting-surfaces-road.md) §3, queued for overturn at
[`open-questions/A-waiting-on-the-owner.md`](../../open-questions/A-waiting-on-the-owner.md)
§A23). None of them blocked what unit 1 ships, and none is built on yet.

1. **Which pains and answers are in, out or later** — DECIDED 2026-09-05. All fourteen are in,
   none as a road row: nine are the shared core, five belong to one surface each, M15 stays
   out. Part 2 §7 holds the reasoning.
2. **Campaign first, or a different first type** — ANSWERED 2026-09-03. The owner asked for
   a recommendation and authorised building it; the recommendation is the Campaign, for
   §1's reason. Overturning it costs one pack file and one test file.
3. **Whether the Email type absorbs the Newsletter row** — DECIDED 2026-09-05: it does.
   Roadmap row 1 folds into the family's C3, and `format.newsletter` does not move. Unit 1
   took no position and needs no change: the Newsletter Format reused as a campaign asset is
   what C3 is built on.
   Answered a second time the same day, by the unit that built the sequence and before
   ADR 0202 had landed (ADR 0205, roadmap M13): **No.** The Newsletter Format already IS the
   studio's email surface — a `subject` slot, a `dek` its own comment names as the
   preheader, `export.email-html` and `export.plaintext`, and `deliverableSetIds` naming
   BOTH `publish.long-video` and `publish.campaign` (`formats.ts:216`) — so a second
   "Email" Format would be the same slots and the same export under a second name, which
   is one writer-facing word with two meanings and fails `vocabulary.test.ts` (ADR 0039).
   A sequence is several Newsletters in an order, and the Newsletter row stays the row that
   gives that one surface its own deliverable set and its paginated preview. Overturning it
   costs one line in `sequenceProfiles.ts`.
   The two agree that `format.newsletter` is the email surface and does not move; they
   differ only on the road's ROW, and the road as ADR 0202 cut it stands (C3 carries the
   sequence).
4. **Whether cross-project reuse and review states are decided now** — DECIDED 2026-09-05:
   not now. Reuse becomes C5's own first question, because C5 is the only surface that reads
   it; review states and the pre-launch panel stay out. Unit 4 in §7 above is that question,
   and it now has a row to hang on rather than a floating name.
