# NOW.md, archived — September 2026

`NOW.md` is a window, not a ledger (ADR 0109, owner directive 2026-08-24). When an entry
falls out of the window it moves HERE, verbatim, in the same commit that lands the entry
pushing it out — never thinned, never answered by raising the budget. `NOW.md` keeps a
one-line pointer where the entry stood. The August window is
[`now-archive-2026-08.md`](now-archive-2026-08.md).

Entries are listed newest first, each under the date it left the window.


## Moved 2026-09-06, by the discovery hand-off entry

**The campaign's WEB PAGE landed on 2026-09-05 (ADR 0210)**, and it landed ahead of the two
above because it needed none of their seams. It is the archive's Web Page Section-Stack as
one Format record: five typed section roles — hero, about, feature, pricing, FAQ, in the
archive's own order — cut from the Message on the ordinary canvas, printed in the copy
deck, derive-only. Not one slot carries a cap, and that is the finding rather than an
omission: nobody publishes a maximum for a hero headline, and the title-tag and
meta-description figures that circulate belong to the search result row. The LANDING PAGE
is a SIBLING Format, not a profile over this stack: its own record in the same `web`
family, with its own section vocabulary, built the same day (ADR 0211). ADR 0210 §4 carries the correction and
the split: this unit owns the general web page and the Web page type's future seams (the
search-result row, the share card, title/slug/meta, heading level on a section); ADR 0211
owns the campaign's landing page. What ADR 0210 leaves open on purpose is §2A:81's
per-section headline/body/CTA sub-slot, which the flat canvas cannot express and which is
not invented there; M9, the five-second read the roadmap hangs on this row, is untouched.

## Moved 2026-09-05, by the owner's re-read of the road

**Landed 2026-09-05: a campaign has a Deliverables page (ADR 0213).** The deliverables
profile demanded shot columns, footage types, caption norms and a short frame of every
production kind, so the Campaign declared none (ADR 0158) and its Deliverables button was
greyed: the Arabic of a copy job could be written nowhere in the app, and the deck could
only be handed over in English. Those fields are optional now and PAIRED with the nodes
that read them, so a profile can never declare a shot list with no columns, and the
Campaign declares its own — one node, Translations, offered to the Message and to every
asset cut from it. A YouTube project's page is unchanged, node for node, and a test says
so. What a campaign still does not derive is named in the ADR rather than left to be
noticed: no editor-handoff page beside the deck, and no second copy of the designer's
per-asset note, which lives on the section (ADR 0195).

**Landed 2026-09-05: both languages now leave the studio (M11, ADR 0203).** A campaign's
whole hand off is one markdown file per document, and `toMarkdown` never read
`translations` — so a copywriter paid for two writes handed over one, and the Arabic stayed
in the app. It now goes out under its section, with a transcreation note that is a note per
section PER LANGUAGE (`Translation.notes`, the target-scoped segment comment Trados and
memoQ ship), and the engine gained the `translation` check — "Both languages" to a writer —
for a figure, a link or a keep-as-is phrase that is in one language and in neither version
of the other. Held back with reasons in ADR 0203: the bilingual deck page, the `.docx` and
print sheet (§B13 item 4), and counting each language against the same cap.

## Moved 2026-09-05, by the ADR 0219 entry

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

## Moved 2026-09-05, by the ADR 0216 entry

Two defects were found by building the Campaign, and both are now answered. The **caption
leak** — `editorHandoffHtml` appending a Captions block to any non-spoken document, which
hits every Newsletter, Thread or Article handed off from a VIDEO job — is ADR 0156's unit.
The **"from Script" literal**, which a campaign's writer reads while deriving an email from
a Message, is ADR 0167's: the derive submenu reads the open document's own source role from
the pack. The third, found in the Campaign's browser walkthrough — the
**speaking clock and Runtime target shown for a Format nobody speaks** — is narrowed but not
closed: ADR 0206 removed the reading estimate from both the Inspector and the status bar for
a Format measured in CHARACTERS, because "Reading ≈ 0 min" under a thirty-character headline
is a figure for a delivery that never happens. A Newsletter, Thread or Article still shows a
reading estimate, which is right for them; what the Article carries and nobody owns is the
runtime TARGET, one layer up (ADR 0158's limits). M14's walkthrough found its second instance on 2026-09-05: a Naming sheet, which
declares no tempo at all, still reads `Reading ≈ 0 min` in the status bar, because ADR 0015's
reading clock prints for every Format (ADR 0207's limits). C4's walkthrough found the third
on 2026-09-05, on the Strings sheet, and named the condition that covers all of them: a
Format whose length unit is not a clock (ADR 0212 §5.1). That instance — found three times on
2026-09-05 — is CLOSED by ADR 0215: the reading figure now follows the Format's own
`tempoWpm`. Answered on 2026-09-05 by **ADR 0209**: the deck's per-section
**notes now go out in File ▸ Export ▸ Word and PDF** too, through the block model both
destinations already share, declared by the same `PublishRecipe.sectionNote` the deck
reads — so a project type that declares no note exports byte for byte what it always did.

## Moved 2026-09-05, by the ADR 0212 entry

**Both assets the Campaign named are now built, and the copywriting family is next.** ADR
0158 shipped the Campaign holding back its first two assets, each with a condition: an ad
set until "its slots carry the platform's published caps and its card is drawn", a landing
page until "its search-result row and its fold are". Both landed 2026-09-05, on ADR 0208's
counted slot and ADR 0014's canvas, as assets cut from the Message through the same
`repurposeTargets` seam a Newsletter uses — never project types of their own.

The AD SET is ADR 0206: three Formats, Google and Microsoft search ads and Meta ad copy,
every slot of a search ad carrying its destination's own cited maximum, and the copy deck
taking them with no recipe change. The LANDING PAGE is ADR 0211, and its finding is the
mirror image — it carries NO cap on any slot, because a landing page is a page the writer
controls end to end and nothing publishes a length for a headline, a subhead, body copy or
a button. Its parts are the trade's own names, and only the ones every source agrees are
always present are seeded.

**Neither met the "drawn" half of its condition, and both refused it on evidence rather
than deferring it.** An ad card would draw a rotation the destination does not publish. A
search-result row would draw a title Google may replace with one it generated, beside a
snippet it may not use, cut at a width nobody publishes — so the frames belong to the WEB
PAGE type, where the feature map already puts them
(`reference/copywriting-studio/02-feature-map.md` §4). The fold turned out to be an order
rather than a drawing: the hero is the first three slots and a new page opens on them.

The evidence is uneven and the code says so: Microsoft's ad numbers are quoted from
Microsoft's own documentation source, Google's ad numbers rest on one transcription of an
unreachable page, and everything quoted from Google about search results came through a
search summary rather than the page (`research/ad-copy-published-limits.md`,
`research/landing-page-copy-conventions.md`). Two things a session with working egress can
close are named in ADR 0211's own "Left open" section: Open Graph lengths, and Google's
title-link and snippet pages read first-hand.

## Moved 2026-09-05, by the ADR 0213 entry

**And it found the copywriting road's real next blocker.** A **Campaign has no Deliverables
view at all** — the type declares no `deliverablesProfileId`, so its rail button is greyed
with "This kind of project has no deliverables to derive." ADR 0158 left it out on purpose
while the designer's per-asset notes did not exist. The consequence is that a copywriter
cannot write the Arabic in a Campaign at all, so M11's writer-facing half is reachable only
on the YouTube type today. Closing it means making `DeliverablesProfile`'s video-shaped
halves (shot columns, shorts columns, footage types, caption norms) optional so a campaign
profile can declare only what a Message really carries — a pack-contract change with its own
design, and the reason it is a unit rather than a line.

## Moved 2026-09-05, by the ADR 0210 entry

**The family's road was re-cut on 2026-09-05 (ADR 0202).** It listed fourteen MECHANISMS,
one per difficulty in part 1, so it said what the studio does about a copywriter's problems
and never what a copywriter is hired to PRODUCE. The archived 2026-08-11 pass had that list
already: eight surfaces over one shared core
(`docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
§2A). `roadmap.md` now carries the eight as rows C1 to C8, with the same fourteen mechanisms
under their same M ids, each under the core or the one surface it belongs to. The next unit
is unchanged: C1 is the ad set above. Three of part 1's four owner calls were decided in the
same unit and each takes one line to overturn (`open-questions/A-waiting-on-the-owner.md`
§A23).

## Moved 2026-09-05, by the ADR 0211 entry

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

## Moved 2026-09-05, by the ADR 0214 entry

**The Library card's rename gesture is fixed (ADR 0204).** Double-clicking a project's
name had never renamed anything: the card opens on one press anywhere, so the first click
went into the project and the second landed on nothing, while the comment beside the two
handlers said the gesture worked and a jsdom test that dispatched a bare `dblclick`
agreed. Rename is now the ⋯ menu's row plus F2 on the card's own control, transcribed
from VS Code's Explorer — the same single-click-opens surface — in a new corpus entry.
The recurrence guard is `app/gestures.test.ts`: no element answers a double-click when
its first click already acts.

## Moved 2026-09-05, by the ADR 0203 entry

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

## Moved 2026-09-05, by the ADR 0206 entry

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

**Two surfaces came back off `main` on 2026-09-05 (ADR 0201).** The Library redesign
(ADR 0199) and the Ad-Variant Matrix project type (ADR 0200) were merged and served live
while their own records still said they were not accepted, and both fail the decision
rule; ADR 0201 gives the evidence and says what a rebuild owes. The Ad-Variant Matrix is
still wanted, and it is the unit above: a Campaign deliverable cut from the Message on the
prose canvas, not a project type of its own with its own field editor. Its primary-source
platform corpus is KEPT at `research/ad-variant-matrix-platforms.md`. The PWA storage
acceptance correction merged the same morning stands.

## Moved 2026-09-05, by the ADR 0202 entry

**One of the family's mechanisms is now built ahead of the type rulings** (2026-09-04,
owner's direction to keep enhancing in parallel): roadmap M5, the slot and its published
cap (ADR 0208). A cap is one cited shape in core with one counter, `SectionSlot.cap` and
`LengthUnit 'chars'` are wired, and a field carries every cap its destination publishes —
which is what makes an Arabic description honest against YouTube's byte limit, where the
panel had been reporting characters remaining of a field already refused. Live for
YouTube's three fields, a Thread's posts and the packet index. The ad set's slot Formats
then spent it (ADR 0206, part 3 above); nothing here answers part 1's four open calls.

## Moved 2026-09-06, by the discovery-pass entry

**A defect in Hand off is answered (ADR 0218, 2026-09-05).** The pane opened on seven
complaints that named checkboxes it had itself drawn unticked and greyed — it kept what
was ticked in two places, a state seeded once and an expression that folded availability
in, and the report read the state. What is ticked is now one derived value, so the boxes,
the report and the bytes agree, and an item filled after the pane opens ticks itself. What
the report still cannot tell apart is "not written yet" from "this kind of document can
never have one"; the data seam for that is ADR 0213's, and it is its own unit.

**Hand off no longer contradicts itself about unsaved work (ADR 0217).** Every document
but the open one is assembled from its LAST SAVE, and the pane used to promise the folder
was made from what is on screen — so a Campaign whose Message had been typed into and
never saved was refused with "The manuscript has no written body text" under that promise.
The report now names each document it is about to take from its last save and names the
three steps out, and the header claims only the document it is true of. ADR 0011 is
untouched: the crash backup is read to say the fact, never applied to make the folder.

## Moved 2026-09-11, by ADR 0221's re-cut of this file

_Everything below §1 as NOW.md read at `0e94821a`, verbatim: §2 to §6. From this date NOW.md is three sections, order and state per row are in `roadmap.md`, and landings are lines in `LOG.md`._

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

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the Campaign as the second production kind and what landed on it 2026-09-03
and 2026-09-04 (ADRs 0158, 0193, 0195) — [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): Arabic as a writer's language, the units of 2026-09-03 and 2026-09-04 (ADRs 0163, 0171, 0173, 0174, 0176, 0177, 0186)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the craft drawer's four instruments, landed 2026-09-04 (ADR 0187)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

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

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the first of the family's own mechanisms, landed 2026-09-04 (ADR 0192)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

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

**The discovery pass has run (2026-09-06, the entry after this one); the next unit is the owner's ruling on its findings, then unit 1.** **The next unit is the discovery pass in
[`reference/copywriting-studio/06-discovery-handoff.md`](reference/copywriting-studio/06-discovery-handoff.md)
(owner, 2026-09-06): Sonnet agents, corpus first, going wide on what a studio can give
copywriters that the plan does not yet hold; the session harvests from disk, reconciles into
part 5 by complementing it, shows the owner from the user's side, and writes no code until the
owner rules. Then unit 1 of the Copywriter Studio, planned as if the studio were empty
(owner, 2026-09-05).** The plan is
[`reference/copywriting-studio/05-the-copywriter-studio.md`](reference/copywriting-studio/05-the-copywriter-studio.md):
a job from brief to hand-off as the writer lives it, the workspace, nine instruments (the
client and brand, the Message as a messaging canvas, the ad matrix, the page stack, the email
shelf, the strings grid, the naming gallery, the line bench, the sales page with its ribbon and
rail), what runs across a whole job, and the build order. The copywriter's features are the
copywriter's, all of them; the video type is one type and the measure of nothing; overlap is
counted last, in §8 of that page. Unit 1 is the studio itself, what surrounds the copywriter
while writing (§4 there): the Rule-of-One header with the reader's rung beside it, copy's own
findings, the facts panel, the job's bars (coverage, promises, the proof ledger, the offer's
facts, mandatories, the Arabic strip), the Slide and Pair lenses, the craft rail reordered by
the rungs, the brand object and its rail, the Message as a canvas. A unit is done
when a writer meets the instrument, and the row ticks then (ADR 0202's addendum). ADR 0221 is
a hole: claimed for a preview lens alone and released the same hour.

**The discovery pass ran on 2026-09-06 (part 6's unit).** Five Sonnet agents on the
hand-off's eight questions, one sweep of the whole atlas, and one catalogue of
twenty-three real briefs and hand-off documents, MENA and global, wrote 156 findings to
disk as they landed. The entries are indexed in `research/INDEX.md`; the sweep is
[part 7](reference/copywriting-studio/07-atlas-sweep-for-copywriting.md) of the
copywriting solution, kept in full, with the session's own reading and suggestions
beneath it; part 5 §11 gathers every finding against the section of the plan it
belongs to, marked found and not yet ruled on, and names what sits past the line. The
three 2026-08-11 copywriting research passes moved out of the archive to sit beside the
parts (owner, 2026-09-06). No code changed. The owner rules on part 7 §6.2's eleven lines
(OPEN-QUESTIONS A24); then §9's build order is revised in place and unit 1 starts.

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): both languages leave the studio (M11, ADR 0203)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the blocker ADR 0203 found, a Campaign with no Deliverables page, answered by
ADR 0213 below — [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).


Moved out of the window on 2026-09-06, verbatim, to answer this file's byte budget
(ADR 0109): a defect in Hand off answered (ADR 0218)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): a campaign has a Deliverables page (ADR 0213)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): both assets the Campaign named, the ad set and the landing page, built
2026-09-05 (ADRs 0206, 0211) — [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the three defects building the Campaign found and their answers (ADRs 0156,
0167, 0206, 0209, 0215) — [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

**An Arabic delivery's section headings are Arabic (ADR 0219, 2026-09-05).** The copy
deck's Section column, `master.md`'s headings and the editor hand-off page all printed the
studio's own seeded English role words — "Proposition", "Pillar" — inside otherwise-Arabic
files. A seeded title is the studio's word, not the writer's, and it is now translated
while it is still character-for-character the Format's English label, and never after the
writer types anything. Eight of twenty role words ship an Arabic form, each transcribed
from a named source in `research/arabic-section-role-words.md`; the other twelve ship their
English label rather than an invented word, and ADR 0219 §4 says why for each. The pass
also found that `slugify` keys every Arabic document and section as `untitled`, a larger
defect in the same file with a different cause, unowned.


Moved out of the window on 2026-09-06, verbatim, to answer this file's byte budget
(ADR 0109): Hand off no longer contradicts itself about unsaved work (ADR 0217)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-06, verbatim, to answer this file's byte budget
(ADR 0109): the campaign's web page (ADR 0210)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

All four of the owner's calls in part 1 are now answered (part 4 §8): the Campaign as the
first type by the owner on 2026-09-03, the other three decided 2026-09-05 under "you
recommend and continue" (ADR 0202 §3). None blocked the next unit, and none is built on.

**M14 shipped on 2026-09-05 (ADR 0207): the Naming sheet**, the campaign's names and
taglines. It is the first proof of the archive's pack thesis — one Format record, two lines
of core, and no naming-specific surface: the Skim lens is the side-by-side board, and the
candidates are read by the studio's own checks because they never leave the canvas — the
Message's declared list, minus Coverage, which says nothing over slots that are one line
each (ADR 0191's seam, reasoned in ADR 0207's addendum). It also closed the seam it
needed, and that seam was already broken: `File ▸ Add document` read a Format's
`standaloneCreation` alone, with no project type in the question, so a Campaign was offering
"Add a Short". From-scratch creation is now declared per project type
(`ProjectType.standaloneFormatIds`).

**C4 shipped on 2026-09-05 (ADR 0212): the Strings sheet**, the campaign's product copy.
One Format record again, one optional word on the `Format` type, and no new serializer.
A section IS a keyed string — the title is the key, the body is the string, the role is the
kind of control — so the Skim lens reads as the archive's key → string table with nothing
built for it, and the studio's checks reach every string. It adds NO exporter: ADR 0195's
`copy-strings.csv`/`.json` already leave the copy deck, and this unit makes that one
exporter take the writer's OWN key — `cart.checkout` verbatim rather than
`cart-and-upload.cart-checkout` — where the Format says the title is a key. Its roadmap row
is C4 in PR #76 and is not tickable from this branch; the merge ticks it. **No caps, and that is a finding:** neither
Shopify Polaris nor the GOV.UK Design System publishes a character limit for UI copy and
both refuse to in writing (`research/ui-text-kinds-and-published-guidance.md`), so the
archive's "per-key char limit" is a WRITER'S limit, not a destination's, and is not built.

Where the road goes after: the rest of the Copywriting family, then Article and Thread as
their own types, then Short as its own type. The Newsletter row is no longer one of them —
it folded into the family's email surface on 2026-09-05 (ADR 0202).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the family's road re-cut as eight surfaces (ADR 0202)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): roadmap **M5**, the slot and its published cap (ADR 0208), shipped
2026-09-04 — [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the two surfaces that came back off `main` (ADR 0201)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the Library card's rename gesture, fixed 2026-09-05 (ADR 0204)
— [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

**The email sequence shipped 2026-09-05 (M13, ADR 0205).** A campaign now carries the
order its emails are read in — the project's own document order — with the days between
two of them and the writer's reason for each, and the day ("Day 0, Day 3") derived from
those gaps and never stored. It plans and never sends: no date, no time, no recipient.
The form is Kit's linear Sequences list, transcribed (`research/email-sequence-surfaces.md`);
which documents are steps is pack data (`sequenceProfiles.ts`), so a video project grows
nothing. It also answers part 1's third open call with evidence: the Email type does NOT
absorb the Newsletter row — the Newsletter Format already IS the email surface and already
declares both job kinds' sets. Two things it deliberately left: subject and preheader caps
belong to ADR 0208's one cited `LengthCap`, never a second cap mechanism, and giving the
Newsletter's two slots their published figures is now a small unit of its own on that
mechanism; and the sequence does not reach the copy deck yet, which is M12's page.

**C6 shipped 2026-09-05: the line sheet (ADR 0214).** The campaign's load-bearing lines —
the positioning line, the bio, and the organic social caption, which had no surface anywhere
before this — are one Format cut from the Message onto the prose canvas. A line's shorter and
longer versions are Takes with ADR 0194's name and note, and where each line came from is the
birth record; the whole unit is one pack record. Its Caption states NO character cap, on
purpose: of ten platforms only X, Bluesky and Mastodon publish their counting rule as
inspectable source from here, and the figures for Instagram, LinkedIn, Facebook and TikTok
exist only as search summaries (`research/social-caption-published-limits.md`). Two readouts
it shares with the naming sheet are left open in ADR 0214 §5.

**The copywriting road is being built in parallel** (2026-09-05, the owner's direction to
keep going). Landed here: roadmap **C7**, the long sales page (ADR 0216) — the trade's own
thirteen blocks as one Format cut from the Message, and the studio's first per-block mark
saying WHO a block is written for, read by a new Awareness lane that shows the page as the
sequence of rungs it climbs. No slot carries a cap: the research pass looked for a published
length and found that nobody states one and the counts that circulate disagree. The
framework rail the same archive line asks for is ADR 0192's Craft drawer and is not built
twice; the coverage meter it ranks as an idea is refused outright (ADR 0004, and this
corpus's own finding that no real tool scores a draft's structural coverage).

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
