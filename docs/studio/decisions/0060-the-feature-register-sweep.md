# 0060 — The Feature Register sweep

**Status:** Accepted (2026-08-21, the owner-adopted end-to-end sequence — the Feature
Register sweep that opens the sequence, carried forward in `roadmap.md`). Records the
sweep and the owner's retire decisions; moves **34** `FR-U###` rows to `cut/out-of-scope`
and updates the mechanical guard in the same commit. Companion decision brief:
[`reference/feature-sweep-decisions-2026-08-21.md`](../reference/feature-sweep-decisions-2026-08-21.md).

**Relates to:** ADR 0018 (the Feature Register and its anti-drift guard — this ADR is the
first to record a `cut/out-of-scope` batch) · ADR 0004 (no fake scores — the reason most
of the cut rows have no honest version) · ADR 0001 / ADR 0009 (Katib Studio is the writing
tool; the Deewan show/analytics product is a separate later thing — the reason the Group 2
rows are cut) · ADR 0003 (non-modal, one continuous page — the reason the Darkroom-layers
"mode" is cut) · ADR 0053 (captions per language; the transcript is cut — the code removal
that made `FR-U267`'s "shipped" stale) · ADR 0038 and ADR 0031 (live transclusion refused
outright — the standing refusal `FR-U094`'s cut makes official) · ADR 0024 (Packaging
refused the title-vs-script "match" check — `FR-U142`) · ADR 0008 (nothing leaves the plan
by omission — a row leaves only by a decision written down, which is what this ADR is).

## Context

The [Feature Register](../FEATURE-REGISTER.md) holds 100 recovered-capability rows, each
with a disposition (`shipped` / `sequenced` / `candidate` / `owner-decision` /
`cut/out-of-scope`). It answered "is this built, and if not, is it planned or waiting on a
decision?" It did **not** answer a different question the owner wanted asked: **is this row
needed to take one YouTube video from idea to Hand off at all?** Many rows are real ideas
that no video needs; several are things the studio has already refused by name; a large
block needs AI, which the Charter puts far later and the owner has now put out of scope
outright.

The owner asked for a sweep: check that every row still matches the code, sort all 100 into
**needed / later / retire**, and act on the retire pile — with the AI decision already made
(out of scope) and the non-AI calls laid out one by one in the decision brief.

## What the sweep found

**Ten helpers read all 100 rows against the actual code. 99 of 100 claims matched.** The
register was accurate: a row that says "shipped, bounded to X" was shipped and bounded to
X; a row that says "candidate" had no code. The single mismatch was **`FR-U267`, the
as-recorded transcript** — its row still said `shipped`, but ADR 0053 removed the whole
transcript object (the record, its view, its `.ktb` persistence and its `05-transcripts/`
packet folder) when captions moved to per-language translation, because the studio ends at
Hand off, before the shoot. Nothing built was mis-described; one row had simply gone stale
against a later cut. That is a correction, not a decision.

**The needed / later / retire map** (recorded as prose in the register, because the six
column table and its dispositions are guarded and the needed/later axis is a second, softer
axis that does not belong in that table):

- **Needed to finish one video (~16 rows)** — all already `shipped`. Comments, Find/
  concordance, version comparison, import, the Brief and runtime target, used-vs-unused
  research, the deliverables, Preferences, Help, delivery marks, the preflight report,
  the split-read pane, retained direct quotation and recorded rights.
- **Later (~65 rows)** — real ideas that no single video needs to reach Hand off. "Later"
  is not "bad": the owner's own bottom-panel shortlist of plain deterministic checks lives
  here. These rows are untouched (`candidate` / `owner-decision`), and the honest smaller
  versions the brief identified are named in the register prose so they are not lost.
- **Retire** — the rows this ADR cuts, below.

## Decision

Thirty-four rows move to `cut/out-of-scope`, each citing this ADR. The owner made every
cut; nothing was cut beyond the set the owner named.

### 1. Everything that needs AI is out of scope — archived (19 rows)

The owner's standing decision: AI is out of scope for this studio, so every recovered
capability that structurally needs a model is retired. Seventeen are unambiguously AI;
two the brief flagged as borderline (a possible non-AI future), and on 2026-08-21 the owner
chose to archive both with the rest.

- Clearly AI (17): `FR-U068` grounded AI questions · `FR-U070` semantic / idea-level echo
  detection · `FR-U122` Smart Select by description · `FR-U235` AI-introduced-fact gate ·
  `FR-U239` coach with AI-contribution count · `FR-U241` AI-use disclosure statement ·
  `FR-U275` assistance-mode ladder · `FR-U079` token-surprisal reading proxy · `FR-U086`
  effect-to-prose Blueprint Mirror · `FR-U098` structure-matched analogies · `FR-U120`
  clause repair in your voice · `FR-U134` structural treatments (AI drafting) · `FR-U138`
  owner-editable AI prompt registry · `FR-U174` find a passage with completely different
  words · `FR-U236` AI tracked-change diffs · `FR-U244` local/offline open-weight model
  path · `FR-U273` craft advice with a source citation (AI research lanes).
- Borderline, archived by the owner (2): `FR-U176` deterministic corpus Q&A with citations
  (question-answering usually needs AI; a plain keyword version could be re-proposed later)
  · `FR-U245` prompt-injection defense for imported research (nothing to defend until AI
  reads the research).

### 2. The non-AI Deewan-leaning set is cut (12 rows — the brief's Groups 1–5)

- **Group 1, "the studio grades your writing" (7)** — each breaks ADR 0004 at its core
  (a fake score or verdict with no honest half): `FR-U142` title-vs-script "match" check
  (Packaging already refused it) · `FR-U073` divergent-reader "ambiguity map" (invents
  imaginary viewers) · `FR-U077` on-the-nose / subtext meter (an opinion as a score) ·
  `FR-U078` recast test with voice archetypes (a performance verdict, and screenwriting,
  which is out of scope) · `FR-U102` attention / "flinch" / deletion maps (reads a state of
  mind from keystrokes; the deletion half already ships as the Cuts tray) · `FR-U158`
  compare two whole scripts for "which is better" (a combined score; the honest version —
  comparing two saved drafts of the SAME script — already ships as `FR-U177`) · `FR-U082`
  character + audience "knowledge matrix" (the audience half is unverifiable; the honest
  setup-payoff half already ships as the Promise tracker).
- **Group 2, "belongs to Deewan, not the writing studio" (2)** — `FR-U032` continuity sweep
  against a fact "canon" (needs the show product's fact-base) · `FR-U205` user-visible
  activity feed (a team/governance surface from the show backend; a single-writer local tool
  has version history). Both live in the separate Deewan product (ADR 0001 / ADR 0009).
- **Group 3, "a mode you switch into" (1)** — `FR-U095` Darkroom draft "layers" (a mode,
  against the non-modal studio, ADR 0003; Takes and history already give safe drafts).
- **Group 4, "not actually a feature" (1)** — `FR-U156` the full "pass catalogue" (a
  container listing other checks, not a capability; the useful checks have their own rows).
- **Group 5, "the studio already said no to this once" (1)** — `FR-U094` live transcluded
  snippets (the studio uses copies, not live links, and refused this in ADR 0031 and ADR
  0038; cutting the row makes the standing refusal official).

### 3. Two Group-6 rows the owner cut (2)

Group 6 in the brief is "there's an honest smaller version worth keeping." The owner kept
four as `later` (see §4) and cut the two with no clean honest half:

- `FR-U033` screenplay "unfilmable line" / weak-action-verb checks — the studio has no
  screenplay format and keeps screenwriting out of scope, so these only make sense if that
  ever changes.
- `FR-U258` "too similar to a source / already-published" note — an originality / similarity
  verdict, the kind of score the studio refuses (ADR 0004), with no clean honest half.

### 4. The stale row is retired (1)

- `FR-U267` as-recorded text object — moved to `cut/out-of-scope` citing ADR 0053 (which
  removed the code) and this ADR (which records the retirement). This is the 99/100
  correction, not a new judgement.

### 5. Kept as "later" on purpose — the honest halves (not moved)

The brief's four Group-6 honest halves stay exactly where they are (`candidate` /
`owner-decision`), aimed at the plain version, and are named in the register prose so the
honest reading is not lost:

- `FR-U253` research / source flags → keep, honest version only: plain factual flags ("you
  linked this source but never quoted it," "this source's link is empty"), never a
  reliability verdict. On the owner's bottom-panel shortlist.
- `FR-U161` deterministic extraction of dates, numbers and quotes → keep, as a neutral
  utility that just LISTS them so the writer can eyeball them; fact-checking stays in Deewan.
- `FR-U262` deadline helper → keep, as a plain omissions list ("things you skipped / still
  to finish") the writer can safely come back to — not a "deadline mode."
- `FR-U035` texture statistics → keep, as plain labeled counts (concrete vs. abstract), never
  a "texture score."

### 6. Not decided here

- `FR-U166` Direct quotation and `FR-U250` Rights on a Material are a separate owner decision
  tracked in OPEN-QUESTIONS §A4; the sweep does not touch them (both stay `shipped`).
- `FR-U184` / `FR-U185` names-and-terms stay `sequenced` — they are a needed-if-capacity
  item, not a retire candidate.
- The ~65 `later` rows keep their dispositions. Being "later" schedules nothing and is not a
  step toward being built; a row is only built when the owner adopts it and it ships (ADR
  0006).

### 7. The guard moves with the rows, in the same commit

`tools/check-studio-feature-register.mjs` is updated so the sweep passes honestly rather
than by loosening the guard:

- `FR-U267` is removed from the accepted `shipped` set.
- A `cut` set of the 34 ids is declared and checked exactly, the same way `shipped`,
  `next` and `sequenced` are — so the cut is not a hole in the guard but a pinned fact.
- The "Bucket D must remain `owner-decision`" invariant and the "every non-shipped Bucket B
  row must be `candidate`" invariant are relaxed **only for the cut ids** and nothing else.
- The **reviewed identity digest is unchanged**: this sweep changes only `disposition`,
  `phase` and `evidence` — never a row's `id`, `bucket` or `capability`, and never the row
  order — so `id|bucket|capability` and its digest are byte-identical.

## Consequences

- The register now records what a video actually needs, separately from what is built or
  planned, without a fake score anywhere and without deleting a single row (ADR 0018's rule:
  a row is never deleted, its disposition changes).
- The AI question is closed on the record: 19 rows carry `cut/out-of-scope`, so no later
  session can pick one up "by assumption." The two borderline rows note their possible
  non-AI future in the register prose, so the idea is retired without being erased.
- The studio's own standing refusals — no fake grade (ADR 0004), no live transclusion (ADR
  0031 / ADR 0038), no separate mode (ADR 0003), the Deewan split (ADR 0001) — now each have
  a cut row pointing at them, instead of a `candidate` that reads like unfinished work.
- The `FR-U267` row stops claiming a shipped object the code does not contain.
- The guard verifies the exact 34-row cut set and the unchanged identity digest, so the next
  change to the register is measured against this state.
- **No needed-or-later row moved, and no honest smaller version was lost:** the four Group-6
  honest halves stay `later`, and the register prose names the honest reading of each so a
  future session builds the plain version, not the barred one.
- Guarded by `pnpm run studio:feature-register`; the classification prose and the honest-half
  readings live in [`FEATURE-REGISTER.md`](../FEATURE-REGISTER.md)'s "Recorded 2026-08-21
  (ADR 0060)" section.
