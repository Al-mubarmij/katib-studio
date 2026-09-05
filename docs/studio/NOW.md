# NOW — where this is going, where it stands, what is next

> The one file every session reads first. The session hook prints §1 to §3 at start.
> §1 is the owner's text: a session never edits it. §2 and §3 are kept true by whoever
> lands a unit, in the same commit. Everything else lives in the ADRs and is found from
> the code, not read at start. The size guard is `records.test.ts` (ADR 0109); the shape
> is ADR 0154.

## 1. The destination

_Assembled 2026-09-02 from the owner's own statements: the Charter (2026-08-12), the live
site's opening line (approved 2026-08-31), and the owner directives recorded in CLAUDE.md.
The owner corrects this text. Nobody else changes it._

Katib Studio is a bilingual, multi-format writing studio. A writer who works in Arabic,
English, or both starts from a brief and raw material, writes on one continuous page, and
the studio derives everything the work needs from the writing itself: the other formats of
the same piece, its structure and timing, and the package the next person needs to take it
on. Each project type ends where its writing's job ends. It feels like software people
already know how to use. Nothing is invented and nothing is scored; craft aids, and any AI
if it ever comes, stay optional, pulled by the writer, after the writing. The work stays on
the writer's own machine.

It is for a broad audience of creators, not for one person. The YouTube video is the first
project type and the proof, never the product. The Charter names the formats: long video,
short, newsletter, social thread, article, and more. The studio is the studio when a writer
can start any of those as its own project, in either language, on a desk or a phone, and
hand it off with that type's own deliverables. The public site is the proof of the craft
and says exactly this. Real creators using it is the destination.

## 2. Where the studio stands against it (2026-09-03)

| Named in the Charter | Format as data | Own project type | Own hand-off deliverables |
|---|---|---|---|
| Long video | yes | yes, "YouTube video" | yes |
| Short | yes | no; a document inside a video project (ADR 0135) | the video's, less Shorts to cut |
| Newsletter | yes | no; derived from a script OR a Message | Translations and Hand off only (ADR 0169) |
| Social thread | yes | no; derived from a script OR a Message | Translations and Hand off only (ADR 0169) |
| Article | yes | no; derived from a script OR a Message | Translations and Hand off only (ADR 0169) |
| Campaign (Message) | yes | yes, "Campaign" (ADR 0158) | yes, the copy deck |

Until 2026-09-04 the last column read "borrows the video's" for the bottom three, and it was
literal: a Newsletter document showed the shot list, on-screen text, quote cards, captions,
the pronunciation guide, the teaser, YouTube packaging, a speaking figure and a runtime
target, because those hung off the project type. ADR 0169 moved the declaration to the
Format, so a capability is offered when what it needs and what the Format is meet. And
since ADR 0158 those three Formats name TWO sets, `publish.long-video` and
`publish.campaign`, so the same document hands off under whichever job it sits in.

The Campaign is the studio's second production kind and the first that is not a video:
unit 1 landed 2026-09-03 as pack data alone, and the three written formats became the
first to belong to two job kinds. On 2026-09-04 it stopped being only a Message document:
the writing checks gained a reading of the whole JOB (ADR 0193), so a pillar no asset
carries, a promise made in one document that no other keeps, and a claim cut from no proof
are named in Findings beside the filler words. Which readings a job runs is
`ProjectType.jobObservations`, and which slots hold its lanes and its proof is the source
Format's `laneRole` and `proofRole` — so a second type gets them by declaring them and the
video type gets none by omission. Its deck grew up the same day (roadmap M12, ADR 0195):
the writer's **note for the next person** now travels inside the deck under its own
section, the report before hand off says what the deck is **missing** — an empty section,
a Format part with no section, a named brief line left empty, a promise never paid off,
none of it refusing anything — and the folder goes out as one of three **packs**, the
developer's carrying the copy as keyed strings. The rest of the Copywriting family (naming, ad
variants, microcopy, sales page, email sequence, brand coherence) is researched and
specified but not built — `reference/copywriting-studio/` parts 1–4, with part 4 §7
naming the units after this one. The first mechanism of that family landed 2026-09-04
(ADR 0194, roadmap M6): a version now carries the writer's own name for it and the reason
it exists, the Memory panel draws from the slot in hand rather than only from other
pieces, and the deck prints the options considered — the versions the writer explained,
and only those. It also settled by evidence what the row had guessed: no tool in four
families offers a closed list of headline "kinds", so the studio ships a name and refuses
the picker. Also short of the destination: the UI chrome is English only (Arabic UI, `FR-U216`, not
built); the phone shell lacks its keyboard unit, which needs a real Android device (ADR
0110 row 6b); the site's Arabic pages are not written; nobody outside the owner uses it yet.

Arabic as a writer's language, not only as a script the app renders: the deterministic
half landed 2026-09-03 (ADR 0163). Find folds tatweel and harakat, the Numbers check reads
Arabic-Indic figures, a new Arabic check covers six classes of text hygiene, and the
prompter hides diacritics on demand. The writing checks followed on 2026-09-04 (ADR 0171):
the matcher itself was blind — it mapped every Arabic character to a space — and now reads
Arabic, so Filler, Weak opening and Echo carry sourced Arabic lists. Cliché and Filter word are still
honestly silent, and since 2026-09-04 Superlatives is the third of them, each because no
Arabic authority publishes the enumeration; the panel names them. The word level followed the same day (ADR 0173): the
claim that no Arabic lexicon could be licensed was false — AyaSpell is tri-licensed — so the
studio now names a word-final ة written as ه or ى written as ي, from a 50,563-stem list
loaded only when the manuscript carries Arabic. Hamza seats are refused on measurement, not
on absence: over 184 million tokens that check flags one word in a hundred and is usually
wrong, where the shipped one speaks about one word in three thousand and was not observed
wrong on any of 954,264 gold pairs (roadmap, "Arabic writing tools"). Everything to that point
was a READING instrument, which the owner named on 2026-09-04: the panel reported eleven stray
tatweels and left the writer to delete eleven characters. The doing half followed the same day
(ADR 0174) — six operations at `Edit ▸ Arabic`, over a selection or the whole script, each one
named for the product that already ships it, with tafqit, diacritization and hamza seating
refused because their result is a judgement. The toolbar half followed the same day (ADR
0175): per-paragraph direction, the one Arabic control every shipping product puts on a
toolbar and the one the studio had none of — every paragraph rendered `dir="auto"`, so an
Arabic paragraph opening with a Latin brand name laid out the wrong way with no override.
Two buttons on the formatting bar, the same two acts in Edit, auto as the absence of a
stored span, and every surface that lays the words out honouring it: the canvas, print,
PDF, .docx, the hand-off page and the prompter. The last of the three followed (ADR 0176):
a finding now carries where it is and, where there is exactly one correct answer, the
correction itself, so the row that reports a stray tatweel also removes it. Six of the
seven Arabic classes qualify; which digit family should win is the writer's decision, and
so is whether a filler word should go, so those rows carry no button at all. And the panel
stopped forgetting (ADR 0177): a finding a writer sets aside stays set aside, at either of
two named scopes, keyed on the words and their surroundings rather than on an offset that
any edit above it would shift — with an Ignored list that says what was set aside and takes
it back. And the check was still speaking about words that were never wrong, because a
name is exactly the shape it notices — a word no stem list holds — which ADR 0186 closed
the same day: a project now keeps its own Names and terms, in either script, added from
the tree, from the finding row's answers cell beside Ignore, or from `Edit` over a
selection, the last being the route the English-only writer has since nothing
is ever flagged for them. It silences the spelling check and nothing else, which is Word's
own line about a custom dictionary, and the list heads the lists under the script at Hand
off, the way a copyeditor's style sheet travels with the manuscript.

The craft drawer's four unbuilt instruments landed 2026-09-04 (ADR 0187), the roadmap row
that had said "do not continue into these without adoption": "why you started" and the
parked worries under Memory, the obvious takes under Ideate, and the constraint family
under Method, with Edit ▸ Park a worry (⌥⌘W) as the mid-flow capture and crossings arriving
in Findings. Still three tabs and three sub-tabs — no container budget moved. Three things
the exploratory record asked for are refused with their reasons written down: enforcement
that declines a keystroke (ADR 0003), freezing the founding note against its own writer (no
craft tool anywhere does it), and pinning a take as TAKEN (no ideation tool ships the
state). The constraint catalogue holds only rules that need no dictionary, so none of it is
silently English-only. The drawer loads when it is opened (ADR 0188 made that the rule for
every surface a writer opens), and its catalogue travels with it through
`@katib/core/craftCatalogue` — the studio's first subpath export, made because a bundler
assigns whole modules and this one joins its catalogues at module scope, so re-exported
from the barrel its credits rode in the first file every writer downloads. Measured both
ways: 182.72 kB re-exported against 180.98 kB on the subpath, of a 195 kB budget. A writer
reaching the manuscript downloads less than before this unit, not more.
The checks engine stopped running one list over every document on 2026-09-04 (ADR 0191).
A Format now declares which checks run over a document written in it, and the two Arabic
checks are held out of that as universal, because their condition is whether the paragraph
is Arabic and not what kind of writing it is. Copy's own checks arrived on the seam: the
campaign brief's must-say and must-not-say terms — two fields now, because one box holding
both could not be checked without a syntax somebody invented — are reported per asset, in
either script, through the matcher ADR 0171 taught to read Arabic. Superlatives ships as
the five terms the UK ASA publishes guidance pages for, because the pass behind it
established that no authority anywhere publishes a list. The seam's first act was to stop
Coverage calling a Message's one-sentence Proposition too short. What is left of roadmap
row M10 is the column on a coverage bar that reads a whole JOB, which needs the
cross-document seam nothing in the studio has yet.

The owner's launch rulings now live in the records rather than only in the 360 folder
(2026-09-04). The reconciliation found most of them already in an ADR — ADR 0151 holds D1,
D4, D7, D10, D12 and D14, ADR 0150 the Arabic mark and the quiet-test-channel posture,
ADR 0160 the repository, ADR 0117 the licence — so ADR 0181 is the ledger that says where
each one lives and states the five that had no home at all. Two Charter lines changed with
it: principle 7 no longer records English as the permanent priority, because the owner's
equality law calls that a sequence and not a hierarchy (ADR 0183, which also supersedes
that word in `DEV-D-028`), and the name line now carries the Arabic mark استديو الكاتب
(ADR 0184, with the identity rule that binds every public surface). Nothing was scheduled
and no application code changed.

The first of the copywriting family's own mechanisms landed 2026-09-04 (ADR 0192,
roadmap row M8): a Campaign's brief now asks the two closed choices the trade decides
altitude by — what the reader already knows, and how worn the market's claims are — as the
third `BriefFieldShape`, and the Craft drawer's Method tab reads them. Which named methods
a drawer offers is now DATA on the project type (`CraftProfile`), so a campaign is offered
ten published copy structures and a YouTube video project the same three story ones it has
always had. The chosen rung prints one line of what the source says the copy must do, with
its credit under it, and the sheets a source claims for that rung come first — three claims
declared, seven sheets claiming nothing, which is the honest state rather than a gap.
Refused and recorded: three live trademarked frameworks, two acronyms traceable to nobody,
one 1975 sequence with no stable wording, and pain 8's own "identity sheet", for which no
published structure exists.

Done and live: the video type end to end in both languages, the hand-off packet, data
safety, deploy, accessibility, performance, memory, the identity, app.katibstudio.com and
katibstudio.com. Since 2026-09-04 a writer's existing Word draft comes IN as well as out
(ADR 0179) — `File > Import older writing` takes `.docx`, which closes the round trip
ADR 0143 opened and leaves cross-panel drag-to-link as that roadmap row's remainder. And
the BRIEF takes a file too (ADR 0182): a brief mostly arrives written by somebody else,
so the file it arrived as fills the fields it names, for every project type that declares
a brief profile rather than for the video alone. Full gate green at HEAD; read HEAD from `git log`, never from here.

Verification correction, 2026-09-05: the PWA storage test now follows the project-type
chooser and checks Preferences ▸ Backups, as ADR 0162 requires. All nine PWA cases pass
across three browser engines; evidence and limits are in ADR 0126's dated addendum.
The product sequence below is unchanged.

## 3. The next unit

**Destination profiles for copy — the search-ad set and the landing page as real
assets.** The Campaign shipped without them on purpose (ADR 0158; part 4 §4): an ad set is
only real once its slots carry the platform's published caps, and a landing page once its
search-result row and its fold are, and both need two seams the studio does not have — the
destination profile generalised past YouTube, and a `'chars'` length unit with a `hardCap`
(`reference/copywriting-studio/02-feature-map.md` §5, seams 1 and 6). Naming them in
`repurposeTargets` before those exist would be a menu row that opens onto nothing. The
caps themselves are already researched (`research/copywriting-deliverables-and-tools.md`).

Two defects were found by building the Campaign, and both are now answered. The **caption
leak** — `editorHandoffHtml` appending a Captions block to any non-spoken document, which
hits every Newsletter, Thread or Article handed off from a VIDEO job — is ADR 0156's unit.
The **"from Script" literal**, which a campaign's writer reads while deriving an email from
a Message, is ADR 0167's: the derive submenu reads the open document's own source role from
the pack. Still unfixed and unowned, found in the Campaign's browser walkthrough: the
**speaking clock and Runtime target shown for a Format nobody speaks**, which the Article
has carried all along and which is the caption leak's own shape one layer up (ADR 0158's
limits). Also unowned, named by ADR 0195: the deck's per-section **notes do not reach
File ▸ Export ▸ Word or PDF**, which is what the trade actually hands over — the seam is
`export.ts`'s shared block model, and it is its own unit.

All four of the owner's calls in part 1 are now answered (part 4 §8): the Campaign as the
first type by the owner on 2026-09-03, the other three decided 2026-09-05 under "you
recommend and continue" (ADR 0202 §3). None blocked the next unit, and none is built on.

Where the road goes after: the rest of the Copywriting family, then Article and Thread as
their own types, then Short as its own type. The Newsletter row is no longer one of them —
it folded into the family's email surface on 2026-09-05 (ADR 0202).

**The family's road was re-cut on 2026-09-05 (ADR 0202).** It listed fourteen MECHANISMS,
one per difficulty in part 1, so it said what the studio does about a copywriter's problems
and never what a copywriter is hired to PRODUCE. The archived 2026-08-11 pass had that list
already: eight surfaces over one shared core
(`docs/_archive/2026-08-12/studio-vision/market-research/RESEARCH-copywriting-deliverables.md`
§2A). `roadmap.md` now carries the eight as rows C1 to C8, with the same fourteen mechanisms
under their same M ids, each under the core or the one surface it belongs to. The next unit
is unchanged: C1 is the ad set above. Three of part 1's four owner calls were decided in the
same unit and each takes one line to overturn (`open-questions/A-waiting-on-the-owner.md`
§A23).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): roadmap **M5**, the slot and its published cap (ADR 0208), shipped
2026-09-04 — [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

**Two surfaces came back off `main` on 2026-09-05 (ADR 0201).** The Library redesign
(ADR 0199) and the Ad-Variant Matrix project type (ADR 0200) were merged and served live
while their own records still said they were not accepted, and both fail the decision
rule; ADR 0201 gives the evidence and says what a rebuild owes. The Ad-Variant Matrix is
still wanted, and it is the unit above: a Campaign deliverable cut from the Message on the
prose canvas, not a project type of its own with its own field editor. Its primary-source
platform corpus is KEPT at `research/ad-variant-matrix-platforms.md`. The PWA storage
acceptance correction merged the same morning stands.

**The Library card's rename gesture is fixed (ADR 0204).** Double-clicking a project's
name had never renamed anything: the card opens on one press anywhere, so the first click
went into the project and the second landed on nothing, while the comment beside the two
handlers said the gesture worked and a jsdom test that dispatched a bare `dblclick`
agreed. Rename is now the ⋯ menu's row plus F2 on the card's own control, transcribed
from VS Code's Explorer — the same single-click-opens surface — in a new corpus entry.
The recurrence guard is `app/gestures.test.ts`: no element answers a double-click when
its first click already acts.

## 4. Waiting on the owner

The list is [`open-questions/A-waiting-on-the-owner.md`](open-questions/A-waiting-on-the-owner.md),
§A of the [Open questions](OPEN-QUESTIONS.md) registry; the hook prints its titles. Raise
them early in a session, not at the end.

## 5. Standing prohibitions

Each owned by its ADR: no autosave (0011); packs and formats stay data (0002); no scores or
verdicts (0004); one word, one thing (0039); one pattern, one implementation (0046); every
writer-facing surface cites a real precedent (0046 addendum); visuals are static template
frames (0025); each type ends where its writing's job ends; craft and AI stay pull-only and
post-hoc; desktop untouched by any mobile unit (0110); no file is written without a named
reader and the moment they open it, and `records-reachability.test.ts` fails any orphan (0154).

## 6. How to find anything else

A decision: the ADR named in the code comment beside the thing you are changing, in
[`decisions/`](decisions/). A number for a NEW decision: `pnpm run studio:adr-claim <slug>`,
before writing it (ADR 0185); never by scanning for a free one. A recovered capability's identity and disposition, before
touching one: [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md). Whether something was already researched:
[`research/INDEX.md`](research/INDEX.md), before any web search. Constraints, the gate and
run commands: [`HANDOFF.md`](HANDOFF.md). What shipped when: `git log`; the retired NOW
window entries sit verbatim in [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md).
Nothing in `reference/` is required reading; a file there is opened only when the unit in
hand names it.
