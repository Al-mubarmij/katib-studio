# ADR 0236 — Working together is a shared project on the studio's server, with sign-in, members and roles

- **Status:** Accepted (2026-09-23, on the owner's word that day). Supersedes in part ADR 0234 (the T1 and T2 rows and their order) and ADR 0235 (the co-writing link; the reader's link stands). Amends ADR 0011: a shared project saves each change as it is made. The technology in §4 is the session's lean under "you recommend and continue", which the owner accepted over Django; the grounding (S-1) confirms or corrects each piece, and the owner overturns any line by a dated line here.
- **Date:** 2026-09-23
- **Numbering:** 0236, claimed on the `adr-numbers` ledger from the branch `unit/t1-shared-project` before this ADR was written (ADR 0185).
- **Builds on:** ADR 0002 and ADR 0169 (availability is data), ADR 0003, ADR 0011, ADR 0019 (range comments), ADR 0039, ADR 0046, ADR 0150 (the phone wall), ADR 0222 §3 and §5, ADR 0234, ADR 0235 (T1-6's grounding and T1-8's storage door).
- **Answers:** roadmap row T1; row T2 is absorbed into it.
- **Evidence:** `research/a-team-inside-one-studio-project.md`, `research/optional-accounts-and-teams.md`, `research/running-live-shared-editing.md`, `research/live-shared-editing-in-a-browser-editor.md`, `research/guest-in-the-hosts-project.md`, `research/live-records-by-id.md`, `reference/co-writing-whole-project-grounding-2026-09-23.md`; S-1's grounding, `reference/shared-projects-grounding-2026-09-23.md`, with `research/team-sharing-in-docs-figma-notion.md`, `research/sign-in-on-cloudflare.md` and `research/a-project-server-on-durable-objects.md`.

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

Cloudflare and TypeScript throughout; Django was weighed and not chosen, because the live server must run ProseMirror's own JavaScript and the rest of the studio already runs on Cloudflare. S-1's grounding (`reference/shared-projects-grounding-2026-09-23.md`) confirmed or corrected each piece:

- **Accounts:** Better Auth on Workers and D1 through its built-in database support (`research/sign-in-on-cloudflare.md`). Vercel has owned it since 7 July 2026 and it stays MIT-licensed; it has a steady run of security fixes, so its version is pinned and updated promptly. Its rate limits are kept in D1, never in memory. The app on `app.katibstudio.com` and the server on another subdomain share the sign-in through cross-subdomain cookies, named trusted origins and credentialed requests. Its organisation roles do not fit a project's editor, commenter and viewer, so the project's roles are the studio's own table in D1.
- **Sign-in:** Google, asking only for name and email, and a code sent by email. Google's verification is submitted before the switch opens, because an unverified app stops at 100 users.
- **Email:** Cloudflare's own Email Service, which now sends to any address and sets the domain's SPF, DKIM and DMARC; Resend is the fallback while the service is in beta.
- **The project server:** one Durable Object per shared project, with its SQLite storage (10 GB an object, 2 MB a row, 30 days of point-in-time recovery), sleeping when nobody is in it. D1 holds accounts, members, roles, invitations and the list of projects; R2 holds history snapshots. ProseMirror runs in a Worker with no DOM; the canvas schema moves out of the studio app into a package the server can import.
- **The text:** `prosemirror-collab` with the server as the authority, one step log per document, capped at 10,000 steps as the reference server caps it; a device that falls further behind fetches the document again (`research/a-project-server-on-durable-objects.md`).
- **Moves:** the grounding's test found that a section move carries a frozen copy of the section and silently overwrites someone else's concurrent edit to it. So a move is sent as what the person meant, "move this section before that one", and the server performs it on its current document and sends the resulting steps to everyone; a move whose content no longer matches the document is refused and made again from what is there now.
- **Offline:** ProseMirror's author says his method cannot safely merge long work done apart, and the grounding's test lost edits three ways. So before a device merges work it did offline, it keeps that work as a version in the history, named for the person and the time; after merging, if any of it did not apply, a notice says so and opens the comparison with that version. Nothing is lost without the person being told. Notion's own help page describes the same shape: text merges on its own, other changes sometimes need a review.
- **Everything else in a project:** records by id, the last value winning per property, the server ordering (`research/live-records-by-id.md`); the salvaged records set and order keys carry over as they are, and every change is checked against the sender's role.
- **Each device's copy:** in the browser's storage, through a door per project: the writer's own projects keep today's door, a shared project gets one that leads to the server and keeps its copy on the device.
- **Cost:** for a small team using a shared project about an hour each working day, about $7 a month at 100 shared projects, $120 at 1,000 and $1,500 at 10,000, about 15 cents a project, most of it the time the objects are awake (part C §7).

### 5. Behind a switch until the walk

The studio has one build-time switch today (`VITE_SMALL_SCREEN_GATE`); a build-time switch cannot let the owner test on the deployed app while the public cannot. So the switch lives on the server: until S-11 opens it, the server accepts sign-in only from accounts on an allow-list, and the studio shows Sign in only when the server says it may.

### 6. The units

Each is built by subagents from a pinned brief, reviewed by the main session, gated, committed alone on `main`, and pushed. A landing rewrites its row in the same commit.

| # | Unit | State |
|---|---|---|
| S-1 | The grounding, one pass by four read-only agents (`reference/shared-projects-grounding-2026-09-23.md`): the team shape in Docs, Figma and Notion; sign-in on Cloudflare; the project server, with a test of long offline work; the studio's code; three research entries; §4 and §5 rewritten from it | landed 2026-09-23 |
| Checkpoint | Fourteen screens shown to the owner as short lists of steps, each with the product it copies (Google Docs unless named; Figma for faces on a document in the tree; Notion for the offline notice): sign in; the account menu; the Share button; the Share dialog; the invitation email; no access and asking for it; the library's shared projects and "Shared with me"; who is here; saving; the offline notice; version history; viewer and commenter; members, with Transfer ownership that the new owner accepts; comment emails, with @mentions and the notification choice. The owner corrected none and said to keep going until finished | passed 2026-09-23 |
| S-2 | Accounts on the server, in `apps/share`, from the pinned brief `reference/shared-projects-brief-s-2-2026-09-23.md`: Better Auth 1.7.5 on D1 at `/api/auth/*`; a six-digit code by email (five minutes, three tries, only its hash kept) and Google when its two secrets are set; a seven-day session cookie for `katibstudio.com`, shared by the app and the server; CORS for the named origins with credentials; rate limits in D1 keyed on the visitor's address; the switch (`SIGN_IN`, `SIGN_IN_ALLOW`, `GET /api/switch`), an address off the list answered exactly as a wrong code so the list cannot be probed; the code email in English and Arabic through Cloudflare's Email Service; the tables `shared_project`, `project_member`, `invitation`, `access_request`; the four roles' abilities as data; deleting an account removes memberships and is refused while the person owns a project others are in; tests run Better Auth's real D1 path over SQLite | landed 2026-09-23 |
| S-3 | The project server, from the pinned brief `reference/shared-projects-brief-s-3-2026-09-23.md`: the canvas schema moved to `@katib/core/canvasSchema`, the studio's file re-exporting it; `@katib/core/sharedProject` holds the frames, parsed strictly, pieces up to 16 MiB, the salvaged records and order keys with two fixes (a confirmation no longer clears a later pending change; another person's delete is no longer ignored while a change is pending), the collections named after the studio's own fields with the compiler holding every field to a home, the four roles as data, and the client a studio holds per shared project; `apps/share` holds a `ProjectRoom` Durable Object per project: a socket only for a signed-in person with a role, every change checked against that role, one step log per document keeping at least 10,000 steps with a checkpoint every 100, moves performed by the server, documents added by a frame, records ordered with the last value winning, every change stored before it is confirmed, a change log with who and when, history snapshots to R2 after changes and when the last person leaves; `POST /api/projects` creates a project from what the studio sends, the server making its id | landed 2026-09-23 |
| S-4 | Sign-in in the studio, from the pinned brief `reference/shared-projects-brief-s-4-2026-09-23.md`: "Sign in" or the person's initial at the top right of the library and of the editor's menu bar, shown only when the server's switch is open or the address carries `?preview=shared`; the sign-in window (Google when offered, or an email and a six-digit code, then "Your name" the first time, as Notion and Figma ask); the account menu (name, email, Account…, Sign out); the Account window (the name, the email, Download your data, Delete account confirmed by typing the email, the server's refusal shown); plain `fetch` calls to Better Auth's endpoints, loaded on demand; `GET /api/switch` says whether Google is offered and `GET /api/account/export` gives a person their data; a Help entry; nothing of the person in the browser's storage | landed 2026-09-23 |
| S-5 | (next) Sharing: the Share dialog, moving a project to the server, the shared projects in the library, the invitation email, accepting an invitation, asking for access | planned |
| S-6 | Working together: a door per project, a shared project opened through its door, the text and the records live, presence, saving as it changes, offline with its kept version and notice, undo that takes back only your own change, a read-only page for a viewer and for a commenter's text, the limits of each role | planned |
| S-7 | Version history: who changed what, named versions, restore that adds a version | planned |
| S-8 | Members: change a role, remove, leave, transfer ownership that the new owner accepts, stop sharing, delete | planned |
| S-9 | Comment emails, @mentions in comments, and the choice of which emails come | planned |
| S-10 | The old co-writing pieces removed (the relay session, the Write together window, the guest's screens, `?together=`; the carets and the list of people stay); the privacy page, the terms of use and Help rewritten | planned |
| S-11 | The walk on the deployed app, two accounts in two browsers, the whole journey, screenshots of both sides to the owner; Google's verification in; the switch opens; T1 lands | planned |

## Consequences

- ADR 0234's Status and Decision, ADR 0235's Status, Decision and §6, and ADR 0011's Status and save bullet are written back in this commit. CLAUDE.md's and HANDOFF's "No autosave" line gains the shared project's exception.
- The roadmap's T1 row is rewritten to this ADR; T2 is absorbed into it. T0 and `road-0b` stand, and C2 stays paused behind T1 and `road-0b`.
- NOW §1 says "The work stays on the writer's own machine", which a shared project makes untrue. Only the owner changes that text; open-questions A21 carries it.

## Stated limits

The live Write together of ADR 0235, which the owner rejected on sight, stays live until S-10 removes it. Real-device Arabic and Android typing under someone else's edits cannot be tested by a session, and while the phone wall stands no phone reaches the editor (HANDOFF constraint 7, ADR 0150). The builders are Opus 5.5 for the harder units and Sonnet 5 for the easier ones, on the owner's word of 2026-09-23. What the grounding could not settle and a lawyer should read before the switch opens: whether a seven-day sign-in cookie needs consent under the UK's rules, and Saudi Arabia's data protection law, whose regulator's pages would not load (open-questions A25). Figma's rule for a link visitor without an account reads two ways in two passes and waits on a hands-on check before any design leans on it. From S-2: the Worker runs with `nodejs_compat`, which Better Auth needs; the code email's language goes in the query string, because the code endpoint drops fields it does not know; refusing to delete an account that owns a project others are in is the safe default the builder chose, not a documented precedent, and Google's own practice may differ; sign-in works live only once `katibstudio.com` is onboarded to Cloudflare's Email Service and, for Google, a sign-in client exists (open-questions A27). From S-3: a role changed while someone is connected takes effect when they reconnect until S-8 tells the project's object; a commenter can change anyone's comment until comments carry their author and the server checks it (S-6); the change log and the per-client rows are never trimmed; keystrokes still on their way inside a section being moved are dropped, counted and reported to the client, which S-6 turns into the kept version and the notice.

## History

- 2026-09-23 (S-1) — §4 and §5 rewritten from the grounding and §6's rows filled in. Before, §4 named the pieces without their limits or the handling of moves, offline work and the switch, §5 said only that every unit ships behind a switch off for the public, and §6's rows carried no detail from the grounding.
- 2026-09-23 — written the day of the rulings, before S-1; §4 and §6 are rewritten when S-1 lands.
