# 0011 — Document model, stable IDs, and the save / persistence model

**Status:** Accepted (2026-08-12, owner direction). Executes ADR 0005 + 0003; carries `DEV-D-025` forward. Amended by ADR 0236 (2026-09-23): a shared project saves each change as it is made. Amended by ADR 0247 (2026-09-26): on a phone, a writer's own project saves as it changes too.

## Context
The walking skeleton (ADR 0005) is: create → open → **edit as one continuous page** → save → list → drag-reorder, on **real persistence**. Two "one-way door" choices had to be pinned before any per-block feature attaches (see `docs/_archive/2026-09-11/architecture-OVERVIEW.md`, archived 2026-09-11): the stable-id model and the save model — plus the persistence backend.

## Decision
- **Document model.** A `StudioDocument` is one continuous piece = ordered `Section`s (`{ id, role?, title, body }`), in `packages/core` (`document.ts`). The section list is a **derived navigation view** over the one continuous page (ADR 0003), never a mode. Status is a plain `'draft' | 'revised' | 'final'` label (ADR 0004 — a labelled value, never a coloured dot or score).
- **Stable IDs (the one-way door).** Every Document and Section gets a collision-resistant id (`crypto.randomUUID()`) minted at creation and **preserved across edits, reorder, and save**. Future per-block features (Takes, Cuts, notes, reel markers, lineage links) pin to these ids.
  - **Re-anchoring matcher: SCHEDULED for Phase 2, not dropped.** Per ADR 0008, stable ids must ship WITH the re-anchoring matcher in the step where features first attach to anchors. The walking skeleton has no such features yet (nothing can detach), so ids are minted now and the matcher lands in Phase 2 alongside the first anchor-attached feature. Recorded here so it is never lost by omission.
- **Save model = explicit + crash-backup (carries `DEV-D-025`).** A durable checkpoint happens only on **explicit `save()`** (⌘S / a Save button) — no autosave burying checkpoints. Between saves, a debounced **localStorage crash-backup** means nothing is lost (Charter); on reopen, a backup **newer** than the saved doc is *offered* for restore, never silently applied. Reversible moves (reorder) are immediate in the UI (direct manipulation, no accept/reject — `DEV-D-031`) and committed on the next save.
- **A shared project saves as it changes (ADR 0236).** A project the writer has shared to the studio's server saves each change on the server as it is made, with version history to go back to, the way team software does; the explicit Save above holds for the writer's own projects.
- **Persistence = real, browser-local, behind a PORT.** `DocumentRepository` (list / get / save / delete) is a port in `packages/core` (`persistence.ts`). The production adapter is **IndexedDB** (via `idb`); a **localStorage** adapter is the simple always-available fallback. Front-end-first but REAL — not frozen mock (ADR 0005). Swapping to a server later is an adapter change for the two things behind a port, the document body and the project list (`DocumentRepository`, `ProjectRepository`). Versions, takes, cuts, trash, saved lines and the crash backup are written straight to localStorage with a synchronous read-back check and sit behind no port; putting them behind one is the first unit of roadmap row T2 (ADR 0234).
  - **Versioned-save / 409-conflict recovery** (salvage substrate) was filed as a **server-era** concern. It is nearer than that: the same project open in two tabs of one browser overwrites silently today, with no lock and no check of `updatedAt` before a save. Scheduled as roadmap row T0 (ADR 0234).

## Consequences
- The walking skeleton persists across reloads and crashes; nothing is lost between the explicit checkpoints.
- Later phases attach features to the stable ids and MUST bring the re-anchoring matcher in the same step (ADR 0008) — flagged in `NOW.md`.
- The UI stays non-modal: "library vs editor" is a shown view, not a capability gate (ADR 0003).
- Storage is swappable for the document body and the project list: the same feature code runs over localStorage, IndexedDB, or a future server adapter. The other stores are not swappable yet (see the Decision).

## History
- 2026-09-23: amended by ADR 0236; the Status and a new bullet after the save model say that a shared project saves each change as it is made.
- 2026-09-17: the persistence bullet, its conflict line and the last consequence rewritten to what the code holds, after the code map `reference/where-the-studio-stands-for-sharing-2026-09-17.md` found the port covers two of seventeen storage modules and nothing coordinates two tabs (ADR 0234). Before, the bullet read "Swapping to a server later is an adapter change, not a feature rewrite", the conflict line called it "a **server-era** concern (the `apps/deewan` split / a real backend)", and the consequence read "Storage is swappable: the same feature code runs over localStorage, IndexedDB, or a future server adapter."
