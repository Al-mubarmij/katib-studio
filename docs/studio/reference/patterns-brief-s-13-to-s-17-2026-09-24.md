# S-13 to S-17 — pattern records: the pinned brief

Written 2026-09-24 by the main session for ADR 0236's units S-13 to S-17 (read `docs/studio/decisions/0236-shared-projects-on-the-server.md` §1, §2a and those rows) under ADR 0237 (read it whole: `docs/studio/decisions/0237-surfaces-copy-an-established-pattern.md`). Read `docs/studio/reference/shared-projects-invention-audit-2026-09-24.md` for what the studio does today and where it strays. The owner: "you don't invent and stand on shoulders of giants". Write from published sources and the files named here, and nothing else.

Your part is named in the message that sent you here (one of the groups below). Write only its records.

## The groups

**Group P (S-13 and S-16): link visitors, presence, requests.**
1. `a-link-visitor-without-an-account.md`: what someone who opens a shared link without signing in sees and can do, and how the others see them (Google Docs' anonymous animals, their names and colours, what they may and may not do; Figma's link visitors; Notion's public pages as a cross-check).
2. `following-a-collaborator.md`: pressing a collaborator's face to follow their view, the indicator while following, and how it ends (Figma's follow mode and spotlight; Google Docs' jump to a collaborator's cursor).
3. `a-waiting-access-request.md`: the mark on Share while someone asks for access, the request with its note, and the owner's answer (Docs' dot, Figma's badge, the requester's note field and its words).
4. `faces-of-who-is-here.md`: the row of faces at the top: pictures or initials, how many before "+N", the name on hover, idle faded (Docs, Figma, Notion).
5. `transferring-ownership.md`: offering ownership, the pending state and its words, one transfer at a time (Docs, Figma, Notion).

**Group H (S-14 and S-15): history and notifications.**
6. `version-history-in-a-document.md`: the panel, one list by time, "Only show named versions", naming the current version, the version's own menu, restore and its confirmation, who changed what and in which colour (Google Docs, Word online, Notion's page history, Figma).
7. `comment-notification-emails.md`: the email for a new comment, a reply and a mention: subject, body, the comment and its passage, the buttons, how several are grouped and when (Google Docs, Figma, Notion, Linear).
8. `mentioning-someone-without-access.md`: typing @ for a person who cannot open the file: the prompt to share, its role choice and its words (Google Docs, Notion, Figma).

**Group S (S-17): suggestions.**
9. `suggesting-edits.md`: the mode switch (Editing, Suggesting, Viewing), how a suggestion shows in the text and in the margin, accept and reject, who may suggest, and the words of each (Google Docs' Suggesting mode; Word's Track Changes; Notion's suggested edits).

## Sources

- Read `docs/studio/research/INDEX.md` first (ADR 0222 §4), then `docs/studio/reference/shared-projects-grounding-2026-09-23.md`, and use what is there.
- Then published UI and UX sources: products' own help pages that show their screens and quote their words, design systems, galleries of real screens where readable, UX research. Web search and fetch are allowed.
- Every element's words come from a source. Where sources differ, say which the record follows and why (the most common form, or the one closest to the studio's case). An element no source gives is left out; never fill a gap with a guess. The Differences table stays empty.

## How to work

- No browser, no dev server, no deploy, no git commit, no package install. Write only your group's files in `docs/studio/reference/patterns/`, from `TEMPLATE.md`. Do not edit `docs/studio/reference/INDEX.md` (other agents write beside you; the main session adds the rows).
- Keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/records-group-<letter>-progress.md` current.
- Your report: the first line is the exact model name your system prompt gives you; each record with its sources; where sources differed and which way the record went; anything no source settled.
