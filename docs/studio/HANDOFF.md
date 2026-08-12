# Handoff — READ THIS FIRST (session launcher)

_Plain-English orientation for the next session on Katib Studio. Last updated 2026-08-12. To get going you only need this file + `docs/studio/NOW.md`._

---

## ⛔ How the owner needs you to work (hard-won this session — do not relearn these the hard way)

These are the owner's pushbacks. They are also in memory (`owner-familiar-patterns-no-inventing`, `owner-autonomous-subagent-mode`, `owner-ui-design-principles`). Honor them from message one.

1. **Use FAMILIAR, established UI patterns — never invent.** Model on tools people already know (Google Docs, Word, **After Effects, Premiere, Final Cut, Scrivener**). Do not surface internal feature names as UI labels ("Run checks" was wrong → "Review"; two "Export .txt/.md" buttons was wrong → one "Export" with a format choice). **Read the intent, not the literal words** — understand what the writer wants to *do*, then present it the conventional way.
2. **The editor is a DOCKED STUDIO WORKSPACE (locked pattern, commit `3b69400`).** Left dock = Sections (binder). Centre = Manuscript (always visible). Right dock = a **context-sensitive tabbed Properties panel** (Inspector · Review · Versions). Resizable/collapsible. **Every new feature becomes a dock or a tab in this workspace — NEVER a scrolling page with slide-in overlays.** Target reference: `reference/final-feel-mockup.html`. Keep the paper theme + Warraq `var(--w-*)` tokens (the studio feel is the *layout*, not a dark repaint).
3. **Function-first, plain; ONE look/feel pass at the very END, driven by the owner.** Do NOT polish each slice, and do NOT self-review aesthetics (screenshots-for-pretty, design-critique agents = wasted effort — the owner re-judges look). You verify *correctness* (works / doesn't lose data / builds green); the owner verifies *look*.
4. **Work autonomously with subagents; don't ask questions when told to continue; high-ROI first, defer small stuff.** Commit a verified checkpoint after each feature. Subagents conserve your context — delegate feature builds, stay light, integrate + commit.
5. **Plain simple English to the owner, always. No jargon.** (memory: `owner-plain-english`.)

The binding architecture decisions are ADRs in `decisions/` (non-modal continuous page 0003; no fake scores/dots 0004; capabilities ship in pairs, cut only by ADR 0008; etc.) — don't re-litigate them.

---

## What it is
**Katib Studio** — a multi-format creative writing tool (long video, short, newsletter…), English + Arabic, that feels like a real creative studio. (The separate **Deewan** YouTube-analytics tool comes later as its own app; its old code stays untouched in `app/`.)

## Where it stands (2026-08-12) — a working studio, all committed & green
Built this session, in order (commits `fa5d700` → `fdb6669`):
- **Walking skeleton** — create / edit-as-one-continuous-page / **save to IndexedDB (survives reload)** / list / rename / delete / **drag-reorder**; crash-backup; add & remove sections.
- **Docked studio workspace** — Sections · Manuscript · tabbed **Properties** dock (**Inspector** context-sensitive · **Review** · **Versions**), resizable/collapsible.
- **Conventional menu bar** (File / Edit / View / Tools).
- **Export** (.txt / .md), **Review** (deterministic checks: filler/echoes/clichés/filter-words/numbers/weak-opening), **back-catalogue search** ("have I said this before"), **version history** (snapshot each save + restore).
- **Newsreader serif + terracotta accent** (owner's two design calls, applied).
- **Find & replace** — a Docs-style bar in the docked editor (Edit ▸ Find and replace / ⌘F): live "N of M", previous/next, match-case, Replace / Replace all across titles + bodies. Core `findMatches()` + tests (commit `39de970`).
- **Library — project-browser treatment** (commit `fe2480d`): sort (Last updated / Name / Word count / Format) + Drive-style format filter chips, persisted; distinct empty-filter state. Pure `sortFilter.ts` + tests.
- **Notes tab** (commit `8c10c28`): a per-document research pane (Properties dock: Inspector · Notes · Review · Versions), Scrivener-style. Kept OUT of word count / runtime / export / search — it's not the manuscript.
- **Duplicate ("Make a copy")** (commit `df04727`): the familiar copy action from the Library card + the File menu; opens the fresh "<name> (copy)", content + notes carried over.
- **129 tests green** (core 94 · studio 35), typecheck, lint, build all pass; browser-verified.

Not built yet (the roadmap continues): undo/redo across structural edits, Takes/Cuts (anchor-based — must ship with the re-anchoring matcher), rhythm/skim lenses, reel markers, source→line lineage, read-aloud, production handoff (quote cards / shot lists / captions / chapters / pronunciation), Arabic depth, and the separate Deewan app. Five slices this session landed function-first with NO aesthetic polish by design — **the owner's ONE look/feel pass may be due.** See `roadmap.md` + `NOW.md`.

## Run it
- **Studio:** `pnpm --filter @katib/studio dev` → http://localhost:5175 (or `npm run studio:dev`). No login. Widen the browser to ~1360px to see all three docks.
- **Checks:** `pnpm --filter @katib/studio typecheck | lint | test | build`; core `pnpm --filter @katib/core test`.
- **Do NOT** run a bare `npm install` at the repo root (breaks the pnpm store — see ADR 0010). The old Deewan `app/` runs on its own npm setup — leave it alone.

## Immediate next step
See `NOW.md`. Top of the list: **place the Find & replace bar** into the docked editor (core is done), then give the **Library** the studio treatment, then more writing features — **each mapped to a dock/tab, plain, familiar, verified, committed.**

## Why a new session "reads first" — kept cheap
Deliberate discipline (this project once lost ideas across 147 planning docs). But you only NEED this file + `NOW.md`. Everything else (CHARTER, ADRs, roadmap, salvage) is read-when-relevant reference.
