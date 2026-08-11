# 0002 — Monorepo (pnpm workspaces) + Feature-Sliced Design

**Status:** Accepted (2026-08-12, owner)

## Context
Code structure was improvised (`app/src/features/tableread/` grown ad hoc). The owner wants an established, standard project tree, and two related products (studio now, show later) that share a core without entangling.

## Decision
Adopt a **monorepo** using **pnpm workspaces** (an established standard for multi-package repos), and **Feature-Sliced Design** (a documented front-end architecture methodology, feature-sliced.design) inside each app. Target tree:

```
apps/
  studio/            # the writing tool (now)
  show/              # the personalized show tool (later) — the existing Deewan app migrates here
packages/
  core/              # domain model + editor engine (the shared "intersection")
  ui/                # design system (tokens, primitives)
  packs/             # formats/deliverables as DATA (a registry, not hardcoded code)
docs/                # this knowledge base (root = cross-cutting; app-specific docs under each app)
```

Inside an app, FSD layers (`app → pages → widgets → features → entities → shared`) with a strict rule: **a layer may only import from layers below it.** Formats/packs are **data + config resolved by a registry**, never hardcoded branches.

## Consequences
- The studio/show split becomes a package boundary, not a rewrite (supports ADR 0001).
- The existing `app/` (React/Vite/TS) and `api/` (Python) migrate into this layout as a **planned migration**, not a hasty `git mv` (it is its own tracked step, because ~30 code/contract files reference doc paths and imports must be updated coherently).
- New code has one obvious home; cross-imports that create the "jungle" are structurally prevented by the layer rule.
- No hardcoded config: formats, packs, and tempo/length/units are data the core reads.

## Open follow-up
The physical migration (`app/` → `apps/studio`, `api/` → `apps/show`, extract `packages/core|ui|packs`) is scheduled in `../roadmap.md` and gets its own ADR when executed.
