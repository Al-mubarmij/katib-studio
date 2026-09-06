# Deewan Writing Studio — HANDOFF & RESUME NOTE
_Last updated: 2026-08-11. Read this first to pick up where we left off._
_Supersedes the earlier "TABLEREAD approved" note — the direction has evolved (see §1). Code and notes both live in this repo (`deewan-local`); Google Drive is backup only._

## 0. One line
Building a **general, multi-format creative writing studio** — front-end-first, mock data — architected as a small **core + declarative packs**. It is *not* personalized to any one creator, *not* a research/fact-checking platform, and *not* an office-like tool.

## 1. How we got here (this session's arc)
1. Audited the old **TABLEREAD** fiction studio against everything the project ever conceived: a **281-feature union** (Deewan 240 + Katib 207 + 4 creative visions), scored against the plan. Finding: TABLEREAD delivered ~24% in Tier-1, **59% was never considered**, only **1.4% was in the build** ("a text editor with an announcer"). It had drifted into a generic fiction editor.
2. Owner redirected: make it a **general multi-format creative studio** (YouTube/long-form, shorts/reels/TikTok, newsletters, social, articles, stories, **copywriting**, poetry, comics, etc.) — **no personalization**, English UI with **EN + AR** text, able to write *from* raw material but **not** verify/fact-check it.
3. Evidence (web research, cited, under `market-research/`): the multi-format creative writer is real and underserved; **no tool spans >3 of 10 formats**; **narrative-aware repurposing does not exist**; **Arabic/RTL is doubly-unclaimed**. Office tools (Docs/Notion) actively fail creative work. → a genuine white space.
4. Reconciled the owner's "creativity-augmenting" vision with an adversarial red-team into a coherent, disciplined product (see §2).
5. Confirmed **copywriting** seats cleanly as a **pack family** ("a naming studio vs a microcopy grid is a manifest, not a codebase") — which validated the **core + packs** architecture.
6. Decision: **stop planning, build the Phase-1 first slice** (owner: "we'll go with what you recommend").

## 2. The committed direction — the reconciled studio
**Identity:** *A studio for taking creative writing from raw material to finished-and-shipped, across formats, in English or Arabic — with the field's craft one keystroke away and your own material compounding into fuel.* Two things, not four: **a writing surface** + **an optional, pull-only craft drawer.**

- **Modes:** **Write / Shape / Preview** (evolved from milestone-1's Write/Edit/Play). **Ship/Repurpose** is an action-surface (generalizes Compile). The **Craft Drawer** is a pull-only overlay in Write+Shape only — never in Preview.
- **Format is a first-class *data* object** that reshapes ticker unit, binder, editor surface, structure, instruments, preview lens, and export targets.
- **Architecture: core + declarative packs.** Core = shell/panels, object model, mode framework, bidi editor engine + a fixed palette of editor surfaces, runtime, Craft-Drawer host, Ship/Repurpose (Derivation) engine, Material shelf, command palette, registry, warraq design system, fallback packs. Packs (pure data + occasionally one small first-party slot component) = Format/Deliverable, Craft Method, Preview, Export, Client/Brand schema, Ideation. See `EXTENSIBILITY-ARCHITECTURE.md`.
- **The wedge:** the **Creator Cluster** (long video · short-form video · newsletter · social · article), **plus one atomic copy pack** (Tagline or Ad) in Phase 1 as the proof that packs work.
- **The distinctive builds:** (a) format-native everything, (b) the **narrative-aware repurposing engine** (one source → many format-correct outputs — nobody has this), (c) **first-class EN/AR bidi**.
- **The craft drawer (Layer 3, later):** method packs (flagship: **Schwartz awareness × sophistication ladder**, generic attributed names, IP-safe), one **ideation engine** (random-draw · lens · combinator), and the **compounding memory / swipe file** (atomic cards + spark file + ambient resurfacing).

## 3. Explicitly cut / deferred
- **Cut:** stats/analytics/audience dashboards (the fuel-vs-analytics line: *if it needs to know how many others saw/liked it, it's analytics — out*); fact-checking/verification; "the platform **leads** you" (reframed to *craft on tap, post-hoc*); trademarked method names.
- **Deferred (destinations, not openers):** the brand **coherence graph** (same shape as the deferred Entity Canon — build it once packs prove out); the full copy pack family; versions UI, curves/takes wiring; any third-party plugin SDK / marketplace / remote-loading (see the "do NOT build yet" list in `EXTENSIBILITY-ARCHITECTURE.md`).

## 4. THE NEXT STEP — build the Phase-1 first increment (front-end-first, mock)
Evolve the existing `app/src/features/tableread/` milestone-1 scaffold — **extraction, not rewrite** (see `EXECUTION-PLAN.md` §6). **Exact first move:** make the shell **Format-driven** — add a `Format` type to the model, add `mock/creatorCluster.ts` (the long-video Format + one Piece), rename `project → piece` in the provider, point the runtime ticker at `activeFormat.tempoWpm`, and relabel the switcher **Write / Shape / Preview** with a Format-driven subtitle + ticker. Then: registry + fallback packs → lift long-video to a Format pack → Material shelf → format-native Preview → **one repurpose (long-video → Short)** → EN/AR bidi engine → two deterministic passes (hook-strength, filler) → **one atomic copy pack (Tagline/Ad)** as the packs proof. Verify in the browser at `/tableread`.

## 5. Document map (all under `docs/studio-vision/`)
- **Authority for the build:** `market-research/SYNTHESIS-the-reconciled-studio.md` · `EXECUTION-PLAN.md` · `EXTENSIBILITY-ARCHITECTURE.md` · `research-2026-08-11-copywriting-and-extensibility-synthesis.md`.
- **Positioning & research:** `market-research/SYNTHESIS-positioning-and-formats.md` + `RESEARCH-formats/needs/solutions-gaps/craft-methods/ideation-and-memory/copywriting-craft/copywriting-deliverables.md` + `REDTEAM-critique.md`.
- **The audit (why we pivoted):** `feature-audit/SYNTHESIS-union-and-verdict.md`, `union.json`, `union-artifact.html`, `FEATURE-FUNCTIONALITY-AND-UI.md`, `INV-A…F`.
- **The visual:** `studio-sketch-v2.html` (open in a browser).
- **Decisions of record:** `../DEVIATIONS.md` (note: CLAUDE.md's old gloss that "D-029 excludes contradiction-detection" was a **misquote** — D-029 #6 *reserves* the Entity Canon; for the general studio, fact-checking is simply out of scope by product choice).

## 6. Git & run
- **Branches:** a single clean line — **`main`** only (the earlier `foundation-anchor-model` + 4 merged side-branches were consolidated and deleted this session).
- **Uncommitted:** the milestone-1 `/tableread` build (`app/src/features/tableread/`, the `router.tsx` change) and all these docs are **on the working tree, NOT yet committed.** Commit before/at the start of the build session.
- **Run:** web `http://localhost:5174` (`cd app && npm run dev -- --port 5174 --strictPort`), API `http://localhost:8787` (`bash api/run.sh`), login `monz`. The studio route needs no login (`/tableread`).

## 7. The honest truth to keep in view
Everything is designed on **mock data with N=0 real users.** The point of building the first slice is to get real signal — resist another research round until a working thing exists to react to.
