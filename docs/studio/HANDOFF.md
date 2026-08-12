# Handoff — READ THIS FIRST (session launcher)

_Plain-English orientation for the next session on Katib Studio. Last updated 2026-08-12. To get going you only need this file + `docs/studio/NOW.md`._

---

## ⛔ How the owner needs you to work (hard-won — do not relearn these the hard way)

These are the owner's pushbacks, also in memory (`owner-follow-the-written-plan`, `owner-familiar-patterns-no-inventing`, `owner-autonomous-subagent-mode`, `owner-ui-design-principles`, `owner-plain-english`). Honor them from message one.

1. **FOLLOW THE WRITTEN PLAN — do not improvise or "grant mid-plan wishes."** The owner's #1 repeated frustration: Claude drifts from the plan and chases red herrings. The authoritative plan is the docs, not your summaries: `roadmap.md` (sequenced build), `product/CHARTER.md` (scope/principles/anti-goals), `decisions/` (binding ADRs). Before building anything, confirm it's the next PLANNED item; if a request (owner's or your own "good idea") steps off the plan, flag it — don't silently build it. "Autonomous" means *execute the plan* without hand-holding, NOT invent features. (Concrete past drift: a "generic notes bin" the plan explicitly forbade; off-plan sort/filter + duplicate.)
2. **RESEARCH-FIRST for any design — a HARD GATE. Never invent UI patterns.** Do NOT build-then-look. For ANY set of components: **research how REAL studio/desktop apps do it FIRST (Scrivener, iA Writer, Final Cut, Premiere, Word, Apple HIG…), cite them, then build.** "Pattern" means the ROOT CAUSE, not individual cases — cut the root cause. (This session's text overhaul was driven by a cited research pass against the endorsed mockup; that's the model.)
3. **Familiar, established patterns only.** Model on tools people know (Docs/Word, After Effects/Premiere/Final Cut/Scrivener). Read intent, not literal words. Never surface internal feature names as UI labels. The endorsed visual target is `reference/final-feel-mockup.html`.
4. **DOCKED STUDIO WORKSPACE is the locked editor pattern.** Left = Sections (binder). Centre = Manuscript (always visible, one continuous editable page, ADR 0003). Right = tabbed **Properties** dock. Every new feature becomes a dock/tab (or a manuscript-header lens toggle) — NEVER a scrolling page with slide-in overlays.
5. **Function-first; ONE look/feel pass at the very END, driven by the owner.** Don't polish each slice, and don't self-review aesthetics. You verify *correctness* (works / doesn't lose data / builds green, in a **fresh browser tab** — HMR leaves stale errors in open tabs); the owner verifies *look*.
6. **Work autonomously, in PARALLEL, with subagents; don't stop, don't ask (the owner won't see mid-run questions).** Orchestrate: make the product/design decisions, delegate the heavy build to subagents with tight, constraint-rich briefs, keep your own context light. **Parallelize on STRICTLY DISJOINT files** (shared choke points: `EditorPage.tsx`, `PropertiesPanel.tsx`, `StudioProvider.tsx`, `MenuBar.tsx`, `Manuscript.tsx`, `editor.css`) — you (the orchestrator) verify + browser-check + commit each result; don't blind-trust. Commit a verified checkpoint per feature.
7. **No fake scores/verdicts, no trademarked frameworks; status is a labeled value, not a colored dot** (ADR 0004). **Plain simple English to the owner, always.**

The binding architecture is in `decisions/` — don't re-litigate the ADRs.

---

## What it is
**Katib Studio** (كاتب, "writer") — a multi-format creative writing studio (long video · short · newsletter), English + Arabic, whose distinctive bet is **the bridge from writing to production** (a script becomes the production-ready packet). The separate **Deewan** YouTube-analytics tool comes later as its own app; its old code stays untouched in `app/`.

## Where it stands (2026-08-12) — Phase 1 CLOSED, Phase 2 substantially built
A big research-first + parallel-subagent session took it from "basically a text editor" to a real studio. **262 tests green (core 200 · studio 62); typecheck · lint (0 warnings) · build all pass.** Shipped + browser-verified:

- **Editor & look:** docked studio workspace · one-continuous-page editor · **title edited in one place** (manuscript first line; toolbar read-only) · research-grounded typography (display serif, scene-marker section headings, flat fields, no repeated labels) · bottom **status bar**; status in the Inspector · conventional menu bar.
- **Writing/craft:** Find & replace · **Materials** research sibling (Inspector · Materials · Rhythm · Review · Versions · Cuts) · **Rhythm strip** · **Skim lens** · **Focus mode** · **Threads as lanes** (tag + solo) · Review checks (filler/echoes/clichés/filter-words/weak-opening/number/**coverage**).
- **History / nothing-lost:** explicit save + crash-backup · **Version history + Lock Draft + branching Versions graph** · **Cuts tray** (removed sections kept, searchable, restorable).
- **Production:** format-aware **Export** off each format's presets — teleprompter/autocue · inline **email-HTML** · **Script + sources** (uses the Materials citations). (Captions/chapters deferred — need a timing layer.)
- **Projects / portability:** **ADR 0012** (Project container; `.ktb` portable file) · `.ktb` core + **Export/Import project** (non-destructive backup/transfer).
- **Foundation:** block-anchor model + **re-anchoring matcher** core (`anchor.ts`/`matcher.ts`) — the one-way-door substrate that unblocks Takes / reel markers / lineage.
- **Library:** create/open/rename/delete/duplicate · drag-reorder · back-catalogue search · sort + format filter.

## Run it
- **Studio:** `pnpm --filter @katib/studio dev` → http://localhost:5175 (no login; widen to ~1360px for all three docks). _(This session ran a second instance on 5211 for verification.)_
- **Checks:** `pnpm --filter @katib/studio typecheck | lint | test | build`; core `pnpm --filter @katib/core test`.
- **Do NOT** run a bare `npm install` at the repo root (breaks the pnpm store — ADR 0010). The old Deewan `app/` runs on its own npm setup — leave it alone. Verify in a **fresh browser tab** (open tabs carry stale HMR errors).

## Immediate next step
See `NOW.md`. The differentiators are landing; the biggest remaining are architectural, in rough ROI order:
1. **Takes** (stacked alternate lines + comping) — the next headline; wire the matcher core (`anchor.ts`/`matcher.ts`) to real section bodies (this IS the anchor-persistence one-way-door step; ship it WITH Takes per ADR 0008/0011). Then **reel/clip markers** + **source→line lineage** on the same anchors.
2. **Model-backed contenteditable editor** (ProseMirror/TipTap/Lexical; schema = title/heading/paragraph) — the research-named DEEP fix for "N form fields, not one document" (inline find-highlight, cross-section selection, real bidi runs). Big/multi-day — verified steps.
3. **Projects in the library UI** (ADR 0012 step 1) — IndexedDB projects store + lossless default-project migration + non-modal grouping; the `.ktb` + Project core already exist.
- Small follow-ups: vendor **Fraunces** locally (it loads from Google Fonts CDN now — offline/CSP); the owner's **look/feel pass** is worthwhile (everything is function-first, un-polished by design).

## Why a new session "reads first" — kept cheap
Deliberate discipline (this project once lost ideas across 147 planning docs). You only NEED this file + `NOW.md`. Everything else (CHARTER, ADRs incl. **0011** document model + **0012** projects/.ktb, roadmap, salvage) is read-when-relevant reference.
