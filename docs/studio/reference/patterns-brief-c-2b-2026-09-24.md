# C-2, second pass — the words for failures, the notification line, Google's mark: the pinned brief

Written 2026-09-24 by the main session for ADR 0237's unit C-2, after checking the first pass in a browser. The first pass is uncommitted in the tree; build on it. Build from this file, ADR 0237 and the records it names, and nothing else. The same rule holds: no element or word that a record does not give.

1. **Failures show their record's words.** Every failure the first pass left silent (a code that could not be sent, a network failure, Google refusing, a name, address, notification choice or export the server could not take, and any other action whose failure is the service's and not the person's) shows, where the failed action is, the two elements of `docs/studio/reference/patterns/a-problem-with-the-service.md`: "Sorry, there is a problem with the service" and "Try again later.", in the studio's error style and linked to the control the way the other errors are. Add the record to each affected window's `Precedent:` line. The person's own mistakes keep their own records' words (an empty field, a wrong code and the rest).
2. **The notification line.** Under "Comments for you", show row 6 of `notification-settings.md` in its Differences words: "You'll be notified about @mentions and comments involving you."
3. **Google's mark.** "Continue with Google" carries Google's own four-colour "G" mark, as `sign-in-with-google.md` and Google's branding guidelines require (https://developers.google.com/identity/branding-guidelines). Use the mark exactly as Google publishes it, fetched once from Google's own page or its official download; do not draw your own. If you cannot fetch Google's own asset, stop and report instead. The mark is decorative beside the words (`aria-hidden`), and the button's words are unchanged.
4. Tests for each; the guard green with every word traced.

## The proof

`pnpm -r typecheck`, `pnpm --filter @katib/studio lint`, `build`, `run size`, and `pnpm --filter @katib/studio test` alone, each to a log with its exit code read.

## How to work

- No browser, no dev server (one runs on port 5175 for the main session; leave it), no deploy, no git commit, no package install. Touch only `apps/studio`. Do not edit anything under `docs/`.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; where each failure's words now show; where the mark came from; the exit codes.
