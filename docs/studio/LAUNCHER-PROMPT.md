# Launcher prompt — current Studio cold start

First, read the records, in order: CLAUDE.md → docs/studio/HANDOFF.md (its **SESSION
HANDOFF block at the top** first) → docs/studio/NOW.md (the top pointer) →
docs/studio/OPEN-QUESTIONS.md (**§A first — the decisions waiting on the owner**) →
docs/studio/FEATURE-REGISTER.md, then docs/studio/reference/efficient-build-mode-2026-08-21.md
(the operating model). Verify HEAD and a clean tree yourself before trusting this prompt —
current files and Git truth outrank anything written here.

## The operating model (read the efficient-build doc first)

This is **efficient build mode**: a lean orchestrator delegates each feature's full cycle
(implement + gate + records + ADR + commit) to subagents — default Sonnet, Opus for
architecture / anchored-record / reshape work — and does NOT read every file. The gate + the
four guard tables are the correctness proof; **the owner's look-pass is the visual one, and
the owner has made clear it is NOT optional — put your OWN eyes (browser) on any owner-facing
surface before landing.** **Ground each phase in ONE batched pass** (a committed
`reference/<phase>-grounding-<date>.md` spec) BEFORE building, then build to the spec with no
re-research. **Discovery research gets an OPEN brief (CLAUDE.md rule, 2026-08-23): give it the
question and the scope, NOT a candidate list of expected findings — a pre-loaded researcher
just echoes your assumptions.** **Parallelize where files are DISJOINT** — read-only audits and
grounding passes always parallelize; builds only where their file footprints don't overlap; when
two parallel builds share a file, each STOPS before the common file and the orchestrator wires it
once. Build agents work in their own worktrees (name them `katib-*`, not `deewan-*`) so the
owner's dev server (port 5175, main tree) stays stable.

## Where the last session ended (2026-08-23)

Tree clean, all on `main`; read the exact HEAD from `git log`, never a pinned hash. **A large
build drive shipped many units this session** — verify against `git log`, never this list alone.
Each ran in its own worktree, gate-green, browser-verified where owner-facing, landed on main,
worktree pruned. The owner also ran a parallel strategic assessment (deployment/cost/potential,
functional value, local-first vs server, the copywriting wedge) committed as docs on main — **do
not touch or reinterpret the owner's commits.**

- **Preview lens UX v2 (ADR 0076)** — configurable Talking-head frame in a flat gear;
  Small/Medium/Theater/Full sizes (Full = real Fullscreen API); Auto frame following the shot
  list; subtitle-language picker; `Format.aspectRatio`.
- **Time-model root fix (ADR 0078)** — the owner's "fix the root, don't patch" directive. An
  OTIO-shaped `TimeSpanSeconds` interval primitive in `runtime.ts`; graphic hold AUTHORED
  (`ScreenNote.holdSeconds?` + pack default, retiring the hardcoded `GRAPHIC_WINDOW_SECONDS`);
  shot coverage DERIVED (`spanWithinSection`/`shotCoverage`); captions get real gaps. **This is
  Phase 7's foundation.** Also fixed a latent `.ktb` quote-card round-trip data-loss bug.
- **A4 / cut two Materials fields (ADR 0077)** — Direct quotation + Rights removed; the quote-card
  pull re-pointed to the linked passage's own quote. (Was P5's first step.)
- **C-082 / format-true deliverable sets (ADR 0081)** — the biggest defect: text documents
  (Newsletter/Thread/Article) no longer get a teleprompter script + shot list. A new
  `isSpokenSurface(format)` predicate reads the existing `Format.editorSurface` (zero new fields).
  (Was P8 item 7, pulled forward.)
- **P4 — honest derivation & one-click inspection (ADR 0079)** — 7 of 8 items (basis cards,
  click-any-object, structural search, marks legend with verified colour dots, CORE-014
  vocabulary). Item 4 "effect labels" DEFERRED — no real precedent found.
- **P5 — sourcing & disclosure (ADR 0080)** — 4 of 5 (Materials Sourcing/Rights facts, sponsor
  disclosure on Packaging). Element 2 "claim+disclosure" DEFERRED — a 7th anchored-record family.
- **P6 — packaging fit (ADR 0082)** — safe-area guide (static dashed frames + a sourcing list,
  never an image; preview labelled "a drawing, never a file"), Arabic rendering check, story-spine
  trace.
- **Teleprompter view options (ADR 0083)** — 12 of 13 reading features on the teleprompter (speed
  multiplier, cue line, focus/dim, countdown, live clocks, keyboard control, auto-hide, mirror,
  line spacing, column width, reading theme, alignment, section jump). Mirror REVERSES ADR 0036
  (owner-decided with the evidence in hand, recorded not reverted). Accessibility font DEFERRED.
- All worktrees pruned; main clean. If `git worktree list` shows one, it is stale — inspect first.

## The next work, in order

The YouTube type is close to feature-complete. Remaining phases are mostly SEQUENTIAL (they share
the deliverables/export/editor core — collision map below). **Re-ground each phase's spec against
CURRENT HEAD before building — the drive above reshaped many surfaces, so the `p{7..11}` grounding
specs' file:lines are likely stale.**

1. **P7 — timeline / rundown / delivery marks.** Its FOUNDATION shipped (ADR 0078: the interval
   primitive, `shotCoverage`, authored graphic hold). Remaining: Feature A (rundown view),
   Feature B (exposure grid — the `shotCoverage` reader already exists), Feature C
   (delivery/breath/emphasis/cue marks as a TextMark-shape span, NOT a heavy anchored record).
   **BLOCKED on OPEN-QUESTIONS §A9** (does a pause/breath mark inject real clock silence, or is it
   display-only?). Touches `TeleprompterLens.tsx`, just reshaped — re-read it.
2. **P8 remainder** (item 7 / C-082 already shipped): readiness checklist, pre-handoff
   confirmation, packet manifest, per-recipient packages (~18 items).
3. **P9** — seed structure (blank/opt-in seeding + a neutral "Chapter"/"Section" role, an
   unguarded `vocabulary.test.ts` collision) + the highlight/text-colour palette (6 files). Its two
   halves are file-disjoint → worktree-parallelize.
4. **P10** — chrome debt & string honesty (Shelf→Panel rename, version labels, search-scope
   wording, the bidi-isolation seam). Re-verify the `ScreenNotesView.tsx` item — ADR 0078 changed
   that file (added the hold input).
5. **P11** — de-personalization finish: empty `precedents.test.ts`'s exceptions list (~22
   mechanical citations + the **`RhythmTab` reshape**, the one genuinely invented surface).
   **Truly last** — it re-touches almost every file.
6. **P13** — end-to-end acceptance (one real EN+AR YouTube project, idea → Hand off, fresh-browser
   verified). Depends on all the above.
- **P12** (DOCX / read-aloud / reclaimed craft) is owner-go per item; no spec yet.

**Collision map — the hot shared files** (sequence builds that touch the same one; parallelize
only disjoint footprints): `document.ts`, `documentDeliverables.ts`, `deliverableExports.ts`,
`PackagingView.tsx`, `PublishView.tsx`, `deliverableSpecs.ts`, `commands.ts`, `InspectorTab.tsx`,
`EditorPage.tsx`, `TeleprompterLens.tsx`, `preview.ts`, and the guard tables. A gate-green
build's records (NOW/HANDOFF/roadmap) reliably conflict at cherry-pick — resolve by keeping BOTH
entries (that is the established resolution this session).

### Tracked deferrals — DO NOT drop (each needs a decision or its own small unit)
- **Teleprompter accessibility font** (OpenDyslexic/Lexend) — deferred; needs a font-vendoring
  pass (`tools/fetch-fonts.sh` needs network + a path fix to `apps/studio/public/fonts`). ADR 0083.
- **Teleprompter gear-menu clip** — minor visual: the settings gear menu clips against the
  navigator at narrow width; a small positioning fix (browser-observed 2026-08-23).
- **P4 item 4 — effect labels** — a per-command "what this changes" label; no precedent found;
  needs an owner decision or a design source. ADR 0079.
- **P5 element 2 — claim + disclosure** — a 7th anchored-record family (like do-not-translate)
  with Fork A (bake a caveat into copied text at derive-time vs. warn-but-don't-carry): an owner
  decision, then its own grounded build. ADR 0080.

### Decisions waiting on the owner (OPEN-QUESTIONS §A — raise early)
- **§A9 — P7 pause/breath timing**: does a pause/breath mark inject real clock silence (like a
  held beat) or stay display-only? Gates P7 Feature C.
- **Teleprompter reading-theme default** = Dark (prompter standard) rather than the app's light
  paper theme — a deliberate visual change (ADR 0083 §12a); confirm.
- The **copywriter type** remains discuss-first (below).

## After the YouTube type: the copywriter project type(s) — DISCUSS FIRST, and REFRAMED

The owner REFRAMED this (2026-08-22): **do NOT model a "copywriter" project bucket — model
coherent OUTPUT units, each a self-contained job like the "YouTube video" type (*"a coherent
unit of related things"*); understand intent, not literal words.** The archived **2026-08-12**
copywriting research (`docs/_archive/2026-08-12/studio-vision/market-research/`) was READ, and a
prior session's copywriter-discovery notes (an ephemeral scratchpad) proposed ~8 output-unit
"packs" (Naming/Tagline · Fragment Bench · Ad-Variant Matrix · Microcopy Grid · Design-Copy Canvas
· Web Section-Stack · Sales-Page · Email-Sequence), a Client/Brand object, a "new client from
zero" journey, and a phased build = ONE atomic pack first, then the family, then the coherence-
graph moat LAST. Honest tension the owner should weigh: the positioning research NEVER validated
copywriting as a wedge (only a taxonomy family). This research is **ORPHANED from the corpus**
(`research/INDEX.md` has zero copywriting entries) and is **owed to it** — fold it in when the type
is taken up. Still discuss-first: pick a first coherent unit WITH the owner → ground → build.

## Standing decisions and analysis (do not start unbidden)

- Owner-pending rows live in OPEN-QUESTIONS §A — raise them early.
- The owner's own planning docs, the strategic-assessment docs (2026-08-23) and the Idea Atlas
  remain ANALYSIS — planning only, not standing implementation authorization — until the owner
  names them.

## The method for any owner finding (unchanged, every time)

1. REPRODUCE it in the running app first. 2. CORPUS FIRST (`research/INDEX.md` — web only for
what it lacks, findings written back as they land). 3. Fix the ROOT, not the instance — and
**don't invent UI OR LOGIC; go copy how real products actually implement it, for both.** 4. Be
CONSISTENT with the studio's four guard tables. 5. Never PERSONALIZE — the owner's suggestions
are inputs against the standard; but a decision the owner makes WITH the evidence in hand is an
owner decision: record it and follow it, never revert it. 6. One self-contained change = one
gate-green commit, code + records together. 7. **Don't DROP things** — track every discussed
item in the records (see the "Tracked deferrals" list above).

## Process rules

- **Ground before you build; transcribe, never compose.** A new surface's FORM comes from a
  named, LOOKED-AT precedent (open the real product or its screenshots first). If a string or
  control is not already shipped in the studio or transcribed from a checked precedent, it does
  not ship. The four tables enforce the claim's existence; only a look proves it true.
- **Discovery research gets an OPEN brief** (CLAUDE.md, 2026-08-23): the question + scope + quality
  bar, never a candidate list of findings. Implementation grounding is the opposite — name the exact
  shipped control to reuse.
- **Abstract a layout to its structure before judging it** — a list of items is an aligned grid/row,
  NEVER each label stacked over its own button.
- **Build agents work in isolated worktrees** (named `katib-*`), never on the shared tree. Landing
  flow: build + full gate in the worktree → cherry-pick to main (resolve the records conflict by
  keeping both entries) → coherence check (`pnpm -r typecheck` + feature-register) → **own browser
  verification of owner-facing surfaces** → remove the worktree.
- **Briefs pin the FORM, not just data rules.** Put the owner-decisions rule, the corpus rule and
  the no-new-strings bar in every brief. Mine agent reports honestly; a refused wrong instruction is
  a feature, not a fault. **A green gate is not proof the surface is right — verify it yourself.**
- Research / grounding agents may run beside builds but write ONLY under `docs/studio/`.

## Verify, don't guess

Read HANDOFF.md working constraint 7 IN FULL before trusting any browser check (~22 measured
blindnesses). Reload the tab after landing to pick up new code; drive controlled inputs by
setting `.value` + dispatching a real `input`/`change` event; **read state in a SEPARATE call from
the one that changed it** (the in-turn DOM is stale — this bit a mirror check this session).
Evidence that survives is a state check with a positive control beside it.

## Working rules

- One self-contained change in the tree at a time; commit when the gate is green — unasked. A dirty
  tree belonging to a RUNNING agent is not yours to commit. Never `git add -A` while an agent's WIP
  is in the tree.
- Gate, in order: `pnpm -r typecheck` · `pnpm --filter @katib/core test` ·
  `pnpm --filter @katib/studio test -- --maxWorkers=3` (flakes at full parallelism) ·
  `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` ·
  `node tools/check-studio-feature-register.mjs` · `pnpm run studio:a11y` · `git diff --check`.
  Code and records in the SAME commit. A PostToolUse hook runs a11y per write.
- The owner commits their own docs in parallel sessions — expect interleaved history; never touch
  or reinterpret their commits.
- Write in plain, simple English — to the owner and in the records.
- Rewrite this launcher when work ships; reconcile HANDOFF, NOW and the roadmap with reality.
