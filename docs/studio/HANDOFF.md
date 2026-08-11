# Handoff — read this first

_Plain-English orientation for the next session. Last updated 2026-08-12, after the walking skeleton shipped._

## Fastest way to get oriented (you do NOT need to read everything)
1. **This file.**
2. **`docs/studio/NOW.md`** — the single "where we are + the exact next step."

That is enough to start working. The CHARTER, the ADRs (`decisions/`), the `roadmap.md`, and `reference/salvage.md` are the **authority**, but they're *reference* — open the relevant part when a scope or decision question comes up, not cover-to-cover every session. (See "Why a new session reads first" at the bottom.)

## What this is
**Katib Studio** — a real, multi-format creative writing tool (long video, short, newsletter, article…), English + Arabic. It should feel like a proper studio (Final Cut / Scrivener), not a text editor. The separate **Deewan** tool (YouTube analytics) comes later as its own app; its old code stays untouched in `app/`.

## Where things stand (2026-08-12)
- **Docs source-of-truth:** done (`docs/studio/`).
- **Monorepo skeleton: BUILT** (ADR 0010) — pnpm workspaces, `apps/studio` over `packages/core | ui | packs`. The old Deewan app is left in place on npm (becomes `apps/deewan` later).
- **Walking skeleton: BUILT + browser-verified** (ADR 0011). You can: create a document in any format → open it in a non-modal one-continuous-page editor → edit (live length clock) → **save to IndexedDB (survives reload)** → see it in the library (format · plain status · word count · relative time) → rename, delete-with-undo, and **reorder sections by drag OR keyboard**. Crash-backup between saves. Real fonts load.
- **Green:** typecheck · 32 tests · lint · build all pass. Built via orchestrated subagents + a two-pass Opus review; review findings (a save-race data-loss bug, a layering fix, nothing-lost gaps, fonts, a11y) were fixed.
- **Committed:** yes — this is a clean checkpoint.

## Run it
- **Studio:** `pnpm --filter @katib/studio dev` → http://localhost:5175 (or `npm run studio:dev` from the root). No login.
- **Checks:** `pnpm --filter @katib/studio typecheck | lint | test | build`; core tests `pnpm --filter @katib/core test`; everything: `npm run studio:verify`.
- **Old Deewan app** (separate, npm): unchanged — do not disturb it. NEVER run a bare `npm install` at the repo root (it breaks the pnpm store — see ADR 0010).

## What's next — the path to "studio features done"
See `NOW.md` for the exact next step. In order:
1. **Finish Phase 1** (small): add/remove/split a section inside a document; the always-present **Inspector + menu bar + saveable panel layouts**; **Materials/research as a linked sibling** of the draft.
2. **Phase 2 — the shared engine + cheap craft tools:** sections as a derived view, export to a file, version history + Lock Draft, the honest runtime clock, **stable anchor IDs + the re-anchoring matcher shipped together** (one-way door — ADR 0008), Takes+comping, Cuts+restore, Skim/rhythm/on-demand checks, "have I written this before" concordance. (Full list in `roadmap.md`.)
3. **Phase 3 — the standout features:** reel/clip markers + preview, source→line lineage + coverage, read-aloud preview, optional repurposing + stale-guard, the craft drawer, DOCX round-trip, and the **production handoff** (quote cards, shot lists, captions, chapters, pronunciation) — Katib's headline bet.
4. **Phase 4 — Arabic depth + polish;** **Phase 5 — the separate Deewan analytics app.**

**Standing guardrails (don't skip):** a capability leaves the plan only via an ADR, never by omission (run the completeness sweep before calling a phase done); anchor-attached features ship WITH the matcher; keep it non-modal; no fake scores/dots; front-end-first with real persistence.

## Two decisions waiting on the owner (recorded in NOW.md)
1. **Reading typography** — the Warraq system is sans (IBM Plex); the mockup used a literary serif. Adopt a self-hosted serif or keep Plex sans?
2. **Accent colour** — Nile-teal (current tokens) vs the mockup's warmer rust/terracotta.

## Why a new session "reads first" (the thing you noticed)
It's a deliberate discipline. This project once had ~147 planning docs and kept losing good ideas between versions; the fix was one source of truth plus a cold-start habit. But it should be **cheap**: you only NEED this file + `NOW.md` to start. The `CLAUDE.md` launcher now points at just those two as required reading; everything else is read-when-relevant. If orientation ever feels heavy again, tighten `NOW.md` rather than reading more.
