# S-9 — comment emails and mentions: the pinned brief

Written 2026-09-24 by the main session for roadmap row T1, unit S-9 (ADR 0236 §1 point 10, §6; the checkpoint's screen 14). The builder builds from this file, ADR 0236, the S-2 to S-8 briefs in `docs/studio/reference/`, and `reference/shared-projects-grounding-2026-09-23.md` part A §10, and from nothing else.

## Why

The owner passed screen 14 on 2026-09-23: an email when someone comments or replies in a shared project, with the comment's text, Reply and Open; typing @name in a comment mentions a member and emails them; in the account menu, Notifications lets a person choose to be emailed about all comments, only replies and mentions, or none. The owner: "don't invent shit unneceserily, you're not solving new problems". Precedent: Google Docs' comment notifications and its "All / Only yours / None" setting, and its @-mention of a person in a comment (part A §10).

ADR 0222 §2, §3; ADR 0222 §8 for every string.

## The form

0. **Replies.** The studio's comments have no replies today (`RangeComment`, ADR 0019); Google Docs' comments are threads. Give a comment replies, in every project, the writer's own included: each reply has its text, its author when there is one, and its time; the comment card shows them under the comment with a Reply field; resolving closes the thread. A reply is part of its comment's record in a shared project, and a commenter may add replies to anyone's comment but change only their own. S-6b's report found this missing.
1. **Mentions.** In a comment of a shared project, typing @ offers the project's members by name (the studio's existing suggestion or menu pattern, from `patterns.test.ts`'s one implementation); choosing one puts the name in the text and records the person on the comment. A mention of someone without access offers to share the project with them at Commenter, as Docs does, through S-5's invite.
2. **Who is emailed.** When a comment or a reply is added in a shared project: a person mentioned in it; the author of the comment being replied to and everyone who replied before; and, for a new comment, the project's owner and editors who chose "All comments". Never the person who wrote it. A person who chose "None" gets nothing; "Replies and mentions" gets only the first two. The default is "Replies and mentions", Docs' "Only yours".
3. **The email:** "[Name] commented on [Project]" or "[Name] replied on [Project]" or "[Name] mentioned you in [Project]"; the quoted passage the comment is on, the comment's text, and two links, Reply and Open, to the project's link with the comment named so the studio opens on it. Several comments by one person within a few minutes go in one email, as Docs groups them. A line at the foot says how to change these emails, with a link to the studio's Notifications. English and Arabic, as S-5's emails are.
4. **Where it runs.** The project's Durable Object sees comment records created (S-6b gave comments their author); it queues the notices and sends them after a short wait, through S-2's `EmailSender`. The choice of emails is stored per person in D1.
5. **Notifications in the account menu:** the row S-4 held back, opening a small window with the three choices.
6. **The studio opens on a comment** when its address names one: it opens the project, the document, and selects the comment.

## The proof

Server tests: each recipient rule, the three choices, the author never emailed, grouping within the wait, the email's content in both languages, the notice queued by the object and sent once. Studio tests: the @ menu offers members, records the mention, and offers to share with someone outside; the Notifications window saves the choice; an address naming a comment opens on it. The storage door's guard and the size budget stay green.

## How to work

- **Codebase idiom first:** the comment code in the studio, S-5's emails and routes, S-2's email sender, S-3's object. One targeted check before relying on behaviour you are unsure of. No research expeditions.
- No browser, no dev server, no deploy, no remote command, no git commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/s9-progress.md` current after each step.
- At the end run `pnpm -r typecheck`, `pnpm --filter @katib/core test`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio build`, `pnpm --filter @katib/studio run size`, and `pnpm --filter @katib/studio test` alone, each to a log file, and read each exit code.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; the routes; each new string; anything you could not confirm; anything left undone; any remote step the main session must run at deploy.
