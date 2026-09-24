# C-1 — pattern records for the account setup: the pinned brief

Written 2026-09-24 by the main session for ADR 0237 (read it whole first: `docs/studio/decisions/0237-surfaces-copy-an-established-pattern.md`), row T1. The owner: "you can get the layouts from anywebsites that's concerend with ui and ux you don't have to visit the same website and go through the steps, the thing is you don't invent and stand on shoulders of giants". The builder writes from published sources and from the files named here, and nothing else.

## What the records are for

The studio's account setup (sign-in, the first-time step, the account menu, account settings, notification settings) was built from guesses and will be rebuilt (C-2) to copy these records word for word. The studio works signed out; a writer meets sign-in only when they share a project, open a shared project's link, or press "Sign in" at the top right of the library or the editor. Sign-in is by a six-digit code sent by email (five minutes, three tries) or by Google.

## The records

Write each from `docs/studio/reference/patterns/TEMPLATE.md` into `docs/studio/reference/patterns/`, one file each, every part filled:

1. `sign-in-with-an-emailed-code.md`: the email step, the code step (the words that say where the code went, the field, the button, a new code, a different address), the wrong-code and expired-code messages, and success.
2. `sign-in-with-google.md`: the button's words, mark and place beside the email path, from Google's own branding guidelines for its sign-in button.
3. `sign-in-when-an-app-works-signed-out.md`: where sign-in appears when an app is usable without an account and asks for one at an action (sharing, opening a shared link): a page of its own or a dialog over the app, its heading and words.
4. `first-time-name.md`: whether and how a product asks a new account for its name after the first sign-in.
5. `account-menu.md`: the menu under the person's picture or initial at the top right: what heads it, its items, their order and words, sign-out.
6. `account-settings.md`: the name, the email, downloading one's data, deleting the account with its confirmation.
7. `notification-settings.md`: choosing which emails about comments a person gets.

## Sources

- Read `docs/studio/research/INDEX.md` first (ADR 0222 §4) and use what is there.
- Then published UI and UX sources: design systems' pattern pages (GOV.UK Design System, Material, Apple's Human Interface Guidelines, Atlassian, Shopify Polaris, IBM Carbon), galleries of real products' screens (Mobbin, Page Flows and their like, where pages are readable without an account), UX research (Nielsen Norman Group, Baymard), and products' own help pages that show their screens. Web search and fetch are allowed.
- Four first screens the main session saw itself on 2026-09-24 are sources too: `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/captures/` (Notion's and Slack's email-first sign-in, Linear's list of ways in, Figma's Google-first sign-in). Cite them as "seen by the session, 2026-09-24" with the address in each file.
- Every element's words come from a source. Where two sources agree, follow them; where they differ, say which the record follows and why (the most common form across the sources, or the one closest to the studio's case: a code by email, an app usable signed out). An element no source gives is left out; never fill a gap with a guess, and never write a word because it sounds right.
- The Differences table stays empty: the studio's own reasons to differ are the main session's to add.

## Also

- Add one row per record under the Pattern heading of `docs/studio/reference/INDEX.md`, as `TEMPLATE.md`'s row is written.
- A new research entry is not required; if a source teaches something about how sign-in works underneath rather than what it shows, add it to `research/` in the corpus's own form with one provenance line (ADR 0222 §4).
- Check each record's words against `docs/studio/reference/ai-writing-signs.md` only for your own prose in the Does and Steps columns; the Words column is the sources' words, copied exactly.

## How to work

- No browser, no dev server, no deploy, no git commit, no package install. Touch only `docs/studio/reference/patterns/`, the INDEX rows, and `docs/studio/research/` if point 2 of "Also" applies.
- Write as you go: each record as soon as it is ready, and keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/c1-progress.md` current.
- Your report: the first line is the exact model name your system prompt gives you; each record with its sources; each place the sources differed and which way the record went; anything no source settled.
