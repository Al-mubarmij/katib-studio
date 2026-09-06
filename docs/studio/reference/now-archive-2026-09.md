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
