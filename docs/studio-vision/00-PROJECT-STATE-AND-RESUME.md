# Deewan Writing Studio — PROJECT STATE & RESUME NOTE
_Last updated: 2026-08-11. Read this first to pick up where we left off._
_Code AND notes now live together here in the repo (`deewan-local`). Google Drive holds an older copy as backup only._

## What this project is (one line)
Finishing the **Deewan** app while replacing its writing screen with a proper **writing studio**, synthesized from three systems + a round of creative brainstorming. Background context is in Claude memory (auto-loads each session).

## Where we are RIGHT NOW
Front-end-first **redesign** of the studio. Creative brainstorming was synthesized into one buildable design — **TABLEREAD** (unified by the "Cold Read" concept). **APPROVED by the owner** as the direction (incl. its Write/Edit/Play modes, which are justified: keep critique from ambushing drafting).
- Full spec: `docs/studio-vision/studio-synthesis-system.md`.

## The NEXT STEP
Build TABLEREAD's **Tier-1 front-end** (tools-only, no AI), front-end-first, in a familiar Apple/Adobe desktop UI. AI = Tier-2 (deferred, opt-in, pull-only). Hardest features = Tier-3 (parked).

## Where everything is (all local now)
- **Code + notes:** `/Users/monzirbashir/Downloads/deewan-local` — git repo, **local-only, no remote (this Mac only)**. Backup zip beside it; Drive folder `My Drive/Projects/writing-studio-brainstorming/` is an older copy (backup).
- **Design docs / brainstorming:** `docs/studio-vision/` (this folder) — TABLEREAD = `studio-synthesis-system.md`; grounded blueprint = `studio-frontend-blueprint.md`; the 4 visions = `studio-creative-vision*.md`; research = `studio-intent-journey.md`, `drive-scriptstudio-findings.md` (incl. Arabic/bidi solution), `studio-feel-personality-patterns.md`.
- **Decisions of record:** `docs/DEVIATIONS.md` — D-028 (English-first), D-029 (10 owner calls), D-030 (anchor/studio calls).

## Git branches (plain English)
- `main` = pristine safety line (baseline + decisions, no code changes).
- `foundation-anchor-model` = the working/integration branch where all building happened: **anchor foundation** (stable block IDs, tested) + **page cleanup** + the **ported prototype studio** (its LOOK is kept; its FUNCTIONALITY is what TABLEREAD replaces). This is the current branch.
- `studio-write / studio-reference / page-cull / studio-port` = leftover side-branches from isolated agent builds, already merged in — safe to delete.

## Servers (to see the live app)
- Web `http://localhost:5174`, API `http://localhost:8787`. Login `monz`.
- Restart API: `cd /Users/monzirbashir/Downloads/deewan-local && bash api/run.sh`. Web: `cd app && npm run dev -- --port 5174 --strictPort`.

## How to resume in a new session
1. Easiest: terminal `claude --continue` (most recent) or `claude --resume` (pick this session) — reloads the whole conversation.
2. Fresh session: memory auto-loads context; then say _"Read `/Users/monzirbashir/Downloads/deewan-local/docs/studio-vision/00-PROJECT-STATE-AND-RESUME.md` and continue."_
3. The session scratchpad under `/private/tmp/…` is temporary and does NOT carry over — that's why everything was copied here.
