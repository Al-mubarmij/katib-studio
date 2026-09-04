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

## 2. Where the studio stands against it (2026-09-02)

| Named in the Charter | Format as data | Own project type | Own hand-off deliverables |
|---|---|---|---|
| Long video | yes | yes, "YouTube video" | yes |
| Short | yes | no; a document inside a video project (ADR 0135) | borrows the video's |
| Newsletter | yes | no; derived from a video script (ADR 0149) | borrows the video's |
| Social thread | yes | no; derived from a video script | borrows the video's |
| Article | yes | no; derived from a video script | borrows the video's |

The Copywriting family (naming, ad variants, microcopy, sales page, email sequence, brand
coherence) sits in the Charter's "and more": no format, no project type, nothing in the live
research corpus. Also short of the destination: the UI chrome is English only (Arabic UI, `FR-U216`, not
built); the phone shell lacks its keyboard unit, which needs a real Android device (ADR
0110 row 6b); the site's Arabic pages are not written; nobody outside the owner uses it yet.

Arabic as a writer's language, not only as a script the app renders: the deterministic
half landed 2026-09-03 (ADR 0163). Find folds tatweel and harakat, the Numbers check reads
Arabic-Indic figures, a new Arabic check covers six classes of text hygiene, and the
prompter hides diacritics on demand. The writing checks followed on 2026-09-04 (ADR 0171):
the matcher itself was blind — it mapped every Arabic character to a space — and now reads
Arabic, so Filler, Weak opening and Echo carry sourced Arabic lists. Two checks of the
eight are still honestly silent, Cliché and Filter word, because no Arabic authority
publishes the enumeration; the panel names those two. The word level followed the same day (ADR 0173): the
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
so is whether a filler word should go, so those rows carry no button at all. And the check was still
speaking about words that were never wrong, because a name is exactly the shape it notices —
a word no stem list holds — which ADR 0186 closed the same day: a project now keeps its own
Names and terms, in either script, added from the tree, from the finding itself, or from
`Edit` over a selection, the last being the route the English-only writer has since nothing
is ever flagged for them. It silences the spelling check and nothing else, which is Word's
own line about a custom dictionary, and the list heads the lists under the script at Hand
off, the way a copyeditor's style sheet travels with the manuscript.

Done and live: the video type end to end in both languages, the hand-off packet, data
safety, deploy, accessibility, performance, memory, the identity, app.katibstudio.com and
katibstudio.com. Full gate green at HEAD; read HEAD from `git log`, never from here.

## 3. The next unit

**The first copywriting project type, with its own deliverable set and hand off.** Set
2026-09-03 by the owner: the road starts with the Copywriting family, and the written
formats (Newsletter, Article, Thread) follow it (OPEN-QUESTIONS §A20). Nothing of the
family exists in the studio: no format, no project type, and no research in the live
corpus, only the archived 2026-08-11 pass and the 2026-08-23 gap check. Method, in order:
one discovery-quality research pass into what copywriters produce, hand off and use, in
English and in Arabic (`research/copywriting-deliverables-and-tools.md`, landed
2026-09-03) and the feature landscape (`research/copywriting-studio-features.md`, landed
2026-09-03); then the one solution in parts, for the owner to rule on
([`reference/copywriting-studio/INDEX.md`](reference/copywriting-studio/INDEX.md): part 1
the pains and the studio's answers, the Campaign recommended first; part 2 the feature
inventory; part 3 the copy deck and the hand-off, which is also the pattern a type spec
follows); then the Campaign's spec as part 4, from what the owner keeps; then gated units.
The owner's rulings so far are dated in that index: the family leads the road; each type
gets its own features, nothing from the video carries over by assumption; the answers
solve pains and repurpose the studio's own mechanisms rather than copy other tools; and
the earlier pages are parts of one solution, not discards. Making it real forces every place that assumes
video to show itself, starting with `deliverableSetIds` in `packages/packs/src/formats.ts`,
where all five formats point at `publish.long-video`. After the family: Newsletter,
Article, Thread, then Short as its own type.

## 4. Waiting on the owner

The list is [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md) §A; the hook prints its titles. Raise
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
[`decisions/`](decisions/). A recovered capability's identity and disposition, before
touching one: [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md). Whether something was already researched:
[`research/INDEX.md`](research/INDEX.md), before any web search. Constraints, the gate and
run commands: [`HANDOFF.md`](HANDOFF.md). What shipped when: `git log`; the retired NOW
window entries sit verbatim in [`reference/now-archive-2026-08.md`](reference/now-archive-2026-08.md).
Nothing in `reference/` is required reading; a file there is opened only when the unit in
hand names it.
