# Every journey, end to end, against the precedent's whole journey

Written 2026-09-25 by the main session. The owner, the same day:

> "when you share the project via email to someone, they open their email to open the link and they get asked to sign in and again open their email and get the otp and then enter their name then see the project, this also seem invented and not practical, don't patch and don't invent you ground things end to end wtf are you doin"

## What went wrong

ADR 0237's pattern records (`docs/studio/reference/patterns/`) were written per screen: the invitation email, sign-in, the emailed code, the first-time name. Each screen copied a source. The journey they add up to (invitation email, link, sign-in, back to the inbox for a code, type it, type a name, then the project) exists in no product. A grounding that stops at the screen cannot see the second trip to the inbox. Your job is to ground the journeys, the whole path from the first touch to the work, so that no screen is built again without its journey.

Read `docs/studio/decisions/0237-surfaces-copy-an-established-pattern.md` and `docs/studio/decisions/0236-shared-projects-on-the-server.md` whole, then the pattern records their journeys use. Read `docs/studio/reference/shared-projects-grounding-2026-09-23.md` and `docs/studio/research/team-sharing-in-docs-figma-notion.md`, which may already hold part of this.

## The journeys

For each one, ground the precedent's whole path: every step, every email, every screen, and every word the person meets, from the first touch to working in the thing. Google Docs is the primary product, as ADR 0236 names it. Figma, Notion and Dropbox are the cross-checks, plus any product whose invite path is shorter and is documented. Count the steps and the emails. Then read the studio's path from the code (`apps/studio/src/features/account/`, `features/sharing/`, `pages/share/`, `pages/account/`, `apps/share/src/` including its emails), and count the same. Write the difference step by step.

1. **Invited by email:** with no account yet; with an account but signed out; already signed in on this device; on a phone; the invitation forwarded to someone else; the invitation opened long after it was sent. Settle, from the precedents and their security pages, whether and how an invitation's link may sign its invitee in or carry them past a second email. Docs' visitor sharing sends a PIN to a non-Google address; find what it asks and when. Find what Figma, Notion, Dropbox and Slack do, and what Better Auth 1.7.5 (the studio's sign-in library) supports for it (magic link, one-time token), from its own documentation.
2. **Opening a link** a project's general access allows, with and without an account (S-13's anonymous visitor).
3. **Asking for access,** and the owner answering, from the email and from the studio.
4. **Sharing for the first time,** from a writer who has never signed in.
5. **Signing in on a second device,** signing out, and switching accounts.
6. **A comment's round:** a comment, a reply and a mention; the email; opening it from the email; resolving.
7. **Leaving, removing someone, transferring ownership, deleting a shared project, deleting an account:** what each person meets, and what email, if any, arrives.
8. **A new writer's first visit:** from the site to the app to the first project of each type, and coming back the next day.
9. **Handing off:** the package for the next person, the reader's link, and their notes coming back.

Where the studio's own limits change a path, name them plainly. "Continue with Google" is off until the owner makes the Google keys (open question A27, `docs/studio/open-questions/A-waiting-on-the-owner.md`). Say what the journey is with Google and without it.

## What to return

Write as you go to `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/journeys-2026-09-25.md`, headed `**Provenance:** <your exact model name> · subagent · 2026-09-25`. For each journey:

- the precedent's path, as numbered steps with its words quoted and its source (address and date read);
- the studio's path, as numbered steps, each with the file and line that makes it;
- the difference, step by step;
- the path the studio should take, copied from the precedent, with what changes in which files and which pattern records must be rewritten or written as journey records.

Then propose a journey record format (a path of steps, each step pointing to its screen's record) to add beside `docs/studio/reference/patterns/TEMPLATE.md`, so that a journey is grounded before its screens are built. End with the journeys ranked by how many people meet them and how far the studio's path is from the precedent's.

## Working rules

- Read-only on the repository: no edits, no commits, no browser, no dev server, no install. Read only the main checkout at `/Users/monzirbashir/Downloads/deewan-local`. Other builders work in `.claude/worktrees/`; do not read or touch them.
- Read `docs/studio/research/INDEX.md` before any web search, and reuse what is there. If WebSearch fails, fetch pages directly by their known addresses with WebFetch. Keep every page you use, with its address and the date read.
- Words are quoted exactly from their sources. Never write a word a source does not hold. Where a source gives no words, say "no words given". Where you cannot reach a page, say so and name it. Say "not found" rather than guess.
- Nothing invented, no gate, no waitlist, no invite-only launch, no lawyer: sign-in is open to everyone (ADR 0236 §5).
- Plain English, short sentences (`docs/studio/reference/ai-writing-signs.md`).
- Your final message: the first line is the exact model name your system prompt gives you. Then the invite journey as the precedent runs it and as the studio should run it, in numbered steps. Then the ranking. Then the file path.
