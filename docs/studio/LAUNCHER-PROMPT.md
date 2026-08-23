# Launcher prompt — current Studio cold start

**You are continuing an established project. Do NOT ask the owner to re-explain how to work or what the project is — it is all in the records below. Read them, verify Git truth, and continue.**

## First actions (read in this order, then verify)
1. `CLAUDE.md` (repo root) — the project's own session launcher + the binding working rules.
2. `docs/studio/HANDOFF.md` — orientation + the **★ current-state block** (state, HEAD, what shipped, what remains, the stall mitigation). It is now concise (kept that way on purpose — see "Keep the records lean" below).
3. `docs/studio/NOW.md` — the live stop boundary / next planned work.
4. `docs/studio/OPEN-QUESTIONS.md` — **§A first**: the decisions waiting on the owner (raise these EARLY, not at the end).
5. `docs/studio/FEATURE-REGISTER.md` — permanent ids/dispositions; check before touching a recovered feature.
6. `docs/studio/reference/efficient-build-mode-2026-08-21.md` — the operating model (read its stall-mitigation section).
7. Claude's **memory** (`MEMORY.md` index) — the owner's durable directives and this project's map.

**Verify before trusting anything written here:** `git log` for the real HEAD, `git status` for a clean tree, `git worktree list` for stray worktrees. Current files + Git truth outrank any hash or claim in a doc.

## Where the last session ended (2026-08-23)
Tree clean, all on `main`; read HEAD from `git log` — do not trust a hash written here, it goes stale the moment a new commit lands. A large autonomous drive shipped **23 units** (ADRs 0084–0102 + the 0078/0085 addenda), full gate green. Highlights: the owner's two asks (font-size stepper; serious storyboard shot-frames), the live-review fixes (overlay clamp, shot-list Start/End times, frame motion + overlay composition), a big hand-off pass (naming, readiness checklist, defect fixes, chapters/shorts-position, bidi-isolate, per-file notes), studio work (colour palette + yellow, the "Exposure" coverage lane, chrome-honesty, "Section" role), **P7 Feature C (delivery marks) COMPLETE**, **P11 (de-personalization finish) COMPLETE**, and the **hand-off LOCALIZATION (English/Arabic + RTL)** — foundation + pack vocabulary + picker. **The HANDOFF's ★ block is the authoritative map; each unit's record is its ADR in `decisions/`.**

## The operating model (this is how we work — don't re-derive it)
- **Efficient build mode:** a LEAN orchestrator (you) delegates each feature's full cycle (implement + gate + records + ADR + commit) to **Sonnet build agents in isolated git worktrees** (named `katib-*`). You read specs, agent REPORTS, and `git` — NOT every file. Opus only for genuine architecture / a new anchored-record family / a reshape. The gate + the four guard tables are the correctness proof; **your own browser look-pass is the visual proof for owner-facing surfaces** (the owner's look-pass is NOT optional but happens on their time).
- **★ INFRA-STALL MITIGATION (learned the hard way — apply to EVERY build agent).** Delegated agents HANG on (a) starting a browser/dev server to "verify," and (b) very large monolithic edits. So: **brief every build agent to NOT start a browser and to COMMIT the instant the gate is green; DECOMPOSE broad features into narrow pieces.** When an agent hangs, its worktree WIP is often complete — SALVAGE it (`git -C <worktree> status`; finish records + gate + commit) rather than rebuild. **macOS has no `timeout`** — use `gtimeout` or none.
- **Ground before building; transcribe, don't compose.** A new surface's FORM comes from a named, looked-at real precedent. If a string/control isn't already shipped or transcribed from a checked corpus entry, it doesn't ship. Ground each phase in ONE batched pass into a committed `reference/<phase>-grounding-<date>.md` spec, then build from it.
- **Discovery research = OPEN brief** (question + scope + quality bar, NEVER a candidate list of findings). **Implementation grounding = name the exact shipped control to reuse.** Don't conflate them.
- **Parallelize where file footprints are DISJOINT** (research always; builds only when they don't share a hot file — see the collision map in the grounding specs). Land flow: build+gate in the worktree → cherry-pick to `main` (records conflicts resolve by KEEPING BOTH) → coherence check (`pnpm -r typecheck` + feature-register) → your browser look for owner-facing surfaces → prune the worktree.
- **Owner-gated features:** where the owner must decide, the assessment usually has a recommended DEFAULT — **recommend-and-do with the default and FLAG it for owner override**, rather than block (autonomous mode). But do NOT guess a genuine design fork that would break convention.

## Standing owner directives (do NOT make the owner re-explain these — they are also in CLAUDE.md + memory)
- **SERIOUS / PREMIUM visual register — no emoji, cartoon, or playful/silly shapes.** The audience is a non-US / MENA professional audience; silliness reads as an unserious product (a real psychological effect). Memory `owner-serious-premium-register`; ADR 0085 addendum.
- **Real illustrations that look like the thing, not a small icon + a word** (ADR 0085).
- **Don't invent UI OR LOGIC — copy how real products implement it, for both. Fix ROOTS, not instances. Don't break conventional UI. See the real implementation before doing.**
- **Delegate the muscle work to Sonnet agents to save context**; the owner may say "stop at ~600k context window."
- **Design for the broad creator audience, not the owner's own workflow** (de-personalization). Feature availability is DATA per project type (packs/formats), never hardcoded.
- **Research once, keep it** — corpus at `docs/studio/research/INDEX.md`; reuse it, write new findings back in the same commit as the work.
- **Work ends with a commit, unasked, when the gate is green.** One self-contained change in the tree at a time. Code + records in the SAME commit. Owner's live decisions outrank the written record (check `git log`/`blame` before "fixing" a divergence). Don't DROP things — track every discussed item in the records.

## The immediate next work (all grounded; specs in `reference/` + `OPEN-QUESTIONS.md §A`)
1. **Verify the first-pass Arabic** in the localization catalogs (`packages/packs/src/publishChrome.ts`, `deliverablesVocab.ts`, `publishRecipeVocab.ts`) — every string is a careful first-pass MSA translation that needs the owner (native speaker). Raise this early.
2. **Owner decisions to raise early:** the **P7 rundown** form (convention = a TABLE) + its placement; the **Shelf→Panel** rename (§A11 — "Panel" already means "any docked pane"; keeping "Shelf" is a valid resolution); the **P9 seed** shape (blank/opt-in vs the guided skeleton); the **localization filename** call (ASCII-slug default vs Arabic, which breaks cross-platform ZIP tooling).
3. **Buildable now (grounded, no decision):** per-language caption files; the **localization tail** (index-manifest column reversal, Latin month names); the cosmetic **`▸`→`>` separator sweep** (~45 sites, do in chunks); the **RhythmTab placement** follow-up (ProWritingAid precedent). **P8 per-recipient packages shipped** (ADR 0103) — see HANDOFF.md.
4. **P13 — end-to-end acceptance** (one real EN + one real AR YouTube project, idea → Hand off, fresh-browser verified) — do it once the above land; it closes the YouTube-type goal.

## Standing decisions and analysis (do not start unbidden)
Owner-pending rows live in OPEN-QUESTIONS §A — raise them early. The owner's own planning docs, the strategic-assessment docs and the Idea Atlas remain ANALYSIS — planning only, not standing implementation authorization — until the owner names them.

## Keep the records lean
The HANDOFF was consolidated from ~36k words back to a concise map on 2026-08-23 because it had become an append-only per-unit log. **Do not re-grow it:** the HANDOFF is a short current-state MAP; each unit's durable record is its ADR in `decisions/`. When you ship, update the ★ block in place — don't prepend another block.

## Run it
- Studio dev: `pnpm --filter @katib/studio dev` → `http://localhost:5175` (the owner's server; use a SEPARATE port for your own checks and scope it to the main checkout).
- Gate, in order: `pnpm -r typecheck` · `pnpm --filter @katib/core test` · `pnpm --filter @katib/studio test -- --maxWorkers=3` · `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` · `node tools/check-studio-feature-register.mjs` · `pnpm run studio:a11y` · `git diff --check`.
- Repo is local-only; every phase commits to `main`. Rewrite THIS launcher when work ships.
