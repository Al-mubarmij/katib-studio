# Editor interaction findings — 2026-08-15

**Status:** Evidence record from a fresh-browser stress-test session plus a read-only code investigation. This is not a rewrite of ADR 0019, NOW.md, or the Feature Register — it exists to hand the already-authorized comment correction (see `NOW.md` Stop boundary, ADR 0019 "Required follow-up interaction gate") a real starting point in the code, and to record one new, unconfirmed finding for the next session to verify.

> **Both findings are now resolved (2026-08-15).** Finding A (comment entry point) was corrected: a visible selection-driven "Add comment" button (`SelectionCommentBar.tsx`) now routes to the existing `edit.addComment` command, accepted by a fresh-browser walkthrough in English and Arabic. Finding B (Return in a section body) was confirmed a testing-tool artifact, not a product bug: a genuine `Enter` on a real `EditorView` (DOM-level test, and a live dispatch on the running editor) splits the paragraph correctly, while the browser test-driver's synthetic keys did not reach the editor. See `NOW.md`, `HANDOFF.md`, and `roadmap.md` for the authoritative current state; the sections below are preserved as the original evidence.

## Audited checkpoint

- Branch: `main`
- Commit: `37c7be0c57f91666a35860af49dd456217725c4f`
- Method: a full "Long video" document was written end-to-end in the running Studio (`pnpm --filter @katib/studio dev`) and driven through every writer-facing feature via a real browser — Sections, Threads, Promises, Held Beats, Materials with coarse and exact links, durable range comments, Takes, History/version comparison, Find & Replace, all four lenses, bounded import, Duplicate/Trash/Restore, and export. Two interaction issues surfaced during ordinary use, not targeted bug-hunting.

## Finding A — comment entry point has no code to repurpose (feeds the already-authorized ADR 0019 correction)

This confirms the gap already recorded in `NOW.md` and ADR 0019 ("Required follow-up interaction gate"): selecting manuscript text produces no visible feedback and no contextual action. The only way in is the Edit menu's "Add comment" or `Mod+Alt+M`. Once invoked, the rest of the flow (Inspector composition, open/resolved state, Findings) works correctly — the gap is specifically the missing entry point, not the underlying model.

What's new here is exactly where the seam is, for whoever picks up the correction:

- **Command registration** — `apps/studio/src/app/commands.ts:348-356`. This is the single registry seam (ADR 0013) that the Edit menu, `Mod+Alt+M`, and the command palette all read:
  ```ts
  {
    id: 'edit.addComment',
    label: 'Add comment',
    menu: ['Edit'],
    group: 'comments',
    shortcut: 'Mod+Alt+M',
    enabled: (c) => inEditor(c) && c.editor?.canAddComment === true,
    run: (c) => c.editor?.addComment?.(),
  }
  ```
- **Selection → enabled state** — `apps/studio/src/pages/editor/EditorPage.tsx:1079-1082` sets `canAddComment` from the canvas's live selection callback; `apps/studio/src/pages/editor/canvas/useProseCanvas.ts:287-300` (`readCanvasBodySelection`) is what decides a selection is valid — non-empty, both ends in `paragraph` nodes of the same section, grapheme-aligned (this already implements ADR 0019 §2–3's anchor rule).
- **Where composition opens** — `openCommentComposer` in `EditorPage.tsx:796-806` just opens the Inspector panel; it does not spawn anything at the selection point.
- **No floating/contextual selection toolbar exists anywhere in the codebase to wire up.** Searched `apps/studio/src` and `packages/*` for toolbar/bubble-menu/floating-menu/selection-menu/context-menu — the only matches are the fixed top `EditorToolbar` (title/save/back), the Library page's sort/filter bar, and the per-section hover tool row in `apps/studio/src/pages/editor/canvas/sectionTools.ts` (add-after/remove/Reel/Takes chips, pinned to the section heading — not selection-driven). **A compliant fix has to build a new component**, not repurpose a dormant one.

ADR 0019's "Required follow-up interaction gate" (already in the repo) explicitly requires that a contextual action, the Edit menu, the palette, and the shortcut all converge on the same `edit.addComment` state — so the new component should call the existing command, not open a second path.

## Finding B — Return inside a section body did not start a new paragraph (new, confidence: needs live verification)

While drafting section bodies, typing a sentence, pressing Return, and typing a second sentence produced no line break and no space — the second sentence ran directly into the first (`"...five stories tall.The tank belonged..."`). This happened twice before the pattern was clear, and was worked around by writing each section as one continuous paragraph.

**This is surprising given what the code says should happen**, and the discrepancy itself is the finding:

- `apps/studio/src/pages/editor/canvas/schema.ts:53` — a section's content model is `heading paragraph+`, i.e. multiple paragraphs are explicitly allowed, not a bug to fix in the schema.
- `apps/studio/src/pages/editor/canvas/keymap.ts:48-57` (`enterMovesOn`) only intercepts Enter when the selection is inside `title` or `heading`; inside a `paragraph` it returns `false` and the event falls through to `prosemirror-commands`' `baseKeymap`, whose `Enter` runs `splitBlock`.
- This exact path has passing unit tests — `keymap.test.ts:93-110` — asserting Enter inside body prose starts a new paragraph, not a new section.

So at the command level, Return should work. Two explanations are open, and the next session should check both before assuming which:

1. **A real integration bug** somewhere in the round-trip that pushes an edit out to the app and patches it back into the live view — `useProseCanvas.ts:409-439` (`dispatchTransaction → proseToSections → onChange` → provider → patched back in via the effect at `:470-482`) or `patch.ts`. No normalization bug was found on a read-through of `editSection`/`updateSection` (`StudioProvider.tsx:1642-1665`, `packages/core/src/document.ts:758-774` — both copy `body` through verbatim), but that was inspection, not a live repro against the code.
2. **A testing-tool artifact.** This session's browser automation needed `Tab` instead of `Enter` to commit two other inline inputs (the Thread-name field and, initially, nothing at all on the first attempt) earlier in the same session — i.e. synthetic `Return` keydown events were not reliably reaching this particular app's listeners throughout the session, not only in the section body. It is possible the same automation quirk, not a product regression, produced this symptom.

**No existing test distinguishes these two.** `keymap.test.ts` calls `enterMovesOn`/`splitBlock` as pure commands, never through a real `EditorView`; `canvas.dom.test.ts` only dispatches real DOM key events for `Mod+Z` (lines 293, 425, 460, 469-476), not bare `Enter`. The concrete next step is a DOM-level test that mounts a live `EditorView` with the full `canvasPlugins()` stack, dispatches a genuine `Enter` keydown inside a section body, and asserts two `paragraph` nodes exist. If that test passes, the bug is almost certainly in the automation tooling used this session, not the product, and this finding should be closed with no code change. If it fails, the round-trip in `useProseCanvas.ts` is the place to look next.

## What this unblocks

- The comment correction already authorized in `NOW.md`'s Stop boundary can start directly from Finding A's file list instead of re-discovering the registry seam.
- Finding B is not yet actionable as a fix — it needs the DOM-level test above to confirm whether there is anything to fix at all.
