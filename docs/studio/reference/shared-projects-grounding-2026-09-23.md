# Shared projects — grounding for T1 (S-1)

The one grounding pass for ADR 0236's build (ADR 0222 §5), run on 2026-09-23 after the owner's ruling that working together is a shared project on the studio's server with sign-in, members and roles. Four read-only passes ran in parallel from one pinned brief, each by Claude Sonnet 5 as a subagent, on HEAD `4d8510b3`; their files are kept here whole and in order, and the offline test's script is at the end so it can be run again. Three research entries came out of it: `research/team-sharing-in-docs-figma-notion.md`, `research/sign-in-on-cloudflare.md`, `research/a-project-server-on-durable-objects.md`. What the plan takes from this file is decided in ADR 0236, not here.

The main session checked before relying on them: Vercel's acquisition of Better Auth on 7 July 2026, with the library staying MIT-licensed (vercel.com/blog/vercel-acquires-better-auth, read 2026-09-23); the offline test's method and its three losses (part C §2), read in full.

- Part A, the team shape: Google Docs, Figma and Notion, eleven questions.
- Part B, sign-in and accounts on Cloudflare.
- Part C, the project server, with the offline test.
- Part D, the studio's code.

---

# S-1 Part A — the team shape, as Google Docs, Figma and Notion do it

Written 2026-09-23 for roadmap row T1, unit S-1 (ADR 0236 §6). Read-only grounding pass, Part A of four. Source: each product's own help centre, fetched directly where possible; a claim not reached first-hand is marked search-summary.

Read first, per the brief's rule 1: `research/a-team-inside-one-studio-project.md`, `research/several-people-on-one-piece-of-writing.md`, `research/a-link-that-lets-a-guest-work.md`, `research/handing-work-to-a-second-person.md`, `research/guest-in-the-hosts-project.md`, `research/optional-accounts-and-teams.md` — all six read in full before any web search. None of the six documents the SHARE DIALOG, ROLE NAMES, ARRIVAL EMAIL, PRESENCE UI, SAVE-STATE WORDS, VERSION-HISTORY SCREEN or REMOVAL MECHANICS at the level of screen detail this part asks for — they establish mechanism and architecture, not the exact words and layout on screen — so this pass treats all eleven questions as open and goes to each product's own help centre.

## 1. The share dialog

### Google Docs

A "Share" button sits at the top right of the document, and it carries its own notice when something is waiting: "there's a dot next to 'Share'" when a share request is pending (support.google.com/docs/answer/2494822, checked 2026-09-23). Opening it shows an invite field ("Enter a recipient") with a role picker next to each name (Viewer, Commenter, Editor), an optional message field ("Add a message to your notification email"), a "Notify people" checkbox a sender can uncheck, and a Send button. Below the invite row sits "General access": a dropdown between **Restricted** ("Only people with access can open the file") and **Anyone with the link** ("Anyone who has the link can use your file"), each paired with its own role dropdown (Viewer/Commenter/Editor). A "Copy link" button sits beside General access. The dialog's own "People with access" list shows everyone already granted access; a Viewer or Commenter "can't directly share the file with others" — that control shows for Editors and the owner only. Source: support.google.com/docs/answer/2494822 (checked 2026-09-23, fetched directly).

### Figma

The Share entry sits in the file's top-right corner. Opening it shows an invite field ("Enter email addresses or user group names," comma-separated) with a per-person permission adjustment before sending. General access is a separate section with graded options depending on plan: "Anyone" (outside the organization), an organization-level option, a workspace-level option (Enterprise only), or "Only invited people" — each option also carries its own role. A "Copy link" button sits alongside. The dialog's own "list of existing permissions" shows only people explicitly invited to the file and their role — it does not show people who reach the file only through organization, team, or folder-level permissions, and it separately surfaces "what access folder members have on the file" when the file sits inside a folder. Pending edit requests show as a red badge on the Share button itself, and opening Share surfaces them for an Editor or owner to approve or deny. Source: help.figma.com/hc/en-us/articles/360040531773-Share-files-and-prototypes (checked 2026-09-23, fetched directly); help.figma.com/hc/en-us/articles/4408435431319-Request-to-edit-a-file (checked 2026-09-23, search-summary).

### Notion

"Share" sits "at the top of any page." Inviting is one field that does two things: type a workspace member/group's name, or a bare email address for someone outside the workspace (a **guest**). Each invitee gets a permission dropdown before the Invite button is pressed: **Full access**, **Can edit**, **Can comment**, **Can view** (exact definitions in §2). General access is a separate control in the same panel with three settings: "Only people invited," "Everyone at {your workspace}," and "Anyone on the web with link" — the last carries an optional link-expiration setting. A "Publish" tab in the same dialog is the separate mechanism for a page rendered to the open web. A "copy the page's link" control sits in the dialog. The owner's list of existing access shows who has the page and their level, changeable from the same dropdown; a person can be removed by clicking "Remove," after which "it will no longer be visible to them." Source: notion.com/help/sharing-and-permissions (checked 2026-09-23, fetched directly).

## 2. Roles

### Google Docs

Three named roles plus the owner. **Viewer**: "You can find the file, but you can't change or add comments." **Commenter**: "You can add comments and make suggestions, but you can't change the file's content." **Editor**: "You can make changes to the file, accept or reject suggestions, and add comments." (support.google.com/docs/answer/16722399, checked 2026-09-23, fetched directly). Only Editors (and the owner) can share the file onward — Viewers and Commenters "can't directly share the file with others" (same page). Changing another person's role is an Editor/owner action reached from the same "People with access" list, by the down-arrow next to their name; the fetched page states an editor's ceiling explicitly: "an editor can't change the owner." Moving ownership is a separate, named action, not a role change: "Find the file you want to transfer, right-click, click Share, and next to the recipient's name, click the down arrow and select Transfer ownership." A personal Google account can only transfer to someone the file is already shared with, and cannot transfer to a work/school account at all; inside a work/school account, ownership can be transferred only within the same organization and "doesn't require the new owner to accept." On a personal account, the recipient gets an email and must accept or decline. Source: support.google.com/drive/answer/2494892 (checked 2026-09-23, search-summary — page title and steps corroborated by search extract, not independently re-fetched in full this pass).

### Figma

Two base roles at the file/folder/team level: **Can view** — "People with `can view` access can only perform certain 'read only' actions, like inspecting properties, following, and commenting" (viewers CAN comment — see §9). **Can edit** — "People with `can edit` access can make changes to files and folders." Above those, on team objects: **Admin** — "extra administrative rights within the team… can manage any team settings, including shared libraries" — and **Owner** — "Every team, folder, or file has an owner. There is only one owner per team. The owner is the person that created the team." Anyone with can-edit access or higher on a file/folder can change permissions on that file/folder — sharing onward is not reserved to admins at the file level. At the team level, can-edit members can invite others, create/move folders, remove members and rename the team; only admins/owners can additionally "update collaborator permissions" and "transfer ownership" — "Only the team owner can transfer ownership." A platform-level admin (paid plans) can override any of this: "you can change permissions on files, folders, and teams across your plan, even where you don't have `can edit` access" — explicitly to "restore access when a file owner is unavailable, has left your plan, or when someone is locked out of work they need." Sources: help.figma.com/hc/en-us/articles/1500007609322-Guide-to-sharing-and-permissions, help.figma.com/hc/en-us/articles/360039970673-Team-permissions (both checked 2026-09-23, fetched directly).

### Notion

Two separate role systems stack: a **workspace** role (Owner, Membership Admin — Enterprise only, Member, Guest) and a **per-page** permission (Full access, Can edit, Can comment, Can view), and the page-level one is what most of this question is about. Exact definitions, quoted: **Full access** — "People with full access to a page can edit any of the content it contains and share the page with anyone they want" — this is the only page-level tier that can share onward or change other people's page permissions. **Can edit** — "should be able to edit the content on the page, but not share the page with others." **Can comment** — "should only have the ability to comment on a page. They won't be able to edit or share the content." **Can view** — "can read the content on the page, but they won't be able to comment, edit, or share." At the workspace level: **Workspace owners** "are admins who can manage workspace settings, delete a workspace, and manage other workspace owners, admins, members, and guests." **Members** are the default role for anyone in the company, with full workspace access; **Guests** are external, page-by-page only — "They can't be given workspace-wide access. They must be invited to individual pages in order to view them and their sub-pages." Promotion is named directly, not just implied: "Members can be turned into workspace owners," and, on Enterprise, into membership admins. Only organization owners can assign or remove the admin role. Sources: notion.com/help/sharing-and-permissions, notion.com/help/whos-who-in-a-workspace (both checked 2026-09-23, fetched directly).

## 3. Arriving

### Google Docs

Shared items land in **"Shared with me"** in Google Drive (drive.google.com, left sidebar); the listing there shows the date shared, the file's owner and its type (support.google.com/drive/answer/2375057, checked 2026-09-23, search-summary). Opening a link without access shows a **"You need access"** message with a **"Request access"** (or "Request edit access") control; a person can add a note to the file owner and click "Send request," the owner gets an email, and can open the file to grant access. Requesting access needs the requester to be signed in and online; a "Request edit access" button that appears disabled usually means the owner has turned off access requests entirely, in which case the only route is contacting the owner directly (support.google.com/docs/answer/6239515, checked 2026-09-23, search-summary). The invitation email's own exact copy was not reached this pass — **not found**, flagged rather than guessed.

### Figma

An invited person gets an email — "Figma will send you an email when you're invited to a specific file or folder" (and separately for a team invite) — plus an in-app notification with "Accept" and "Decline" controls; a pending invite can be left unanswered and accepted later. A Figma account is required to accept a file, team, or organization invitation. A **link**-based visitor is different: if general access is "Anyone with the link," a person "can join the file simply by opening the link," with no invitation or acceptance step — this pass did not find a stated account requirement for that specific link-open case (the corpus's own `a-link-that-lets-a-guest-work.md` §3 already flags this exact gap: "a visitor with an edit link is asked to sign in or create an account first," search-summary only, contradicting the plain reading of "simply by opening the link" — worth a direct look before relying on either). A person with view-only access sees an **"Ask to edit"** control in the toolbar rather than a blocked page; clicking it emails and in-app-notifies the file's owner/editors, who approve or deny from the Share dialog (a red badge appears on the Share button when a request is pending). Accepted files/teams appear in the left file-browser sidebar, not a separately named "Shared with me" — this pass did not find Figma's own equivalent term for that view. Sources: help.figma.com/hc/en-us/articles/1500008023902-Accept-invitations, help.figma.com/hc/en-us/articles/4408435431319-Request-to-edit-a-file (both checked 2026-09-23; Accept-invitations fetched directly, Request-to-edit-a-file search-summary).

### Notion

A guest "will receive an email with a link to the page." A guest needs a free Notion account; if they don't have one, "they'll be prompted to create one when accepting your invitation" — the account is a required step, not optional, which sets Notion apart from every no-account-write product the corpus's `a-link-that-lets-a-guest-work.md` names. Once accepted, they "appear in your member list with their expiration date shown" (Notion supports a link/invite expiration on the guest grant itself). Where shared items land differs by who is looking: a page shared with a workspace member shows in the **"Shared"** section of that member's own sidebar; a guest, by contrast, "do not appear in the workspace sidebar. They cannot see the full workspace page tree" — a guest's whole view is the specific pages (and their sub-pages) they were invited to, nothing wider. Opening a page with no access at all shows a **"No access"** state with a request control: selecting it "sends a request, which will notify the page's creators or editors, who can choose to accept or deny your access request." A person who already has some access (view/comment) and wants more uses a different, named control inside Share itself: "Open the dropdown next to this information and select 'Request edit access,' which will go to the page creator who can accept or ignore it." Sources: notion.com/help/sharing-and-permissions (checked 2026-09-23, fetched directly, for the request-access flow); search-summary for the guest email/account/expiration and sidebar-placement details, drawn from notion.com/help/add-members-admins-guests-and-groups and notion.com/help/sharing-and-permissions extracts (checked 2026-09-23, not independently re-fetched verbatim for every quoted line).

## 4. Presence

### Google Docs

Each person editing shows as a named, colored cursor at their live position in the text — "if another editor happens to be viewing that part of the document, they can see edits as they occur" — colored per editor (search-summary, exact page not fetched in full this pass; corroborated by a dedicated page for Slides specifically, "View live pointers on Google Slides," support.google.com/docs/answer/13853477, not independently fetched). Whether a person is shown by name or as an anonymous icon depends on how they arrived, not on whether they are signed in: "People you invite individually will show by name when they're in the file. People you didn't invite individually will show as anonymous animals when they're in the file" — a link-based visitor gets a random animal face and color even if fully signed in to a real Google account, because the rule is about the grant, not the identity (support.google.com/docs/answer/2494888, checked 2026-09-23, fetched directly — this corrects a common assumption named explicitly in the corpus's own `handing-work-to-a-second-person.md` §6: "Google Docs' anonymous animals are not a signed-out fallback"). Idle/away states and a title-bar face-row were not found stated on any page fetched this pass — **not found**.

### Figma

"Every user in the document gets an avatar in the top right corner. In addition to showing who's present, avatars are also useful for presentations" — clicking a person's avatar enters a presentation/follow mode that tracks their view, and this following is opt-in and can be "temporarily disabled" (figma.com/blog, "Multiplayer Editing in Figma," checked 2026-09-23, fetched directly). Cursors are colored per person with their name floating beside the cursor, shown live at their canvas position: "We show the cursor and selection of all active participants because it provides important context" about where each person is working. Colors are assigned by Figma, not chosen by the person — community forum reports converge on this (people asking to "define own user color," a still-open feature request) and on colors visibly repeating/changing across sessions rather than being a stable per-person identity (forum.figma.com threads, checked 2026-09-23, search-summary). Cursors can be turned off by a viewer who finds them distracting: View → "Multiplayer cursors." Idle/away state was not found stated on any page fetched this pass — **not found**.

### Notion

Presence is shown as **profile photos in a bar at the very top of the page** — face avatars rather than named colored cursors — and the bar itself carries an idle signal directly: "avatars appearing faded out if that person is not currently looking at the page" and unfaded when they are (notion.com/help/sharing-and-permissions, checked 2026-09-23, fetched directly). This matches the corpus's own earlier finding in `several-people-on-one-piece-of-writing.md` §1 that Notion shows "moving profile photos rather than named cursors," now with the specific idle/away mechanic (fading) that pass did not capture. A live colored text-selection cursor with the person's name, the way Google Docs and Figma show it, was not found stated for Notion on any page fetched this pass — **not found**; the corpus's existing entry is consistent with this (it also found only "moving photos," no named cursor). Which page or tab a person is on, beyond the currently-open page itself, was not found stated — **not found**.

## 5. Saving

### Google Docs

A "document status" indicator sits beside the file title/name at the top of the window, and cycles through states as a person types: a cloud-with-checkmark icon reading (in words) **"All changes saved to Drive"** is the resting state; while typing it switches to **"Saving…"** with a sync icon, then returns to the saved state a few seconds after typing stops. Clicking the status ("See document status") opens detail on save and network state, including whether the file is available offline (search-summary of Google's 2020 product-update post and its own support thread, workspaceupdates.googleblog.com/2020/06/new-save-status-online-offline-google-docs.html and support.google.com/docs/answer/6388102; checked 2026-09-23, not independently fetched verbatim this pass for the exact indicator strings — flagged as search-summary).

### Figma

No manual save button exists at all; a status line at top-center of the window reads **"All changes saved"** as the resting state once autosave has caught up, and the product's own engineering blog states the save cadence directly: work is "synced to your Figma account every few seconds" while online, needing "no manual action… as long as you stay logged in and connected to the internet" (search-summary for the exact "All changes saved" string and cadence, forum/product-explainer sources, checked 2026-09-23; the mechanism below is first-hand). Figma's own engineering blog on autosave states the offline case explicitly: "edits now save to disk when a document becomes disconnected from the server so changes persist even if the tab with Figma closes" — a local disk save, not just an in-memory queue (figma.com/blog/behind-the-feature-autosave, checked 2026-09-23, fetched directly). The exact on-screen wording for an offline or disconnected state (as opposed to the connected "All changes saved" state) was not found on a page fetched this pass — **not found**.

### Notion

No manual save button; Notion's own positioning is a real-time-sync model where "every change... [is] automatically saved and synced across your devices almost instantly" (search-summary, checked 2026-09-23, not an independently fetched official-help sentence). A small syncing icon near the page title is the on-screen indicator, and Notion's own offline guide points a person at it directly for confirmation after reconnecting: "check the sync indicator to make sure your changes are saved" (notion.com/help/guides/working-offline-in-notion-everything-you-need-to-know, checked 2026-09-23, fetched directly). A resting-state/in-progress word pair as explicit as Google's "All changes saved"/"Saving…" was not found on any Notion help page fetched this pass — **not found**, flagged rather than guessed.

## 6. Offline

### Google Docs

Offline access is opt-in per Drive account (Drive Settings → "Offline" toggle) and needs Chrome or Edge plus the Google Docs Offline extension; a file must separately be marked "available offline" (File → "Make available offline"). While offline, "you can still create, view, and edit files" in Docs, Sheets and Slides. On reconnecting, edits sync automatically; "other users with access to the file will not be able to see the changes you have made until you regain an internet connection and sync your files" (support.google.com/docs/answer/6388102, checked 2026-09-23, fetched directly, corroborated by search). **What happens when two people changed the same passage while apart is not stated on this page** — no conflict/merge wording was found; a community thread titled "Multiple people editing the same doc offline - how are changes synced?" exists but was not fetched this pass (search result title only). This gap matches the corpus's own finding that Google's merge mechanism (widely described elsewhere as operational transformation) has no first-party page describing it (`several-people-on-one-piece-of-writing.md` §12). **Not found**, stated rather than guessed.

### Figma

Figma's own help page states offline is narrow and file-scoped, not a general mode: while offline a person can "create one new Figma file," build layers and basic shapes, use components already present in the currently-open file, play already-loaded prototypes, edit layer properties, run plugins that need no external browser API, and "save your files to your computer in .fig format." They explicitly **cannot**: "open files that were created while you were online" (i.e. anything not already open), search or insert library components, install new plugins or run ones needing external APIs, view or create version history, or "use any multiplayer features" at all — offline is single-player by construction. On reconnecting, "Figma will apply your offline changes when you reload the tab" and saves them once the connection returns. **The conflict case is stated directly, unlike Google's page**: "If you're working on a file with others, there may be some differences between the latest version of the file and your offline changes. Figma will let you know if there are any conflicting changes via a notification" — the mechanics of resolution beyond that notification were not stated on the fetched page. Source: help.figma.com/hc/en-us/articles/360040328553-What-can-I-do-offline-in-Figma (checked 2026-09-23, fetched directly).

### Notion

Offline is per-page and per-device, not a blanket toggle: open a page, tap the "•••" menu, turn on **"Available offline"** — the page then downloads to that device. Notion's own guide states plainly this does not cascade: "Making a page available offline on your phone won't automatically make it available offline on your laptop," and a marked parent page does not pull its children with it — "child pages don't auto-download... its sub-pages aren't included." Offline mode itself is native-app-only — "Offline mode doesn't work in the browser," desktop (Windows/macOS) and mobile (iOS/Android) only. While offline, a person can "view, edit, and create pages," but "elements that require a live connection, such as embeds, forms, or buttons, will be unavailable." On reconnect, changes "save locally and sync automatically." **Notion is the one product of the three that states its own conflict mechanism outright, not just that a conflict notification exists**: "Text merges happen automatically, with non-text changes (like images) sometimes needing a quick review," and "your updates save seamlessly once you're back online, even if others edited the page at the same time." No further detail on the automatic text-merge algorithm itself (word-level, character-level, CRDT or OT) was found on the fetched page — **not found** for that specific mechanism, though the outcome is stated more plainly here than on either Google's or Figma's own fetched pages. Source: notion.com/help/guides/working-offline-in-notion-everything-you-need-to-know (checked 2026-09-23, fetched directly).

## 7. Version history

### Google Docs

Opens from the top right: click **"Last edit"** (or File → Version history → "See version history"). The panel lists versions; by default every autosaved version is shown, with a toggle to "only show named versions." A version can be explicitly named: "Click More … Name this version" — capped at "up to 40 named versions per document" (15 for a spreadsheet). Each entry states who updated the file (the page's own words: "You can find who updated the file and their changes"); per-editor color-coding of the history list itself was not confirmed on the fetched page. Restoring: "At the top, click Restore this version … Restore." The fetched page does not state, in so many words, whether restoring creates a new version on top (non-destructive) or overwrites forward history, nor what collaborators who have the file open at that moment see happen — **not found**, flagged rather than guessed. Source: support.google.com/docs/answer/190843 (checked 2026-09-23, fetched directly).

### Figma

Anyone with Can-view access can already open and browse a file's version history; only Can-edit access lets a person "create, name, remove, or restore" a version (search-summary, help.figma.com and corroborating forum threads, checked 2026-09-23). A version can be named for later recall ("Save a version," custom name). Selecting a version previews it in the viewport rather than opening a separate diff screen; Figma does **not** offer side-by-side comparison — "you must switch between versions to view differences." Restoring is non-destructive of history: "When you restore a version, Figma will add two autosave checkpoints to the file's version history: a checkpoint that saves the current version up until you clicked Restore This Version, [and] a checkpoint at the same timestamp for the version you just restored" — the pre-restore state is itself preserved as a checkpoint, not overwritten. The same non-destructive-checkpoint mechanism is also how Figma's live multiplayer merge system handles a real conflict, per the engineering blog already quoted in §5/§6: a checkpoint is created "before and after applying the diff," specifically because "effectively representing diffs visually for a 2D design document is still an unsolved problem in the industry" — version history doubles as the undo path for a bad automatic merge, not only for manual browsing. What restoring shows to OTHER people who have the file open at that moment was not found stated on any page fetched this pass — **not found**. Sources: search-summary of help.figma.com's version-history page and forum corroboration (checked 2026-09-23); figma.com/blog/behind-the-feature-autosave (checked 2026-09-23, fetched directly, for the checkpoint mechanism).

### Notion

Reached from the "•••" menu at the top right of a page → **"Page history"** (called "Version history" and "Page history" interchangeably across Notion's own pages). The list is organized by time, a plain chronological list rather than named/grouped buckets the way Google's panel toggles between "all" and "named only." Every change entry records "who made those changes and when," though full per-editor colour-coding on the list itself was not confirmed on the fetched text. History depth is plan-gated, a genuinely different shape from Google's or Figma's uncapped-by-plan history: **30 days on Personal or Team plans, indefinitely on Enterprise**. Restoring: opening a past version and clicking "Restore" makes it "your current one" — and restoring is explicitly non-destructive of the intervening history, the same shape as Figma's checkpoint: "even if you or someone on your team restores a past version, you can always go back to the page as it was during any point in the past 30 days by opening Version history again." A narrower recovery path exists alongside full restore: copy specific blocks out of an old version and paste them into the current page, rather than restoring the whole page. Change display: "Text edits (what was added, removed, or changed)" and "Blocks that were added or deleted" are shown with highlights, but Notion's own page is explicit about the ceiling of this: "Version history shows the main highlights, but it won't capture every single change" — not a complete diff. One structural difference from a plain page is named directly: "Restoring a database may affect existing database views, as well as how other people see the database" — a database's restore has a wider blast radius than a text page's. What restoring an ordinary (non-database) page shows to someone else who has it open at that moment was not found stated — **not found**. Sources: notion.com/help/duplicate-delete-and-restore-content (checked 2026-09-23, fetched directly); search-summary corroboration for the menu path and "Page history" naming (checked 2026-09-23).

## 8. Removal

### Google Docs

Removing a person: from the "People with access" list, the down-arrow next to their name offers "Remove access." The fetched page's own words on what remains afterward: "People that can view, comment, or edit can make a copy of the file until you permanently delete it" — i.e. anyone who had access before removal may already hold a copy, and removing access does not reach back into a copy already made. Narrowing general access from "Anyone with the link" to "Restricted" is the same dropdown ("Under 'General access', click the Down arrow. Select Restricted"); the fetched page states this "overrides inherited parent folder permissions" but does not explicitly say whether a person who already opened the link keeps a live session — **not found** for that specific point. Source: support.google.com/docs/answer/2494893 (checked 2026-09-23, fetched directly).

### Figma

Removing a person's access is stated plainly: "They no longer appear in the Share list. They can't open or edit the file or folder unless they still have inherited access through an organization, team, or folder." One residual effect is named explicitly: "If they left comments before removal, they may continue to receive email notifications on those existing threads" — the comment thread itself, and its notifications, outlive the person's access. What happens to a local .fig export they already saved, or to a person leaving a team voluntarily versus being removed, versus a shared file being deleted outright, was not stated on the fetched page — **not found** for all three, flagged rather than guessed. Source: help.figma.com/hc/en-us/articles/360040530793-Remove-or-adjust-access (checked 2026-09-23, fetched directly).

### Notion

Notion draws a sharper distinction than Google or Figma between the SIZE of what is being removed. Removing a **member from the workspace entirely**: "that person will instantly lose access to the workspace, and pages from the Private section of their left sidebar will be hidden from view" — not deleted, hidden, and specifically reversible within a window: "If a user has left and rejoined a workspace within the last 30 days, their private pages, shared pages, group membership, and teamspace membership will be restored upon rejoining." Removing from a **teamspace** (one team inside the workspace) is narrower: the person "keeps workspace membership but [is blocked from] one team's content" — everything else they can reach stays reachable. Removing a **page guest** is the narrowest: "removing page guests stops access to a single page" only. Notion's own page-level "Remove" control (§1) produces this narrowest case directly: the page "will no longer be visible to them." What becomes of a member's or guest's own exported/duplicated copy of content, and what a deleted (not just access-removed) shared page does to each person's access, was not found stated — **not found** for both. Sources: search-summary of notion.com/help/add-members-admins-guests-and-groups and notion.com/help/whos-who-in-a-workspace, checked 2026-09-23 (not independently re-fetched verbatim this pass for the removal-scope quotes); notion.com/help/sharing-and-permissions, fetched directly, for the page-level "Remove" wording already quoted in §1.

## 9. Role limits in the screen

### Google Docs

A Viewer or Commenter who opens a file they cannot edit sees a banner naming the restriction ("View only" or equivalent) with a **"Request edit access"** control; clicking it lets the person add a note and send the request, and the owner is emailed and can grant access from there. If the button itself appears greyed out or disabled, that means the owner has turned off access requests for the file entirely, and the only route left is contacting the owner directly outside the product (search-summary, support.google.com/docs/answer/6239515 and community-thread corroboration; checked 2026-09-23, not independently fetched verbatim). This is a banner-plus-button pattern, not silently hidden controls.

### Figma

Figma's own answer is narrower than a banner: a Can-view person sees the **same canvas and the same tools in the UI**, but attempting an edit action is what surfaces the limit, not a persistent greyed-out toolbar — a person with view access "can only perform certain 'read only' actions, like inspecting properties, following, and commenting" and reaches for the edit tools to discover they don't apply. The explicit, on-screen escalation path is the **"Ask to edit"** control in the toolbar itself — not a modal or a blocked-page message — which a Can-view person can click at any time to send the owner/editors a request, tracked visibly for the approver as a red badge on the Share button. One specific finding worth flagging as a genuine soft spot in the product, corroborated across several forum threads rather than Figma's own help page: a viewer's ability to comment on a file is a live point of confusion — some organizations want a "view-only, no comments" tier and, per the threads, it does not exist as a toggle; viewing implies commenting is possible. Sources: help.figma.com/hc/en-us/articles/1500007609322-Guide-to-sharing-and-permissions (checked 2026-09-23, fetched directly); help.figma.com/hc/en-us/articles/4408435431319-Request-to-edit-a-file and forum.figma.com threads on view-only commenting (checked 2026-09-23, search-summary).

### Notion

Notion's own permission ladder is the strictest-worded of the three about what a lower tier literally cannot reach: **Can view** — "won't be able to comment, edit, or share" — is stated as a flat, three-way negative, and a separate finding corroborates it in the UI: "any guest, member, or group with Can comment or higher access to a page can comment," meaning a Can-view person's screen has no comment affordance to reach for at all, not merely a disabled one. The escalation path is a control inside the Share panel itself, not a page banner: a person who already has some access opens Share, sees their own current level stated there, and a dropdown next to it offers **"Request edit access,"** which "will go to the page creator who can accept or ignore it." A person with genuinely **no access** at all is met with a distinct, named state on the page itself — "**No access**" — with its own request control that "will notify the page's creators or editors, who can choose to accept or deny your access request." This is a three-rung ladder (no access → some access, escalate from Share → full access) rather than the single banner-plus-button Google shows or the toolbar-plus-badge Figma shows, though the underlying idea (an explicit, visible ask-for-more control, never a silently dead button) is the same across all three. Sources: notion.com/help/sharing-and-permissions (checked 2026-09-23, fetched directly for the permission-level quotes and the Share-panel "Request edit access" flow); search-summary corroboration for the page-level "No access" state and the Can-comment-or-higher comment-affordance rule (checked 2026-09-23).

## 10. Notices

### Google Docs

Notification settings are per-document, reached from **Tools → Notification settings** (or the comment-history icon → Notification settings). Two independent groups: **Comments** — "All comments: You'll be notified about all new comments", "Comments for you: You'll be notified about @mentions and threads involving you", "None: Never receive emails about comments for that file." **Edits** — "Added or removed content: You'll be notified whenever anyone adds or removes content", "None: Never receive emails about edits for that file." These settings do not carry across documents — they must be set per file. Source: support.google.com/docs/answer/91588 (checked 2026-09-23, fetched directly).

### Figma

Email notifications are on by default and are a per-person, three-level setting, named on the page as: **"Everything"** — notifies for "any comments made on the file, @mentions that mention you (including mentions of user groups you're a part of), and replies or reacts to threads you've created or participated in"; **"Just mentions and replies"** — narrows to the @mention/reply/react subset only; **"Nothing"** — "you will not be sent any email notifications for new comments," with one carve-out stated explicitly: "you will still receive an email for @mentions that mention you even if you have this option selected" — a mention email cannot be fully silenced by this control. Comment-notification emails are batched, not sent per-comment: "Notifications from comments are grouped and sent every 30 minutes." Turning off email does not touch in-app notifications: "disabling email notifications does not disable notifications in Figma — you will still receive notifications in the notification modal in Figma, and it is not possible to disable these notifications." Source: help.figma.com/hc/en-us/articles/360039813234-Manage-your-notification-preferences (checked 2026-09-23, search-summary — the quotes above come from a search extract of the page's own text, not an independently re-fetched full page this pass).

### Notion

Reached from **Settings → Notifications**. Two triggers stated directly: "someone @-mentions you or replies to your comment," and being "added to a `Person` property in a database" (a database-specific notice type neither Google Docs nor Figma has an equivalent of, since neither has a structured-database object). Email delivery is conditional by default, not automatic-per-event the way Figma's batched digest or Google's per-file toggle are: "Email notifications are sent if you don't have Notion open at the time of the notification, or if you have mobile notifications turned off and you haven't seen a notification within five minutes" — the email is a fallback for an unseen in-app notice, not a parallel channel. A person can override that conditional behaviour with **"Always send email notifications,"** a named toggle in the same Settings → Notifications screen, to get email regardless of app state. One notice type is explicitly NOT a personal choice: being @-mentioned in a database's Person property "can't unsubscribe" individually — "you'll need to ask someone with edit access to turn off notifications in the specific person property's settings" — the control lives on the database field, not on the person receiving the notice, the one place across all three products this pass found a notification setting that is not self-service. Source: notion.com/help/notification-settings (checked 2026-09-23, fetched directly).

## 11. What the three agree on and where they differ

**Agree.** All three: put a Share entry at the top of the surface, not buried in a menu. Separate "who is invited by name" from "what anyone with the link can do," each with its own role. Give the owner/full-access holder alone (not lower roles) the power to share onward and change other people's roles. Show removal, and comment threads that outlive removal, as an explicit named act, never a silent drop. Show a visible, self-service escalation control for someone under-permissioned rather than a dead end (Google's banner button, Figma's toolbar "Ask to edit," Notion's Share-panel "Request edit access" / page "No access" state) — the corpus's own finding in `handing-work-to-a-second-person.md` §10 already names this pattern for review products; it holds for full team products too. Autosave with no manual save action and no destructive-by-default restore (Figma's and Notion's restore both add/keep a checkpoint rather than overwrite forward history; Google's page does not explicitly say either way — a real gap, not a difference). Batch or gate notification email rather than send one per event (Figma: 30-minute batching; Notion: conditional on being away/unseen; Google: per-file settings rather than global batching, the least gated of the three).

**Differ.**

| | Google Docs | Figma | Notion |
|---|---|---|---|
| Roles | Viewer / Commenter / Editor / Owner (4) | Can view / Can edit, plus Admin / Owner at team level (roughly 4, split across object levels) | Full access / Can edit / Can comment / Can view at page level, PLUS Owner / Admin / Member / Guest at workspace level (two full stacked systems) |
| Presence | Named colored cursor at live text position; link-only visitors shown as an anonymous animal even if signed in | Named colored cursor + avatar in top-right corner; click-to-follow | Face avatar in a top bar only; avatar fades when the person isn't looking at the page; no named text cursor found |
| Version history depth | Not stated as capped on the fetched page | Not stated as capped on the fetched page | Explicitly plan-gated: 30 days (Personal/Team) vs. indefinite (Enterprise) — the only one of the three with a stated retention ceiling |
| Version compare | Not found stated | Explicitly NO side-by-side compare — "switch between versions" | Highlighted additions/removals shown, but explicitly not a complete diff ("won't capture every single change") |
| Offline conflict handling | Not found stated on any fetched page (a real, named gap) | A notification tells you a conflict exists; resolution mechanics not stated | The only one of the three whose own help page states the mechanism outright: automatic text merge, manual review only for non-text content |
| Guest identity | No account required for a link visitor; shown as an anonymous animal | Link visitor identity/account requirement is unresolved even across the corpus's own two passes — a genuine unresolved contradiction, not just a gap | Account REQUIRED even for a single-page guest invite — the strictest of the three, and the only one that forces sign-up before any edit |
| Notification granularity | Per-document, two independent axes (comments, edits) | Per-person, three-level single axis (Everything / mentions+replies / Nothing), batched every 30 minutes | Trigger-based (mention/reply/database-person-property) with a conditional-by-default email and one explicitly non-self-service case (Person-property mentions, controlled by the field's editor, not the recipient) |
| Removal granularity | One level: remove access to the file | One level: remove access to the file/folder/team | Three explicit levels with different blast radii: workspace member (hidden, 30-day undo), teamspace member (narrower), page guest (single page only) |

## What the build must meet

- **A Share entry belongs at the top of the editing surface, always reachable, never nested in a menu the writer has to hunt for** — every one of Google Docs, Figma and Notion places it there (§1, all three).
- **"Who is invited by name" and "what a bare link grants" are two different controls, each with its own role, not one setting that does both** — confirmed in all three share dialogs (§1).
- **Sharing onward and changing another person's role are privileges of the top role only** (Editor/owner in Google Docs, Can-edit-or-admin in Figma, Full access in Notion) — a lower role cannot do either in any of the three (§2).
- **Moving ownership is a separate, explicit, named action from a role change**, and in the two products that document it (Google Docs, Figma) it needs either the new owner's acceptance or a same-organization constraint, never a silent transfer (§2).
- **A person under-permissioned needs a visible, self-service way to ask for more, not a dead end** — every one of the three surfaces this as a distinct control (banner button, toolbar "Ask to edit," Share-panel "Request edit access") rather than hiding or greying out silently (§9, and the arrival flow in §3 for someone with no access at all).
- **Presence is shown live, at minimum as a face/avatar for who is currently in the document**, and at most as a named colored cursor at their live position (Google Docs, Figma); an idle/away signal exists in at least one product (Notion's fading avatar) and should not be assumed automatic — it was not found documented for the other two (§4).
- **There is no manual save action in any of the three**; the product silently and continuously saves, with an on-screen indicator of the current save state, and reconnection after offline is automatic, not a step the writer performs (§5, §6).
- **What happens when two people changed the same passage while apart is not something every mature product documents plainly** — only Notion's own help page states its conflict-merge mechanism outright; Google's and Figma's own pages leave it partly or wholly unstated. This is a real finding, not a gap to paper over: a product can ship this feature successfully without publicly documenting the merge algorithm, but the STUDIO's own record should not assume one exists just because the product is mature (§6).
- **Version history should not silently destroy what it replaces.** Figma's restore adds checkpoints rather than overwriting; Notion's retains the last 30+ days regardless of intervening restores. Google's own page does not state its behavior either way — treat as unconfirmed, not as "the same as the other two" (§7).
- **Removal is an explicit, notified, non-silent event in every product checked**, and the more mature products (Notion) distinguish removal by SCOPE (one page vs. one team vs. the whole workspace) rather than having only one blunt "remove access" action (§8).
- **Comments and their notifications can outlive the access that created them** — Figma states this directly (a removed person "may continue to receive email notifications on those existing threads"); worth deciding deliberately rather than by accident (§8).
- **Notification settings should be self-service by default**, with only one documented exception across all three products to the rule that a person controls their own notifications (Notion's database Person-property mention, controlled by the field's editor) — that exception is worth naming explicitly if the studio ever builds anything like it, rather than repeating it by accident (§10).


---

# S-1 Part B — sign-in and accounts on Cloudflare

Grounding pass for unit S-1 (ADR 0236 §6), roadmap row T1. Read-only. Written 2026-09-23.

## 1. Better Auth on Workers and D1

**Runs in a Worker: confirmed by construction, not by a dedicated Cloudflare page.** Better Auth's
own docs describe it as "a framework-agnostic, universal authentication and authorization
framework for TypeScript" (better-auth.com/docs/introduction, read 2026-09-23) with no runtime
lock-in stated on that page. The dedicated `docs/integrations/cloudflare-workers` path this pass
guessed returned HTTP 404 (read 2026-09-23) — **not confirmed as an official integration page**.
What is confirmed: Better Auth ships D1 support natively (search-summary confirmation via
better-auth.com/blog/1-5 and community coverage, read 2026-09-23: "Better Auth now natively
supports Cloudflare D1 as a first-class database option, allowing you to pass your D1 binding
directly without requiring custom adapter setup") and the official Hono framework itself
publishes a worked example, `hono.dev/examples/better-auth-on-cloudflare` (found, not fetched
directly this pass).

**D1 access is through the built-in Kysely adapter, with one real constraint.** Better Auth's own
database-adapters page (better-auth.com/docs/concepts/database, read 2026-09-23) states Better
Auth talks to D1 "through Kysely," and that D1 "only accepts queries through Cloudflare Workers,"
so "the CLI cannot access it directly" — migrations run "through an endpoint" using the framework's
own `getMigrations` function, and that migration path "is only supported for the built-in Kysely
adapter." Sessions live in a table with `token`, `userId`, `expiresAt`, `createdAt`; accounts are
keyed by the pair `providerId` + `accountId`.

**The Cloudflare-native wrapper (`better-auth-cloudflare`, by `zpg6` on GitHub) is third-party, not
part of Better Auth itself.** Read directly 2026-09-23 (github.com/zpg6/better-auth-cloudflare):
MIT-licensed, **594 stars, 39 forks** (this is the wrapper's own count, not Better Auth core's —
see the maturity paragraph below for that); it states it "Seamlessly integrate[s] Better Auth with
Cloudflare Workers, D1, Hyperdrive, KV, R2, and geolocation services," adding optional KV
secondary storage, R2 file storage, and Cloudflare-derived geolocation on sessions. **This is an
independent maintainer's convenience layer, not required** — the plain Better Auth package plus
its own D1/Kysely support (previous paragraph) is enough to run on Workers + D1 directly, which
matches what `apps/share` already does with D1 (no such wrapper).

**Session model** (better-auth.com/docs/concepts/session-management, read 2026-09-23): two
cookies, `session_token` (the server-side session identifier) and, only if cookie caching is
turned on, `session_data` (a short-lived signed cache of session data, `compact`/`jwt`/`jwe`
encoding). Defaults: session lifespan **7 days**; `updateAge` **1 day** (rolling refresh — once a
day passes since the session's last update, `expiresIn` is reset from now); a "fresh" session is
one updated within the last **1 day** (`session.freshAge`, also used by account-deletion's
sensitive-action check, see below). Revocation: `revokeSession()` for one session,
`revokeOtherSessions()` for every session but the current one, `revokeSessions()` for all of a
user's sessions, and `revokeOtherSessions: true` as a `changePassword()` option.

**Google sign-in.** better-auth.com/docs/authentication/google, read 2026-09-23: configured with
`clientId` and `clientSecret` under `socialProviders.google`; `baseURL` must be set correctly or
the callback defaults to `localhost` and "Google OAuth" fails in production; the callback path is
`/api/auth/callback/google` under the auth base path. The page does not itself enumerate default
scopes — Better Auth requests the standard OpenID `openid`/`email`/`profile` set by convention
(this pass could not find the literal scope array quoted on the fetched page, so **not confirmed
verbatim**; treat as the same non-sensitive Google scopes covered in §4 below). Incremental
authorization defaults to `include_granted_scopes=true`; a refresh token is only issued on a
user's *first* consent, so re-consent needs `accessType: "offline"` and `prompt: "select_account
consent"` if the studio ever needs one (a shared project's server-side Google Drive/Gmail access,
say — not needed for sign-in alone).

**Email sign-in by code.** The `emailOTP` plugin (better-auth.com/docs/plugins/email-otp, read
2026-09-23): the studio implements `sendVerificationOTP()` itself (any email service, see §3) for
three purposes — `sign-in`, `email-verification`, `forget-password`. Defaults: 6-digit code
(`otpLength: 6`), expires in **300 seconds** (5 minutes), **3 allowed attempts**
(`allowedAttempts`) before the code is invalidated (`TOO_MANY_ATTEMPTS`). Default resend mode is
`rotate` (a new code each request); `reuse` resends the same code and extends its expiry. The docs
warn against `await`-ing the send call, to avoid a timing attack that would let an attacker infer
whether an email address has an account.

**Rate limiting.** better-auth.com/docs/concepts/rate-limit, read 2026-09-23: on by default in
production (off in development unless forced on); default **100 requests per 60-second window**;
`/sign-in/email` and (with the two-factor plugin) `/two-factor/verify` are pre-configured tighter,
at **3 requests per 10 seconds**. **The default storage is in-memory, and the docs say plainly
this "may not be suitable... particularly in serverless environments"** — a Cloudflare Worker is
exactly that environment, since each isolate can be evicted or duplicated across edge locations,
so the studio's server should set `storage: "database"` (D1, via the existing migrations) or
`storage: "secondary-storage"` (a KV binding) rather than trust the default. Server-side calls
through `auth.api` are exempt from rate limiting.

**CSRF protection.** better-auth.com/docs/reference/security (read via search summary 2026-09-23,
not fetched directly — **search-summary only**): Better Auth checks that state-changing requests
are non-simple (`Content-Type: application/json`) and validates the `Origin` header against
`trustedOrigins`; session cookies default to `SameSite=Lax`; Fetch Metadata headers
(`Sec-Fetch-Site`/`Mode`/`Dest`) add a second check on the sign-in/sign-up routes specifically,
covering the case where the browser has no cookie yet to compare against.

**Deleting an account.** better-auth.com/docs/concepts/users-accounts, read 2026-09-23: deletion
is **disabled by default** (`deleteUser: { enabled: true }` turns it on). Before deleting, the
caller must satisfy one of: a valid password credential, a "fresh" session (see `freshAge` above,
default 1 day), an emailed verification token via `sendDeleteAccountVerification` (the path for
OAuth-only accounts with no password), or `email-verification` on session-based OAuth accounts.
Two lifecycle hooks, `beforeDelete` (can throw `APIError` to abort) and `afterDelete` (cleanup).
Deletion is described as a "hard delete" of the user's own row; the docs read for this pass did
not state, in as many words, whether linked `account`/`session` rows cascade automatically —
**not confirmed this pass**, worth a direct check of the schema or a throwaway test before S-2
builds on it.

**Organisation (team) plugin.** better-auth.com/docs/plugins/organization, read 2026-09-23: models
**Organizations** (id, name, slug, logo, metadata), **Members** (a user + an organisation + a
role), **Invitations** (pending, emailed, with accept/reject and an expiry), and three built-in
roles — **owner** ("full control over all the resources and actions"), **admin** ("all the actions
except for deleting the organization or changing the owner"), **member** ("no control over any of
those actions other than reading the data"). Invitation expiry defaults to **48 hours**; an
organisation defaults to a **100-member cap** and a **100-pending-invitation cap**, both
configurable; the number of organisations a user can own defaults to unlimited. This maps directly
onto ADR 0236 §1's editor/commenter/viewer roles only at the shape level — Better Auth's own three
roles (owner/admin/member) are an organisation-management ladder, not the studio's project-role
ladder (editor/commenter/viewer), so the plugin's roles would need to be renamed or the studio's
own roles kept as a separate, project-scoped table rather than reusing the plugin's role enum
as-is. **Flagged for S-2's design, not answered here.**

**Maturity.** Better Auth's first GitHub release was **28 September 2024** (search-summary,
several outlets agree, read 2026-09-23), created by Bereket Engida, an independent Ethiopian
developer, after roughly seven months of intermittent work. **On 7 July 2026 Vercel acquired
Better Auth** (vercel.com/blog/vercel-acquires-better-auth, fetched directly 2026-09-23): *"The
library remains free and open source under MIT,"* stays *"framework-agnostic, runs anywhere,"* and
*"the team continues to lead development with the same open contribution model, community
governance, and framework support across the ecosystem."* At acquisition: **4.7M+ weekly npm
downloads, 850+ contributors**. Current stable as of the most recent security bulletin found
(better-auth.com/blog/security-update-june-2026, fetched directly 2026-09-23) is **1.6.14** (2
June 2026); a search pass on 2026-09-23 found a newer release, **1.7.5**, "last published 8 days
ago" per a search-engine snippet — **not fetched directly, so not verified verbatim, but the
release cadence itself (1.6.14 in June, 1.7.5 by mid-September) is real evidence of a fast-moving
project**, consistent with the June bulletin's own list of ten-plus concurrent advisories across
the core and its plugins.

**Security advisories, read directly and via search 2026-09-23.** One **critical** CVE with a
CVSS of **9.3**, CVE-2025-61928 (unauthenticated API-key creation, letting an attacker mint or
modify API keys for any user by supplying their id) — disclosed 2 October 2025, **patched in
1.3.26 the very next day**, CVE assigned 9 October 2025. Separately, the **1.6.14 / June 2026**
bulletin lists roughly a dozen more advisories in one sweep, several **Critical/High**, spanning
OAuth account linking, organisation-invitation ownership, device-flow owner binding, SSO
provider registration (Critical), and OIDC refresh-token handling (Critical) — most of them in
add-on plugins (`@better-auth/sso`, `@better-auth/scim`, `@better-auth/oauth-provider`) rather than
the core. **The honest read: this is an actively-attacked-and-actively-patched project, not a
quiet one** — fast triage (one day on the critical CVE) but a real, recurring advisory volume,
concentrated in the plugin surface. The studio's planned use (core sessions, Google social sign-in,
email OTP, and possibly the organisation plugin) touches both the well-hardened core and one of
the plugin families that has carried advisories before (organisation invitations, in the June
bulletin) — worth a version pin and a subscription to the security advisory feed rather than a
"install once and forget" posture.

## 2. Across subdomains

The app is `app.katibstudio.com`; per ADR 0236 §4 the project server is a separate Worker, which
would sit on its own subdomain (the relay already uses `share.katibstudio.com`, so something like
`api.katibstudio.com` or an extension of the existing `apps/share` Worker is the likely shape —
that placement is S-2's call, not this pass's).

**Better Auth's own mechanism for this is `crossSubDomainCookies`**
(better-auth.com/docs/concepts/cookies, read 2026-09-23): `advanced.crossSubDomainCookies.enabled
= true` plus a `domain`. Quoted: setting the domain "to your root domain (e.g. `example.com`)
makes the cookie accessible across all subdomains." The docs' own security guidance: "Only enable
cross-subdomain cookies if it's necessary" and prefer "the most specific scope needed (e.g.
`app.example.com` instead of `.example.com`)" — for this studio that reads as setting the domain to
`katibstudio.com` (the parent), the minimum needed to share a cookie between `app.` and whichever
subdomain hosts the server, rather than something broader. Cookies are only marked `Secure` in
production by default; `useSecureCookies: true` forces it regardless of mode. A search pass
(2026-09-23, search-summary only, from a GitHub discussion on centralising auth across subdomains)
adds two details not on the cookies page itself: `defaultCookieAttributes` can be set to
`sameSite: "none", secure: true` for a genuinely cross-origin (not just cross-subdomain) setup, and
every subdomain that will read the cookie must also be listed in `trustedOrigins` — the CSRF origin
check (§1) would otherwise reject the server's own requests from `app.katibstudio.com`.

**CORS.** No dedicated `docs/concepts/cors` page was reachable (fetch returned 404, read
2026-09-23) — **not confirmed as a real Better Auth doc path**. A search pass (2026-09-23,
search-summary only, several GitHub issues on Hono + Workers + Better Auth CORS) states the
working shape: the Worker's own CORS middleware (e.g. Hono's `cors()`) must set an **explicit**
origin — never `*` — with `credentials: true`, and the same origin must also be in Better Auth's
`trustedOrigins`; the browser's `fetch` calls need `credentials: "include"` to actually send the
cookie cross-origin. This matches MDN's general rule, fetched directly 2026-09-23
(developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS): *"the server must not specify the `*`
wildcard for the `Access-Control-Allow-Origin` response-header value [when responding to a
credentialed request], but must instead specify an explicit origin"*; *"if a request includes a
credential (most commonly a `Cookie` header) and the response includes an `Access-Control-Allow-
Origin: *` header..., the browser will block access to the response."* The client sets this by
passing `{credentials: "include"}` to `fetch()` (or `XMLHttpRequest.withCredentials = true`).

**Read together:** the studio's server Worker needs (a) `crossSubDomainCookies` set to the parent
domain `katibstudio.com`, scoped no wider than necessary, (b) `trustedOrigins` naming
`https://app.katibstudio.com` explicitly, (c) CORS headers on the server Worker naming that same
origin explicitly with `Access-Control-Allow-Credentials: true`, and (d) the app's own fetch calls
to the server sent with `credentials: "include"`. Several of the GitHub issues found this pass
(titles only, not read in full — e.g. "Cross-Origin Auth Broken in 1.4.x with Hono + Cloudflare
Workers + Next.js Proxy") suggest this exact combination is a known source of setup friction in
this stack; **worth a small connectivity smoke test in S-2 before relying on it**, the way
`apps/share`'s own smoke script already checks its relay.

## 3. The email service

Needed for: invitation emails (ADR 0236 §1.10), email sign-in codes (Better Auth's `emailOTP`
plugin, §1 above), and comment notices (§1.10, S-9).

**Cloudflare's own email sending now exists for arbitrary recipients — it did not when
`holding-someone-elses-unpublished-work.md` and the earlier hand-off recommendation were written,
and is new evidence for this pass specifically.** developers.cloudflare.com/email-service (read
2026-09-23, search-summary confirmed and cross-checked against the pricing and API pages fetched
directly below): "Email Sending" is in **beta**, sits on the **Workers Paid** plan, and is stated
for exactly this studio's use case — quoted: "Transactional emails (welcome messages, password
resets, order confirmations)" and "Authentication flows (magic links, email verification,
two-factor authentication)." Pricing, fetched directly 2026-09-23
(developers.cloudflare.com/email-service/platform/pricing/): **3,000 emails included per account
per month**, **$0.35 per 1,000** past that; sends to the account's own *verified destination
addresses* are free and do not count against the quota (irrelevant here, since invitees and
sign-in codes go to arbitrary addresses). The Workers API, fetched directly
(developers.cloudflare.com/email-service/api/send-emails/workers-api/): a `send_email` binding
(`env.EMAIL.send({to, from, subject, html})`), a domain must be **onboarded** first (dashboard →
Email Service → Email Sending → Onboard Domain), and onboarding **adds the DNS automatically** —
quoted: "Cloudflare adds the DNS records it needs automatically — an SPF record, a DKIM record, a
DMARC record, and MX records on a `cf-bounce` subdomain." Per-message limits: **5 MiB** total
including attachments, **≤32 attachments**, **≤50** combined `to`+`cc`+`bcc` addresses.

**Because the domain `katibstudio.com` is already on Cloudflare and the studio already pays for
Workers (the deploy target for the app, the site and `apps/share`), this is the only option of the
four that adds no new vendor, no new DPA, and no separate billing relationship** — the DNS setup is
automatic rather than manual, which is the opposite of the other three. The **beta** label is the
one real caveat: it is new enough that this pass could not find a stability commitment or an SLA
on the fetched pages, and 3,000/month is a small quota if invitations and comment notices both ride
on it at any real scale (a rough sense of scale: `running-live-shared-editing.md`'s own numbers put
the studio at hundreds to low thousands of writers, so 3,000 transactional emails/month is plausible
early but not guaranteed to stay ample).

**Resend**, fetched directly 2026-09-23 (resend.com/pricing): free tier **3,000 emails/month, capped
at 100/day**; paid from **$20/mo for 50,000**, up to **$1,150/mo for 2,500,000**; domain limits
3 (free) up to 1,000 (Scale), with a $20/mo add-on for 100 more. **Cloudflare's own docs publish a
worked tutorial for sending with Resend from a Worker**
(developers.cloudflare.com/workers/tutorials/send-emails-with-resend/, found via search
2026-09-23, not fetched directly this pass — but its existence as an *official Cloudflare*
tutorial page is itself the confirming fact that Resend-from-Workers is a supported, documented
combination, stronger evidence than a blog post). Domain verification requires SPF and DKIM
records at minimum; Resend's own docs (resend.com/docs/dashboard/domains/introduction, fetched
directly 2026-09-23) describe DMARC and BIMI as *added* trust/deliverability steps after
verification rather than stating outright which of SPF/DKIM/DMARC is mandatory at verification
time — **not confirmed verbatim which records are required vs. recommended**, worth a direct
account setup rather than reading the docs page.

**Postmark**, fetched directly 2026-09-23 (postmarkapp.com/pricing): free tier **100 emails/month
total, no overages allowed** — this is far too small for even light invitation traffic and would
need a paid plan (from $15/mo for 10,000, extra at $1.20–$1.80/1,000) from day one. Domain limits 5
(Basic) up to unlimited (Platform).

**Amazon SES**, fetched directly 2026-09-23 (aws.amazon.com/ses/pricing/): no email-specific free
tier is stated on the fetched page beyond a general "**$200 in AWS Free Tier credits**" for new AWS
accounts; the stated per-unit rate is **$0.10 per 1,000 emails**, cheapest of the four at volume,
but SES is the only one of the four with no native Cloudflare integration story found this pass —
it needs its own AWS account, IAM credentials, and (for good deliverability) its own domain
verification and possibly moving out of the SES sandbox, which is a heavier setup than a
Workers-native binding or a documented Workers tutorial.

**Ranked for this studio, cost and setup together:** Cloudflare Email Service is the natural first
choice — no new vendor, automatic DNS, and the exact use cases (auth flows, transactional email)
named in its own docs — with its beta status as the one open risk; Resend is the strongest
fallback, with an official Cloudflare tutorial and a free tier of the same order (3,000/month); SES
is cheapest at real scale but the most setup for a studio this size; Postmark's 100/month free tier
rules it out as a free option outright.

**General DNS/deliverability requirement, not vendor-specific.** Google's own bulk-sender rules,
fetched directly 2026-09-23 (support.google.com/a/answer/81126): **all** senders should "Set up SPF
or DKIM email authentication," and senders of **5,000+ messages/day** to Gmail must set up **both**
SPF and DKIM plus DMARC (enforcement policy may be `p=none`), keep the From-header domain aligned
with the SPF or DKIM domain, use a DKIM key of **at least 1024 bits** (2048 recommended), and hold
spam complaints under **0.30%** in Postmaster Tools. The studio is nowhere near 5,000/day at launch,
but setting up all three (SPF, DKIM, DMARC) from the start — which Cloudflare Email Service does
automatically on domain onboarding — avoids ever having to retrofit it.

**Arabic/RTL content in email, a general HTML-email fact rather than a per-vendor one** (search
pass, 2026-09-23, multiple sources including W3C's own `qa-html-dir` page, search-summary only for
the practitioner sources): the standards-correct approach is `dir="rtl"` on the outer element and
`lang="ar"`, but **Gmail's rendering engine is reported to strip external and `<style>`-block CSS**
in transactional/marketing HTML, so RTL and Arabic-specific styling (direction, text-align) needs
to be set as **inline style attributes** on the actual text-bearing elements (`<td>`/`<div>`), not
relied on from a stylesheet or from `dir="rtl"` alone. None of the four providers surveyed above
publish Arabic- or RTL-specific guidance on their own docs (not found this pass); this is a
constraint on how the studio writes its own HTML email templates, not a differentiator between
providers.

## 4. Google sign-in's requirements

**Scopes.** For "name and email only" the relevant scopes are `openid`, `.../auth/userinfo.email`
and `.../auth/userinfo.profile` — a search pass (2026-09-23, search-summary only, Google's own
scope-verification pages found but not fetched verbatim for the classification table) states these
are treated as **non-sensitive**: *"If your app only requests a subset of basic user information
through the userinfo.email, userinfo.profile, and openid scopes, users don't need to be in a
trusted tester list."* Sensitive and restricted scopes (Drive, Gmail content, etc. — not needed for
sign-in) are what triggers Google's heavier security-assessment path; name+email alone does not.

**Verification.** Google's own page on production readiness, read via fetch 2026-09-23
(support.google.com/cloud/answer/13463073): *"Apps that request access to scopes categorized as
sensitive or restricted must complete Google's OAuth app verification."* Since the studio's
sign-in scopes are non-sensitive, **full verification is not mandatory for the sign-in flow
itself** — but branding (app name/logo shown on the consent screen) and removing the "unverified
app" interstitial still require it. Fetched directly 2026-09-23
(support.google.com/cloud/answer/10311615): *"In order for your app name and/or logo to be
displayed, you must submit your app for verification"*; and *"Homepage, Privacy Policy, [and]
Authorized Domains... are required for all external production apps"* before that submission.

**The 100-user cap.** A search pass 2026-09-23 (support.google.com/cloud/answer/15549945 and
related pages, search-summary only) states an **unverified app in production is capped at 100
users**, each consent expiring after **7 days**, until verification is granted, after which both
the cap and the 7-day expiry are lifted. **This is the load-bearing number for the studio's
launch sequencing**: Google sign-in can ship and be tested immediately, but if the studio expects
more than 100 people to sign in with Google before verification completes, verification has to be
requested early, and it needs the privacy policy and home page already live at
`app.katibstudio.com` and `katibstudio.com` (ADR 0151's phone wall and app/site split are already
in place) before submission.

**Consent screen fields required for verification, per the same fetch:** app name, user support
email, app logo (for branding to show), homepage link, privacy policy link, and the domains those
links point to must be **Authorized Domains** on the OAuth client. None of this needs new
infrastructure beyond what the studio already has (a live privacy page, per T1-7's landing) —
it needs the app's actual home page and privacy policy URLs entered into the Google Cloud Console
consent-screen configuration, a one-time administrative step, not a build task.

## 5. What holding accounts and people's writing obliges

**Not legal advice.** This records what the named regulators' and legislators' own texts state, with
the confidence of each reading marked, exactly as `holding-someone-elses-unpublished-work.md` §2
already does for the hand-off link. A lawyer licensed in the UAE (the studio's home) and in any
market it actively sells into should check the final privacy notice, DPA and terms before they
ship — this section is the research a lawyer would start from, not a substitute for one.

**What is new here is the account itself.** Everything the corpus already found for a served
*link* — GDPR Art. 3(2)(a) reaching the product regardless of payment, the UAE federal PDPL's
weaker numeric clocks, the hosting-contract-first ordering of effort — still applies once a person
authenticates; §8 of `optional-accounts-and-teams.md` already named what an *account specifically*
adds on top (a password standard if one is ever stored, consent-phishing as a named OAuth risk, the
digital age-of-consent question, and the identity vendor's own data region as a second, separate
question from the CDN's). This section adds the privacy-notice contents, the lawful basis, deletion
and portability, retention, sub-processors, the UK's regime (not previously covered), Saudi
Arabia's regime (not previously covered), and the cookie-consent question, none of which the
existing corpus entries answer.

### 5.1 What a privacy notice must say — GDPR Art. 13, fetched directly 2026-09-23 (gdpr-info.eu)

Verbatim, when data is collected directly from the person (which an account signup is): "the
identity and the contact details of the controller," the DPO's contact details "where applicable,"
"the purposes of the processing... as well as the legal basis," the legitimate interest relied on
if any, "the recipients or categories of recipients," and transfer details to third countries.
Plus, "where necessary to ensure fair and transparent processing": "the period for which the
personal data will be stored, or if that is not possible, the criteria used to determine that
period"; the access/rectification/erasure/restriction/objection/portability rights; the right to
withdraw consent; "the right to lodge a complaint with a supervisory authority"; whether providing
the data is a statutory or contractual requirement and the consequence of not providing it; and
whether the account triggers automated decision-making (it does not, per the studio's own "no
scoring" rule, ADR 0004). **This is a checklist, not prose** — every one of these needs its own
sentence in the privacy page S-10 rewrites.

### 5.2 The lawful basis for an account — GDPR Art. 6(1), fetched directly 2026-09-23

Six bases exist; consent and contract are the two that fit a SaaS signup. Verbatim: consent is
"the data subject has given consent... for one or more specific purposes"; contract is "processing
is necessary for the performance of a contract to which the data subject is party or in order to
take steps at the request of the data subject prior to entering into a contract." **The account
itself — email, a password or an OAuth link, a name — sits on contract necessity**, the same basis
every SaaS signup uses (search-summary confirmation, 2026-09-23, several legal-guidance sites agree
on this reading; not one regulator's own worked example). Consent is the separate basis needed for
anything not necessary to the service itself — marketing email, for instance, which the account
does not require.

### 5.3 Deletion and portability

**Deletion.** GDPR Art. 17 (erasure) is already in the corpus via
`holding-someone-elses-unpublished-work.md` (UAE Art. 15's own erasure right, and the erasure duty
generally); this pass adds nothing new to it, but ties it to the concrete mechanism: Better Auth's
own `deleteUser` (§1) is the product-level lever, and its hooks (`beforeDelete`/`afterDelete`) are
where the studio would actually delete the person's projects, not just their account row — **not
confirmed this pass whether Better Auth's own deletion cascades to linked rows**, flagged already
in §1.

**Portability.** GDPR Art. 20, fetched directly 2026-09-23 (gdpr-info.eu): the right to receive
personal data "in a structured, commonly used and machine-readable format" and to have it moved to
another controller "where technically feasible," but **only when processing rests on consent or
contract and is carried out by automated means**, and it "shall not apply to processing necessary
for the performance of a task carried out in the public interest." For the studio this reads
plainly: a writer's own account data (name, email) is portable on request in a machine-readable
form; the writer's *documents* are already exportable by the existing hand-off/export surfaces
(ADR 0027), which independently satisfies the spirit of portability for the content itself, not
just the account fields.

### 5.4 Retention — GDPR Art. 5(1)(e), fetched directly 2026-09-23

Verbatim: data may be "kept in a form which permits identification of data subjects for no longer
than is necessary for the purposes." **There is no numeric number to quote — the studio has to
state its own retention period and justify it**, not cite a legal default, because none exists. A
plain reading for this product: an account's data is retained while the account is active, and (a
number the studio itself must pick, not one this pass can supply) some bounded period after
deletion is requested, to allow the `beforeDelete` hook's own processing to complete and any
legally-required records (e.g. billing, if it ever exists) to be kept separately and specifically
for their own required period.

### 5.5 Sub-processors — GDPR Art. 28(2), fetched directly 2026-09-23

Verbatim: "The processor shall not engage another processor without prior specific or general
written authorisation of the controller," and on any change, "the processor shall inform the
controller of any intended changes concerning the addition or replacement of other processors,
thereby giving the controller the opportunity to object." **The studio is the controller for its
own writers' accounts, and Cloudflare (Workers, D1, R2) plus whichever email service is chosen
(§3) are its processors** — each needs the Art. 28(3) contract terms `holding-someone-elses-
unpublished-work.md` §2.3 already quotes, and the studio's own privacy notice or DPA should name
them as sub-processors (a short, published list) so the "general written authorisation" is
actually informed rather than blanket.

### 5.6 Consent banners for sign-in cookies — UK ICO/PECR, read via search 2026-09-23

The corpus had not reached the UK regulator before this pass; PECR (the UK's cookie law) has two
exemptions to the consent requirement — the "communication" exemption and the **"strictly
necessary"** exemption. Per the search pass (ico.org.uk's own PECR cookie guidance, found but not
fetched directly — the direct fetch attempt returned HTTP 404, so **search-summary only**): the
strictly-necessary exemption covers storage "strictly necessary for an information society service
the visitor has requested," naming *"session cookies for login,"* CSRF/security cookies, and the
cookie that records a consent choice itself, and states plainly that **"first-party session cookies
for authentication (but not persistent login cookies) are likely to be exempt from the consent
requirement."** **This is the one fact in this section worth flagging as a design constraint, not
just a compliance note**: Better Auth's own default session lives **7 days** (§1) — a rolling,
persistent cookie, not a browser-session-only one — which sits closer to the "persistent login
cookie" the ICO's own wording treats as the *less* clearly exempt case. **Not settled by this pass
either way**; a shorter default session, or an explicit legal read of where the ICO's line actually
falls for a 7-day rolling cookie, is worth doing before assuming no banner is needed.

### 5.7 UK ICO — the privacy-notice content itself

The UK's own right-to-be-informed guidance (ico.org.uk, found via search 2026-09-23, the direct
fetch of the specific sub-page 404'd — **search-summary only**) states the same shape as GDPR Art.
13 above (the UK GDPR is a direct copy of the EU regulation post-Brexit): purposes, retention
periods, who data is shared with, transfer details, and the individual's rights, "provided... at
the time you collect their personal data," in language that is "concise, transparent, intelligible
... and... clear and plain" — which is also, separately, exactly what ADR 0222 §8's own writing
rule already asks for on every owner-facing surface, so the legal requirement and the studio's own
house style point the same direction here.

### 5.8 The UAE and Saudi Arabia

**UAE**: already fully covered in `holding-someone-elses-unpublished-work.md` §2.1–2.2, not
re-fetched this pass (the rule against re-buying research). The load-bearing fact restated because
it governs directly: the **federal PDPL states no numeric breach clock** ("at the time it becomes
aware," Art. 9) and, as of that pass, its **Executive Regulations appeared still unissued** —
worth a fresh check before S-2 ships, since seven months have passed since 2026-09-03.

**Saudi Arabia — not previously in the corpus, and this pass could not reach SDAIA's own text
directly.** SDAIA's own domain (`sdaia.gov.sa`) returned "Request Rejected" to every fetch attempt
this pass made, both for the PDPL's PDF text and for the authority's own guidance pages — **every
Saudi PDPL claim below is search-summary only**, from secondary legal-guidance sources, not
SDAIA's own words, and should be treated with the same caution the corpus already applies to
unconfirmed claims. What multiple secondary sources agree on: the Personal Data Protection Law
was published in the Official Gazette 24 September 2021, took full effect with enforcement active
since **14 September 2024** (a one-year grace period having expired); data subjects have rights to
access, rectify, erase and object, with **subject-access requests answered within 30 days**,
extendable for "exceptional effort"; breach notification to SDAIA is required **within 72 hours**
of the controller becoming aware (matching GDPR's clock, unlike the UAE federal law's no-clock
text); cross-border transfer (Art. 29) is restricted to a closed list of permitted purposes: and
fines run **up to five million Saudi Riyals (roughly $1.33M) or 2% of annual revenue**, whichever
is higher, doubling for repeat violations. **If the studio ever actively markets to or signs up
meaningful numbers of Saudi-resident writers, this needs a direct read of SDAIA's own PDPL text
before relying on any figure above.**

### 5.9 Terms of use — what a service holding user content usually states

A search pass 2026-09-23 (search-summary only, several SaaS-legal-template sites, no single
authoritative source — this is trade convention, not law) converges on three clauses: **ownership
stays with the person who made the content** (the provider claims no ownership of what a writer
writes); **the provider takes a limited licence** to host, store, reproduce, and display the
content "solely to provide and improve the Service" — flagged by the sources as the exact phrase to
look for, since a broader grant (sublicensable, for the provider's own unrelated use) is called out
as a red flag that "kills enterprise deals"; and **the licence ends when the content is removed**,
except for residual copies kept for backup, audit, or a legal/regulatory reason, for a stated
period. This matches ADR 0236 §1's own shape (the writer shares a project; the provider hosts and
can technically read it, per the owner's third 2026-09-23 ruling, but does not thereby own it) and
gives S-10's terms-of-use rewrite three concrete clauses to include rather than inventing new
ones.

## 6. Sign-in habits in the Middle East and North Africa

`optional-accounts-and-teams.md` §6 (2026-09-17) already called this evidence thin and said so
plainly: one first-hand data point (noon.com's own help centre, fetched directly, **email-first**)
contradicts the assumption that phone-first is the regional default, one search-summary data point
(Careem, sign-up asks for **both** email and phone, phone SMS-verified, WhatsApp offered as a named
fallback delivery channel) supports the phone/OTP-heavy assumption, and broader MENA mobile-usage
figures (GSMA, secondary reporting) establish **mobile-first** but not a **sign-in-method**
preference specifically. This pass re-read that finding and tried to add first-hand evidence rather
than repeat it.

**What this pass could add, and could not.** A direct fetch of `noon.com` itself (not just its help
centre) timed out (2026-09-23, 60s). A search pass for Careem's own account-creation flow
(2026-09-23, search-summary only, help.careem.com) states plainly: *"To set up a Careem account,
you require a valid mobile number... select 'Continue with mobile number.'"* This is the same
finding the existing entry already recorded, now with the exact button-label wording — **not new
evidence, a corroboration of what was already there.** A search for a first-hand regional study
(Think with Google MENA, GWI, Kantar) naming sign-in *method* preference specifically, as opposed
to shopping or device-usage behaviour, found MENA e-commerce and consumer-trend reports but **no
report this pass could locate that measures phone-vs-email-vs-social sign-in preference as its own
question.** STC Pay's own onboarding (search-summary, stcpay.com.bh) is phone-first too, but STC
Pay is a regulated fintech app with KYC obligations that a writing tool does not have, so its
phone-first design is not good evidence for what a non-financial product's users would prefer.

**The finding stands as the existing entry stated it, not strengthened or weakened by this pass:
the regional evidence for a sign-in-method convention is genuinely thin, one strong first-party
data point (noon) contradicts the phone-first assumption, and a second data point (Careem)
supports it — for two different categories of app (marketplace vs. ride-hailing/fintech-adjacent).**
For this studio specifically, the practical reading does not change: Better Auth's own `emailOTP`
plugin (§1) and Google sign-in (§4) are both email-anchored, which the noon evidence supports
directly; nothing found in either pass argues the studio needs phone-number sign-in at launch, and
the studio's plan (ADR 0236 §4: Google + an emailed code) was not contradicted by anything found in
either pass.

## 7. Sign in with Apple

Fetched directly 2026-09-23 (developer.apple.com/app-store/review/guidelines/), Guideline 4.8,
**Login Services**, verbatim: *"Apps that use a third-party or social login service (such as
Facebook Login, Google Sign-In, Log in with X, Sign In with LinkedIn, Login with Amazon, or WeChat
Login) to set up or authenticate the user's primary account with the app must also offer as an
equivalent option another login service"* meeting three conditions — it "limits data collection to
the user's name and email address," "allows users to keep their email address private as part of
setting up their account," and "does not collect interactions with your app for advertising
purposes without consent." **The guideline's own text does not name "Sign in with Apple" outright
— it describes the shape of an acceptable alternative** — but Sign in with Apple is Apple's own
implementation of exactly those three properties and is the option every real app satisfies this
rule with; no other option meeting all three was found this pass.

**When it bites the studio:** the rule is triggered by offering Google Sign-In (already in ADR
0236 §4's plan) **inside a native iOS app** — the guideline is an App Store review rule, so it
applies the moment the studio ships the later native app (`studio-app-pencil-and-gestures.md`'s
"adopted future initiative"), not to the web app at `app.katibstudio.com` today, which Apple's
review process does not touch. **The exceptions that would let the studio skip it do not fit**:
the studio is not education/enterprise-only, not a citizen-ID or third-party-service client, and
does use a third-party social login (Google) to authenticate a primary account — so none of
Guideline 4.8's five listed exceptions applies. **Concretely: the moment a native iOS app offers
Google sign-in, Sign in with Apple has to ship alongside it, as an equal option, satisfying the
same three data-minimisation properties** — email-only collection, an option to hide the real
email, and no tracking without consent. This is a native-app-only obligation and does not change
anything about S-2 through S-9, which build the web app.

## What the build must meet

- **Better Auth runs on Workers + D1 through its own Kysely support, no third-party wrapper
  required** — the `zpg6/better-auth-cloudflare` package is a convenience layer, not a dependency
  (§1).
- **Sessions default to a 7-day rolling cookie** (`session_token`, `updateAge` 1 day); the studio
  should decide deliberately whether to keep that default or shorten it, because it also affects
  the cookie-consent question (§1, §5.6).
- **Rate limiting must not be left on its in-memory default** — the docs themselves say memory
  "may not be suitable... particularly in serverless environments"; set `storage: "database"` (D1)
  or `storage: "secondary-storage"` (KV) (§1).
- **The organisation plugin's three roles (owner/admin/member) are an organisation-management
  ladder, not the studio's editor/commenter/viewer project-role ladder from ADR 0236 §1** — S-2
  needs its own role table or a renamed mapping, not a reuse of the plugin's role enum as-is (§1).
- **Better Auth is actively maintained and actively patched (one-day turnaround on a Critical CVE),
  but carries a real, recurring advisory volume concentrated in plugin surfaces** — pin a version,
  and watch the advisory feed rather than installing once (§1). It was acquired by Vercel in July
  2026 but stays MIT-licensed and community-governed by the same team (§1).
- **Cross-subdomain sign-in needs four things set together**: `crossSubDomainCookies` scoped to
  `katibstudio.com` (no wider), `trustedOrigins` naming `app.katibstudio.com` explicitly, the
  server's CORS response naming that same origin explicitly (never `*`) with
  `Access-Control-Allow-Credentials: true`, and the app's own fetch calls sent with
  `credentials: "include"` — worth a connectivity smoke test in S-2, the way `apps/share` already
  smoke-tests its relay (§2).
- **Cloudflare's own Email Service (beta, Workers Paid, 3,000/month included, $0.35/1,000 after)
  is the natural first choice for invitations, sign-in codes and comment notices**: no new vendor,
  automatic SPF/DKIM/DMARC on domain onboarding, and the exact use cases named in its own docs.
  Resend is the strongest fallback if the beta proves too limited (§3).
- **Email templates need Arabic/RTL styling set as inline attributes on the actual elements, not
  relied on from `dir="rtl"` alone or a stylesheet**, because Gmail's renderer is reported to strip
  both (§3).
- **Google sign-in with name+email scopes does not require full OAuth verification to function**,
  but branding and lifting the 100-user/7-day-expiry cap do — the studio's existing privacy page
  and home page (already live per T1-7) are what the consent-screen submission needs, an
  administrative step rather than a build task (§4).
- **The privacy notice S-10 rewrites must cover, as its own checklist, everything GDPR Art. 13
  requires**: identity/contact, purposes and legal basis, recipients, retention period or its
  criteria, every data-subject right, the complaint right, and whether providing data is required
  and what happens if it is not (§5.1).
- **Account creation sits on contract necessity (GDPR Art. 6(1)(b)), not consent** — no separate
  consent flow is needed just to create the account itself (§5.2).
- **Retention has no legal default to cite — the studio must state and justify its own period**,
  because Art. 5(1)(e) only says "no longer than is necessary" (§5.4).
- **Cloudflare and the eventual email vendor are sub-processors under GDPR Art. 28(2) and need
  naming, with prior written authorisation and notice of change** (§5.5).
- **A 7-day rolling session cookie sits closer to the "persistent login cookie" case the UK ICO's
  own wording treats as less clearly exempt from cookie-consent rules than a true session-only
  cookie** — this needs a direct legal read before assuming no consent banner is needed for sign-in
  (§5.6).
- **Saudi Arabia's PDPL could not be confirmed from SDAIA's own text this pass** (the domain
  rejected every fetch) — treat every Saudi-specific figure here (72-hour breach clock, 30-day
  subject-access window, 5M SAR fine ceiling) as needing a direct check before it is relied on
  (§5.8).
- **The terms of use should state three things plainly**: ownership stays with the writer, the
  studio's licence is limited to hosting/displaying "to provide and improve the Service," and the
  licence ends (with a stated backup/legal exception) when content is removed (§5.9).
- **MENA sign-in-method evidence stays thin after this pass** — no new first-hand data was found;
  the studio's planned shape (Google + an emailed code, both email-anchored) is not contradicted by
  anything found, but is not strongly confirmed by regional evidence either (§6).
- **Sign in with Apple is a native-iOS-app-only obligation, not a web-app one** — it is not needed
  for S-2 through S-9, only for the later native app once it offers Google sign-in (§7).


---

# S-1, Part C — the project server

Provenance: Claude Sonnet 5 · subagent · 2026-09-23. Read-only grounding pass for roadmap row T1, unit S-1 (ADR 0236 §6), Part C of four parallel parts. Governing ADR: `docs/studio/decisions/0236-shared-projects-on-the-server.md`. This part does not edit any repository file; it only writes this file, one research entry (`docs/studio/research/a-project-server-on-durable-objects.md`), and, if question 2 needs it, a test script under this same folder.

Read first, per the brief: `research/live-shared-editing-in-a-browser-editor.md`, `research/running-live-shared-editing.md`, `research/live-records-by-id.md`, `reference/co-writing-spike-prosemirror-collab-2026-09-17.md`, `reference/co-writing-spike-yjs-2026-09-17.md`, `reference/co-writing-whole-project-grounding-2026-09-23.md` part 3, ADR 0235 §4. All read in full before any web search or code read below.

---

## 1. `prosemirror-collab` with a server as the authority

**The package itself only defines the client-side plugin; it has no server code at all.** Read directly from the repository's own installed copy: `node_modules/.pnpm/prosemirror-collab@1.3.1/node_modules/prosemirror-collab/src/collab.ts` (184 lines, quoted below by line). The module exports `collab()` (a plugin), `receiveTransaction()`, `sendableSteps()`, and `getVersion()` — nothing that stores anything or talks to a network. Confirmed first-hand by reading the whole file.

**What the client-side plugin keeps.** `collab.ts:31-45`, class `CollabState { version, unconfirmed }` — `version` is "the version number of the last update received from the central authority" and `unconfirmed` is "the local steps that haven't been successfully sent to the server yet," each held as a `Rebaseable` (`collab.ts:3-8`: the step, its inverse, and the transform it came from). `collab.ts:74-86`, `sendableSteps(state)` returns `{version, steps, clientID, origins}` or `null` if there is nothing to send — this is what a client posts to a server. `collab.ts:88-90`, `getVersion(state)` just reads `collabState.version`.

**How a client that fell behind catches up.** `receiveTransaction()` (`collab.ts:99-141`) is the whole mechanism: given `steps` and `clientIDs` "received from the central authority," it strips off any prefix that is actually the client's own already-applied steps (`collab.ts:114-118`), then calls `rebaseSteps()` (`collab.ts:13-27`) — inverts every unconfirmed local step, applies the remote steps, then re-applies (rebases) each local step through the resulting mapping, dropping any that no longer apply (`if (mapped && !transform.maybeStep(mapped).failed)`, `collab.ts:23`). The returned transaction carries `addToHistory: false` and a new `CollabState` (`collab.ts:139`). This is a client-side rebase; the module has no concept of "too far behind" — that policy question is left entirely to whoever writes the server, confirmed by there being no length check, no cap, and no error path in this file for it.

**The reference "central authority" is a separate demo application, not part of the npm package** — the ProseMirror website's own collaborative-editing example. Fetched directly from its current source (the guide page at `https://prosemirror.net/docs/guide/#collab`, 2026-09-23, and the actual server/client source, which — per the guide page's own link — now lives at `https://code.haverbeke.berlin/prosemirror/website/src/branch/main/src/collab`; that Gitea instance would not serve raw file content to this pass's fetch tool, so the files were instead read from GitHub's still-live mirror, `github.com/ProseMirror/website`, `src/collab/`, fetched 2026-09-23 via `raw.githubusercontent.com`, byte-for-byte the same tree the guide links to):

- **The server keeps steps and a version exactly as the guide describes.** The guide, quoted: the authority's job is to "track a current document version," "accept changes from editors, and when these can be applied, add them to its list of changes," and "provide a way for editors to receive changes since a given version" — confirmed against the actual code. `src/collab/server/instance.js`, class `Instance`: `this.version = 0`, `this.steps = []` (constructor). `addEvents(version, steps, comments, clientID)` checks the incoming `version` against `this.version` (`checkVersion`), applies each step to `this.doc` in turn, appends to `this.steps`, and sets `this.version += steps.length`.
- **Step history is capped, and the cap is a real, named constant, not an assumption.** `instance.js`: `const MAX_STEP_HISTORY = 10000`, and inside `addEvents`: `if (this.steps.length > MAX_STEP_HISTORY) this.steps = this.steps.slice(this.steps.length - MAX_STEP_HISTORY)` — the oldest steps are dropped once the log passes ten thousand entries, unconditionally, with no regard for whether every client has caught up.
- **What happens when a client is too far behind.** `getEvents(version, commentVersion)` (`instance.js`): `let startIndex = this.steps.length - (this.version - version); if (startIndex < 0) return false`. The route handler (`src/collab/server/server.js`), on `GET .../events`: `if (data === false) return new Output(410, "History no longer available")` — an HTTP 410 Gone. The client (`src/collab/client/collab.js`, `poll()`'s error handler): `if (err.status == 410 || badVersion(err)) { this.report.failure(err); this.dispatch({type: "restart"}) }`, and `restart` re-runs `start()`, which does a plain `GET` of the whole document again (`this.run(GET(this.url))`, loads `doc`, `version`, `users`, fresh) — the same "no library-level recovery, the app must re-seed" finding the repository's own `prosemirror-collab` spike already reached independently (`reference/co-writing-spike-prosemirror-collab-2026-09-17.md` Q8: "There is no protocol-level recovery... re-seed a **brand-new** session"). This demo confirms the same shape at the reference-server level: falling too far behind is answered by discarding local unconfirmed state no further back than what the client can prove was already applied, and re-fetching the document whole.
- **How the document itself is stored.** In memory as a live ProseMirror node, `this.doc`, mutated step-by-step (`instance.js`). Persisted to disk as plain JSON, debounced: `let saveEvery = 1e4` (10 seconds) — `scheduleSave()`/`doSave()` write `{doc: instances[prop].doc.toJSON(), comments: ...}` to one file, `demo-instances.json`, for **every** open document instance in the process, not one file per document. On boot, documents are restored via `schema.nodeFromJSON(json[prop].doc)`. This is a toy persistence layer (one JSON file, an in-process object cache capped at `maxCount = 20` instances with LRU eviction of the least-recently-active) — explicitly a demo, not a production storage pattern, and not cited by this pass as one.
- **A second, undocumented-by-the-guide limit found only by reading the client source**: `collab.js`'s `dispatch()` refuses to keep sending once a document gets too large — "`if (newEditState.doc.content.size > 40000) { ...report.failure("Document too big. Detached.")... this.state = new State(newEditState, "detached") }`" — the client stops syncing outbound changes past 40,000 content units and shows "Document too big. Detached." This is the demo's own arbitrary guard, not a `prosemirror-collab` library limit (confirmed: nothing in `collab.ts` itself checks document size) — flagged because a studio document (`co-writing-whole-project-grounding-2026-09-23.md` measured one real material at 28,235 characters) could plausibly approach a limit of this shape if the studio ever borrowed this exact guard verbatim rather than choosing its own number.

**Verdict:** confirmed first-hand throughout this section — the npm package's own source, and the reference demo's server and client source, both read in full, not summarized from documentation alone. Sources: `node_modules/.pnpm/prosemirror-collab@1.3.1/node_modules/prosemirror-collab/src/collab.ts` (installed in this repository); `https://prosemirror.net/docs/guide/#collab` (fetched 2026-09-23); `https://raw.githubusercontent.com/ProseMirror/website/master/src/collab/server/instance.js`, `.../server/server.js`, `.../client/collab.js` (fetched 2026-09-23, confirmed to be the same tree the live guide's own "you can find the code for this" link points at on `code.haverbeke.berlin`, which the fetch tool itself could not reach directly).

## 2. Long offline work

**The exact words, and their context.** Already on file, first-hand, in the research corpus (per rule 1, read before any new search): `research/live-shared-editing-in-a-browser-editor.md` §4 quotes Marijn Haverbeke's own paper ("Collaborative Editing in ProseMirror," `marijnhaverbeke.nl/blog/collaborative-editing.html`, fetched 2026-09-17), in full: "For doing offline work (where you keep editing when not connected) or for a branching type of work flow, where you do a bunch of work and then merge it with whatever other people have done in the meantime, the model I described here is useless (as is OT)." The same paragraph names two concrete failure modes: "It might silently throw away a lot of work (if its context was deleted), or create a strange mishmash of text when two people edited the same sentence in different ways." And why real-time OT gets away with it and offline OT does not: "Silently reinterpreting or dropping changes is fine for real-time collaboration, where the feedback is more or less immediate — you see the paragraph that you were editing vanish, and thus know that someone deleted it, and your changes are gone." This is the author of `prosemirror-collab` itself, about his own algorithm, not a third party's characterisation — the corpus entry marks it confirmed first-hand.

**What actually happens, mechanically, when a client edits for hours offline and comes back.** Read directly from the module's own source (`node_modules/.../prosemirror-collab/src/collab.ts:13-27`, `rebaseSteps`, quoted in §1 above): every one of the client's own unconfirmed steps is inverted (undone) in reverse order, the newly-arrived remote steps are applied, and then each of the client's original steps is replayed by mapping it through the resulting position mapping (`step.map(transform.mapping.slice(mapFrom))`) and applying it if it still succeeds (`if (mapped && !transform.maybeStep(mapped).failed)`) — silently dropped, with no error and no signal to the app, if it does not. "Rebased over the confirmed ones" is accurate as a one-line description of the mechanism; what it does not say on its own is that a `ReplaceStep`'s mapped position can still apply successfully while the STEP'S OWN CONTENT PAYLOAD (the slice being inserted) stays exactly what it was when the step was first created — a rebase remaps *where* a step lands, never *what* it carries. That distinction is exactly where this pass's own test (below) found real, silent data loss that neither the guide nor the corpus's existing pass had already demonstrated concretely for a structural move.

**The documents did not settle whether this is safe for the studio's actual shape — a section that can be moved as a whole node, not just edited as text — so it was tested directly**, per the brief's own instruction. Test script: `offline-reconnect-test.cjs`, in this same folder. Run: `NODE_PATH="<repo>/apps/studio/node_modules:<repo>/node_modules" node offline-reconnect-test.cjs`, importing `prosemirror-model`, `prosemirror-state`, `prosemirror-transform` (transitively) and `prosemirror-collab` from the repository's own pnpm store (`node_modules/.pnpm/prosemirror-collab@1.3.1/...`) — no package was installed for this pass. The schema is modelled directly on `apps/studio/src/shared/canvas/schema.ts:66-94` (`doc → title, section+`; `section → heading, paragraph+`, attrs `id`/`role`, `isolating: true`), built by hand with plain `prosemirror-model` calls rather than importing the real file, because the real file lives inside the `@katib/core`-aliased workspace and this script runs from outside the workspace tree (a plain `node -e`/`require` process has no pnpm workspace resolution or Vite path aliases) — noted honestly as a fidelity gap, not hidden. A central authority was built matching the reference demo's own shape from §1 (`version`, a `steps` array, `doc`), not `prosemirror-collab`'s own code (which, per §1, has none).

**The scenario, run for real, not hypothesised:** two peers, `A` and `B`, start from one identical document (a title and three sections, `sec-a`/`sec-b`/`sec-c`, each two paragraphs) and go offline immediately, each accumulating many separate transactions (one per "keystroke," matching real typing) before either contacts the authority — the "hours offline, then reconnect" shape the question asks for, not a single edit each:

- `A`, offline: 20 separate one-character insertions onto the end of `sec-a`'s first paragraph; then deletes the whole `sec-b` section in one transaction; then **moves `sec-c` to the front** (delete it from its slot, reinsert the same node before `sec-a` — one transaction, delete-then-insert, exactly the shape `apps/studio/src/pages/editor/canvas/patch.ts`'s own `move` op takes, per `reference/co-writing-spike-yjs-2026-09-17.md`'s own confirmed description of that file); then inserts a brand-new section `sec-d` at the end.
- `B`, offline from the same starting document, unaware of any of `A`'s edits: 15 separate one-character insertions onto the end of `sec-b`'s second paragraph (typing into the exact section `A` independently deletes); 5 more onto the end of `sec-a`'s heading text; then **moves `sec-a`** — the opposite reorder intention to `A`'s own move — to just after `sec-c`; then deletes `sec-c`'s second paragraph (schema-valid on its own: `paragraph+` still holds one).
- Reconnect: `A` submits its 23 steps to the authority first (accepted, version 0 → 24); `B` pulls `A`'s steps, which rebases `B`'s own unconfirmed steps over them (`receiveTransaction`, exactly the mechanism above); `B` submits whatever of its own steps still applied after that rebase (accepted, version 24 → 31 — **only 7 of `B`'s original 23 steps actually landed**, confirmed by the version delta); `A` pulls `B`'s now-rebased steps.

**Result, read from the actual run's own output, not predicted in advance:**

- `A.doc.check()` and `B.doc.check()` both **pass** — the schema (`section: heading paragraph+`, `isolating: true`) is never violated on either side, at any point.
- `A.doc`, `B.doc` and the authority's own `doc` are **byte-identical** (`JSON.stringify` deep-equal) after the exchange — the two peers converge to one shared document with no divergence.
- Final section order: `sec-c, sec-d, sec-a`. `sec-b` is gone (as expected — `A` deleted it outright). Nobody's document was left invalid or duplicated; the two conflicting move intentions (`A`: c-to-front; `B`: a-to-after-c) did not corrupt anything or collide visibly — they composed into one coherent, but jointly-unintended, order. Neither writer, read alone, would recognise this as the order they meant.
- **`B`'s 15 keystrokes into `sec-b`'s second paragraph are gone completely** — confirmed by a direct string search of the final document's own JSON: none of the typed characters appear anywhere. This is the already-known "delete the container while someone types inside it" loss (`co-writing-whole-project-grounding-2026-09-23.md` part 3 §6.2 and the two 2026-09-17 spikes already found the same shape for a single edit each; this run reproduces it for fifteen separate keystrokes accumulated over a long offline stretch, with the same clean, silent result — no error, no corruption, just absence).
- **`B`'s deletion of `sec-c`'s second paragraph never took effect** — the authority's final `sec-c` still holds both of its original paragraphs, `"Charlie one."` and `"Charlie two."`, exactly once each (checked directly: no duplicate, no loss of the ORIGINAL content, just `B`'s own edit to it silently discarded). This happened because `A` had *also* relocated `sec-c` (the front-move) inside the same offline window; a position inside a node that a step deletes-and-reinserts elsewhere does not map forward into the reinserted copy for anyone else's later step targeting the old position — `B`'s delete-a-paragraph-inside-`sec-c` step simply failed to re-apply and was dropped by the same `if (mapped && !transform.maybeStep(mapped).failed)` guard quoted in §1.
- **The sharpest finding, not previously demonstrated anywhere in this repository's own record: when the SAME section is both edited (by one peer) and independently moved (by another peer) while both are offline, the mover's own frozen copy of that section silently overwrites the other peer's edit, with no error, no conflict signal, and no schema violation.** Confirmed directly: `A`'s 20-character edit to `sec-a`'s first paragraph is **completely gone** from the final, converged document (`para1` reads exactly `"Alpha one."`, none of `"ABCDEFGHIJKLMNOPQRST"` present anywhere) — even though `A`'s edit was submitted to the authority first and never itself touched by any rejected step. It was overwritten because `B`'s own move step (captured from `B`'s local copy of `sec-a`, taken *before* `B` ever saw `A`'s edit) is a delete-the-old-range-and-insert-a-fixed-slice pair: `Step.map()` (used inside `rebaseSteps`, §1) only remaps *where* a step's range points; it never re-derives *what* the step's slice contains. So when `B`'s move step is rebased over `A`'s prior edits and still successfully re-applies (its target range maps cleanly, since `sec-a` itself was never deleted, only edited inside), it deletes the range that NOW holds `A`'s edited content and reinserts `B`'s own stale, pre-sync copy of the same section in its place. `B`'s own earlier edit to that section (the 5 heading characters, `"UVWXY"`, baked into `B`'s frozen copy before the move was made) **does** survive, appearing on the relocated `sec-a` (`heading="HOOKUVWXY"`) — confirming the mechanism precisely: whichever peer's slice was captured wins entirely for that subtree; anyone else's edit to the same content, made independently before either side had seen the other, is discarded without trace the moment a move's frozen slice is replayed over it.

**Verdict:** the corpus's own citation ("cannot merge work done apart") is not just a hedge from a single old paper — this pass's own direct experiment against the studio's real schema shape and the studio's real move mechanism (delete + reinsert as one transaction, confirmed matching `patch.ts`'s own description) reproduces exactly that failure, twice, in two different concrete shapes (delete-vs-edit-inside; move-vs-edit-inside), and adds one shape not previously confirmed anywhere on record: a move's frozen slice silently overwrites a concurrent edit to the very content it relocates. All three losses are **clean** — no schema violation, no crash, no divergence between peers, no visible corruption of unrelated text (unlike the Yjs spike's own Q4-extension finding of spliced/duplicated text across sections, `reference/co-writing-spike-yjs-2026-09-17.md` Q4 extension) — but they are real, silent, and would need an explicit product answer (a lock, a warning, a merge UI, or an accepted limit) before shipping structural moves as safe under long offline divergence with a server authority built on `prosemirror-collab` alone.

## 3. ProseMirror inside a Worker

**`prosemirror-model` and `prosemirror-transform` both import and run with zero DOM globals present, tested directly, not assumed.** A probe script (`/tmp/probe_worker_like.cjs`, run and discarded — throwaway, not part of the deliverable per the brief's rule 3) asserted `typeof window === 'undefined'` and `typeof document === 'undefined'` first, then `require('prosemirror-model')` and `require('prosemirror-transform')`, built a `Schema`, created a `doc` node, ran `doc.check()`, built a `Transform`, inserted text, and re-checked — all of it worked with no DOM of any kind present, confirmed live:

```
Imported prosemirror-model + prosemirror-transform with NO window/document present.
Schema, Node, Fragment usable: function function function
DOMParser/DOMSerializer classes still IMPORT fine (lazy, not called): function function
Built + edited a doc with zero DOM calls. Final text: hello world worker
```

Reading the compiled package directly confirms why: `node_modules/.pnpm/prosemirror-model@1.25.11/node_modules/prosemirror-model/dist/index.js` has exactly one live (non-comment) reference to a DOM global anywhere in the whole bundle — `function doc(options) { return options.document || window.document; }` (line 3382) — and it is a private helper used only inside `DOMSerializer`'s own DOM-producing methods (serializing a ProseMirror node *to* an actual DOM tree), never inside `Schema`, `Node`, `Fragment`, or anything `prosemirror-transform`'s `Transform`/`Step` classes touch. Every other `document.`/`window.` grep hit in the file is inside a JSDoc comment, not code (checked line-by-line, `dist/index.js:559,594,1145,1265,3319`). The function even accepts an injected `options.document` specifically so a caller in a non-browser environment can supply its own — a documented escape hatch, not a hard browser requirement. **What this means concretely: a server-side authority that only builds documents, applies/rebases steps, and checks schema validity (exactly `prosemirror-collab`'s own job, §1) never calls anything that reaches `window.document`, and would run in a Cloudflare Worker unmodified.** Only code that explicitly serializes to or parses from a real DOM tree (`DOMSerializer`/`DOMParser`'s actual methods) would need a DOM or an injected fake one — and nothing in a server authority's job, as this ADR describes it, needs that.

**What the studio's own schema file imports, checked directly.** `apps/studio/src/shared/canvas/schema.ts:32-39`: `import { markClassName, TEXT_MARK_KINDS, type TextMarkKind } from '@katib/core'` and `import { Schema, type DOMOutputSpec, type MarkSpec, type Node as PMNode, type NodeSpec } from 'prosemirror-model'` — everything else from `'prosemirror-model'` is a type-only import (`type DOMOutputSpec`, `type MarkSpec`, `type NodeSpec`), erased at compile time; the only *value* imported from `prosemirror-model` is `Schema` itself, already confirmed headless-safe above. `packages/core/src/textMarks.ts` (where `markClassName`/`TEXT_MARK_KINDS` live) was read directly and greps clean for `document.`, `window.`, `HTMLElement`, `querySelector` — no hits at all; it is plain string/array logic (confirmed by reading its own header comment, `textMarks.ts:1-5`: "FORMATTING MARKS, stored as spans OVER the plain string"). Every `toDOM`/`parseDOM` function inside `schema.ts`'s own `NodeSpec`/`MarkSpec` objects (`schema.ts:76,85-93,118-139,153-157,182,219-225`) is a plain function value sitting inside a data object — none of them execute at module load; ProseMirror only calls a `toDOM` function when something asks `DOMSerializer` to render that schema to actual DOM, which a server authority never does. **Conclusion, reasoned from the three confirmed facts above (the file's own import list; `prosemirror-model`'s confirmed headless behaviour; `textMarks.ts`'s confirmed DOM-free source), not independently re-run against the literal compiled file from inside a Worker sandbox this pass:** a Cloudflare Worker could import `apps/studio/src/shared/canvas/schema.ts` as written today, and use `canvasSchema` to build/validate/step documents exactly as a server authority needs, with no DOM. This was not proven by literally executing that exact `.ts` file inside a simulated Worker (it lives inside the pnpm workspace and needs the monorepo's own module resolution and a TypeScript-to-JS step neither available from a standalone script in this pass's scratch folder) — flagged as the one honest gap in an otherwise first-hand chain.

**The Worker's own limits that matter, quoted from Cloudflare's own docs, fetched 2026-09-23:**

| Limit | Value | Source |
|---|---|---|
| Worker script size (uncompressed) | 64 MiB, both Free and Paid | `developers.cloudflare.com/workers/platform/limits/` |
| Memory per isolate | 128 MB (JS heap + Wasm combined), all plans | same |
| CPU time per request | Free: 10 ms; Paid: default 30 s, configurable up to 5 min (`cpu_ms` in Wrangler config, e.g. `cpu_ms = 300_000`) | same |

`yjs` + `y-prosemirror` + `y-protocols` together were separately measured at ~106 kB minified / ~33.4 kB gzip as a bundle addition (`reference/co-writing-spike-yjs-2026-09-17.md` Q9) — `prosemirror-collab` alone was measured at ~1 kB gzip marginal cost beside what the studio already ships (`reference/co-writing-spike-prosemirror-collab-2026-09-17.md` Q9); `prosemirror-model`/`prosemirror-transform` themselves were not separately re-measured this pass (both spikes measured them as already-shipped baseline, not as new cost), but the 64 MiB Worker script-size ceiling has wide headroom against either number — this is not where a Durable Object authority's real budget pressure would come from; §4 and §7 cover where it actually does (SQLite storage, request/duration billing).

**Verdict:** confirmed first-hand for `prosemirror-model`/`prosemirror-transform` (a live, throwaway probe against the exact installed packages, plus direct reading of the one DOM reference in the compiled bundle); confirmed first-hand for `schema.ts`'s and `textMarks.ts`'s own source (both read directly, both clean); the Worker limits table is confirmed first-hand from Cloudflare's own docs, fetched 2026-09-23.

## 4. Durable Objects as the project's home

All fetched directly from Cloudflare's own docs, 2026-09-23, and cross-checked against `research/running-live-shared-editing.md` (checked 2026-09-17, already in the corpus, read first per rule 1 — this section repeats only what that pass did not already cover or what needed re-confirming for the SQLite/storage-API side specifically, which that pass did not go into).

**The SQLite storage API and its limits**, `developers.cloudflare.com/durable-objects/api/sqlite-storage-api/` and `.../durable-objects/platform/limits/` (fetched 2026-09-23):

| Limit | Value |
|---|---|
| Storage per Durable Object (SQLite-backed) | 10 GB (Workers Paid) / 1 GB (Free) |
| Maximum string, BLOB or table row size | 2 MB |
| Maximum SQL statement length | 100 KB |
| Maximum columns per table | 100 |
| WebSocket message size (received) | 32 MiB |
| Requests per Durable Object | soft limit of 1,000/second |
| Durable Object classes per account | 500 (Paid) / 100 (Free) |

The synchronous KV-style API (`ctx.storage.kv`, `get`/`put`/`delete`/`list`) sits over the same SQLite backing store; there is also a raw `sql.exec(query, ...bindings)` returning a cursor with `.next()`/`.toArray()`/`.one()`/`.raw()`. The legacy, non-SQLite KV-backed Durable Object class still exists separately and caps each value at 128 KiB with unlimited total storage — not the backing this ADR names (§4 of ADR 0236 says "D1 for accounts... R2 for history snapshots," and the Durable Object itself holds "the live project, the connections and the change log," which the SQLite-backed API is the current, documented way to do).

**Point-in-time recovery.** Confirmed, SQLite-backed objects only: "point-in-time-recovery (PITR) API methods are available to restore a Durable Object's embedded SQLite database to any point in time in the past 30 days," using a lexically-comparable "bookmark" string, and explicitly **not available in local development** ("a durable log of data changes is not stored locally"). Source: `developers.cloudflare.com/durable-objects/api/sqlite-storage-api/` (fetched via search-relayed extract, 2026-09-23 — the direct fetch of a dedicated PITR page 404'd; this claim is the SQLite storage API page's own text, not a third party's summary, so treated as first-hand from that page rather than search-summary-only). This applies to the whole database (both `sql.exec` rows and `storage.kv` values), not a separate mechanism.

**Alarms.** "Each Durable Object is able to schedule a single alarm at a time by calling `setAlarm()`." Execution is "guaranteed at-least-once," retried automatically on a thrown error, "exponential backoff starting at a 2 second delay from the first failure with up to 6 retries." Source: `developers.cloudflare.com/durable-objects/api/alarms/`, fetched 2026-09-23. `apps/share/src/room.ts` already uses exactly this mechanism for the existing live-session relay (§8, session-lifetime and host-grace alarms) — the same primitive is available to a project-server Durable Object.

**WebSocket hibernation.** "When a Durable Object receives no events (such as alarms or messages) for a short period, it is evicted from memory," while "WebSocket clients remain connected to the Cloudflare network." On the next event, "the Durable Object is re-initialized and its `constructor` runs" — hibernation resets in-memory state; per-connection state can be carried through via `serializeAttachment()`/`deserializeAttachment()`, capped at 16,384 bytes per attachment. Billable duration does not accrue while hibernating (already confirmed in the corpus, `research/running-live-shared-editing.md` §2, re-confirmed here). Source: `developers.cloudflare.com/durable-objects/best-practices/websockets/`, fetched 2026-09-23.

**One object per project.** This is ADR 0236 §4's own design choice ("one Durable Object per shared project"), not itself a Cloudflare-documented pattern to verify — what Cloudflare's platform guarantees, and what makes the choice sound, is that a given Durable Object id always resolves to exactly one live instance at a time, platform-wide (the same guarantee `research/running-live-shared-editing.md` §6.3 already cites from Figma's own engineering blog as the thing Cloudflare gives "by construction" that Figma had to build DynamoDB locking to get for itself). One id per project (e.g. the project's own database primary key) is therefore sufficient to get single-writer-ordering for free, matching ADR 0236 §1.4's "one authority... orders every change."

**What happens when an object moves or restarts.** "Durable Objects do not currently change locations after they are created. Dynamic relocation of existing Durable Objects is planned for the future" — confirmed, `developers.cloudflare.com/durable-objects/reference/data-location/`, fetched 2026-09-23; by default an object is instantiated "in a data center close to where the initial `get()` request is made," overridable with a best-effort `locationHint`. On a restart (eviction/hibernation wake, or a crash): confirmed from the lifecycle page (`developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/`, fetched 2026-09-23) — after 70–140 seconds of inactivity an idle, non-hibernating object "will be evicted entirely from memory and potentially from the Cloudflare host," "the in-memory state is discarded, so [you must] persist all important information in the Durable Object's storage," and on the next request "the Durable Object is re-initialized and its `constructor` runs." **In-memory state (an open ProseMirror doc held as a live object, connected WebSocket handler state not covered by hibernation's attachment mechanism) does not survive a restart; anything written to `ctx.storage` does.** This is directly load-bearing for §1/§2 above: a project server built on this primitive must treat the SQLite storage, not any in-memory `PMNode`, as the durable source of truth, and must be able to reconstruct its in-memory document (and `prosemirror-collab`-style version/step state) from storage on every cold start — the same "re-seed from a checkpoint, not from an in-memory `Instance`" shape the reference demo (§1) and the existing spike (§1, Q2/Q8) already independently found necessary.

**D1 and R2 beside it**, both fetched directly 2026-09-23:

| | D1 | R2 |
|---|---|---|
| Role per ADR 0236 §4 | accounts, members, roles, invitations, the list of projects | history snapshots |
| Max size | 10 GB/database (Paid), 500 MB (Free); up to 50,000 databases/account (Paid) | 5 TiB/object (4.995 TiB via multipart) |
| Row/value limit | 2 MB max string/BLOB/row; 100 KB max SQL statement | n/a (object storage) |
| Free tier | 5M rows read/day, 100K rows written/day, 5 GB storage | 10 GB-month storage, 1M Class A ops/month, 10M Class B ops/month |
| Paid rate | 25B rows read/month included then $0.001/million; 50M rows written/month included then $1.00/million; $0.75/GB-month storage past 5 GB included | $0.015/GB-month (Standard); Class A (writes/lists) $4.50/million; Class B (reads) $0.36/million; **egress free** ("Egressing directly from R2... does not incur data transfer (egress) charges") |

Sources: `developers.cloudflare.com/d1/platform/limits/`, `.../d1/platform/pricing/`, `.../r2/platform/limits/`, `.../r2/pricing/`, all fetched 2026-09-23.

**Verdict:** confirmed first-hand throughout, all quotes and figures from Cloudflare's own current docs pages, fetched and dated as shown; the "one object per project" framing is this pass's own reasoning from a confirmed platform guarantee, not a separately-published Cloudflare recommendation, and flagged as such.

## 5. History

**How the change log can say who changed what and when.** This falls out of mechanisms already confirmed in §1 and in the corpus, not a new external claim: `prosemirror-collab`'s own wire shape already carries an actor id per step — the reference demo's server (`instance.js`, §1) does `steps[i].clientID = clientID` on every incoming step before storing it, and `sendableSteps()`/`receiveTransaction()` (`collab.ts`, §1) both thread a `clientID`/`clientIDs` array alongside the steps themselves. A server authority need only add a server-stamped timestamp when it appends an accepted batch to its own log (the reference demo does not timestamp; nothing stops a real implementation from doing `{step, clientID, at: Date.now()}` in the same place `instance.js` does `this.steps.push(...)`). For everything else in a project — comments, materials, keywords, and the other record-shaped data — the same per-property model this ADR already cites (`research/live-records-by-id.md`, read first per rule 1: Figma's "the server is the authority on order... the latest value that any client has sent for a given property on a given object") extends the same way: a server that stamps `{actorId, at}` on each accepted property write has, for free, a complete log of who changed what and when, at the same grain the record model already operates at (one property on one object, per write). Both halves (steps and properties) are server-authored metadata added at the point of acceptance, not something either `prosemirror-collab` or the Figma-style model tracks on their own — confirmed absent from `prosemirror-collab`'s own source (§1: `CollabState` carries no actor or time field) and from the Figma post's own description (`live-records-by-id.md`: "the latest value... wins," no mention of storing who or when, only what).

**How Google Docs groups changes into versions, checked again this pass.** The research corpus already flags this as unreached at the engineering level (`research/live-shared-editing-in-a-browser-editor.md` §1, §7 and §10: "this pass could not reach a current, first-party Google engineering page confirming Docs' present-day mechanism," and `research/running-live-shared-editing.md`'s own "Found along the way": "Google Docs' and Microsoft's own collaborative-editing engineering choices were deliberately not chased down this pass"). This pass tried again, since it is a genuinely new angle (version *grouping*, not the sync engine) neither prior pass targeted, and found the same gap. Google's own support page (`support.google.com/docs/answer/190843`, fetched 2026-09-23 — Google's own first-party documentation, though a help-centre page, not an engineering blog) confirms: a writer can "create a named version to track your version history" specifically to "make sure your versions aren't merged," and up to 40 named versions are allowed per document — confirming, by the shape of that sentence alone, that *unnamed* versions **are** merged together into some larger unit by default, but the page does not state the rule (a time gap? an idle period? a session boundary?) anywhere in its own text. A secondary source (Zapier's own blog, `zapier.com/blog/google-docs-revision-history`, not first-party, found via search 2026-09-23, **search summary only**) describes the visible result as "arbitrary blocks of time" expandable to "every version created within that block — down to the minute," which is a description of the user-facing list, not a mechanism. **Verdict: still not confirmed at the mechanism level, first-hand, after a second targeted attempt** — this remains an honest gap in the public record, not something this pass is the first to miss.

**What this means for the studio's own design, reasoned from what IS confirmed (Figma's per-property server-ordering model, the existing `versionsStore.ts`'s own shape, and the studio's own `?commit gate`) rather than from Google's undocumented mechanism:** the studio does not need to reverse-engineer Google's grouping rule. `versionsStore.ts` (`co-writing-whole-project-grounding-2026-09-23.md` part 1 §1B) already has its own explicit, simple rule — a version is made at the same moments the document is saved, capped at 50 per document, each one a full clone — and ADR 0236 §1.7 already commits to "who changed what" and "name a version," which the per-step/per-property actor-and-timestamp log above already supplies without needing Google's own unpublished algorithm as a model.

**What snapshots in R2 would add**, reasoned from the confirmed pricing and limits in §4 and the corpus's existing cost pass (`research/running-live-shared-editing.md`), not from any new vendor claim: today's `versionsStore.ts` stores every version as a full `structuredClone` of the whole `StudioDocument` (`co-writing-whole-project-grounding-2026-09-23.md` part 3 §4: "a version is a FULL document clone, repeated every save, with no delta storage") inside the same per-writer storage as everything else. Moved to a server authority, the natural place for that same full-document snapshot is **not** the Durable Object's own SQLite storage: R2's Standard storage is $0.015/GB-month against the Durable Object SQLite tier's $0.20/GB-month (both confirmed first-hand, §4 and `research/running-live-shared-editing.md`'s own rate card) — storing history snapshots in R2 instead of in the object's own SQLite rows is roughly **13× cheaper per GB**, has no 2 MB per-row ceiling (R2 objects run to 5 TiB, §4), and R2's egress is free (confirmed, §4: "does not incur data transfer (egress) charges"), which matters for restoring or downloading an old version. The trade a snapshot-in-R2 design makes, reasoned from the same shape as the reference demo's own persistence (§1: the demo debounce-saves its whole in-memory doc to one JSON file every 10 seconds) and from D1/R2's own transactional properties (neither is documented, in anything fetched this pass, as sharing a transaction with the Durable Object's own SQLite storage): a snapshot written to R2 is a **separate write** from the step log's own append inside the Durable Object, so the two can drift apart on a crash between them unless the object's own alarm/retry discipline (§4, already used by `apps/share`) covers the R2 write too — this is a real design obligation the move to R2 creates, not a fact this pass found already solved anywhere.

**Verdict:** the actor/timestamp mechanism is this pass's own reasoning from confirmed primitives (`prosemirror-collab`'s own `clientID` field, the Figma per-property model already in the corpus), flagged as such, not a vendor claim. Google's own grouping mechanism remains unconfirmed after a second, targeted look — treated honestly as a genuine gap in the public record, not glossed over. The R2-vs-DO-SQLite cost comparison is confirmed first-hand arithmetic from two already-confirmed rate cards (§4 of this file; `research/running-live-shared-editing.md`).

## 6. The records (the salvaged code)

All four files read in full, directly, from the branch named in the brief: `git show salvage/t1-9-engine-2026-09-23:apps/studio/src/features/cowriting/{records,orderKey,pieces,projectProtocol}.ts`. This code was built for ADR 0235's withdrawn shape — the **writer's own browser tab** as the authority, no accounts, no roles (ADR 0235 §1: "No accounts, no roles, no approval step") — and ADR 0236 replaces that authority with a Durable Object and adds sign-in, members and roles (§1.1, §1.8, §2). What follows is what of the four files fits that new shape unchanged, and what does not.

**Fits a server authority exactly as written, no change needed:**

- **`orderKey.ts`, the whole file.** Pure string arithmetic (fractional indexing, base-62, self-describing integer-length heads) with no I/O, no notion of client or server, no import beyond its own helpers. `orderKeyBetween(before, after)` would run identically inside a Durable Object, a Worker, or a browser tab — confirmed by reading it end to end: nothing in it references `this.peer`, a network, or storage. The cleanest reuse of the four files.
- **`RecordsStore` inside `records.ts`** (not the whole file — see below). Its `apply(op)`/`snapshot()`/`restore(snapshot)` methods are pure, deterministic, content-blind data-structure logic: create/set/delete semantics, the tombstone rule ("writing a property to an unknown id does not bring an object into being," `records.ts`'s own header), all built on plain `Map`s. The file's own header already anticipates exactly this reuse: "`RecordsStore` is used two ways: once as the authority's own canonical copy (`ProjectAuthority`), and once inside every client's local copy (`ClientRecords`, below)" — the *authority-side* half of that sentence is precisely a Durable Object's job under ADR 0236 §4. This class has zero dependency on where it runs; a Durable Object need only back it with `ctx.storage` for durability (§4's "any object restart discards in-memory state" finding makes that a real, non-optional requirement, not a nicety) and wrap it with request validation.
- **`ClientRecords` inside `records.ts`**, on the *client* (browser) side of the new model. It is explicitly written as "one client's own view of the records" (pending-vs-confirmed layering, the "my own change shows at once, someone else's confirmed change is dropped only where it collides with my own still-pending property" rule lifted directly from the Figma model in `research/live-records-by-id.md`). Under ADR 0236, every signed-in member's browser is exactly this kind of client talking to a real server — `ClientRecords` fits that role unchanged; what changes is only that `origin`/`peer` now means a durable account id (or a per-connection id tied to one), not an ephemeral relay peer id from the old co-writing session.
- **`newRecordId(peer)`** — `peer:<random>`, minted client-side with no server coordination — still fits: a signed-in member's browser can keep minting ids this way. Only the *meaning* of the `peer` argument changes (an account id or session id, not a relay peer id); the mechanism (client-minted, collision-avoided by embedding an origin, never server-issued) is exactly what ADR 0236 §4's "everything else... the last value winning per property, the server ordering" still implies: object identity does not need central minting, only property *values* need central ordering.
- **`pieces.ts`'s splitting/joining mechanism itself** (`toWireFrames`/`PieceJoiner`, the byte-budget math, the UTF-16-surrogate-safe slicing) — a general-purpose "keep a message under a byte budget, split and rejoin losslessly" utility with no dependency on *why* the budget exists. The mechanism is reusable as-is for whatever framing a Durable Object project server ends up using.

**Does not fit unchanged, and why:**

- **`SaveRequestFrame`/`SavedFrame` in `projectProtocol.ts` are built for the exact model ADR 0236 §2 overturns.** Their own doc comments say it plainly: "Someone asks the writer's tab to save one document... The engine only carries this — it saves nothing itself; T1-10 wires the actual save," and "The writer's tab tells everyone a document was saved." ADR 0236 §1.5/§2: "A shared project saves each change as it is made" (amending ADR 0011) — there is no longer one writer's machine whose explicit Save is the save event for everyone; the server authority persists continuously. A discrete request/response pair for "please save now" / "it was saved" has no real referent left in that model (ADR 0236 keeps the *explicit*-Save shape only for a writer's own, unshared project — a different code path entirely). These two frame shapes are the one clean example, among the four files, of something that must be dropped or fundamentally reworked, not adapted.
- **No frame anywhere in `projectProtocol.ts` carries a role or permission at all** — confirmed by reading every `hasExactlyKeys(...)` call in the file (`parseOpenDocument` through `parsePiece`): none lists a role/permission field. This matches ADR 0235's own "no accounts, no roles" starting premise exactly, and is the single largest structural gap against ADR 0236 §1.8 ("An editor does everything inside the project; a commenter reads and comments; a viewer reads. A command a role cannot use stays in the menus, unavailable...") — a server authority now has to check a role on *every* incoming `document-steps`/`records`/`save-request`-successor frame before applying it, and nothing in the salvaged wire format carries the information needed to do that at the frame level (it would have to come from the connection's own authenticated identity instead, which is consistent with how sign-in normally works, but is a real, unbuilt seam, not present in this code).
- **`epoch`, threaded through `DocumentFrame`/`DocumentStepsFrame`/`DocumentConfirmedFrame`/`OpenDocumentFrame`'s conceptual sibling in `protocol.ts`, is inherited from a model where a session (and its `CoWritingAuthority`) could end and restart** (part 3 §1c: `CoWritingAuthority` is `constructed with (doc: PMNode, readonly epoch: number)`). A Durable-Object-backed project is meant to be durable and long-lived, its storage surviving restarts (§4) rather than starting a fresh epoch each time a "session" begins — whether `epoch` still means anything under ADR 0236, or becomes vestigial once the object itself is the persistent authority rather than a tab that comes and goes, is **not settled by anything in the salvaged code or this pass's own reading** — flagged as a real open question, not resolved either way.
- **`SEAL_OVERHEAD_BYTES = 28` in `pieces.ts`, and the whole premise of chunking under a *sealed-frame* byte cap, assumes the AES-GCM, end-to-end-sealed relay model of ADR 0235 §3** ("the relay orders and forwards bytes" and cannot read them). ADR 0236 §2's second call is explicit: "The server can read a shared project... encrypted on the way and on disk, not sealed against the studio. The promise that the relay cannot read the writing ends with the relay." Whatever transport a Durable Object project server uses almost certainly still wants TLS/WSS in transit and encryption at rest, but the specific app-level AES-GCM-plus-URL-fragment-key scheme this constant was computed against (`packages/core/src/liveSession.ts`'s `sealFrame`, per the file's own header) is exactly the mechanism ADR 0236 retires for shared projects. The chunking *mechanism* survives (see above); this one constant, and the 262,144-byte cap it was budgeted against — confirmed in part 3 §2 to be **the studio's own code's choice** (`LIVE_SESSION_LIMITS.maxFrameBytes`, enforced by `apps/share/src/room.ts:262`, not a Cloudflare platform limit) — need a fresh decision for whatever the new Durable Object's own message-size policy is; Cloudflare's own WebSocket message-size ceiling is a much larger 32 MiB (§4), so the old 256 KiB budget was never a platform constraint to begin with and does not automatically carry over.
- **No `ProjectAuthority` class exists among the salvaged files**, though `records.ts`'s own header comment names it directly ("once as the authority's own canonical copy (`ProjectAuthority`)") — it was planned, referenced, but not itself salvaged (or was never written before the unit was withdrawn; `git show`'s own file list for this commit, above, lists exactly the four files this question names and nothing more). The server-side wrapper that would validate a role, apply a batch of ops atomically against `RecordsStore`, persist to Durable Object storage, and broadcast `RecordsFrame`s onward does not exist yet in any form on this branch.

**Verdict:** confirmed first-hand by reading all four named files in full from the salvage branch. The pure data/algorithm layers (`RecordsStore`, `orderKey.ts`, the chunking mechanism in `pieces.ts`) transfer to a server authority with no change in shape, only in where they run. The wire protocol (`projectProtocol.ts`) transfers partly: its document-sync frames map cleanly onto a `prosemirror-collab`-style server authority (§1), its records frames map cleanly onto the per-property model (§5), but it carries no role/permission concept anywhere, its save frames encode a model ADR 0236 explicitly overturns, and its `epoch` field and `pieces.ts`'s specific byte budget both rest on assumptions (a restartable session; a sealed relay with a small, studio-chosen frame cap) that ADR 0236's shared-project design does not share.

## 7. Cost

**Re-running `research/running-live-shared-editing.md`'s own sums, but for the shape this ADR actually asks for.** That pass (§2.1, §8, already in the corpus, read first per rule 1) priced **one Durable Object per live co-writing *session*, ~30 minutes, ending after 12 hours at the latest** — the withdrawn ADR 0235 shape. ADR 0236 §4 asks for **one Durable Object per shared *project***, persistent, "hibernates when nobody is in it" per this question's own framing — a project is not a session that ends; it is a standing object a team returns to daily. The unit to price is therefore different (a project, not a session-per-writer-per-month), and the realistic usage is heavier: the corpus's own §8 already flagged its 30-minutes-once-a-month assumption as "small, conservative... a co-writing pair working together daily would multiply every figure here by 20–30×." This section takes that multiplier at face value and re-runs the arithmetic explicitly, so it can be checked or re-run with different numbers.

**Assumptions, stated so the sum is checkable:** a shared project has a small team (around 3 people) who actively co-edit for about an hour on a typical workday, 22 workdays/month — **22 hours of the object being genuinely awake (an active WebSocket exchanging messages) per project per month**, the rest hibernating (per §4, hibernation stops the duration clock entirely, confirmed first-hand). Combined typing traffic while active: 200 keystroke-sized messages/minute (the same generous rate the corpus's own §2.1 used). Object memory footprint: 128 MB (the isolate limit, §3, used here as a ceiling estimate rather than a measured figure — an actual small project's live document plus its records is very unlikely to use the full 128 MB, so this is deliberately a worst-case duration figure).

- **Duration per project per month:** 22 h × 3,600 s = 79,200 s awake; 0.125 GB × 79,200 s = **9,900 GB-s/month**.
- **Requests per project per month:** 200 msg/min × (22 × 60) min = 264,000 keystroke-sized messages; billed at the confirmed 20:1 WebSocket-message ratio (§4/corpus) = **13,200 billed requests/month**.

| Shared projects | Duration (GB-s/month) | Requests/month | Cost past Workers Paid's included 400,000 GB-s / 1,000,000 requests |
|---|---|---|---|
| 100 | 990,000 | 1,320,000 | duration: (990,000 − 400,000) × $12.50/million = **$7.38**; requests: (1,320,000 − 1,000,000) × $0.15/million = **$0.05**; **≈ $7.43/month** |
| 1,000 | 9,900,000 | 13,200,000 | duration: (9,900,000 − 400,000) × $12.50/million = **$118.75**; requests: (13,200,000 − 1,000,000) × $0.15/million = **$1.83**; **≈ $120.58/month** |
| 10,000 | 99,000,000 | 132,000,000 | duration: (99,000,000 − 400,000) × $12.50/million = **$1,232.50**; requests: (132,000,000 − 1,000,000) × $0.15/million = **$19.65**; **≈ $1,252/month** |

That works out to roughly **$0.07–$0.13 per shared project per month** across the range, dominated by duration, not requests — the same finding the corpus's own §2.1 already flagged ("duration, not requests, is the line to watch"), confirmed to hold under this heavier, more realistic usage shape too. It is no longer "near $0" the way an occasional-session model was (the corpus's own 10,000-*writer* figure was ≈$23/month total; this pass's 10,000-*project* figure, at a genuinely daily-use rate, is ≈$1,252/month total) — but it stays a modest, linear, easily-budgeted cost, not a figure that threatens the studio's existing near-zero hosting posture.

**Storage — the step log and records, in the object's own SQLite, must be capped, or the sum above stops holding.** At 264,000 messages/month/project and no cap, the object's own SQLite `steps`/`ops` log would grow without bound — this is exactly why the reference server (§1) hard-caps its own step history at `MAX_STEP_HISTORY = 10000` regardless of how many clients have caught up. Reusing that same cap: **at roughly 250 bytes per stored step/op row** (a small JSON object: the step's own encoded shape, an actor id, a timestamp), 10,000 capped steps is about 2.5 MB per document's live log — trivial against the confirmed 10 GB per-object SQLite ceiling (§4) and nowhere near the 2 MB per-row limit (§4). A generously active project with 50 open documents, each near that cap, is about 125 MB of SQLite storage — at the confirmed $0.20/GB-month DO SQLite rate (§4/corpus), **≈ $0.024/month per project**, or **≈ $244/month across 10,000 such projects** — small next to the compute figure above, but not zero, and it is **conditional on the cap being enforced**; nothing in the salvaged code (§6) enforces one today.

**Storage — full-document version snapshots, moved to R2 per §5's own reasoning, priced here.** Reusing the corpus's own already-measured real-document size (`research/running-live-shared-editing.md` §6.1: a 9,588-word studio document ≈ 55–60 KB), and the studio's own existing cap of 50 versions per document (`versionsStore.ts`, confirmed in `co-writing-whole-project-grounding-2026-09-23.md` part 1 §1B): 50 × 60 KB ≈ 3 MB of version history per document. At R2's confirmed $0.015/GB-month (§4): a project with 50 documents at that ceiling is about 150 MB, **≈ $0.002/month per project**, or **≈ $22.50/month across 10,000 such projects** — a rounding error next to either figure above, and R2's egress is free (§4), so restoring or downloading an old version costs nothing extra in bandwidth.

**Put together:** at 10,000 shared projects, each genuinely used by a small team for about an hour a workday, the whole server side of this ADR — Durable Object compute, its own SQLite step/record log (capped), and R2 version-snapshot storage — comes to roughly **$1,252 + $244 + $23 ≈ $1,519/month**, before D1's own (separately, and cheaply, priced) cost for accounts/members/invitations (§4: 25 billion rows read/month included on Paid, 50 million written/month included — a shared project's own membership/role data is tiny compared to either the manuscript traffic or the version history, and comfortably inside D1's included allowance at this scale). **This is this pass's own arithmetic, built from rate cards already confirmed first-hand in §4 and in the existing corpus pass, not a new vendor claim** — every assumption (team size, hours/month awake, message rate, row size, document count per project) is stated above precisely so it can be re-run with real numbers once they exist. The load-bearing takeaway, changed from the corpus's own occasional-session framing: **a persistent, daily-use, one-Durable-Object-per-project model costs real, budgetable money at scale (~$0.15/project/month all-in at 10,000 projects), not "near $0" — and the single biggest lever on that cost is how long the object stays awake, not how many messages cross the wire while it is.**

## 8. The existing `apps/share`

Read directly: `apps/share/wrangler.jsonc`, `apps/share/src/index.ts`, `apps/share/src/room.ts` (first 120 lines; the rest is out of this question's scope, already covered by part 3 §1–§2 of the grounding), `apps/share/migrations/0001_pages.sql`, `apps/share/src/pagesStore.ts` (first 80 lines), `apps/share/package.json`.

**Structure.** `apps/share` is one Cloudflare Worker, `katib-share`, serving **two separate mechanisms behind one script** — confirmed by its own file header (`src/index.ts:1-11`): the live co-writing relay (T1, `/live/:sessionId`, a WebSocket upgrade) and the reader's link (L-1, `/api/pages/*` and `/p/*`, plain HTTP). The file layout keeps them apart deliberately: `room.ts` (the co-writing session logic) and `pagesCore.ts`/`pagesStore.ts`/`pagesRoutes.ts`/`pageRewrite.ts`/`pagesRandom.ts` (the reader's link) share nothing but `src/index.ts` itself, which routes between them and owns the one piece of real Cloudflare glue each side needs (`buildPagesCore`, `handleLiveUpgrade`). A `public/assets/comments.js` client script (built by `scripts/build-client.mjs`, esbuild, git-ignored) is L-1's own in-page comment widget, unrelated to T1.

**Its Durable Object class.** `SessionRoom` (`src/index.ts:188-231`) — one instance per co-writing session, `idFromName(sessionId)`-addressed. It is a thin Cloudflare-specific adapter, nothing more: its `constructor` wraps `ctx.storage`/`ctx.getWebSockets()`/each `WebSocket` into three plain interfaces (`RoomStorage`, `SocketRegistry`, `RoomSocket`) and hands them to `SessionRoomCore` (`room.ts`), which is **framework-free — "a plain class, no Cloudflare type anywhere in it"** (`room.ts:1-4`, its own header). `fetch` only accepts a WebSocket upgrade, calls `ctx.acceptWebSocket(server)`, and returns the 101 response; `webSocketMessage`/`webSocketClose`/`webSocketError`/`alarm` are each one-line delegations into `this.core`. The file header states the hard constraint this shape exists for, confirmed the same way §4 of this pass independently confirmed it from Cloudflare's own docs: "Cloudflare's WebSocket Hibernation API can throw this object away and build a fresh one at any point between messages... So nothing that matters is ever an instance field here" — every fact the object needs (who is host, each peer's id, how many people are present) is read fresh from `RoomStorage`/`getAttachment()` on every call, never cached in `this`. `room.test.ts`'s own last test (named in the header, not independently re-read this pass beyond the header's own description) proves this by literally discarding the `SessionRoomCore` object mid-session and building a fresh one over the same fake sockets and storage — exactly what real hibernation does.

**Its D1 database and R2 bucket — both built for L-1 (the reader's link), neither touched by T1 today.** Confirmed by reading the schema directly (`migrations/0001_pages.sql`): three tables, `pages` (one row per rendered hand-off page: a read-token hash, an owner-key hash — "the read token and the owner key are never stored — only their SHA-256 hex digests," per the migration's own header — an R2 object key, language/direction, timestamps, open count), `comments` (one row per note left on exact words, referencing `pages.id`, with the same quote/prefix/suffix anchor shape `textRange.ts` uses elsewhere in the studio), and `creations` (an hourly per-IP-hash rate-limit bucket). None of this schema has any row shaped like an account, a member, a role, an invitation, or a project — confirmed absent by reading every `CREATE TABLE` in the file. The R2 bucket (`PAGES`, bound in `wrangler.jsonc:45-47`) holds only the rendered hand-off page bytes L-1 serves (`pagesStore.ts`'s own `R2ObjectStore`, read via its imports); nothing in it is a document snapshot or a co-writing artifact. `pagesStore.ts` itself (lines 1-80 read directly) is a clean, narrow adapter — one exported `PAGES_SQL` object of parameterised query strings, reused verbatim by both the real D1 binding and a `node:sqlite`-backed test (its own header: "one migration file... and one query set serve both") — a pattern worth reusing for whatever new tables a project server needs, not the schema itself.

**Its `wrangler.jsonc`.** One Worker (`"name": "katib-share"`), one Durable Object binding (`SESSION` → class `SessionRoom`, SQLite-backed via `"migrations": [{"tag":"v1","new_sqlite_classes":["SessionRoom"]}]` — confirmed this is the same mechanism §4 names for any new SQLite-backed Durable Object class), one D1 binding (`DB` → database `katib-share`), one R2 binding (`PAGES` → bucket `katib-share-pages`), a daily cron trigger (`"crons": ["0 3 * * *"]`, L-1's purge only), an `assets` binding serving `./public` with `run_worker_first: true`, and a custom domain route, `share.katibstudio.com`, deliberately apart from `app.katibstudio.com` "since it serves uploaded HTML" (the file's own comment, `wrangler.jsonc:82`). `ALLOWED_ORIGINS`/`PUBLIC_ORIGIN`/`PRIVACY_URL` are the only runtime vars.

**What of it a project server can reuse, and what it cannot.**

- **The framework-free core / thin-Cloudflare-adapter split (`SessionRoomCore` versus `SessionRoom`) is the single most reusable pattern here**, confirmed directly from `room.ts`'s own stated reason for existing this way (testability without any Cloudflare types, and correctness under hibernation's object-discarding). A project-server Durable Object built the same way — a plain, framework-free class holding the `RecordsStore`/`prosemirror-collab`-style authority logic from §1/§6, adapted at the edge by a thin `DurableObject`-implementing wrapper — inherits the same two benefits for free: it can be unit-tested with plain fakes (no `wrangler dev`, no real Durable Object), and it is correct-by-construction under hibernation, because nothing load-bearing ever lives only in an instance field.
- **The `RoomStorage`/`SocketRegistry`/`RoomSocket` interface seams reuse structurally, not literally** — a project server needs a richer storage interface than `get`/`put`/`deleteAll`/`setAlarm`/`deleteAlarm` (it needs the SQL API from §4 for records/step-log rows, not just a KV-style `get`/`put`), but the *shape* of "wrap the real Cloudflare API in a small interface this file owns, test everything above that interface with a fake" is exactly right to carry forward.
- **The origin-check-before-upgrade pattern** (`handleLiveUpgrade`, `src/index.ts:101-118`: reject a non-WebSocket request, reject an invalid session id, reject a disallowed `Origin` header, all before ever touching the Durable Object) is a reusable shape for a project server's own connection entry point, though a project server also needs an *authenticated* check (who is signing in, per ADR 0236 §1.8's roles) that nothing in this file does today — T1's own relay was built for "no accounts, no roles" (ADR 0235 §1), confirmed by there being no session/cookie/token check anywhere in `index.ts` or `room.ts` beyond the host-secret hash `room.ts` itself manages per session.
- **The D1 schema, the R2 bucket, and the cron purge do not carry over as-is** — they are built for a wholly different data shape (an expiring, link-based hand-off page and its comments, not a durable account/member/project model). A project server needs new D1 tables entirely (accounts, sessions, members, roles, invitations, the list of projects — ADR 0236 §4's own list) and, per §5/§7 of this pass, its own R2 usage (version snapshots) shaped nothing like L-1's page-bytes-by-object-key model. The *mechanism* (D1 for relational/lookup data, R2 for larger blobs, one migration file, parameterised queries shared between the real binding and a `node:sqlite` test) is worth keeping; the actual tables are not.
- **Whether the project server lives on this same Worker (`katib-share`, `share.katibstudio.com`) or a new one is not decided by anything read this pass.** ADR 0236 §3 says only "`apps/share`, which grows into the project server beside the reader's link" — consistent with reusing the existing app rather than standing up a new one, but the existing Worker's own domain choice (`share.katibstudio.com`, deliberately apart from `app.katibstudio.com` because it serves uploaded HTML for L-1) was reasoned for a different job than a project server's WebSocket-and-API traffic; nothing in the code or the ADR states whether that same separation still makes sense once `apps/share` is also the place signed-in members connect to their live projects. Flagged as an open question for whoever designs S-3, not resolved here.

**Verdict:** confirmed first-hand throughout — every file named in the brief's question was read directly, and every claim above cites its own file and line.

## What the build must meet

- The server authority needs its own checkpoint discipline, not just `prosemirror-collab`'s bare step log: the reference server itself caps history at 10,000 steps and answers a too-far-behind client with an HTTP 410 that forces a whole-document re-fetch, and `prosemirror-collab` has no library-level recovery beyond that (§1). A Durable Object project server must persist a real document checkpoint to storage on its own schedule, not rely on an unbounded in-memory step array.
- Structural moves (reorder, cut-and-restore, take-swap) are not safe to allow concurrently without a product answer. This pass's own test confirmed, for `prosemirror-collab` specifically, that a move's frozen slice can silently overwrite a concurrent edit to the very content it relocates, and that a structural delete or move can silently drop a concurrent edit or a concurrent structural change inside the same node — all with clean convergence and no schema violation, so nothing would visibly signal the loss (§2).
- A server authority (the studio's own schema included) runs in a Cloudflare Worker with no DOM, confirmed by direct testing of `prosemirror-model`/`prosemirror-transform` headless and by reading `schema.ts`'s own import list — so building the server authority does not require a browser-shaped runtime, only care to never call `DOMSerializer`/`DOMParser`'s actual DOM-producing methods server-side (§3).
- The Durable Object's own storage, not its in-memory state, must be the durable source of truth: an object's in-memory state is discarded on every hibernation wake and every restart, confirmed directly from Cloudflare's own lifecycle docs, and Durable Objects do not currently relocate once created (§4).
- A change log that records who changed what and when needs the server to stamp an actor id and a timestamp itself at the point it accepts a batch — neither `prosemirror-collab`'s own step shape nor the Figma-style per-property model already in the corpus carries a timestamp on its own, and Google Docs' own version-grouping mechanism remains unconfirmed after two targeted passes, so the studio's own design (already-existing per-save versions, capped) is the workable reference, not an unpublished vendor algorithm (§5).
- Full-document history snapshots belong in R2, not the Durable Object's own SQLite storage — roughly 13× cheaper per GB, no 2 MB row ceiling, and free egress, confirmed against two independently-confirmed rate cards — but a snapshot written to R2 is a separate write from the step log's own append inside the Durable Object, and needs its own crash-safety discipline (§5, §7).
- Of the salvaged T1-9 engine, `RecordsStore` and `orderKey.ts` transfer to a server authority unchanged; `projectProtocol.ts`'s document-sync and records frames map cleanly onto a Durable Object authority; its save-request/saved frames encode a model ADR 0236 has already overturned; nothing in it carries a role or permission; and its sealed-frame byte budget was computed against a promise ("the relay cannot read the writing") ADR 0236 §2 explicitly ends for shared projects (§6).
- At a genuinely daily-use scale (an hour of active co-editing per project per workday), the server side of this ADR costs real, budgetable money — on the order of $0.15 per shared project per month at 10,000 projects, dominated by Durable Object duration, not by message volume or storage — a materially different picture from an occasional-session model, and duration is the one number worth watching as usage grows (§7).
- `apps/share`'s existing framework-free-core/thin-adapter pattern, its storage/socket-registry seams, and its origin-check-before-upgrade shape are all worth carrying into the project server; its D1 schema, R2 usage and cron purge are not, because they were built for the reader's link's expiring-page model, not for accounts, members and projects; and whether the project server shares `apps/share`'s existing Worker and domain or gets its own is not decided by anything on record (§8).


---

# S-1 grounding, Part D — the studio's code

**Provenance:** Sonnet 5 (claude-sonnet-5) · subagent · 2026-09-23

Scope: HEAD `4d8510b3` throughout this pass (checked at start and again at close; the tree stayed clean of tracked changes the whole time, one untracked file from a sibling pass' Part A noted and ignored). Read first `docs/studio/reference/co-writing-whole-project-grounding-2026-09-23.md` whole (it maps HEAD `564b60fa`, three commits behind this pass — T1-7 and T1-8 landed since, `git log` confirms) and `apps/studio/src/shared/persistence/studioStorage.ts` (the storage door that landed since, T1-8, read in full). This part answers Part D's ten questions only; no research entry.

---

## 1. Saving as it changes — every place the studio assumes an explicit Save

ADR 0011 (no autosave) is enforced in several separate places, not one gate. Each below, what it does today:

- **The dirty flag.** `const [dirty, setDirty] = useState(false)` — `apps/studio/src/features/session/StudioProvider.tsx:1360`. Set `true` in exactly two places, both full-document-replacement paths: `commitSnapshot` when `next.doc !== before.doc` (`StudioProvider.tsx:1847-1851`, the funnel every edit — typed or studio-level — passes through) and `stepTo`, the undo/redo landing function, under the same condition (`StudioProvider.tsx:5257-5261`). Cleared only inside `save()` (`StudioProvider.tsx:5381`) and on document-lifecycle exits — `openDocument` (`:2679`), `closeActive`/trash paths (`:2702`, `:2748-2749`), a new-document/tutorial seed (`:2430`, `:3338`), `createDocumentAction`'s error path (`:2603`). A mirror ref, `dirtyRef`, is kept in sync by an effect (`:1735`) so async callbacks (the crash-backup debounce, `beforeunload`) read the current value without a stale closure.
- **The Save command.** `apps/studio/src/app/commands.ts:729-739`, id `file.save`, shortcut `Mod+S`: `enabled: (c) => c.dirty && !c.saving`, `whyDisabled` says "Saving now…" or "Everything here is already saved." (`:736-737`), `run: (c) => c.save()`. The one durable write path: `save()` (`StudioProvider.tsx:5327-5394`, read in full) stamps `updatedAt`, re-pins takes, `await repository.save(stamped)` (`:5342`, now `storage.documents.save` via the door), appends a `DocumentVersion` if the content actually changed since the last one (`:5347-5357`), sets `lastSavedAt`/`savedTick`, fire-and-forgets `requestPersistOnce()` and the `.ktb` folder backup (`:5368,5375`), reconciles `activeDocument` against any edit that landed during the `await` (`:5379`), and only then clears `dirty`/the crash backup if no edit raced it (`:5380-5384`).
- **"Unsaved" words in the chrome.** The status-bar save-state readout, `apps/studio/src/pages/editor/EditorPage.tsx:5042-5048`: `saving ? 'Saving…' : dirty ? 'Unsaved changes' : savedAt ? 'Saved <time>' : ''` — a passive readout only, per its own comment ("this only REPORTS state; the Save action lives in the File menu," `:5039-5040`). The session-recovery banner, same file `:5095-5109`: `'Unsaved changes from a previous session were found'` plus the backed-up-at time, with Restore/Dismiss buttons — shown whenever a crash backup for the open document exists (`crashRestore.available`), not tied to `dirty` itself. Help text names the same contract in three places: `apps/studio/src/pages/help/helpContent.ts:121,1112,1123`.
- **Prompts on switching or closing.** Switching documents does **not** prompt to save and does **not** save. `openDocument` (`StudioProvider.tsx:2643-2683`) and every other lifecycle exit (`closeActive`, trash, new-document, new-project) first call `protectVisibleWork(action)` (`:1740-1750`) — this is a crash-backup-and-proceed guard, not a confirm dialog: if the document is not dirty it returns `true` immediately; if it is dirty, it calls `writeBackup(document, document.updatedAt)` (localStorage, not the repository) and proceeds on success, or shows an error notice and blocks the switch only if the backup write itself failed. There is no branch that asks the writer "save before leaving?" and no branch that calls `repository.save()`. Closing the *tab* is the one place a real, native prompt exists: a `beforeunload` handler (`StudioProvider.tsx:2147-2157`) checks `dirtyRef.current`, flushes `writeBackup` synchronously, then `e.preventDefault(); e.returnValue = ''` — the browser's own "leave site?" dialog, not a studio-drawn one.
- **The crash backup.** Debounced, `apps/studio/src/features/session/StudioProvider.tsx:2369-2374`: an effect keyed on `[activeDocument, dirty]` sets a 400ms `setTimeout` calling `writeBackup(doc, doc.updatedAt)` whenever the doc is dirty; cleanup cancels a pending write on the next render, so only the last keystroke in a burst actually fires. Also fired synchronously inside `protectVisibleWork` (above) and inside the `beforeunload` handler (above). `writeBackup`/`readBackup`/`clearBackup` are `apps/studio/src/shared/persistence/crashBackup.ts`, reached today through `storage.crashBackup` (the T1-8 door, `studioStorage.ts:233-237`) rather than a direct import — confirmed live: `StudioProvider.tsx:1333`, `const { clearBackup, readBackup, writeBackup } = storage.crashBackup`.

## 2. The edit ledger and undo

**`commitSnapshot`** (`apps/studio/src/features/session/StudioProvider.tsx:1812-1866`, read in full) is the one door every in-memory change goes through, document or takes or both. Two branches on `options.record` (default `true`):
- `record: true` — a studio-level move (take swap, version restore, cut, brief edit, etc.). It closes the canvas's current typing group (`canvasHistoryRef.current?.startBranch()`, `:1820`) and pushes a new entry onto the provider's own undo stack, `undoRef`, via `recordEdit(...)` (`:1821-1830`) — the entry carries the **full** `before` snapshot (`doc`, `takes`, `cuts`, `project`) plus `pmDepth: canvasDepth()`, the canvas's undo depth at that instant.
- `record: false` — a canvas-originated change (ordinary typing, Find/Replace landing back in). Nothing is pushed onto `undoRef`; instead it only ends any open typing run / abandons a stale redo branch (`:1837-1845`), because, per `ProseCanvas.tsx:401-408`, "the canvas's own history ALREADY holds this keystroke... recording it in the studio's stack as well would mean two stacks holding the same edit."

Either way, if `next.doc !== before.doc` the function does an unconditional full-document replace — `activeDocRef.current = next.doc; setActiveDocument(next.doc); setDirty(true)` (`:1847-1851`) — there is no per-field merge at this layer.

**Routing between the canvas's own `prosemirror-history` and the studio's `undoRef`** is `apps/studio/src/features/session/undoRoute.ts` (123 lines, read in full), called from `undo()`/`redo()` (`StudioProvider.tsx:5298-5325`). The rule, stated in the file's own header (`:1-44`): the canvas's undo depth only grows on a *local* canvas edit (remote/studio-applied changes are patched in with `addToHistory: false`), so every studio-ledger entry remembers the canvas depth at the moment it landed (`pmDepth`); `routeUndo`/`routeRedo` (`:87-112`) compare that stamped depth against the canvas's live depth to decide which ledger holds "the last thing that happened," with no wall-clock involved. The file itself names the one known failure mode: past the editor's own 100-step cap, depth stops growing and order can misread — "the cost is an unexpected ORDER... never a lost edit" (`:39-42`).

**Landing an undo step — `stepTo`** (`StudioProvider.tsx:5241-5275`): pops `step.value` (a stored `EditSnapshot`: `doc`, `takes`, `cuts`, `project`) off `undoRef`, restores cuts if they drifted (`:5246-5252`), and — same as `commitSnapshot` — does a **full, unconditional replace**: `if (doc !== activeDocRef.current) { activeDocRef.current = doc; ...; setActiveDocument(doc); setDirty(true) }` (`:5257-5262`). There is no check that `activeDocRef.current` is still the document the step was recorded against.

**What an undo of a stored snapshot would do if someone else had changed the document since, stated as fact, not design:** because canvas-originated edits (`record: false`) do not push their own ledger entry — they only move `activeDocRef`/`activeDocument` forward and end the current typing run — any text typed *after* a studio-level ledger entry was recorded, by the writer or (per the grounding file's part 3 §1, `dispatchTransaction` treats a collab-applied remote transaction exactly like local typing, non-echoed, pushed out via the same `onChange`/`record: false` path) by a co-writing peer through `prosemirror-collab`, is **not itself an undo-able step** and is **not protected from being overwritten**. If the writer then calls `undo()` and the route lands on `'provider'` (an older studio-level entry), `stepTo` replaces the *whole current document* with that entry's stored `before.doc` — silently discarding every edit made since, including any text a co-writing guest typed in the meantime, because the ledger stores full snapshots and compares by reference, not by diff or by author. Today this is a single-writer-only risk (no second writer exists at the studio-ledger layer yet); it becomes a real hazard the moment a second person's edits can land in `activeDocument` between a studio-level move and the writer's next ⌘Z.

## 3. Versions today

**Store.** `apps/studio/src/shared/persistence/versionsStore.ts`, localStorage key `katib.versions.v1` (`:11`), reached today through the door as `storage.versions` (`studioStorage.ts:192-203`). `MAX_VERSIONS_PER_DOC = 50` (`versionsStore.ts:14`), newest first, oldest dropped past the cap.

**When a version is made** — four sites, `apps/studio/src/features/session/StudioProvider.tsx`:
- `save()` (`:5327-5394`) — inside the explicit Save, but only if the content actually changed since the last version: `if (!latest || JSON.stringify(latest.snapshot) !== JSON.stringify(stamped))` (`:5348-5357`), so a stray ⌘S on a clean document does not add one.
- Renaming a document (`:2842-2845`) — a rename also stamps `updatedAt` and calls `repository.save` + `appendVersion` outside the normal Save flow.
- Landing an imported `.ktb` document (`:3892`).
- `lockDraft(label)` (`:5557-5570`), the explicit "Name this draft" action — a writer-invoked milestone, chains from `currentVersionIdRef.current`, becomes the new current node, fires a one-line notice ("Named … It is in History, at the end.", `:5567`) because an earlier version silently did the work and said nothing (comment `:5549-5555`).

Every version chains from `currentVersionIdRef.current` (`makeVersion(doc, at, label?, parentId?)`), so restoring an old node and then saving again branches off that node rather than off the newest save — `restoreVersion` (`:5525-5541`) sets `currentVersionIdRef.current = versionId` after restoring (`:5538`), stated in its own comment as "branch from any past node."

**Where shown, compared, restored.** `apps/studio/src/pages/editor/PropertiesPanel.tsx` — a tab, id `'history'`, label "History" (`:45`), rendering `VersionsTab` (`:218`, imported `:13`). `VersionsTab.tsx` (its own header, `:8-24`) draws the version STORE as a graph via `buildVersionTree` (`@katib/core`): each save chains from its parent, a restore-then-save branches visibly (indented children), a named milestone ("Name this draft") shows a lock glyph and its name, a plain auto-save shows only its timestamp; no modals, no scores. Compared via `VersionComparisonLens.tsx` (a separate component, selection passed in as `comparisonSelection`/`onComparisonSelectionChange`/`onCompare` props on `VersionsTabProps`, `VersionsTab.tsx:27-35`). Restore is `onRestore(versionId)` → the provider's `restoreVersion` above; rename is `onRename` → `renameVersion` (`StudioProvider.tsx:5574-5580`, store-only, bumps `versionsRev` to re-render); the change note is `onDescribe` → `describeVersion` (`:5586-5592`, also store-only).

**Size.** `packages/core/src/version.ts:38` — `DocumentVersion.snapshot: StudioDocument`; `makeVersion()` (`:59`) builds it with `snapshot: structuredClone(doc)` — a full, deep clone of the **whole** `StudioDocument` (every field named in the grounding reference's §1A table: sections, materials, comments, takes-anchors, translations, everything), not a diff against the parent. So one version record is roughly the size of one whole document's JSON, and up to 50 of them accumulate per document with no delta storage — the single heaviest per-record store this codebase has (confirmed against the grounding reference, which found the same fact at the prior HEAD; the type and `structuredClone` call are unchanged).

## 4. The library and the project

**The `Project` type.** `packages/core/src/project.ts:19-38`: `{ id, title, createdAt, updatedAt, documentIds: string[], sharedMaterials: MaterialItem[], metadata? }`. Its own header (`:1-16`) states the shape directly: "A Project is a CONTAINER that orders + groups documents... the project only references them by id, in order... Documents stay the atom." A document itself carries the other half of the link, `StudioDocument.projectId` (optional; `projectIdOf(doc)`, `project.ts:147-150`, "the ONE place the migration rule lives" — a missing/blank `projectId` reads as the default project). So membership is stored **twice, redundantly**: the project's own `documentIds` order, and each document's own `projectId` field.

**How the library lists them.** `apps/studio/src/pages/library/LibraryPage.tsx` reads `documents` (`DocumentSummary[]`, library-wide summaries, not full bodies — confirmed against the grounding reference's §1A) and `projects` (`Project[]`) straight off the provider (`:97,102`). Project cards are built by `frontDoorProjects(projects, documents, …)` (`:179-182`); the import-destination picker by `offerableProjects(projects, documents)` (`:208-209`). The rendered surface is one `<section className="library__section">` headed "Projects" (`:461-465`, count badge `:465`) under a search-results section (`:447-449`) and above a Trash section (`:507`) — Katib's own Project-Manager-style launch surface (comment `:81`, DaVinci Resolve is the cited precedent), not a folder tree.

**Document opening reads project order via `documentsInProjectOrder`** (`StudioProvider.tsx:1447`), used by `openProject` (picks the project's first document) and by sibling-title checks on create/rename (`:2416,2491`).

**Could a project's documents change WHERE they are stored without changing ids?** Yes, as the types are shaped today. `Project.documentIds` is a plain `string[]` of ids, and `DocumentRepository.get(id)`/`.save(doc)` (`packages/core/src/persistence.ts`, unchanged shape confirmed in the grounding reference §3) is the only way any document body is ever read or written — nothing in `Project` or in the summaries (`DocumentSummary`, `persistence.ts:12`) encodes a storage location, adapter, or origin. A document moving from the writer's IndexedDB to a server-held store would not require changing its id or the project's `documentIds` list, only swapping which `DocumentRepository` implementation answers `get`/`save` for that id — exactly the seam `createBrowserStorage()`/`createMemoryStorage()` (`studioStorage.ts:317-400`, `:482-856`) already draws.

**Where a list of shared projects would sit in today's library.** There is no existing second list, tab, or section in `LibraryPage.tsx` beyond "Projects" (owned, `library__section` at `:461`) and "Search results"/Trash — no "Shared with me" equivalent exists today. The nearest structural precedent is the one section already there: a second `<section className="library__section">` with its own `library__section-label` (the same pattern used for "Projects", `:461-465`) is the form this codebase already repeats for a named, counted list of project cards; nothing here says where the owner would want it placed relative to "Projects," only that the existing markup gives a ready, precedented shape to reuse.

## 5. Opening a project through the door

T1-8 built **one door for the whole app**, constructed once, at boot, before any project is chosen. `apps/studio/src/main.tsx:59`: `const storage = createBrowserStorage()`, then threaded through three nested providers in one JSX tree — `StudioStorageContext.Provider value={storage}` (`:70`) → `PreferencesProvider storage={storage}` (`:73`) → `StudioProvider storage={storage}` (`:74`). Nothing downstream ever receives a second `StudioStorage` instance, and nothing re-creates or swaps the one that exists.

**Inside the provider**, `storage` is destructured once at the top of the component body into stable locals — `const repository = storage.documents`, `const projectsRepo = storage.projects`, and so on through every member (`StudioProvider.tsx:1317-1334`) — with the comment stating the assumption outright: "`storage` is stable for the app's whole lifetime (created once in `main.tsx`), so these locals are exactly as stable across renders as the old `repository` prop... were" (`:1314-1316`). `useStudioStorage()` (`studioStorage.ts:872-881`) likewise always resolves to the one `StudioStorageContext.Provider` value set in `main.tsx`; no component below it can be handed a different door depending on which project it is currently looking at.

**What would have to change for each project to have its own door**, stated as facts:
- **`main.tsx`'s single `createBrowserStorage()` call would need to become a per-project choice.** Today there is exactly one `StudioStorage`, used for every project the writer has. A writer's own project (browser) and a shared project (server) needing DIFFERENT doors means something above `StudioProvider` must decide, per project (or per document), which `StudioStorage` answers `documents`/`takes`/`cuts`/… for it — `createMemoryStorage()` already proves the interface can point at a wholly different backend (in-memory, not `localStorage`/`indexedDB`), but nothing today PICKS between two live `StudioStorage` instances at runtime; one is constructed, once, and handed down.
- **The Library's `documents`/`projects` lists are read from ONE storage at boot and after every mutation** (`refreshLibrary`/`refreshProjects`, per the grounding reference part 2 §2, unchanged at this HEAD) — `repository.list()`/`projectsRepo.list()` against the single `storage.documents`/`storage.projects`. A library that shows both the writer's own local projects AND shared ones sitting on the project server needs these two calls to become a MERGE across more than one source, not a single `.list()` — today's shape has no seam for "list from here, and also from there."
- **`openDocument`/`openProject` resolve every id through the SAME closed-over `repository`** (`StudioProvider.tsx`, `repository.get(id)` inside `openDocument`, `documentsInProjectOrder` inside `openProject` — see Q4). For a shared project's documents to come from a different `DocumentRepository` than a local project's, the provider would need to know, per document id or per project id, which `StudioStorage`'s `.documents` to call — today there is exactly one, fixed for the provider's whole mounted life.
- **`StudioProvider`'s `storage` prop itself is not designed to change while mounted.** It is a plain prop, read once per render but never expected to point at a NEW object mid-session (no effect keyed on `storage` re-initializes anything). Giving one project a browser door and another a server door within the same running tab — without a full app remount — means either `storage` becomes a value that can change under a stable provider (a live seam nothing here has yet), or the provider itself becomes something instantiated freshly per open project (which conflicts with the Library needing to enumerate ALL projects, local and shared, before any one is opened).
- **`createMemoryStorage()` (`studioStorage.ts:482-856`) is the nearest existing precedent for "a different door, same interface"** — built for T1-10's guest boot, not for a writer's own multi-project session, but it proves the `StudioStorage` interface itself does not assume `localStorage`/`indexedDB`; a server-backed `StudioStorage` implementing the same interface (network calls instead of `Map`s) is the same shape of work, and could reuse the memory door's own per-store method signatures as a template.

## 6. The chrome

**There is no separate "title bar" component.** `apps/studio/src/app/AppShell.tsx` renders exactly one top-chrome bar, conditionally: `MenuBar` (`apps/studio/src/pages/editor/MenuBar.tsx`) only `studio.view === 'editor'` (`AppShell.tsx:582-583`, ADR 0138) — the library screen gets no top bar at all. `MenuBar.tsx`'s own header states its own precedent in prose ("the standard, familiar menu every document editor has (modelled on Google Docs / Word): File · Edit · View · Tools," `:20-21`) but carries **no formal `Precedent:` comment line** — confirmed by grep, unlike every other surface checked below; `precedents.test.ts` (its own header, read in full) requires that tag on "a writer-facing surface file," so this is worth naming as a gap if a Share control or an account menu is added directly to this file.

**Where a Share button would sit — nearest existing precedent, not a design.** The one existing "start sharing" row is `file.writeTogether` in the command registry (`apps/studio/src/app/commands.ts:740-757`), and its own comment states the precedent and the placement reasoning directly: "Google Docs' own Share sits at the very top of its File menu, above New/Open/Rename... this row lands as near that position as the existing groups allow: its own group, right after Save" (`:742-748`). It opens `CoWritingWindow.tsx` (`apps/studio/src/pages/cowriting/CoWritingWindow.tsx`), whose own `Precedent:` line (`:14-18`) names "Frame.io's and Google Docs' own share dialog, reduced to what two links with no levels need" and cites `StudioWindow` (`shared/StudioWindow.tsx`) as "the nearest existing shell" — the same variant-window idiom Preferences/Help/About already use. A Share control for whole-project sharing has this as its one on-record precedent and shell to extend, not invent.

**Where "faces of the people here" would sit — what exists today is text, not faces.** `apps/studio/src/features/cowriting/react/CoWritingFooterSegment.tsx` (read in full) renders one line in the editor's status-bar footer: `count <= 1 ? 'Writing together · only you' : 'Writing together · N people'` (`:19-23`) — no avatars, no colour dots, plain text, with its own `Precedent:` line (`:9-10`): "Google Docs keeps who is in the document in view the whole time it is shared" (`research/several-people-on-one-piece-of-writing.md` §1). The people themselves (names, not faces) are drawn by `PeopleList.tsx` (`apps/studio/src/features/cowriting/react/PeopleList.tsx`), reused inside `CoWritingWindow` (`:26`) and by the guest's own `GuestPeopleStrip.tsx` per the grounding reference part 3 §1g. So today's studio has a precedent-cited PLACE for "who is here" (the status-bar footer, text-only) and a precedent-cited COMPONENT for listing people (`PeopleList`), but no avatar/face treatment anywhere in the codebase to extend — that would be new UI, not a reuse of an existing pattern.

**Where an account menu would sit — not found.** No persistent header row, corner icon, or menu exists anywhere in the studio for account identity, sign-in state, or a "who am I" control — grepped `MenuBar.tsx`, `AppShell.tsx`, `LibraryPage.tsx` for "account"/"sign in"/"profile" and found nothing. Preferences, Help and About are each opened as their own `StudioWindow` variant from File/Help menu rows (`AppShell.tsx:603-627`), never from a standing header icon. The nearest existing "corner controls" precedent for a persistent, always-visible cluster is the LIBRARY screen's own header, `library__controls` (`LibraryPage.tsx:361-…`), whose comment (`:352-360`) cites "Figma's 'New design file', Canva's 'Create a design', Notion's '+ New page'" as the precedent for a fixed corner control row — the nearest on-record shape for "a persistent control that isn't a menu row," though it is drawn today only on the library screen, not the editor's `MenuBar`.

## 7. Role limits

**`whyDisabled`.** `apps/studio/src/app/commands.ts`. `CommandAvailability` (`:282-289`) is a discriminated union — TypeScript rejects a command that declares `enabled` without `whyDisabled` or vice versa (comment `:264-279` calls this a deliberate fix for menu rows greyed with no stated reason). Shared preconditions are declared once and spread into rows: `NEEDS_PROJECT` (`:315-318`, "Open a project first."), `NEEDS_DOCUMENT` (`:320-323`, "Open a document first."), `NEEDS_EDITOR_VIEW` (`:325-327`, same message), `NEEDS_LIBRARY_VIEW` (`:355-357`, "Go back to the Library first."), plus narrower ones for a section cursor (`:362`) and a chosen material (`:367`). `whyDisabled` is rendered as `disabledReason` on the row and shown on hover via `<Tooltip>` (`apps/studio/src/pages/editor/MenuBar.tsx:609,664`, `Tooltip.tsx:159`) — this is the studio's existing, standing mechanism for "unavailable, with a reason," not something a guest/role gate would invent: a role limit ("a Commenter cannot edit the text") fits the exact same `enabled`/`whyDisabled` pair every other row already uses.

**Does the canvas have a read-only state today?** **No** — checked directly, not inferred. `new EditorView(mount, {...})` (`apps/studio/src/pages/editor/canvas/useProseCanvas.ts:684-…`) passes `state`, `attributes`, `handleDOMEvents`, `handlePaste`, `dispatchTransaction` — no `editable` option anywhere in the constructor call or its surrounding file (grepped for `editable:`/`readOnly`/`read-only` across `apps/studio/src/pages/editor/canvas/*.ts(x)`; the only hit is a comment, next paragraph). ProseMirror's own `editable` predicate, the standard way a view is made non-editable, is never used in this codebase.

- **A trashed document is never opened in the canvas at all.** `apps/studio/src/pages/library/TrashPage.tsx` has no import of `EditorPage`/the canvas and calls no `openDocument` — grepped and found nothing. Trash is list-only (restore/erase), so "read-only because trashed" does not exist as a state because a trashed document's text is simply never shown in an editing surface, full stop.
- **The version comparison ("a temporary read-only History comparison," `ProseCanvas.tsx:262`) is not a read-only EditorView either — it is a different component entirely.** `VersionComparisonLens.tsx` (read in full) renders plain `<pre>`/`<ins>`/`<del>` diff markup from `compareVersions()` (`@katib/core`) — no ProseMirror `EditorView`, no `ed-` canvas classes reused for editing. It is passed into `ProseCanvas` as the `comparisonLens` prop (`ProseCanvas.tsx:288,1105`) and rendered as a sibling node inside the canvas's own DOM tree; the real, editable `EditorView` for the open document stays mounted underneath, per the comment's own wording, "replaces, but never unmounts, the canvas" (`:262`) — visually covers, does not disable.
- **No other read-only trigger was found.** Grepped the whole `pages/editor` tree for `readOnly`/`read-only`/`editable:` outside the two comments already cited; nothing else surfaced.

**Can comments be added while the text is read-only?** **Not applicable today, because the precondition never occurs.** Since no code path ever sets the mounted `EditorView` non-editable (above), there is no existing scenario where a document is open in the canvas AND not editable — so the studio's comment-adding path (`addRangeComment`, `StudioProvider.tsx:4151`-ish per the grounding reference, unchanged funnel through `commitEdit`) has never had to answer this question one way or the other. A role limit that makes the canvas genuinely read-only (for a Commenter/Viewer role) would be the FIRST time this state exists in the codebase, with no existing precedent inside the studio itself for how commenting should behave against it.

## 8. The switch

**Yes — one exists today, `VITE_SMALL_SCREEN_GATE`.** `apps/studio/src/app/SmallScreenGate.tsx:63-68`: `export function SmallScreenGate({ children, enabled = import.meta.env.VITE_SMALL_SCREEN_GATE === '1' })` — a **build-time** Vite env var baked into the bundle at compile time, read once as a prop DEFAULT, not re-checked at runtime. Its own comment (`:24-27`) explains the choice directly: "deliberately NOT `import.meta.env.PROD`... a PROD-keyed gate would wall off the Pixel-7 project and the mobile build... Only a deployment build setting `VITE_SMALL_SCREEN_GATE=1` gates; the wall lifts by decision when the mobile bar is met, never by drift." Set by the BUILD COMMAND itself, not a config file or a runtime toggle — `wrangler.jsonc:5` carries the invocation as a comment: `VITE_SMALL_SCREEN_GATE=1 pnpm --filter @katib/studio build`. `main.tsx:76` confirms the default (unset) build leaves it off: "inert unless the build set `VITE_SMALL_SCREEN_GATE=1`, so dev/tests/e2e always render the app."

**How it is tested.** `SmallScreenGate.test.tsx` never sets the env var — it passes `enabled`/`enabled={false}` directly as a React prop (`:64,75,90,107,117,137,148`, e.g. `<SmallScreenGate enabled>`), bypassing `import.meta.env` entirely. This is the one on-record pattern in this codebase for a build-time flag with a runtime-overridable prop, and the one existing precedent to check against for however a role/plan/entitlement switch (e.g. "is co-writing available on this account") would be shaped and tested — a plain boolean prop with an env-var-read default, not a context, not a remote flag service.

## 9. What S-10 removes

A literal inventory of every file/style/Help entry/vocabulary row/public-site section under the four named categories, each with its path — **with one flag up front**: the grounding reference this brief points to (`co-writing-whole-project-grounding-2026-09-23.md` part 3 §1g, §6) already draws a line INSIDE `features/cowriting/` between the guest's own isolated-tree files (its own heading calls these "would be deleted per ADR 0235 T1-9") and the wire/engine files it names, in the same section, as "the parts to keep and extend." I report the full inventory below and mark that split, rather than silently treating the whole directory as one undifferentiated removal — the brief's own parenthetical names the directory as a whole, but the cited source material this pass was told to read says otherwise for part of it.

**`apps/studio/src/features/cowriting/`** (31 files total):
- Guest-tree-only, named for removal by the grounding reference (part 3 §1g): `react/GuestApp.tsx`, `react/GuestApp.test.tsx`, `react/GuestArrival.tsx`, `react/GuestEnded.tsx`, `react/GuestPage.tsx`, `react/GuestPeopleStrip.tsx`, `react/guestIsolation.test.tsx`.
- Engine/wire files the same reference names to keep and extend (not guest-tree-specific — carets, protocol, authority, session, transport and their own tests; the writer-side hook and context; the footer segment; the shared people list; the test-only harness): `authority.ts`, `authority.test.ts`, `carets.ts`, `carets.test.ts`, `cowriting.css`, `protocol.ts`, `protocol.test.ts`, `react/CoWritingFooterSegment.tsx`, `react/CoWritingHostContext.tsx`, `react/CoWritingHostContext.test.tsx`, `react/PeopleList.tsx`, `react/PeopleList.test.tsx`, `react/fakeCoWritingSession.ts`, `react/joinRefusal.test.tsx`, `react/useCoWritingHost.ts`, `react/useCoWritingHost.test.tsx`, `react/useCoWritingNotices.ts`, `react/useCoWritingNotices.test.tsx`, `session.ts`, `session.test.ts`, `testing/harness.ts`, `testing/inMemoryRelay.ts`, `testing/testSchema.ts`, `transport.ts`, `transport.test.ts`. (`cowriting.css`, 294 lines, is a mixed case — it styles both the writer's window and, per its own guest-tree duplication noted in the grounding reference §6.6, some of the isolated tree's look; not split further here, "not found" beyond that reference's own finding.)

**`apps/studio/src/pages/cowriting/`**: `CoWritingWindow.tsx`, `CoWritingWindow.test.tsx` — the writer's own Share-shaped window (Q6). Note: per Q6, this file is the nearest existing precedent for a Share control, so whether it is REMOVED or ADAPTED is exactly the kind of call the grounding reference and Q6 above already flag as a build decision, not a fact this pass can settle.

**`apps/studio/src/main.tsx`** — the `?together=` branch: the import `parseLiveLink` (`:7`), the read `const liveLink = parseLiveLink(window.location.href)` (`:31`), and the whole `if (liveLink) { ... }` block rendering `GuestApp` with no provider tree (`:33-50`).

**The relay's session object, `apps/share`**: `SessionRoomCore` (`apps/share/src/room.ts:99`, whole-file header `:1-25` states it is "One live co-writing session's whole logic (T1-1)"), plus its test `room.test.ts` and whatever in `index.ts` binds it to the Durable Object. **Flagged, not just listed:** the SAME grounding reference (part 3 §2, §6.4) concludes the opposite of "remove" for this file — "the relay itself needs nothing new... its limits are already project-scoped, not document-scoped" and "NONE" under one-document assumptions found in `room.ts`. The brief's parenthetical names it as belonging to "the old co-writing link"; the cited grounding says this specific file is reusable as-is for the whole-project shape. Both are reported here as facts: the file exists at this path and is what the current single-document link runs on, and the material this pass was pointed to says it needs no removal.

**The privacy page's "Writing together" section**: `apps/web/src/pages/en/privacy.astro:108-136` — one `<section class="stack-2">` headed `<h2>Writing together</h2>`, four paragraphs (what a session shares, how the relay carries it sealed, what the relay retains and for how long, who holds the data). Smaller, non-section mentions elsewhere on the public site, found by the same grep, worth naming since the brief asks for every public-site section/mention: `apps/web/src/pages/en/index.astro:52-57` (a comment recording that the hero's "Your work stays on your device" paragraph gained the clause "unless you choose to share it" the day co-writing was ordered built) and `apps/web/src/pages/en/help.astro:44-49` (the same fix, "unless you choose to share a project," on the "Where your work is stored" FAQ item). Structural note: only `apps/web/src/pages/en/` exists — no Arabic mirror directory was found under `apps/web/src/pages/`, so these are the only copies of each page.

**Help entry.** `apps/studio/src/pages/help/helpContent.ts:465-467` — the glossary/vocabulary-tab row `term: 'Write together (File > Write together…)'`, its note describing the invitation, the still-only-Save-saves contract, and "A guest's browser keeps nothing once it ends."

**Vocabulary row.** `apps/studio/src/app/vocabulary.test.ts:508-526` — the word `'invitation'`, banned pattern `/\binvitations?\b/i`, homed exclusively to `features/cowriting/`, `pages/cowriting/` and `helpContent.ts` (`:518-525`, comment: "The engine, the writer's own window, and the guest's arrival/page/end screens — the whole of Write together, nowhere else"). This is the one vocabulary-table entry scoped to the old link by name.

## 10. The service worker

**Config, read in full: `apps/studio/vite.config.ts:31-69`** (`VitePWA({...})`, `vite-plugin-pwa`'s `generateSW` strategy, `registerType: 'prompt'`). Two things determine what it caches:
- `globPatterns: ['**/*.{js,css,html,png,woff2}']` (`:43`) — precaches only the BUILD OUTPUT'S own files, by extension. This is Vite's own dist manifest at build time, not a live runtime rule; it cannot match an API response, a cookie, or a session token, because none of those are files in the build output.
- `runtimeCaching` (`:44-67`) — exactly two entries, both scoped to Google Fonts by `urlPattern` regex: `fonts.googleapis.com` (`StaleWhileRevalidate`, `:48-51`) and `fonts.gstatic.com` (`CacheFirst`, capped `maxEntries: 30`/one year, `:59-65`). **No other `urlPattern` exists.** Workbox's own behavior (not this codebase's, but load-bearing for the answer) is that a request matching neither a precached asset nor a `runtimeCaching` route is not intercepted at all — it passes straight to the network, uncached, every time.

**So: nothing today caches anything a signed-in session would need kept out.** There is no `runtimeCaching` rule for the studio's own origin (`app.katibstudio.com`), for a future auth subdomain, or for any API/Durable-Object endpoint — grepped the whole `workbox` object, confirmed above, nothing else is there. A session cookie, a Better Auth response, or a project-server WebSocket/API call would fall through this configuration untouched, neither cached nor served stale.

**What is worth flagging for the build, not a current fact:** `generateSW` is not told a `navigateFallbackDenylist` — by Workbox's own default, an unmatched navigation (any URL, including a future sign-in callback or an invite link) falls back to the cached app shell (`index.html`) when the network is unavailable. This is unchanged behavior from before any auth existed (the `?together=` link already relies on this same shell-fallback to boot `main.tsx` and read the query string client-side), so it is not a new leak — but the moment a real sign-in redirect or an email-magic-link callback carries its own server-verified state in the URL, an offline-cached shell answering for it instead of hitting network is a fact worth the build knowing, not one this pass can call a problem or not.

**No sign-out-time cache-clearing exists.** `apps/studio/src/shared/pwa/registerStudioSw.ts` (read in full) only bridges `registerSW()`'s `onNeedRefresh`/`onRegisterError` callbacks to the studio's own update notice — there is no call to `caches.delete(...)` or `navigator.serviceWorker.getRegistrations()` anywhere in this file or elsewhere in `apps/studio/src` (grepped, no hits beyond the Workbox-generated code itself, which this codebase's own source never calls directly, confirmed by the grounding reference §5.3). Not found, because there is nothing today that would need it — no account exists to sign out of yet.

## What the build must meet

- **Save stays explicit, but "unsaved" already means several different, separately-wired things** (Q1): the `dirty` flag, the status-bar readout, the crash-recovery banner, and the native `beforeunload` prompt are four different mechanisms, not one gate; a shared-project build has to decide what each one means when a second person is also in the document, not just whether Save still requires a click.
- **The studio-level undo ledger (`undoRef`) stores full document snapshots and replaces the WHOLE document on undo, with no author or currency check** (Q2) — `stepTo` (`StudioProvider.tsx:5241-5275`) will silently discard any edit made after a ledger entry, including one that arrived through `prosemirror-collab` from a co-writing peer (which lands in `activeDocument` the same way local typing does, per `ProseCanvas.tsx:401-422`'s `record: false` path). This is a real hazard the build must address before a second writer's edits can safely coexist with the first writer's ⌘Z.
- **A version is a full, undiffed clone of the whole document, capped at 50 per document, made at four separate call sites** (Q3) — the heaviest existing per-record store, and the one most likely to force a "don't send every version" decision for a guest arriving with the whole project (consistent with the grounding reference's own §4/§6.5 finding).
- **`Project.documentIds` and `StudioDocument.projectId` never encode WHERE a document is stored** (Q4) — only which `DocumentRepository` answers for an id does. This is good news: a document can move from browser storage to a server-backed store without changing its id or the project's order, because nothing in the `Project`/`DocumentSummary` shape says where the bytes live.
- **The whole app is wired to exactly ONE `StudioStorage` instance, constructed once at boot** (Q5) — `main.tsx`'s single `createBrowserStorage()` call, and `StudioProvider`'s own comment that `storage` "is stable for the app's whole lifetime," are both facts a per-project (local vs. server) storage split has to change, not work around; today's Library also reads `documents`/`projects` from that one source in one `.list()` call each, so a merged local+shared list needs a new shape too.
- **A Share control, a presence readout, and a people list already have precedent and a shell to extend** (Q6): `CoWritingWindow.tsx` cites Frame.io/Google Docs and reuses `StudioWindow`; `CoWritingFooterSegment.tsx` cites Google Docs for "who is here, always in view," as plain text, not faces; `PeopleList.tsx` is the one reusable people component. An account menu and a literal title bar do not exist anywhere in the chrome today — there is no precedent surface to extend for either, and `MenuBar.tsx` itself carries no formal `Precedent:` tag despite `precedents.test.ts`'s own rule.
- **The canvas has never had a read-only state, by any mechanism** (Q7) — no ProseMirror `editable` option, no trashed-document viewer, and the one thing that LOOKS read-only (History comparison) is a completely separate, non-editing component laid over the still-editable canvas. A role limit that makes the canvas genuinely non-editable, and an answer for whether comments can still be added against it, would both be new to this codebase, not an extension of something that exists.
- **One build-time, env-var-driven switch already exists and is tested by passing its resulting prop directly, bypassing the env read** (Q8, `VITE_SMALL_SCREEN_GATE`) — the nearest on-record shape for any future entitlement/plan switch and its test strategy.
- **The old co-writing link's guest-only files and the reusable co-writing engine files sit in the SAME directory, and the grounding reference already tells them apart** (Q9) — a removal pass that deletes `features/cowriting/` wholesale would also delete the protocol/authority/session/transport engine the reference names to keep and extend. The vocabulary row (`invitation`) and the Help entry are both scoped narrowly enough (to `features/cowriting/`, `pages/cowriting/`, and `helpContent.ts`) that they can be corrected in the same pass without ambiguity. The relay's `SessionRoomCore` is named by the brief as part of "the old link" but assessed by the cited grounding as needing no change at all.
- **The service worker precaches only the app's own build output and Google Fonts, and would not cache a signed-in session's data under its current configuration** (Q10) — but it also has no `navigateFallbackDenylist`, so an offline browser answers ANY unmatched navigation with the cached shell; whether that matters for a sign-in or invite-link URL is a fact for the build to weigh, not one this pass found already decided.


---

## Appendix — the offline test script (part C §2)

Run from the repository root: `NODE_PATH="apps/studio/node_modules:node_modules" node offline-reconnect-test.cjs`.

```js
// S-1 Part C, Q2 — does prosemirror-collab merge long-offline, structurally divergent
// work safely? A schema modelled on the studio's own (apps/studio/src/shared/canvas/schema.ts:
// doc -> title, section+; section -> heading, paragraph+, attrs id/role, isolating: true).
// Run: NODE_PATH="<repo>/apps/studio/node_modules:<repo>/node_modules" node offline-reconnect-test.cjs
// Uses prosemirror-model, prosemirror-state, prosemirror-transform, prosemirror-collab from the
// repository's own node_modules (pnpm store), nothing installed for this script.

const { Schema } = require('prosemirror-model')
const { EditorState } = require('prosemirror-state')
const { collab, sendableSteps, receiveTransaction, getVersion } = require('prosemirror-collab')

// --- schema, modelled on apps/studio/src/shared/canvas/schema.ts ---
const schema = new Schema({
  nodes: {
    doc: { content: 'title section+' },
    title: { content: 'text*' },
    section: {
      content: 'heading paragraph+',
      attrs: { id: { default: '' }, role: { default: '' } },
      isolating: true, // exactly as the real schema: stage 1 is text edits only
    },
    heading: { content: 'text*', attrs: { marker: { default: '' } } },
    paragraph: { content: 'text*', attrs: { sep: { default: '\n\n' }, dir: { default: '' } } },
    text: { group: 'inline' },
  },
})

function section(id, role, marker, paraTexts) {
  return schema.nodes.section.create(
    { id, role },
    [
      schema.nodes.heading.create({ marker }, marker ? schema.text(marker) : undefined),
      ...paraTexts.map((t) => schema.nodes.paragraph.create({}, schema.text(t))),
    ],
  )
}

function buildInitialDoc() {
  return schema.nodes.doc.create({}, [
    schema.nodes.title.create({}, schema.text('Offline reconnect test')),
    section('sec-a', 'hook', 'HOOK', ['Alpha one.', 'Alpha two.']),
    section('sec-b', 'body', 'BODY', ['Bravo one.', 'Bravo two.']),
    section('sec-c', 'end', 'END', ['Charlie one.', 'Charlie two.']),
  ])
}

// --- a minimal central authority, modelled on the ProseMirror website's own
//     src/collab/server/instance.js: version + steps[] + doc, `addEvents`-style apply ---
function makeAuthority(doc) {
  return { doc, version: 0, steps: [] } // steps: {step, clientID}[]
}

function authorityApply(authority, steps, clientID) {
  let doc = authority.doc
  for (const step of steps) {
    const result = step.apply(doc)
    if (result.failed) throw new Error('authority: step failed to apply — ' + result.failed)
    doc = result.doc
  }
  authority.doc = doc
  authority.steps.push(...steps.map((step) => ({ step, clientID })))
  authority.version += steps.length
}

function pull(state, authority) {
  const version = getVersion(state)
  if (version >= authority.version) return state
  const entries = authority.steps.slice(version)
  const tr = receiveTransaction(state, entries.map((e) => e.step), entries.map((e) => e.clientID))
  return state.apply(tr)
}

function submit(state, authority) {
  const sendable = sendableSteps(state)
  if (!sendable) return state
  if (sendable.version !== authority.version) throw new Error('submit: stale version, must pull first')
  authorityApply(authority, sendable.steps, sendable.clientID)
  const tr = receiveTransaction(state, sendable.steps, sendable.steps.map(() => sendable.clientID))
  return state.apply(tr)
}

function apply(state, trFn) {
  const tr = trFn(state.tr)
  return state.apply(tr)
}

// Find a position range: returns {from, to} of the Nth text-bearing descendant matching a predicate.
function findNode(doc, predicate) {
  let found = null
  doc.descendants((node, pos) => {
    if (found) return false
    if (predicate(node)) {
      found = { node, pos }
      return false
    }
    return true
  })
  return found
}

function endOfTextNode(doc, matchAttrs) {
  const hit = findNode(doc, (n) => n.type.name === 'paragraph' && (!matchAttrs || matchAttrs(n)))
  if (!hit) throw new Error('paragraph not found')
  return hit.pos + hit.node.nodeSize - 1 // just before the closing tag, i.e. end of its text
}

function sectionRange(doc, id) {
  const hit = findNode(doc, (n) => n.type.name === 'section' && n.attrs.id === id)
  if (!hit) throw new Error('section not found: ' + id)
  return { from: hit.pos, to: hit.pos + hit.node.nodeSize, node: hit.node }
}

// --- build the two starting states ---
const initialDoc = buildInitialDoc()
let A = EditorState.create({ doc: initialDoc, plugins: [collab({ version: 0, clientID: 'A' })] })
let B = EditorState.create({ doc: initialDoc, plugins: [collab({ version: 0, clientID: 'B' })] })
const authority = makeAuthority(initialDoc)

const report = []
function log(line) {
  report.push(line)
}

// ============ CLIENT A, fully offline: 23 separate transactions ============
// A1..A20: twenty separate "keystroke" transactions, each appending one character
// to the end of sec-a's FIRST paragraph.
for (let i = 0; i < 20; i++) {
  const ch = 'ABCDEFGHIJKLMNOPQRST'[i]
  const hit = findNode(A.doc, (n) => n.type.name === 'section' && n.attrs.id === 'sec-a')
  const para = hit.node.child(1) // heading is child(0), first paragraph is child(1)
  const paraPos = hit.pos + 1 + hit.node.child(0).nodeSize // + 1 to enter section, past heading
  const insertAt = paraPos + para.nodeSize - 1
  A = apply(A, (tr) => tr.insertText(ch, insertAt))
}
log('A1-A20: typed "' + 'ABCDEFGHIJKLMNOPQRST' + '" onto the end of sec-a paragraph 1, 20 separate transactions.')

// A21: delete the ENTIRE sec-b section node.
{
  const { from, to } = sectionRange(A.doc, 'sec-b')
  A = apply(A, (tr) => tr.delete(from, to))
}
log('A21: deleted the whole sec-b section, one transaction.')

// A22: move sec-c to the front — delete it from its current spot, reinsert its node
// content immediately after the title (before sec-a). One transaction, delete then insert,
// exactly the shape apps/studio/.../canvas/patch.ts's own "move" op takes (confirmed in
// reference/co-writing-spike-yjs-2026-09-17.md's Q4 extension: "delete the section node,
// reinsert it elsewhere, as one transaction").
{
  const { from, to, node } = sectionRange(A.doc, 'sec-c')
  A = apply(A, (tr) => {
    tr.delete(from, to)
    const titleEnd = tr.doc.child(0).nodeSize // position right after the title node = insertion point for "first section"
    tr.insert(titleEnd, node)
    return tr
  })
}
log('A22: moved sec-c to the front (before sec-a), one transaction, delete+insert.')

// A23: insert a brand-new section sec-d at the very end.
{
  A = apply(A, (tr) => {
    const end = tr.doc.content.size
    tr.insert(end, section('sec-d', 'new', 'NEW', ['Delta one.']))
    return tr
  })
}
log('A23: inserted a brand-new section sec-d at the end.')

// ============ CLIENT B, offline from the SAME starting doc: 18 transactions ============
// B1..B15: fifteen "keystroke" transactions appending to sec-b's SECOND paragraph —
// typing into the exact section A independently deletes.
for (let i = 0; i < 15; i++) {
  const ch = 'abcdefghijklmno'[i]
  const hit = findNode(B.doc, (n) => n.type.name === 'section' && n.attrs.id === 'sec-b')
  const heading = hit.node.child(0)
  const para1 = hit.node.child(1)
  const para2 = hit.node.child(2)
  const para2Pos = hit.pos + 1 + heading.nodeSize + para1.nodeSize
  const insertAt = para2Pos + para2.nodeSize - 1
  B = apply(B, (tr) => tr.insertText(ch, insertAt))
}
log('B1-B15: typed "' + 'abcdefghijklmno' + '" onto the end of sec-b paragraph 2, 15 separate transactions.')

// B16-B20: five transactions appending to sec-a's HEADING text (a different node than
// the paragraph A is typing into, but the same section).
for (let i = 0; i < 5; i++) {
  const ch = 'UVWXY'[i]
  const hit = findNode(B.doc, (n) => n.type.name === 'section' && n.attrs.id === 'sec-a')
  const heading = hit.node.child(0)
  const headingPos = hit.pos + 1
  const insertAt = headingPos + heading.nodeSize - 1
  B = apply(B, (tr) => tr.insertText(ch, insertAt))
}
log('B16-B20: typed "UVWXY" onto the end of sec-a\'s heading text, 5 separate transactions.')

// B21: move sec-a to just after sec-c — the OPPOSITE reordering intention to A's own
// move (A moved sec-c to the front; B, unaware, moves sec-a to the back).
{
  const { from, to, node } = sectionRange(B.doc, 'sec-a')
  B = apply(B, (tr) => {
    tr.delete(from, to)
    // tr.doc already reflects the delete, so sectionRange against it gives positions
    // already in the post-delete document — no further offset needed.
    const cAfterDelete = sectionRange(tr.doc, 'sec-c')
    tr.insert(cAfterDelete.to, node)
    return tr
  })
}
log('B21: moved sec-a to just after sec-c (the opposite reorder intention to A\'s own move).')

// B22: delete sec-c's SECOND paragraph (schema-valid alone: section keeps paragraph+).
{
  const hit = findNode(B.doc, (n) => n.type.name === 'section' && n.attrs.id === 'sec-c')
  const heading = hit.node.child(0)
  const para1 = hit.node.child(1)
  const para2 = hit.node.child(2)
  const para2Pos = hit.pos + 1 + heading.nodeSize + para1.nodeSize
  B = apply(B, (tr) => tr.delete(para2Pos, para2Pos + para2.nodeSize))
}
log('B22: deleted sec-c\'s second paragraph (leaves one, schema-valid alone).')

// ============ RECONNECT: A comes back online first, then B, then A pulls B's work ============
let errors = []

log('')
log('--- reconnecting ---')
try {
  A = submit(A, authority)
  log('A submitted its 23 steps to the authority (version 0 -> ' + authority.version + ').')
} catch (e) {
  errors.push('A submit failed: ' + e.message)
}

try {
  B = pull(B, authority) // rebases B's 22 unconfirmed steps over A's 23
  log('B pulled A\'s steps and rebased its own 22 unconfirmed steps over them.')
} catch (e) {
  errors.push('B pull/rebase failed: ' + e.message)
}

try {
  B = submit(B, authority)
  log('B submitted its rebased steps to the authority (version -> ' + authority.version + ').')
} catch (e) {
  errors.push('B submit failed: ' + e.message)
}

try {
  A = pull(A, authority)
  log('A pulled B\'s (rebased) steps.')
} catch (e) {
  errors.push('A final pull failed: ' + e.message)
}

log('')
log('--- results ---')

// Schema validity
let aValid = true, bValid = true, validityError = ''
try { A.doc.check() } catch (e) { aValid = false; validityError += 'A: ' + e.message + ' ' }
try { B.doc.check() } catch (e) { bValid = false; validityError += 'B: ' + e.message + ' ' }
log('A.doc.check() ' + (aValid ? 'PASSED' : 'FAILED: ' + validityError))
log('B.doc.check() ' + (bValid ? 'PASSED' : 'FAILED: ' + validityError))

// Convergence
const aJSON = JSON.stringify(A.doc.toJSON())
const bJSON = JSON.stringify(B.doc.toJSON())
const authorityJSON = JSON.stringify(authority.doc.toJSON())
log('A.doc === B.doc (deep JSON equal)? ' + (aJSON === bJSON))
log('A.doc === authority.doc (deep JSON equal)? ' + (aJSON === authorityJSON))
log('B.doc === authority.doc (deep JSON equal)? ' + (bJSON === authorityJSON))

// Content survival checks, read from the AUTHORITY's final doc (the shared truth)
function sectionText(doc, id) {
  try {
    const { node } = sectionRange(doc, id)
    const heading = node.child(0).textContent
    const paras = []
    for (let i = 1; i < node.childCount; i++) paras.push(node.child(i).textContent)
    return { heading, paras }
  } catch (e) {
    return null
  }
}

function sectionOrder(doc) {
  const ids = []
  doc.forEach((n) => { if (n.type.name === 'section') ids.push(n.attrs.id) })
  return ids
}

const finalSecA = sectionText(authority.doc, 'sec-a')
const finalSecB = sectionText(authority.doc, 'sec-b')
const finalSecC = sectionText(authority.doc, 'sec-c')
const finalSecD = sectionText(authority.doc, 'sec-d')
const finalOrder = sectionOrder(authority.doc)

log('')
log('Final section order: ' + JSON.stringify(finalOrder))
log('sec-a present? ' + (finalSecA !== null) + (finalSecA ? '  heading="' + finalSecA.heading + '" para1="' + finalSecA.paras[0] + '"' : ''))
log('sec-b present? ' + (finalSecB !== null) + (finalSecB ? '  ' + JSON.stringify(finalSecB) : '  (A deleted it — expected gone)'))
log('sec-c present? ' + (finalSecC !== null) + (finalSecC ? '  paragraphs: ' + finalSecC.paras.length + ' — ' + JSON.stringify(finalSecC.paras) : ''))
log('sec-d present? ' + (finalSecD !== null) + (finalSecD ? '  ' + JSON.stringify(finalSecD) : ''))

log('')
log('A\'s 20 keystrokes onto sec-a paragraph 1 survived? ' + (finalSecA && finalSecA.paras[0].includes('ABCDEFGHIJKLMNOPQRST')))
log('B\'s 5 keystrokes onto sec-a heading survived? ' + (finalSecA && finalSecA.heading.includes('UVWXY')))
log('B\'s 15 keystrokes onto sec-b paragraph 2 survived anywhere? ' +
  (JSON.stringify(authority.doc.toJSON()).includes('abcdefghijklmno')))
log('B\'s deletion of sec-c paragraph 2 took effect? ' + (finalSecC && finalSecC.paras.length === 1))
log('sec-c\'s original paragraph text (Charlie one./two.) still present, and how many copies? ' +
  ((JSON.stringify(authority.doc.toJSON()).match(/Charlie one\./g) || []).length) + ' x "Charlie one.", ' +
  ((JSON.stringify(authority.doc.toJSON()).match(/Charlie two\./g) || []).length) + ' x "Charlie two."')

if (errors.length) {
  log('')
  log('ERRORS DURING RECONNECT:')
  errors.forEach((e) => log('  - ' + e))
}

console.log(report.join('\n'))

```
