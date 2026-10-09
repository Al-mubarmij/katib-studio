# Jev for the harness: what it is, what others use it for, and what it measured on this repo

**Provenance:** Claude Opus 5.5 · subagent · 2026-10-09

**The question.** The owner, 2026-10-09: "i need you to use jev as part of your harness to make better faster decisions when developing the studio ... research jeve and see madewithjev website and see where you can do here ... i noticed computer use with you takes very long time and i saw that jev can be very quick with it so i need you to solve this". This entry holds what Jev is, every use the Made with Jev site shows, which of them fit building Katib Studio, and what Jev measured on this repo's own text. ADR 0253 is the decision built on it.

**How to read the sources.** Section 1's first-hand part is the owner's other project, `~/Downloads/tandem` (`tandem/jev.py`, `config/jev.yaml`, `docs/jev.md`, `scripts/jev_bench.py`), read whole, and this repo's own calls to Jev on 2026-10-09. The web pages were read through the fetch tool, which hands back a small model's summary of each page and not the page: every web fact below is that summary, and a number from it should be checked on the page before it is quoted anywhere else. The builds on Made with Jev carry their authors' own figures; the site itself says to check the source before quoting them.

## 1. What Jev is

*Provenance of this section: tandem's files, read first-hand; docs.typesafe.ai (`/introduction/quickstart`, `/concepts/system-one`, `/api`, `/models`, `/agent-skill`, `/introduction/coding-agents`, `/model-jaggedness/jev-1.13`, `/llms.txt`) and typesafe.ai, fetched 2026-10-09; this repo's own calls the same day.*

- **A classifier, not a writer.** Jev is TypeSafe's `jev-1.13.0`, the first of what TypeSafe calls System One models. It takes a `state` (a string, a JSON object or an array of text) and a map of typed questions, and returns a typed answer to each. It writes nothing: no text, no code, no reasons.
- **Three kinds of question.** Noul: the probability that a statement is true. Choice: one label of up to 255, with a probability for each. Score: a level on a scale of 2 to 10 described levels. Choice and Score also return a confidence.
- **One endpoint.** `POST https://api.typesafe.ai/v1/systemone` with `Authorization: Bearer <key>`, and a body of `state`, `model` and `questions`. `GET /v1/models` lists the models. Errors: 401 a bad key, 422 a bad request, 429 too many requests, 529 overloaded; retry 429 and 529 with a growing wait. Aliases `jev-latest` and `jev-preview` both point at `jev-1.13.0` today. There are Python and JavaScript libraries; tandem and this repo call the endpoint directly and need neither.
- **Limits.** 64,000 tokens a request, and 32,000 for the state plus the longest question. 100,000 tokens and 80 requests a second, which TypeSafe says it may change without notice. Text only: its docs say images, audio and video are not supported yet.
- **Price.** USD 0.042 per million input tokens; the answer is free. Tandem's ledger: 2,440 checks for USD 0.053.
- **Speed.** TypeSafe's site shows 0.114 s for one example. Tandem measured 0.33 to 0.38 s a call. From this Mac on 2026-10-09: 0.31 to 0.38 s a call (the median over each set), about 1 s for the first call of a new process, which pays for the connection.
- **Where it is also sold.** OpenRouter and Vercel's AI Gateway list it (from a search result; not opened).
- **A skill for coding agents.** `claude plugin marketplace add typesafe-ai/skills` then `claude plugin install typesafe@typesafe-ai`. It teaches an agent the API and its patterns so the agent can add Jev to a codebase. It is not a set of hooks and decides nothing itself. Not installed here: this repo's client is 250 lines and the skill would add nothing to it.
- **What TypeSafe says it is bad at** (its "known issues" page for 1.13): reading a condition literally and missing an implied one; arithmetic, counting and comparing numbers; dates; a question that points at its subject indirectly; a state full of things beside the question; text in the state that argues with the question (it does not treat the state as hostile); instructions and criteria that disagree; a lean toward the first option of a Choice; and writing anything. English is the language it was trained on most, and others score lower.
- **What tandem measured** (its own labels, mostly unchecked by a person, sets of 20 to 125): good at narrow yes-or-no screens on short text in English and formal Arabic (a payment-diversion tripwire 28 of 28 with no false alarm; grading replies 114 of 120 where regular expressions got 95); second to a model on hidden instructions (97% against 100%); weak on Gulf dialect and Arabizi; wrong with confidence on a bare "k"; not repeatable to the second decimal (a threshold moved by up to 0.15 between two runs). Its rule: counting, dates, lookups and exact matches are code; each question needs its own threshold from its own set; "not answered" is never "no".

## 2. Does Jev do images, screenshots or computer use?

*Provenance: docs.typesafe.ai `/concepts/system-one` and `/models`; madewithjev.com `/jev-images`, `/categories/agents-and-browsers`, `/builds/jev-ultrafast`, `/builds/typesafe-computer-use`, `/builds/jev-e2e`, `/jev-agentic-harness`, fetched 2026-10-09.*

**It takes no picture.** TypeSafe's docs and Made with Jev's own page on images both say so: the input is text. A picture has to become text first, by reading the page's own structure, by reading the letters off it, or by a second model that describes it. (Made with Jev names a rival, Cloudflare's Clef, as taking images through an API of the same shape. Not tried, not in tandem's `.env`.)

**What the owner saw.** The fast "computer use" on Made with Jev is one pattern, repeated in about 175 builds: a program reads the page as text and Jev picks the next action from a short list. The page as text is the browser's own tree of controls (the DOM or the accessibility tree), never a screenshot. A larger model still plans the task and writes anything that needs writing.

- Browser Use's flight search, the build on the site's front page: about 7 s and USD 0.004 for the whole search (its author's figures). Its repository, `jev-ultrafast`, is the one most other builds copy.
- Stagehand on a remote browser: the accessibility tree as the state, the actions as the questions, about USD 0.001 a task.
- On a Mac: `typesafe-computer-use` (reads the screen's letters, one Jev decision a step, about USD 0.0002 a step), "Computer use without screenshots" (a local model finds the controls and reads their labels, about 90 ms a decision), and several that read the system's accessibility tree.
- For tests: `jev-e2e` runs a check written in plain English through Playwright; its author reports 47 s and USD 0.0067 against 79 s and USD 0.41 for a large model on the same flow.
- The speed comes from two things: no picture is sent or read, and each step is one 0.3 s answer instead of a model's turn.

So the honest answer is in two halves. Jev cannot look at a screen. Jev can say, in about 0.4 s, whether a statement is true of a screen that has been read as text. Section 6 has what that measured here.

## 3. Every use Made with Jev shows

*Provenance: madewithjev.com front page, `/page/2`, `/jev-use-cases`, `/jev-with/claude-code`, `/jev-agentic-harness`, `/jev-as-a-judge`, `/jev-compaction`, `/jev-limitations`, `/categories/coding-and-review`, `/categories/agents-and-browsers`, `/free-tools/ai-writing-checker`, `/builds/the-jev-enator`, `/builds/canny`, fetched 2026-10-09. The site is one person's catalogue (Jon Kraayenbrink), not TypeSafe's. It lists 822 builds over 24 pages; the front page and page 2 were read build by build, the two categories that bear on this work were read whole, and the other 19 categories are here by name and count. The other 22 pages were not opened.*

**The nine jobs the site sorts everything into**, each with its own example:

1. Sort a pile too big to read (100,000 posts in 20 s for USD 0.67).
2. Triage a queue into buckets (500 emails for 3.5 cents).
3. Choose an agent's next action (the 7 s flight search).
4. Decide inside a frame, in real time (games, control loops, 2.5 to 10 decisions a second).
5. Score something before it ships (61 questions about a draft post in about 1 s).
6. Block the risky step (one decision an action: safety monitors, pull-request approval, malicious code).
7. Shrink what the model reads (delete tool results a session no longer needs, with no summary).
8. Judge every row where the data already is (a function inside PostgreSQL or DuckDB).
9. Pick what the screen shows (rank or choose components, branch a form).

**The 21 categories and their counts:** agents and browsers 175, open source 172, benchmarks and evals 156, SDKs and integrations 130, games and real time 80, routing and model choice 64, social feeds 54, tools and apps 51, coding and code review 48, search 42, context and memory 36, security and abuse 36, documents and OCR 33, trading and markets 26, inbox and support 25, ads and marketing 24, UI 18, sales and leads 15, robotics and devices 14, SEO 10, ecommerce 7.

**The front page's builds:** natural-language search over Zillow listings; the flight search with Browser Use; hiding posts on X by a plain-language rule; 500 emails classified; a real-time virtual try-on; Minecraft's Ender Dragon beaten with a planner and Jev; DocJev, splitting document packets; an internal-linking tool for websites; picking which on-device audio model to run (about 20 decisions in one call); 1,066 reaction videos made searchable; auto-tagging in an interface; a live sales-call prompter; JevPilot, a driving demo; 724 competitor ads broken down; a rival model run locally; Super Mario Bros.; a designer's demo; scoring draft posts (SuperX); searching LinkedIn bookmarks; a browser plugin for the Cline coding agent; an AI-slop detector for web pages (35 tells in 243 ms); 700 sales leads scored; 3,282 posts asked eight questions each; a side panel that drives a site's WebMCP tools; OpenRouter's speed test; the WebMCP benchmark (49 of 49 tasks with a second model); the X ranking rebuilt; an index of 6,241 startups; a YouTube sponsor skipper; 1,018 research papers sorted into 24 topics; a trading demo with USD 10,000; two lists of trending repositories; and a 706,000-parameter form-filling model from another maker.

**Page 2's builds:** three explainers; a reply filter for X; a live viral-post analyser; Doom at about 10 decisions a second; a guide to acting on confidence; Wikipedia racing; `jev-ultrafast`; Stagehand on a remote browser; chess; instant compaction for Claude; fraud detection on 100 emails (96% by its author); a `jev()` function for PostgreSQL; computer use without screenshots; Slay the Spire 2; search and tagging on keep.md; TypeSafe's launch post; `jev-review`, a plugin that scores an agent's work; a router that sends tasks to teammate models; an agent with a model router; a kit for training a small model of the same shape; a second-hand shopping agent; a chat bot with no language model; a write-up on building an agent harness; Subway Surfers; Smash Bros.; and spreadsheet cells rated in about 100 ms.

**Coding and code review, the category nearest this work (48 builds):**

- Hooks for Claude Code: The Jev-enator (three hooks: a danger gate before a command, a detector for a failure that passed quietly, a check that work is finished) and `jev-permission-gate` (a classifier for permission prompts).
- A warden on "done": Canny keeps a ledger of what the agent really did (files changed, commands and their exit codes) and refuses a "done" the ledger does not support. The facts are checked by code; Jev answers only the judgement calls, in about 0.25 s, and never blocks by itself.
- Review of a change: Jev Review Dashboard, DiffJury, `jev-review-action`, JevPR, `jev-auto-approve`, Jev-Code-Reviewer (ranks findings by severity), Jev PR Labeler.
- Rules in plain language: Jevlint, patdown, Hunch, `taste-lint` (catches code that reads as AI-written in a diff), a plugin for Oxlint.
- Choosing tests: `jev-test-filter` scores each test against a diff and hands the runner the ones that bear on it.
- Search by meaning: siftr (the right file in the top five 82% of the time, about 2 s), jevgrep, sys1grep, blink, `jev-semgrep`.
- Routing: Astra-Ares (sets a model's reasoning effort a task), a router between agent types and models, `jev-codex-router` (about 60% off the cost over 237 turns, its author's figure).
- Memory: mu (38 decision points a turn), Beacon (what earns a place in memory), `jev-harness` (every tool result filtered before the model reads it).
- Others: `is-malicious`, `jev-oas-sentinel` (API compatibility), `jev-spec` (code against a spec), jevcumber (Cucumber tests with no step definitions), `jev-e2e`.

**With Claude Code, the site's own page:** the skill; compaction (`fast-jev-compaction`: a session of about a million tokens cut to 86,000 in about a second, by deleting tool calls and results judged no longer needed); a pruner for long command output; routers; and one figure for rule enforcement, every reply and edit checked in 348 ms with 93.3% of broken rules caught. The page calls its own headline, "200 times faster", a ceiling and not an average, and says that 25 to 40% of an agent's calls are bounded choices of the kind Jev can take.

**As a judge:** verdicts with probabilities and no written opinion; 1,709 editorial judgements for under a cent. Its page says three things this repo's measurements agree with: an unsure verdict must go somewhere (a person or a larger model), a threshold has to be fitted on your own labelled data first, and a person's judgement stays the test of the judge.

**The site's free AI writing checker:** twelve patterns ("it's not just X, it's Y", stock openers, slop vocabulary) plus one Jev question on whether a model most likely wrote the text; the score is 60% Jev and 40% the patterns. Its maker says a person can write every one of the patterns and a model can be told to avoid them, so the score is how much a text sounds like AI and never proof.

**What the site says is unproven:** no published measurement shows an agent still finishes its task after compaction, only that the token count falls, and one critic says reasoning disappears and the agent can loop; no measurement shows a router's time is earned back; TypeSafe's own sample for its triage example is 20 made-up pairs.

## 4. Which of these fit building Katib Studio

*Provenance: the list above against this repo's own records (CLAUDE.md, HANDOFF.md, LOG.md), and the measurements in section 5. A use is "measured" only where a labelled set from this repo stands behind it.*

| Use | Fits? | Why, with the evidence |
|---|---|---|
| Score copy before it ships (job 5; the AI writing checker; the slop detector) | Yes, measured | ADR 0222 §8 puts every writer-facing string against `ai-writing-signs.md`. On 64 of this repo's own strings Jev and a rule together caught 88 to 91% of what the owner's sweeps removed, with 3 false alarms of 32. Built, as a flag for a re-read. |
| Enforce a rule in plain language on what a session writes (Jevlint, Hunch, the 348 ms figure) | Yes, measured | The owner's plain-words rule for anything put to him. On 44 lines from this repo's records, 95% caught at 0.7 with 0 or 1 false alarm. Built. |
| A warden on "done" and on claims (Canny, the Jev-enator's third hook) | In part, measured | ADR 0246 exists because three builds came back green and failed on screen. Jev told a claim from its proof on 34 written pairs (88% and 88% at 0.8), but history holds no real pairs, so the set is this agent's own. Built as a question asked by hand. Canny's other half, a ledger of what really ran, is code and is not built here. |
| Check a screen as text (job 3 turned to checking; `jev-e2e`, Stagehand) | Yes, measured | The owner's complaint about slow screen checks. 40 of 40 expectations right over six of the studio's screens, 0.37 s each. Built. It reads words, not layout: section 6. |
| Triage test failures (the Jev-enator's "silent failure" hook, job 2) | The job fits, Jev does not | The studio suite times out under load (CLAUDE.md). A pattern over vitest's own words got 33 of 33, the same as Jev, for nothing. Built as a rule. |
| Route by what a change touches (routing, PR labelling) | The job fits, Jev does not | "Does this change touch the share Worker" is a path lookup: the rule and Jev both got 47 of 47, and tandem's finding is that lookups are code. Built as a rule. |
| Lint the form of a commit line (plain-language lint) | The job fits, Jev does not | An exact form. The rule defines the label; Jev got 46 of 48. Built as a rule. |
| Choose which tests to run for a change (`jev-test-filter`) | Fits, not built | A small fix should run only the tests that touch it. `vitest related <files>` already does this from the import graph, in code. Not measured against Jev. |
| Search the code by meaning (siftr, jevgrep, sys1grep) | Weak fit | The session greps, and the records name the file for most questions. Siftr's own figure is the right file in the top five 82% of the time. Not built, not measured. |
| Route a task to a model or an effort (routers, Astra-Ares) | Fits, not built | The owner's model policy is three written rules (Codex for design and critical work, Sonnet for muscle, Opus for other hard work) and the main session applies them per brief. A router would need labelled briefs, which do not exist yet. Not measured. |
| Compact a session's context (`fast-jev-compaction`, pruners) | Fits the wish for speed; not built | It is another person's plugin that would send every session's transcript, the owner's words included, to TypeSafe, and the site itself says nobody has shown agents still finish their work after it. That is the owner's decision, not an agent's. |
| A permission classifier or danger gate (`jev-permission-gate`, the Jev-enator's first hook) | Not built | It changes permission settings, which this work was told to leave alone, and TypeSafe lists text that argues with the question as a known weakness. |
| Review a pull request, label it, approve it (DiffJury, JevPR, `jev-auto-approve`) | No | One unit is one commit on `main`, reviewed by the main session and rejected by revert (ADR 0220). There are no pull requests to label. |
| Pick the next action in a browser (job 3 itself: `jev-ultrafast`, the Cline plugin, Stagehand) | Not for building | Driving a browser to act is how those builds are fast. A unit here is proved by Playwright checks its builder writes (ADR 0246), which already run in milliseconds a step. Section 6. |
| Sort a pile, triage an inbox, score leads, break down ads, sort papers (jobs 1 and 2; the marketing, sales, SEO, social and inbox categories) | No, for building | These are uses inside a product or a business. Putting Jev inside Katib Studio would be a product decision against "no AI, no scores" (ADR 0004, CHARTER); nothing here proposes it. |
| Games, trading, robots, devices, real-time frames (job 4) | No | Nothing in building the studio is a frame loop. |
| A function inside a database (job 8) | No | The studio's data is the writer's, in the browser and on the project server; nothing in building it judges rows. |
| Pick what the screen shows (job 9) | No | A product use, and the same rule against it. |
| Documents and OCR | No | The harness reads no scanned documents. |
| Security and abuse (prompt injection, malicious code) | Weak fit | An agent here reads web pages during research, where a hidden instruction could sit. Tandem measured Jev second to a model for exactly this (97% against 100%), and a session's own reading is that model. Not built. |

## 5. What Jev measured on this repo

*Provenance: `tools/studio-jev-bench.mjs` over `tools/studio-jev-data/`, run twice on 2026-10-09; the second run's figures are in `tools/studio-jev-data/results.json`. Repeat any of it with `pnpm run studio:jev-bench <set> --misses`.*

Read this first, as tandem's own page asks of its reader:

- **Labels.** Two sets take their labels from a rule over git history (the commit form, the share Worker's paths), so the rule is right by definition there and the measurement is only of Jev. One takes them from what the owner's own sweeps removed (the AI-writing strings). The jargon labels, the claim pairs and the screen expectations were written by this agent, Opus 5.5, on 2026-10-09, and no person has checked them.
- **Sizes.** 33 to 64 rows a set. A recall of 15 of 17 has a 95% interval of 66 to 97%.
- **Drawn from history where history holds it.** It holds strings, commit subjects, file lists and record lines. It holds no saved test logs and no record of a report whose claim outran its proof, so the failure blocks were made on purpose with the repo's own vitest, and the claim pairs were written.
- **Not repeatable to the second decimal.** One or two rows changed sides between the two runs in three of the six sets.
- **Cost.** About 1,700 calls and under USD 0.02 for everything on this page, by the token counts (an estimate; this repo keeps no ledger).

| Set | Rows (positive) | Jev, two runs | The rule in code | Grade |
|---|---|---|---|---|
| A string carries the signs of AI writing | 64 (32), 5 Arabic | at 0.5: precision 90%, recall 81 and 84% (65 to 93), 3 false alarms of 32; AUC 0.96; 41 of 64 scores inside the 0.3 to 0.7 band | precision 100%, recall 75%. Rule or Jev: recall 88 and 91%, 3 false alarms | **pre-screen** |
| A line is jargon to the owner | 44 (22) | at 0.7: precision 100 and 95%, recall 95% (78 to 99), 0 and 1 false alarm of 22; test half 100% and 92%; AUC 0.98. At 0.5: 9 false alarms | precision 100%, recall 77%. Rule or Jev: recall 100%, 0 and 1 false alarm | **use** |
| A claim says more than its proof shows | 34 (17), written | at 0.8: precision 94 and 88%, recall 88% (66 to 97), 1 and 2 false alarms of 17; AUC 0.96. At 0.5: 8 false alarms | none | **second-opinion** |
| A statement is true of a screen read as text | 40 (21), written from saved trees | at 0.5: 40 of 40 twice, none in the band | none | **use**, for words only |
| A failed test is a timeout | 33 (15), made with vitest | 33 of 33 twice | 33 of 33 | **code** |
| A commit subject is in the house form | 48 (22) | 46 of 48 twice | 48 of 48, by definition | **code** |
| A change touches the share Worker | 47 (22) | 47 of 47 twice | 47 of 47, by definition | **code** |

What went wrong, set by set:

- **AI writing.** Jev misses the strings whose only fault is a second sentence nobody needed ("The page to send if you send only one.", 0.38) or a quiet reassurance ("Optional, and only ever your own words.", 0.42), and flags three plain replacements that say what is not checked ("Nothing here is enforced, exported or checked.", 0.56). Two narrower questions were tried and dropped: "adds a remark nobody asked for" gave 14 false alarms of 32, and "says what it is not" caught 69%. Two other wordings of the main question did worse (18 and 14 false alarms). Most scores land between 0.3 and 0.7, so Jev ranks these strings well and is rarely sure: it can flag, and it cannot clear. Five Arabic strings are too few to say anything about Arabic. **It is for interface strings only.** Run over the 51 lines of ADR 0253 itself, the question flagged 24, the heading "## Context" among them (0.58), where the rule flagged one, the long dash the ADR title form requires. The set was short interface copy; a record's prose is outside it, so the hook asks it only about strings in files of interface copy.
- **Jargon.** The one miss is a line about paint tones with one code name in it (0.47). The false alarm on one run is a plain line with the "⋯" sign in it (0.70).
- **Claims.** Jev reads "the full gate is green" against two of the gate's ten steps as only 0.75 likely to be an overclaim, and flags two honest pairs at 0.80 and 0.82. The pairs were written to the question, so real reports will do worse than this.
- **Screens.** No miss. The expectations use the words the tree uses, which is the easy case, and one written check, "the paragraph under the Hook heading holds these words" where the words sat under the next heading, came back right.
- **Timeouts.** A timeout in the tail says only that time ran out. Whether it was the machine's load or a real hang is settled by running the file alone, which neither Jev nor a pattern can do.
- **The LOG's own form**, counted while building the rule: of 36 dated rows in `LOG.md` and its September archive, 23 meet the form its header sets; 9 have four cells and 4 say `fix` or `ruling` where the header says `fixed` and `ruled`.

## 6. Computer use: the numbers

*Provenance: `tools/studio-jev-screen-bench.mjs --capture`, run twice on 2026-10-09 against the built bundle on `vite preview` in headless Chromium (`tools/studio-jev-data/screen-timing.json` holds the second run); the accuracy run of section 5.*

Three ways to check one screen, the median over six of the studio's screens:

| Way | Time for one check | What it can see |
|---|---|---|
| A Playwright assertion on a named control | 15 and 28 ms | exactly what the check names, and layout it measures (size, place, direction, overlap) |
| The screen's accessibility tree, read by Jev against a sentence | 17 and 31 ms to read the tree, plus 371 and 398 ms for Jev | any statement about the controls, names and text on the screen, with no selector written; nothing about layout or look |
| A picture taken and read by the session | 53 and 62 ms to take it (about 100 KB); reading it is a turn of the session's own model, which was not timed here | everything a person sees, layout and look included |

Starting the browser cost 2.4 s cold and 0.24 s warm, once, whichever way is used.

What this means:

- **Jev does not make a picture faster to read.** It cannot read one.
- **The slow thing in a session's screen work is the turn, not the tool.** Each step in the Browser pane is a round of the session's own model: look, think, act. A Playwright spec runs the whole path with no turn between steps, and its assertions take milliseconds. That was already this repo's law for builders (ADR 0246); the same path is the fast one for the main session's own checks.
- **Where Jev adds something real:** asking a question about a screen in plain words, without writing a locator first, and getting an answer in about 0.4 s with no picture in the session's context. That is `pnpm run studio:jev-screen`. It suits "is the window open, does the list hold this row, is this the Arabic word" on a screen the session has not written a check for yet.
- **Where it adds nothing:** anything a unit must prove (those are assertions in the unit's spec, exact and repeatable, where Jev is neither), and anything about how the screen looks, which stays with the saved picture read once and the owner's own look.
- **Not built:** a Jev-driven browser agent in the manner of `jev-ultrafast`. It would act faster than the Browser pane does, but a walk that proves a unit is a script, and a script needs no decisions made for it.

## 7. Things seen on the way that are not this work's to fix

- The desk Library's empty line reads "No projects yet — make your first one above.", with the long dash the signs file names. The phone's reads "No projects yet."
- Preferences, General, under "Your pace" shows a writer four long paragraphs with study citations, two long dashes and "(ADR 0004)".

## Sources

- Tandem, the owner's project, read on disk: `tandem/jev.py`, `config/jev.yaml`, `docs/jev.md`, `scripts/jev_bench.py`.
- TypeSafe: `typesafe.ai`; `docs.typesafe.ai/llms.txt`, `/introduction/quickstart`, `/introduction/coding-agents`, `/concepts/system-one`, `/api`, `/models`, `/agent-skill`, `/model-jaggedness/jev-1.13`.
- Made with Jev: `madewithjev.com`, `/page/2`, `/jev-use-cases`, `/jev-images`, `/jev-limitations`, `/jev-with/claude-code`, `/jev-agentic-harness`, `/jev-as-a-judge`, `/jev-compaction`, `/categories/agents-and-browsers`, `/categories/coding-and-review`, `/free-tools/ai-writing-checker`, `/builds/jev-ultrafast`, `/builds/jev-e2e`, `/builds/typesafe-computer-use`, `/builds/the-jev-enator`, `/builds/canny`.
- One web search, "TypeSafe Jev model API systemone docs", for the addresses above.
- Not opened: the other 22 pages of Made with Jev's list, its 19 other category pages, any build's own repository, TypeSafe's console and its blog.
