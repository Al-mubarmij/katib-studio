# 0010 — Stand up the pnpm-workspaces monorepo skeleton for Katib Studio

**Status:** Accepted (2026-08-12, owner). Executes ADR 0002.

## Context
ADR 0002 fixed the target structure (monorepo · pnpm workspaces · Feature-Sliced Design) but left the physical migration as its own tracked step. `NOW.md`'s next step — the walking skeleton (ADR 0005) — needs a home built to that structure first. Two constraints: the old Deewan app (`app/`, on npm) is live and must not be disturbed (it becomes `apps/deewan` later — ADR 0001/0009), and the good parts of the `tableread` prototype should be reused, not reinvented.

## Decision
Stand up the workspace skeleton **now**, scoped to the new writing tool only:

- **`pnpm-workspace.yaml`** at the root listing `apps/*` + `packages/*` (the singular `app/` is deliberately excluded).
- **`apps/studio`** (`@katib/studio`) — Vite + React 19 + TS app, with the FSD layer folders (`app / pages / widgets / features / entities / shared`).
- **`packages/core`** (`@katib/core`) — the shared type vocabulary + the length/runtime engine, **ported from `tableread`**.
- **`packages/ui`** (`@katib/ui`) — the Warraq design tokens (**vendored**) + the bidi primitives (`Bidi` / `Ltr` / `ContentDirection`).
- **`packages/packs`** (`@katib/packs`) — formats as **DATA** + a small registry (Long video · Short · Newsletter).
- **`tsconfig.base.json`** — one shared strict config every package extends.

Rulings baked in:
- **Package manager: pnpm for the new tool only** (owner decision, 2026-08-12). The old `app/` stays on **npm**, untouched. The two-manager state is intentional and temporary; the full `app/` → `apps/deewan` migration is a **later, separate ADR**.
- **Reuse, don't reinvent** — ported: the runtime engine, the `Format` model, the Warraq tokens, the Bidi primitives. **Not ported** (retired): the Write/Shape/Preview mode switcher and the mock-only provider (ADR 0003), and the cosmetic status/score types (ADR 0004).
- **No hardcoded config** — formats are data in `packages/packs`, resolved by a registry (ADR 0002 / 0007). First-party only; no plugin SDK.

## Consequences
- The walking skeleton (roadmap Phase 1) now builds in `apps/studio` over these packages.
- **Verified green on real tooling (owner-observed, per the ADR 0006 stop-rule):** typecheck across all 4 workspace projects · core unit tests (4 passing) · studio lint · production `vite build` (40 modules) · a rendered dev screen at `http://localhost:5175` proving cross-package wiring (core computes a live readout, packs supplies the format list, ui renders EN+AR bidi). The old Deewan app still typechecks clean and is untouched.
- **Two lockfiles coexist at the root** — npm `package-lock.json` (for `app/`) and pnpm `pnpm-lock.yaml` (for the new tool). Documented, temporary; resolved when `app/` migrates to `apps/deewan`.
  - **Operating rule (matters):** the two managers share ONE physical root `node_modules`. **Do not run a bare `npm install` at the repo root** — it would prune pnpm's store and break the studio install (and the reverse holds). Use `pnpm install` for the new tool; the old Deewan app runs from its own self-contained `app/node_modules`. This fragility ends when `app/` → `apps/deewan` lands. Studio commands: `pnpm --filter @katib/studio dev` (port 5175) or the root `studio:*` scripts.
- The old `app/src/features/tableread/` code stays in place for now — superseded, not yet deleted (nothing is lost).

## Open follow-up
The `app/` → `apps/deewan` and `api/` migration (ADR 0002's larger move) remains scheduled for later and gets its own ADR when executed. The token generator (`tools/build-tokens.mjs`) moves into `packages/ui` when that migration lands; until then the tokens are vendored.
