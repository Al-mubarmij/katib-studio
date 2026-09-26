# ADR 0248 — A writer's projects are kept on their account

- **Status:** Accepted (2026-09-26). Amends ADR 0011: a signed-in writer's desk saves as it changes, and explicit Save stays for a signed-out desk. Amends ADR 0236 §1 point 1, §2 and §4: a writer signs in to keep their work, not only to share. Amends ADR 0240 point 4: the hourly cap counts a project when someone else is first added, not when it moves. Amends ADR 0244: MB-3 comes before the move at sign-in. Amends ADR 0247: P1F is built inside ACCT-5. Amends ADR 0115: its banner goes for everyone. Amends ADR 0112 and ADR 0114: `persist()` is asked for at each start, on a signed-out device. Amended by ADR 0249 (2026-09-26): points 1, 9 and 11 take its numbers; the measured cost replaces point 11's estimate.
- **Date:** 2026-09-26
- **Numbering:** 0248, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Authority:** the owner, 2026-09-26, asked whether a writer's own projects should stay on the account so they open on every device without sharing them: "the projects should stay on the account yes, this will remove the headache of back and restore warnings and the other nonsense".
- **Builds on:** ADR 0236 (shared projects on the server), ADR 0240 (running the service and its limits), ADR 0244 (materials keep their files), ADR 0247 (the phone saves as it changes), ADR 0011 (saving), ADR 0046 (one pattern, one implementation), ADR 0237 (every surface copies a pattern record), ADR 0246 (every unit proved on screen by its builder).
- **Evidence:** the grounding, `reference/projects-on-the-account-grounding-2026-09-26.md`, covers what exists in the code, ten products' precedents, eight journeys, every surface, the units and the costs. Its research is `research/projects-kept-on-the-account.md`.

## Context

A writer's own project lives in one browser. To reach a second device the writer must share it, even with no one. That also works today by pressing Copy link. While it lives in the browser, the studio guards it with:
- a backup folder;
- a banner asking for a backup copy;
- a crash-recovery strip;
- a paused-backup notice;
- a request that the browser keep its storage.

The owner called the banner "just AI anxiety" and asked for the work to stay on the account.

Every product that keeps a person's own work on an account keeps it as the same kind of thing it shares: a Google Doc in Drive shared with no one, a Figma draft, a Notion private page, an iCloud note. None of them warns about backups while the person works.

## Decision

1. **Signed in, every project lives on the writer's account.** It is kept on the studio's server, as a Google Doc lives in Drive, and it opens on every device the writer signs in on. Each device keeps every project's writing, so any project opens without a connection, as Apple Notes, Ulysses and Obsidian keep the whole library on each device; a device fetches only what changed, and a material's files when the material is opened (ADR 0249).
2. **Signed out, the studio works as it does today.** A writer who never signs in keeps their projects in this browser, as tldraw, Excalidraw and Obsidian work without an account. The sign-in window says what an account is for, in tldraw's line: "Create a free account to save your projects and share them."
3. **One kind of project.** A project on the account is a shared project with only its owner in it. Sharing it adds people and moves nothing. There is no second kind and no second way of syncing (ADR 0046). Every behaviour of ADR 0236 belongs to every signed-in project:
   - saving as it changes;
   - the device's copy;
   - offline work kept as a version;
   - version history;
   - the owner's Trash of 30 days;
   - the question at sign-out.
4. **Signing in moves this browser's projects to the account, by themselves.**
   - Nothing is asked, and nothing is announced when it works, as tldraw and Excalidraw+ move a signed-out person's work at sign-in. The owner's ruling is that the projects stay on the account, and a question would be a step nobody asked for.
   - Everything goes: every document and record, the saved versions, the Trash, and a material's files.
   - The originals stay out of sight until each project is read back from the server whole, then they go.
   - A project that cannot move stays in the library under "On this device", with one notice saying why and Try again, and it is tried again at each start.
   - The cost, stated: on a shared computer, a person who signs in takes into their own account whatever someone else wrote there while signed out, as tldraw does.
5. **Signed in, everything new is made on the account:** new projects, imports, duplicates (a shared project's too) and the tutorial. Offline, they are made on the device and move when the connection is back.
6. **Saving.**
   - A project on the account saves as it changes on every device, with its history on the server.
   - On the desk there is no Save to press. File ▸ Save stays, greyed: "This project saves as it changes."
   - A signed-out writer's desk keeps explicit Save and the crash backup (ADR 0011). This is Word's own split: AutoSave for a file on the account, Save for a file on the computer.
   - A phone saves as it changes either way (ADR 0247 point 7).
7. **What goes.**
   - The banner asking for a backup copy goes for everyone: no product warns this way while the person works.
   - For a signed-in writer, these go too: the recovery strip, the backup folder, File ▸ Back up now, the paused-backup notice and Preferences ▸ Backups. Every change is already on the server and on the device a moment after it is made.
   - File ▸ Download a copy (.ktb)… stays, as Word keeps Save a Copy.
   - On a phone, spec Part 9's rows are the signed-out phone's. A signed-in phone meets none of the backup, recovery or storage rows.
8. **Signing out** asks first only while changes are not yet sent (Figma's question). Then the account's projects leave this browser, as tldraw and Apple remove the account's data at sign-out, so the next person on a shared computer sees none of them. Today a shared project's copy stays readable after sign-out (`useAccountState.ts` forgets only the last person), and this closes that.
9. **Room.**
   - A writer has 1 GB across the projects they own (ADR 0240 point 4, ADR 0249), shown in the Account window.
   - An alert shows when it runs low and when it is full.
   - At the limit nothing new can be added. Typing in an existing document is never refused.
   - The hourly cap on sharing counts a project when someone else is first added, so the move at sign-in is never capped.
10. **Deleting the account** deletes every project the writer owns, for everyone in it, after the confirmation names the ones other people are in. Export account data gives every project first, whole, as Notion and Google offer before deleting.
11. **The cost.**
    - Measured (ADR 0249): about $5, $44 and $875 a month at 100, 1,000 and 10,000 writers who write an hour every day, once ADR 0249's batches and settings land.
    - A writer who never signs in costs nothing.
    - Every signed-in writer depends on the server running, which G-3 watches and G-4 makes restorable.
    - The server can read every signed-in project, as ADR 0236 §2 says of a shared project, and the privacy page says so.
12. **What does not change:**
    - sharing, roles and the Share window;
    - the reader's link;
    - a signed-out writer's desk, apart from the banner.

## Units

Every unit is proved on screen by its builder (ADR 0246). Checks run in Chromium and WebKit, at 1440×900 and the phone profiles, in English and Arabic. Two devices are two browser contexts on the specs' stand-in server. The grounding's §5.2 holds each unit's files and checks. The deployed walk with two devices closes the row.

| Unit | What | When |
|---|---|---|
| G-2 | ADR 0240's limits (RS-3) and their record, with the cap on sharing counting a project when someone else is first added | first |
| MB-3 | A material's files kept by the server, under the 15 GB | after G-2 |
| ACCT-0 | The pattern records: moving work to the account, signing out where the account keeps a copy, saving when the work is on the account, and the journey `journeys/projects-on-the-account.md` | first, beside G-2 |
| ACCT-1 | The server takes a whole project: its versions, its Trash, its deleted documents; the account export carries every project whole | after ACCT-0 |
| ACCT-4 | Signing out removes the account's projects from the browser | early: it closes today's leak |
| ACCT-2 | Signed in, every project is made on the account, through one mover for Share, sign-in and new projects | after ACCT-1 |
| ACCT-6 | Every project kept on every device | after ACCT-2 |
| ACCT-5 | Saving and the safety surfaces by where the project lives, with the phone's P1F | after ACCT-2 |
| ACCT-7 | Room on the account: the Account window's line and the two alerts | after G-2 |
| ACCT-8 | Deleting the account, with every project in the export | after ACCT-1 |
| ACCT-9 | The public texts: the site's index, about, privacy, terms and help pages | beside the others |
| ACCT-3 | The move at sign-in, with "On this device" for what cannot move | after MB-3, ACCT-2 and the phone's P1A |

## Consequences

- ADR 0011, 0112, 0114, 0115, 0236, 0240, 0244 and 0247 carry a Status line pointing here.
- HANDOFF constraint 5 says it: a signed-out desk saves when the writer saves; a project on the account, and any project on a phone, saves as it changes. CLAUDE.md's working rule says the same once the owner pastes it (A26).
- NOW §1's sentence waits on the owner's words (A21). Proposed: "The work stays with the writer: on their own device, and on their account once they sign in."
- Help, Preferences, the crash page and the public site are rewritten in ACCT-5 and ACCT-9, each sentence against `reference/ai-writing-signs.md`.
- Roadmap row 45 (ACCT) carries the units.
