# Architecture — overview

_Lean by intent (ADR 0006 stop-rule). Fleshed out as the walking skeleton is built, not before. Structure is fixed by ADR 0002 (monorepo + FSD)._

## Shape (C4-lite: containers)

```
packages/core   — the domain: Document · Section · Block · Version · Cut · Take · Derivation.
                  The editor engine (bidi, continuous-page), the length/runtime engine,
                  the pack registry, real persistence. Framework-light, testable.
packages/ui     — the design system (tokens, primitives, <Bidi>/<Ltr>). One visual language.
packages/packs  — Formats/Deliverables/Methods/Previews/Exports as DATA a registry resolves.
                  A pack is a record (+ occasionally one small first-party slot component),
                  never chrome, never a route, never a fetch. No SDK / marketplace / dynamic
                  loading (deliberately — first-party packs are the correct end state for now).
apps/studio     — the writing tool: shell, pages, features (FSD layers) over the packages.
apps/show       — LATER: the Deewan analytics + AI-recs tool, on the existing backend (ADR 0001).
```

## The one load-bearing idea: core + packs
Everything that **varies by what you're making** (length unit, editor surface, structure, preview lens, export, craft methods) is **data** a Format record points at. Everything **every writer needs** (the shell, the continuous Page, versioning, bidi, the registry, persistence) is **core code**. Adding a format is adding a record, not editing ten files.

## What the walking skeleton pins down first
The core's **document + persistence + continuous-Page editor** (ADR 0005 Phase 1). Two things must be decided *before* per-block features attach to anything (the audit's "one-way door"):
- **A stable block/anchor ID model** (an id that survives edits) — so Cuts, Takes, per-block notes, and repurpose structure-maps can pin to a block across rewrites.
- **The save model** (explicit vs auto) — carry the `DEV-D-025` reasoning forward via a save ADR rather than reinventing it.

## Salvaged substrate to reuse (not reinvent)
The Deewan backend already solved several of these (versioned save + 409 recovery, an anchor model, an append-only journal, a no-resurrect suppression mechanism). When `apps/show` and any real persistence land, reuse that design (`../../studio-merge/`, `../../DEVIATIONS.md` `DEV-D-030`) rather than re-deriving it. See `../reference/salvage.md`.
