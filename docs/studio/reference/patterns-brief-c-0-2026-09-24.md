# C-0 — the capture format and the guard that makes a surface copy it: the pinned brief

_Kept as it was pinned. The same day the owner corrected ADR 0237's first, literal wording (a capture of each product's own screen, seen first-hand) to its current one (a record of an established pattern from published UI and UX sources), and the main session renamed the guard's captures to pattern records, the folder to `reference/patterns/` and the head to Pattern, Sources and Date; the ADR is now `decisions/0237-surfaces-copy-an-established-pattern.md`._

Written 2026-09-24 by the main session for ADR 0237 (read it whole first: `docs/studio/decisions/0237-surfaces-copy-a-first-hand-capture.md`). The owner: "i shouldn't be telling you in every small thing you build not to invent solve thid from its roots". The builder builds from ADR 0237, this file, and the existing guard `apps/studio/src/app/precedents.test.ts` with its ADR 0046 addendum, and nothing else.

## The form

1. **The capture format.** `docs/studio/reference/captures/TEMPLATE.md`: the head (Product; Place, the address or menu path; Seen, how it was seen: by the session in a browser, by the owner, or a screenshot on the product's own help page with that page's address; Date), then an ordered Elements table (`#`, Kind, Words, Does), then Steps (from one screen to the next), then a Differences table (Element, Studio's words, Reason, Ruling). Plain words, short. Check how `records-reachability.test.ts` and `reference/INDEX.md` treat a new folder under `reference/`, and make a capture reachable the way that guard wants (a row per file, or one row for the folder if the guard's own rules allow it); say which in the report.
2. **The guard, in `precedents.test.ts`,** keeping its census, exceptions and suffix-net sweep, and adding:
   - A surface in a new `CAPTURED` census cites `reference/captures/<name>.md` in its `Precedent:` line. The capture must exist and carry the four head facts, each non-empty.
   - Every piece of visible text in that surface file appears in its capture's Elements (the Words column) or its Differences (the Studio's words column), or the test fails naming the file and the words. Visible text means: JSX text; the attributes `aria-label`, `title`, `placeholder`, `alt`; string literals directly inside JSX expression containers, including both arms of a conditional; string literals passed to `infoNotice(` and `errorNotice(`. Parse with the TypeScript compiler API, as `standingProse.test.ts` does. Compare after collapsing whitespace; a template literal's `${…}` part matches a bracketed placeholder in the capture (`We sent a 6-digit code to [address].`). Exact words otherwise.
   - A frozen `LEGACY` list of surfaces whose precedent is not yet captured, each row naming the unit that will capture it (ADR 0237's C-2 for `pages/account/SignInWindow.tsx`, `pages/account/AccountWindow.tsx`, `pages/account/NotificationsWindow.tsx`, `features/account/react/AccountCorner.tsx`; ADR 0236's S-12 to S-16 for `pages/share/ShareWindow.tsx`, `pages/share/NoAccessWindow.tsx`, the shared-project parts of the library and editor; and "not yet scheduled" for every other existing surface in today's census and exceptions). A ceiling constant equal to the list's length at creation, with a comment that it is lowered when a row leaves and never raised; a list longer than the ceiling fails. A surface that is in neither `CAPTURED` nor `LEGACY` fails with instructions naming ADR 0237.
   - A row in `LEGACY` whose file already cites a capture fails as stale (ADR 0046's own mechanic).
   - The existing rule that a `Precedent:` line may cite `research/` or an ADR stays only for `LEGACY` rows.
3. **Prove it by breaking it, three ways,** and say each in the report: a surface in `CAPTURED` with a word its capture lacks fails naming the word; a capture missing one head fact fails; `LEGACY` over the ceiling fails. Use in-memory or temporary fixtures in the test, never a fake surface left in `src`.
4. **The header comment** of `precedents.test.ts` states the new rule and its limit in plain words (it proves every word traces to a capture; it cannot prove the capture true or the order kept; the main session's look in a browser does that).

## The proof

`pnpm -r typecheck`, `pnpm --filter @katib/studio lint`, and `pnpm --filter @katib/studio test` alone, to a log with its exit code read; the three breaks shown failing once, then restored.

## How to work

- Codebase idiom first: copy the existing guards' shape. No research expeditions.
- No browser, no dev server, no deploy, no git commit, no package install. Do not edit ADRs, NOW, LOG, roadmap or HANDOFF; the main session owns them. You may add `docs/studio/reference/captures/TEMPLATE.md` and the index row it needs.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/c0-progress.md` current.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; the `LEGACY` list and its ceiling; the three breaks; the exit codes.
