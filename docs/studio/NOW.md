# NOW — current state & next step

_The single resume pointer. Update this (don't add a new "handoff" doc). Last updated: 2026-08-12._

## Cold-start self-test (a fresh session must answer these before touching code)
1. **What are we building?** A general multi-format writing studio (`product/CHARTER.md`). The Deewan show is a *separate later project* (ADR 0001).
2. **What's authoritative?** `docs/README.md` → `studio/` (product · decisions · architecture · NOW · roadmap). Everything in `_archive/` is history; `reference/` is reference, not authority.
3. **What's the build order?** Walking skeleton → core domain → features by ROI (ADR 0005).
4. **What UI law overrides the old build?** Non-modal; the Page is one continuous editable document; no fake scores/dots (ADR 0003, 0004).
5. **What's the immediate next step?** ↓

## Where things stand
- **Knowledge base restructured (2026-08-12):** the 147-doc jungle is archived; this `studio/` knowledge base is the new source of truth. A 5-agent audit (`reference/audit-2026-08-12.md`) confirmed the "plans lose good ideas" problem and produced the salvage list.
- **Monorepo skeleton BUILT (2026-08-12, ADR 0010) — Phase 0 done.** The standard tree is standing: `apps/studio` (`@katib/studio`) over `packages/core` (`@katib/core` — the ported length/runtime engine + trimmed Format model), `packages/ui` (`@katib/ui` — vendored Warraq tokens + Bidi primitives), and `packages/packs` (`@katib/packs` — formats as data: Long video · Short · Newsletter). **pnpm for the new tool only; the old Deewan app left in place on npm, untouched.** Verified green (typecheck ×4 · core tests ×4 · lint · `vite build`) and rendered/screenshot-observed at `http://localhost:5175`.
- **Walking skeleton BUILT + browser-verified (2026-08-12, ADR 0011) — the core of Phase 1 is DONE.** In `apps/studio`: create a document from any format → open it in the non-modal one-continuous-page editor → edit (live length readout) → **explicit save to IndexedDB (survives reload)** → see it in the library (format tag · plain status label · word count · relative time) → **drag-reorder** sections. Rename inline, delete with undo, crash-backup between saves. The two one-way doors are pinned (ADR 0011): stable ids (re-anchoring matcher scheduled Phase 2) + explicit-save/crash-backup + persistence behind a `DocumentRepository` port. Built via orchestrated subagents; green (typecheck · 28 tests · lint · build) and screenshot-verified end-to-end.
- **Superseded, not deleted:** the pre-restructure `app/src/features/tableread/` stays in place — its good parts were **ported**, its retired parts (modes, mock-only provider, cosmetic scores) were **not**. Nothing is lost.
- **Not committed:** all of the above is on the working tree.

## Immediate next step (do this next)
The walking-skeleton core is done. **Close out Phase 1** with the two ↩ recovered items still open (roadmap Phase 1, kept visible per ADR 0008 — not dropped):
1. **The always-present selection-driven Inspector + a menu bar + saveable panel layouts** (the concrete non-modal panel mechanics; ADR 0003).
2. **Materials/research as a first-class *linked* sibling of the draft** (not a generic notes bin) — what the later lineage connector links to.

Then Phase 2 (the shared engine + cheap craft tools). **Guardrail carried from the skeleton review (ADR 0008):** when the first feature that pins to anchors lands, it MUST ship with the re-anchoring matcher in the same step; and enforce the FSD layer rule in lint (`eslint-plugin-boundaries`) before feature slices multiply.

### Open decisions for the owner (from the 2026-08-12 skeleton reviews — surfaced, not silently taken)
1. **Reading/display typography for Latin.** The Warraq design system is sans-based (IBM Plex Sans Arabic); the finished-feel mockup used a literary serif for the reading column. The app now loads the real Warraq fonts (Latin display/reading currently falls back to a system serif). Decide: adopt a self-hosted Latin serif (Fraunces/Newsreader-style, matching the mockup) or keep Plex sans. A token decision that defines the studio's identity.
2. **Accent warmth.** Tokens drive a Nile-teal accent; the mockup's warmth came from a rust/terracotta accent + gold hairlines. Keep teal or shift warmer? A token decision.

### Also flagged for the Phase-1 finish (don't drop — ADR 0008)
- **Add / remove / split a section** inside a document (today you can only edit the format's seeded slots; you can't grow the piece). Belongs with the Phase-1 close.

**Step-2 prep guardrails (from the 2026-08-12 skeleton review — don't drop by omission, ADR 0008):**
- **Enforce the FSD layer rule in lint before feature slices land** (e.g. `eslint-plugin-boundaries` / `import/no-restricted-paths`). Today it's convention-only (README stubs); that's the guardrail that stops the "jungle" regrowing (ADR 0002).
- **Reel/clip markers (ADR 0007's headline "shorts from a long")** are correctly scheduled at roadmap Phase 3, NOT part of the walking skeleton — keep them visible so they're not lost; the core take/cut/anchor model they attach to is decided in this step.

## What comes after the basics (now SCHEDULED, not a vague "later" pile)
See `roadmap.md` — the good salvaged tools are named per phase. Phase 2 pulls the cheap craft tools in early (Skim, rhythm strip, on-demand checks incl. number-check, Promise tracker, Takes, Cuts, Held Beats, Spark, Lock Draft, Spine Drift, Worry Ledger). Phase 3 = reel/clip markers in place (ADR 0007), source→line lineage + coverage, read-aloud preview, optional repurposing, the craft drawer, DOCX round-trip. Phase 4 = Arabic depth + polish. Phase 5 = the separate Show tool. Full catalogue: `reference/salvage.md`.
