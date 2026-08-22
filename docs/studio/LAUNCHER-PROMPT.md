# Launcher prompt — current Studio cold start

First, read the records, in order: CLAUDE.md → docs/studio/HANDOFF.md (its **SESSION
HANDOFF block at the top** first) → docs/studio/NOW.md (the top pointer) →
docs/studio/OPEN-QUESTIONS.md (**§A7 and §A8 first**) → docs/studio/FEATURE-REGISTER.md,
then docs/studio/reference/efficient-build-mode-2026-08-21.md (the operating model).
Verify HEAD and a clean tree yourself before trusting this prompt — current files and
Git truth outrank anything written here.

## The operating model (read the efficient-build doc first)

This is **efficient build mode**: a lean orchestrator delegates each feature's full cycle
(implement + gate + records + ADR + commit) to subagents — default Sonnet, Opus for
architecture / anchored-record / reshape work — and does NOT read every file. The gate + the
four guard tables are the correctness proof; **the owner's look-pass is the visual one, and
the owner has made clear it is NOT optional — put your OWN eyes (browser) on any owner-facing
surface before landing.** **Ground each phase in ONE batched pass** (a committed
`reference/<phase>-grounding-<date>.md` spec) BEFORE building, then build to the spec with no
re-research. **Parallelize where files are DISJOINT** — read-only audits and grounding passes
always parallelize; builds only where their file footprints don't overlap; when two parallel
builds share a file, each STOPS before the common file and the orchestrator wires it once.
Build agents work in their own worktrees so the owner's dev server (port 5175, main tree)
stays stable.

## Where the last session ended (2026-08-22)

Tree clean, all on `main`; read the exact HEAD from `git log`, never a pinned hash here.
**The Preview lens was the focus** — verify against `git log`, never this list alone.

- **The Preview PLAYER was REBUILT after the owner rejected the first cut on sight**
  (ADR 0074 addendum, `reference/preview-lens-regrounding-2026-08-22.md`): real ICON controls
  (no text buttons — five glyphs added to `shared/icons.tsx`), **per-cue caption timing WITHIN
  the section** (the root of the "stuck overlays": `activeCaptionCues` used to hand back a
  whole section's cues at once — the fix reuses `runtimeMinutesForText`/`frontTimes`/
  `isActiveAt`, no new primitive), and SMPTE title-safe containment (content-only overlay
  siblings). Browser-verified live (icon bar + caption timing; containment by code + tests).
- **THEN the owner reviewed the rebuilt player and asked for a coherent UX v2** — now fully
  GROUNDED in `reference/preview-lens-ux-v2-grounding-2026-08-22.md` and **AWAITING OWNER
  APPROVAL, NOT built.** This is the live thread (see below).
- Also shipped: the **translations reshape** (ADR 0075 — a language LIST + a duplicate guard)
  and its **grid-layout fix** (ADR 0075 addendum, after the owner caught a stacked-flex
  regression: *"why isn't it a grid"*); **two owner-directed removals** (ADR 0064 addendum —
  the LANG-009 untranslated-sections readout UI cut, core kept; and the long untimed-draft
  paragraph off the Hand off page).
- **P4–P11 remain GROUNDED, none built** (`reference/p{4..11}-grounding-2026-08-22.md`). Prior:
  Phase 3 wave-1 complete (ADR 0064–0072); pronunciation reshaping (ADR 0073).
- All worktrees pruned; main clean. If `git worktree list` shows one, it is stale — inspect
  before removing.

## The next work, in order

1. **THE LIVE THREAD — Preview lens UX v2 (OPEN-QUESTIONS §A7).** GROUNDED, awaiting owner
   approval — **do NOT build until the owner approves three calls:** the **default frame** (a
   static **Talking-head** template slot, recommended — reuses `footage.talking-head` pack
   vocab + `.dl-frame__slot`), the **size set** (the owner wants YouTube-style named modes
   **Small / Medium / Full-screen-preview-only** — confirm 3 steps vs + Theater), and whether
   **Captions** stays on the bar (recommended, YouTube's own split) or moves into the gear.
   **Clear-to-build with NO decision** once the shape is approved: remove the "Open in the
   script" bar button → make `.pv-cue` clickable (`tp-cue-open` precedent); the script text
   becomes a gear toggle **OFF by default**; consolidate the scattered toggles into a FLAT
   settings gear; a subtitle-**LANGUAGE** picker (reuse the Captions `<select>` + translations);
   add a `Format.aspectRatio` field so a 9:16 Short stops previewing in a 16:9 box. Build in a
   worktree, then **browser-verify yourself before landing** (the owner insists — a green gate
   does NOT prove the surface is right).
2. **OWED — the teleprompter options (OPEN-QUESTIONS §A8).** The owner discussed teleprompter
   options a prior session; they are in NO record (dropped). ASK the owner to restate them and
   LOG them into OPEN-QUESTIONS/roadmap at once.
3. **A4 — cut the two Materials fields** (Direct quotation + Rights). DECIDED (CUT BOTH), not
   built, pullable on the owner's go. P5's grounding confirmed cutting `quotation` need NOT
   break ADR 0052's quote-card pull (re-point at `MaterialPassageLink.material.quote`).
4. **Then P4 → P11, all grounded.** Build largely SEQUENTIALLY — they share the deliverables /
   export / packaging core: P4 → P5 → P6 → P7 → P8 → P9; then P10, P11 (**P11 truly last** —
   ~23 head comments). Carry these grounding findings: **P8** — all five Formats share one
   deliverable set, so text documents wrongly get teleprompter scripts and shot lists (the
   biggest real defect; fix is pack-data on `Format.editorSurface`); **P9** — "Chapter" is an
   unguarded word collision and the highlight palette spans SIX files; **P10** — the
   bidi-isolation seam is plain-text/CSV output (no DOM) needing a core isolate helper promoted
   from `StudioProvider.isolateNoticeText`; **P11** — `RhythmTab` is the one genuinely INVENTED
   surface (needs a reshape); **P7** — delivery/breath/emphasis marks are a TextMark-shape typed
   span, not a heavy anchored record.

## After the YouTube type: the copywriter project type(s) — DISCUSS FIRST, and REFRAMED

The owner REFRAMED this (2026-08-22): **do NOT model a "copywriter" project bucket — model
coherent OUTPUT units, each a self-contained job like the "YouTube video" type (*"a coherent
unit of related things"*); understand intent, not literal words.** The archived **2026-08-12**
copywriting research (`docs/_archive/2026-08-12/studio-vision/market-research/`) was READ:
deliverables decompose by **length unit** into ~8 "packs" (Naming/Tagline · Fragment Bench ·
Ad-Variant Matrix · Microcopy Grid · Design-Copy Canvas · Web Section-Stack · Sales-Page ·
Email-Sequence); a Client/Brand object; a "new client from zero" journey; a phased build = ONE
atomic pack first, then the family, then the coherence-graph moat LAST. Honest tension the
owner should weigh: the positioning research NEVER validated copywriting as a wedge (only a
taxonomy family), and the studio's lesson is build-one-deep. This research is **ORPHANED from
the corpus** (`research/INDEX.md` has zero copywriting entries) and is **owed to it** — fold it
in (faithful extractions were in a prior session's scratchpad, ephemeral). Still discuss-first:
pick a first coherent unit WITH the owner → ground → build. Do NOT start building it.

## Standing decisions and analysis (do not start unbidden)

- Owner-pending rows live in OPEN-QUESTIONS §A — **§A7 (Preview v2 shape) and §A8 (teleprompter
  options) are the newest and must be raised first**; A4 (cut the two Material fields) is above.
- The owner's own planning docs and the Idea Atlas remain ANALYSIS — planning only, not standing implementation authorization — until the owner names them.

## The method for any owner finding (unchanged, every time)

1. REPRODUCE it in the running app first. 2. CORPUS FIRST (`research/INDEX.md` — web only for
what it lacks, findings written back as they land). 3. Fix the ROOT, not the instance — and
**don't invent UI OR LOGIC; go copy how real products actually implement it, for both.** 4. Be
CONSISTENT with the studio's four guard tables. 5. Never PERSONALIZE — the owner's suggestions
are inputs against the standard; but a decision the owner makes WITH the evidence in hand is an
owner decision: record it and follow it, never revert it. 6. One self-contained change = one
gate-green commit, code + records together. 7. **Don't DROP things** — track every discussed
item in the records (the teleprompter-options drop is the cautionary tale, §A8).

## Process rules

- **Ground before you build; transcribe, never compose.** A new surface's FORM comes from a
  named, LOOKED-AT precedent (open the real product or its screenshots first). If a string or
  control is not already shipped in the studio or transcribed from a checked precedent, it does
  not ship. The four tables enforce the claim's existence; only a look proves it true.
- **Abstract a layout to its structure before judging it** — "forget the content, they're just
  labels and buttons; do designers/frontend actually lay them out this way?" A list of items is
  an aligned grid/row, NEVER each label stacked over its own button (the translations
  stacked-flex regression is the cautionary tale).
- **Build agents work in isolated worktrees**, never on the shared tree. When two builds share a
  file, each stops before it and the orchestrator does the shared wiring in one step, gates it
  green, then fast-forwards main. Landing flow: build + full gate in the worktree → cherry-pick /
  ff-merge to main → **own browser verification** → remove the worktree.
- **Briefs pin the FORM, not just data rules** — form left to taste is how inventing happens. Put
  the owner-decisions rule, the corpus rule and the no-new-strings bar in every brief. Mine agent
  reports (and their thinking) honestly; a refused wrong instruction is a feature, not a fault.
  **A green gate from a build agent is not proof the surface is right — verify it yourself.**
- Research / grounding agents may run beside builds but write ONLY under `docs/studio/` — their
  specs and corpus commit as docs.

## Verify, don't guess

Read HANDOFF.md working constraint 7 IN FULL before trusting any browser check (~22 measured
blindnesses). Reload the tab after landing to pick up new code; drive controlled inputs by
setting `.value` + dispatching a real `input`/`change` event; read state in a SEPARATE call from
the one that changed it. Evidence that survives is a state check with a positive control beside
it, never "it took too long" or "nothing happened yet".

## Working rules

- One self-contained change in the tree at a time; commit when the gate is green — unasked. The
  Stop hook flags a dirty tree; a dirty tree belonging to a RUNNING agent is not yours to commit
  — say so and hold. Never `git add -A` while an agent's WIP is in the tree.
- Gate, in order: `pnpm -r typecheck` · `pnpm --filter @katib/core test` ·
  `pnpm --filter @katib/studio test -- --maxWorkers=3` (flakes at full parallelism) ·
  `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` ·
  `node tools/check-studio-feature-register.mjs` · `pnpm run studio:a11y` · `git diff --check`.
  Code and records in the SAME commit. A PostToolUse hook runs a11y per write — mid-edit failures
  are normal, end-state failures are yours.
- The owner commits their own docs in parallel sessions — expect interleaved history; never touch
  or reinterpret their commits.
- Write in plain, simple English — to the owner and in the records.
- Rewrite this launcher when work ships; reconcile HANDOFF, NOW and the roadmap with reality.
