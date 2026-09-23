# S-5 — sharing: the pinned brief

Written 2026-09-23 by the main session for roadmap row T1, unit S-5 (ADR 0236 §1 points 2, 3, 10; §6; the checkpoint's screens 3 to 7). The builder builds from this file, ADR 0236, the S-2, S-3 and S-4 briefs in `docs/studio/reference/`, and `reference/shared-projects-grounding-2026-09-23.md` part A (the team shape), and from nothing else.

## Why

A writer shares a project the way Google Docs shares a file. The owner passed these screens on 2026-09-23 and said: "don't invent shit unneceserily, you're not solving new problems". Precedent throughout: Google Docs' Share button, share dialog, invitation email, "Shared with me" and request-access flow (part A §1 to §3, §9), with Figma's "Shared with you" for the library list.

**A correction to the roles, from part A §2:** in Google Docs, Figma and Notion the top editing role invites people, changes roles and removes people; only the owner moves ownership. The S-2 brief had only the owner doing all of it, which is stricter than every precedent. Change `packages/core/src/sharedProject/roles.ts` so an **editor** may share, change a role and remove a member, never the owner's role and never the owner; the **owner** alone transfers ownership, stops sharing and deletes the project. Update its tests and its header.

ADR 0222 §2, §3; ADR 0222 §8 for every string (`docs/studio/reference/ai-writing-signs.md`); the chrome is English.

## The screens, as the owner passed them

3. **Share button.** "Share" at the top right of the editor, just left of the account control S-4 placed, and File ▸ Share…. Signed out, it asks the person to sign in first (S-4's window). The first time a project is shared, the studio says once, in the dialog, that sharing moves the project to the Katib server and this machine keeps a copy.
4. **Share dialog** (a `StudioWindow`), titled with the project's name: "Add people by email", a role for them (Editor, Commenter, Viewer), "Notify people" with a message, and Send. "People with access": the owner marked Owner, each other person with a role menu that also holds "Remove access"; pending invitations marked "Invited". "General access": Restricted, or "Anyone with the link" at a role. "Copy link". A commenter or a viewer sees the list but cannot change it, as in Docs.
5. **Invitation email:** "[Name] shared a project with you", the project's name, the message if any, and an Open button to the project's link. English and Arabic templates chosen by the `lang` the sharer's studio sends, as S-2's code email does.
6. **No access:** someone signed in who opens a project's link without a role and without general access sees "You need access" with "Request access"; the owner and every editor get an email and, in the Share dialog, the request with Approve (choosing a role) and Decline.
7. **Library:** shared projects appear among the writer's projects with a small shared mark and, when someone else owns them, the owner's name; a "Shared with me" filter shows only those others own.

## The form

- **The link** is `https://app.katibstudio.com/?project=<shared id>`. The studio reads it at start like `?preview=shared`. After sign-in, S-6 opens it; in this unit, the studio holds it, and the no-access screen answers it when the server says the person has no access.
- **Access by email, as Docs:** inviting an address that already has an account adds them as a member at once; any other address gets a pending invitation, and the first time someone signs in with that verified address, every pending invitation for it becomes a membership. The invitation's link is the project's link; no token is needed because the sign-in proves the address. Keep S-2's `token_hash` column unused, with a comment saying why.
- **Server routes in `apps/share`**, each checked against the caller's role with `may()`: list my projects with my role, the owner's name and when each changed; the people with access and pending invitations; invite (one or more addresses, a role, a message, notify or not); change a role; remove a member; set general access; request access; list, approve and decline requests. Removing a member or changing a role also tells the project's Durable Object, which closes that person's socket or sends them their new role; this closes the limit S-3 named.
- **Moving a project to the server:** the studio builds what `POST /api/projects` takes from the project on this machine, through the T1-8 door, every document's manuscript through the canvas schema and every record through S-3's collections (`@katib/core/sharedProject`); the answer's id is kept on the local project as the one field that links it to the server (add it to `Project` in `@katib/core`, with its home in `PROJECT_FIELD_HOMES` as local-only). Opening a shared project through the server is S-6; until then, opening it opens this machine's copy as today.
- **Presence of the new surfaces:** each carries its `Precedent:` line; vocabulary, patterns and precedents guards; a11y at strict. Every string plain.

## The proof

Server tests for every route: roles enforced (a viewer cannot invite; an editor can, but cannot touch the owner; only the owner transfers or deletes, which stay unbuilt until S-8), invitation to an existing account and to a new address, a pending invitation turning into a membership at first sign-in with that address, general access, requests and their approval, the project object told of a removal and a role change, the invitation email in both languages. Studio tests: the Share button and File ▸ Share… appear only when accounts are shown; signed out, Share asks for sign-in; the dialog's four parts; the first share builds the seed from a real project with several documents and records and links the local project to the returned id; the library's shared mark, owner name and filter; the no-access screen and its request. The storage door's guard stays green; the `size` budget holds.

## How to work

- **Codebase idiom first,** and S-2's, S-3's and S-4's code. One targeted check before relying on anything you are not sure of. No research expeditions.
- No browser, no dev server, no deploy, no remote command, no git commit, no package install.
- Write as you go: keep `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/s5-progress.md` current after each step.
- At the end run `pnpm -r typecheck`, `pnpm --filter @katib/core test`, `pnpm --filter @katib/share test`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio run size`, and `pnpm --filter @katib/studio test` alone, each to a log file, and read each exit code.
- Your report: the first line is the exact model name your system prompt gives you; the files changed; the routes; each new string; the precedent line of each new surface; anything you could not confirm; anything left undone.
