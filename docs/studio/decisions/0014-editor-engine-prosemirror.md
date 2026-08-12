# ADR 0014 — Editor engine: ProseMirror core, staged behind a preview toggle

**Status:** accepted (build order step 1 after ADR 0013).

## Decision
The manuscript canvas moves from N per-section `<textarea>`s to ONE model-backed editable document built on **ProseMirror core** (`prosemirror-model/state/view/keymap/commands/history` only — no wrapper framework). Schema: `doc → title, section+`; `section {id, role} → heading, paragraph+`. Section ids live as node attrs so the binder, anchors, takes, and persistence keep working unchanged.

Why ProseMirror over TipTap/Lexical: lean dependency surface (fits the local-first repo), the most battle-tested model layer in existence, full schema/keymap control (we need real bidi runs and custom section semantics), and no wrapper lock-in. TipTap is ProseMirror plus a dependency tree we'd own forever; Lexical is younger and React-couples the model.

## Staging (each stage verified + committed; the app ships at every commit)
1. ✅ **DONE** — **Foundation (behind View ▸ "New editor (preview)", default off):** schema + bidirectional sync (PM doc ⇄ StudioDocument sections, id-preserving) through the EXISTING provider actions; typing, headings, save/dirty/crash-backup work in preview.
2. ✅ **DONE** — **Parity slices:** find & replace as inline decorations · section add/remove/reorder as PM transactions (binder drag included) · lenses (focus = decoration-based dim at paragraph level, skim) · threads/takes chips · placeholders/eyebrow rules · scroll-spy + selection from PM selection · Arabic/mixed-direction runs (per-paragraph dir attrs).
3. ✅ **DONE** — **Undo unification:** inside the canvas, ⌘Z routes to prosemirror-history (text-grain undo); provider `undoStack` keeps covering non-canvas mutations. One visible undo model to the writer; the provider records PM-sourced edits WITHOUT double-stacking (a `record:false` path). Also in this stage: incremental section-level sync-in (the caret survives an outside change) and File ▸ Rename in the preview canvas. **As built** — see "Stage 3 as built" below.
4. ⬜ **NEXT, and now unblocked** — **The swap:** preview becomes the only canvas; the textarea stack and its auto-grow plumbing are deleted; acceptance = zero visible regression, then caret-driven focus dim replaces section-level dim.

## Stage 3 as built (the undo model, decided and recorded)
**One visible undo, kept in two ledgers, read as one timeline.** A single stack was considered and rejected in both directions:

- *Everything in prosemirror-history* fails on the moves that carry state the document does not hold. Filing a take changes no words at all, and undoing a take SWAP must put back the section's body **and** the alternate that was filed in its place — undo the words alone and a take is silently lost, which the Charter forbids.
- *Everything in the provider stack* fails the writer: whole-document snapshots undo a paragraph at a time and drop the caret. Inside writing, undo has to work at text grain.

So the canvas keeps its own history for what is typed in it (`record: false` through `applyEdit`/`commitEdit` stops the provider double-stacking those), the provider stack keeps every move that does not pass through the canvas (take swap/add/remove/restore, version restore, cut restore, remove-section via ×, add/reorder, reel marks, status, materials), and **⌘Z always takes back the last thing that happened, whichever ledger holds it.**

The order is kept without a clock: every provider step remembers the canvas's undo DEPTH at the moment it landed, and changes arriving from outside are applied to the page with `addToHistory: false`, so that depth only ever grows when the writer edits inside the canvas. Comparing the two numbers interleaves the ledgers exactly (`features/session/undoRoute.ts`, with the walkthrough in its tests). `canUndo`/`canRedo` answer for both ledgers, so the Edit menu's greying is honest, and the canvas no longer binds `Mod-z` locally — the chord goes through the app's command registry like every other shortcut, so there is one route and one menu row.

Known bound: prosemirror-history caps at 100 events, so past that its depth stops growing and a provider step can read as the same age as older typing. The cost is an unexpected ORDER in a 100-edit run, never a lost edit.

## Consequences
- Cross-section selection, inline find highlights, true bidi, and block-level anchors (takes/cuts/markers per paragraph) become possible; the per-field focus-outline problem dies structurally.
- The `autoGrow` module and per-section textarea code are deleted at stage 4 (planned obsolescence, not drift).
- Stage 4 is now a subtraction, not a build: flip the default, delete the textarea stack + `autoGrow`, drop the View toggle. Everything the toggle switched between — rename, find, undo, lenses, section tools — already runs through one seam.
