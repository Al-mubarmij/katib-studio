# What makes a copywriter's work hard, and how the studio answers it (for the owner, 2026-09-04)

_Part 1 of the copywriting studio's one solution ([`INDEX.md`](INDEX.md)). It sets the
direction: the pains, and the studio mechanisms that answer them. Part 2 is the feature
inventory it draws from; part 3 is the hand-off chapter and the pattern a type spec follows._

_The owner opens this to decide the copywriting side of the studio. It replaces the
2026-09-03 feature map, which listed what other tools have and was rejected for it. This
page starts from the pains, and answers each one with a studio mechanism doing a second
job, an idea from the studio's own atlas, or something new that says so. Evidence for
each pain is in `research/copywriting-deliverables-and-tools.md`,
`research/copywriting-studio-features.md` and `research/newsletter-and-thread-tools.md`;
the archived 2026-08-11 pass is cited where it named a pain first. Studio mechanisms are
cited by ADR or file at HEAD, verified 2026-09-03._

## The stance

A copywriter's unit of pain is not a document. It is one idea that has to become thirty
assets, on four platforms, in two languages, approved by a client over email, and built
by a designer from a Word file. Tools sell a feature for one asset at a time. The studio's
strength is the opposite: it already holds a whole job together, keeps every piece
related to its source, derives what the work needs from the writing, and shows the work
where it will live. Below, each pain gets that kind of answer. Nothing scores, nothing
generates, nothing verifies a claim is true. Those lines hold.

## 1. One idea, thirty assets, and they drift apart

**The pain.** The value proposition changes on Tuesday and the writer hunts for it in
fourteen assets by hand. Common elements are pasted into every page. The deck's own
remedy is "write common elements once" (deliverables §1); the archived pass named
cross-asset coherence as the trade's biggest untooled problem and the studio's moat,
then deferred it (archived §5, items 2 to 4).

**The answer: the campaign that knows itself.** The campaign starts from a **Message**
document: the one idea, the proposition, the three to five pillars, the proof points, the
mandatories, the boilerplate. Every asset is cut from it the way a newsletter is cut from
a script today: File ▸ New from Message ▸ Search ads, Landing page, Email. Each derived
section keeps its birth record, the script→newsletter mechanism already shipped (ADR
0149 phases 1 and 2: which source section, the exact words, the three states in-step /
moved / rewritten). When the proposition changes, every asset that carries it shows the
marker at the exact sentence, and the Message's own side reads "Used in: 14 assets"
(phases 3 and 4, designed and not built). The pillars are the studio's **threads** (a
section's named lanes, `Section.threads`): declared once in the Message, carried by every
asset's sections, and the shelf's coverage bar (ADR 0095's exposure lane, doing a second
job) shows across the whole campaign which pillar is carried where and which asset
carries none. A plain gap on a bar, never a score. The masthead's keyword filter
filters the campaign by pillar or by platform.

What is new: the Message as a Format whose roles are the message hierarchy's parts;
deriving into several documents of several formats; the coverage bar reading across a
job's documents instead of one. Atlas: ENG-016 where-used, ENG-012 intent trace.

## 2. The promise in the ad is not kept on the page

**The pain.** The ad says one thing, the landing page opens on another. Platforms sell a
publish-time patch for it (Unbounce's dynamic text; features §Preview). Inside one page
the headline promises and the body forgets to pay off. No tool checks either before
anything ships.

**The answer.** The studio's **promise marks** (a setup and its payoff, ADR 0133) do a
second job: the ad's promise is a setup, the page's opening is its payoff, and the pair
crosses documents on the passage links ADR 0149 phase 5 already names. The promises lane
lists every open promise in the campaign: an ad whose promise no page pays off, a
headline whose body never delivers. The pre-hand-off list (§12) repeats them. The writer
closes them by writing, the way a setup is paid off in a script.

What is new: promise pairs across documents.

## 3. Claims bigger than their proof

**The pain.** A claim goes out with nothing behind it; the proof (a testimonial, a
number, a case result) is in another file; the designer asks where the number came
from. The trade's rule is "never make a claim bigger than your proof" (archived craft
§A7). The studio does not verify claims (ADR 0004; atlas KNOW-008: never market it as
truth verification).

**The answer.** **Materials and exact passage links** (ADR 0020) do a second job: proof is
material; a claim links to the exact passage it rests on; the Coverage view shows claims
with no link and proof never used. In the deck, every claim prints with its source line
beneath it, the way the script already leaves the studio "with its sources" (the
`publish.script.sources` serializer). The studio never says a claim is true. It says
what the writer relied on, which is the sourcing posture ADR 0080 already takes.

## 4. The writer's guesses instead of the reader's words

**The pain.** Copy invented at the desk reads like copy. The trade's method is to mine
the customer's own words from reviews and interviews and build from them (archived craft
§C1); no tool marks which lines are grounded.

**The answer.** The same mechanism, a third time. Reviews and interview notes are
materials; a line swiped from them is linked; Skim shows the lines that carry a
customer's words; Coverage shows the voice-of-customer material never used. One
mechanism, three jobs: proof, the reader's words, and (§6) the writer's own past lines.

## 5. The cap discovered at the platform, too late

**The pain.** Copy is written in Docs, pasted into Google, Meta or LinkedIn, and only
then meets the cap, the fold, the redundancy rule and the fact that Arabic runs longer
(deliverables §2.1 to §2.2, §3).

**The answer.** A **slot format**: a document whose sections are the platform's own
slots, fifteen headlines at thirty characters, four descriptions at ninety, as data; the
type system already reserves a character unit and a hard cap for it (`LengthUnit
'chars'`, `Format.hardCap`, `packages/core/src/types.ts`). The **runtime target readout**,
which today says "two minutes left of ten", says "six characters left of thirty" per
slot, with the platform's posture stated in its own words: Google refuses the
thirty-first, Meta shows a hundred and twenty-five and folds the rest. The count is the
packaging counter with its grapheme rule (`packaging.ts:521`). The **card** is drawn as
the studio draws every destination: a static frame with slots and nothing false
(`PackagingPreview.tsx`'s four rules), one frame per platform, as profile data. Google
asks for headlines that do not repeat each other; the studio's **opening likeness**
reading (`tension.ts:91`, how alike section openings are) says "these two headlines
start the same way". The Arabic slot counts itself (§11), and the expansion figure is a
labelled estimate with its source, the shape `visibleEstimate` already has.

What is new: a destination profile that declares its own fields, caps, postures and
slots; today the packaging record is the fixed YouTube six.

## 6. Options chosen, reasons lost, and the writer's own swipe file

**The pain.** Twelve subject lines are written, one ships, the rest and the reasons
vanish into "v3 final FINAL". Copywriters keep swipe files of other people's ads
(Foreplay tools that); nobody keeps the writer's own killed lines where the next slot
can find them.

**The answer.** **Takes** per slot carry a label (the headline's kind: question, how-to,
number, after Caples) and a note; **Cuts** keep every killed line; the craft drawer's
**saved-lines memory with gentle resurfacing** (`craft.ts`, `SavedLine`) becomes the
writer's own swipe file: when the writer is on a subject-line slot, saved and cut
subject lines from this job resurface quietly. The deck prints "options considered"
under an asset from its takes and notes, so the client sees the road not taken. Across
jobs is a later decision (§15).

## 7. What changed, without a red page

**The pain.** Track changes become noise past the first draft; the trade writes prose
change notes by hand; the client asks which version is final (deliverables §1, §2.5).

**The answer.** Named **versions** and the **compare** lens do the deck's job. The deck's
title page prints "V2 of 3, 4 September" from the saved versions; "Since V1" is derived
from the compare: which assets changed, which slots, by how many words, as plain facts
the writer adds one sentence to. The client pack (§12) carries the deck and that note.
The red page exists for whoever asks for it, in the compare lens, and nowhere else.

## 8. Writing at the wrong altitude

**The pain.** Copy for a reader who does not yet know they have the problem opens with
the product. The trade's deepest structural idea, the reader's five stages of awareness
and the market's five stages of sophistication (Schwartz, archived craft §F), lives in
nobody's tool; every source applies it by hand.

**The answer.** The **brief** gains two closed choices, reader awareness and market
sophistication, and the **craft drawer** reorders itself around them: at problem-aware it
offers the problem-agitate-solve sheet first, at product-aware the proof and proposition
sheets, at a tired market the identity sheet. Each sheet is a checklist the writer ticks,
the shape the fifteen-beat sheet already has (`craft.ts:189`); nothing detects a beat.
The promise strip pins the one idea above the work as it does today.

What is new: a closed-choice brief field; a craft catalogue declared per type; the
reorder rule as data.

## 9. The skim and the first five seconds

**The pain.** Readers skim headlines and first lines and decide in seconds; a page that
only works read in full fails. The trade tests this with a five-second look, a real
usability practice not yet in the corpus and to be checked before it is drawn.

**The answer.** **Skim** is the skimmer's read as it stands: title and first line per
block. The **preview lens's clock**, which plays a script past a frame at the speaking
pace, does a second job on a page: at the reading pace it draws a plain line where a
reader is at five seconds and where the phone's first screen ends, an estimate with its
source stated, the shape the description's fold estimate already has. The writer sees
which words a skimmer and a five-second reader actually meet.

## 10. Mandatories forgotten, disclosure missed

**The pain.** A must-say phrase missing from one asset, a must-not-say word present in
another, a sponsored line without its disclosure, an email without its legal footer.

**The answer.** The brief's **mandatories** become a plain check per asset (present,
absent, where) in the checks engine's finding shape (`checks.ts:19`), and a column on the
campaign's coverage bar. The **sponsor fields that compose a disclosure line** (ADR
0080) compose the sponsored copy's line. The email's opt-out facts are profile data with
their sources (CAN-SPAM, RFC 8058).

## 11. The Arabic is a second write, and it drifts

**The pain.** Arabic marketing copy is written as its own creative pass against the same
brief, priced as its own job, and its numbers, mandatories and links drift from the
English; RTL tooling is poor; Arabic runs longer in the same slot (deliverables §3).

**The answer.** The **Translations node** (per section: language, Arabic register,
numerals; marks survive; "source changed, re-check" already shipped, LEX-035, ADR 0064
to 0070) does a second job as **the second write**: the Arabic sits beside the English,
section by section, and both go OUT, both in the deck, each counted against the same
slot caps in its own script. The **translator's note** (ADR 0071) carries the
transcreation decision ("White Friday, not Black Friday") where the client can read why;
do-not-translate marks protect the brand name. A mechanical **pair check** joins the
checks engine: numbers present in both, mandatories present in both, links present in
both, the shape memoQ's QA has without its translation memory, which the trade itself
says is wrong for transcreated copy. The bilingual deck prints Arabic right and English
left once that convention is confirmed first-party, which it is not yet.

What is new: the "both out" posture; the pair checks; the bilingual deck page.

## 12. The deck built by hand, and the hand-off that does not know what is missing

**The pain.** The deck is assembled in Word every time; the designer asks what goes
where; the client approves by email; nobody lists what is missing before it goes.

**The answer.** The **hand-off packet** (a recipe as data, an index page, per-file
notes; ADR 0027, 0086, 0099) prints the deck from the job: the title page with the
version panel (§7), the front matter from the brief (objective, tone, mandatories) and
the derived change note, the style notes, the common elements once, and one table per
asset with the writer's **notes for the designer**, a per-section note that goes out, in
the seam ADR 0025 built for what the next person needs. The **pre-hand-off list** (ADR
0088) grows the copywriter's own items: slots over cap, open promises, claims without
proof, mandatories missing, an Arabic section missing. The **turnover presets** (ADR
0103) give the client pack (deck, change note), the designer pack (deck, notes, the
frames' facts in words, never as images), and the developer pack (strings as CSV and
JSON, keyed). Review states stay a later decision (§15).

## 13. Sequences in time

**The pain.** An email sequence is several messages with a cadence, planned by hand.

**The answer.** A job already holds several documents (ADR 0037). The shelf's timeline,
which derives chapters from sections at a clock, derives the **send calendar** from the
documents' order and each one's declared day offset: a plain schedule in pre-production,
never a send. The Message seeds the sequence's arc (welcome, problem, proof, ask) the way
it seeds any asset (§1).

## 14. Names and lines that must stick

**The pain.** Naming is many candidates narrowed to a shortlist, then cleared for
trademark as a separate later step (Squadhelp's sequence, deliverables §2.9); taglines
live or die on sound and length.

**The answer.** The one-liners surface the type system reserves: every candidate is a
take on one slot; the writer marks sound devices by hand with the highlight marks that
exist (ADR 0035), never a scorer; the length sits beside the recall band as a hint; the
shortlist is the packaging mechanism (one primary, none deleted); clearance notes are
materials linked to the candidate. What is new is the surface.

## 15. Past the edge, named so they are not lost

Cross-project reuse (the client's terms, boilerplate and the writer's swipe file
following them into the next job) sits outside the one-project model and needs its own
decision. Review states (approved, changes required) need a second person in the
studio. Pre-launch panel feedback (Wynter, PickFu) needs an outside panel. Each is
named here and out.

## One mechanism, many jobs

| Studio mechanism | Its job for a video | Its jobs for copy |
|---|---|---|
| Derived documents with birth records (ADR 0038, 0149) | script → newsletter, thread, article | Message → every asset; "the proposition moved" at the sentence; "used in 14 assets" |
| Threads, the keyword filter, the coverage bar (ADR 0095) | story lanes; footage coverage | pillars across the campaign; mandatories per asset; the Arabic present per section |
| Promise marks (ADR 0133) | setup and payoff in a script | the ad's promise paid off on the page; the headline paid off in the body |
| Materials and passage links, Coverage (ADR 0020) | sources under the script | claims to proof; the reader's own words; unused proof |
| Takes, Cuts, saved-lines memory | alternates, the tray, resurfacing | options with a label and a note; the writer's own swipe file; "options considered" in the deck |
| Versions and compare | history, two saves side by side | the deck's version panel; "since V1" derived |
| Runtime target readout | minutes left of the target | characters left of the slot's cap, with the platform's posture |
| Packaging counts, options, frames, safe zones (ADR 0024) | YouTube's fields and surfaces | every platform's slots and cards; the search result row; the inbox row; the share card |
| Opening likeness (`tension.ts`) | how alike section openings are | headlines that repeat each other, which Google asks against |
| Preview clock and the fold estimate | the script past a frame at the speaking pace | the five-second line and the phone's first screen on a page |
| Skim | title and first line per section | the skimmer's read of a page |
| Brief, promise strip, sponsor fields (ADR 0026, 0080) | the one idea; the disclosure line | the one idea; awareness and sophistication; mandatories; the sponsored disclosure |
| Craft drawer checklists (ADR 0004's plain names) | the fifteen-beat sheet | problem-agitate-solve, proof, proposition and identity sheets, reordered by altitude |
| Translations, translator's note, do-not-translate (ADR 0064 to 0071) | captions in another language | the Arabic as its own write, both out; the transcreation note; the pair checks |
| Hand-off packet, pre-hand-off list, turnover presets (ADR 0027, 0088, 0103) | the editor's folder | the deck; the copywriter's missing-list; client, designer and developer packs |
| Timeline lane, derived chapters | chapter times | the sequence's send calendar |
| Pronunciation guide (ADR 0025) | how a name is said | diacritics on a spoken Arabic line |

## What is new, honestly

Seven seams the video never needed, each declared as data so a type carries only what
it declares: a destination profile with its own fields, caps, postures and preview
slots; checks declared per format, with copy's own finders; a craft catalogue declared
per type; a per-section note that goes out; a closed-choice brief field; character-unit
slots; the two-language pair as two writes. Three mechanisms cross documents for the
first time: derivation into many assets, promise pairs, and the coverage bar over a job.

## The first type: the Campaign

Not the ad set alone. The pain that no tool solves is §1, and the mechanism that solves
it is the studio's strongest, already half built. A **Campaign** holds one Message and
the assets cut from it, first a search-ad set and a landing page, then emails; on the
platforms the profiles declare; in English and Arabic as two writes; handed off as one
deck with its missing-list and its packs. It exercises every mechanism in the table and
all seven seams. After it, Web page and Email stand on the same Message; the Email type
absorbs the Newsletter row; UX strings and Naming follow on their own surfaces.

## The owner decides

1. Whether these are the pains, and which answers are in, out, or later.
2. Campaign first, or a different first type.
3. Whether the Email type absorbs the Newsletter row.
4. Whether cross-project reuse and review states are decided now or stay named and out.

The type spec is written from what this page carries once the owner's answers are its
next dated section.
