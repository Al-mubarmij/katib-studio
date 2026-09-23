# ADR 0236 — Working together is a shared project on the studio's server, with sign-in, members and roles

- **Status:** Accepted (2026-09-23, on the owner's word that day). Supersedes in part ADR 0234 (the T1 and T2 rows and their order) and ADR 0235 (the co-writing link; the reader's link stands). Amends ADR 0011: a shared project saves each change as it is made. The technology in §4 is the session's lean under "you recommend and continue", which the owner accepted over Django; the grounding (S-1) confirms or corrects each piece, and the owner overturns any line by a dated line here.
- **Date:** 2026-09-23
- **Numbering:** 0236, claimed on the `adr-numbers` ledger from the branch `unit/t1-shared-project` before this ADR was written (ADR 0185).
- **Builds on:** ADR 0002 and ADR 0169 (availability is data), ADR 0003, ADR 0011, ADR 0019 (range comments), ADR 0039, ADR 0046, ADR 0150 (the phone wall), ADR 0222 §3 and §5, ADR 0234, ADR 0235 (T1-6's grounding and T1-8's storage door).
- **Answers:** roadmap row T1; row T2 is absorbed into it.
- **Evidence:** `research/a-team-inside-one-studio-project.md`, `research/optional-accounts-and-teams.md`, `research/running-live-shared-editing.md`, `research/live-shared-editing-in-a-browser-editor.md`, `research/guest-in-the-hosts-project.md`, `research/live-records-by-id.md`, `reference/co-writing-whole-project-grounding-2026-09-23.md`; S-1's grounding when it lands.

## Context

On 2026-09-23 the owner rejected, in order: the guest's own screens ("it should be the same studio"); a plan that shared only the open document ("it's not only the writing, it's everything"); and the writer's tab as the host of the project. Asked "who gave you the constraint that it should be served from the persons pc?", the session found that nobody had: the host in the writer's tab was the 2026-09-17 session's engineering call (ADR 0235 §4), carried forward. The owner then ruled: "i want the full thing, no basic or generic or custom, people work together as a team in a lot of softwares this is not a new thing you can't just make things outside of the frame." Three calls followed, each answered with the recommended option, and the owner accepted Cloudflare over Django. The builder of the tab-hosted engine was stopped; what it wrote is on the branch `salvage/t1-9-engine-2026-09-23`.

## Decision

### 1. A shared project, the way team software works

The precedents are Google Docs, Figma and Notion.

1. A writer signs in only to share. Their own projects need no account, and the studio works signed out exactly as before.
2. Share opens the dialog those products use: invite people by email as editor, commenter or viewer; general access by link at a chosen role, or off; copy the link. The project moves to the studio's server; the writer's machine keeps a copy.
3. Shared projects appear in the library of everyone invited, on any device where they sign in.
4. A shared project opens in the same studio with the whole project: every document, the brief, the materials, comments, keywords, links to materials, takes, cuts, versions and translations. Everything is live, with the faces of who is here, carets with names, and which document each person is in.
5. A shared project saves each change as it is made. The footer says whether it is saved, saving or offline.
6. Offline, work carries on on each device and syncs when the connection is back.
7. Version history shows who changed what, lets a person name a version, and restores any point.
8. An editor does everything inside the project; a commenter reads and comments; a viewer reads. A command a role cannot use stays in the menus, unavailable, with the reason on hover (`whyDisabled`).
9. The owner of a project changes a member's role, removes a member, or stops sharing, which returns the project to their machine only; a member can leave.
10. Email carries the invitation, and a notice when someone comments or replies in the project.
11. The reader's link (ADR 0235, `road-0b`) stays the separate way to send the rendered hand-off page to someone outside the project.

### 2. The owner's three calls, 2026-09-23

- **Sign-in and members.** This overturns, for working together, the ruling of 2026-09-17 ("we don't want to make users now and levels of auth"). A writer's own projects still need no account.
- **A shared project saves as it changes,** with version history to go back to. A writer's own project keeps the explicit Save of ADR 0011.
- **The server can read a shared project,** as the servers of Google Docs, Figma and Notion can: encrypted on the way and on disk, not sealed against the studio. The promise that the relay cannot read the writing ends with the relay.

### 3. What stays and what goes

Stays: the storage door of T1-8, which becomes the switch between a project on the writer's machine and a project on the server; T1-6's grounding; the salvaged records by id, order keys and pieces; `apps/share`, which grows into the project server beside the reader's link; the carets with name flags and the list of people; the reader's link. Goes, in S-10: the sealed relay session, the Write together window and its invitation link, the guest's own screens, and the `?together=` start-up path. Rewritten, in S-10: the privacy page, the terms of use, and Help.

### 4. The technology

Cloudflare, TypeScript throughout: Workers for the server; one Durable Object per shared project holding the live project, the connections and the change log; D1 for accounts, members, roles, invitations and the list of projects; R2 for history snapshots; Better Auth for sign-in with Google and an emailed code, and an email service picked in S-1; the text of each document through `prosemirror-collab` with the server as the authority, the model Google Docs uses; everything else as records by id, the last value winning per property, the server ordering (`research/live-records-by-id.md`); each device's copy in the browser's storage through the T1-8 door. Django was weighed and not chosen: the live server must run ProseMirror's own JavaScript, and the rest of the studio already runs on Cloudflare.

### 5. Behind a switch until the walk

Every unit ships behind a switch that is off for the public. S-11's walk on the deployed app opens it.

### 6. The units

Each is built by subagents from a pinned brief, reviewed by the main session, gated, committed alone on `main`, and pushed. A landing rewrites its row in the same commit.

| # | Unit | State |
|---|---|---|
| S-1 | (next) The grounding, one pass by four read-only agents, research read first: how Docs, Figma and Notion do sharing, roles, the shared list, presence, history, the offline state, removal and stopping; sign-in on Cloudflare with Better Auth, Google and an emailed code, sessions, the email service, and what holding accounts obliges (deleting an account, exporting data, the privacy duties); the server engine, `prosemirror-collab` inside a Durable Object, its storage limits, history, and whether it merges long offline work safely, with a small test if the documents do not settle it; the studio's code, what a project that saves as it changes needs, how today's versions become history, what goes. This ADR's §4 and §6 are rewritten from it | planned |
| Checkpoint | Before any screen is built, the owner sees each new screen as a short list of steps with the product it copies named, and says yes or corrects it | planned |
| S-2 | Accounts on the server: sign-in, sessions, members, roles, invitations; tests; nothing visible | planned |
| S-3 | The project server: a Durable Object per project that checks roles, orders changes to the text and the records, keeps the history and stores snapshots; tests with several clients | planned |
| S-4 | Sign-in in the studio: an account menu, sign in and out, the person's name, delete the account | planned |
| S-5 | Sharing: the Share dialog, moving a project to the server, the shared projects in the library, the invitation email, accepting an invitation | planned |
| S-6 | Working together: a shared project opened through the door, the text and the records live, presence, saving as it changes, offline and catching up, undo that takes back only your own change, the limits of each role | planned |
| S-7 | Version history: who changed what, named versions, restore | planned |
| S-8 | Members: change a role, remove, leave, stop sharing, delete | planned |
| S-9 | Comment emails | planned |
| S-10 | The old co-writing pieces removed; the privacy page, the terms of use and Help rewritten | planned |
| S-11 | The walk on the deployed app, two accounts in two browsers, the whole journey, screenshots of both sides to the owner; the switch opens; T1 lands | planned |

## Consequences

- ADR 0234's Status and Decision, ADR 0235's Status, Decision and §6, and ADR 0011's Status and save bullet are written back in this commit. CLAUDE.md's and HANDOFF's "No autosave" line gains the shared project's exception.
- The roadmap's T1 row is rewritten to this ADR; T2 is absorbed into it. T0 and `road-0b` stand, and C2 stays paused behind T1 and `road-0b`.
- NOW §1 says "The work stays on the writer's own machine", which a shared project makes untrue. Only the owner changes that text; open-questions A21 carries it.

## Stated limits

The live Write together of ADR 0235, which the owner rejected on sight, stays live until S-10 removes it. Real-device Arabic and Android typing under someone else's edits cannot be tested by a session, and while the phone wall stands no phone reaches the editor (HANDOFF constraint 7, ADR 0150). The builders are Sonnet 5, because the Agent tool offers no Opus 4.8 and its "opus" is Opus 5.

## History

- 2026-09-23 — written the day of the rulings, before S-1; §4 and §6 are rewritten when S-1 lands.
