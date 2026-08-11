# Deewan — writing studio work (session launcher)

**FIRST ACTION every session:** read [`docs/studio-vision/00-PROJECT-STATE-AND-RESUME.md`](docs/studio-vision/00-PROJECT-STATE-AND-RESUME.md) — the full state, decisions, file map, and the exact next step. Then read the three build-authority docs: [`market-research/SYNTHESIS-the-reconciled-studio.md`](docs/studio-vision/market-research/SYNTHESIS-the-reconciled-studio.md) (the product), [`EXECUTION-PLAN.md`](docs/studio-vision/EXECUTION-PLAN.md) (how to build it), and [`EXTENSIBILITY-ARCHITECTURE.md`](docs/studio-vision/EXTENSIBILITY-ARCHITECTURE.md) (core + packs). _(The old `studio-synthesis-system.md` / "TABLEREAD" is superseded — kept as history only.)_

## Where things stand
A **general, multi-format creative writing studio** — front-end-first, mock data — built as a small **core + declarative packs**. Not personalized, not a research/fact-checking platform, not office-like. The milestone-1 `/tableread` shell + Write mode already exists and is what we **evolve** (not restart).

**NEXT STEP — build the Phase-1 first increment** (see RESUME §4 / EXECUTION-PLAN §6). Exact first move: make the shell **Format-driven** — add a `Format` type, add `mock/creatorCluster.ts` (long-video Format + one Piece), rename `project → piece`, point the ticker at `activeFormat.tempoWpm`, relabel the switcher **Write / Shape / Preview**. Then: registry + fallback packs → long-video Format pack → Material shelf → format-native Preview → one repurpose (long-video → Short) → EN/AR bidi engine → two deterministic passes → one atomic copy pack (Tagline/Ad) as the packs proof.

## Working rules (owner)
- **Front-end first.** Build the UI to a good finish on mock data before any backend/AI. Verify in the browser at `/tableread`.
- **No arbitrary likes/dislikes** — every choice justified from UX + the studio's objective.
- **Studio feel** (Final Cut / Premiere / Photoshop / Scrivener): progressive disclosure, collapsible nav, drag-and-drop, context-sensitive panels. Don't invent a novel paradigm. See memory: `owner-ui-design-principles`.
- **Core + declarative packs** — formats, deliverables, craft methods, previews, exports, client schema, ideation are *data packs* over a shared core, not welded code. The app must stay usable/testable while packs are WIP. Do **NOT** build a third-party plugin SDK / marketplace / remote-loading yet.
- **Craft never leads.** The craft drawer (method + ideation + memory) is **optional, pull-only, post-hoc** — offered when reached for, never a wizard (Law 3). Method frameworks use **generic, attributed names — never trademarks** (no "Save the Cat", "PASTOR", etc.).
- **Not this:** no stats/analytics/audience dashboards; no fact-checking/verification. (The old note that "D-029 excludes contradiction-detection" was a **misquote** — D-029 #6 *reserves* the Entity Canon; for the general studio, fact-checking is simply out of scope by product choice.)
- **English-first UI (D-028), EN + AR content** with real bidi — approach in `docs/studio-vision/drive-scriptstudio-findings.md`.
- Repo is **local-only (no git remote)**; Google Drive is backup only. Decisions of record: `docs/DEVIATIONS.md` (D-028/029/030).

## Run it
- Web `http://localhost:5174`, API `http://localhost:8787`, login `monz`. The studio route `/tableread` needs no login.
- Start API: `bash api/run.sh`. Start web: `cd app && npm run dev -- --port 5174 --strictPort`.
- **Git:** one clean line — **`main`** only (side-branches consolidated & deleted 2026-08-11). The milestone-1 build + all `docs/studio-vision/` additions are **uncommitted on the working tree** — commit at the start of the build session.
