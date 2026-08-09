# Deewan — What It Is and the Whole Journey

A product-intent document. No code, no implementation detail — this describes
what the system should do and how it should feel to use, end to end, so it can
be reviewed for gaps. Written 2026-07-30.

---

## 1. What Deewan is

Deewan is a **private working instrument for one person** who researches,
writes, and presents an Arabic political/current-affairs YouTube show. Each
episode of the show has exactly two working documents — a **research document**
(everything gathered) and a **script** (what was actually said on air; the
script is a restatement drawn from the research, never an independent source).
Aired episodes link to their YouTube video, whose statistics and comments the
system collects.

Deewan's job is **augmentation, not automation**: it surfaces information,
reduces mechanical toil, deeply understands and organizes what already exists
across all episodes, and helps the owner think and write — while the owner
remains the one deciding and acting. The measure of every feature is: *does
this make the owner sharper and faster at work they are still doing
themselves?*

### What Deewan is not

- Not a publishing pipeline. It never posts, uploads, schedules, or edits
  anything on YouTube. It only reads from there.
- Not an editorial workflow. There is one user. No roles, no reviewers, no
  approvals, no sign-offs, no locks against the owner, no queue of "decisions
  waiting." The owner may edit everything, always.
- Not a ghostwriter. It does not draft the show by default. It prepares the
  ground the owner writes on: memory, evidence, patterns, audience signal.
- Not a guesser. It never infers what the owner meant from filenames, titles,
  or structure. The owner **declares**; the system files, remembers, and
  connects. Where the system computes something (an extraction, a match), the
  result is labeled as computed, carries a receipt showing where it came from,
  and is correctable or deletable by the owner in one step.

### Operating principles (every feature must pass these)

1. **Declaration replaces inference.** The owner states what a thing is; the
   system never guesses identity or intent.
2. **Act, don't ask — with undo.** Mechanical steps with no judgment in them
   (filing an attached document, fetching stats for a declared video) happen
   without confirmation ceremonies. Anything automatic is visible, receipted,
   and reversible in one step. A confirmation ritual is never a substitute for
   an undo.
3. **Computed ≠ true.** Machine-extracted facts, matches, and clusters are
   candidates with provenance, presented as such. The owner's corrections are
   final and remembered.
4. **Honest surfaces.** A page never implies machinery that doesn't exist. An
   empty state says why it's empty and what would fill it. "Not in the
   corpus" is a first-class answer. Numbers shown are stored, never invented.
5. **Arabic content is first-class.** All show content is Arabic and renders
   correctly (right-to-left, Arabic numerals where configured). Interface
   chrome may be English.
6. **The corpus compounds.** Every episode enriches a permanent, queryable
   memory. This week's script is next week's reference material.
7. **Simplicity bar.** Anything that is very hard to build, isn't repetitive,
   has low return for its complexity, and is easy to do manually — should not
   be in the product.

---

## 2. The world Deewan models

- **Episode** — the unit of the show. Has a title, number/season, a stage
  (in development → scripted → aired → archived), and its two documents. A
  brand-new episode with only a research document (or only a title) is a
  normal state, never an error.
- **Research document** — everything gathered for an episode: facts, sources,
  numbers, dates, arguments, tangents. Typically much more than airs.
- **Script** — what was said on air. A restatement of part of the research.
  The system never transcribes video and never inspects video content; the
  script *is* the aired text, by definition.
- **Video** — the episode's YouTube upload, linked by the owner pasting its
  URL. The link is the owner's declaration; nothing matches titles or guesses.
- **Audience data** — per video: view/like/comment counts over time, and the
  comments themselves (text, likes, whether they ask a question).
- **Claims** — checkable factual statements (dates, statistics, assertions)
  extracted from the documents, each carrying: which episode, which document,
  and whether that document was research or script. Because the script
  restates the research, the same fact appearing in both is **one fact with
  two appearances**, never two facts.
- **Entities** — recurring people, places, organizations across episodes
  (e.g. دارفور، الخرطوم، قرنق), with every mention traceable to its spot in a
  document. Merging duplicate spellings of the same entity is a one-step,
  undoable act.
- **The corpus** — the sum of all documents, claims, entities, videos, and
  comments, cross-linked and searchable as one body of knowledge.

---

## 3. The journey, end to end

The journey below follows one episode from idea to retrospective, then closes
the loop into the next episode. Steps marked **[owner]** are decisions and
creative work; steps marked **[system]** are what Deewan does around them.

### Phase 0 — First run (once)

**[owner]** Opens the app for the first time, names the show, creates their
single account, and (whenever ready, not as a gate) pastes API keys: YouTube
(to read the channel) and a model provider (for the analysis that needs one).
**[system]** Works fully without keys — key-dependent features simply state,
honestly, what is off and why. Keys are stored encrypted, shown only as last
four characters, and testable with one click that reports real cost. There is
no demo data, ever: the owner diagnoses the system on their real material or
on an honest emptiness.

### Phase 1 — Conceiving the next topic

**[owner]** Decides what the next episode is about. This is theirs alone — no
scoring engine, no recommendation queue, no "signals pipeline."
**[system]** On request, assembles a **prep pack** for a stated topic from
what already exists: prior claims touching the topic, entities involved and
their history on the show, passages from earlier research/scripts that
mention it, what the audience asked or said about it in comments, and how
similar past episodes performed. Includes the negative result: "the show has
never touched this" is a useful, first-class answer.
**[system]** Can also answer the standing questions at any time, not just at
episode start: *Have we said this before? What did we say? What did we gather
about X and never use on air?*

### Phase 2 — Research

**[owner]** Researches wherever they research (the system does not fetch or
scrape sources for them), and keeps a research document however they like —
usually a Word document. Deewan imposes no template on it.
**[system]** Once the document is attached (Phase 4 — attachment can happen
anytime, early or late), it becomes part of the corpus: full-text searchable
with Arabic-orthography tolerance, its dates and figures extracted as claim
candidates with receipts, its entities indexed.

### Phase 3 — Writing the script

**[owner]** Writes the script — in Deewan's editor or outside it; typing is
not the point and no feature may assume the writing happens inside the tool.
**[system]** Supports the *articulation*, on request:
- **"Said before" check** — for any phrase, fact, or story: where the show
  has used it, verbatim or nearly, so it can be deliberately reused (a
  callback) or deliberately avoided (a repeat).
- **Callback memory** — recurring jokes, motifs, and phrases the show has
  used, computed from actual scripts and from audience comments quoting them
  back — a memory the owner consults, not a register the owner must maintain.
- **Evidence at hand** — the claims gathered in this episode's research, so a
  number or date lands in the script exactly as researched.
- **Nothing generates by default.** Any model-assisted drafting help is an
  explicit request, grounded in the corpus, labeled as machine text, and
  never a required step.

### Phase 4 — Filing the episode (the only form in the product)

**[owner]** Declares the episode in one small form: a title (the only
required field), optionally season/number, an "aired" toggle, optionally the
YouTube URL, and attaches the research and/or script files to their named
slots. Any of this can be added or replaced later; filing an episode with
nothing but a title is normal.
**[system]** Files exactly what was declared — no guessing from filenames, no
review bench, no quarantine, no multi-step confirmation. Unreadable file = a
plain inline error. On filing, analysis runs automatically as a visible,
receipted, correctable act (principle 2): text extracted and preserved,
claims extracted **with awareness that script restates research** (a fact in
both documents is one fact, marked "carried to air"), entities indexed. A
later replacement of a document re-analyzes and supersedes cleanly.

### Phase 5 — Airing and linking

**[owner]** Publishes on YouTube as always (outside Deewan), then pastes the
video URL onto the episode — from the filing form or the episode page.
**[system]** Accepts any YouTube URL shape, stores the canonical video
identity, marks the episode aired (undoable), and treats the video's official
title as the episode's canonical public name. **The declared link is the
whole truth** — the system never scans the channel to figure out which video
belongs to which episode.

### Phase 6 — Collecting audience data

**[owner]** Presses one button — "Harvest" — whenever they want fresh
numbers. (A standing schedule may exist only if the owner turns it on; it is
off by default.)
**[system]** Fetches, for **exactly the declared videos**: current stats
(appended to a per-day history, so trends accumulate) and the comments.
Optionally — only when asked — it also fetches the rest of the channel's
recent uploads as *context*: the show shares its channel with other
programs, and those siblings form a useful performance benchmark, clearly
labeled as not-the-show. Harvest is idempotent (safe to press twice), honest
about API quota/cost, and never writes anything to YouTube.

### Phase 7 — Understanding the audience

**[owner]** Opens the episode and sees, on the same page as its documents:
its video's performance over time, its comments, and the questions the
audience asked. Or browses the audience area across all episodes.
**[system]** Provides, over real collected data only:
- Per-episode: stats trend, top comments by engagement, extracted questions,
  and (on request, model-assisted, receipted) comment themes.
- Cross-episode: which topics/episodes over- or under-perform, what the
  audience repeatedly asks for (a computed request backlog), which jokes or
  lines get quoted back, repeat commenters — the show's regulars.
- Benchmark: the episode against the channel's sibling programs, when channel
  context has been collected.
- Every number is a stored number with a collection date; gaps in the history
  are shown as gaps, not interpolated.

### Phase 8 — Learning across episodes (the retrospective that feeds forward)

**[owner]** Asks the corpus questions, browses patterns, corrects machine
results (merges duplicate entities, fixes a claim, marks a theme wrong).
**[system]** Maintains, continuously and inspectably:
- **The claims ledger** — every factual assertion the show has gathered or
  aired, with its episode, document, and role; filterable (e.g. "every
  statistic we aired about الخرطوم").
- **Research vs. script, per episode** — what was gathered but never aired
  (the cutting-room floor as a queryable asset: tomorrow's material), and
  what aired.
- **The entity index** — every person/place/organization, with the show's
  full history of statements about it.
- **Concordance** — "where have we said this," across every document, robust
  to Arabic spelling variation.
- **Ask** — natural questions over the corpus with cited answers ("in episode
  9's script, in the research for episode 4"), and an honest "not in the
  corpus" when absent.
- Owner corrections are remembered and never silently overwritten by
  re-analysis.

### The loop closes

The next episode's Phase 1 prep pack is only as good as the corpus Phases 4–8
built. That compounding — every aired minute and every audience reaction
becoming retrievable working memory — is the product.

### Continuous (not phase-bound)

- **Search everywhere**, over everything, from anywhere in the app.
- **Instrument honesty**: a status area showing what ran, what it cost, what
  failed and why — in plain language, with receipts. Model spending is
  visible and capped.
- **Care of the data**: one-click backup and restore of the entire corpus;
  the encryption key for API credentials deliberately lives outside the
  backup. The owner's data never leaves the machine except as API calls to
  YouTube/model providers.
- **Everything editable**: profile facts, extraction results, entity merges,
  prompts and analysis settings — there is no "the user shouldn't change
  this."

---

## 4. What the system must never do (the anti-requirements)

These are as binding as the requirements. Deewan must never:

1. Guess which episode a file or video belongs to, from filenames, titles,
   dates, or content similarity — identity comes only from declaration.
2. Require a confirmation ritual (typed justification, second sign-off,
   cooldown timer, multi-step ceremony) for anything. One user, one click,
   undo available.
3. Block the owner from any action "for their own protection," or grade the
   owner's work and demand acknowledgment of findings.
4. Present fabricated, demo, or placeholder data as content, or an
   aspirational UI over machinery that doesn't exist.
5. Write, publish, or modify anything outside its own store (YouTube is
   read-only; documents are the owner's files).
6. Assume a second person: no roles, reviewers, assignees, presence,
   hand-offs, or notification routing.
7. Auto-generate show content into the working documents without an explicit
   request — and machine text is always labeled.
8. Silently re-run analysis over an owner correction.
9. Spend money (API calls) beyond a visible cap, or invisibly.

---

## 5. Open questions (deliberately unresolved — probe these)

1. **Harvest cadence** — manual button only, or an opt-in daily schedule so
   stats history accumulates without thought? Where is the line between
   toil-reduction and unwanted automation?
2. **Depth of the entity model** — flat index with merge, or
   relations/timelines between entities? Does the simplicity bar allow more
   than a flat index?
3. **Restatement matching** — research→script fact-matching starts
   deterministic (dates/numbers). How much semantic (model-based) matching is
   worth its cost and fallibility, and how are its mistakes surfaced?
4. **Comment themes** — on-request model clustering with receipts: per
   video, per episode, or corpus-wide? How are themes corrected/renamed
   durably?
5. **The benchmark set** — how much UI do the channel-sibling videos
   deserve, versus one comparison figure?
6. **Prep pack composition** — what belongs in it beyond claims, entities,
   passages, comments, and performance of similar topics? Should it be
   exportable (the owner researches outside the tool)?
7. **Editor's role** — writing may stay outside Deewan forever. Is an
   in-tool editor worth anything beyond convenience, and what's the minimum
   that makes corpus help usable *while* writing elsewhere?
8. **When keys are absent** — exactly which features degrade, and is the
   degraded state still a coherent daily tool?

---

## Appendix — status snapshot (2026-07-30, for the reviewer's calibration)

- **Live today**: single-owner setup; episode filing by declaration with
  document slots; full-text Arabic-tolerant search; claims extraction
  (deterministic: dates/statistics) with per-episode/per-document provenance;
  YouTube harvest of declared videos with stats history + comments;
  per-video pages; encrypted key vault with cost-honest probes; a real job
  runner with visible progress and honest failure; append-only journal of
  everything that happened.
- **Being built right now**: per-episode audience panel; claims filtered by
  episode/role; research-vs-script comparison; corpus concordance; removal of
  a large inherited layer of multi-user ceremony and aspirational-but-empty
  surfaces (a prior design assumed a team and an automated editorial
  pipeline; it is being cut).
- **Planned next**: entity extraction and merge-with-undo; Ask with cited
  answers (semantic retrieval); comment theming on request; the prep pack;
  callback/joke memory computed from scripts and comments; performance-by-
  topic views; backup UI.
- **Explicitly rejected** (existed or was designed, now removed by owner
  ruling): bulk-import with filename guessing; pairing/review benches;
  quarantine flows; approval ceremonies with second signers and cooldowns;
  role/permission matrices; topic-scoring recommendation engine; a "Show
  Bible" curation shrine with proposal reviews; auto-drafting as a default
  path.
