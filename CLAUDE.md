# Deewan — writing studio work (session launcher)

**FIRST ACTION every session:** read [`docs/studio-vision/00-PROJECT-STATE-AND-RESUME.md`](docs/studio-vision/00-PROJECT-STATE-AND-RESUME.md) — it holds the full state, file map, and how to resume. Then read the current design: [`docs/studio-vision/studio-synthesis-system.md`](docs/studio-vision/studio-synthesis-system.md) (**TABLEREAD**, the approved direction).

## Where things stand
Front-end-first **redesign** of the studio. **TABLEREAD** (unified by the "Cold Read" concept) is **approved**. **Next step: build TABLEREAD's Tier-1 front-end** (tools-only, no AI) — front-end-first, mock data, in a familiar Apple/Adobe desktop UI. AI = Tier-2 (deferred); hardest features = Tier-3 (parked).

## Working rules (owner)
- **Front-end first.** Build the UI to a good finish before wiring any backend. Don't diagnose "what's not working" for elements we may cut.
- **No arbitrary likes/dislikes** — every UI choice must be justified from UX + the studio's objective.
- **Studio feel** (Final Cut / Premiere / Photoshop conventions): progressive disclosure via menus/submenus, collapsible left nav with hover-submenus, drag-and-drop (not arrows), context-sensitive panels. Don't invent a novel paradigm; diverge only where writing is genuinely unique. See memory: `owner-ui-design-principles`.
- **English-first** UI (D-028). Studio scope **excludes** claims / fact-checking / verification / contradiction-detection (D-029). Arabic bidi is a solved approach — see `docs/studio-vision/drive-scriptstudio-findings.md`.
- This repo is **local-only (no git remote)** — everything (code + notes) lives here; Google Drive is backup only. Decisions of record: `docs/DEVIATIONS.md` (D-028/029/030).

## Run it
- Web `http://localhost:5174`, API `http://localhost:8787`, login `monz`.
- Start API: `bash api/run.sh`. Start web: `cd app && npm run dev -- --port 5174 --strictPort`.
- Branches: `main` = pristine safety line; `foundation-anchor-model` = working line (anchor foundation + page cleanup + ported studio look). The `studio-*` / `page-cull` branches are merged leftovers, safe to delete.
