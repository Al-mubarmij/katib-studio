# ADR 0014 — Editor engine: ProseMirror core, staged behind a preview toggle

**Status:** accepted (build order step 1 after ADR 0013).

## Decision
The manuscript canvas moves from N per-section `<textarea>`s to ONE model-backed editable document built on **ProseMirror core** (`prosemirror-model/state/view/keymap/commands/history` only — no wrapper framework). Schema: `doc → title, section+`; `section {id, role} → heading, paragraph+`. Section ids live as node attrs so the binder, anchors, takes, and persistence keep working unchanged.

Why ProseMirror over TipTap/Lexical: lean dependency surface (fits the local-first repo), the most battle-tested model layer in existence, full schema/keymap control (we need real bidi runs and custom section semantics), and no wrapper lock-in. TipTap is ProseMirror plus a dependency tree we'd own forever; Lexical is younger and React-couples the model.

## Staging (each stage verified + committed; the app ships at every commit)
1. **Foundation (behind View ▸ "New editor (preview)", default off):** schema + bidirectional sync (PM doc ⇄ StudioDocument sections, id-preserving) through the EXISTING provider actions; typing, headings, save/dirty/crash-backup work in preview.
2. **Parity slices:** find & replace as inline decorations · section add/remove/reorder as PM transactions (binder drag included) · lenses (focus = decoration-based dim at paragraph level, skim) · threads/takes chips · placeholders/eyebrow rules · scroll-spy + selection from PM selection · Arabic/mixed-direction runs (per-paragraph dir attrs).
3. **Undo unification:** inside the canvas, ⌘Z routes to prosemirror-history (text-grain undo); provider `undoStack` keeps covering non-canvas mutations. One visible undo model to the writer; the provider records PM-sourced edits WITHOUT double-stacking (a `record:false` path).
4. **The swap:** preview becomes the only canvas; the textarea stack and its auto-grow plumbing are deleted; acceptance = zero visible regression, then caret-driven focus dim replaces section-level dim.

## Consequences
- Cross-section selection, inline find highlights, true bidi, and block-level anchors (takes/cuts/markers per paragraph) become possible; the per-field focus-outline problem dies structurally.
- The `autoGrow` module and per-section textarea code are deleted at stage 4 (planned obsolescence, not drift).
