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

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): the blocker ADR 0203 found, a Campaign with no Deliverables page, answered by
ADR 0213 below — [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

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

Moved out of the window on 2026-09-05, verbatim, to answer this file's byte budget
(ADR 0109): both assets the Campaign named, the ad set and the landing page, built
2026-09-05 (ADRs 0206, 0211) — [`reference/now-archive-2026-09.md`](reference/now-archive-2026-09.md).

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

**Hand off no longer contradicts itself about unsaved work (ADR 0217).** Every document
but the open one is assembled from its LAST SAVE, and the pane used to promise the folder
was made from what is on screen — so a Campaign whose Message had been typed into and
never saved was refused with "The manuscript has no written body text" under that promise.
The report now names each document it is about to take from its last save and names the
three steps out, and the header claims only the document it is true of. ADR 0011 is
untouched: the crash backup is read to say the fact, never applied to make the folder.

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
