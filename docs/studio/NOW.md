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

**Landed 2026-09-05: both languages now leave the studio (M11, ADR 0203).** A campaign's
whole hand off is one markdown file per document, and `toMarkdown` never read
`translations` — so a copywriter paid for two writes handed over one, and the Arabic stayed
in the app. It now goes out under its section, with a transcreation note that is a note per
section PER LANGUAGE (`Translation.notes`, the target-scoped segment comment Trados and
memoQ ship), and the engine gained the `translation` check — "Both languages" to a writer —
for a figure, a link or a keep-as-is phrase that is in one language and in neither version
of the other. Held back with reasons in ADR 0203: the bilingual deck page, the `.docx` and
print sheet (§B13 item 4), and counting each language against the same cap.

**And it found the copywriting road's real next blocker.** A **Campaign has no Deliverables
view at all** — the type declares no `deliverablesProfileId`, so its rail button is greyed
with "This kind of project has no deliverables to derive." ADR 0158 left it out on purpose
while the designer's per-asset notes did not exist. The consequence is that a copywriter
cannot write the Arabic in a Campaign at all, so M11's writer-facing half is reachable only
on the YouTube type today. Closing it means making `DeliverablesProfile`'s video-shaped
halves (shot columns, shorts columns, footage types, caption norms) optional so a campaign
profile can declare only what a Message really carries — a pack-contract change with its own
design, and the reason it is a unit rather than a line.

**The landing page as a real asset — the ad set half of this entry is now built.** The
Campaign shipped without either on purpose (ADR 0158; part 4 §4): an ad set is only real
once its slots carry the platform's published caps, and a landing page once its
search-result row and its fold are. The AD SET half landed 2026-09-05 (ADR 0206), on the
counted slot ADR 0208 built: three Formats — Google and Microsoft search ads and Meta ad
copy — cut from the Message through the same `repurposeTargets` seam a Newsletter uses, on
the ADR 0014 canvas, every slot carrying its destination's own cited maximum, and the copy
deck taking them with no recipe change. It needed no destination-profile generalisation
after all: a Campaign declares no packaging destination, and the caps belong to the
Format's own slots, which is the case `SectionSlot.cap` was written for. What is left is
the LANDING PAGE, for its own unchanged reason — its search-result row and its fold are not
drawn, so the id would open onto nothing.

The evidence is uneven and the code says so: Microsoft's numbers are quoted from Microsoft's
own documentation source, Google's rest on one transcription of a page these sessions cannot
reach, and Meta ships with no cap because no first-party Meta limit was found
(`research/ad-copy-published-limits.md`).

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
reading clock prints for every Format (ADR 0207's limits). Answered on 2026-09-05 by **ADR 0209**: the deck's per-section
**notes now go out in File ▸ Export ▸ Word and PDF** too, through the block model both
destinations already share, declared by the same `PublishRecipe.sectionNote` the deck
reads — so a project type that declares no note exports byte for byte what it always did.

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
