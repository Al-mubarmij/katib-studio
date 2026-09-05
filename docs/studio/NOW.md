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
first to belong to two job kinds. Its deck grew up on 2026-09-04 (roadmap M12, ADR 0195):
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
runtime TARGET, one layer up (ADR 0158's limits). Also unowned, named by ADR 0195: the
deck's per-section **notes do not reach File ▸ Export ▸ Word or PDF**, which is what the
trade actually hands over — the seam is `export.ts`'s shared block model, and it is its
own unit.

Still open from the Campaign's own page: three of the owner's four calls in part 1, listed
in part 4 §8. None blocks the next unit.

**What is next**, now that this entry is closed: the rest of the Copywriting family, in the
order `roadmap.md` holds — the surfaces the archive's eight-pack plan names over the shared
Campaign core, of which the ad set and the landing page were the first two. Then Newsletter,
Article and Thread as their own types, then Short as its own type.

**One of the family's mechanisms is now built ahead of the type rulings** (2026-09-04,
owner's direction to keep enhancing in parallel): roadmap M5, the slot and its published
cap (ADR 0208). A cap is one cited shape in core with one counter, `SectionSlot.cap` and
`LengthUnit 'chars'` are wired, and a field carries every cap its destination publishes —
which is what makes an Arabic description honest against YouTube's byte limit, where the
panel had been reporting characters remaining of a field already refused. Live for
YouTube's three fields, a Thread's posts and the packet index. The ad set's slot Formats
then spent it (ADR 0206, part 3 above); nothing here answers part 1's four open calls.

**Two surfaces came back off `main` on 2026-09-05 (ADR 0201).** The Library redesign
(ADR 0199) and the Ad-Variant Matrix project type (ADR 0200) were merged and served live
while their own records still said they were not accepted, and both fail the decision
rule; ADR 0201 gives the evidence and says what a rebuild owes. The Ad-Variant Matrix is
still wanted, and it is the unit above: a Campaign deliverable cut from the Message on the
prose canvas, not a project type of its own with its own field editor. Its primary-source
platform corpus is KEPT at `research/ad-variant-matrix-platforms.md`. The PWA storage
acceptance correction merged the same morning stands.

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
