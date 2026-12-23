# ADR 0014 — Editor engine: ProseMirror core, staged behind a preview toggle

**Status:** accepted (build order step 1 after ADR 0013). All four stages are done; stage 4 landed 2026-08-12 and this file said otherwise until 2026-09-11.

## Decision

_Rewritten 2026-09-11 to the current state (ADR 0221 rule 3); the path here is in the staging table below._

The manuscript canvas moves from N per-section `<textarea>`s to ONE model-backed editable document built on **ProseMirror core** (`prosemirror-model/state/view/keymap/commands/history` only — no wrapper framework). Schema: `doc → title, section+`; `section {id, role} → heading, paragraph+`. Section ids live as node attrs so the binder, anchors, takes, and persistence keep working unchanged.

Why ProseMirror over TipTap/Lexical: lean dependency surface (fits the local-first repo), the most battle-tested model layer in existence, full schema/keymap control (we need real bidi runs and custom section semantics), and no wrapper lock-in. TipTap is ProseMirror plus a dependency tree we'd own forever; Lexical is younger and React-couples the model.

## Staging (each stage verified + committed; the app ships at every commit)
1. ✅ **DONE** — **Foundation (behind View ▸ "New editor (preview)", default off):** schema + bidirectional sync (PM doc ⇄ StudioDocument sections, id-preserving) through the EXISTING provider actions; typing, headings, save/dirty/crash-backup work in preview.
2. ✅ **DONE** — **Parity slices:** find & replace as inline decorations · section add/remove/reorder as PM transactions (binder drag included) · lenses (focus = decoration-based dim at paragraph level, skim) · threads/takes chips · placeholders/eyebrow rules · scroll-spy + selection from PM selection · Arabic/mixed-direction runs (per-paragraph dir attrs).
3. ✅ **DONE** — **Undo unification:** inside the canvas, ⌘Z routes to prosemirror-history (text-grain undo); provider `undoStack` keeps covering non-canvas mutations. One visible undo model to the writer; the provider records PM-sourced edits WITHOUT double-stacking (a `record:false` path); the words a studio act changes are a step of both. Also in this stage: incremental section-level sync-in (the caret survives an outside change) and File ▸ Rename in the preview canvas. **As built** — see "Stage 3 as built" below.
4. ✅ **DONE** (2026-08-12, `58519ab1` "make ProseMirror the only canvas") — **The swap:** preview became the only canvas. The View toggle went, `Manuscript.tsx` and `SectionBlock.tsx` were deleted, and caret-driven focus replaced section-level dim. `useAutoGrow` survives only for the Inspector and the material reader's own textareas, which were never part of the manuscript stack. _(This row read "NEXT, and now unblocked" until 2026-09-11; the stage landed the same day the ADR was written and the row was never turned over. Found by the records audit of 2026-09-10 and settled by `git log`, not by the owner: no divergence, a record that went stale.)_


## Stage 3 as built (the undo model, decided and recorded)
_Rewritten 2026-12-23 to the current state (ADR 0221 rule 3). Until then a studio step's words were kept out of the canvas's history, and an act on the section just typed in lost that typing for undo._

**One visible undo, kept in two ledgers, read as one timeline.** A single stack was considered and rejected in both directions:

- *Everything in prosemirror-history* fails on the moves that carry state the document does not hold. Filing a take changes no words at all, and undoing a take SWAP must put back the section's body **and** the alternate that was filed in its place — undo the words alone and a take is silently lost, which the Charter forbids.
- *Everything in the provider stack* fails the writer: whole-document snapshots undo a paragraph at a time and drop the caret. Inside writing, undo has to work at text grain.

So the canvas keeps its own history for what is typed in it (`record: false` stops the provider double-stacking those), the provider stack keeps every studio act (take swap/add/remove/restore, Replace all, an Arabic operation, version restore, cut restore, remove, add and reorder a section, reel marks, status, materials), and **⌘Z always takes back the last thing that happened, whichever ledger holds it.**

**The words an act changes are a step of the canvas's history too.** The act lands on the page as it is made, in one step of its own (`CanvasHistory.land`; in a shared project through `LiveStorage.write`), and the provider's step holds the rest of it: the takes, the cuts, the project. Undo takes the words back from the canvas's history, with the caret, and the rest from the snapshot; Redo mirrors it. The typing under the act is then on the page it was made on, so it comes back whole. A change with no undo step of its own (another tab's, another person's, a new language) stays out of the history (`addToHistory: false`), and the history moves its steps past it. A step whose words such a change replaced is dropped (the source of `prosemirror-history` 1.5.0; its author on a step dropped the same way, discuss.prosemirror.net/t/4246, read 2026-12-23), which is why an act may not be one.

The order is kept without a clock: every provider step remembers where the canvas stood before it and after it (`features/session/undoRoute.ts`, with the walkthrough in its tests). `canUndo`/`canRedo` answer for both ledgers, so the Edit menu's greying is honest, and the canvas does not bind `Mod-z` itself — the chord goes through the app's command registry like every other shortcut.

**A patch replaces only the words that differ** (`pages/editor/canvas/patch.ts`). The history holds those words and not a copy of the section, and in a shared project the words someone else types between them are left alone: undo there is this person's own (ADR 0236 §4).

Known bounds:

- Undo goes back 100 to 120 steps, the canvas's cap, over both ledgers. The steps let go are counted, so the order holds past the cap, and a studio step older than them goes with them.
- In a shared project, words another person typed inside the very words an act replaced go when that act is undone. A section moved there moves on the server, as a removal and an insertion, so typing done in it before the move can no longer be undone.

## Consequences
- Cross-section selection, inline find highlights, true bidi, and block-level anchors (takes/cuts/markers per paragraph) become possible; the per-field focus-outline problem dies structurally.
- The per-section textarea code was deleted at stage 4 (planned obsolescence, not drift), and `autoGrow` stayed only where a real textarea still lives.
- Stage 4 was a subtraction, not a build: the default flipped, the textarea stack went, the View toggle went. Everything the toggle switched between — rename, find, undo, lenses, section tools — already ran through one seam.
