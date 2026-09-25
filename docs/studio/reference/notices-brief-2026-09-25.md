# The studio's toasts: the audit and the pattern record

Written 2026-09-25 by the main session. The owner, the same day: "toasts behave weirdly and don't vanish, they seem very invented as well".

This is ADR 0237's class: a surface copies an established pattern, with its layout and words taken from published UI and UX sources, word for word. Read `docs/studio/decisions/0237-surfaces-copy-an-established-pattern.md` whole and `docs/studio/reference/patterns/TEMPLATE.md`. A separate agent is writing the records for comments, the right-click menu and version history. Do not touch those.

## What the main session found in the code

- One component, `apps/studio/src/shared/NoticeToast.tsx` (styles in `shared/noticeToast.css`), fed by `features/session/notice.ts` and the `notice` state in `features/session/StudioProvider.tsx`. It is rendered by `pages/editor/EditorPage.tsx`, `pages/library/LibraryPage.tsx` and `pages/library/TrashPage.tsx`.
- An `info` notice clears after 10 seconds (`NOTICE_WINDOW_MS`). An `error` and anything `sticky: true` never clear on their own. Eleven call sites set `sticky: true`, among them every delete's Undo (`grep -rn "sticky: true" apps/studio/src`, tests excluded).
- The editor stacks extra rows under the notice: one "Section removed" row with Undo for each removed section (`removals`), and "[n] more sections removed" beyond some count (`EditorPage.tsx` around line 5945).
- Each toast has an Undo or action button and a "✕" Dismiss. The stack is `role="status"` with `aria-live="polite"`.
- Other one-off notices exist outside it: `features/sharing/offlineNotice.ts`, and the canvas's own messages in `pages/editor/canvas/useProseCanvas.ts` and `ProseCanvas.tsx`. Find every place the studio shows a passing message. That includes `CommandPalette.tsx`, `StudioErrorBoundary.tsx`, `CutsTab.tsx`, `FindingsPanel.tsx` and the canvas keymap's messages.

## What to produce

1. **A record, `notices-that-pass.md`,** from TEMPLATE.md: the passing message at the edge of the screen that confirms an act or offers an undo, as the established design systems and the products define it. Read, and quote exactly, Material Design 3's Snackbar guidelines and its accessibility page, Carbon's notification pattern and toast, Atlassian's flag, GOV.UK's notification banner (for when a design system says not to use a toast at all), and Google Docs' own behaviour where its help pages describe it (the Undo after a delete or a move). Record:
   - where it appears on the screen, and in a right-to-left layout;
   - how many show at once, and what happens to one already showing when a new one comes (queue, replace or stack);
   - how long it stays, with and without an action, and what pauses the clock (the pointer over it, keyboard focus in it, a hidden tab);
   - whether it closes by itself and when it must not (errors, WCAG 2.2.1 Timing Adjustable, 2.2.4 Interruptions, 4.1.3 Status Messages);
   - the action (one only?), the words for Undo, the close button and its name;
   - what a failure uses instead of a toast;
   - the words and the look: size, the text on one or two lines, no icon or an icon.
   Where the studio differs for a reason an ADR or an owner ruling holds, add a Differences row naming it.
2. **The audit**, `notices-audit-2026-09-25.md`. List every passing message the studio shows, file by file with line numbers and its exact words. Beside each, write what the record says it should be: a toast, an inline message, a banner, a dialog, or nothing. Say which ones should never be sticky and which should stop being a toast. Cover the stacked "Section removed" rows. Say what the rebuild removes, and which frozen-list rows in `apps/studio/src/app/precedents.test.ts` it takes off.

## Working rules

- Write both files to `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/patterns-c3/`, headed with `**Provenance:** <your exact model name> · subagent · 2026-09-25`. Read-only on the repository: no edits, no commits, no browser, no dev server, no install. Read only the main checkout at `/Users/monzirbashir/Downloads/deewan-local`.
- Read `docs/studio/research/INDEX.md` before any web search, and reuse what is there. If WebSearch fails, fetch pages directly by their known addresses with WebFetch. Keep every page you use, with its address and the date read.
- Words are quoted exactly from their sources. Never write a word a source does not hold. Where a source gives no words, say "no words given". Where you cannot reach a page, say so and name it.
- Plain English, short sentences (`docs/studio/reference/ai-writing-signs.md`).
- Your final message: the first line is the exact model name your system prompt gives you. Then five lines: where a toast shows, how many at once, how long, what never becomes a toast, and the file paths.
