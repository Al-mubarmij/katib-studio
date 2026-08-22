# Launcher prompt — current Studio cold start

First, read the records, in order: CLAUDE.md → docs/studio/HANDOFF.md →
docs/studio/NOW.md → docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md,
then docs/studio/reference/efficient-build-mode-2026-08-21.md (the operating model).
Verify HEAD and a clean tree yourself before trusting this prompt — current files and
Git truth outrank anything written here.

## The operating model (read the efficient-build doc first)

This is **efficient build mode**: a lean orchestrator delegates each feature's full cycle
(implement + gate + records + ADR + commit) to subagents — default Sonnet, Opus for
architecture / anchored-record / reshape work — and does NOT read every file or
browser-verify every feature. The gate + the four guard tables are the correctness proof;
the owner's look-pass is the visual one. **Ground each phase in ONE batched pass** (a
committed `reference/<phase>-grounding-<date>.md` spec) BEFORE building, then build to the
spec with no re-research. **Parallelize where files are DISJOINT** — read-only audits and
grounding passes always parallelize; builds only where their file footprints don't
overlap; when two parallel builds share a file, each STOPS before the common file and the
orchestrator wires it once. Build agents work in their own worktrees so the owner's dev
server (port 5175, main tree) stays stable.

## Where the last session ended (2026-08-22)

Phase 3 — Arabic & translation wave 1 is COMPLETE (six features, one gate-green commit
each — verify against `git log`, never this list alone): COMIC-010 bidi hygiene
(ADR 0066); LANG-011 language picker + register + LEX-015 numerals, Arabic-gated
(ADR 0067/0068); LEX-035 staleness (0069); LEX-038 marks survive translation (0070);
LEX-036 translator's note (0071); LEX-037 do-not-translate (0072).

Two owner-adopted features were then built, integrated, and are LIVE (browser-verified
EN + AR before landing):

- **Script-timed Preview lens (ADR 0074)** — a fifth read-lens that plays the script as a
  video mockup: a universal player bar (play/pause · seek · `~`-labelled time · captions ·
  Layers · full-screen) over a 16:9 frame, with four data-gated overlays (captions,
  on-screen text, quote cards, camera angle) timed to the script's front-times. Play is an
  injectable clock driver (default rAF-delta, the same mechanism as the teleprompter — the
  engine is NOT extracted). Timing is section-granular; Voice Sync deferred.
- **Pronunciation reshaping (ADR 0073)** — the guide anchors INLINE to the word (a
  `Decoration.widget`, the delivery-marker precedent — the marks ladder is FULL, so no new
  underline) AND shows in the teleprompter; LEX-027 folded in (CAPS-for-stress hint = UI
  copy only, never parsed; a free-text Variant field). Both the detached list and the
  inline guide are kept; availability gated on a Script existing, NOT the translations node.

The whole remaining pipeline — **P4 through P11 — is GROUNDED** (specs at
`reference/p{4..11}-grounding-2026-08-22.md`, consolidated onto main in one docs commit),
**none built**.
All session worktrees were pruned; main should be clean. If `git worktree list` shows one,
it is stale — inspect before removing.

## The next work: the translation reshape FIRST, then P4 → P11

1. **The open thread — the translations "manage languages" surface** (the owner's live
   priority). The owner reported **"can only add one language"** and **"weirdest UX"** via a
   screen recording (`rec.mov`). The sandbox is confined to the project dir, so the owner
   must copy the recording INTO the project folder to share it. Code diagnosis already
   done: the pack ships **26** languages (`deliverableSpecs.ts:382`) so the picker does not
   run out, and no hard one-language cap exists in code; the real problem is a
   **one-language-at-a-time SWITCHER** crammed into one row (`DeliverablesView.tsx`
   Translations, ~903-1004) where every real subtitle tool (YouTube Studio, Amara, Crowdin)
   shows a **LIST of languages**. A read-only audit confirmed add → remove → re-add → re-add
   is **SAFE** (a new id each add, a full delete on remove, nothing resurrects;
   `translatorNotes` is document-level), but found two latent **duplicate footguns**: core
   `addTranslation`/`translationsOf` dedupe by id, never by language code (so a hand-edited
   `.ktb` or a future import/merge could create two indistinguishable "Arabic" rows), and a
   legacy pre-picker free-text name that doesn't match a pack label can slip a duplicate
   through. **Plan:** get the recording, confirm whether there is ALSO a real
   add-second-language bug, GROUND the list-of-languages reshape against the real subtitle
   tools first, then build it + fold in the core dedupe hardening (the owner decides
   duplicate handling — recommend merge-on-load).
2. **Then P4 → P11, all grounded.** Build largely SEQUENTIALLY — they share the
   deliverables / export / packaging core: P4 → P5 → P6 → P7 → P8 → P9; then P10 (chrome
   debt) and P11 (de-personalization). **P11 is truly last** — it re-touches ~23 surface
   files' head comments. A few independent sub-items (P5 sponsor disclosure, P9 seed
   structure, P4 structural search) can worktree-parallelize. Carry these grounding
   findings: **P8** — all five Formats share one deliverable set, so text documents wrongly
   get teleprompter scripts and shot lists (the biggest real defect; fix is pack-data keyed
   on `Format.editorSurface`); **P9** — "Chapter" is an unguarded word collision and the
   highlight palette spans SIX files; **P10** — the bidi-isolation seam is plain-text/CSV
   output (no DOM) needing a core isolate helper promoted from
   `StudioProvider.isolateNoticeText`; **P11** — `RhythmTab` is the one genuinely INVENTED
   surface (needs a reshape); **P7** — delivery/breath/emphasis marks are a TextMark-shape
   typed span, not a heavy anchored record.

## After the YouTube type: the copywriter project type — DISCUSS FIRST

A NEW project type with its own deliverables profile / formats / packs — the real test of
"feature availability is DATA per project type." The plumbing is data-driven but only the
YouTube profile is populated. Do NOT start building it; discuss scope with the owner first.

## Standing decisions and analysis (do not start unbidden)

- **A4** (cut the two Material fields) is Phase 5's first step. P5's grounding found that
  cutting `quotation` need NOT break ADR 0052's quote-card pull (re-point it at
  `MaterialPassageLink.material.quote`). Other owner-pending rows live in OPEN-QUESTIONS §A.
- The owner's own planning docs and the Idea Atlas remain ANALYSIS —
  planning only, not standing implementation authorization — until the owner names them.

## The method for any owner finding (unchanged, every time)

1. REPRODUCE it in the running app first. 2. CORPUS FIRST (`research/INDEX.md` — ~40
entries now; web only for what it lacks, findings written back as they land). 3. Fix the
ROOT, not the instance. 4. Be CONSISTENT with the studio's four guard tables. 5. Never
PERSONALIZE — the owner's suggestions are inputs against the standard, and they have said
so themselves; but a decision the owner makes WITH the evidence in hand is an owner
decision: record it and follow it, never revert it. 6. One self-contained change = one
gate-green commit, code + records together.

## Process rules

- **Ground before you build; transcribe, never compose.** A new surface's FORM comes from a
  named, LOOKED-AT precedent (open the real product or its screenshots first). If a string
  or control is not already shipped in the studio or transcribed from a checked precedent,
  it does not ship. The four tables enforce the claim's existence; only a look proves it
  true.
- **Build agents work in isolated worktrees**, never on the shared tree — the owner's live
  dev server (port 5175, main checkout) must not show half-built work. When two builds share
  a file, each stops before it and the orchestrator does the shared wiring in one step, gates
  it green, then fast-forwards main. Landing flow: build + full gate in the worktree →
  cherry-pick / ff-merge to main → own verification → remove the worktree.
- **Briefs pin the FORM, not just data rules** — form left to taste is how inventing
  happens. Put the owner-decisions rule, the corpus rule and the no-new-strings bar in every
  brief. Mine agent reports (and their thinking) honestly — they flag real things; a refused
  wrong instruction is a feature, not a fault.
- Research / grounding agents may run beside builds but write ONLY under `docs/studio/` —
  their specs and corpus commit as docs.

## Verify, don't guess

Read HANDOFF.md working constraint 7 IN FULL before trusting any browser check (~22 measured
blindnesses). The `studio-verify` preview (port 5176) serves the MAIN tree — a worktree
needs its own vite on a free port. Evidence that survives is a state check with a positive
control beside it, never "it took too long" or "nothing happened yet".

## Working rules

- One self-contained change in the tree at a time; commit when the gate is green — unasked.
  The Stop hook flags a dirty tree; a dirty tree belonging to a RUNNING agent is not yours
  to commit — say so and hold.
- Gate, in order: `pnpm -r typecheck` · `pnpm --filter @katib/core test` ·
  `pnpm --filter @katib/studio test -- --maxWorkers=3` (flakes at full parallelism) ·
  `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` ·
  `node tools/check-studio-feature-register.mjs` · `pnpm run studio:a11y` ·
  `git diff --check`. Code and records in the SAME commit. A PostToolUse hook runs a11y per
  write — mid-edit failures are normal, end-state failures are yours.
- The owner commits their own docs in parallel sessions — expect interleaved history; never
  touch or reinterpret their commits.
- Write in plain, simple English — to the owner and in the records.
- Rewrite this launcher when work ships; reconcile HANDOFF, NOW and the roadmap with reality.
