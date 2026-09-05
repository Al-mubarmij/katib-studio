# What a writer's ideation and thinking surface holds — the whole landscape

**Provenance:** Claude Opus 5 · subagent · 2026-09-03

**Index summary** (moved here verbatim from `INDEX.md` on 2026-09-05, the index's own one-line-per-entry rule, ADR 0154: the row had grown to a paragraph and the index has a byte budget it was about to fail; the shorter row now in the index points here): a discovery pass over 18 areas: a whole product category now exists for creator idea work before writing (Spotter Studio, 1of10), and every one of them ships a save-it-for-later bin; the board of cards is the most common shape in real software; gentle resurfacing is a shipped pattern with four implementations, correcting this corpus's own earlier "ungrounded" verdict on the Memory tab; rhetorical invention (topoi, stasis, Burke's pentad) is procedural, public domain and shipped by nobody; Arabic balāgha has no invention branch at all, but the maʿānī anthology tradition is a topic-indexed idea corpus a thousand years old, converging with topoi, the swipe file and question mining on the same object; and NO mainstream writing editor ships a non-AI prompt deck, so the studio's own deck answers to Oblique Strategies rather than to any software.

**Date checked: 2026-09-03.** Every URL below was fetched or search-confirmed on that date unless another date is given.

**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** Checked 2026-09-03

**The open question.** What does a writer's ideation and thinking surface actually hold, in real tools and in real craft practice? What real software ships for generating, developing, interrogating, recombining and pressure-testing ideas for a piece of writing, and what real writing and creative-thinking practice has established outside software.

**Scope.** Katib Studio is a bilingual English/Arabic multi-format writing studio (long video scripts, shorts, newsletters, threads, articles, copywriting) that ends at hand-off, before anything is shot or published. Its craft posture is fixed: craft aids are optional, pull-only and post-hoc; nothing is scored and no verdict colours are shown (ADR 0004); no trademarked or branded framework name appears in anything a writer reads; there is no AI in the product. Findings are reported against that posture, not filtered by it. AI-dependent tools are reported and labelled as such.

**What this entry builds on rather than repeats.** `craft-assistant-panels.md` (Sudowrite's Brainstorm/Story Bible as the studio's only named precedent for the Craft drawer, with Memory flagged as ungrounded) and `promises-open-loops-and-story-craft.md` (open loops, plant and payoff, the two-tier loop hierarchy, and the confirmed negative that no tool ships a plant/payoff tracker). The studio's current catalogue is `packages/core/src/craft.ts`: three structure templates (act ruler, 15-beat sheet, scene intention/obstacle card), a three-primitive idea engine (draw a prompt from an 18-card deck, hold one of 9 lenses over a selection, combine a tone with a form), and a 200-line saved-lines memory with gentle resurfacing. The ranked backlog is `docs/studio/reference/salvage.md` §2b.

---

## A. The creator-platform ideation tools (the closest neighbours, and the biggest surprise)

This is the area I did not expect to dominate. A whole product category now exists whose
ONLY job is the pre-writing idea stage for video creators. It is not a writing tool, it
is an idea tool, and it sits exactly where Katib's ideation surface would sit.

**Spotter Studio** (Spotter, launched 2024-09-03). Marketed as "the first AI-powered and
personalized software designed exclusively for YouTube creators to ideate video concepts."
Its named surfaces:

| Name | What it does |
|---|---|
| Brainstorm | Generates video ideas from a creator prompt and the creator's own past content, with overrides to steer results |
| Diversify | Takes ONE existing idea and branches it into related variations (the example given: "basketball" branched into a collaboration angle and a competition angle) |
| Outliers | A "research copilot" over top-performing videos from similar creators |
| Thumbnail | Thumbnail concepts built from the creator's own profile image/likeness |
| Projects | Planner: tasks, collaborators, stages of development |
| Story Beats | Outline assistance, shipped as an experiment via "Spotter Labs" |

Sources: [TechCrunch, 2024-09-03](https://techcrunch.com/2024/09/03/spotter-launches-ai-tools-youtubers-brainstorm-video-ideas-thumbnails);
[Business Wire release, 2024-09-03](https://www.businesswire.com/news/home/20240903095771/en/Spotter-Unveils-Spotter-Studio-The-First-AI-Powered-and-Personalized-Software-Designed-Exclusively-for-YouTube-Creators-to-Ideate-Video-Concepts-Manage-Efficient-Workflow-and-Develop-Hit-Content).
Checked 2026-09-03. The product's own site `spotterstudio.com` now 302-redirects to
`spotter.com`, which I could not fetch (the fetch tool required an approval that did not
arrive), so the feature list above is second-hand from two 2024 sources rather than
first-party. Treat the names as verified and the current state of the product as
unconfirmed.

**1of10** (first-party feature page, fetched 2026-09-03,
https://1of10.com/features). Twelve named features:
Outlier Finder ("scan millions of YouTube channels to find videos performing 10x-100x
above average"), Thumbnail Generator, Niche Explorer, Idea Generator ("generate ideas
tailored to your channel and niche, all backed by real outlier performance data"), Title
Generator, Thumbnail Search ("find videos based on what's in the thumbnail, not just the
title"), Shorts Outliers, Similar Thumbnails, Similar Titles, Advanced Filters (by
outlier score, views, date, duration, language), Tracked Channels, and **Bookmarks**
("save any video or idea to come back to later. Organize with folders").

**Verdict on this area: CONFIRMED, and structurally important.** Every one of these tools
is built on the same two moves, and only two:
1. **Generation from a corpus of what already worked** (outlier retrieval), which is a
   DATA move, not a craft move. It needs a platform-analytics feed the studio does not
   have and, by ADR 0001, should not have.
2. **Branch one idea into variations** (Spotter's Diversify). This is the only move in
   the whole category that is craft-shaped rather than analytics-shaped, and it is the
   same primitive as the studio's existing combinator: take one thing the writer already
   has, and produce sibling versions of it along a named axis.

Both are AI-dependent as shipped. The non-AI half of Diversify is real and old: it is
morphological variation (see area D), and it does not need a model — it needs named axes
and the writer's own material. The non-AI half of outlier retrieval is nothing; without
the platform data there is no feature left.

**Also confirmed, and worth naming plainly: every one of these tools ships a save-it-for-
later bin** (1of10's Bookmarks with folders; Spotter's Projects). An idea surface with no
place to park an idea does not appear in this category at all.

## B. The board — the single most common shape in real software

Across every tool checked, when software gives a writer a place to think, the shape is
overwhelmingly a **two-dimensional board of movable cards**, not a list and not a prompt.

- **Final Draft's Beat Board** (first-party,
  https://www.finaldraft.com/blog/how-to-use-final-draft-the-beat-board, fetched
  2026-09-03). A beat is "a smaller story event that happens within a larger sequence."
  Mechanics, exactly: double-click empty board to make a blank beat; right-click a beat
  to colour-code it (the stated uses are A/B/C storylines, per-character, per-location);
  drag one beat onto another to draw a **flow line** between them, used for tracking a
  character arc or a thematic goal. Beats leave the board through a stated "1-2-3
  workflow": brainstorm on the board, drag to the Outline Editor to see pacing and page
  ranges, then "Send to Script" as Outline Elements.
  Final Draft also teaches a specific exercise on its own learn pages
  (https://www.finaldraft.com/learn/loglines-story-beats-brainstorming/, fetched
  2026-09-03): **write the logline first, then write 20 beats inspired by it** — scene
  ideas, character ideas, themes, images — and only then move them around.
  Note for the studio: the board's value here is not the board. It is that **one idea
  object flows through three views without being retyped**, and that a beat may be a
  theme or an image, not only an event.
- **Milanote** (first-party product page, https://milanote.com/product, fetched
  2026-09-03) does not sell features, it sells named TECHNIQUES: Moodboarding,
  Brainstorming, Storyboarding, Creative Writing, Mind Mapping, Vision Boarding, plus
  Visual Note Taking, Online Whiteboard and Collage Maker. The framing is worth copying
  even where the product is not: the surface is named after the thinking move, not after
  the widget.

**Verdict: CONFIRMED, unanimous.** The board is the default form. It is also the form
Katib has already ruled out at the workspace level (ADR 0013's five containers, ADR 0014's
single continuous canvas), so the finding to carry is the ATOM, not the canvas: a small
movable idea card that can be coloured, linked to another card, and promoted into the
document without retyping.

## C. Resurfacing — the studio's Memory tab is NOT ungrounded

`craft-assistant-panels.md` flagged the Memory tab ("saved lines, resurfaced gently") as
having no craft-tool precedent and suggested checking it against a bookmarks list. That
was too pessimistic. Resurfacing is a real, named, shipped category with several distinct
mechanisms:

- **Obsidian's Random Note** — a core (first-party, bundled) plugin, invoked from the
  command palette, opens one random note from the vault. Community write-up notes the
  honest limitation: it degrades in a very large vault because the pool is everything.
  (https://obsidian.rocks/embrace-serendipity-discovering-old-notes-in-obsidian/, fetched
  2026-09-03.)
- **Obsidian "Serendipity"** — a separate community plugin whose entire stated purpose is
  resurfacing (https://community.obsidian.md/plugins/serendipity, search-confirmed
  2026-09-03; I did not fetch the plugin's own README, so its exact mechanism is
  unconfirmed).
- **Scoped random** — the same article's DataviewJS pattern pulls five random notes from
  a chosen folder or tag rather than the whole vault, and a Dataview query pulls notes
  created in a named past window ("three months ago"). The move here is that **the pool
  is narrowed on purpose**, which is exactly what the studio's `excludeDocId` does.
- **Readwise Daily Review** (first-party docs,
  https://docs.readwise.io/readwise/docs/faqs/reviewing-highlights, fetched 2026-09-03).
  The most developed version found. One highlight at a time. Selection is probabilistic
  and proportional to document size ("if you have 500 total highlights and a single
  document contains 100, there's a 20% chance your Daily Review will contain a highlight
  from that book"), tunable per document. Per-card actions: Discard (a soft delete that
  removes it from future reviews), Keep/Master, plus Tag, Favorite, Edit, Note, Share,
  each with a keyboard shortcut. A "Mastery" spaced-repetition layer runs "a decaying
  algorithm based on a recall probability half-life," with initial half-lives of 7 days
  ("soon"), 14 ("later") and 28 ("someday"); an item becomes a resurfacing candidate when
  recall probability falls to 50% or below. A "bonus card" appears at the end.

**Verdict: CONFIRMED, upgrading the earlier MIXED.** "Gentle resurfacing" is a real
shipped pattern with at least four implementations, and the studio's design (one item,
from somewhere other than what is open, deterministic, no badge and no queue) sits
squarely inside it. Two mechanisms the studio does not have and could take without
breaking the posture: a **discard** that stops one line coming back, and a **scoped pool**
(this project only / everything but this project). The spaced-repetition half-life layer
is real but is the one part that turns a quiet drawer into a schedule, which is what the
studio's "no queue, no reminder" line refuses; report it, do not adopt it.

## D. Named techniques from creative-thinking practice — what they actually are as mechanisms

The literature here is enormous and mostly repackaged. Reduced to mechanisms, the named
techniques that have a real primary source and a real procedure fall into a small number
of moves. The studio already ships three of them (draw, lens, combine). The ones below
are the moves it does NOT ship.

**Constrained draw — the card deck.** *Oblique Strategies*, Brian Eno and Peter Schmidt,
first published 1975, subtitled **"Over One Hundred Worthwhile Dilemmas."** 113 cards in
the first edition (500 numbered, signed copies), 7×9 cm, in a black box; later editions
1978, 1979, 1996, 2001, 2013. Each card "offers a challenging constraint intended to help
artists... break writer's block by encouraging lateral thinking." Real card texts: "Use an
old idea." / "State the problem in words as clearly as possible." / "Honour thy error as a
hidden intention." / "Try faking it!" / "Work at a different speed."
([Wikipedia, Oblique Strategies](https://en.wikipedia.org/wiki/Oblique_Strategies), fetched
2026-09-03.) This is the direct ancestor of the studio's `IDEA_PROMPTS` deck, and the
studio's cards are the same register. Note two things the deck has that the studio's does
not: the deck is a **physical object drawn at a moment of being stuck** (the trigger is
the block, not a panel being open), and the card texts are **imperatives about the
process**, not questions about the content. About half the studio's 18 prompts are
content questions ("What does this place smell like?"); Eno's are almost all process
instructions. Whether that difference matters is a design question, not a research one.
The card texts themselves are published and widely reproduced; I found no explicit
licence statement, so treat verbatim reproduction as unsafe and the FORM as free.

**Systematic combination — the morphological box (Fritz Zwicky).** Decompose the problem
into 5-7 **independent** parameters, list 3-5 values under each, then a "solution path"
picks exactly one value per parameter. The step most guides omit is **cross-consistency
assessment**: check every pair of values for logical contradiction (cannot coexist),
empirical contradiction (experience says it does not work) and normative contradiction
(against your values, rules or strategy). CCA "reduces the solution space by 90-99%."
Without it a 5×4 matrix is 1,024 combinations and a 7×5 is 78,125.
([SI Labs, Morphological Box guide](https://www.si-labs.com/en/articles/morphological-box/),
fetched 2026-09-03.) The studio's `drawCombination` is a two-parameter morphological box
with no CCA and no writer-defined parameters. The finding worth carrying: **the useful
part is the writer naming their own axes**, and the pruning step is a real part of the
method rather than an optimisation.

**Silent parallel generation — 6-3-5 brainwriting.** 6 participants, 6 rounds of 5
minutes, 3 ideas per round written on a grid row; sheets rotate clockwise; each writer may
build on what is above or ignore it. 108 ideas in 30 minutes. Ideas "may be expressed in
any graphical form: written, drawn, through a symbol." Sessions end with a screening pass
that removes duplicates, then a selection method (nominal group technique) to pick 1-3.
Stated reason it exists: it "assures active participation from all members, and at the
same time avoids issues of domination over introverts."
([Wikipedia, 6-3-5 Brainwriting](https://en.wikipedia.org/wiki/6-3-5_Brainwriting), fetched
2026-09-03.) **Out of scope for a single-writer tool** as a group method. What survives
solo is its two-phase shape: a timed generation phase with a target COUNT, then a separate
screening phase that removes duplicates before any selection. The count target and the
hard separation of generate-from-judge are the transferable parts.

**Destructive interrogation — the pre-mortem (Gary Klein).** After a plan is briefed, the
leader tells the team to "imagine that the proposed plan has failed," and the team then
identifies threats and hurdles. ([gary-klein.com/premortem](https://www.gary-klein.com/premortem),
fetched 2026-09-03. The originator's own page is thin: it does not give the exact opening
wording or cite the prospective-hindsight evidence, both of which live in his published
work, which I did not obtain. Recorded as **partially confirmed**.) The transferable move
for a writing tool: **assert the failure as already having happened, then ask why**, which
is a different question from "what could go wrong."

**Verdict on this area: CONFIRMED but thin at the source.** The named techniques are real
and each has a real procedure, but the web layer around them is dominated by content-farm
listicles that restate each other. Every claim above is from either a primary source or a
page that gives the actual procedure. I deliberately did not chase the long tail of named
methods (Six Thinking Hats, Disney method, SCAMPER, TRIZ, lotus blossom, crazy eights,
"how might we") to a primary source in this pass, because they are trademark-adjacent or
group-facilitation methods, and because the studio's own `salvage.md` §2b already carries
several of them as backlog rows. That is a stated gap, not a claim that they are absent.

## E. Rhetorical invention — the oldest and most systematic answer, and the one no tool ships

Western rhetoric's first canon is literally the one Katib's ideation surface is about:
*inventio*, "the systematic discovery of rhetorical practices" used to find arguments.
It ships two mechanisms that are procedures, not vibes.

**The topics (topoi)** — categories you run a subject through to produce material.
Common topics as listed: laws, witnesses, contracts, oaths, comparison (similarity /
difference / degree), definition, division (whole and parts), cause and effect. Special
topics are field-specific: justice or injustice, virtue, good, worthiness. The compressed
modern teaching version (Corbett, Connors, Hughes, Duhamel) is four questions:
**definition** ("What is/was it?"), **analogy** ("What is it like or unlike?"),
**consequence** ("What caused it, what will it cause?"), **testimony** ("What does an
authority say about it?").

**Stasis theory** — four question types, run in order, to find where the real dispute
sits: **conjectural** (is it / did it happen?), **definitional** (what is it?),
**qualitative** (how good or bad is it?), **translative** (is this the right venue or
procedure?).
([Wikipedia, Inventio](https://en.wikipedia.org/wiki/Inventio), fetched 2026-09-03.)

**Verdict: CONFIRMED as practice, NONE FOUND as software.** I found no writing tool that
ships the topics or stasis as a control. This is the same shape of negative result as
`promises-open-loops-and-story-craft.md` found for plant/payoff trackers: the craft is
real, well documented, public domain, procedural, and nobody has built it. For Katib the
fit is unusually direct: both are **a fixed ordered list of questions held over one
subject**, which is precisely the studio's existing `IDEA_LENSES` primitive with a
different, older and better-attested deck. Both are public domain with no trademark
hazard, and both are named plainly by their own tradition (there is no brand to strip).

Twentieth-century composition studies added two more invention heuristics that appear
repeatedly in the sources. One I verified, one I did not.

The **tagmemic matrix** of Young, Becker and Pike (reported everywhere as a nine-cell grid
crossing particle/wave/field against contrast/variation/distribution) I could not verify:
the primary-ish page I tried (`personal.bgsu.edu/~edwards/tag4.html`) is dead (DNS failure,
2026-09-03), and the Writing Commons invention section does not name it. The open-access
scholarly source that would settle it is Janice Lauer's *Invention in Rhetoric and
Composition*, free at the WAC Clearinghouse
(https://wacclearinghouse.org/docs/books/lauer_invention/lauer.pdf). **Recorded as
unverified, not as fact.**

**Burke's dramatistic pentad** I did verify, from
([Writing Commons, Burke's Pentad](https://writingcommons.org/section/writing-process/invention/invention-heuristics/burkes-pentad/)
and its parent
[Invention Heuristics](https://writingcommons.org/section/writing-process/invention/invention-heuristics/),
both fetched 2026-09-03):

- **The pentad** is five terms, each a question: **Act** (what happened?), **Scene**
  (where and when?), **Agent** (who did it?), **Agency** (how, by what means?), **Purpose**
  (why?). The mechanism that makes it a generator rather than a checklist is the
  **ratios**: you pair two terms and ask how they bear on each other. There are ten
  named pairings (agent:act, agent:scene, agent:agency, agent:purpose, act:scene,
  act:agency, act:purpose, scene:agency, scene:purpose, agency:purpose). **This is a
  combinator whose two decks are the same deck**, which is a shape the studio's
  `drawCombination` does not currently have.
- The same site's invention section names, as sibling heuristics: **freewriting**
  (explicitly framed as divergent thinking), the **journalistic questions** (who, what,
  when, where, why, how), and a **document planner** template.

## F. Arabic — where the invention apparatus actually lives, and where it does not

**The negative result first, because it is the surprising half.** Arabic's own rhetorical
science, *balāgha*, has three branches and **none of them is invention**: *ʿilm al-maʿānī*
(sentence construction fitted to context and audience), *ʿilm al-bayān* (simile *tashbīh*,
metaphor *majāz*, metonymy *kināya*), *ʿilm al-badīʿ* (paronomasia *jinās*, rhymed prose
*sajʿ*, antithesis *ṭibāq*). The system is entirely about EXPRESSION. Key works: al-Jurjānī
(d. 1078), *Dalāʾil al-Iʿjāz* and *Asrār al-Balāgha*; al-Sakkākī (d. 1229), *Miftāḥ
al-ʿUlūm*; al-Qazwīnī (d. 1338), *Talkhīṣ al-Miftāḥ*.
([Wikipedia, Balagha](https://en.wikipedia.org/wiki/Balagha), fetched 2026-09-03.)
So the Latin five-canon habit of putting *inventio* first has **no counterpart inside
Arabic rhetoric**. Anyone porting "the rhetoric panel" from English practice to Arabic
and expecting a symmetric science will not find one.

**The positive result: the apparatus exists, it just lives in the anthology tradition.**
Classical Arabic anthologies were organised on four different principles — by theme, by
motif (*maʿānī*), by poet, and by tribe — and the motif-organised class was explicitly a
working writer's reference, not a reader's collection. Abū Hilāl al-ʿAskarī's **Dīwān
al-maʿānī** is "organized according to thematic headings (topics of praise, satire,
description, and so on)" and compiled poetic passages sharing a formulated idea rather
than whole poems; such works functioned as "manuals of themes and motifs on subjects that
a prose writer, a *kātib*, or an *adīb* might have occasion to cite in his own works."
Abū Tammām's *Kitāb al-Ḥamāsa* is organised under ten headings including *ḥamāsa*
(valour), *marāthī* (elegies), *adab* (proper conduct) and *nasīb* (love). Al-Thaʿālibī's
*al-Muntaḥal* arranges by poet inside thematic chapters; al-Mufaḍḍal's *al-Mufaḍḍaliyyāt*
by tribe.
([Bilal Orfali, "A Sketch Map of Arabic Poetry Anthologies up to the Fall of Baghdad"](https://www.bilalorfali.com/storage/article%20files/1589998526N3S-A%20Sketch%20Map%20of%20Arabic%20Poetry%20Anthologies%20up%20to%20the%20Fall%20of%20Baghdad.pdf),
fetched 2026-09-03.)

**Verdict: MIXED, and the mixture is the finding.** The Arabic tradition has no invention
*science* but has an invention *literature* — a topic-indexed motif corpus a writer opens
to find what has been said on a subject. Structurally that is the same object as the Latin
*topoi* and the same object as a copywriter's swipe file (area G). Three traditions, three
centuries apart, converge on **a corpus indexed by subject that you consult before
writing**. That convergence is the strongest single finding in this pass.

**Two Arabic practices I could not pin down and am recording as open:**
- ***muʿāraḍa*** (contrafaction — composing a counterpart poem in the same metre and
  rhyme as a famous one, a deliberate generative constraint). The Wikipedia Arabic-poetry
  article does not treat it; it describes *naqāʾiḍ* (flytings, two poets exchanging
  answering poems) instead. Search results pointed at Suzanne Stetkevych's scholarship
  (heiup.uni-heidelberg.de) which I did not read. **Could not confirm** the practice's
  exact definition from a source I actually read, though the concept is well attested in
  the field. If the studio ever wants a "write against a model text" constraint, this is
  the Arabic name for it and it needs one more pass.
- **The full *aghrāḍ* list** (thematic genres: *madīḥ* praise, *hijāʾ* satire, *rithāʾ*
  elegy, *ghazal* love, *waṣf* description, *fakhr* boast, *ḥikma* wisdom). The Wikipedia
  article names *madīḥ*, *hijāʾ*, *rithāʾ* and *ghazal* but says nothing about *waṣf*,
  *fakhr* or *ḥikma*, so the list above is **partly confirmed only**. A proper source is
  needed before any of it becomes data.
- I found **no modern Arabic-language ideation software** and did not search Arabic-language
  product pages in this pass. Stated gap.

## G. The corpus you keep — swipe files, commonplace books, and idea inboxes

- **Swipe file** — the copywriting trade's name for "a collection of tested and proven
  advertising and sales letters," kept by copywriters, creative directors, authors,
  publicists and marketers, consulted for inspiration on a new project. Authors keep
  bestselling titles for naming; publicists keep effective press-release headlines.
  ([Wikipedia, Swipe file](https://en.wikipedia.org/wiki/Swipe_file), fetched 2026-09-03.
  The article carries no history and no named practitioners, so the origin story often
  repeated online is **unconfirmed**.) The studio's own corpus already records the
  software form of this: Foreplay, in `copywriting-studio-features.md`.
- **Commonplace book / writer's notebook** — the same object without the commercial
  framing. I found only secondary and hobbyist sources this pass
  (wellappointeddesk.com, pikespeakwriters.org, several Substacks) and no primary or
  scholarly one, so I am recording the practice as **real but unsourced here**, rather
  than dressing up a blog post as evidence.
- **Every tool in area A ships a bin** (1of10's Bookmarks with folders). The studio's
  saved-lines Memory is the same organ; the difference is that the studio's bin holds the
  writer's OWN sentences, where a swipe file holds other people's finished work.

## H. Journalism's idea-finding, which is procedural and not about the blank page

Worth separating from the creative-thinking literature because the moves are different in
kind. A working journalist's own list of six ways to find a story
([Association of Health Care Journalists, 2025-08](https://healthjournalism.org/blog/2025/08/6-ways-to-find-fresh-story-ideas-and-where-to-sell-them/),
fetched 2026-09-03):

1. **Intersect your own interest with the current conversation** — "What's a community
   I'm interested in, and how are [current trends] affecting it?"
2. **Say the thing everyone is thinking** — a topic that is common in conversation and
   absent in print.
3. **Give it a name** — "sometimes a catchy name for a common conundrum is what it takes
   to crystallize an idea." The cited examples are "emotional hangovers" and "zoom
   dysmorphia."
4. **Reverse-engineer an existing column or series** — study a recurring format (the two
   named are *New York* magazine's "How I Got This Baby" and the *New York Times*'
   "Letter of Recommendation") and find a story that fits its shape.
5. **Repurpose your expertise for a different audience** — the same knowledge, pitched to
   a trade or specialist outlet.
6. **Seize the moment** — act on time-sensitive access.

**Verdict: CONFIRMED as practice, NONE FOUND as software.** No tool checked implements any
of these. Two of them are directly relevant to a multi-format studio: **(3) naming the
thing** is a discrete, small, writer-facing move that produces a durable artifact (a
coined phrase) and has no tool anywhere, and **(4) reverse-engineering a format** is
exactly what Katib's format packs already are — a recurring shape you write into. **(5)
repurpose for a different audience** is what the studio calls linked repurposing
(`newsletter-and-thread-tools.md`), reached from the idea end instead of the draft end.

## I. Packaging-first — the video trade's own idea-development method, and it is a real one

This is the area with the strongest claim on a video-script studio, and the one where
Katib already owns most of the machinery without connecting it to ideation.

The trade's stated practice is that **the promise is decided before the script**, not
after it. From Paddy Galloway, via Colin and Samir's own write-up of his rules
([colinandsamir.com](https://www.colinandsamir.com/resources/the-new-rules-of-youtube-from-paddy-galloway),
fetched 2026-09-03): "top creators dedicate 30% of their time to ideation and packaging,
compared to the 5% most small creators spend," and "the difference between a million views
and 28 million views is how you package it." The same source names three recurring **idea
shapes**, which are effectively format templates for an idea rather than for a script:
**superlatives** ("Why Are 96,000,000 Black Balls on This Reservoir?"), **versus matchups**
("$1 vs $100"), and **three-step progressions** ("10 minutes, 1 hour, and 24 hours"). It
also names a pre-upload move: **predict expected performance before upload**, so that a
result can be compared against an expectation instead of reacted to.

A practitioner write-up of the same practice
([overseeros.com](https://www.overseeros.com/blog/youtube-video-packaging), fetched
2026-09-03 — a marketing blog, so weight it lower than the Galloway material) gives an
explicit ordering: topic → viewer intent → angle → title promise → thumbnail promise →
hook → format → script structure → payoff → production, and states "packaging should
happen before scripting" and "the biggest mistake is packaging after the script." Its
concrete moves: write **five title options** rather than one; develop **three thumbnail
concepts**; then run an alignment check across title promise, thumbnail promise, first
30 seconds, actual content and viewer satisfaction — "if the answers do not match, the
packaging is broken." It also proposes a 50-point packaging scorecard, which is exactly
the kind of thing ADR 0004 forbids and which I record only so it is not rediscovered as
a good idea.

**Verdict: CONFIRMED as the trade's practice, with one caveat.** Multiple independent
sources agree on ordering the promise before the script and on generating title and
thumbnail options in the plural. The scoring layer is a blog's invention, not the trade's.
For Katib the notable structural point is that this practice makes **ideation and
packaging the same surface** — deciding what the video is IS writing the title and
sketching the thumbnail promise — and the studio already ships a packaging surface (ADR
0024) reached from the far end of the process. Nothing here requires analytics.

**Alternate versions are the mechanism.** "Five titles, three thumbnails" is not an
ideation feature; it is the studio's existing Takes/alternates object pointed at the
promise instead of at prose (`alternate-versions-and-takes-across-tools.md`).

## J. Freeform canvas as a deliberate anti-structure — Scapple

Worth separating from the board family because its maker's stated philosophy is the
opposite of a board's. Literature & Latte's own words
([scapple/overview](https://www.literatureandlatte.com/scapple/overview), fetched
2026-09-03): "Get your thoughts, musings and 3am brainwaves onto the page. Then join them
up in any way you like." A note is made by double-clicking anywhere. "Every note is equal,
so it's up to you which notes have connections and which don't." Connections are made by
"dragging and dropping one note onto another." The load-bearing sentence: **"Scapple
doesn't force you to make connections."** Notes drag into Scrivener, so the canvas is
explicitly a stage BEFORE the draft, by the same vendor, sold as a separate product.

**Verdict: CONFIRMED, and instructive as a refusal.** The same vendor that ships Scrivener's
corkboard also ships a second, structure-free surface, and its entire marketing is what it
declines to impose: no hierarchy, no required connection, no root node. A mind map has a
centre; this does not.

## K. Question mining — the idea comes from what people actually asked

**AnswerThePublic** (first-party support docs,
https://answerthepublic.zendesk.com/hc/en-us/articles/13932754469275-AnswerThePublic-Starter-Guide,
fetched 2026-09-03) takes a keyword or a URL and aggregates autocomplete data from search
engines (Google, Bing), marketplaces (Amazon), social platforms (TikTok, Instagram,
YouTube) and, now, AI assistants (ChatGPT, Gemini). Output is bucketed into fixed
categories: **Questions** (are, can, how, why), **Prepositions** (for, in, is, to),
**Comparisons** (and, like, or, vs), **Alphabeticals**, and **Numbers**. The signature
visualisation is a **keyword wheel**; lists carry search volume and CPC. A "People Also
Ask" section carries real Google questions. Default language and location are settings, so
multilingual use is supported, though the docs do not enumerate languages and **Arabic
support is unconfirmed**.

**Verdict: CONFIRMED as a category, out of scope as a feature.** It needs a live search
data feed, which is a network dependency and a running cost the studio does not carry, and
the studio is not an SEO tool. **The part that is NOT data-dependent and is worth naming:
the fixed question-frame taxonomy.** "Are / can / how / why", "for / in / is / to", "and /
like / or / vs" is a small closed list of ways to bend a topic into a question, and it can
be applied to a writer's own subject with no data at all. That is the same object as the
rhetorical topics in area E, arrived at from search-engine autocomplete rather than from
Aristotle, which is the second convergence in this pass.

## L. Timed generation with a hard rule — the freewriting apps

The named products are real and their gimmick is the point:
**750 Words** (https://750words.com/, fetched 2026-09-03) describes itself as "a private
journaling community for unfiltered, spontaneous, daily writing." The homepage is a
marketing shell and I could **not confirm** from it the daily target mechanics, the
streak/badge system, the statistics page or the text analysis it is widely reported to do;
those need the app's own docs, which I did not reach. Recorded as unverified.
**The Most Dangerous Writing App** and **Flowstate** both implement the same rule: stop
typing for a few seconds and the text is destroyed. I found only secondary coverage
(Product Hunt newsletter, XDA, personal blogs) and no first-party spec, so the
**mechanism is well attested but the exact parameters are unconfirmed**.

**Verdict: MIXED — real products, weak sourcing.** The transferable idea is a **generation
mode with a rule that removes the option to edit**, which is the software form of
freewriting (named as an invention heuristic in area E). It also cleanly matches the
salvage backlog's "Draft mode + resume note" row. It conflicts with nothing in ADR 0004 —
there is no score and no verdict — but destroying text conflicts head-on with the studio's
"nothing is lost" charter line, so the destructive variant is out and the timed variant
is not.

## M. What the research literature says a tool like this is measured on

The **Creativity Support Index** (Cherry & Latulipe, *ACM TOCHI*, PDF at
https://mkremins.github.io/refs/CSI.pdf, fetched 2026-09-03) is the standard instrument
for evaluating a creativity-support tool. Six factors, each with two agreement statements:

1. **Results Worth Effort** — "What I was able to produce was worth the effort I had to exert."
2. **Exploration** — "It was easy for me to explore many different ideas, options, designs,
   or outcomes" / "The system was helpful in allowing me to track different ideas,
   outcomes, or possibilities."
3. **Expressiveness** — "I was able to be very creative while doing the activity."
4. **Immersion** — "My attention was fully tuned to the activity, and I forgot about the
   system or tool."
5. **Enjoyment** — "I would be happy to use this system or tool on a regular basis."
6. **Collaboration** — "It was really easy to share ideas and designs with other people
   inside this tool."

The paper's own remediation advice is concrete: a low **Exploration** score points at
"document versioning, branching, and duplication"; a low **Expressiveness** score points
at formatting constraints or a thin thesaurus.

**Verdict: CONFIRMED, and it names the studio's existing organs.** Exploration — "track
different ideas, outcomes or possibilities", remedied by branching and duplication — is
literally Takes, Versions and Cuts. The instrument says the ideation half of a writing
tool is judged on whether alternatives can be held side by side, not on whether the tool
produces ideas. Collaboration is the one factor a single-writer local-first studio scores
zero on by design, which is worth knowing before anyone treats CSI as a target.

## N. The AI-native writing tools — what they are, and what the non-AI half of each would be

Reported because the brief asks for the whole landscape, and labelled AI-dependent
throughout. **Sudowrite** is the most developed and is already this studio's only named
Craft-drawer precedent, so I went to its docs rather than resummarising the earlier entry.

Its full tool list (first-party docs,
https://docs.sudowrite.com/using-sudowrite/1ow1qkGqof9rtcyGnrWUBS, fetched 2026-09-03):
Write, Rewrite, Describe, Brainstorm, First Draft, Expand, Canvas, Visualize, Quick Edit,
Selection Menu, Find and Replace, Prose Modes & Models, Series Support, Chat, Feedback.
Story Bible components: Braindump, Genre, Style, Synopsis, Characters, Worldbuilding,
Outline, Scenes & Draft. Advanced: Saliency Engine, Muse, Smart Dictation, Plugins.

**Brainstorm's actual mechanics** (first-party,
https://docs.sudowrite.com/using-sudowrite/1ow1qkGqof9rtcyGnrWUBS/brainstorm/5xJUutV75BLU6u9LZndcDs,
fetched 2026-09-03) are worth transcribing exactly, because the interaction is separable
from the generator:
- Pick a **category** from a fixed list: Dialogue, Characters, World building, Plot points,
  Names, Places, Objects, Descriptions, **Article ideas**, **Tweets**, Something else.
- Type a **seed**.
- Press Start; a list appears.
- **Thumbs up** moves an item to a **Keepers List**. **Thumbs down** removes it and reveals
  a new one in its place. A **Refresh** button regenerates. **Save & Exit** stores the
  Keepers List as a card in a **History panel**.
- The docs state Brainstorm "works independently, exclusively using the context and
  examples you provide in the Brainstorm panel," without reading the Story Bible. There is
  **no** taste-training mechanism, contrary to what its marketing implies.

**The non-AI half, stated plainly.** Strip the generator and four real things remain, none
of which needs a model: the **category picker plus one seed field** as the framing of a
brainstorm; the **keep/discard binary applied per item**; **discard reveals a replacement**
so the list stays the same length and the writer keeps choosing rather than scrolling; and
the session ending as **one saved card of keepers** rather than as loose text. That is a
complete interaction design for a brainstorm surface whose items happen to come from
somewhere else — a deck, a lens applied to the writer's own material, a combinator, or the
writer typing. Also note the categories include **Article ideas** and **Tweets**, which is
the multi-format shape Katib already has.

**Verdict: MIXED, and the useful part is the interaction, not the engine.** Adopting the
Keepers List, the thumbs-down-reveals-next mechanic, and the saved-session card would be
transcribing a real shipped precedent (satisfying ADR 0046's precedent rule) without
importing any AI. I did not survey NovelCrafter, Lex, Notion AI or the newer entrants;
stated gap.

## O. Craft practice that produces material, from two trades with real procedures

**Stand-up.** The teaching process from a comedy school's own resource
(https://goldcomedy.com/resources/write-stand-up-comedy/, fetched 2026-09-03) is three
steps: start from a personal experience or observation that genuinely makes you laugh
("don't overthink in this stage"); **make a list** of the characteristics and potentially
comic elements of that concept, from your own angle rather than the subject's; write a
first draft knowing it will change on stage. The named structural units it demonstrates
are **setup**, **punch**, and **tag** (an extra beat after the punch). It teaches **no
formal exercises**, only daily writing, a capture tool (it names the Werdsmith app or a
notebook), and stage testing. **Verdict: real but thin.** The one transferable object is
the **list-the-attributes step between a concept and a draft**, which is an attribute
listing heuristic under a different name.

**TV writers' rooms.** The corkboard-of-cards practice is universally described and I
**could not fetch a first-hand account** this pass: the one working-writer post I targeted
(viciousimagery.blogspot.com, "Breaking a story with Post-It Notes") returns a redirect
loop between its https and http forms and could not be retrieved on 2026-09-03. Michael
Jamin's Substack (a working showrunner) and Alexandra Sokoloff's index-card method are the
credible-looking leads I did not read. **Recorded as unverified.** The corkboard itself is
already confirmed as software (Final Draft's Beat Board, area B; Scrivener's corkboard).

## P. The idea bank and the content calendar — the non-format-specific half of a creator's ideation

For the newsletter and thread formats the practice is not about invention at all; it is
about supply and rotation. A beehiiv-published framework
(https://www.beehiiv.com/blog/the-newsletter-content-planning-framework-that-saved-my-sanity-82f7,
fetched 2026-09-03 — the platform's own blog, so treat it as practitioner guidance rather
than neutral evidence) describes:

- **Five content pillars** used as a rotation: educational (tips, frameworks, tutorials),
  story-driven (personal lessons, case studies, behind-the-scenes), curated (a roundup of
  links with the author's own view), community (reader features, Q&A), promotional (kept
  to roughly one per three or four value pieces).
- A **centralised idea bank** fed from reader questions, social replies, trending topics
  and personal experience, with **each idea tagged by content type** — that is, tagged by
  which pillar it will serve.
- A **content calendar** showing past and upcoming issues in one place, drag-and-drop
  reorderable, used to spot clustering and gaps.
- **Batch writing** as the production rhythm.

**Verdict: CONFIRMED as practice, and it is a different organ from everything above.**
Areas A through O are about producing or testing ONE idea. This is about holding MANY,
typed, over time, and noticing that you have run four educational pieces in a row. The
tag-by-pillar plus see-the-run mechanism is the only thing found in this whole pass that
addresses **variety across a body of work** rather than quality of one piece. Katib's
formats are already data (ADR 0002) and a pillar is the same kind of object as a format
tag, so if this is ever built the seam already exists.

## Q. The enterprise idea-management category — real, adjacent, and out of scope

A whole software category exists for capturing and processing ideas at organisational
scale. IdeaScale's own feature list
(https://ideascale.com/idea-management-software/, fetched 2026-09-03): Idea Collection
(an "innovation community" collecting ideas from employees, customers and experts,
multimedia and social integration), Idea Analysis, Concept Selection (routing ideas,
identifying linked concepts), **Idea Portfolio** ("track all of your ideas throughout your
campaigns and find out where ideas are getting stuck and others are surging forward"),
Project Planning, Solution Creation with team-level custom staging, Reporting and
Analytics with PowerBI/Tableau integration.

**Verdict: out of scope, stated plainly.** Every mechanism here is multi-participant
(campaigns, voting, community) or governance-shaped (stage gates, portfolio, ROI). The
studio serves one writer and ADR 0004 forbids scoring. The one idea worth stealing is
purely diagnostic and non-numeric: **noticing where an idea has been stuck**, which in a
writing studio is "this idea has sat in the bank untouched since March," a fact rather
than a judgement.

## R. A real negative result: no mainstream writing editor ships a non-AI prompt deck

I searched for a writing application with a built-in constraint or prompt deck in the
Oblique Strategies sense. Every result on the first page was an **AI prompt generator**:
ProWritingAid's, Squibler's, QuillBot's, Taskade's, plus several standalone AI prompt
builders (searched 2026-09-03). None is a curated deck; all are a model producing text on
request.

**Verdict: NONE FOUND.** Two honest readings, and I am not choosing between them: either
the deck is a solved problem that lives on paper and in one-page websites and nobody puts
it in an editor, or it is a genuinely unoccupied position. What is certain is that Katib's
existing 18-card `IDEA_PROMPTS` deck plus 9 lenses is **not a copy of a shipped software
feature**, because there does not appear to be one to copy. The precedent it does have is
the physical deck (area D). Under ADR 0046's precedent rule that is a legitimate citation,
and it should be cited as Oblique Strategies rather than as Sudowrite's Brainstorm, which
is a different mechanism wearing a similar name.

---

## Found along the way

Citable things this pass surfaced that nobody asked for.

- **Final Draft teaches an exercise, not just a feature.** "Write your logline and write
  20 beats inspired by it: scene ideas, character ideas, themes, images" then move them
  around like puzzle pieces. A **target count** and an explicit **one-line premise first**
  are both part of the instruction.
  ([finaldraft.com/learn](https://www.finaldraft.com/learn/loglines-story-beats-brainstorming/))
- **Final Draft's flow lines** connect two beats to track "a character arc or a thematic
  goal" — the same drawn-relationship affordance as Scapple, but with a stated narrative
  purpose rather than a free one.
- **A beat may be a theme or an image**, not only an event, in Final Draft's own framing.
  The studio's Section object has no equivalent of "this card is a mood, not a scene."
- **1of10 ships "Similar Titles" and "Similar Thumbnails"** — retrieval by resemblance
  rather than by keyword, including a "search engine for thumbnails" that searches by
  what is IN the image.
- **Readwise's Daily Review has a "bonus card" at the end** of the session, used for
  recommendations or product tips. An architectural detail worth knowing about: a
  resurfacing session has an end, and the end is a place something can be put.
- **Readwise's discard is a soft delete** scoped to future reviews, not a delete of the
  highlight. That distinction (stop showing me this / remove this) is one the studio's
  saved-lines list does not currently draw.
- **Obsidian's Random Note degrades in a large vault** because the pool is everything —
  a stated, honest limitation from the community rather than from the vendor. It is the
  argument for the studio's `excludeDocId` scoping being a feature, not a nicety.
- **Cross-consistency assessment cuts a morphological solution space by 90-99%**, and the
  three contradiction types it uses are logical, empirical and **normative** (against your
  own values or strategy). The normative one has no analogue in any writing tool checked
  and is arguably the most useful of the three for a writer with a voice.
- **6-3-5 brainwriting allows ideas "expressed in any graphical form: written, drawn,
  through a symbol, or however the author prefers."** The method explicitly does not
  require prose.
- **Journalism's "give it a name" move** — coining a phrase for a common experience
  ("emotional hangovers", "zoom dysmorphia") — is a discrete craft act with a durable
  output and no tool support anywhere.
- **"Predict expected performance before upload"** (Galloway) is a pre-registration
  practice: commit to an expectation before the result exists. It is the only forward-
  looking, non-scoring evaluation move found in the creator material, and it sits at the
  hand-off boundary rather than past it.
- **Sudowrite's Brainstorm categories include "Article ideas" and "Tweets"** alongside the
  novel-shaped ones, which is evidence that multi-format ideation is a real product need
  and not a Katib-specific complication.
- **Milanote names its surfaces after thinking moves** (Moodboarding, Brainstorming,
  Storyboarding, Mind Mapping, Vision Boarding) rather than after widgets. Relevant to
  ADR 0039's one-word-one-thing table if any of these ever become a Katib noun.
- **Scapple is sold as a separate product from Scrivener by the same vendor**, and its
  pitch is a refusal ("Scapple doesn't force you to make connections"). A vendor with a
  corkboard already in its flagship still judged the freeform surface to be a different
  product.
- **Abū Tammām's *Kitāb al-Ḥamāsa* is organised under ten thematic headings**, and
  al-ʿAskarī's *Dīwān al-maʿānī* under motif headings, described in the scholarship as
  "manuals of themes and motifs on subjects that a prose writer, a *kātib*, or an *adīb*
  might have occasion to cite." A topic-indexed idea corpus is a thousand years old in
  Arabic.
- **The Creativity Support Index has a Collaboration factor.** Any single-writer
  local-first tool scores zero on one sixth of the standard instrument by design, which
  is worth stating before the instrument is ever used as a target.
- **The strongest convergence in this pass**: Latin *topoi*, Arabic *maʿānī* anthologies,
  the copywriter's swipe file, and AnswerThePublic's question taxonomy are the same object
  reached four separate times — a subject-indexed store of what has been said, consulted
  before writing. Three of the four are public domain and none needs a model.

---

## What I could not check, and why

- **spotter.com** — the current Spotter Studio product site. The old `spotterstudio.com`
  302-redirects there and the fetch was refused for want of an approval that did not
  arrive in time. The feature list in area A is therefore from 2024 press coverage, not
  from the live product. Anyone building against it should re-check.
- **Tagmemic invention** (Young/Becker/Pike's nine-cell particle/wave/field ×
  contrast/variation/distribution matrix). The page I targeted is dead (DNS failure).
  The open-access source that settles it is Lauer, *Invention in Rhetoric and Composition*,
  https://wacclearinghouse.org/docs/books/lauer_invention/lauer.pdf.
- ***muʿāraḍa*** (Arabic contrafaction) — well attested in the field, but not defined in
  any source I actually read this pass. The lead is Suzanne Pinckney Stetkevych's work at
  heiup.uni-heidelberg.de.
- **The full *aghrāḍ* list.** Wikipedia's Arabic-poetry article covers *madīḥ*, *hijāʾ*,
  *rithāʾ* and *ghazal* and is silent on *waṣf*, *fakhr* and *ḥikma*. Do not turn the
  seven-item list into data on the strength of this entry.
- **Any Arabic-language ideation software or Arabic-language creator practice.** Not
  searched. The Arabic half of this entry is entirely classical.
- **750 Words' actual mechanics** and the exact parameters of the destructive freewriting
  apps. Marketing pages only.
- **A first-hand writers'-room account** of breaking story on cards. The one post I
  targeted is caught in an https/http redirect loop.
- **Six Thinking Hats, the Disney method, SCAMPER, TRIZ, lotus blossom, crazy eights,
  "how might we", the KJ/affinity method, question storming.** Deliberately not chased to
  primary sources, because the web layer around them is content-farm restatement and
  several are trademark-adjacent. Their absence here is a scoping decision, not evidence
  that they do not exist.
- **NovelCrafter, Lex, Notion AI, Campfire, World Anvil, Plottr, Dabble, Tinderbox,
  Heptabase, Kinopio, Muse, Obsidian Canvas.** Named in search results, not examined.
  Tinderbox in particular is the deepest non-AI thinking tool in the field and deserves
  its own pass.
- **Whether any of these tools handle RTL or Arabic at all.** Not checked for a single
  product in this entry.
