Opus 5.5

# Shared projects: what has no precedent in Google Docs, Figma or Notion

Read-only audit, 2026-09-24, HEAD 851374f2. Sources, in order: the code (`apps/studio/src/pages/share/`, `pages/account/`, `features/sharing/`, `features/account/`, `pages/library/`, the editor's pill, faces, version history, comments and mentions, Help, and `apps/share/src` routes and emails); the grounding `reference/shared-projects-grounding-2026-09-23.md` (cited "A §n" for part A, "C §n" for part C) and `research/team-sharing-in-docs-figma-notion.md`; then ADR 0236 and the briefs `reference/shared-projects-brief-*.md`. No web search. "Stop sharing" itself is left out, as asked.

Each finding says: what the writer meets; what the precedents do, quoting the grounding; where the studio's version came from; a one-line fix. Findings run from most to least visible to a writer.

---

## Part 1 — No precedent, or against the precedent

### 1. "Sharing moves this project to the Katib server. This computer keeps a copy." — and the frozen copy behind it

**What the writer meets.** The Share dialog, before the first share (`ShareWindow.tsx:378`), and Help's Share entry: "The first time, the project moves to the Katib server and this computer keeps a copy." (`helpContent.ts:1524`). The "copy" is the project as it stood at the moment of sharing, never updated after (`sharedProjectsEngine.ts:500-502`: "This machine's own copy of the shared project itself ... is left as it is"). On the sharer's computer, the library card for the shared project is that frozen copy (`projectsView.ts:201-215`): its name, document count and last-worked time are the day-of-sharing values, and its menu offers Rename… and Download a copy (.ktb)…, which act on the frozen copy whenever the project is not the one open in that tab. On every other computer the same project's card (`SharedProjectRow`) offers only Leave… and Delete…. So one project shows two different cards, with two different menus, depending on the machine. The same frozen copy is what comes back to life later (findings 3 and 8), and what "This project is too large to share." (`sharingClient.ts:179`) refers to.

**What the precedents do.** Nothing like it. A Docs file lives in Drive from the start; the dialog is invite, general access, copy link (A §1: "an invite field ('Enter a recipient') with a role picker ... 'General access' ... A 'Copy link' button"). No part A section names a move, a second copy, or a per-device difference in what a person can do to a file.

**Where it came from.** ADR 0236 §1 point 2: "The project moves to the studio's server; the writer's machine keeps a copy." S-5 brief, screen 3: "the studio says once, in the dialog, that sharing moves the project to the Katib server and this machine keeps a copy." Commit cf52a0a4 (S-5). It is the same root as Stop sharing: the studio's local-first storage, carried into a feature whose precedents have none.

**Fix.** On the first share the project simply becomes shared: no note, no frozen second copy; one card per shared project on every machine, read from the server, with the same menu for the same role.

Also read from the code, not a precedent question: `unlinkStaleProjects` (`studioStorage.ts:425-433`), run each time the library loads the signed-in account's list (`LibraryPage.tsx:228-236`), turns every linked copy not in that account's list into an ordinary project. That fires when a different account signs in on the same browser, and when the owner deletes the shared project from another computer (the deleted project reappears here as the old snapshot).

### 2. A viewer's and a commenter's limits as greyed controls with a hover sentence

**What the writer meets.** Every editing command in the menus stays, greyed, with "You can view this project but not change it." or "You can comment on this project but not change it." (`roleLimits.ts`, `commands.ts:2611-2613`); a viewer's comment controls (edit, resolve, remove) are present and greyed with "You can view this project but not comment on it." (`InspectorTab.tsx:385-387`); Version history's Name and Restore likewise (`VersionHistoryPanel.tsx:117-133`).

**What the precedents do.** A §9, Figma: "a Can-view person sees the same canvas and the same tools in the UI, but attempting an edit action is what surfaces the limit, not a persistent greyed-out toolbar." Notion: "a Can-view person's screen has no comment affordance to reach for at all, not merely a disabled one." Google: "a banner-plus-button pattern" (the studio has that too: the pill and Ask to edit).

**Where it came from.** ADR 0236 §1 point 8 ("stays in the menus, unavailable, with the reason on hover (`whyDisabled`)"), which applies the house rule of ADR 0047 to roles; S-6b brief, screen 12. Commit d988451f.

**Fix.** Copy Notion and Docs for a viewer's comments (no comment controls at all) and Figma for the tools (the same tools; the attempt says why); the owner rules on setting ADR 0047 aside here.

### 3. Leave, and "it is removed from this computer"

**What the writer meets.** Every member but the owner sees Leave in the Share dialog, confirmed with "You lose access to this project, and it is removed from this computer." (`ShareWindow.tsx:654`); the library card holds Leave… ("Leave X?"); Help: "You lose access, and the copy on this computer is removed." (`helpContent.ts:1564`). For almost every member nothing of the project is on their computer: `forgetLocalCopy` deletes only a copy linked on the machine the project was first shared from (`moveProjectToServer.ts:155-172`). The owner's greyed row reads "The owner cannot leave. Transfer ownership or stop sharing first." (`LibraryPage.tsx:332`).

**What the precedents do.** Part A has no leave act for any of the three. A §8, Figma: "a person leaving a team voluntarily versus being removed ... was not stated on the fetched page — **not found**". Docs' and Notion's §8 paragraphs name only removal by someone with the right to remove.

**Where it came from.** ADR 0236 §1 point 9 ("any member but the owner can leave"), cited to the three products without a grounding line; S-8 brief item 2 ("this machine's copy of it goes"). Commit 588af078.

**Fix.** The owner rules whether Leave stays (no confirmed precedent); if it stays, it says only "You lose access to this project.", and the owner's greyed reason loses "or stop sharing".

### 4. A shared project's version history holds two kinds of version

**What the writer meets.** In a shared project, for an editor or the owner, Version history opens with the studio's own "Name this draft" field at the top (`VersionHistoryPanel.tsx:404`). A draft named there becomes a "saved" version with a word count and "Say what changed"; the server's versions sit beside it with editor dots and "Name this version". Restoring one kind says "Restore this version? Your current draft stays one Undo (⌘Z) away."; the other says "Restore this version? The page as it is now stays in the history." (`:265-267`). The empty list says "No saved versions yet. Each time you save, a version is kept here — or name this draft above." (`:437`), untrue in a project with no Save.

**What the precedents do.** A §7, Docs: one list; "The panel lists versions; by default every autosaved version is shown ... A version can be explicitly named: 'Click More … Name this version'"; restore is "Restore this version … Restore". Nothing in part A has two kinds of version with two restore rules.

**Where it came from.** S-7 brief item 4 ("One panel for every project"), with S-6b keeping "Offline changes" in the project's own versions. Commit 8762b0f3. The session's composition of the writer's-own panel with the server's history.

**Fix.** In a shared project, only the server's versions: Docs' "Name current version" in place of "Name this draft", one restore sentence, no word counts or notes on some rows only.

### 5. Deleting a shared project "for everyone"

**What the writer meets.** The owner's Delete… on a shared card: "Delete X for everyone? Its named versions and its most recent versions go to your Trash with it, and older ones are deleted." (`ProjectRow.tsx:145, 239, 410`). The studio first copies the project to the owner's computer, then deletes the server's data at once; everyone else loses it with no way back, and the owner's Undo restores only a local, unshared copy (`useSharedProjectActions.ts:155-169`).

**What the precedents do.** A §8, Docs: "People that can view, comment, or edit can make a copy of the file until you permanently delete it", that is, a Drive delete is not permanent at first. Figma: "a shared file being deleted outright, was not stated on the fetched page — **not found**". Notion: "what a deleted (not just access-removed) shared page does to each person's access, was not found stated — **not found**".

**Where it came from.** ADR 0236 §1 point 9 (only the owner deletes); the copy-home-first and the immediate server deletion are S-8 brief items 3 and 4. Commit 588af078.

**Fix.** Delete sends the shared project, still shared, to the owner's Trash, restorable as it was; "Delete forever" in Trash ends it; no sentence about history.

### 6. File ▸ Save, greyed, in a shared project

**What the writer meets.** File ▸ Save and ⌘S stay, unavailable, with "This project saves as it changes." (`commands.ts:753-765`). The code's own comment says "Google Docs has no Save".

**What the precedents do.** A §5 and its "must meet": "There is no manual save action in any of the three".

**Where it came from.** S-6a brief item 5: "Save and ⌘S stay in the menus, unavailable for a shared project, with the reason on hover". Commit 4e305287. The house rule of ADR 0047 (grey, never hide).

**Fix.** No Save row and no ⌘S in a shared project, hidden the way File ▸ Share… is hidden when accounts are off; the owner rules against ADR 0047 here.

### 7. The link needs sign-in, and a link visitor shows by name

**What the writer meets.** General access reads "Anyone signed in who has the link can open it." (`ShareWindow.tsx:604`; Help, `helpContent.ts:1524`). A signed-out visitor is sent to Sign in first (`useProjectLink.ts`). Once in, a link-only visitor's face, caret flag and history entries carry their account name.

**What the precedents do.** A §4, Docs: "People you didn't invite individually will show as anonymous animals when they're in the file ... because the rule is about the grant, not the identity." A §11 table, Docs: "No account required for a link visitor; shown as an anonymous animal". Figma: "an unresolved contradiction" (also ADR 0236's stated limits). Notion requires an account for an invited guest, not for a link.

**Where it came from.** S-5 (`useProjectLink.ts`: "Someone signed out who opens the link is asked to sign in first, as Docs asks") and S-3's socket "only for a signed-in person with a role" (ADR 0236 §6). Commit cf52a0a4.

**Fix.** Show link-only visitors anonymously, as Docs does; whether a link needs an account is the owner's call (Docs: no).

### 8. A removed person's copy handed to them as their own

**What the writer meets.** Someone who shared a project from this computer, transferred ownership, and was later removed, gets the frozen share-time copy (finding 1) turned into an ordinary project of theirs, with "“X” is no longer shared. It is on this computer only." (`StudioProvider.tsx:2548-2549`, `LibraryPage.tsx:234`).

**What the precedents do.** A §8, Figma: "They can't open or edit the file or folder". Docs: people "can make a copy of the file until you permanently delete it": a copy they made themselves while they had access, not one handed to them at removal.

**Where it came from.** The remains brief, item 1 ("a linked local copy is unlinked and kept as the writer's own project ... as Stop sharing leaves the owner's copy"). Commit 7a5ed525. Stop sharing's shape reused.

**Fix.** Removal ends access and nothing more: "You no longer have access to “X”." (the studio's own other sentence, `StudioProvider.tsx:2551`); the frozen copy goes with finding 1.

### 9. Pressing a face jumps once to that person's place

**What the writer meets.** The faces left of Share; a press opens that person's document at their caret, once (`PeopleHere.tsx`; Help: "click one to go where that person is").

**What the precedents do.** A §4, Figma: "clicking a person's avatar enters a presentation/follow mode that tracks their view, and this following is opt-in and can be 'temporarily disabled'". Docs: "a title-bar face-row [was] not found stated on any page fetched this pass — **not found**".

**Where it came from.** S-6b brief, screen 8 ("clicking a face goes to the document and place that person is in"). Commit d988451f.

**Fix.** Figma's follow: the press follows that person's view until the writer acts.

### 10. Named versions pulled into their own group at the top

**What the writer meets.** Version history shows "Named versions" first, then every version by day (`VersionHistoryPanel.tsx:418-433`); Help: "Name a version to keep it at the top." (`helpContent.ts:1560`).

**What the precedents do.** A §7, Docs: every version listed "with a toggle to 'only show named versions'". Notion: "a plain chronological list rather than named/grouped buckets".

**Where it came from.** S-7 brief: "named versions sit at the top", from the owner's checkpoint screen 11, passed on 2026-09-23. Commit 8762b0f3. Passed by the owner, but not in the grounding.

**Fix.** One list by time with names inline; "Only show named versions" does the rest.

### 11. What a version is: a snapshot after ten minutes of change, or when the last person leaves

**What the writer meets.** How many entries Version history holds, and where they break.

**What the precedents do.** C §5: "How Google Docs groups changes into versions ... **still not confirmed at the mechanism level**"; the only description is a secondary source's "arbitrary blocks of time" expandable "down to the minute".

**Where it came from.** S-7 brief: "What part A could not confirm (how Docs groups edits into versions) is decided here". Commit 8762b0f3.

**Fix.** None grounded; a hands-on look at Docs' list before the grain is kept.

### 12. Colour dots per editor in the history list

**What the writer meets.** Each version lists its editors with a dot in their colour, and the page shows each person's changes in that colour (`VersionHistoryPanel.tsx:239-247`). ADR 0236's stated limits: "a person's history colour is their order of first change and may differ from their caret's."

**What the precedents do.** A §7, Docs: "per-editor color-coding of the history list itself was not confirmed on the fetched page". Notion: "full per-editor colour-coding on the list itself was not confirmed".

**Where it came from.** S-7 brief (checkpoint screen 11, "each with the colours of who edited"). Commit 8762b0f3.

**Fix.** Check Docs by hand; if kept, one colour per person, the caret's.

### 13. Deleting a document inside a shared project puts it in the deleter's own Trash

**What the writer meets.** "Moved "X" to Trash" with Undo. The document leaves the shared project for everyone, and the only copy that can bring it back is in the deleter's Trash, in that browser (`trashStore.ts:85-107` stores in the writer's own storage; `sharedProjectsDoor.ts:80` keeps Trash on the writer's own door). Nobody else can restore it, and the copy stays on that computer after the person loses access.

**What the precedents do.** Part A has no line on deleting part of a shared file; its recovery shapes are the file's own history (A §7: Figma and Notion restore "non-destructive of history").

**Where it came from.** The session's split of storage in S-6a (Trash stays the writer's own). Commit 4e305287.

**Fix.** The owner rules; the nearest grounded shape is recovery from the project's own history, open to every editor, not one person's Trash.

### 14. Emails telling people their access ended

**What the writer meets.** "[Name] removed you from [Project]", "[Name] deleted [Project]", and "[Name] stopped sharing [Project]" (`sharingEmails.ts:52-57`).

**What the precedents do.** No A §8 product paragraph names an email to the person removed: Docs "Remove access"; Figma "They no longer appear in the Share list"; Notion "it will no longer be visible to them". The only support is the grounding's own summary line, "Removal is an explicit, notified, non-silent event in every product checked", which none of the three paragraphs above it backs.

**Where it came from.** S-8 brief item 5, citing "removal is always explicit and notified (part A §8)". Commit 588af078.

**Fix.** Send none, unless a hands-on check finds one of the three does.

### 15. "All comments" reaches only owners and editors

**What the writer meets.** Notifications: "All comments — New comments in the projects you own or edit, plus replies and mentions." (`NotificationsWindow.tsx:30`). A commenter or viewer who picks it gets no new-comment emails (`commentNotices.ts:181-182`).

**What the precedents do.** A §10, Docs: "All comments: You'll be notified about all new comments". Figma's "Everything" covers "any comments made on the file".

**Where it came from.** S-9 brief item 2 ("the project's owner and editors who chose 'All comments'"). Commit b175978b.

**Fix.** "All comments" means every new comment in every project the person is in.

### 16. "Share with name@example.com" in the @ list shares at once

**What the writer meets.** Typing @ and an outside address in a comment offers "Share with …"; choosing it adds the person as a Commenter and emails them at once, before the comment is posted, with no role choice (`MentionField.tsx:113-163`), then "Shared with X. They can comment."

**What the precedents do.** A §10 has nothing on mentioning someone without access, though the file's own comment says it was "checked in the grounding's part A §10".

**Where it came from.** S-9 brief item 1 ("as Docs does"). Commit b175978b.

**Fix.** Check Docs by hand; at least ask when the comment is posted, with a role, since it shares the whole project.

### 17. Faces beside documents in the project tree

**What the writer meets.** Small faces on each document someone is in (Help: "their faces sit by the document they are in, in the project tree").

**What the precedents do.** A §4, Notion: "Which page or tab a person is on, beyond the currently-open page itself, was not found stated — **not found**". Figma's §4 names avatars at the top right and cursors, nothing by a page.

**Where it came from.** S-6b brief ("Figma's faces on the page a person is in, used here for the document in the project tree"); ADR 0236 §6 checkpoint ("Figma for faces on a document in the tree"). Not in the grounding. Commit d988451f.

**Fix.** Check Figma's pages panel by hand, or remove.

### 18. Comment emails wait five minutes

**What the writer meets.** Comment and reply emails go out five minutes after the first one, grouped by author (`commentNotices.ts:42`).

**What the precedents do.** A §10, Figma: "Notifications from comments are grouped and sent every 30 minutes." Notion: sent "if you don't have Notion open ... or ... you haven't seen a notification within five minutes".

**Where it came from.** ADR 0236 stated limits: "the five-minute wait is the session's pick, the grounding giving no Docs figure". Commit b175978b.

**Fix.** Figma's 30 minutes, or Notion's rule (email only what is unseen after five minutes).

### 19. Deleting an account refused while owning a project others are in

**What the writer meets.** "You own “X”, which other people are in. Transfer ownership or stop sharing it, then delete your account." (`apps/share/src/projectsStore.ts:775-781`).

**What the precedents do.** Part A and part B have no product line on it.

**Where it came from.** ADR 0236 stated limits: "the safe default the builder chose, not a documented precedent, and Google's own practice may differ". S-2, then S-8 item 6 for the wording. Commit 588af078.

**Fix.** The owner rules; the sentence loses "or stop sharing" either way.

### 20. A second transfer replaces the waiting one

**What the writer meets.** While a transfer waits, the owner can pick "Transfer ownership" on someone else, which silently replaces it (`ShareWindow.tsx:537-542`).

**What the precedents do.** A §2 names only that a personal-account recipient "gets an email and must accept or decline".

**Where it came from.** ADR 0236 stated limits: "a waiting transfer asked again is replaced, a choice without a precedent". Commit 588af078.

**Fix.** One transfer at a time: "Transfer ownership" greyed on others until the waiting one is cancelled.

### 21. "A document can't be moved out of a shared project."

**What the writer meets.** That refusal, as a notice, when a change would take a document out (`StudioProvider.tsx:389-390`).

**What the precedents do.** Part A says nothing on moving part of a shared file elsewhere.

**Where it came from.** S-6b brief ("or unavailable with its reason if a move would take a document out of the server without the owner"). Commit d988451f. The two storage doors.

**Fix.** The owner rules; low reach, since Move to was cut by ADR 0135.

---

## Part 2 — Precedent claimed, but the grounding does not carry it

Each rests on a named product the grounding never read. Low visibility unless stated.

| What the writer meets | The claim, and where | What the grounding says |
|---|---|---|
| The sign-in window: "Sign in to Katib Studio", Continue with Google, "or", Email, Continue; "Check your email", "We sent a 6-digit code to …", Code, Sign in, "Send a new code", "Use a different email" (`SignInWindow.tsx`) | "Notion's and Figma's own sign-in", named by the main session in the windows-fix brief; commit efcdc0bb | Part B covers Better Auth's mechanism only (six digits, five minutes, three tries); no product screen |
| "Your name" after a first code sign-in | The main session's review of S-4; the file says so: "not a claim in the grounding"; commit cf511f16 | Nothing |
| Account window: "Download your data" (a JSON file), "Type [email] to confirm" before Delete account | "Notion's and Figma's own account settings", the owner's ruling (S-4 brief); commit cf511f16 | B §5.3 covers the law on portability, not a product screen |
| Transfer: "When they do, you become an editor." and "Pending owner" | Docs (S-8 brief) | A §2: only "the recipient gets an email and must accept or decline" |
| A commenter may resolve only their own comments; "You can change only your own comments." | Docs (S-6b) | Not in part A; ADR 0236 stated limits: "not checked against Docs" |
| An address with no account waits as "Invited" and joins at its first sign-in | "Access by email, as Docs" (S-5 brief) | Part A has no line on inviting an address without an account |
| The Share dialog's two views: Copy link and Done; typing switches to the role, Notify people, the note, Cancel and Send | Docs' two views and Notion's switch on typing, named by the main session in the windows-fix second-pass brief | A §1 names the field, the role, the message, "Notify people", Send, General access and "Copy link"; no views, no Done |
| "Switch account" under Request access | Docs' own page (`NoAccessWindow.tsx` header) | A §3, Docs: "You need access" with "Request access" and a note; no switch |

---

## Part 3 — On precedent, in different words

- **Share dialog field:** "Add people by email". Docs: "Enter a recipient" (A §1); Figma: "Enter email addresses or user group names".
- **The note:** "Add a note". Docs: "Add a message to your notification email" (A §1). The studio avoids "message", reserved by ADR 0158 (`vocabulary.test.ts`).
- **General access lines:** "Only people with access can open it." Docs: "Only people with access can open the file". The link line, see finding 7; Docs: "Anyone who has the link can use your file".
- **Requests:** "Approve" / "Decline". Figma: "approve or deny"; Notion: "accept or deny" and "accept or ignore" (A §1, §3).
- **Ask to edit:** Figma's word, beside Docs' "View only" / "Commenting" pill. Docs' own control is "Request edit access" (A §9).
- **Saving:** "Saved". Docs: "All changes saved to Drive"; Figma: "All changes saved" (A §5, search-summary). "Offline. Changes will sync when you're back": A §5 found no offline wording for any of the three.
- **Notifications:** one setting per person (Figma's shape) under Docs' labels: "All comments" and "None" are Docs'; "Replies and mentions" is neither (Docs: "Comments for you"; Figma: "Just mentions and replies"). Docs sets it per file, under Tools → Notification settings (A §10).
- **Shared with me:** a toggle beside the Projects heading; Drive's is a place in the left sidebar (A §3).
- **Faces and the account:** an initial in a circle. Notion shows "profile photos" (A §4); ADR 0236 §4 asks Google for the picture, which the studio never shows.
- **You need access:** a window over the studio; Docs shows it as the page, and Notion as a "No access" state on the page (A §3, §9).
- **Two strings untrue in a shared project:** Help's "Owner: The person who shared it." (false after a transfer, `helpContent.ts:1528`); Version history's empty line "Each time you save, a version is kept here" (finding 4).

---

## Part 4 — Precedent halves the studio left out

- No dot or badge on Share when a request waits. Docs: "there's a dot next to 'Share'"; Figma: "a red badge on the Share button" (A §1).
- Request access and Ask to edit send no note. Docs: "a person can add a note to the file owner and click 'Send request'" (A §3, §9).
- A commenter makes no suggestions. Docs' Commenter: "can add comments and make suggestions" (A §2).
- No email on edits. Docs: "Added or removed content: You'll be notified whenever anyone adds or removes content" (A §10).
- Offline work lives only in the open tab. Nothing of a shared project is written to the device (`sharedProjectsEngine.ts` header: "Nothing here is written to the browser's storage but the writer's own view state"). A shared project is never dirty, so closing the tab gives no warning, and it cannot open offline. Figma: "edits now save to disk when a document becomes disconnected from the server so changes persist even if the tab with Figma closes" (A §5). ADR 0236 §4 ("keeps its copy on the device") and Help ("Keep working without a connection") both say more than the code does.

---

## What removing Stop sharing touches

These strings name Stop sharing and must change with it: `ShareWindow.tsx` (`HISTORY_COMES_HERE`, the section at 626-649); `LibraryPage.tsx:332` ("Transfer ownership or stop sharing first."); `apps/share/src/projectsStore.ts:777-780` (account deletion); `apps/share/src/sharingEmails.ts:54-55, 81-82` ("stopped sharing", English and Arabic); `helpContent.ts:1528` and `1571-1573`; the notice "“X” is no longer shared. It is on this computer only." (`useSharedProjectActions.ts:150`, and reused by finding 8); ADR 0236 §1 point 9 and row S-8.
