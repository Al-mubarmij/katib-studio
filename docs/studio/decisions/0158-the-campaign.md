# ADR 0158 — The Campaign: the studio's second production kind, and its first that is not a video

- **Status:** Accepted (unit 1). Built, gated, and offered from `File ▸ New project`. **Amended by ADR 0231 (2026-09-11):** a campaign holds as many Messages as the writer writes — the trade sends at least two directions from one strategy and culls to one — so `singleDocumentFormatIds` is gone from this type and what it was carrying is declared on its own as `liveDocumentFormatId: 'format.message'`: exactly one Message is live, the assets are read against that one, and that one is what the deck hands over. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- **Date:** 2026-09-03
- **Authority:** the owner's direction of 2026-09-03 — the road starts with the Copywriting
  family (OPEN-QUESTIONS §A20) — and
  [`reference/copywriting-studio/INDEX.md`](../reference/copywriting-studio/INDEX.md),
  whose part 1 recommends the **Campaign** as the first type. The owner's answer, in this
  thread, was to recommend and continue; the Campaign is the recommendation, and part 4
  ([`reference/copywriting-studio/04-the-campaign.md`](../reference/copywriting-studio/04-the-campaign.md))
  is its spec, written in the same pattern part 3 set.
- **Supersedes a false start.** An earlier version of this file recorded a **copy deck
  project type**, built against `copy-deck-project-type-spec-2026-09-03.md` — a spec the
  owner rejected and archived the same day (`948e9ab`, now at
  `docs/_archive/2026-09-03/reference/copy-deck-project-type-spec-2026-09-03-REJECTED.md`):
  *"The first spec copied the video type's skeleton: a brief plus a prose document plus a
  hand-off folder. The owner ruled that is a text editor, not a studio, and that nothing
  from the video type carries over by assumption."* That build is on the branch's history at
  `5768ce6`, marked PROPOSED and never adopted. Three things it found survive it and are
  carried below unchanged: the two seam fixes, and the caption leak. Everything else was a
  design against a rejected premise and is gone.
- **Grounding:** [`research/copywriting-deliverables-and-tools.md`](../research/copywriting-deliverables-and-tools.md)
  and [`research/copywriting-studio-features.md`](../research/copywriting-studio-features.md)
  (discovery passes, checked 2026-09-03), read through
  [`reference/copywriting-studio/`](../reference/copywriting-studio/INDEX.md) parts 1–3.
- **Builds on:** ADR 0023 (project types as data, and the lossless-migration rule),
  ADR 0002 (packs and formats are data; capability follows the pack), ADR 0026 (the brief
  as a profile), ADR 0027 (the hand-off recipe), ADR 0021 (the packet engine and its
  deliverable sets), ADR 0029 (one job, one document of its kind), ADR 0038 (a Format
  declares what it is cut into), ADR 0039 (one word, one thing), ADR 0081 and ADR 0149
  phase 2b (a capability follows the FORMAT, not the studio).

## The decision, in one sentence

The studio's second production kind is the **Campaign** — one message, and every asset cut
from it, handed over as one copy deck — and it ships as pack DATA alone, so the only code
that changed is the two places that had quietly assumed every project is a video.

## Why the Campaign, and not another non-video type

The rejected spec's mistake was structural, not cosmetic: it made the DELIVERABLE the
project. A copy deck is a folder you hand someone. Building the studio around it gives you
a document with sections — which is a text editor, exactly as the owner said.

A campaign is the WORK. It has the shape the studio is already built for. A video project
is one script plus everything cut from it (ADR 0029): a Short, a newsletter version, a
thread. A campaign is one message plus everything cut from it: an email, a thread, an
article. Same shape, different medium — which means the studio's existing mechanisms are
not borrowed for it, they are the right ones. The derivation seam (ADR 0038), the promise
strip, the pillar lane, the one-document-of-its-kind rule: each earns its place in a
campaign for a campaign's own reason, not because a video had one.

It is also the unit copywriters are actually engaged for, and the unit the copy deck is
made for (`research/copywriting-deliverables-and-tools.md` §1). The deck is what a Campaign
HANDS OVER, which is where it belongs: `publish.campaign`'s label is "Copy deck".

## What shipped — unit 1, all of it data

- **`CAMPAIGN_PROJECT_TYPE`** (`packages/packs/src/projectTypes.ts`) — id
  `project.campaign`, label **Campaign**. One landing Message; `brief`, `documents` and
  `materials` at the root; `liveDocumentFormatId: 'format.message'` since ADR 0231, so a
  campaign holds every Message its writer writes and hands exactly one of them over. It read
  `singleDocumentFormatIds: ['format.message']` until then — one Message per campaign, the
  rule that gives a video project one script (ADR 0029). The ASSETS were never capped: that
  is what makes it a campaign rather than a document.
- **`MESSAGE_FORMAT`** (`formats.ts`) — the Format a campaign is written in. A prose
  surface, measured in words, at the cited reading pace (ADR 0042 §1). Four slots, the
  message hierarchy's own parts: **Proposition** (`max: 1`), **Pillar** (repeatable,
  seeded), **Proof** and **Boilerplate** (both `seed: false`). Lanes `threads`, `promises`
  and `takes`, each for a campaign's own reason. Ship presets Word and PDF, because a Word
  file is what the trade hands over.
- **`CAMPAIGN_BRIEF_PROFILE`** (`briefProfiles.ts`) — six lines. Three are the video
  brief's own, word for word, with "video" read as "campaign"; the other three are
  **objective**, **tone of voice** and **mandatories** — precisely the canon fields that
  file's own header had recorded as deliberately left out of the video brief. The video's
  four fields are untouched.
- **`CAMPAIGN_PUBLISH_RECIPE`** (`publishRecipes.ts`), labelled **Copy deck**, its Arabic
  overlay (`publishRecipeVocab.ts`) and its registration as a deliverable set
  (`deliverables.ts`) — two folders: the deck, and the writer's own material named and OFF.
  One folder per document inside it, which is what makes one recipe line a deck rather than
  a file (ADR 0037 §3).
- **Two-set Formats.** Newsletter, Thread and Article now declare
  `['publish.long-video', 'publish.campaign']` — the first Formats in the studio to belong
  to two job kinds. They are cut from a script in a video project and from a Message in a
  campaign, and the engine requires the document's own Format to vouch for the set being
  assembled (ADR 0021), so both ids have to be there or Hand off refuses the folder.
- **Registration** (`registry.ts`) — the Format and the type, each one line. `File ▸ New
  project` grew its second row with no code that knows what a campaign is.

## What it declares by NOT declaring it

Three absences carry as much of the design as the declarations, and each is the proof that
a video assumption never leaked:

- **No packaging profile.** Copy is not published to a platform, so a campaign has no
  destination, so it shows no Packaging node and none of YouTube's published limits exist
  for it.
- **No spoken instruments.** No teleprompter, no shot list, no caption draft, no Shorts —
  and none of that is written as a rule about campaigns. Every one of those already
  followed the FORMAT's own surface and declared capabilities (ADR 0081, ADR 0149 phase
  2b), so they gate themselves off. That is what the unit set out to test, and it held.

  **The clocks are the exception, and the walkthrough caught it.** The Inspector and the
  status bar do show a Message a speaking figure and a Runtime target. That gate is
  `lengthUnit === 'run-min'`, not the spoken surface, so the Article has shown the same
  thing all along — it is a real gap in the same family, pre-dating this unit, and it is
  written up under "The honest limits" rather than claimed away here.
- **No deliverables profile.** The video's profile exists to carry a title, a description
  and a thumbnail to YouTube. A campaign publishes to nowhere, so the field is absent
  rather than empty — and making Hand off work without one is the first seam fix below.

## The two places the studio really did assume a video

Both were found by building, not by reading; both were found by the rejected copy-deck
build and are true of any non-video type; both are fixed at the seam rather than
per-instance.

1. **Hand off required a deliverables profile it never used.** `EditorPage.tsx` rendered
   `PublishView` only when the project type declared a recipe **and** a deliverables
   profile, so a campaign pressing Hand off landed on the empty project-node placeholder.
   What a folder holds is the RECIPE's business; the gate now asks for the recipe.
   `PublishView`'s own prop is nullable, and the delivery-language picker — whose option
   list happens to live on the deliverables profile — simply has no options, which is the
   behaviour every packet had before ADR 0102 added the picker.
2. **`exportLabelsFor` could not be handed "no deliverables".** It now answers that case
   with the ABSENCE — empty headings, ids resolving to themselves — rather than borrowing
   another production kind's words. Its own comment states the limit plainly: a recipe that
   named a deliverable artifact while declaring no vocabulary would produce a visibly blank
   heading, and making that unreachable is roadmap row 5's guard, not a default hidden in a
   bridge function.

## The one-page hand off is not in the campaign's folder, and why

The video recipe writes `publish.deliverables.handoff` — a one-page HTML summary ADR 0081
called format-neutral. Building against it disproved that. Handed a Message, the page titles
itself "editor handoff", says "The script and everything derived from it", and appends a
**Captions** block built from the client's copy — a video artifact derived from a document
that will never be spoken. So a campaign's folder is the copy itself, which is also exactly
what the trade hands over.

The caption leak is **not fixed here and not ignored**: it reaches every non-spoken document
in a video job today — a Newsletter, Thread or Article handed off from a video project gets
a Captions block built from prose nobody will read aloud — which is wider than one recipe.
It belongs to whichever unit next touches `editorHandoffHtml`; the seam is `publish.ts`'s
serializer, where the Format (and so `isSpokenSurface`) is already in scope. **That unit
exists**: ADR 0156 takes it up, supersedes ADR 0081's own "captions are format-neutral"
line, and gates all four derivations on `isSpokenSurface`. It landed independently of this
one and neither depends on the other.

## The calls taken, each cheap to overturn

1. **The names.** The type is **Campaign**; the Format is **Message**; the deliverable is
   the **copy deck**. Three words for three things, which is what the vocabulary table
   exists to keep true. The type is not called "Copy deck" because a deck is what you hand
   over, not what you make.
2. **The first two assets are Newsletter, Thread and Article** — the written Formats the
   studio already ships and has already grounded. The **search-ad set** and the **landing
   page**, which part 1 names as a campaign's most common assets, are deliberately absent:
   an ad set is only real once its slots carry the platform's published caps, and a landing
   page once its search-result row and its fold are, and both need the destination-profile
   seam (part 2 §5) and the `'chars'`/`hardCap` seam. An id with nothing behind it would be
   a promise kept in the menu and broken on the page.
3. **The Word file is not inside the folder.** The packet engine writes text; `.docx` is
   bytes built in the app behind a lazy import (ADR 0143), and `File ▸ Export ▸ Microsoft
   Word` produces one. Putting it in the folder is a later unit's question.
4. **Mandatories live in the brief, not in the Message.** One fact, one home (ADR 0013). A
   Message slot for them would be a second place to keep in step.

## Guards this unit answered

- **Vocabulary (ADR 0039).** Three rows: **`campaign`** and **`message`**, both the Thread
  shape — the word has one writer-facing meaning, and the row says where it may be written
  — and **`copy deck`**, the two-word phrase only. All three were checked free of a second
  sense before the row was written, by parsing every writer-facing string and JSX text node
  in `apps/studio/src` and `packages`; the only hits were the packs and the Help page.
  `message` is the one worth reading: it is among the most common identifiers in the
  codebase (`err.message`, a check's `message`), and NONE of those reaches a writer — the
  guard parses rather than greps. The near collision the row refuses is the brief's "The
  one idea" field ever being relabelled "Key message", which would put two Messages on one
  screen: the Thread/Threads failure again.
  **"Page" is deliberately NOT reserved**, and that is a decision: it is an ordinary
  English word already doing ordinary work across Help and the hand-off page, and the
  reserved table is for product nouns with a real second-meaning risk.
- **Precedents (ADR 0046 addendum).** Unit 1 adds no writer-facing surface file, only data,
  so the census is unchanged.
- **Deliverable sets.** `productionPacketFoundation.test.ts` moves from "there is exactly
  one set" to a per-Format TABLE of which sets each declares — the assertion the roadmap
  predicted would have to move, and now with no fallback, so a Format the table does not
  name fails rather than quietly inheriting the video's set.
- **New tests.** `apps/studio/src/app/theCampaign.test.ts` — the type out of data alone,
  the derivation seam, its own hand-off folder assembled with nothing refused, and every
  video instrument staying away by its own rule. `LibraryFrontDoor.test.tsx` now exercises
  the front door's type-MENU branch, which two offered kinds made the real one, and makes a
  project of every offered kind rather than only the first.

## The honest limits

- **The Arabic is a first pass and is flagged as one.** The video recipe's terms were
  transcribed from a corpus entry written for that purpose; no equivalent exists for
  copywriting, and the research found no settled MENA trade term for "copy deck" at all.
  The overlay's literal compositions are marked ⚠ where that is what they are. Owner
  verification before any real Arabic delivery, exactly as ADR 0101/0102 require.
- **`File ▸ Add document from Script`.** A campaign derives its assets through the seam
  that word is baked into: a writer making an email from a Message will read "from Script".
  The literal appears 35 times across 12 files, including `MenuBar.tsx` and
  `MobileMenu.tsx`; fixing it is its own unit, deliberately not bundled here (CLAUDE.md's
  one-change-at-a-time rule).
- **A campaign is not yet something the studio helps you WRITE differently.** Unit 1 gives
  it a project, a shape, a brief, a derivation seam and a hand off. The per-asset
  destination profiles, the character caps, the version panel and the ad-set surfaces are
  what will make it a copywriter's tool rather than a well-shaped document; part 2 §5 names
  the seams each needs.
- **The browser walkthrough happened, and one thing came back.** A campaign was made in a
  fresh browser at `localhost:5175` on 2026-09-03: `File ▸ New project` offers two rows,
  the Campaign opens on a seeded Message with the four roles in the Role select, the tree
  carries Brief, Documents, Materials and Hand off and NO Packaging, and Hand off renders
  the copy deck in its own words — `01-copy-deck/` with the copy, `02-working-notes/` with
  the brief, research and comments each marked "yours — off unless you say so" — down to
  "Make the folder". No delivery-language picker appears, which is the designed
  consequence of a null deliverables profile. No console or page errors.

  What it found: the Inspector's Document panel and the status bar show a Message a
  **speaking clock** ("Speaking ≈ 0 min", "Speaking at 150 words a minute — the Format's
  clock") and a **Runtime target**. Nobody speaks a Message. This is NOT a Campaign
  regression: the status bar prints Reading alone only for a `run-min` Format
  (`EditorPage.tsx`'s two-clocks comment, ADR 0015/0042 §4), so the Article
  (`lengthUnit: 'words'`, the same as the Message) has shown exactly this all along. It is
  the same class of leak as the caption one — format-true reasoning never applied to the
  clocks — and it is recorded here rather than fixed, because it belongs to every written
  Format and not to this unit.
- **Still no human look.** The walkthrough above was driven by a script reading the real
  rendered page. A person still has to judge whether a campaign FEELS right, which is a
  different question from whether it renders.
