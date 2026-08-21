# Feature sweep — the calls waiting on you (2026-08-21)

_Plain-English decision brief. This file **decides nothing on its own** — it lays out each
feature from the writer's side so you can choose. Your choices become small follow-up ADRs;
each `FR-U###` row moves only when you say so. Companion to the sweep record (ADR 0060) and
its evidence in [`FEATURE-REGISTER.md`](../FEATURE-REGISTER.md)._

> **DECIDED 2026-08-21 — recorded in [ADR 0060](../decisions/0060-the-feature-register-sweep.md); this brief is now provenance, nothing here is still waiting.** The owner's calls, row by row:
> **all AI rows archived** (including the two borderline — corpus Q&A `FR-U176` and prompt-injection `FR-U245`); **Groups 1–5 cut**; the four Group-6 honest halves (research flags `FR-U253`, date/number extractor `FR-U161`, deadline list `FR-U262`, texture counts `FR-U035`) **kept as "later"**; the two remaining Group-6 rows (screenplay checks `FR-U033`, too-similar-to-a-source `FR-U258`) **cut**; and `FR-U267` corrected (stale). **34 rows moved to `cut/out-of-scope`.** `FR-U166`/`FR-U250` stay their own OPEN-QUESTIONS A4 decision, untouched here.

## What the sweep did

Ten helpers read all 100 recovered-feature rows against the actual code. **99 of 100
claims matched the code.** The one that didn't: the "as-recorded transcript" — its row
still says "shipped," but the transcript was cut weeks ago (the studio ends before the
shoot), so that row is just out of date. I'll correct it — no decision needed from you.

Then every row got sorted into three piles:

- **Needed to take one YouTube video from idea to hand-off** (~16 rows) — all already built.
- **Later** (~65 rows) — real ideas, just not required to finish a video. Many are cheap and
  good (your bottom-panel deterministic checks live here). "Later" ≠ "bad."
- **Should probably be dropped** — the rows below.

**You already decided the biggest pile:** anything that needs AI is out of scope and gets
archived. That's done separately (listed at the bottom so you can check I bucketed them
right). **This brief is only the rows that are NOT about AI and still need your call.**

## How to read this

Each row is: **what it would do for you** · **the catch** · **my recommendation**. Just tell
me, per row (or per group): **cut** (archive it), **keep as "later"** (a real idea for
someday), or **build the honest version** where I've noted one exists. Skim the group headers
— several whole groups you can decide in one word.

---

## Group 1 — "The studio grades your writing for you"

The studio has one firm rule: it never gives your writing a fake score or verdict (no
"7/10", no "your title doesn't match", no "a reader would be confused here"). It shows you
plain facts and lets you judge. Every row here breaks that rule at its core, so there's no
honest version to keep.

- **Title-vs-script "match" check.** *Would:* tell you whether your title delivers on what
  the script actually says. *Catch:* there's no real way to measure "does the title match" —
  it's a made-up grade, and Packaging already refused to build it. *Rec: **cut**.*
- **Divergent-reader "ambiguity map".** *Would:* show where different kinds of viewers might
  get confused or read a line differently. *Catch:* it invents imaginary viewers and reports
  their reactions as if they were real. *Rec: **cut**.*
- **On-the-nose / subtext meter.** *Would:* flag lines that are "too on-the-nose" versus
  ones with subtext. *Catch:* "too on-the-nose" is an opinion with no objective measure — a
  score in disguise. *Rec: **cut**.*
- **Recast test with voice "archetypes".** *Would:* imagine your lines performed by different
  voice types to see if they still land. *Catch:* it judges which performer "makes a line
  work" — a performance verdict with no ground truth (and it leans toward screenwriting,
  which the studio doesn't do). *Rec: **cut**.*
- **Attention / "flinch" / deletion maps.** *Would:* draw a heat-map of where you hesitated,
  deleted, or "flinched" while writing, guessed from your typing. *Catch:* it reads your
  state of mind from keystrokes — invented. (The deletion part you already have as the Cuts
  tray.) *Rec: **cut**.*
- **Compare two whole scripts for "which is better".** *Would:* put two different scripts
  side by side and score which wins. *Catch:* a combined "which is better" score is exactly
  the fake grade the studio refuses. *Note:* the honest version — comparing two **saved
  drafts of the same script** — already ships. *Rec: **cut** (the honest one already exists).*
- **Character + audience "knowledge matrix".** *Would:* a grid tracking what every character
  AND the audience knows at each moment (for dramatic irony). *Catch:* the audience half
  claims to know what a viewer knows — unverifiable; and the honest half (does a setup pay
  off?) already ships as the Promise tracker. Also fiction-craft depth. *Rec: **cut**.*

**One-word decision for the whole group:** cut all seven? (My recommendation.)

---

## Group 2 — "Belongs to the show-analytics product, not the writing studio"

These came from the separate Deewan show/analytics product, which is its own later thing.

- **Continuity sweep against a fact "canon".** *Would:* check your script against a database
  of established facts/characters for continuity slips. *Catch:* it needs a whole fact-base
  behind it — that's the show product's job, not a single-script writing tool. *Rec: **cut**
  (lives in Deewan).*
- **Activity feed / audit log.** *Would:* a running feed of everything that happened. *Catch:*
  it's a team/governance surface from the show backend; a single-writer local tool already has
  version history. *Rec: **cut** (lives in Deewan).*

---

## Group 3 — "A separate mode you switch into"

The studio has no modes — one continuous page, everything always reachable.

- **Darkroom draft "layers".** *Would:* stack your draft in layers (like Photoshop) with
  masks and blend modes. *Catch:* it's a mode you enter to work in — against the studio's
  whole design; Takes and version history already give you safe non-destructive drafts.
  *Rec: **cut**.*

---

## Group 4 — "Not actually a feature"

- **The full "pass catalogue".** *Would:* a master menu listing ~86 possible checks. *Catch:*
  it's a container, not a capability — the individual useful checks already have their own
  rows. *Rec: **cut** (bookkeeping, not a thing to build).*

---

## Group 5 — "The studio already said no to this once"

- **Live pulled-in research snippets.** *Would:* pull a research quote **live** into your
  script so it updates if the source changes. *Catch:* the studio deliberately uses **copies,
  not live links** — a copy can't silently change under you — and it refused this twice
  already (reading research beside the script; making other versions from a script). *Rec:
  **cut** (make the standing refusal official).*

---

## Group 6 — "There's an honest smaller version worth keeping" ← the interesting ones

For these, the flashy version breaks a rule, but a plainer version is genuinely useful. I'd
**keep these as "later," aimed at the honest version** — but you may just want them cut.

- **Research / source flags.** *Barred version:* flags "contradictions" or "drift" between
  sources (a reliability verdict). *Honest version:* plain factual flags — "you linked this
  source but never quoted it," "this source's link is empty." *Rec: **keep as later** (honest
  flags only) — it's on your own bottom-panel shortlist.*
- **Pull out every date / number / quote.** *Barred framing:* "fact-checking / claims" (that's
  the show product). *Honest version:* just **listing** the dates, numbers and quotes in a
  draft so you can eyeball them — a neutral utility, like the digit/date consistency check.
  *Rec: **keep as later** (the plain extractor); leave fact-checking to Deewan.*
- **Deadline helper.** *Barred version:* a "deadline **mode**" you switch into. *Honest
  version:* a plain to-do list of "things you skipped / still to finish" that you can safely
  come back to — no mode. *Rec: **keep as later** (as an omissions list, not a mode) — also on
  your bottom-panel shortlist.*
- **Texture stats.** *Barred version:* a "texture score" (concrete vs. abstract, etc.).
  *Honest version:* the same counts shown as plain labeled numbers, never a grade. *Rec: **keep
  as later** (labeled counts only).*
- **Screenplay "unfilmable line" checks.** *Would:* flag lines that can't be filmed, weak
  action verbs. *Catch:* the studio has no screenplay format and keeps screenwriting out of
  scope — these only make sense if that ever changes. *Rec: **cut for now** (out of scope), or
  keep as later tied to a future screenplay format — your call.*
- **"Too similar to a source / already-published" note.** *Would:* flag writing that's too
  close to a source or to something already published (plagiarism-ish). *Catch:* an
  originality/similarity verdict is the kind of score the studio refuses, and there's no clean
  honest half. *Rec: **cut**.*

---

## Already decided — for your check only (no action needed unless I mis-sorted)

**AI → archived** (your call today). I'm treating these ~19 as "needs AI, out of scope":

- Clearly AI: grounded AI questions, AI-introduced-fact gate, coach with AI-contribution
  count, AI-use disclosure, assistance-mode ladder, Smart Select by description, semantic
  (idea-level) echo detection, effect-to-prose "blueprint mirror", structure-matched
  analogies, clause repair in your voice, structural treatments (AI drafting), AI prompt
  registry, find-a-passage-with-different-words, AI tracked-change diffs, local/offline model
  path, craft advice with citations (AI research lanes), token-surprisal reading proxy.
- **Borderline — tell me if you'd rather keep these as "later" instead of archiving:**
  **corpus Q&A with citations** (question-answering usually needs AI, but a plain keyword
  version wouldn't), and **prompt-injection defense** (only matters once AI reads your
  research — nothing to defend without AI).

**Out of date, not a decision:** the "as-recorded transcript" row — the code was removed when
captions moved to per-language translation. I'll just correct the row.

---

## Not in this brief on purpose

- **Direct quotation** and **Rights** on a source — these are the two you're already deciding
  separately (they're about the quote-card pull and unused rights fields). Still your call,
  tracked in OPEN-QUESTIONS §A4.
- The **~65 "later"** rows and the **~16 "needed/already built"** rows — nothing to decide;
  ask me if you want the full list.
