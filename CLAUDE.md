# Deewan — writing studio work (session launcher)

**FIRST ACTION every session (kept deliberately short):** read only two files to get oriented —
1. [`docs/studio/HANDOFF.md`](docs/studio/HANDOFF.md) — plain-English orientation + current state + the run commands.
2. [`docs/studio/NOW.md`](docs/studio/NOW.md) — where we are + the exact next step.

That's enough to start. The rest is **authoritative reference, read when a scope or decision question comes up** — not cover-to-cover each session: [`product/CHARTER.md`](docs/studio/product/CHARTER.md) (scope/principles), [`decisions/`](docs/studio/decisions/) (the binding ADRs), [`roadmap.md`](docs/studio/roadmap.md) (the sequenced build), [`reference/salvage.md`](docs/studio/reference/salvage.md) (the idea catalog), [`docs/README.md`](docs/README.md) (the authoritative-vs-archived map).

_(The old `docs/studio-vision/…` reading path is **archived** at `docs/_archive/2026-08-12/`. History only.)_

## Where things stand (2026-08-12)
The 147-doc planning jungle was audited and consolidated into `docs/studio/` (see NOW.md). **The Studio is the writing tool; the Deewan show becomes a separate personalized project later** (ADR 0001). The existing `app/src/features/tableread/` code (Format-driven shell + repurpose, on mock data, mode-gated UI) predates the restructure and is **not yet aligned** to the new charter — ADR 0003/0004 retire the modes + colored dots.

**NEXT STEP:** the **walking skeleton** (ADR 0005) in the **monorepo structure** (ADR 0002) — create/open/**edit-as-one-continuous-page**/save/list/drag-reorder on real persistence. See `docs/studio/NOW.md`.

## Working rules (owner) — the binding ones live as ADRs; highlights:
- **Always write to the owner in plain, simple English — no jargon, always understandable** (memory: `owner-plain-english`). Explain any unavoidable term in the same breath. Applies to every reply and status.
- **Follow established patterns; do not improvise.** Standard monorepo + Feature-Sliced Design (ADR 0002). No hardcoded config — formats/packs are data. No ad-hoc file trees.
- **Non-modal; the Page is one continuous editable document; structure/beats is an optional derived view** (ADR 0003). Drag-and-drop + direct manipulation, no ceremony on reversible moves.
- **No fake scores, no trademarked frameworks; status is a labeled value, not a colored dot** — "the labels lie" (ADR 0004).
- **Build order:** walking skeleton → core domain → features by ROI (ADR 0005). Usable-and-boring before clever.
- **Craft & AI are optional, pull-only, post-hoc** — never lead. English-first UI (`DEV-D-028`), EN+AR content with real bidi.
- **The stop-rule:** no new planning doc until the last was checked against real working software (ADR 0006).
- Repo is **local-only (no git remote)**; Google Drive is backup only. Studio decisions = `docs/studio/decisions/NNNN`; Deewan/show decisions = `DEV-D-0xx` in `docs/DEVIATIONS.md` — **never cite a bare `D-0xx`** (they collide across projects).

## Run it
- Web `http://localhost:5174`, API `http://localhost:8787`, login `monz`. The current studio route `/tableread` needs no login.
- Start API: `bash api/run.sh`. Start web: `cd app && npm run dev -- --port 5174 --strictPort`.
- **Git:** single `main` line. The restructure + all prior build work are **uncommitted on the working tree** — commit when the owner asks.
