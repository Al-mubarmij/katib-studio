# Spark, Worry Ledger, constraint family, and the Obvious List — real-world practice and software precedent

**Provenance:** claude-sonnet-5 · subagent · 2026-09-04

**Index summary (moved from INDEX.md on 2026-09-06, ADR 0154's one-line-per-entry rule; text unchanged):** grounds the four remaining craft instruments in what can be attested: James's "germ"; the facilitator's parking lot and Borkovec's 1983 postponement finding; Sullivan's get-the-obvious-out rule over Osborn's 1953 quantity rule; the Oulipo lipogram and Powell's 2009 novel of questions. Names the software forms to transcribe, and the two mechanics no tool anywhere ships, with what was searched for each. Checked 2026-09-04

**Date checked: 2026-09-04.**

**The question.** `roadmap.md` names four "remaining craft instruments" in the studio's
own words, not the world's: **Spark** (an immutable founding note), the **Worry Ledger**
(a hotkey to log mid-flow anxieties without leaving the draft), the widened
**constraint/corset family** (formal/tonal/structural/material writing constraints with a
tightness range), and the **Obvious List** (write the five obvious takes first, pin them
TAKEN, write past them). This entry asks, per instrument: what is this actually called in
the world, who documented it, what is the real procedure — and does any shipping writing
tool ship a control of this shape.

**Corpus reused (read before any web search, per the corpus-first rule):**
`ideation-and-thinking-tools.md` (52 KB — already covers Oblique Strategies/constrained
draw, the morphological box, 6-3-5 brainwriting, the freewriting apps (750 Words, Most
Dangerous Writing App, Flowstate), rhetorical topoi/stasis, and the studio's own
`IDEA_PROMPTS`/`IDEA_LENSES` — none of it re-searched here except where a gap is named),
`craft-assistant-panels.md` (Sudowrite Brainstorm/Story Bible, Memory tab precedent),
`promises-open-loops-and-story-craft.md` (checked for a "founding intent" object — none
found there either; see Spark below), `alternate-versions-and-takes-across-tools.md`,
`keyword-and-tag-systems-in-writing-tools.md`, `focus-and-distraction-free-modes.md`.

---

## 1. Spark — the founding note

**The best-attested name: Henry James's "germ."** James's own working notebooks
(*Notebooks of Henry James*) record roughly sixty seed ideas — "germs" — for fictions,
many never written, and his prefaces to the 1907-09 New York Edition (collected as *The
Art of the Novel*) repeatedly narrate the distance between "the germ of the story" and
its finished form — his own stated reason for dwelling on beginnings is "insisting upon
the distance and the labor between the germ and the maturity of a work."
([Wikipedia, *Notebooks of Henry James*](https://en.wikipedia.org/wiki/Notebooks_of_Henry_James);
secondary coverage via Cambridge and PMLA scholarship on the *What Maisie Knew* notebook
plans, fetched 2026-09-04.) **This is primary-adjacent** (the notebooks and prefaces are
published, widely quoted, and the term is James's own), and it names almost exactly the
studio's Spark: a small, dated, preserved note about where a piece began, kept apart from
the finished work and referred back to as evidence of the work's origin. One real
difference: James's germs were often the seed for pieces **not yet written**, closer to a
personal idea bank (converging with the corpus's `ideation-and-thinking-tools.md` area G
swipe-file/commonplace-book finding) than to a note attached to one specific,
already-committed piece.

**A modern, well-documented cousin: Steven Johnson's "Spark File."** Author Steven
Johnson (*Where Good Ideas Come From*) has kept a single running document — a
chronological list of "hunches," reportedly around fifty pages after eight years — with
deliberately minimal organizing or filtering at capture time, and a habit of re-reading
the whole file every three or four months, "seeing new connections" on reread. Corroborated
across multiple independent secondhand accounts (Evernote's own "Taking Note" blog,
Austin Kleon, BIA Advisory Services) though the primary essay itself (`medium.com`) could
not be fetched directly this pass (network egress to `medium.com` is blocked from this
environment) — **recorded as MIXED confidence: real and multiply corroborated, but not
read first-hand.** ([Evernote "Taking Note"](https://medium.com/taking-note/how-spark-files-help-harness-creativity-e1d43415243b),
[Austin Kleon](https://tumblr.austinkleon.com/post/29630614545), fetched 2026-09-04.)
**Structurally different from the studio's Spark**, and worth stating plainly: Johnson's
file is ONE growing, browsable list of MANY ideas across projects, not one immutable note
PER piece — the studio's Spark is closer to James's germ (one seed, one work) than to
Johnson's spark file (one file, many seeds), despite sharing the word "spark."

**A related but distinct genre, ruled out on inspection: the artist's statement.**
Visual-art practice has a well-documented, decades-old convention of a short prose
statement kept beside a work or a body of work, covering "what, why, and how."
([The Creative Independent, "How to write an artist statement"](https://thecreativeindependent.com/guides/how-to-write-an-artist-statement/);
[Wikipedia, *Artist's statement*](https://en.wikipedia.org/wiki/Artist%27s_statement),
fetched 2026-09-04.) It fails the match on both axes that matter here: it is
**public-facing** (written for a viewer, to "narrow the gap between maker and audience")
and **explicitly evolving** ("multi-faceted, ever-evolving"), where the studio's Spark is
private and stated as immutable. Also ruled out, for a related reason: Lajos Egri's
**"premise"** (*The Art of Dramatic Writing*, 1942/1946) — a one-line thesis a playwright
must "sincerely believe" and **prove** through the play's action. It is a founding
statement kept with a work, but it is a working THESIS to be argued, not a preserved
FEELING to be left alone — the opposite posture from "unedited."
([SuperSummary, *The Art of Dramatic Writing*](https://www.supersummary.com/the-art-of-dramatic-writing/summary/),
fetched 2026-09-04.)

**Software precedent: real for "a note kept beside the work, outside the manuscript,"
none found for "frozen/immutable."** Two shipped tools carry the container half:
**Scrivener** ships both a per-document **Synopsis** (an index-card-sized summary shown
in the Inspector, the Outliner and the Corkboard) and a separate, editable **Document
Notes** pane in the Inspector, plus **Project Notes** for the whole manuscript — none of
which is locked once written.
([Literature & Latte, "Working with Notes in Your Scrivener Projects"](https://www.literatureandlatte.com/blog/working-with-notes-in-your-scrivener-projects-literature-and-latte),
fetched 2026-09-04; this extends, not duplicates, the fuller Scrivener Research/Copyholder
grounding already in `research-materials-and-reference-readers.md`.) **Ulysses** ships a
library-level **Notes** section, structurally separate from **Projects**, plus (since
v19) **Material Sheets** — attached items "not meant to become part of your final text,"
excluded from statistics and export.
([Ulysses, "Collect Information and Material With Ulysses"](https://blog.ulysses.app/material-sheets/),
fetched 2026-09-04.) Neither ships an immutability mechanism for such a note. The
immutability half has a real but GENERIC software precedent, not a craft-specific one:
**Notion's "Lock page"** makes a page read-only for everyone until someone with edit
access explicitly unlocks it again — "one layer of extra protection so people have to be
intentional about the changes they make."
([Notion Help](https://www.notion.com/help/collaborate-within-a-workspace), corroborated
by third-party guides, fetched 2026-09-04.) **Verdict: the WORD "founding note" and the
IDEA of keeping it apart from the manuscript are well precedented (James's germ,
Scrivener/Ulysses side-notes); the specific mechanic of FREEZING it once written has one
generic software analogue (Notion's page lock, reversible by design) and no craft-tool
precedent that locks a note against the writer's own later edits.**



## 2. Worry Ledger — logging mid-flow anxiety without leaving the draft

**No single named practice matches the whole mechanism** (capture a one-line anxious
thought, mid-task, without stopping the task, for later reading or destruction); the
studio's instrument sits at the convergence of four separate, well-documented practices,
none of them from writing craft specifically.

**The nearest procedural match: Cirillo's Pomodoro Technique, "internal interruptions."**
Francesco Cirillo's own method (formalized late 1980s/1990s, first English book 2006)
distinguishes external interruptions (negotiate, defer, log the follow-up) from
**internal** ones — a stray thought like "I should check that email" during a work
session. His instruction: **jot the thought on a separate sheet** (he proposes marking it
with an apostrophe on the tracking sheet) **and keep working** — the pomodoro itself is
not broken. ([FacileThings, "How to deal with interruptions in The Pomodoro Technique"](https://facilethings.com/blog/en/interruptions-on-pomodoro);
Cirillo's own technique PDF, secondhand-corroborated, fetched 2026-09-04.) This is a
capture-and-defer move for ANY intrusive thought, not specifically anxiety, and it is
external to the DOCUMENT (a separate physical sheet), not a hotkey inside the writing
surface — but the shape (do not act on it, do not lose it, do not stop) is the closest
single-technique match found.

**The clinical-grade version, and the reason the mechanism works: Borkovec's "worry
postponement."** T. D. Borkovec's stimulus-control protocol for pathological worry
(Borkovec et al., 1983) has the writer/patient notice a worry, **defer engaging with it**
to a fixed daily "worry period," and redirect attention to the present task; controlled
studies report the technique reduces measured worry meaningfully.
([NJ-ACT on Borkovec](https://www.nj-act.org/borkovec.html); meta-analysis,
[Dippel et al., 2023](https://www.piekeren.com/wp-content/uploads/2024/03/Dippel.2023_Worry-postponement-meta-analysis.pdf),
fetched 2026-09-04.) This is a clinical anxiety intervention, not a writing-craft
practice, and should be cited as such, not dressed up as craft — but it is the strongest
evidence for WHY logging-and-deferring an anxious thought (rather than suppressing it or
acting on it) is the specific right shape, and it independently explains why the Worry
Ledger's design (log it, do not resolve it now, return to it later) should work better
than either ignoring the anxiety or stopping to deal with it.

**The facilitation-world analogue: the "parking lot."** A named, widely taught meeting
technique — an off-topic idea or concern is written on a visible, separate list rather
than either dropped or chased immediately, and the list is reviewed at a defined later
point (end of meeting, or triaged to someone). ([Facilitator School, "What is the Parking
Lot meeting method?"](https://www.facilitator.school/glossary/parking-lot), fetched
2026-09-04.) This is a group-facilitation practice, not personal or writing-specific, but
it is the clearest precedent for the studio's own naming instinct (a ledger, a place
things are SET rather than either acted on or lost) and it has a **direct software
implementation**: FigJam ships a free, first-party **Parking Lot template** — "a virtual
spot to record any ideas that you can't address immediately." ([Figma, "Parking Lot Ideas
Matrix"](https://www.figma.com/templates/parking-lot-ideas/), fetched 2026-09-04.) It is
generic (any off-topic item, not anxieties) and it is a static template/board, not a
hotkey capture bound to a live document — the closest software shape found, but a partial
match on both mechanism and subject.

**The publishing-world precedent for "read it or burn it": real, and named almost
exactly.** *Burn After Writing* (Sharon Jones, first English edition c. 2014; expanded
edition 2022, Penguin Random House) is a bestselling (reported 3M+ copies) published
journal built entirely around the instruction **"write, burn, repeat"** — answer deeply
personal prompts with the explicit, stated option to destroy the pages, "goes against the
grain" of a share-everything culture by "politely" asking the writer to share nothing.
([Penguin Random House product page](https://www.penguinrandomhouse.com/books/789678/burn-after-writing-expanded-edition-by-sharon-jones/);
[PsychCentral Q&A with the author](https://psychcentral.com/blog/everyday-creativity/2015/08/burn-after-writing-qa-with-author-sharon-jones/),
fetched 2026-09-04.) Separately, **James Pennebaker's "expressive writing" protocol**
(developed late 1980s, one of the most-replicated interventions in health psychology: 4
consecutive days, 15-20 minutes writing about "deepest thoughts and feelings" on an
emotional upheaval) is commonly taught with an optional closing ritual — **shred or burn
the pages** as a "signal of closure." ([Harvard Health, "Write your anxieties away"](https://www.health.harvard.edu/blog/write-your-anxieties-away-2017101312551),
fetched 2026-09-04; the burning step is reported as a common PRACTICE around the protocol,
not part of Pennebaker's own original published instructions, which is a distinction
worth keeping honest.) **Both are real, both are read-or-burn on the writer's own terms —
but both are dedicated SESSIONS** (a whole journal to fill, or a 15-20 minute daily
sitting), not a lightweight, several-seconds, stay-in-the-draft capture. The studio's
Worry Ledger is the first found practice to put "log the anxiety" and "keep writing the
actual piece" in the same continuous act rather than as two separate activities.

**Software precedent for the CAPTURE mechanism (hotkey → one-liner → back to work,
without leaving the current app) is real and common — but never framed around anxiety or
bound to one specific document.** macOS ships a system-wide **Quick Note** (a global
hotkey/hot-corner opens a small note without switching away from the current app);
Obsidian's community plugins **QuickAdd** and **Quickly** implement the identical shape —
a global hotkey opens a small capture modal, the text is appended to a predefined file or
location, focus returns to what was open. ([Obsidian plugin listings for QuickAdd and
Quickly](https://community.obsidian.md/plugins/quickly), fetched 2026-09-04.) This is
the exact interaction shape of the studio's proposed hotkey, and it traces to **David
Allen's Getting Things Done** capture principle ("your mind is for having ideas, not
holding them") and its cited mechanism, the **Zeigarnik effect** — unfinished or
unresolved thoughts intrude on attention until they are externally captured.
([Asian Efficiency, "A Primer to Quick Capturing for GTD"](https://www.asianefficiency.com/task-management/quick-capture-primer/),
fetched 2026-09-04.) **Verdict: the capture INTERACTION is thoroughly precedented
(GTD-style quick capture, shipped in the OS and in Obsidian plugins); no shipped tool
frames that same interaction specifically around a writer's anxieties about the piece
open in front of them, and no shipped writing tool binds it to burn-or-keep on exit.**

## 3. The constraint / corset family

**The center of the world's evidence, overwhelmingly: Oulipo.** *Ouvroir de littérature
potentielle* ("workshop of potential literature"), founded 1960 by Raymond Queneau and
François Le Lionnais, later including Georges Perec and Italo Calvino, is exactly the
practice named: a **group built around deliberately chosen formal constraints**, on the
explicit belief that "constraints in writing are not limitations but opportunities."
([Wikipedia, *Oulipo*](https://en.wikipedia.org/wiki/Oulipo), fetched 2026-09-04.) Named
techniques with real procedures and real primary texts:
- **Lipogram** — one or more letters forbidden. Perec's *La Disparition* (1969) omits the
  letter *e* — the most frequent letter in French — for an entire novel.
- **N+7** (invented by Jean Lescure, 1961) — replace every noun in an existing text with
  the noun seven entries later in a named dictionary. A real, still-live **software
  mechanization** exists and has for decades: `spoonbill.org/n+7`, a free web tool that
  takes pasted text and returns N+1 through N+15 substitutions.
  ([The N+7 Machine](http://www.spoonbill.org/n+7/), fetched 2026-09-04.) It is a
  **transformation** tool (applied to text already written), not a live constraint
  enforced while drafting — a real but structurally different kind of software support
  than the studio's "corset."

This corpus already carries the studio's own `IDEA_PROMPTS` deck as the direct heir of
Eno & Schmidt's **Oblique Strategies** (`ideation-and-thinking-tools.md`, area D) — a
close cousin of Oulipo in spirit (a constraint deliberately drawn to force a different
move) but process-imperative rather than form-constraining. Worth stating precisely: the
corpus already has the DRAW mechanism (Oblique Strategies); this pass adds the WORLD'S
actual name for the wider family the studio calls "corset" — **constrained writing**, and
its primary practitioners are Oulipo. Wikipedia's own umbrella article is titled exactly
"Constrained writing" and is the correct citation for the family name (not independently
re-verified line-by-line this pass — flagged as the obvious next read, not fetched).

**Adjacent named constraints outside Oulipo, each real and separately attested:**
- **Dogme 95** (Lars von Trier & Thomas Vinterberg, Denmark, 1995) — a 10-rule **"Vow of
  Chastity"** for FILMMAKING (location shooting only, no props brought in, handheld
  camera, no special lighting, no genre films, director uncredited, and more), written
  "in 45 minutes" per Vinterberg's own account. Not writing, but the clearest documented
  precedent for a **named, numbered, publicly declared constraint SET** with a
  manifesto — directly relevant to the "structural/material/tonal FAMILY of named
  constraints" shape the studio wants, even though its medium is film.
  ([StudioBinder, "Dogme 95 — Rules, Manifesto and Films"](https://www.studiobinder.com/blog/dogme-95-rules-manifesto-films/),
  fetched 2026-09-04.)
- **The inverted pyramid** (journalism; consolidated practice traced to telegraph-era
  wire reporting) — put the single most important fact first, descending order of
  importance after. This is the real-world name for the studio's own **"the reveal comes
  first"** structural constraint description, near-exactly. ([Purdue OWL, "The Inverted
  Pyramid"](https://owl.purdue.edu/owl/subject_specific_writing/journalism_and_journalistic_writing/the_inverted_pyramid.html),
  fetched 2026-09-04.)
- **The Interrogative Mood** (Padgett Powell, 2009, Ecco/HarperCollins) — a published
  164-page novel composed **entirely of questions**, "just under a thousand questions,"
  the closest real, in-print precedent for the studio's example constraint "every
  sentence a question." A single-author formal experiment, not a movement with a name of
  its own beyond the book's own title — cite it as an existence proof, not a named
  practice. ([Kirkus review](https://www.kirkusreviews.com/book-reviews/padgett-powell/the-interrogative-mood/),
  fetched 2026-09-04.)
- **"Only words a ten-year-old knows"** maps almost exactly onto a real, well-known,
  **software-implemented** constraint: the **Up-Goer Five Text Editor** (Theo Sanderson,
  2013, inspired by Randall Munroe's xkcd #1133), which checks typed text against the
  **1,000 most common English words** and turns disallowed words red as you type — live,
  in-editor enforcement, not a post-hoc check. ([The Up-Goer Five Text Editor](https://splasho.com/upgoer5/);
  [phys.org coverage](https://phys.org/news/2013-02-up-goer-text-editor-restricts-writers.html),
  fetched 2026-09-04.) **This is the single strongest software precedent found for the
  whole constraint family** — a real, shipped, live-as-you-type vocabulary constraint
  with visible in-line marking of violations, which is close to what a studio "material"
  constraint control would need to look like. No comparable tool was found for "only
  words that existed before [a given date]" — searched and not found; flagged as
  genuinely open.
- **Word-count caps, hard-enforced in real shipped software**, exist but not in a
  literary-writing tool: the **Common App essay editor** stops accepting characters at
  its stated limit (650 words) and silently drops trailing text from a pasted
  over-length draft — a true hard ceiling enforced at the text-editor level. ([Reported
  behavior via wordlimit.ai and essaystat.com guides](https://essaystat.com/guides/common-app-word-limit),
  fetched 2026-09-04, secondary sourcing only — the Common App's own editor was not
  reached directly.) The corpus's existing freewriting-app entry
  (`ideation-and-thinking-tools.md` area L) already covers the FLOOR-enforcing
  opposite — **Cold Turkey Writer** locks the writer out of every other application until
  a MINIMUM word count or time is met, the mirror image of a cap.
  ([getcoldturkey.com/writer](https://getcoldturkey.com/writer/), fetched 2026-09-04.)
  Between them: hard-enforced MINIMUMS (Cold Turkey Writer, the corpus's destructive
  freewriting apps) and hard-enforced MAXIMUMS (Common App, and any social platform's
  character-limited compose box) are BOTH real, shipped, and enforced by blocking further
  input — but neither is inside a creative-writing tool, and neither ships alongside
  named FORMAL constraints (no adjectives, lipogram, etc.) the way the studio's family
  proposes.
- **"No adjectives" / minimalism as taught craft, not enforced software**: Stephen King's
  *On Writing* (2000) is explicit and widely quoted — "the adverb is not your friend,"
  "the road to hell is paved with adverbs" — and Mark Twain is separately quoted urging
  writers to "kill" most adjectives. Both are TAUGHT rules a writer applies to themselves
  in revision; **no software found enforces or flags a no-adjective constraint live while
  typing** (ProWritingAid and similar tools flag adverb/adjective density as a REPORT
  metric, after the fact, not as a live typing constraint — this needs one more pass to
  state with full confidence, recorded as likely-but-not-directly-verified this pass).
  ([The Marginalian, "Stephen King on Writing, Fear, and the Atrocity of Adverbs"](https://www.themarginalian.org/2013/03/13/stephen-king-on-adverbs/),
  fetched 2026-09-04.)

**No precedent found for the "tightness" range — a single dial from hint to hard
enforcement over the SAME named constraint.** Searched: Grammarly's "Goals" (Audience /
Formality / Domain / Intent — discrete named categories, not a strictness slider) and
ProWritingAid's named writing-style presets (General / Academic / Business / Creative /
etc. — again discrete categories with different rule sets per style, not one constraint
turned up or down). Neither tool exposes a continuous or graduated strictness control for
a single rule. **What DOES exist, and is the closest real analogue, is a binary rather
than a range**: every enforcement example found above is either fully soft (a report,
scored after the fact — ProWritingAid, Grammarly) or fully hard (blocks input entirely —
Common App, Cold Turkey Writer, The Most Dangerous Writing App's destructive mode). **No
shipped writing tool was found with a graduated dial between those two poles for one
constraint.** This is a genuine, stated gap — either build it as a real first (which the
precedent rule permits when a search finds nothing, per ADR 0046's addendum) or treat
"tightness" as two or three discrete named enforcement LEVELS (hint / warn / block) rather
than a continuous range, since no precedent supports a continuous one either.

## 4. The Obvious List — writing the obvious takes to get past them

**No single named practice matches the exact shape** (writer names the five obvious
takes THEMSELVES, in writing, before starting, then pins them as off-limits and writes
past them) as one fixed procedure with one name — but three separate, well-documented
traditions converge on the same underlying belief and each contributes one real piece of
the mechanism.

**The advertising trade's own stated version, closest of all: Luke Sullivan.** *Hey
Whipple, Squeeze This* (Luke Sullivan, first edition 1998, now in its 5th edition with
Edward Boches) is a standard, widely taught text in advertising creative departments. Its
explicit instruction: **"Get visual clichés out of your system early… and don't actually
ever use them!"** — get the obvious ideas out, in writing, ON PURPOSE, specifically so
they are not the ones that ship. The book's broader brainstorming counsel (from
secondhand summaries, not independently verified against the book's own text this pass):
generate deliberately bad/obvious ideas without filtering, then look at the pile for
patterns rather than picking the first thing. ([Will Patrick's summary/notes on the
book](https://www.willpatrick.co.uk/notes/hey-whipple-squeeze-this-luke-sullivan-edward-boches/),
fetched 2026-09-04 — secondary source; the book itself was not read directly.) **This is
the best real-world match for the Obvious List's actual THEORY** (name the cliché
on purpose, in writing, so it stops being available to you unconsciously), though not
sourced to a fixed five-item ritual.

**The design-sprint version: Crazy 8s.** Jake Knapp's *Sprint* (2016, with John Zeratsky
and Braden Kowitz, from Google Ventures) names an exercise where each participant sketches
**8 distinct ideas in 8 minutes** (one minute per idea), explicitly because "the goal is
to push beyond your first idea, which is frequently not the most innovative," and
"quieting the inner critic" requires quantity, not filtering as you go.
([Design Sprint Kit, "Crazy 8's"](https://designsprintkit.withgoogle.com/methodology/phase3-sketch/crazy-8s),
fetched 2026-09-04.) Its own root is **Alex Osborn's 1953 brainstorming rule of "go for
quantity"** (*Applied Imagination*, Osborn, BBDO co-founder), the actual origin, per
Wikipedia's own account, of the entire "get the obvious out first, quantity over
early judgment" family of techniques used across advertising, design and beyond.
([Wikipedia, *Applied Imagination*](https://en.wikipedia.org/wiki/Applied_Imagination),
fetched 2026-09-04.) Crazy 8s is timed and quantity-first rather than obvious-first
specifically, but the studio's Feature Register can cite it honestly as the closest
NAMED, still-actively-taught exercise built on "your best idea usually isn't your first."

**IDEO's "Worst Possible Idea"** (a design-thinking technique, widely taught, e.g. via
IDEO U/IxDF and an HBR write-up) deliberately generates terrible/obvious ideas FIRST as a
group, specifically to lower the stakes and unblock better ideas afterward.
([HBR, "To Come Up with a Good Idea, Start by Imagining the Worst Idea Possible"](https://hbr.org/2017/08/to-come-up-with-a-good-idea-start-by-imagining-the-worst-idea-possible),
fetched 2026-09-04.) It is a GROUP-facilitation technique (like 6-3-5 brainwriting,
already ruled out-of-scope-as-a-group-method in the corpus's `ideation-and-thinking-tools.md`
area D) and it optimizes for BAD rather than OBVIOUS — a related but not identical target.
Reported anecdotally (not independently verified this pass, flagged honestly): **The
Onion's writers' room**, where each writer pitches roughly 15 headlines weekly and the
room explicitly favors the take that is NOT the first, most obvious angle on a story —
described by one writer as wanting something "less obvious" specifically because the
obvious take is assumed to have already occurred to everyone. ([Inc., "The 3-Step
Brainstorming Process 'The Onion' Uses"](https://www.inc.com/jessica-stillman/want-more-better-ideas-steal-onions-simple-3-part-brainstorming-process.html),
fetched 2026-09-04 — journalistic secondary coverage, not a first-party Onion
publication.)

**The "pin as TAKEN" mechanic specifically — no precedent found for a writing or
ideation tool.** Searched: brainstorming/whiteboard tools' own "discard"/"parking"
patterns (FigJam's Parking Lot template, already cited above for Worry Ledger; the
corpus's own Readwise "soft delete, stop showing me this" pattern in
`ideation-and-thinking-tools.md` area C) mark an item as SET ASIDE, not as CLAIMED /
OFF-LIMITS — the studio's proposed "TAKEN" state (this idea has been used, do not use it
again, as a positive marked fact rather than a removal) was not found in any ideation
tool surveyed. The nearest real analogue is a **status label rather than a deletion** —
ticket-tracking software's "Won't Fix" / "Duplicate" resolutions are the general-software
version of "acknowledged and permanently set aside, still visible, still labeled" but were
not checked against any writing-specific tool this pass. **Verdict: the underlying belief
(name the obvious ideas on purpose, in writing, so they stop being unconsciously
available) is extremely well attested across three separate trades (advertising, design
sprints, IDEO-style facilitation) and traces to Osborn's 1953 quantity rule; the specific
five-items-pinned-as-TAKEN ritual and its "taken" state as a persistent label are this
studio's own construction, not found named or shipped anywhere.**

## Found along the way

Citable things this pass surfaced that nobody asked for.

- **The Common App essay editor silently drops trailing text from an over-length pasted
  draft**, with no warning shown at paste time — a real, sharp UX failure mode worth
  knowing about before the studio ever builds a hard cap of its own (a hard cap needs a
  paste-time warning, not silent truncation).
- **Osborn's four original brainstorming rules** (*Applied Imagination*, 1953) are the
  traceable root of an entire family this pass kept re-arriving at from different trades:
  go for quantity; withhold criticism; welcome wild ideas; combine and build on others'
  ideas. Crazy 8s, Worst Possible Idea and the Onion's room are all downstream of the
  first rule specifically.
- **Twain on adjectives, not just King on adverbs**: "kill most of them — then the rest
  will be valuable," a distinct, separately citable minimalist-craft line from a
  different era, worth keeping next to King's adverb line if the studio ever writes
  craft-history copy for the constraint feature.
- **Notion's page lock is reversible by anyone with edit access** — worth remembering if
  the studio ever cites it as precedent for Spark's immutability, since the studio's own
  "immutable" is a stronger claim than Notion's "one extra layer of protection."
  Immutability with no override is, on this evidence, NOT a pattern any mainstream tool
  actually ships.
- **The Pomodoro Technique voids and restarts the whole session if an internal
  interruption cannot be postponed** — a harsher consequence than anything the studio's
  Worry Ledger proposes, and worth knowing as the far end of "what happens if you don't
  defer the thought."
- **FigJam's Parking Lot is a first-party, free, named template** (not a community
  add-on) — evidence that a major, widely used collaboration tool considered "a place to
  set things aside without losing them" important enough to ship as a default template,
  which is indirect support for the studio's own instinct that this deserves a
  first-class surface rather than a workaround.
- **"Constrained writing" is Wikipedia's own umbrella article title** for the whole
  family the studio calls "corset" — a ready-made, neutral, non-trademarked name the
  studio could cite directly if it ever needs to explain the family to a writer, distinct
  from "Oulipo" (a specific historical group) or "corset" (the studio's own word, which
  ADR 0039's one-word-one-thing table should check before it ships as writer-facing UI
  copy).
- **Georges Perec's *La Disparition* has an English translation, Gilbert Adair's *A
  Void* (1994), that ALSO omits the letter *e* throughout** — the constraint survived
  translation into a different language, which is a strong existence proof that a
  lipogram-style constraint is language-independent in principle (relevant if the studio
  ever asks whether a constraint could apply to Arabic text; not itself evidence about
  Arabic, which was not checked this pass).
- **Steinbeck wrote his daily letters to Covici on the LEFT-hand page of his notebook,
  with the actual novel text on the right-hand page of the same physical object** — the
  clearest real precedent found, in ANY discipline, for keeping process-anxiety writing
  physically beside the work rather than in a separate file entirely.

---

## What I could not check, and why

- **Steven Johnson's own primary essay on the Spark File** — `medium.com` is blocked by
  this environment's network egress proxy; only secondhand accounts were read. If this
  entry is ever load-bearing for a specific quote, re-fetch from a non-Medium mirror or
  ask for the essay directly.
- **Luke Sullivan's *Hey Whipple, Squeeze This*, first-hand** — read only via a reader's
  summary/notes page, not the book itself. The "get visual clichés out of your system
  early" line is quoted by the secondary source but not independently verified against
  the book's own text.
- **The Onion's writers'-room practice** — journalistic secondary coverage (Inc.) only;
  no first-party Onion account of the process was read.
- **ProWritingAid's exact adverb/adjective feature** — described from memory of its
  category as a post-hoc report rather than a live constraint, but not directly checked
  against the current product this pass. Confirm before citing as settled.
- **Wikipedia's own "Constrained writing" article** — named and relied on as the correct
  umbrella term, but not itself fetched and read this pass. Read it before treating any
  specific claim from it as verified.
- **Whether any Arabic-language writing tradition or software has an equivalent to any of
  the four instruments** — not searched at all this pass. Given this corpus's own
  standing finding (`ideation-and-thinking-tools.md` area F) that Arabic invention
  practice lives in the anthology tradition rather than a procedural science, an Arabic
  equivalent of Spark or the Obvious List, if one exists, likely needs a different kind
  of search than "translate the English term and look."
- **A first-hand read of Stephen King's *On Writing* and John McPhee's *Draft No. 4***
  — both cited from search-result summaries, not read directly. The quotes reproduced
  above are widely and consistently quoted across independent sources, which is why they
  are reported as attested, but neither book was opened this pass.

---
