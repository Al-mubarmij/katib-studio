# Fix, second pass — focus between steps, the primary button, the Share window on Docs' two views: the pinned brief

Written 2026-09-24 by the main session for roadmap row T1 (ADR 0236), after checking the first pass (`shared-projects-brief-windows-fix-2026-09-24.md`, uncommitted in the tree) in a real browser. The first pass stays; this builds on it in the same tree. The owner, on the live sign-in: "the ui is very weird of the sign in, and there's no button after wirting the code, things look highly invented". The builder builds from this file and the first brief, and nothing else.

## What the browser showed

1. **Focus drops to the page between steps.** After Continue (email → code), after the code (→ "Your name"), and after "Delete account" in Account (→ the confirm field), `document.activeElement` is `<body>`: the writer has to click into the new field. The WAI-ARIA dialog pattern the studio's windows follow says focus never falls out of an open dialog.
2. **The primary action does not read as primary.** `.ed-control--accent` is accent-coloured text on a transparent control with the grey control border. Notion's, Figma's and Google Docs' own primary in these windows (Continue, Sign in, Send, Done) is a filled button. The studio already has its filled primary: the library's "New project" (`.library__new` in `pages/library/library.css`: `1px solid var(--w-accent-nile)` border, `var(--w-accent-nile-tint)` background, `var(--w-ink-primary)` text, its own hover).
3. **The Share window shows every part at once.** "Notify people", the note and a small Send sit under the field whether or not anyone has been typed, and there is no Done. Google Docs' own share dialog has two views: before anyone is added, the field, "People with access", "General access", and a footer with "Copy link" at the start and "Done" at the end; once someone is being added, the view becomes the field with its role, "Notify people", the message (shown only while Notify people is ticked), and a footer with "Cancel" and "Send" at the end, the rest hidden until Cancel or Send.

## The form

1. **Focus follows the step,** in every window with steps: Sign in (the code field on the code step, the name field on the name step, the email field after "Use a different email"); Account (the confirm field after "Delete account", and back to the "Delete account" link after Cancel); Share (the field keeps the caret into the invite view; after Cancel, the field; after Send, the field); any confirm-in-place a window uses (`useInlineConfirm`): check that it already moves focus, and copy what it does. Use the codebase's own idiom for moving focus (grep for how the studio focuses a revealed field, e.g. Version history's "Name this draft", and `focusableWithin`). A test for each.
2. **`.ed-control--primary`,** in `app/controls.css` beside `--accent`: the library's "New project" treatment above (the same tokens, the same hover), medium weight. Disabled, it falls back to the base control's disabled look (outlined, faint ink), so the button visibly wakes up when it can be pressed. Say in its comment that it is the one filled action a window has, and where the treatment comes from. Use it for the one primary action in each window: Sign in's Continue, Sign in and the name step's Continue; Account's Save; You need access's Request access; Share's Done and Send. Nowhere else in this pass. The confirm step's "Delete account" stays the base control (the studio's danger-confirm idiom has no filled or red button; do not add one). Check `colorContrast.test.ts`, `patterns.test.ts`, `typeSystem.test.ts` and `pressStates.test.ts` for what a new modifier needs, and satisfy them.
3. **Share, on Docs' two views** (`pages/share/ShareWindow.tsx`, `features/sharing/sharing.css`), for the owner and editors:
   - **The first view:** the first-time line ("Sharing moves this project…") where it is; the address field, full width, alone; the requests for access and "People with access" and "General access" as now; the footer, one row: "Copy link" (base control) at the start, "Done" (primary) at the end, which closes the window.
   - **The invite view,** from the first non-space character in the field (Notion's own share field opens its invite view on typing) until the field is empty again, Cancel, or Send: the field with the role select beside it; "Notify people"; the note field, shown only while Notify people is ticked; the footer, end-aligned: "Cancel" (base control) then "Send" (primary). The requests, people and general access are hidden in this view. Cancel empties the field and returns to the first view. Send does what it does now, then returns to the first view.
   - **A commenter or a viewer:** no field; the people and the access as now; the footer: "Copy link" at the start and "Done" at the end.
   - Keep every behaviour S-5 and S-8 built (the move to the server on the first act that needs it, ownership transfer, Stop sharing, Leave, requests) and every test's intent; update tests for the two views and add: the first view has Done and no Send; typing opens the invite view; unticking Notify hides the note; Cancel returns; Done closes.
   - Keep the precedent comment true: it names Google Docs' share dialog; add the two views to it.
4. **Strings:** new ones are "Done" and "Cancel" only (check `vocabulary.test.ts`). Every other string stays.

## The proof

The tests named above, and the first pass's tests, green. `pnpm -r typecheck`, `pnpm --filter @katib/studio lint`, `build`, `run size`, and `pnpm --filter @katib/studio test` alone, each to a log with its exit code read. If a size row moves past its limit, stop and report the number; do not raise a limit. The main session checks the result in a real browser before it lands.

## How to work

- **Codebase idiom first.** No research expeditions.
- No browser, no dev server, no deploy, no git commit, no package install. A dev server on port 5175 is running for the main session; leave it alone.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/windows-fix-2-progress.md` current after each step.
- Writes under `apps/studio` trigger a PostToolUse hook that runs the a11y guards; if it reports a failure, fix it.
- Your report: the first line is the exact model name your system prompt gives you; what changed for each of the three; each string added; the exit codes.
