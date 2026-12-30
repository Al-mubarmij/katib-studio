# ADR 0231 — The live Message, and the ones set aside

- **Status:** Accepted
- **Date:** 2026-09-11
- **Numbering:** 0231, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0223 §1 item 3 (C0 instrument 3), ADR 0158 (the Campaign), ADR 0207
  (from-scratch documents as two declarations), ADR 0226 §4 (a project fact is written on
  a press and never stamps the writing), ADR 0194 (a Take is a section's alternative),
  ADR 0029 (one job, one document of its kind), ADR 0039, ADR 0011, ADR 0008 (a capability
  leaves by ADR, never by omission), ADR 0013, ADR 0221 rule 3, ADR 0222 §2, §3, §7, §8.
- **Supersedes:** ADR 0158's "one campaign holds one Message" line, rewritten there with a
  Status amendment.
- **Answers:** roadmap C0 instrument 3, unit one of two.

## Context

A copywriter lays down the named sequence before any prose, writes two or three whole
alternatives from the same brief, and culls to the one the client sees; the killed ones stay
(`research/copywriting-discovery-the-copywriters-day.md` F4,
`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5 and F13, mapped in
`reference/c0-grounding-2026-09-11.md` §3). A read-only pass over the code on 2026-09-11
settled three things before a line was written.

**The skeleton already ships.** A new Message opens on the Format's own named empty
sections: `document.ts:822` seeds one section per `structureTemplate` slot with
`seed !== false`, and `formats.ts` gives the Message a seeded Proposition and Pillar, with
Proof and Boilerplate `seed: false` for reasons written there. F4's own output — "a labelled
sequence of blocks, empty of prose" — is what a new Message already is, and
`theCampaign.test.ts` pins it. Nothing was built for it.

**The cap was doing two jobs.** `singleDocumentFormatIds` both greyed `File ▸ Add document`
and said which document the assets are cut from — the job plan's source (`EditorPage`) and
the reach card's `isSource` (`InspectorTab`). Lifting it alone would have left the findings
reading whichever Message sorted first and put every Message in the hand-off folder.

**A whole document does not go in the Cuts tray.** A `Cut` is one section under one document
id (`cutsStore.ts`); Trash already keeps a whole document losslessly (`trashStore.ts`) and
stays deletion. The cull is a mark on the project record.

## Decision

### 1. The skeleton is verified shipped, and nothing was built for it

Recorded here because ADR 0223 asked this build to verify it first. `theCampaign.test.ts`
pins `['Proposition', 'Pillar']` as a new Message's sections; a further role is added by hand
from the Inspector. The writer's own named sequence per job would move a fact out of the pack
into a document, which is the opposite direction from ADR 0002, and is not built.

### 2. The live fact is split from the cap, one level down from ADR 0039

`ProjectType` gains `liveDocumentFormatId`, and the Campaign declares `'format.message'`.
`'format.message'` leaves `singleDocumentFormatIds`, which the Campaign now omits entirely.
The two facts have one home each: what a job may hold at most one of, and which one of
several the whole job is read against. `liveDocumentFormatFor` is the one reader. The video
type's cap is untouched and `oneScript.test.ts` passes unchanged;
`liveDocument.test.ts` makes every registered type declare this or write down why not, and
refuses a type that reads the whole job (`jobObservations`) without naming its source.

**Checked before changing it** (ADR 0222 §2): `git blame` traces the Campaign's cap to
`ab2cfb7f` (ADR 0158), the job plan's source to `ed32e372` (ADR 0193) and the reach card to
`461038db` (ADR 0224) — all Claude commits in recorded units, so no owner set them by hand.

### 3. Which document is live is the PROJECT's record, and it is tolerant

`packages/core/src/project.ts` gains `PROJECT_LIVE_DOCUMENT_KEY = 'liveDocument'`, holding
`{ liveId?, setAsideIds? }` in the project's forward-compat `metadata` bag beside the type,
the name and the brief. `resolveLiveDocument` answers read-time, the way `resolveProjectBrief`
migrates: the stored id when that document still exists and still carries the Format,
otherwise the first document of the Format in the project's own order that is not set aside.
Where nothing is recorded and another document of the Format is made, the one in the hand-off is
recorded in the same act, so the new one never takes its place by where it stands (ADR 0259).
A project written before the key existed behaves exactly as it did, and deleting the key
undoes everything. The record is residue-free — bringing the last one back leaves no key —
so ⌘Z leaves nothing behind to prove the act happened.

### 4. A second Message is born blank, and the route is the one ADR 0207 built

`MESSAGE_FORMAT` declares `standaloneCreation: true` and `'format.message'` joins the
Campaign's `standaloneFormatIds`, so `File ▸ Add document ▸ Add a Message` goes live with no
code change in the row generator. It is deliberately NOT `repurposeTargets`: a route is an
alternative to the first Message's words, so seeding it from them would hand the writer the
words they are trying to disagree with. The Format's own flag no longer keeps a Message out
of a video's File menu — the TYPE's list does, which is the half ADR 0207 exists for.

### 5. Three acts, each named after what it does, and no new noun

"Route" is the practitioner's own word and is not free on screen (the tutorial's trade
routes, Help's "one route for everything"); "Take" already means a section-grain alternative
(ADR 0194); "Message" and "Campaign" are reserved rows in `vocabulary.test.ts`, homed in the
packs and Help. So no noun is coined. The File menu's document group gains
**Use this one in the hand-off**, **Set aside** and **Bring back**, all three acting on the
open document, all three resolved into the tree's document right-click menu by the parity
rule. Every sentence that has to name the document takes the word from pack data — the
Format's own label, carried on the command bridge — so a second live Format one day says its
own word with no change here.

Greyed and never hidden in every off state: "Only a Message goes in the hand-off.", "This one
is already in the hand-off.", "The one in the hand-off cannot be set aside.", "This one is
already set aside.", "This one is not set aside.", and — for a kind of project that declares
no live document — "This kind of project hands off every document in it.", which sits in
`commandFacts.ts` beside the three sentences of its own shape.

### 6. Set aside is a mark on the project, and it is neither a Cut nor Trash

A set-aside document stays in the project and in the tree, and says so in words: a `w-meta`
word after its title, through one new optional `TreeRow.standing`. The live one carries
"In the hand-off" the same way, and **only when the job holds more than one document of that
Format** — with one, the word would label what needs no label. No colour carries any of it
(WCAG 1.4.1, `PackagingView.tsx`'s rule, cited in ADR 0226 §3). The Cuts tray and Trash are
untouched: the refusal is recorded rather than left as an absence (ADR 0008).

### 7. The hand-off and the findings follow the live one

`publishScopeDocuments` drops every document of the live Format that is not the live one, and
every set-aside document; the job plan's source and the reach card's `isSource` read the
resolved live id. Hand off shows one Message. The Deliverables view, the copy deck and the
naming sheet are untouched.

### 8. Written on a press, on the shipped ledger

Both acts go through the project record's three doors in `StudioProvider`, the same ones the
brief and the read-back mark use, so ⌘Z takes each back and the store write never touches
`dirty` or `updatedAt`. ADR 0011's rule is about the manuscript; a fact about the job has
never been on that path (ADR 0226 §4).

## Consequences

- A campaign with two Messages and no assets has no job findings, because the reading needs a
  source and something cut from it. That is the reading's own rule, not a new one.
- The `.ktb` archive carries the record without a line of work: the project's `metadata` bag
  round-trips whole, and an id the import remaps is one `resolveLiveDocument` falls back from
  rather than one that breaks.
- Help gains one facts row on the Formats page. Nothing else in Help changed.

## Stated limits

- No side by side yet. Reading two alternatives against each other is ADR 0232's unit, and it
  builds on this seam.
- The choice is a menu row until that lens carries its radio, and there is no "why this one"
  line on a route — that is the same unit.
- Nothing has been seen in a browser;
  `reference/live-message-walkthrough-2026-09-11.md` says what still needs running.
- F5 against F13 stays unresolved, on purpose: the studio holds every alternative and never
  decides which the client should see.

## History

- 2026-09-12, at merge, from the walkthrough. The standing word on a tree row was cut to "In the…" beside a long title at the dock's width, because the qualifier span gives way before the title. A standing word now never shrinks (`pt-standing`); the title truncates instead. Walked on 2026-09-12; the walkthrough carries what was seen, and steps 19 to 21 stay the reason a second look exists.
- 2026-12-30, ADR 0243 point 8. The name keeps its room now, and a standing word beside it is read whole or is not shown.
