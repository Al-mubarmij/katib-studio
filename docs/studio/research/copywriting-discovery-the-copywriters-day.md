# The copywriter's day, from first contact to last approval

**Provenance:** claude-sonnet-5 · subagent · 2026-09-06
Brief: reference/copywriting-studio/06-discovery-handoff.md, plus the owner's 2026-09-06 addition (go wider than the questions).

## The question

How working copywriters — freelance, in agencies, in-house — actually move through a job
from first contact to last approval. What they do by hand, in spreadsheets, in Docs, in
Slack, on paper, in their head. What they complain about, hack around, or wish existed.
What the steps really are, not the textbook order; what happens between steps; what gets
lost between them; what they keep from one job to the next and how. This is the hand-off's
§4 question 1 (`docs/studio/reference/copywriting-studio/06-discovery-handoff.md`), read
under the owner's 2026-09-06 instruction: go wider than the question, report everything
met along the way, never pre-load an expected answer.

## Method (sources reached first-hand, sources search-summary only, what was unreachable)

Corpus read first in full (INDEX.md and the fifteen named entries, the two archived
2026-08-11 passes, and parts 1-5 of the copywriting solution) before any web search, so
findings below report only what those do not already hold. Web research went wide rather
than deep on any one practitioner: individual copywriters' own process posts, a step-by-
step client-facing guide, questionnaire templates, and one "day in the life" piece were
fetched directly (first-party, practitioner-reported). Reddit's r/copywriting could not be
searched directly through the available search tool (it returned general encyclopedia
results, not actual thread content) — noted as an honest gap below; Facebook groups and
Slack communities are structurally unreachable by web search/fetch at all. Course curricula
(AWAI, Copyhackers) and named agency templates were checked where a first-party page could
be fetched. Confidence is marked per finding.

Sources reached first-hand (fetched directly): writingwithoutwaffle.com (Jackie Barrie's
own six-step process), bigpicturecopywriting.com (a ten-step client-facing process page),
contentsnare.com (questionnaire structure), meghandowns.co.uk (a working copywriter's own
questionnaire), book180.com (day-in-the-life piece), and others fetched below as the pass
continued.

Search-summary only: aggregated WebSearch result snippets where a direct fetch was not
attempted because the summary already answered the question plainly, marked at each
finding.

Unreachable: live Reddit thread content (r/copywriting, r/freelanceWriters) through the
search tool available; private Slack communities and paid course interiors (AWAI's and
Copyhackers' actual lesson content, as opposed to their public marketing pages); any
platform requiring login (LinkedIn post bodies beyond snippets, Facebook groups).

## Findings, by family

### Derive

**F24. A competitor/website audit is a named, seven-step research process that produces
its OWN deliverable — a report, separate from the copy — before any writing starts**:
define 5-10 competitors, benchmark SEO metrics, analyze keyword targeting via gap
analysis, evaluate backlink profiles, assess content strategy/format/frequency, compare
technical/UX elements, then compile everything into one report (a spreadsheet, deck, or
dashboard) organized by category with charts and prioritized opportunities. What it is:
research work with its own output artifact, done and often SHOWN to the client, before the
brief is even finalized. Who does it: SEO/conversion copywriters (practitioner-reported).
Fact. Meets §2 cleanly — this is a research step, not a writing instrument the studio would
build (competitor scraping and live SEO metrics are explicitly named as out of scope in
the corpus's copywriting-studio-features.md and this pass's own read of part 5). Belongs
to: web pages, sales pages, SEO-driven copy. Source: ryantronier.com/resources/
competitor-website-audit (fetched 2026-09-06). Confidence: practitioner-reported.
Reported for completeness (the hand-off's §4.1 explicitly asks about the research step);
flagged in "Left out and why" below as mostly past the studio's scope (live competitor
data, SEO metrics) except for the one structural fact worth keeping: a project can carry a
RESEARCH FINDINGS document as its own artifact, separate from both the brief and the copy,
consulted before drafting — closer in shape to Materials (ADR 0020) than to a new
instrument.

### Show

**F27. The mini tone guide is sometimes created AS a step inside a specific job, not
assumed to exist beforehand**: where a client has no voice/tone document at all, one
copywriter's own stated practice is to write a lightweight one herself, early in THIS
project, before drafting starts — i.e., the brand-voice artifact is not always inherited
from a prior job; sometimes the first job's own early step IS creating it, as a smaller,
faster version of the fuller "voice guide" the trade otherwise treats as a separate,
cross-project deliverable (F22). What it is: a fallback practice. Who: Jackie Barrie
(first-party). Fact. Meets §2 cleanly. Belongs to: all, especially a brand's first job with
a given copywriter. Source: writingwithoutwaffle.com (fetched 2026-09-06, see F4/F6).
Confidence: first-party seen.
Not already in part 5: this names a real, small, second SIZE of the same artifact
(a "mini" tone guide made in an afternoon, versus F22's fuller cross-project living
document) — evidence that the studio's own voice/tone fields (part 3's brief profile) may
want to support being promoted, later, from a project-scoped answer into the reusable
cross-project object part 1 §15 defers, rather than only existing at one size.

### Check

**F28. A working copywriter's own final editing pass is done against four named,
plain-language criteria evaluated one at a time, not one blended impression**: clarity,
voice & tone, specificity, and SEO — checked in that order as a distinct step AFTER client
feedback is incorporated, immediately before delivery. What it is: a self-check checklist,
run by the writer on their own work, no score attached to any of the four. Who does it:
a website copywriting process (Big Picture Copywriting, first-party). Fact, never a verdict
in the source's own telling — each criterion is a yes/no self-check, not a number. Meets
§2 cleanly: this is exactly the shape ADR 0004 already wants (plainly named checks, no
score) and the craft drawer already ships (part 2's checklist shape, `craft.ts:189`) —
independent confirmation from outside the corpus that a four-item, unscored, named
checklist is real trade practice, not an invented shape. Belongs to: all. Source:
bigpicturecopywriting.com (fetched 2026-09-06, step 9 of its ten-step process). Confidence:
first-party seen.

### Preview

**F29. A real, named practice pulls up the copy document ALONGSIDE a design wireframe
during a review call/video, specifically to head off the "the words don't fit the layout"
surprise before it happens** — one stated benefit given directly: fewer follow-up meetings
and less back-and-forth email because the client sees the words in their real context
during the SAME review as the words themselves, rather than reviewing copy in isolation
and reviewing layout separately. What it is: a review-time practice, not a shipped tool
feature — the wireframe and the copy are two separate files shown together on a shared
screen, not a single integrated preview surface. Who: copywriters using screen-recording
tools for review (search-summary, converging). Fact. Meets §2 cleanly (a static frame with
the writer's words in its slots is exactly the studio's own preview rule, part 2's §2d —
this finding is trade-side evidence that copywriters ALREADY feel the need this answers,
even without a tool that does it natively). Belongs to: web pages, UX copy, ads. Source:
search-summary aggregation on Loom usage in copywriting review (bigpicturecopywriting.com's
own "7 Creative Ways to Use Loom," not independently fetched first-party). Confidence:
search-summary only.

### Structure

**F1. The client questionnaire is a standard, named, near-universal first artifact, and it
has a converging shape.** What it is: a written form sent before any call, so the call is
not spent on facts the client could type. Who does it: nearly every practitioner source
found. Two independent copywriters' own questionnaires: Content Snare's four-section
shape (About Your Business, About Your Brand, About the Copywriting Brief, Technical
Specifications) and Meghan Downs' own six-section one (Your Business, Your Customers,
Your Offer, The Proof is in the Pudding, The Feelings, The Specifics, plus a Deadline
section) — different practitioners, same underlying shape: business facts, audience,
brand voice/tone, proof, and the technical constraints (word limits, SEO keywords, media).
Input: the client typing free text into a form. Output: a document the copywriter reads
before ever opening a blank page. Fact, not verdict. Meets §2's stance cleanly — this is
pre-writing intake, nothing sent or measured. Belongs to: all copy jobs. Source:
contentsnare.com/copywriting-questionnaire (fetched 2026-09-06); meghandowns.co.uk/
client-questionnaire-new-copywriting-projects (fetched 2026-09-06). Confidence:
first-party seen (both are the practitioner's own published questionnaire).
Not already in part 5: the studio's Brief node is six fields the copywriter FILLS FOR the
project; nowhere does the studio model the copywriter SENDING a form the CLIENT fills, and
getting free-text answers back to read against later. That's a different direction of
travel through the same facts.

**F2. A rule-of-thumb the trade repeats: keep the questionnaire under 15 questions, and
only ask what the sales call didn't already answer.** What it is: a stated design
constraint on the intake form itself — too many questions and the client abandons it, or
gives careless one-line answers. Who does it: Content Snare's own advice, echoed across
questionnaire template pages. Fact/verdict: a craft rule stated as advice, not enforced
by any tool. Meets §2 cleanly (a pre-writing craft heuristic). Belongs to: all jobs.
Source: contentsnare.com/copywriting-questionnaire (fetched 2026-09-06). Confidence:
practitioner-reported.

**F3. One practitioner has abandoned the written questionnaire in favor of a live
"kick-off call"**, on the stated reason that a form doesn't let her follow up on an
interesting answer the way a conversation does — the same facts, gathered a structurally
different way. What it is: process choice. Who does it: Meghan Downs (a working
copywriter, first-party). Input: a call, not a form. Output: the same categories of
information the questionnaire would gather, plus follow-up depth a form can't produce.
Fact, not verdict — reported as her own practice, not the trade's rule. Meets §2 cleanly.
Belongs to: all jobs. Source: meghandowns.co.uk (fetched 2026-09-06). Confidence:
first-party seen. This is a genuine tension with F1: the trade has NOT converged on one
answer to "form or conversation" — both are real, live practices, kept here as a named
tension rather than resolved.

**F4. A named, structured wireframe/outline stage sits between the brief and the first
draft**, and it is drawn as a literal named sequence before any prose is written: "Headline
→ Pain Point → Solution → Proof → CTA" for a landing page, "Hook → Story or Offer → CTA"
for an email. What it is: a skeleton the copywriter sketches (on paper or in a doc) before
drafting. Who does it: Jackie Barrie, a working copywriter (first-party). Input: the
brief and the brand voice work already done. Output: a labelled sequence of blocks, empty
of prose. Fact — this is a real, named, distinct STEP with its own name ("wireframing" or
"outlining"), separate from both the brief and the draft, that part 5's plan does not
currently name as its own instrument (part 5 has takes, sections and the craft catalogue,
but no named "sketch the skeleton before you draft" step or surface). Meets §2 cleanly:
derives nothing, generates nothing, is the writer's own hand-drawn scaffold. Belongs to:
web pages, emails, landing pages, most persuasive copy. Source: writingwithoutwaffle.com/
behind-the-scenes-my-copywriting-process-from-brief-to-final-draft (fetched 2026-09-06).
Confidence: first-party seen.

**F5. A named intermediate artifact, bigger than the brief and separate from the copy
itself: the "Brand Messaging Blueprint."** What it is: a document built AFTER the kickoff
call and BEFORE any copy is drafted, holding the elevator pitch, brand framework,
differentiation strategy, audience personas, voice guidelines and SEO keywords — i.e. it
is the synthesized, written-up OUTPUT of the discovery phase, reviewed and approved by the
client BEFORE copywriting starts, as its own deliverable with its own feedback round.
Who does it: a website copywriting process (Big Picture Copywriting, first-party).
Input: the questionnaire, the kickoff call, competitor research, customer interviews.
Output: one document, itself reviewed (a video walkthrough, then 24-48 hours to respond,
typically 1-2 revision rounds) BEFORE a single page of copy is written. Fact, not verdict.
Meets §2 cleanly: this is pre-production synthesis, no sending, no scoring. Belongs to:
web pages, campaigns, brand voice work — anywhere the copy rests on personas and a voice
that need agreeing first. Source: bigpicturecopywriting.com/the-ultimate-step-by-step-
process-for-working-with-a-website-copywriter (fetched 2026-09-06). Confidence:
first-party seen (a practitioner's own published process, client-facing).
Not already in part 5: the closest existing idea is the Message document (part 1 §1) and
the brief profile, but neither is APPROVED BY THE CLIENT AS ITS OWN STEP before any asset
is drafted, with its own dedicated review round separate from the asset review round. This
blueprint-then-copy two-stage approval is a distinct shape from "the campaign starts from
the Message."

### Options and reuse

**F15. A swipe file is built by NICHE/specialty, not as one undifferentiated pile, and it
holds negative examples on purpose ("things you didn't like, so you can avoid them"), not
only good ones.** What it is: sales copywriters save ad copy/headlines/CTAs/formulas;
email copywriters save subject lines, openers, and persuasion techniques; bloggers save
introductions, conclusions, and title tags — i.e., the swipe file's CONTENTS are shaped by
the kind of copy job the writer does, and a swipe file for a niche (SaaS, e-commerce) is
kept SEPARATE from a general one. Who does it: freelance copywriters broadly
(practitioner-reported, converging). Input: an ad, email, or page the writer notices in
the wild. Output: a tagged, filterable entry the writer searches later. Fact. Meets §2
cleanly (never generates; a reference the writer pulls from). Belongs to: all, most
concretely ads, email, headlines. Source: peakfreelance.com/blog/copywriting-swipe-file
(fetched 2026-09-06). Confidence: practitioner-reported (a genre piece, converging with
multiple named tool listings).
Not already in part 5: part 1 §6 names Takes/Cuts/saved-lines as "the writer's own swipe
file" for THIS job's killed lines. This finding is a DIFFERENT, wider thing — a
cross-project library of OTHER PEOPLE'S copy the writer studies (never copies), organized
by niche and by "liked/disliked," which is explicitly named in part 1 §15 as "cross-project
reuse... needs its own decision" and part 4 §7 unit 4. This finding gives that deferred
decision a real shape to work from when it is picked up: niche-tagged, includes negative
examples, referenced at the OUTLINE stage specifically (see F16), and stored in a general
tool (Notion) precisely because no copywriting tool ships this today.

**F16. The swipe file is consulted at a specific, named MOMENT in the workflow: while
outlining, not while staring at a blank page nor after a draft is finished.** What it is:
the practitioner's own stated habit — "reference it whenever you're creating a new piece
of content, especially during outlining" — placing the swipe file's use at exactly the
step F4 above names (the wireframe/outline stage, before prose). Fact. Meets §2 cleanly.
Belongs to: all. Source: peakfreelance.com (fetched 2026-09-06). Confidence:
practitioner-reported.

**F17. Multiple named general-purpose tools compete for the same swipe-file job, and the
trade has NOT converged on one**: Notion (named most often, for tagging/filtering and a
browser clipper), Pinterest (used as a private board, an image-first alternative),
Pocket/Evernote, Google Sheets, and plain email folders (named as the least flexible,
kept-out-of-habit option). Fact, and a genuinely negative finding: no dedicated
copywriting tool anywhere in this pass's research owns "the swipe file" as a first-party,
purpose-built feature — every real practitioner is repurposing a general tool. Meets §2
cleanly. Belongs to: all. Source: peakfreelance.com (fetched 2026-09-06); also confirmed
by the general swipe-file Notion-template marketplace listings found (notion.com/templates,
gumroad.com — search-summary only, not fetched first-party, named only as evidence that a
market of templates for this exists because no tool ships it natively). Confidence:
practitioner-reported for the tool list; search-summary for the marketplace-listing count.

### Compare

**F25. A real, shipped, non-copywriting-specific spreadsheet convention pairs a
human-written CHANGE SUMMARY with a machine-recorded diff for every save**: a "Snapshots"
tab logs a timestamp, the editor's name, a one-line change summary written by a person,
which range/section it affected, and a link to the spreadsheet tool's own native version
history — explicitly described as marrying "human-readable summaries with machine-recorded
diffs" so a team can roll back OR just read what changed and why, without opening the diff
itself unless they need to. What it is: a real, general-purpose (non-copywriting) pattern
for the exact pairing part 5 already ships for copy (a named version plus a compare lens,
part 1 §7) — found here independently, in a completely different tool category, confirming
the same "prose summary + real diff, kept together" shape is a convention the wider
software world converges on too, not something invented for this studio. Who does it:
content-calendar spreadsheet templates and their design guides. Input: an edit. Output: a
one-line human note plus a linked machine diff. Fact. Meets §2 cleanly. Belongs to: all.
Source: influencermarketinghub.com/google-sheets-content-calendar-with-approvals-version-
control (fetched 2026-09-06). Confidence: practitioner-reported (a named template's own
design guide).

**F26. The same spreadsheet convention separates "who CAN approve" from "who DID approve
and when," as two distinct fields, not one**: an Approver dropdown lists the STAKEHOLDERS
eligible to sign off (Social Lead, Creative Director, Client — i.e., approval rights are
named PER ROLE, not per person), while a separate Approval Date field is stamped only when
that named approver actually signs off — plus an "open comments" count that surfaces how
many unresolved feedback items still block that approval. What it is: an approval-tracking
shape. Fact. Which line of §2: names a review-states shape without building it — reported
as evidence for the deferred decision (part 1 §15). Belongs to: all. Source: same as F25.
Confidence: practitioner-reported.

### Hand off

**F30. Rights/copyright transfer to the client is bound to FINAL PAYMENT, as a stated
condition of the hand-off, not an automatic effect of sending the file.** What it is: "upon
final payment, you receive all copy documents and messaging materials with copyright
transfer" — i.e., the hand-off has a real, named legal gate the studio's own hand-off
mechanism has no reason to model (payment is entirely outside the studio, ADR-level) but
which is worth recording because it explains WHY some real hand-offs are staged (a
watermarked or otherwise incomplete deliverable before final payment, a complete one
after) even though nothing in the writing itself changes between the two. Who: Big Picture
Copywriting's own stated process (first-party). Which line of §2: past the line — payment
and legal transfer are outside pre-production entirely; reported per the "go wide"
instruction and named in "Left out and why" below. Source: bigpicturecopywriting.com
(fetched 2026-09-06). Confidence: first-party seen.

**F31. Hand-off commonly includes an OPTIONAL, separately-priced step past the deck
itself: the copywriter assists with getting the words INTO the design** (working directly
with the designer during implementation) **and performs a final review of the live site
before launch**, checking that the copy landed correctly once built. What it is: two real,
named extensions to hand-off that sit right at the edge of the studio's own "ends at
hand-off, before the shoot/build" boundary (CLAUDE.md's de-personalization rule, and part
1's own stance that the studio is pre-production). Which line of §2: at the edge — the
studio's stance says the type ends where that type's writing job ends; for a web-page copy
job the sources themselves describe the writer's own job as sometimes CONTINUING past the
deck, into implementation and a live-site check, which is arguably past "hand-off." Reported
here explicitly as an edge case per the hand-off's §4.7. Source: bigpicturecopywriting.com
(fetched 2026-09-06). Confidence: first-party seen.

**F32. A stated norm: budget for yearly copy updates, because the business, the industry
and the audience all keep changing** — the client relationship, in the sources that name
it, is not "one job, done," but a return engagement on a cadence, even outside a formal
retainer. What it is: an ongoing-relationship convention named at the very end of a
step-by-step, one-project process page — i.e., even a page written to describe ONE job
ends by naming what happens the NEXT time. Fact. Meets §2 cleanly (evidence for
cross-project reuse, part 1 §15's deferred decision, from yet another angle: not just
"the writer's own swipe file follows them" but "the SAME client comes back on a cadence and
expects their own prior job's facts to still be there"). Belongs to: web pages,
brand voice. Source: bigpicturecopywriting.com (fetched 2026-09-06). Confidence:
first-party seen.

### Collaborate and review

**F9. Two real, opposed conventions for HOW feedback is given exist side by side, and one
practitioner names why written comments actively hurt the work.** What it is: (a) live
spoken conversation — phone/face-to-face, 5-10 minutes even for a whole blog post — versus
(b) the client rewriting the copy directly inside a shared document. Who does it: Laura
Summerhayes (a working copywriter, first-party) names (b) as the WORSE of the two,
explicitly: when a client rewrites in the document, the copywriter has to interpret
written comments without the conversational nuance behind them, and the result is
literally "a mish-mash of two voices" — a real, named failure mode of the most common tool
(inline comments/track changes) that this pass had not seen named this specifically
anywhere in the corpus. Input: a draft. Output: either a recorded conversation's worth of
notes, or a document with someone else's words typed into it. Fact/verdict: a craft
opinion, stated plainly by a named practitioner, not a universal rule. Which line of §2:
meets it (no sending/scoring — this is about HOW review happens, which the studio doesn't
do today with a second person at all, so it's evidence for a later feature, not a build
now). Belongs to: all copy jobs, especially blog/prose. Source: yourwordsmatter.substack.com/
p/how-to-give-feedback-to-your-copywriter (fetched 2026-09-06). Confidence: first-party
seen (a named practitioner's own stated view).
Not already in part 5: part 1 §15 names "review states... need a second person in the
studio" and defers it. This finding sharpens WHY that matters beyond just a status field —
the trade's own experience is that the FORM feedback takes (a conversation vs. a document
edited by someone else) changes the outcome, not just the status. A future review-states
feature should weigh conversational/audio feedback attached to a place in the text, not
only a second person's typed edits.

**F10. Async video is a real, named, increasingly common feedback channel, distinct from
both a live call and written comments: the copywriter or client records a screen-recorded
video walkthrough (Loom) instead of scheduling a meeting.** What it is: one party narrates
over the document/wireframe on screen, the other watches on their own time and can reply
with their own recorded video. Who does it: named across multiple copywriter-run
businesses (Big Picture Copywriting names this explicitly in its ten-step process — "video
walkthrough of the messaging blueprint," "Loom-and-Zoom feedback method" — a named,
branded pairing of async video plus a live call only when needed). Input: a document or a
messaging blueprint on screen. Output: a recorded narration; a threaded video reply. Fact.
Meets §2 cleanly — nothing sent externally, no scoring, it's a review MECHANISM, out of
the studio's reach as a single-writer tool today but a real, concrete third form (besides
live call and written comment) worth naming for the "review states" deferred decision
(part 1 §15). Belongs to: all jobs, most visibly web/campaign work with a messaging
blueprint stage. Source: bigpicturecopywriting.com (fetched 2026-09-06); Big Picture
Copywriting's own "7 Creative Ways to Use Loom" post and benjaminculbreth.com/my-thoughts/
how-to-use-loom-in-your-freelance-business (search-summary, not independently fetched).
Confidence: first-party seen for the ten-step process; search-summary for the dedicated
Loom posts.

**F11. A concrete, load-bearing craft rule for the copywriter's own SIDE of the
conversation, not the client's: challenge feedback that conflicts with the original
brief, rather than silently complying.** What it is: when a client's feedback would
undercut the brief's own stated objective, the trade's own advice is to push back and
explain why, using the brief as the shared reference point both sides agreed to earlier —
i.e., the BRIEF is invoked mid-review as the standard the feedback itself gets checked
against, not just as a pre-writing document. Who does it: Laura Summerhayes (first-party).
Fact/verdict: a craft stance. Meets §2 cleanly. Belongs to: all. Source:
yourwordsmatter.substack.com (fetched 2026-09-06). Confidence: first-party seen.
This is a real instance of something parts 1-5 don't currently do: read the BRIEF back
during review, not only before writing. The brief today (part 1 §8, part 3 §3) is pinned
above the work while writing; nothing shows it beside a piece of FEEDBACK to check the
feedback against it.

**F12. Revision limits are a named, explicit contract term almost everyone in the trade
states in writing up front, and scope creep is described as the single most common
practical failure — not a rare edge case.** What it is: contracts/scope-of-work documents
name an exact number of revision rounds (commonly two), define what counts as "a
revision" versus new work, and price additional rounds separately (one practitioner's
own stated figure: $200/hour past the agreed scope). Who does it: near-universal across
every contract-template and scope-creep source found. Input: the signed
agreement/proposal. Output: a hard boundary the copywriter enforces mid-project. Fact,
not verdict. Meets §2 cleanly (a pre-production, pre-hand-off business fact — nothing
sent or measured). Belongs to: all. Source: weareindy.com/blog/scope-of-work-template-for-
copywriters, kimhobson.com/copywriting-blog (fetched 2026-09-06, first-party for the
specific tactics), creativeagencybook.com, elnacain.com (search-summary). Confidence:
first-party seen for Kim Hobson's own account; search-summary for the general contract
convention.

**F13. A named, concrete counter-tactic against scope creep: build 20% padding into the
project estimate up front, so small trivial asks absorb into the estimate without a
renegotiation, while anything bigger triggers a formal quote.** What it is: a pricing/
scoping habit distinct from "just say no" — a buffer sized in advance for the ordinary
noise of small requests. Who does it: Kim Hobson (first-party). Fact. Meets §2 cleanly
(a business practice, not a writing instrument — reported because the hand-off's §4.1
explicitly asks what copywriters "hack around"). Belongs to: all, especially freelance.
Source: kimhobson.com/copywriting-blog/2022/7/15/how-to-avoid-scope-creep-as-a-freelancer-1
(fetched 2026-09-06). Confidence: first-party seen.

**F14. Even free scope-creep additions are written down and shown to the client as a
discounted line item on the invoice** — i.e., "free" work is never actually invisible;
it's priced at its real value and then marked down to zero, so the client sees exactly
what they were given for nothing. What it is: an invoicing/transparency habit. Who does
it: Kim Hobson (first-party). Fact. Meets §2 cleanly (past hand-off, a business practice —
reported for completeness per the owner's "go wide" instruction, named as past the
studio's own scope in "Left out and why" below). Belongs to: all. Source: same as F13.
Confidence: first-party seen.

### Arabic and bilingual
(placeholder — filled below)

### The day and the workflow

**F6. The trade's own six- and ten-step process pages agree on the same skeleton, in this
real order: discovery/questionnaire → kickoff call → voice/messaging synthesis (its own
approval step) → outline/wireframe → first draft (a private, messy "internal editing"
pass BEFORE the client sees anything) → client feedback round(s) → polish/final edit →
delivery.** What it is: the real order two independent copywriters describe, not the
textbook AIDA/PAS order of the COPY itself, but the order of the WORK. The load-bearing
thing textbooks don't say: there are 2-3 rounds of the copywriter editing their OWN first
draft alone, invisibly, before the client ever sees a "first draft" — what the client
calls "draft 1" is really the writer's draft 3 or 4. Who does it: Jackie Barrie (six
steps) and Big Picture Copywriting (ten steps), independently, converging on the shape.
Fact. Meets §2 cleanly. Belongs to: all copy jobs. Source: writingwithoutwaffle.com and
bigpicturecopywriting.com (both fetched 2026-09-06). Confidence: first-party seen, two
independent sources.
Not already in part 5: this "hidden self-revision before the visible first draft"
distinction is not named anywhere in parts 1-5 or the corpus. It matters for a studio
because a version history that only starts counting at "V1 sent to client" would silently
discard the writer's own private draft history — a real writer keeps that history too,
just never shows it to the client. This is a genuine finding about what "Versions" needs
to distinguish: writer-private versions vs. client-facing versions, which is a distinction
this studio's version/compare mechanism (part 1 §7) does not currently draw.

**F7. A working copywriter's day is genuinely interrupt-driven, not block-scheduled**:
checking email/Slack/briefs first thing, a creative meeting to ideate headlines/taglines
WITH other people (an art director, a strategist) before any solo writing happens, a
protected "deep work" block for drafting, then feedback sessions "intermittently
throughout the day" in the afternoon — the explicit description is "you take notes,
revise, and roll with it," i.e. context-switching between drafting and live feedback is
normal, not exceptional. What it is: the shape of a day, not a job. Who does it:
in-house/agency copywriters generally (search-summary, a "day in the life" genre piece).
Input/output: n/a (a description of time use). Fact/inference blend — this specific piece
reads as a composite "typical day" rather than one named person's diary, so it is treated
as a genre convention rather than a single confirmed data point. Meets §2 cleanly. Belongs
to: all, especially agency/in-house. Source: book180.com/blogs/working-in-copywriting
(fetched 2026-09-06). Confidence: search-summary / genre-piece — flagged lower confidence
than F1-F6 because the source itself reads as an illustrative composite, not a single
practitioner's own account.

**F8a. Voice-of-customer interviews happen on a fixed clock BEFORE the project officially
starts, not as a task inside the writing phase.** What it is: as soon as the contract is
signed, the client is prompted to line up 4-6 past/current customers; the copywriter
schedules the calls to happen in what she calls "Week 1," at least two weeks before the
project's writing work begins. Who does it: Kelsey O'Halloran (first-party) and Annie
Maguire's template (search-summary), converging. Input: a signed contract. Output: a
scheduled batch of calls that finish BEFORE drafting starts. Fact. Meets §2 cleanly
(research, not writing; nothing sent or scored). Belongs to: sales pages, web copy,
campaigns — anywhere voice-of-customer material feeds the brief. Source:
kelseyohalloran.com/blog/a-look-inside-my-voice-of-customer-interview-process (fetched
2026-09-06); anniemaguire.com/how-to-conduct-a-customer-interview (search-summary).
Confidence: first-party seen for O'Halloran's own account.
Not already in part 5: part 1 §4 already treats interview notes as Materials the writer
links from. This finding adds the TIMING that part 5 doesn't model: the interviews are
scheduled and completed on their own clock, structurally BEFORE the project's document
even exists, which argues for materials being addable to a project before its first
document is created, not only alongside a document already in progress.

**F8b. The interview itself has a fixed micro-structure the copywriter transcribes
without editing first: one person asks, one person takes near-verbatim notes capturing
both facts AND feelings, recorded audio is sent to a transcription service, and only
AFTER 4-6 interviews are complete does the copywriter go back and highlight recurring
phrases, words and themes across ALL of them at once** — the pattern-finding step is
explicitly a SEPARATE, later pass over the whole set, not done interview-by-interview.
What it is: a two-phase capture-then-synthesize method. Who does it: Kelsey O'Halloran
(first-party); "send audio files to a transcription service" independently corroborated
(search-summary, other VoC guides). Fact. Meets §2 cleanly. Belongs to: sales pages, web
copy, case studies. Source: kelseyohalloran.com (fetched 2026-09-06). Confidence:
first-party seen.
This is a concrete, real precedent for something the studio's Materials/Coverage mechanism
(ADR 0020) doesn't do today per part 2's own account: highlighting recurring PHRASES
across MULTIPLE separate source documents at once, as its own pass, distinct from linking
one passage from one material into one piece of copy.

**F8c. A customer quote destined for the copy is sent BACK to the customer for explicit
approval before it is used** — a real, named, separate mini-approval loop nested inside
the larger project, between the copywriter and a THIRD party (the customer), not the
client who hired the copywriter. What it is: after the copywriter picks a strong quote
from the interview notes, she emails the customer asking permission to publish it. Fact.
Meets §2 cleanly (this is evidence for a later review-states feature, not a build now —
part 1 §15 defers review states generally; this shows a second, DIFFERENT kind of
approval loop exists in the trade beyond client sign-off: source-level consent for a
quoted line). Belongs to: sales pages, case studies, testimonials. Source:
kelseyohalloran.com (fetched 2026-09-06). Confidence: first-party seen.

**F8. Ideation for headlines/taglines/concepts is frequently done ALOUD, in a room, with
other people (an art director, a strategist), not alone at a keyboard.** What it is: a
real, load-bearing fact about WHERE the earliest words of a piece of copy come from in an
agency setting — a synchronous creative meeting, not a solitary drafting session. Who does
it: agency copywriters (search-summary). Meets §2 cleanly (craft, pull-only, nothing
generated). Belongs to: ad campaigns, brand voice, naming — anywhere a headline or concept
is the unit. Source: book180.com (fetched 2026-09-06). Confidence: search-summary /
genre-piece.
Worth naming for the studio because every instrument in parts 1-5 assumes one writer alone
with the document; nothing models "several people talking through options out loud before
anyone types," which is a real and common way copy actually starts in-house/agency (though
outside a single-writer tool's reach — reported as a finding, not a proposal).

**F18. The single most-repeated complaint across the whole trade, independent of any one
source, is the vague brief — and the vague WORDS are a named, recurring, closed-ish set**:
"punchy," "zingy," "fresh," "pop," "make it sing" — adjectives with no operational meaning
the copywriter can act on, forcing draft after draft with "very little genuine progress
made between each round." A named, sharper version of the same complaint: a client says
"I don't like it" but cannot say WHY. What it is: a pattern named across independent
trade-opinion pieces. Who: the trade broadly (search-summary, converging strongly — this
is the single most consistently repeated complaint of the entire research pass). Fact.
Meets §2 cleanly: this is exactly why a plain-language brief with closed structured fields
(part 3 §3's six lines) is the right shape rather than an open text box — this finding is
independent confirmation FROM THE COMPLAINT SIDE of a design choice part 3 already made
for other reasons. Belongs to: all. Source: aggregated across thedrum.com/opinion (title
"Darth Vaguer: why a copywriter's enemy is the unclear brief," content itself could not be
fetched — the fetch returned an empty page, so this rests on the WebSearch summary of it
plus corroborating snippets from jeremymac.com and writewiser.co.uk), search-summary only.
Confidence: search-summary only (the direct fetch failed; noted as an honest gap below).

**F19. Named, concrete reasons WHY the brief comes back vague, stated as genuine
practitioner empathy rather than blame**: the client hasn't clarified their OWN vision
yet; the client assumes the copywriter will "figure it out"; the client doesn't know what
a brief should even contain, because they've never hired a copywriter before and don't
know how copywriters work. Fact. Meets §2 cleanly (explains, doesn't propose). Belongs to:
all. Source: search-summary aggregation across the same pass as F18. Confidence:
search-summary only.

**F20. Freelance copywriters name a specific, recurring accounting trap: the "effective
hourly rate" is much lower than the quoted/billed rate, once proposals, admin, invoicing,
taxes and client-communication time (all unbilled) are counted** — one stated example:
billing 30 hours at $100/hour while spending 15 additional unbilled hours means the real
rate is $66/hour, not $100. What it is: a business-side pain named directly in response to
"what do you complain about." Fact. Which line of §2 it crosses: PAST the line — this is
business accounting, not a writing instrument, named here per the owner's "go wide, report
everything" instruction rather than proposed as a feature. Belongs to: all, freelance
specifically. Source: search-summary aggregation (rize.io/blog/freelance-time-tracking and
related). Confidence: search-summary only.

**F21. A named contract mechanism for a client who goes silent mid-project: a "pause
clause"/response-time clause that lets the copywriter formally stop billable work after a
defined silence window (commonly 5 business days), followed by a factual, dated check-in
message, then a formal notice citing the contract's own termination clause** — and the
first, non-negotiable rule stated is to STOP WORKING immediately rather than continuing on
spec hoping the client resurfaces. What it is: a real, concrete escalation procedure with
named steps and timings. Fact. Which line of §2: past the line — a business/contract
practice, not a writing instrument; reported per the "go wide" instruction. Belongs to:
all, freelance specifically. Source: whatshouldicharge.io/guides/what-to-do-when-a-client-
ghosts-you (fetched 2026-09-06). Confidence: first-party seen (a named guide's own stated
process, though the site is an advice/tool vendor, not an individual practitioner's own
diary).

**F22. A named, structured seven-trait definition of a "living" (as opposed to static)
brand-voice/style guide exists in the trade, with a stated four-step maintenance process**:
(1) explicit single ownership (a named person accountable, not a shared/orphaned doc),
(2) a set review cadence tied to team size (quarterly for high-output teams, annual for
small ones) PLUS event-triggered updates (a rebrand, a new product, a new channel),
(3) a feedback channel so anyone using the guide can flag a gap or propose an addition,
(4) version-controlled changes that carry a date and the REASON for the change, not just
the new text. What it is: a maintenance discipline for a document every practitioner
source agrees exists (the style/voice guide, already in part 5 as the term list and tone
words) but that parts 1-5 do not currently model as something that gets REVISED across
jobs, with its own change history and a stated reason per change. Fact. Meets §2 cleanly
(a craft/business discipline, not a sent artifact). Belongs to: all, especially where a
voice guide serves multiple projects for one client. Source: proofed.com/knowledge-hub/
how-to-create-a-living-style-guide (fetched 2026-09-06). Confidence: practitioner-reported
(a content-agency's own published methodology, not one individual copywriter's diary).
This sharpens part 1 §15's deferred "cross-project reuse" decision: a voice guide is not
just a document that FEEDS forward into new jobs (part 1's framing) — the trade's own
practice is that the guide itself keeps CHANGING, with its own dated history of why, which
argues for treating it as a versioned object rather than a static seed value copied at
project creation.

**F23. In-house, agency and freelance copywriting are named as genuinely different DAY
SHAPES, not just different pay structures**: in-house work is described as fixed hours,
one brand's voice mastered deeply, a team of marketers/SEO/PM colleagues to lean on, and
NOT choosing which projects to work on; agency work is described as the most complex
approval process and the longest revision turnaround of the three, because more people
sign off; freelance is described as the most schedule control but the most
"feast-and-famine" cycle — during slow periods, nearly all working time goes to finding
the NEXT client rather than any billable writing at all. What it is: a genre-level
comparison, converging across several practitioner-run comparison posts. Fact. Meets §2
cleanly (this is workplace context, reported per "the copywriter's day" question directly).
Belongs to: all. Source: search-summary aggregation (profiletree.com, ameliepollak.com,
scribblecopy.com, thecopybrothers.com — none independently fetched first-party this pass).
Confidence: search-summary only, though converging across five independent comparison
pieces.
Not already in part 5: the studio's single-writer, single-project model implicitly assumes
something closer to the freelance/solo shape throughout; this finding names, plainly, that
the AGENCY shape (multiple sequential sign-offs, slower by design) and the IN-HOUSE shape
(one brand mastered over many separate small jobs, a team to consult) are real, different
day-shapes a "broad audience of writers" (CLAUDE.md's own standard) includes, not only the
solo freelancer the corpus's other sources mostly speak from.

**F33. A whole named category of all-in-one "client management" software (Dubsado,
HoneyBook, Bonsai) exists SPECIFICALLY for freelance creatives, bundling proposal,
contract, invoicing, scheduling and automated follow-up into one tool used ACROSS every
client, not per-project** — i.e., the trade's real infrastructure for "what gets kept from
one job to the next" is, for a large share of freelancers, a business-operations tool
entirely outside any writing surface: the client record, the signed contract, the payment
schedule and the automated reminder sequence live there, while the copy itself lives
somewhere else (Docs, the deck). What it is: a real, named tool category. Which line of §2:
past the line — this is business operations, not a writing instrument, and squarely
outside a pre-production writing studio's reach; reported per the "go wide" instruction
and named in "Left out and why." Source: search-summary aggregation across
wayfront.com, hellobonsai.com, solopad.io (fetched 2026-09-06, none independently verified
against the vendors' own first-party pages beyond the aggregator descriptions). Confidence:
search-summary only.

**F34. A named six-state task-status vocabulary for tracking copy deliverables through a
board (not a review decision, a WORK-ITEM status)**: Open, In Progress, Needs Input,
Delayed, Complete, Cancelled — distinct from the review/approval status sets already found
(Ziflow/Filestage's Approved/Changes required/etc., already in the corpus's
copywriting-deliverables-and-tools.md §2.5). What it is: the task board's own state, tracked
per deliverable (a web page, a blog post, a social campaign) as a column or a status field,
separate from whether the COPY inside that deliverable has been reviewed. Fact. Meets §2
cleanly — a plainly labelled status, not a score, consistent with ADR 0004. Belongs to:
all, most visibly agencies juggling several deliverables per client. Source: search-summary
aggregation (clickup.com's own named copywriting template, fetched via search summary,
2026-09-06). Confidence: search-summary only.
Worth naming because it is a DIFFERENT status axis than the review-states question part 1
§15 defers: "Needs Input" specifically names the state where the deliverable is BLOCKED
waiting on something from the client (an asset, an answer, a missing fact) rather than
waiting on a review decision — a real, distinct blocked-on-the-client state this pass did
not see named anywhere else in the corpus.

### Arabic and bilingual

No new findings for this family from this pass's own question (the copywriter's day).
The corpus already holds first-hand findings on Arabic/bilingual copywriting PRACTICE
(as opposed to workflow specifically) in `copywriting-deliverables-and-tools.md` §3
(the "two separate writes against one brief," "White Friday" transcreation, Arabic-right/
English-left layout, RTL tooling in Word/Docs) — this pass's own web research did not
target Arabic sources specifically, since the hand-off assigns that question (§4.5) to a
separate agent. Nothing Arabic-specific surfaced incidentally while researching the day/
workflow question; the sources fetched (Kate Toon, Big Picture Copywriting, Kim Hobson,
Kelsey O'Halloran, Meghan Downs, Jackie Barrie, Laura Summerhayes) are all English-language
Western/Anglophone practitioners, which is itself worth naming as a gap: this pass cannot
say whether the DAY (the sequence of steps, the questionnaire, the kickoff call, the
scope-creep tactics) looks the same for a Gulf/MENA copywriter, only that the deliverable
PRACTICE differs (per the existing corpus entry).

## Found along the way

- **A copy AUDIT is a named, separately-sold engagement type, distinct from writing new
  copy** — the unit of work is a review REPORT on copy that already exists, not a fresh
  deck. One source's own title poses the distinction directly: "Website copy rewrite vs
  copy audit: what's the difference?" This means "what a copywriter is engaged for" (part
  1's opening framing: "a website, a campaign, one asset") has a genuine fourth shape this
  pass had not seen named: an engagement whose whole deliverable is a critique of copy the
  studio never touched at all. Source: thecovecopy.co.uk/blog/website-copy-rewrite-vs-
  copy-audit-whats-the-difference (title and search-summary only, not independently
  fetched). Confidence: search-summary only.
- **Copyhackers' own public curriculum states its steps in an order that puts writing
  LAST, almost as an afterthought**: "research, strategy, message planning, testing,
  optimization… and occasionally, writing" (the source's own words, including the ellipsis
  and "occasionally"). This is a genuinely striking, quotable framing of the trade's own
  self-image — writing the actual words is described as the smallest part of the job by a
  training company that sells copywriting courses. Source: copyhackers.com marketing pages
  (search-summary). Confidence: search-summary only, and it is marketing copy for a paid
  course, not a neutral account — read as the trade's rhetoric about itself, not a verified
  time-allocation fact.
- **AWAI's flagship paid program bundles a swipe file AS a teaching artifact**: the "Hall
  of Fame book," a curated collection of famous sales letters with commentary on why each
  one works, given to every student as part of the ~700-page course manual. This is a
  different use of a swipe file than F15-F17 (a working copywriter's own ongoing personal
  library): here the swipe file is a fixed, finished, annotated TEACHING object, not a
  living personal collection. Source: search-summary aggregation on AWAI's Accelerated
  Program. Confidence: search-summary only.
- **A creative brief template that DOES include a formal step for circulating the
  document to stakeholders as its own numbered step** ("Stakeholder Sharing," step 11 of
  HubSpot's own 11-step brief-writing guide) — worth naming beside F1's finding that no
  copy-DECK source showed a formal sign-off field: the BRIEF-writing guides (HubSpot,
  general marketing) and the DECK-writing guides (Kate Toon, Copywrite Matters, Copywriter
  Collective) are two different genres of source, and only the brief side names an explicit
  "share it with people who need to approve it" step, even though neither shows an
  in-document signature field. Source: blog.hubspot.com/marketing/creative-brief (fetched
  2026-09-06). Confidence: first-party seen.
- **The Meta primary-text truncation figure and the general "options considered" shopping
  landscape** were already well covered by the existing corpus (copywriting-deliverables-
  and-tools.md) and are not repeated here as new; noted only to confirm this pass did not
  re-buy them.

## Honest gaps (what could not be reached or confirmed)

- **Reddit (r/copywriting, r/freelanceWriters) could not be reached at all.** WebSearch
  queries scoped to `site:reddit.com` returned unrelated results (Wikipedia articles,
  Fiverr blog posts), and a direct WebFetch of a Reddit search URL was refused by the tool
  itself ("Claude Code is unable to fetch from www.reddit.com"). This is a real, structural
  gap: Reddit is one of the hand-off's own named source types (§3, "community threads") and
  is plausibly where the most CANDID complaints and hacks live — the practitioner blog
  posts fetched in this pass are all curated, published-for-marketing content, which may
  under-report messier, more embarrassing, or more mundane real workflow details (a
  disorganized inbox, a lost file, a client who never replies to Slack) that a blog post
  written to attract clients would not admit to.
- **Facebook groups, Slack communities, and any platform behind a login wall are
  structurally unreachable** by the tools available this pass — named plainly rather than
  silently skipped, since the hand-off names these as real source types too.
- **No first-party large-agency internal process document (Ogilvy, WPP, a major network's
  own creative-ops handbook) was found or fetched.** This repeats and reconfirms the exact
  same gap the existing corpus already names in `copywriting-deliverables-and-tools.md`
  ("Honest gaps"); this pass's own searches (job postings, agency comparison pieces) did
  not surface one either. Every step-by-step process source fetched is a solo
  practitioner or small studio's own published methodology.
- **Paid course interiors (the actual lesson content of AWAI's Accelerated Program or
  Copyhackers' Copy School, as opposed to their public marketing pages) were not
  reachable** — everything reported about them (F-tagged findings mentioning AWAI/
  Copyhackers, and the "Found along the way" items above) rests on the courses'
  OWN PUBLIC MARKETING description of themselves, not a verified table of contents or a
  student's own account of what is actually taught.
- **The Drum's own article ("Darth Vaguer...") returned an empty page on direct fetch** —
  F18/F19 rest on the WebSearch tool's own summary of that piece plus corroborating
  snippets, not a direct read of the source text. Flagged rather than silently upgraded to
  "first-party seen."
- **Whether the day-shape found here (freelance solo-practitioner heavy) holds for a
  Gulf/MENA copywriter's actual day** was not tested — every practitioner source reached
  is Anglophone and appears Western-market; see the Arabic and bilingual section above.
- **book180.com's "day in the life" piece reads as an illustrative composite** ("Morning:
  9:00-12:00... Midday...") rather than one named person's own diary, and could not be
  confirmed as describing a REAL individual's day as opposed to a genre convention written
  for the piece itself — flagged at F7/F8 and carried here as a standing caveat on both.
- **The exact frequency of client-side use of async video (Loom) versus a live call versus
  written comments across the WHOLE trade** was not measurable from what this pass could
  fetch — F9/F10 report three real, named, coexisting conventions, but nothing found states
  which is more common, only that all three are real and named.

## Left out and why

- **Everything downstream of pre-production**: payment gating of rights transfer (F30),
  client-management/invoicing SaaS (Dubsado/HoneyBook/Bonsai, F33), effective-hourly-rate
  accounting (F20), and the ghosting/pause-clause contract mechanics (F21) are all reported
  above because the hand-off's §4.1 explicitly asks what copywriters "complain about, hack
  around, or wish existed," and these are real, load-bearing parts of that answer — but
  every one of them is business operations, not a writing instrument, and sits outside a
  pre-production writing studio's reach (§2's own stance) by a wide margin, not narrowly.
  Left in the findings (never dropped, per the brief), left OUT of "what a studio could
  hold on screen."
- **Live competitor/SEO research tooling** (F24's audit process, and Surfer SEO/Clearscope
  already named in the existing corpus) — the DATA-GATHERING half (live rankings,
  backlinks, traffic estimates) is explicitly out of scope for a local-first, pre-
  production studio with no live web access; only the STRUCTURAL fact (a research findings
  document as its own artifact, read before drafting) was kept as potentially relevant.
- **Post-hand-off implementation assistance and the final live-site review** (F31) were not
  chased further once found, because they sit past the studio's own "ends at hand-off"
  boundary (CLAUDE.md's de-personalization rule, part b) — reported once, as an edge case
  for the owner (hand-off §4.7), not developed further.
- **Course-interior curricula** (AWAI's 41 chapters, Copyhackers' 14 modules) were not
  pursued past their public marketing pages once it became clear the actual lesson content
  sits behind a paywall — judged lower value than spending the same time on more
  practitioner accounts of the real day, given this pass's mandate to go wide rather than
  deep on any one source.
- **Named large agencies' own public "our process" marketing pages** (a search for
  VaynerMedia/72andSunny/BBDO-style public process pages was not attempted this pass,
  beyond the general agency-comparison pieces already fetched) — deprioritized because the
  existing corpus already names this exact gap and this pass's time went instead toward
  sources with concrete, first-party, checkable process detail.

## Index line to add

- [The copywriter's day, from first contact to last approval](copywriting-discovery-the-copywriters-day.md)
  — a DISCOVERY pass (owner's 2026-09-06 "go wider than the questions" instruction) on how
  working copywriters actually move through a job. The load-bearing findings: the client
  QUESTIONNAIRE (F1-F3) and a synthesized, CLIENT-APPROVED "Brand Messaging Blueprint"
  (F5) sit BEFORE any copy is drafted, as their own reviewed artifacts; a named
  wireframe/outline stage (F4) sits between the brief and the draft; what the client calls
  "draft 1" is really the writer's own third or fourth private pass (F6); feedback happens
  through three real, coexisting, unresolved-tension conventions — live conversation,
  written comments (named as actively HARMFUL by a practitioner, producing "a mish-mash of
  two voices," F9), and async video (Loom, F10); the brief is invoked mid-review to push
  back on feedback that contradicts it (F11); voice-of-customer interviews run on their own
  two-week clock before the project starts and are synthesized as a SEPARATE later pass
  across all interviews at once (F8a-F8c); a swipe file is niche-tagged, keeps DISLIKED
  examples on purpose, and is consulted specifically at the outline step (F15-F17), and no
  dedicated copywriting tool owns this — every real practitioner repurposes Notion,
  Pinterest, or a spreadsheet; scope creep and vague briefs ("punchy," "zingy," "I don't
  like it" with no reason) are the trade's most-repeated named pains (F12-F14, F18-F19); a
  "living" style guide has a named seven-trait definition and a four-step maintenance
  discipline with explicit ownership and a dated change reason (F22); and review/approval
  states appear in real, shipped, non-copywriting tools as a status distinct from
  work-item status (F26, F34). Checked 2026-09-06.
