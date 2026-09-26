# A writer's projects kept on their account: the grounding (ADR 0248, roadmap row 45)

**Provenance:** Opus 5.5 · subagent · 2026-09-26. Written for the main session, which edits and owns ADR 0248. Read at HEAD `f483a8af`. No app code changed; nothing committed.

**The ruling.** The owner, 2026-09-26: "the projects should stay on the account yes, this will remove the headache of back and restore warnings and the other nonsense". Read by intent (principle 16): a signed-in writer's work lives on their account, as a Google Doc lives in Drive or a note in iCloud. It opens on every device they sign in on, saves as it changes, and the studio stops making the writer think about backups, restore strips and "your browser may clear this".

**How this file was made.** The code and the records were read first-hand by this session. The precedents come from three read-only research agents (Opus 5.5), each told to fetch the product's own pages and source, and from this session's own fetches (Word's AutoSave, Pages' saving). Their full notes are in `research-A-apple-ulysses-scrivener.md`, `research-B-docs-notion-figma.md` and `research-C-obsidian-excalidraw-tldraw.md` beside this file; the corpus entry built from them is `docs/studio/research/projects-kept-on-the-account.md`.

Sections: 1 what exists · 2 the precedents · 3 the journeys · 4 every surface, stays or goes · 5 the units · 6 the proposed Decision · 7 what the ruling makes untrue · 8 the owner's open points · 9 noticed along the way.

---

## 1. What exists today (read in the code, 2026-09-26)

### 1.1 Two kinds of project

| | A writer's own project | A shared project (ADR 0236) |
|---|---|---|
| Where it lives | This browser only. Documents and the project list in IndexedDB (`apps/studio/src/shared/persistence/db.ts`, `indexeddbRepo.ts`, `projectsStore.ts`); versions (50 a document), takes, cuts, saved lines, the Trash, the project Trash and the crash backup in localStorage with a read-back check (`versionsStore.ts`, `takesStore.ts`, `cutsStore.ts`, `savedLinesStore.ts`, `trashStore.ts`, `projectTrashStore.ts`, `crashBackup.ts`, `verifiedLocalStore.ts`); a material's file bytes in IndexedDB (`materialFilesStore.ts`). All behind one door, `studioStorage.ts` | The studio's server, `apps/share`: a row in D1's `shared_project` with the owner's row in `project_member` (`migrations/0003_shared_projects.sql`); the writing and every record in one Durable Object per project (`src/projectRoom.ts`, `projectRoomStore.ts`); history snapshots in R2. Each device keeps a copy per person and project in its own IndexedDB database, `katib-shared-copies` (`sharedCopiesStore.ts`: the listing, the client snapshot, unsent changes) |
| Who can open it | Anyone using this browser profile, signed in or not | Its members, on any device where they sign in (`GET /api/projects`, `src/sharingRoutes.ts`) |
| Saving on the desk | Explicit Save, ⌘S or File ▸ Save, a version at each Save, and a crash backup half a second after typing stops (ADR 0011) | Saves as it changes. Save stays in File, greyed: "This project saves as it changes." (`app/commands.ts` `file.save`) |
| Saving on a phone (under 600px) | Saves as it changes, 2 s after a pause, on leaving and when the page hides; a version at most once in ten minutes (ADR 0247 point 7, `features/session/phoneSaving.tsx`) | The same as the desk |
| The footer | "Saving…", "Unsaved changes" or "Saved [time]" (`pages/editor/EditorPage.tsx`) | "Saved" (opening "All changes saved"), "Syncing" and a count, "Offline", "Saved to this device" (`pages/editor/SaveStatus.tsx`) |
| Offline | Always; it never leaves the browser | Opens and edits from the device's copy; work made offline that does not merge is kept as the version "Offline changes, [time]" and a notice offers Review (`features/sharing/sharedProjectsEngine.ts`, `offlineNotice.ts`) |
| Version history | The saved versions, kept in this browser (`versionsStore.ts`, 50 a document) | On the server (S-7), every version 30 days, then merged to 100 older ones, named ones kept (ADR 0240 point 4, G-2 planned) |
| Deleting | To the local Trash; "Nothing in Trash expires" (Help) | The owner's Move to trash on the server; deleted forever after 30 days (`purgeTrashedProjects`) or by Delete forever; a document deleted inside it stays on the server (File ▸ Show deleted documents) |
| Signing out | Untouched: still in the library for whoever uses the browser next | Asks first only if this device holds unsent work: "Sync your offline changes" / "Signing out will discard your offline changes. Select “Show changes” to sync them before you sign out." / "Discard & Sign out" · "Cancel" · "Show changes" (`pages/share/OfflineChangesWindow.tsx`). Otherwise signs out at once. The device's copies stay in `katib-shared-copies`, keyed by the person's id, hidden from the library while signed out; only the "last person" record is forgotten (`useAccountState.ts` `signOut`, `sharedCopiesStore.ts` `forgetPerson`) |
| Deleting the account | Untouched | Every project the person owns is deleted for everyone, after the confirmation names the ones others are in (`releaseProjectsBeforeAccountDeletion`, `apps/share/src/projectsStore.ts`) |

### 1.2 "Share it with no one": how far it already works

It works, by a side door. In the Share window, the first act that needs the server (Send, a change to General access, or **Copy link** with General access left at Restricted) runs `ensureShared` (`pages/share/ShareWindow.tsx`): it saves the open document if it has unsaved changes, builds the whole project (`pages/share/moveProjectToServer.ts`, `@katib/core/sharedProject`'s `buildProjectSeed`), sends it to `POST /api/projects` (`apps/share/src/projectRoutes.ts`), keeps the server's id on the project (`linkProjectToServer`), then `live.adopt` turns the writer's own project into this device's copy of the shared one and deletes the local documents once the server has them (`sharedProjectsEngine.ts` `adoptOpen`). Nothing is said: "the project simply becomes shared, as a Google Doc does" (the file's own comment). From then on the project has only its owner in it, its card is in the library on every device the writer signs in on, it saves as it changes, it has server history, and it works offline on each device where it has been opened.

What does not come along, or does not work that way:

1. **A material's file stays on the first device.** The door keeps `materialFiles: own.materialFiles` for a shared project: "the server keeps none yet (ADR 0244, MB-3)" (`features/sharing/sharedProjectsDoor.ts`). ADR 0244 greys attaching a file in a shared project until MB-3 lands. On a second device, a PDF or image material has no bytes.
2. **The project's saved versions stay on the first device.** The seed carries the documents and the records (project, documents, sections, comments and other arrays, takes, cuts, saved lines) but not versions (`packages/core/src/sharedProject/seed.ts`). Where the local writing differs from the server's at adoption, it is kept as a local version on this device only. The server's history starts at the move.
3. **Documents already in the local Trash stay in the local Trash**, and a project in the local project Trash cannot be shared at all.
4. **It is one project at a time, by hand, through a window about other people.** New projects, imports (.ktb, Word, older writing), Duplicate (even of a shared project: "a copy of the project as the person's own", `pages/share/useSharedProjectActions.ts`) and the tutorial all land in the browser, signed in or not.
5. **The limit ADR 0240 plans would stop it.** G-2 (planned) allows "20 projects in an hour" to be shared; ten local projects moved at sign-in, plus a few new ones, would reach it.
6. **Help and every public page say the opposite** (section 7).

### 1.3 The desk's local-safety machinery, every surface and its words

| # | Surface | Where | Words |
|---|---|---|---|
| L1 | The backup-copy banner, shown after a Save in a browser without File System Access (Safari, Firefox) when no copy is on record or the last is stale (`isBackupReminderDue`), once a session | `features/session/StudioProvider.tsx` `runBackupAfterSave`, banner key `backup-copy` | "This browser can’t keep an automatic backup folder. Use File > "Download a copy (.ktb)…" now and then to keep a safety copy outside the browser." · action "Download a copy" |
| L2 | The paused-folder banner | `StudioProvider.tsx`, key `backup-folder` | "Backups are paused until you reconnect “[folder]”." · action "Reconnect backup folder" |
| L3 | The crash-recovery strip in the editor | `pages/editor/EditorPage.tsx` (`crashBanner`), fed by `crashRestore` in `StudioProvider.tsx` and `shared/persistence/crashBackup.ts` | "Unsaved changes from a previous session were found (backed up [time])." · "Restore" · "Dismiss" |
| L4 | The crash page | `app/StudioErrorBoundary.tsx` | "Something went wrong" (or "Part of the studio could not load" / "The studio may have been updated since this page opened.") · "Your last save is safe on this device. Reload the page — if you had typed anything since, the studio will offer to bring it back." · "Reload" |
| L5 | The full-storage message on a failed save | `StudioProvider.tsx` `QUOTA_EXCEEDED_MESSAGE` | "Sorry, this browser's storage for Katib Studio is full, so this change did not save. Your work is still here. Use File > "Download a copy (.ktb)…" to protect it, then free up space or try a different browser." |
| L6 | The refusal when the crash copy cannot be written | `StudioProvider.tsx` (key `protect`) | "Could not [action] because your visible changes could not be protected. Your work is still here." · "The new name is still on screen, but it could not be protected yet." |
| L7 | Asking the browser to keep the storage: one `persist()` tied to the first Save, and a silent check at start | `StudioProvider.tsx` (`requestPersistOnce`, `checkPersisted`), `shared/persistence/storagePersistence.ts` | no words at the moment; the result is read in L9 |
| L8 | The automatic backup folder (Chrome and Edge): a `.ktb` written after every Save, five kept | `shared/persistence/backupFolderStore.ts`, `StudioProvider.tsx` | chooser and folder name only |
| L9 | Preferences ▸ Backups, headed "Saving and backups" | `pages/preferences/PreferencesWindow.tsx` | "The studio saves only when you save." · "You save" / "⌘S, or File ▸ Save. Every save also records a version you can go back to in Properties ▸ History." · "The studio backs up in between" / "While a document has unsaved changes, a copy is written about a half-second after you stop typing. It goes in this browser’s own local storage, on this computer, and is cleared once you save." · "If the studio closes unexpectedly" / "Reopening the document offers that copy back, naming when it was taken. You choose whether to take it." · "What is not here" / "No autosave. ⌘S, or File ▸ Save, is still the only way this studio saves. The automatic backup folder below writes a safety copy beside your saves, not in place of them." · "This browser’s storage" / one of "Your work is protected from being cleared automatically to free up space in this browser." · "Your browser has not protected this yet, so it may clear it to free up space. Browsers decide this themselves, and installing this as an app is one of the things they count. Help has the rest." · "This browser does not report whether your storage is protected." · "Storage used" / "[n] MB used, of about [n] GB available." · "Automatic backups" / "None yet — choose a backup folder above to turn this on." (and the paused, failed, last-backup and unsupported sentences in `describeAutomaticBackup`) · buttons "Choose a backup folder…", "Change…", "Reconnect…", "Stop backing up" |
| L10 | File ▸ Back up now | `app/commands.ts` `file.backupNow`; on a phone in the document's More (`app/phoneMenus.ts`) | "Back up now" |
| L11 | File ▸ Download a copy (.ktb)… and File ▸ Add a Project Copy (.ktb)…; the library row's and the phone row's "Download a copy (.ktb)…" | `app/commands.ts`, `pages/library/ProjectRow.tsx`, `PhoneProjectRow.tsx` | as named |
| L12 | Help ▸ "Saving, history and backups" | `pages/help/helpContent.ts` `SAVING` | its summary "You save; the studio keeps a net under you in between.", "There is no autosave, and that is a decision rather than a gap…", the facts "The recovery banner", "A copy of the whole project", "An automatic backup folder", and three paragraphs on browser storage, `persist()` and Safari's seven days |
| L13 | Help ▸ Getting started | `helpContent.ts` `GETTING_STARTED` | "Everything you write stays on this computer unless you share a project." · "You save; the studio does not" / "⌘S, or File > Save. There is no autosave…" · "Signing in" / "You need an account only to share a project or open one shared with you. Your own projects need no account." |
| L14 | The desk footer's own-project save state | `EditorPage.tsx` | "Saving…", "Unsaved changes", "Saved [time]" |
| L15 | The phone spec's Part 9 decisions for these, not yet built (P1F) | `docs/studio/reference/phone-design-2026-09-26/phone-design.md` Part 9 | the banner gone on a phone, `persist()` silent at each start, the strip replaced by taking the backup in, the save-failure alert "This change did not save" / "This browser's storage for Katib Studio is full. Your work is still on screen." · "Download a copy" · "Try again" |

The shared project's own surfaces (S-12, S-12b), which the ruling brings to every signed-in project: the footer of `SaveStatus.tsx`; the library's banner "Changes you made to [names] while offline haven't synced yet." with "Open to sync", "Tap to review" and "Later" (`pages/library/OfflineChangesBanner.tsx`); the window "Sync your offline changes" / "There are unsynced changes from when you were offline. Open these projects to sync these changes." · "Open to sync" · "Later"; the sign-out question above; the browser's own warning before a tab with unsent work closes (`beforeunload` in `StudioProvider.tsx`).

### 1.4 What the server has and lacks for this

Has: accounts (Better Auth on D1, a code by email or Google), a project per Durable Object with `prosemirror-collab` and records by id, `POST /api/projects` taking a whole project, the person's list, the owner's Trash with 30 days, deleted documents, version history in R2, the protocol version (G-1), account export and deletion. Lacks, for this ruling: storing a material's file (MB-3, planned), a storage count per owner and its limit (G-2, planned, 15 GB), any notion of a project "kept for one person" apart from a shared one with one member (none is needed, section 5), a way to create a new project on the server from nothing without a seed from a local one (the seed route serves this: the studio builds the first seed), and a way to carry a local project's versions into the server's history.

---

## 2. The precedents

Each row: the product, what it does, its words, the address, and one provenance line. All read 2026-09-26. "Agent A/B/C" names which research file holds the full notes and every other quote (Opus 5.5 subagents, first-hand pages or source unless marked). Short quotes only; the files hold the rest.

### 2.1 Where the work lives, and saving

| Product | What it does | Words, address |
|---|---|---|
| **Word (Microsoft 365)** | A file on the computer is saved by hand; a file on the account saves itself. The same app, two rules, by where the file lives | "AutoSave is enabled by default in Microsoft 365 when a file is stored on OneDrive, OneDrive for Business, or SharePoint Online." / for a local path "AutoSave is disabled" / "Save As isn't on the File menu when you open a document from OneDrive … the **Save a Copy** command appears on the File menu instead." (support.microsoft.com/en-us/office/what-is-autosave-6d6bd723-ebfd-4e40-b5f6-ae6e8088f7a5). Provenance: this session, fetched. |
| **Word, after a crash** | For a file saved by hand, a recovery pane opens by itself after a crash | "the next time you open the app, **Document Recovery** automatically opens to help you get your file back." / "the safest way to work is to store your files on OneDrive or SharePoint and use AutoSave." (support.microsoft.com/en-us/office/recover-your-microsoft-365-files-dc901de2-acae-47f2-9175-fb5a91e9b3c8). Provenance: this session, fetched. |
| **Pages (Mac)** | Saves itself after the first save, wherever the file is; iCloud Drive is where it reaches every device | "After that, Pages automatically saves your document as you work." / "If you want the document to appear on all your devices set up with iCloud Drive, save the document in the Pages folder in iCloud Drive." (support.apple.com/guide/pages/save-and-name-a-document-tan95caaa4ff/mac). Provenance: this session, fetched. |
| **Google Docs** | No signed-out writing: making a document sends a signed-out visitor to sign-in. Signed in, everything is in Drive and saves itself | `docs.google.com/document/create` answers with Google's sign-in, "to continue to Google Docs" / "Your document saves automatically in Drive as you work, so you don't need to click Save." (support.google.com/docs/answer/9310150). Provenance: agent B, fetched and the product's own response. |
| **Notion** | No signed-out writing; everything is in a workspace on the account | "Don't worry about losing your Notion data — it's synced to your account!" (notion.com/help/reset-notion). Provenance: agent B. |
| **Apple Notes** | Two accounts side by side, each a heading in the list: iCloud, and an opt-in "On My iPhone" for notes kept only on the device | "You can also have an On My iPhone account for notes you keep only on this device." (support.apple.com/guide/iphone/add-or-remove-accounts-iph7262fd4fe/ios). Provenance: agent A and `phone-app-map-and-notices.md` §5. |
| **Ulysses** | iCloud by default; a device-only section only when turned on. No Open, no Save | "By default, your texts are synchronized with iCloud, making them available on all your devices" / "There is no "Open," "Save," or "Finder" access" (help.ulysses.app/en_US/getting-started/first-steps-library-editor). Provenance: agent A. |
| **Obsidian** | A local vault, free, no sign-up; Sync is an add-on that joins the vault already in use | "Free without limits. No sign-up required." (obsidian.md/pricing) / "you'll create a new remote vault and connect it to an existing local vault." (obsidian.md/help/sync/setup). Provenance: agent C, from the help's own Markdown source. |
| **Excalidraw / Excalidraw+** | Signed out, one canvas in the browser; Excalidraw+ is the account's cloud workspace | "On Excalidraw.com, your drawing is stored locally in LocalStorage on your device." / Plus: "Securely saved on cloud", "Automatically sync to server" (plus.excalidraw.com/how-to-start, /pricing). Provenance: agent C, source and pages. |
| **Figma** | No signed-out file of one's own (the file browser answers with the login page); a person's own files are drafts, in the cloud, saving as they change | "Working in the cloud means you don't have to worry about regularly saving or backing up your files. Figma does that for you." (help.figma.com/hc/en-us/articles/360040328553). Provenance: agent B. |
| **Scrivener** | No account of its own; a project is a folder, synced by Dropbox (built into the iOS app) or any folder sync; the iOS list has two sections, "Dropbox" and "On My iPad" or "On My iPhone" | "Projects created in the "On My iPad/iPhone" section will not be visible to other devices, as they are stored locally on your device's hard drive." (scrivener.tenderapp.com/help/kb/ios/quick-troubleshooting-for-ios-syncing). Provenance: agent A. |

### 2.2 Work made before sign-in, when the person signs in

| Product | Moved, asked or left | Words, address |
|---|---|---|
| **tldraw.com** (the one browser editor that works signed out, then keeps a signed-in person's files on their account: the studio's own shape) | **Moved without asking**, into a new file in the person's workspace, as soon as the signed-in app starts; an empty board is never carried; the browser copy is kept out of sight and the signed-out board starts empty; nothing announces a move that worked. A failure keeps the local work and says so | the code: `if (getShouldSlurpFile()) { const res = await app.slurpFile() … }` (`apps/dotcom/client/src/tla/pages/local.tsx`), "reset the persistence key so that if the user logs out they don't see the same content we already slurped" (`tla/utils/slurping.tsx`); at the file cap the toast "File limit reached" / "You have reached the maximum number of files. You need to delete old files before creating new ones."; an image that would not upload opens "Upload failed" / "We failed to upload some of the content you created before you signed in." with "Try Again" and "Close" (`SlurpFailure.tsx`); maintainers' PR #5059, "slurp local files on sign in" (merged 2024-12-06). Provenance: agent C, github.com/tldraw/tldraw at `main`. |
| **Excalidraw+** | **Moved without asking.** At sign-up the account pulls the guest canvas from the browser into the new workspace; the browser copy is read, not cleared. A menu act does the same by hand | "In most cases, we are now auto-importing your Excalidraw.com scene to your new workspace." (plus.excalidraw.com/how-to-start); by hand, Menu ▸ "Save to..." ▸ "Save the scene to your Excalidraw+ workspace." · "Export" (`locales/en.json`, `exportDialog.excalidrawplus_description`). Provenance: agent C, the help page and `excalidraw-app/ExcalidrawPlusIframeExport.tsx`. |
| **Obsidian Sync** | **Joined, as the normal path.** Sync is set up on the vault already in use; a second device whose vault has notes is **warned, then merged** | "You don't need to create a new, empty local vault to use Obsidian Sync" / "If the vault on your device already contains some notes (not recommended), you'll be warned that those notes will be merged before proceeding." (obsidian.md/help/sync/setup). Signing in moves nothing; Start Syncing does. Provenance: agent C. |
| **Apple Notes** | **Left on the device** in its own account ("On My iPhone"); the person moves notes with Move | "Touch and hold the note, tap Move, then choose a folder." (support.apple.com/guide/iphone/organize-in-folders-ipha61270292/ios); the Mac guide warns a cross-account move "might permanently lose formatting and attachments". Provenance: agent A. |
| **Apple, Contacts and a device's sign-in** | Contacts: **moved** into iCloud when turned on. Signing in on a device that holds a previous owner's data: **asked** | "All the contacts that you see in the Contacts app are now stored in iCloud." (support.apple.com/guide/icloud/set-up-contacts-mm2e5b1c6686/icloud) / "on the "Merge iCloud data from this [device]?" screen, tap Go back" (support.apple.com/en-us/122682). Provenance: agent A. |
| **Ulysses** | A project made while iCloud is off **stays on the device**; moving is a drag, and a drag moves | "the project will be stored locally on your device instead." / "dragging groups and sheets to and from iCloud or "On My Mac" always moves them" (help.ulysses.app, "Synchronization Issues", "Keyboard Shortcuts"). Provenance: agent A. |
| **Scrivener (iOS)** | **Left on the device**; the person drags each project into the Dropbox section, and each new project **asks** where it goes | "using the grab bars to the right of the project name to drag each project from the On my iPad/iPhone section to the Dropbox section" / "whenever you create a new project you will be asked where you want to save it" (scrivener.tenderapp.com/help/kb/ios/dropbox-syncing-with-ios). Provenance: agent A. |
| **Figma** | No signed-out work to move. The nearest case: drafts outside any team were **moved by Figma, not asked**, in 2025 | "Any files still remaining there will be automatically moved into the Drafts section of a team on your account." (help.figma.com/hc/en-us/articles/18409526530967). Provenance: agent B. |
| **Google Docs, Notion** | Nothing to move: no signed-out writing | as 2.1. Provenance: agent B. |

**Verdict.** The two products shaped like the studio (a browser editor that works signed out, then keeps a signed-in person's work on the account) move the signed-out work in by themselves, unasked and unannounced: tldraw and Excalidraw+. Figma moved drafts the same way. Obsidian joins the vault already in use and warns only when a second device's vault already holds notes. Apple Notes, Ulysses and Scrivener, device apps with a named device-only section, leave local work where it is until the person moves it (Scrivener asks where each new project goes). Apple asks "Merge iCloud data from this [device]?" when the device holds a previous owner's data.

### 2.3 What a signed-out person gets, and what they are told

| Product | Words, address |
|---|---|
| **tldraw** | the whole editor on one local board; "Sign in to share", "Sign in to comment"; the one line about the account, in the sign-in dialog: "Create a free account to save your files and tldraw with your teammates." No line anywhere about browser storage (the whole English message file holds none). Provenance: agent C, `en.json`. |
| **Excalidraw** | the empty canvas's welcome screen: "Your drawings are saved in your browser's storage." / "Browser storage can be cleared unexpectedly." / "Save your work to a file regularly to avoid losing it."; signed in, those lines are replaced by "Did you want to go to the Excalidraw+ instead?" Provenance: agent C, `AppWelcomeScreen.tsx`; corpus `phone-app-map-and-notices.md` §5. |
| **Obsidian** | "By default, Obsidian stores your notes **locally** on your device, not in the cloud." (obsidian.md/help/backup). Provenance: agent C. |
| **Apple Notes, Ulysses** | the device-only account's name as a heading; the explanation is in the guide, not on screen. Provenance: agent A. |
| **Docs, Notion, Figma** | the sign-in page. Provenance: agent B. |

### 2.4 Signing out: what stays on the device, what is asked

| Product | What happens | Words, address |
|---|---|---|
| **tldraw** | Asks nothing; then deletes the account's data kept in this browser. Added 2026-09-22 because keeping it "leaks the previous user's files on shared machines" | `deleteLocalData()` (`TldrawApp.ts`); PR #10882 "delete the local Zero replica on sign out". Provenance: agent C; the corpus `sign-in-behaviour-in-real-products.md` §3. |
| **Apple (iCloud)** | The account's data leaves the device unless the person keeps a copy; data not yet synced is warned about | "Your iCloud data will be removed from your device unless you choose to keep a copy of that data when prompted." (support.apple.com/en-us/104958) / "a warning that data that hasn't yet synced with iCloud will be removed from the device" (support.apple.com/en-us/122682); Mac: "Keep a Copy". Provenance: agent A. |
| **Figma** | Asks only when changes are not yet sent | "Sync your offline changes" / "Logging out will discard your offline changes. Select "Show changes" to sync them before you log out." · "Discard & Log out" · "Cancel" · "Show changes" (help.figma.com/hc/en-us/articles/360040328553; the studio already copies it, S-12b). Provenance: agent B and the corpus `working-offline-on-a-shared-item.md`. |
| **Google Drive for desktop** | Files kept for offline go when the account is disconnected | "If you disconnect your Google Drive account, offline streamed files are removed." (support.google.com/drive/answer/2375012). Provenance: agent B. |
| **Notion** | Log out asks nothing; "Resetting your app or browser will log you out" | notion.com/help/create-delete-and-switch-workspaces, /reset-notion. Provenance: agent B. What happens to offline pages at log-out: not found. |
| **Scrivener (iOS)** | Changing or unlinking Dropbox asks: delete the synced projects from this device, or keep local copies | "You will be asked whether you want to delete any projects you currently have synced with Dropbox from the device or to keep copies of them locally." (scrivener.tenderapp.com/help/kb/ios/changing-your-dropbox-sync-folder). Provenance: agent A. |
| **Obsidian** | Local vault stays; "Deleting a remote vault will not delete your local data on your device." | obsidian.md/help/sync/setup. Provenance: agent C. |

### 2.5 Offline and conflicts

| Product | Words, address |
|---|---|
| **Google Docs** | "If you aren't connected to the internet, you can still create, view, and edit files" / "If you have enough storage, some of your most recent files will be automatically saved offline." (support.google.com/docs/answer/6388102); conflicts: "New changes overwrite previous changes. You can find edits in the file's version history." (support.google.com/drive/answer/2375012). Status: "Saved to Drive" / "Saved to this device" (corpus). Provenance: agent B. |
| **Notion** | per device: "Pages you download individually for offline use will only be available at the device level."; paid plans keep "recently visited and favorited pages available offline"; "Text merges happen automatically, with non-text changes (like images) sometimes needing a quick review." Provenance: agent B. |
| **Figma** | keeps unsent changes in the browser by itself; "Figma will add two checkpoints to the file's version history. One before applying your offline changes, and one after." / "Click Review to open the file's version history, or Dismiss to ignore." Provenance: agent B. |
| **tldraw** | "Offline" in place of the people menu; offline edits rebased on the server's state, "undoing local changes, applying server changes, then re-applying local changes on top"; never asks. Provenance: agent C, `TLSyncClient.ts`. |
| **Obsidian** | Markdown merged with diff-match-patch; a per-device choice "Automatically merge" (default) or "Create conflict file", named `… (Conflicted copy device-name YYYYMMDDHHMM).md`. Provenance: agent C. |
| **Apple Notes; iCloud Drive; Pages for iCloud** | Notes documents no conflict screen; iCloud Drive and Pages ask which version to keep ("Resolve Conflict", "Keep Selection"). Provenance: agent A. |
| **Ulysses** | "Some sync conflicts are now resolved automatically." (release notes, v31). Provenance: agent A. |
| **Scrivener** | either "resolved all sync conflicts successfully", or a "Conflicts" folder in the binder whose items end "(Conflicted Copy)"; "it will never make an assumption and delete something you may need." (scrivener.tenderapp.com/help/kb/ios/dropbox-syncing-with-ios; the Mac manual §14.2.4). Provenance: agent A. |

Which projects a device keeps for offline: every note, sheet or file in the library (Apple Notes, Ulysses, Obsidian, and Scrivener through Dropbox); the recent ones automatically plus the ones the person marks (Docs, Notion's paid plans); only what was open (Figma).

### 2.6 Deleting, and the Trash across devices

| Product | How long | Words, address |
|---|---|---|
| **Google Drive** | 30 days, everywhere | "Files you move to the Trash are deleted forever after 30 days." / "Files in your Trash still count towards your storage" (support.google.com/drive/answer/2375102). Provenance: agent B. |
| **Notion** | 30 days | "By default, pages will remain in Trash for 30 days before they are permanently deleted from Trash." Provenance: agent B. |
| **Apple Notes** | 30 days, on every device | "it's moved to the Recently Deleted folder in Notes on your iPhone, on iCloud.com, and on your other devices" / "kept in the Recently Deleted folder for 30 days" (support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/ios). Provenance: agent A. |
| **Figma** | until restored or deleted | "Figma will keep files in the trash until you, or another team member with access to those files, restores or permanently deletes them." Provenance: agent B. |
| **Obsidian Sync** | 1 month (Standard), 12 months (Plus) | "Deleted files" ▸ View ▸ Restore (obsidian.md/help/sync/version-history). Provenance: agent C. |
| **Ulysses** | until emptied | "where it will remain until you manually empty the folder." Provenance: agent A. |
| **tldraw** | no Trash for the person; a soft delete only staff can undo | Provenance: agent C. |

### 2.7 Storage limits

| Product | What is shown, and when | Words, address |
|---|---|---|
| **Google** | 15 GB shared across Gmail, Drive and Photos; a bar in Drive; alerts as it fills; over it, nothing new | "You can't create new files in collaborative content creation apps like Google Docs … Until you reduce your storage usage, nobody can edit or copy your affected files." / Workspace: "an alert at the top of My Drive says either "Storage low" or "Storage full." They can then click a Free up space button" (support.google.com/googleone/answer/9312312; support.google.com/a/answer/12002975). Personal thresholds (80%, 90%): community titles only. Provenance: agent B. |
| **Apple iCloud** | 5 GB free; an alert when "full or almost full"; over it, sync stops | "iCloud Drive and other iCloud apps won't stay up to date across your devices." (support.apple.com/en-us/108922). Provenance: agent A. |
| **Obsidian** | a bar always in Settings ▸ Sync; over it, syncing stops | "Storage usage" / "the Sync plugin will cease syncing files, and you will be prompted to prune" / "Vault size over limit" · "View largest files" · "Prune". Provenance: agent C. |
| **tldraw** | 200 files; 25 MB a file, with dialogs at 75% and 90% | "File is getting large" / "File is full" · "Got it". Provenance: agent C. |
| **Figma, Notion** | no account quota; file-count and file-size limits | Provenance: agent B. |

The studio's own figure is set: "15 GB across the projects a person owns, Google's free figure" (ADR 0240 point 4, unit G-2, planned), and "Typing in an existing document is never refused for storage."

### 2.8 Which warnings exist once the work is on the account

**None of the ten warns, while the person works, about backups, browser storage or losing work.** Figma says the opposite in its help ("you don't have to worry about regularly saving or backing up your files"); Notion says "Don't worry about losing your Notion data — it's synced to your account!"; Word's own help calls the account "the safest way to work". What they do show: a save status (Docs, Figma, Notion, Obsidian, Apple's coloured icon in Settings), an offline state, a storage limit as it nears and when it is reached, the question at sign-out when changes are not yet sent (Figma, Apple), and an export suggestion only at the destructive acts (deleting the account or a workspace: Notion, Google, Figma, Apple).

The counterpoint, stated plainly: the three desk writing apps say in their help that sync is not a backup. Obsidian: "Syncing is not a backup"; Ulysses: "iCloud is not a backup service" and keeps automatic local backups on each device, hourly, daily and weekly. Scrivener keeps automatic backups on by default and is the one product here that warns in the app, but about its own backups (a backup location that stops working, backups kept beside live projects, a project opened from the backup folder) and about opening a project twice, never about the cloud copy; its help says "no syncing solution is 100% reliable … always be sure to back up!". Those three are file-based desk apps whose sync is a third party's; the account products (Docs, Notion, Figma, Apple, tldraw, Excalidraw+) say the reverse. Every product that has a device-only place shows it as a named section in the list ("On My iPhone", "Notes (On My Device)", "On My iPad/iPhone"), never as a banner.

### 2.9 Deleting the account

| Product | Words, address |
|---|---|
| **Google** | "You'll lose all the data and content in that account, like emails, files, calendars, and photos." Step 2, "Review & download your Google Account info". (support.google.com/accounts/answer/32046). Provenance: agent B. |
| **Notion** | "Any private workspaces in which you were the only member will be deleted." / "You might want to export any data that you want to keep after you delete the account." (notion.com/help/delete-your-account); the confirmation: "This will permanently delete your entire account. All private workspaces will be deleted, and you will be removed from all shared workspaces." (corpus `deleting-an-account-that-owns-shared-items.md`). Provenance: agent B. |
| **Figma** | "Warning: Deleting your account is a permanent action that cannot be reversed." Checklist "Export your designs". (help.figma.com/hc/en-us/articles/360039826814). Provenance: agent B. |
| **Apple** | "Photos, videos, documents, and other content that you stored in iCloud are permanently deleted" / "Back up the data that you store in iCloud … to a place that doesn't use your Apple Account for access." (support.apple.com/en-us/102559). Provenance: agent A. |
| **Obsidian** | remote vaults deleted; "Any local vaults on your devices are unaffected." (obsidian.md/privacy). Provenance: agent C. |
| **tldraw** | no in-app control; staff deletion hard-deletes the files the person alone owns. Provenance: agent C. |

---

## 3. The journeys, first touch to the work

**The shape all eight follow.** A project on the account is a shared project with one member, its owner (section 5 gives the reasons and costs). So everything a shared project already does (S-1 to S-18: the server, the device's copy, saving as it changes, the footer, offline work kept as a version, the owner's Trash, version history, the sign-out question) is what a signed-in writer's every project does. A signed-out writer keeps today's studio, less the backup banner. Where a surface below has no words yet, it names the precedent whose words its pattern record must copy (ADR 0237); section 4 lists them.

### J1. A writer who has never signed in

1. Opens app.katibstudio.com. The library, as today (the desk's cards; the phone's list). The corner has "Sign in" (desk) or "Sign in…" as the Library's More's first row (phone, ADR 0247).
2. Writes. On the desk: File ▸ Save and ⌘S, a version at each Save, the crash backup, the footer's "Unsaved changes" and "Saved [time]" (ADR 0011, unchanged; Word keeps Save for a file on the computer and opens Document Recovery after a crash). On a phone: saves as it changes (ADR 0247 point 7).
3. Nothing on screen warns about the browser's storage. **The backup-copy banner (L1) goes on every width**: no product in section 2 warns this way while the person works, the phone design already removed it (spec Part 9), and the owner called it "just AI anxiety". The one line that says what an account is for is in the sign-in window, where tldraw puts it: tldraw's "Create a free account to save your files and tldraw with your teammates." The studio's words, with "project" for "file" (ADR 0039) and sharing for tldraw's own verb: "Create a free account to save your projects and share them." The terms page already says the studio "is free to use while it is early".
4. A crash on the desk: the strip "Unsaved changes from a previous session were found…" with Restore and Dismiss, as today (Word's Document Recovery). On a phone, no strip (spec Part 9).
5. The browser's storage full: the message L5, as today, and on a phone the alert of spec Part 9 (Excalidraw's quota bar).
6. Preferences ▸ Backups, the backup folder (Chrome and Edge), File ▸ Back up now and File ▸ Download a copy (.ktb)… stay for this writer: the local project is Scrivener's and Ulysses' case, whose automatic backups are local copies without on-screen warnings.
7. Help's "Saving, history and backups" says, once, that projects of a writer who is not signed in live in this browser, and what signing in does.

### J2. A writer with ten projects in this browser signs in on the desk

1. Presses Sign in; the sign-in window (C-1's), with the one line of J1.3. Code or Google.
2. **The ten projects move to the account by themselves, unasked**, as tldraw and Excalidraw+ move a signed-out person's work at sign-in (section 2.2). Each is sent as sharing sends one today (`moveProjectToServer`), with what sharing leaves behind now added (section 1.2): its saved versions (named first, then the most recent up to the store's cap), a trashed project into the account's Trash with its trashed date, documents in the local Trash as the project's deleted documents, and material files once MB-3 lands. Every project moves, the tutorial too: the studio makes a tutorial only when the writer asks for one (Help ▸ "Open the tutorial project", `app/AppShell.tsx`), so it is the writer's like any other. Ruling, 2026-09-27: a project that arrives in the account's Trash keeps its trashed date, and is deleted forever only when that date and its arrival are both more than 30 days old.
3. While they move, the library shows the ten cards where they were; each card becomes the account's card when its project is on the server. Nothing announces a move that worked (tldraw). Only the owner can read them (Restricted, no one invited): no card shows a sharing mark.
4. **The originals stay out of sight in this browser until each project has been read back from the server whole**, then go. tldraw keeps its local copy "in case something goes wrong and people lose their stuffs" (section 2.2); the studio's own rule is one project, never two (S-12), so the copy is kept only until the round trip proves the server's.
5. A project that cannot move (larger than the server takes, the server refusing, the writer's 15 GB reached) stays in this browser, and one notice says which, with Try again: tldraw's "Upload failed" dialog and "File limit reached" toast are the precedent, and the unit's pattern record copies them. It is retried at the next start. It shows in the library under a heading naming where it is, as Apple Notes heads its device-only notes "On My iPhone": the heading reads "On this device", Apple's form in the words the studio already uses for a device's copy ("Saved to this device", Docs'). The heading shows only while such a project exists.
6. From now on in this browser: every new project, import (.ktb, Word, older writing), Duplicate and the tutorial are created on the account. Offline, they are made on the device and move when the connection is back (Docs: "If you aren't connected to the internet, you can still create, view, and edit files").
7. The open project saves as it changes. The footer says "Saved", "Syncing" and a count, or "Offline" and "Saved to this device" (`SaveStatus.tsx`). File ▸ Save stays, greyed: "This project saves as it changes." (Word removes Save As and shows Save a Copy for a file on the account; Docs has no Save; the owner kept the greyed form on 2026-09-24). No crash strip, no backup banner, no Back up now, no backup folder: none of them has a job when every change is on the server and on the device a moment after it is made. File ▸ Download a copy (.ktb)… stays (Word's "Save a Copy", Docs' Download, Figma's "Save local copy").
8. Version history is the server's, S-7's panel (S-14 moves it); the old saved versions arrive in it (step 2).

### J3. The same writer opens their phone

1. The phone's library, signed out (empty, or the phone's own projects). More ▸ "Sign in…", the sign-in window as a full-height sheet (spec Part 8).
2. Signed in: the account's projects are the library's list, from the person's list on the server (`GET /api/projects`), with names and types. The phone's own signed-out projects, if any, move as in J2.
3. **Every project on the account is kept on the phone**, fetched in the background after sign-in and whenever the list changes, so it opens without a connection later. This is how the writing apps behave (Apple Notes, Ulysses, Obsidian and Scrivener through Dropbox keep the whole library on each device); Docs and Notion keep only recent and chosen files. The studio is a writing studio, its projects are small, and the plane journey (J4) needs it. Today a device keeps only the projects opened on it.
4. Opening a project: at once, from the phone's copy; it joins the server when it can. Saves as it changes. The top bar's second line says "Offline" when it is (spec Part 9).
5. A Home Screen web app on iOS keeps storage apart from Safari's: signed in there, the account brings the projects (ADR 0247, already written).

### J4. Going offline on a plane

1. Before boarding, nothing to do: every project is on each device (J3.3).
2. Offline, the writer opens any project and writes. Desk footer: "Offline", then "Saved to this device"; phone: "Offline" on the bar's second line. New projects can be made (J2.6). Deleting works and reaches the account when back.
3. Landing: the changes go to the server. The desk says "Your offline changes were synced" once; the phone says nothing and "Offline" leaves the bar (spec Part 9; Docs changes its status word).
4. Closing a tab with changes not yet sent: the browser's own warning (Figma: "Figma isn't able to control the message included in this dialog"). The changes are kept in the device's copy anyway.
5. The library, if some project holds changes not yet sent: "Changes you made to [names] while offline haven't synced yet." with "Open to sync" or "Tap to review" and "Later" (Figma; built by S-12b).

### J5. Two devices edit the same project offline

1. The desk and the phone each write offline in one document.
2. The first back sends its steps. The second, back later, rebases its steps on the server's (ADR 0236 §4; tldraw's "undoing local changes, applying server changes, then re-applying local changes on top"). Text merges.
3. What does not merge is kept as the version "Offline changes, [time]" before merging, and the notice says there may be conflicts, with Review opening Version history on it (ADR 0236 §4 and S-6b; Figma's two checkpoints and Review; Docs: "You can find edits in the file's version history"). Records beside the text: the last value wins per property (Figma). Nothing is lost without the writer being told.
4. Nothing new is built for this; it is what a shared project does today.

### J6. Signing out on a shared computer

1. The account menu ▸ Sign out.
2. If this browser holds changes not yet sent: "Sync your offline changes" with "Discard & Sign out", "Cancel" and "Show changes" (Figma, S-12b); on a phone the action sheet of spec Part 9.
3. Signed out: **the account's projects leave this browser**, every copy of this person's (tldraw deletes the account's data at sign-out because keeping it "leaks the previous user's files on shared machines"; Apple removes iCloud data unless the person keeps a copy; Drive for desktop removes offline files). Today the copies stay in `katib-shared-copies`, hidden from the library but readable in the browser's storage (`useAccountState.ts` `signOut` forgets only the "last person" record).
4. The library shows this browser's signed-out projects: normally none, because they moved at sign-in.
5. The next person signs in: only their own projects.

### J7. Running out of room

1. **On the account:** 15 GB across the projects the writer owns (ADR 0240 point 4, G-2), counting documents, versions, files of materials (MB-3) and the Trash (Drive: "Files in your Trash still count towards your storage").
2. Shown always in the Account window as a used-of-total line (Drive's storage bar; Obsidian's "Storage usage" in Settings; the Account window is where the studio's account lives).
3. Near and at the limit, one alert each time it is crossed, "Storage low" then "Storage full" with the way to free space (Google Workspace: "an alert at the top of My Drive says either "Storage low" or "Storage full." They can then click a Free up space button"); the words come from G-2's record, `reference/patterns/a-limit-on-use.md`, not yet written.
4. At the limit: no new project, no import, no new file in a material; typing in an existing document is never refused (ADR 0240 point 4, which is the studio's Difference from Google, where "nobody can edit or copy your affected files").
5. **On the device:** the browser's storage full blocks only the device's copy. Online, nothing is lost and nothing is said; offline, the one alert of spec Part 9 ("This change did not save" …) and "Unsaved changes" until a save succeeds. Figma lists a full quota among the ways its kept changes are lost, in its help, not on screen.

### J8. Deleting the account

1. The Account window ▸ Delete account.
2. The confirmation says what goes, in Notion's own words, which the studio can now use whole: every project the writer owns is deleted, for everyone in it, and the writer is removed from the others (Notion: "All private workspaces will be deleted, and you will be removed from all shared workspaces."). It still names each project other people are in first (S-12). The typed phrase and the button "Permanently delete account and [number] projects", as today.
3. Before it, the export: "Export account data" gives every project the writer owns, whole, not only the account's rows (Notion "Export all workspace content"; Google's step 2, "Review & download your Google Account info"; Figma's checklist "Export your designs"). Today's export holds the account, the projects' names and roles, invitations and requests only.
4. After it: the account's projects leave this browser, as at sign-out (J6.3).

---

## 4. Every surface: stays, changes or goes

"Signed in" means every project is on the account; "signed out" means the writer's projects live in this browser.

### 4.1 Today's local-safety surfaces (section 1.3)

| # | Surface, file | Signed in | Signed out | Why |
|---|---|---|---|---|
| L1 | Backup-copy banner, `StudioProvider.tsx` `runBackupAfterSave` (`backup-copy`) | **goes** (never arises) | **goes**, every width | No product in section 2 warns while the person works; Excalidraw says it only on an empty canvas, tldraw nowhere; the phone already drops it (spec Part 9); the owner: "just AI anxiety". Cost: a signed-out Safari writer who does not open the studio for seven days of Safari use can lose projects with no warning on screen, as the phone spec already accepts |
| L2 | "Backups are paused until you reconnect…", `StudioProvider.tsx` (`backup-folder`) | **goes** (no folder) | stays | It reports the writer's own chosen folder (Time Machine's paused state); nothing in the ruling touches a signed-out writer's folder |
| L3 | Crash-recovery strip, `pages/editor/EditorPage.tsx` `crashBanner`; `shared/persistence/crashBackup.ts` | **goes** (never arises: the device's copy is written a moment after each change and when the page hides) | desk: stays; phone: goes (spec Part 9) | Docs, Notion and Figma never ask; Word opens Document Recovery for a file saved by hand, the desk's signed-out case |
| L4 | Crash page, `app/StudioErrorBoundary.tsx` | **changes**: "Your last save is safe on this device." is untrue for a project that saves as it changes; the sentence says the changes are kept, in words from `reference/patterns/a-problem-with-the-service.md` or a new record | stays on the desk; the phone's words are spec Part 9's | The page stays: every product has one; only its sentence must be true |
| L5 | Full-storage message, `StudioProvider.tsx` `QUOTA_EXCEEDED_MESSAGE` | **changes**: arises only offline, as J7.5's one alert | stays (desk); the phone's alert (spec Part 9) | Excalidraw's quota bar; Figma names a full quota among the ways its kept changes go |
| L6 | "Could not [action] because your visible changes could not be protected." and the rename sentence, `StudioProvider.tsx` (`protect`) | **goes** (the crash backup is not written for a project on the account) | stays (desk) | It guards the crash backup, which only the signed-out desk keeps |
| L7 | `persist()` and the silent check, `shared/persistence/storagePersistence.ts`, `StudioProvider.tsx` | stays, silent, at each start | stays, silent, at each start (spec Part 9 moves it off the first Save) | It protects the device's copies of unsent work from eviction; it says nothing |
| L8 | Automatic backup folder, `shared/persistence/backupFolderStore.ts` | **goes** | stays (Chrome and Edge, desk) | No account product keeps one (Docs, Notion, Figma, Notes, Word on OneDrive); version history on the server and "Download a copy" stand in. Ulysses' and Scrivener's local automatic backups are the precedent for the signed-out case. Cost: a signed-in writer has no copy outside the studio unless they download one |
| L9 | Preferences ▸ Backups ("Saving and backups"), `pages/preferences/PreferencesWindow.tsx` | **goes** from Preferences: none of its rows applies; the account's storage moves to the Account window (J7.2) | stays, with its rows made true on a phone (its "No autosave" row is already untrue there, section 9) | Principle 11: a pane with nothing to act on does not earn its place; Word's Save options hold its AutoSave switch because Word lets the person turn AutoSave off, which the studio does not |
| L10 | File ▸ Back up now, `app/commands.ts` `file.backupNow`; the phone's document More, `app/phoneMenus.ts` | **not in the menu** | stays (desk, where a folder can be kept) | Word removes Save As from the File menu for a file on the account and shows Save a Copy instead: the precedent for a row that is not there, rather than greyed, when the storage makes it meaningless |
| L11 | File ▸ Download a copy (.ktb)…, File ▸ Add a Project Copy (.ktb)…, the rows' "Download a copy (.ktb)…" | stays; Add a Project Copy lands on the account | stays | Word's Save a Copy, Docs' Download, Figma's Save local copy, Notion's Export |
| L12 | Help ▸ "Saving, history and backups", `pages/help/helpContent.ts` `SAVING` | **rewritten** | **rewritten** | Its "There is no autosave, and that is a decision rather than a gap", its three paragraphs on browser storage and Safari's seven days, and "Nothing in Trash expires" must each say which case they are true of |
| L13 | Help ▸ Getting started, `helpContent.ts` `GETTING_STARTED` | **rewritten** | **rewritten** | "Everything you write stays on this computer unless you share a project." and "You need an account only to share a project…" become untrue |
| L14 | The desk footer's "Saving…", "Unsaved changes", "Saved [time]", `EditorPage.tsx` | becomes `SaveStatus.tsx` (Saved, Syncing, Offline, Saved to this device) | stays | Docs' status by the title; the studio's pattern record `working-offline-on-a-shared-item.md` |
| L15 | Spec Part 9's rows, not built (P1F) | only the account rows apply | Part 9 as written | section 5, unit ACCT-5 |

### 4.2 The shared project's surfaces, which now serve every signed-in project

All stay, unchanged in words: `pages/editor/SaveStatus.tsx`; `pages/library/OfflineChangesBanner.tsx`; `pages/share/OfflineChangesWindow.tsx` (the sign-out question and the list); the `beforeunload` warning; File ▸ Save greyed with "This project saves as it changes." (`app/commands.ts`); Version history (S-7, S-14); the library's card and its menu (`pages/library/SharedProjectCard.tsx`, `PhoneProjectRow.tsx`), whose Move to trash keeps the project 30 days (`purgeTrashedProjects`); Duplicate, which now lands on the account (`pages/share/useSharedProjectActions.ts`, whose comment says "a copy of the project as the person's own"). The Share button and File ▸ Share… stay as they are: sharing a project on the account adds people to it and moves nothing.

### 4.3 New or changed surfaces, each copying a pattern record written first (ADR 0237)

| Surface | File | Precedent and words |
|---|---|---|
| The sign-in window's one line | `pages/account/SignInWindow.tsx` | tldraw, row 8 of `sign-in-when-an-app-works-signed-out.md`, already recorded: "Create a free account to save your files and tldraw with your teammates." → "Create a free account to save your projects and share them." |
| The move at sign-in, silent when it works | a new `features/sharing/moveToAccount.ts`; `features/account/react/useAccountState.ts`; `app/AppShell.tsx` | tldraw's slurp and Excalidraw+'s import: no words |
| A project that could not move: one notice with Try again, and the library heading "On this device" while one exists | `pages/library/LibraryPage.tsx`, `PhoneLibrary.tsx`, `shared/NoticeToast.tsx` | tldraw's "Upload failed" and "File limit reached"; Apple Notes' "On My iPhone" heading. A new record, `moving-work-to-the-account.md` |
| Signing out clears the account's copies | `useAccountState.ts`, `app/AppShell.tsx`, `shared/persistence/sharedCopiesStore.ts` | tldraw's `deleteLocalData()`; Apple 104958. No words |
| Storage used, in the Account window | `pages/account/AccountWindow.tsx` | Drive's bar, Obsidian's "Storage usage"; words from G-2's `a-limit-on-use.md` |
| "Storage low" and "Storage full" alerts; the refusals at the limit | `features/session/StudioProvider.tsx`, `shared/NoticeToast.tsx`, the phone's `Alert` | Google Workspace's two alerts and "Free up space"; G-2's record |
| Delete account's confirmation | `pages/account/AccountWindow.tsx`; `reference/patterns/deleting-an-account-that-owns-shared-items.md` | Notion's row 4 whole: its Difference, written because a writer's own projects were local, falls |
| Export account data holds every owned project | `apps/share/src/accountRoutes.ts`, `AccountWindow.tsx` | Notion "Export all workspace content"; Google step 2; `account-settings.md` rows 23 and 24 |
| Help's two pages, and "Sharing a project" | `pages/help/helpContent.ts` | the words of the records above |

---

## 5. What the server and the client must add

### 5.1 One kind or two: the choice, with its costs

**Option A, recommended: a project on the account is a shared project with one member, its owner.** Every product in section 2 that keeps a person's own work on the account keeps it as the same kind of thing it shares: a Google Doc in Drive shared with no one, a Figma draft, a Notion private page, an iCloud note. The studio already has it: sharing with no one works today by pressing Copy link (section 1.2).

- Building it: seven units below plus two already planned (MB-3, the files of materials on the server; G-2, the limits). The engine, the server, the device's copy, offline work, the footer, history, the Trash and the sign-out question are reused as they are.
- Running it: a Durable Object bills for the time it is awake, and it is awake while a writer writes in it. S-1's arithmetic (`reference/shared-projects-grounding-2026-09-23.md` §7, from Cloudflare's rate card in `research/running-live-shared-editing.md`) comes to about 7 to 15 cents a project a month for a project used about an hour each working day. So roughly 10 to 30 cents a month for each writer who writes daily in one or two projects: about $100 to $300 a month at 1,000 such writers and $1,000 to $3,000 at 10,000, on top of the $5 Workers Paid plan. Storage is small beside it: the object's SQLite at $0.20 a GB-month for the capped step log, R2 at $0.015 a GB-month for history and files, so a writer using all 15 GB in R2 costs about 23 cents a month. Keeping every project on every device (J3.3) adds a short wake per project per device when it changes. A writer who never signs in costs nothing, as today.
- What it asks of the writer: nothing new. What it changes for the owner: every signed-in writer's work is on the server and the server can read it, as ADR 0236 §2 already says of a shared project; the privacy page must say it of every signed-in project. Every signed-in writer now depends on the server running, which G-3 (landed) watches and G-4 (planned) makes restorable.

**Option B, not recommended: a separate kind, "a private project", kept as whole documents in D1 and R2 with no live room.**

- Building it: a second way of syncing (client and server), a second offline and conflict model (whole documents, the last saved winning, the loser kept as a version, Obsidian's "Create conflict file" shape), a second history, a second Trash, and a conversion into a shared project the moment the writer invites someone. Every later feature is built twice, against ADR 0046's "one pattern, one implementation". No product in section 2 keeps private and shared work as two kinds.
- Running it: cheaper per hour, since nothing stays awake (a request per save at $0.15 a million, plus the same storage).
- Two devices offline: whole-document last-write-wins merges nothing; the second device's work always becomes a version the writer must merge by hand, where Option A merges text by steps.

The saving in Option B is real but small in money and large in building and in two behaviours for one act. Option A.

### 5.2 The units

Every unit is built from a pinned brief by a builder who writes its real-browser checks first and runs them until they pass (ADR 0246), in Chromium and WebKit, at 1440×900 and at the phone profiles (iPhone 13, Pixel 7), in English and Arabic. Where two devices are needed, two browser contexts share the stand-in server the specs already use (`route`, `routeWebSocket`, as `e2e/invitationOnAPhone.spec.ts` does), and the unit tests run two studios on the real project server (S-6a's idiom). The walk on the deployed app closes the row, as S-11 does for T1.

| # | Unit | What | Files it owns | Its real-browser checks |
|---|---|---|---|---|
| ACCT-0 | The records | Pattern records `moving-work-to-the-account.md` (tldraw, Excalidraw+, Apple Notes' heading, Obsidian), `signing-out-where-the-account-keeps-a-copy.md` (tldraw, Apple, Figma), `saving-when-the-work-is-on-the-account.md` (Word AutoSave and Save a Copy, Docs, Figma); G-2's `a-limit-on-use.md` if G-2 has not written it; one journey record, `journeys/projects-on-the-account.md`, from section 3; the Difference in `deleting-an-account-that-owns-shared-items.md` row 4 rewritten; each with an INDEX row | `docs/studio/reference/patterns/*` | none (records); the reachability and precedent guards pass |
| ACCT-1 | The server takes a whole project | `POST /api/projects` takes the project's versions (named first, then the most recent up to the store's cap) and writes them as history rows with their names, authors and times; a project that was in the local Trash arrives in the owner's Trash with its trashed time; documents in the local Trash arrive as the project's deleted documents; G-2's hourly cap on sharing counts a project only when someone else is first added to it; the account export (`GET /api/account/export`) carries every project the person owns, whole, as the seed's records, streamed one project at a time; the `.ktb` files are made in the browser in ACCT-8, since the manuscript reader lives in the studio (2026-09-27) | `packages/core/src/sharedProject/seed.ts`, `frames.ts`; `apps/share/src/projectRoutes.ts`, `projectRoom.ts`, `projectRoomStore.ts`, `historyRoutes.ts`, `projectsStore.ts`, `accountRoutes.ts`; a migration if the history rows need a column | server tests on SQLite as the server's other tests run; in the browser, ACCT-2's checks |
| ACCT-2 | Signed in, every project is made on the account | New project, import (.ktb, Word, older writing), Duplicate (also of a shared project) and the tutorial, signed in, are made in the browser and moved at once by one move queue; offline, the move waits for the connection; `moveProjectToServer` moves out of `pages/share/` into `features/sharing/`, one mover for Share, sign-in and new projects | `features/sharing/moveToAccount.ts` (new), `features/sharing/moveProjectToServer.ts` (moved), `features/session/StudioProvider.tsx` (the creating acts: `createProjectAction`, `createProjectOfType`, `importProject`, `importBackCatalogue`, `duplicateProject`), `features/session/duplicateProject.ts`, `pages/share/useSharedProjectActions.ts`, `pages/share/ShareWindow.tsx` (imports the moved file) | signed in, New project, then a second context signed in as the same person: the project is there and opens; offline in the first, New project, then online: it reaches the second; Duplicate of a shared project lands on the account; an Arabic project's name and writing arrive whole |
| ACCT-3 | The move at sign-in | After sign-in, and at each start signed in while any remain, every project in this browser moves by ACCT-2's queue, unasked and unannounced; the originals stay out of sight until each is read back from the server whole, then go; a project that cannot move stays, retried at each start, under "On this device" with the notice and Try again of the record | `moveToAccount.ts`, `features/account/react/useAccountState.ts`, `app/AppShell.tsx`, `pages/library/LibraryPage.tsx`, `pages/library/PhoneLibrary.tsx`, `pages/library/ProjectRow.tsx`, `PhoneProjectRow.tsx` | ten projects seeded in IndexedDB signed out (the seeding idiom writes the store directly), one with named versions, one in the Trash, one with documents in the Trash: sign in; all ten are on the account, the versions listed in Version history, the trashed one in the Trash with its date; the second context sees all ten; the local store holds none once each is read back; a project over the server's row size stays under "On this device" with the notice; the phone (390) the same |
| ACCT-4 | Signing out, and the next person | After the unsent-work question, every copy of this person's projects leaves the browser (`sharedCopies.removeAll`) with the per-project view state; the library shows this browser's signed-out projects | `useAccountState.ts`, `app/AppShell.tsx` (`discardAndSignOut`), `shared/persistence/sharedCopiesStore.ts` | sign out: the `katib-shared-copies` store holds no row of the person; sign in as a second person: none of the first's projects shows or is in storage; sign back in as the first: every project returns from the server; with a change not yet sent, the question shows first (desk window, phone action sheet) |
| ACCT-5 | Saving and the safety surfaces, by where the project lives, with the phone's P1F | Section 4.1 whole: signed in, no crash strip, no banner, no backup folder, no Back up now, no Preferences ▸ Backups, the crash page's true sentence, the footer's `SaveStatus`; signed out, the banner gone on every width and the rest as today on the desk; on a phone, spec Part 9 split the same way; the sign-in window's line; Help's "Saving, history and backups", "Getting started" and "Sharing a project" rewritten | `StudioProvider.tsx` (banner keys, the backup engine, `persist()` at each start), `pages/editor/EditorPage.tsx` (the strip, the footer), `app/commands.ts`, `app/phoneMenus.ts`, `pages/preferences/PreferencesWindow.tsx`, `app/StudioErrorBoundary.tsx`, `pages/account/SignInWindow.tsx`, `pages/help/helpContent.ts`, `pages/library/OfflineChangesBanner.tsx`, `shared/persistence/*` | signed in on the desk: type, close the tab by force, reopen: the words are there and no strip shows; File has no Back up now and Save is greyed with "This project saves as it changes."; Preferences has no Backups; signed out in WebKit: Save shows no banner; signed out in Chromium: the folder still writes after Save; both on the phone profiles; every string checked against `reference/ai-writing-signs.md` |
| ACCT-6 | Every project on every device | After sign-in and when the person's list changes, each project not yet kept on this device is fetched into its copy in the background | `features/sharing/sharedProjectsEngine.ts`, `features/sharing/sharedProjectsDoor.ts`, `pages/library/LibraryPage.tsx`, `shared/persistence/sharedCopiesStore.ts` | a second context signs in, goes offline without opening anything, and opens every project; a project added in the first context while the second is online is kept in the second within the list's refresh |
| ACCT-7 | Room on the account (with G-2) | The Account window's storage line; the two alerts as the line is crossed; the refusals at the limit in G-2's words; typing never refused | `pages/account/AccountWindow.tsx`, `StudioProvider.tsx`, the notice and the phone's alert; the server's count is G-2's | a stand-in list reporting 90% and 100%: the alerts once each; at 100%, New project and a material's Add file refuse with the record's words and typing goes on |
| ACCT-8 | Deleting the account | The confirmation in Notion's own words (row 4 whole), still naming the projects others are in; Export account data gives every project the person owns | `pages/account/AccountWindow.tsx`; the export is ACCT-1's | the confirmation lists the projects others are in; after deletion the browser holds no copy; the export's file opens with Add a Project Copy in a signed-out context |
| ACCT-9 | The public texts | Section 7.2's sentences rewritten on the site | `apps/web/src/pages/en/index.astro`, `about.astro`, `help.astro`, `privacy.astro`, `terms.astro` | `pnpm --filter @katib/web run gate`; the pages read at 390 and 1440 |

**Order and prerequisites.** ACCT-0 first. MB-3 must land before ACCT-3 moves a project that holds a material's file, or the file stays on the first device and the move half-drops it (principle 17); until MB-3, such a project stays under "On this device" with its reason. G-2's cap must count shares, not moves, before ACCT-3. Then ACCT-1; then ACCT-2, ACCT-4 and ACCT-9 at once (disjoint files); then ACCT-3, ACCT-5 and ACCT-6; ACCT-7 with G-2; ACCT-8 after ACCT-1. The phone's P1F becomes part of ACCT-5 (its files are the same: `StudioProvider.tsx`, `shared/persistence/*`, the error boundary, `OfflineChangesBanner.tsx`), so the phone and the desk get one saving story in one unit.

### 5.3 What the desk's saving and the phone's P1F become

- **The desk, signed in:** no Save to press. Every precedent that keeps work on the account saves as it changes: Word turns AutoSave on for a file on OneDrive and turns it off for a file on the computer; Docs ("you don't need to click Save"), Notion, Figma, Pages, Ulysses. ADR 0011's explicit Save stays for a signed-out writer's desk, which is Word's own split. File ▸ Save stays greyed with its reason, the form the owner kept on 2026-09-24.
- **The desk, signed out:** unchanged but for the banner.
- **P1F** (spec Part 9) keeps every row for a signed-out phone, and gains the account rows: the move at sign-in, the "On this device" heading, the sign-out question's action sheet (already in Part 9), the storage alerts. On a signed-in phone none of the backup, recovery or browser-storage rows can arise. It is built inside ACCT-5.

---

## 6. A proposed Decision for ADR 0248 (the main session edits and owns it)

> **Status (proposed):** Accepted on the owner's ruling of 2026-09-26: "the projects should stay on the account yes, this will remove the headache of back and restore warnings and the other nonsense". Amends ADR 0011 (a signed-in writer's desk saves as it changes), ADR 0236 §1 point 1, §2 and §4 (a writer signs in to keep their work, not only to share), ADR 0240 point 4 (the hourly cap counts shares, not moves), ADR 0244 (MB-3 comes first), ADR 0247 (P1F is built inside ACCT-5), and ADR 0115 (its banner goes).
>
> ## Decision
>
> 1. **Signed in, every project lives on the writer's account.** It is kept on the studio's server, as a Google Doc lives in Drive, and opens on every device the writer signs in on. Each device keeps a copy of every project, so any of them opens without a connection, as Apple Notes, Ulysses and Obsidian keep the whole library on each device.
> 2. **Signed out, the studio works as it does today.** A writer who never signs in keeps their projects in this browser, as tldraw, Excalidraw and Obsidian work without an account. The sign-in window says what an account is for, in tldraw's line: "Create a free account to save your projects and share them."
> 3. **One kind of project.** A project on the account is a shared project with only its owner in it. Sharing it adds people and moves nothing. There is no second kind and no second way of syncing (ADR 0046). Every behaviour of ADR 0236 (saving as it changes, the device's copy, offline work kept as a version, version history, the owner's Trash of 30 days, the question at sign-out) is every signed-in project's.
> 4. **Signing in moves this browser's projects to the account, by themselves.** Nothing is asked and nothing is announced when it works, as tldraw and Excalidraw+ move a signed-out person's work at sign-in. Everything goes: every document and record, the saved versions, the Trash, and a material's files once MB-3 lands. The originals stay out of sight until each project is read back from the server, then go. A project that cannot move stays in the library under "On this device", with one notice saying why and Try again, and is tried again at each start.
> 5. **Signed in, everything new is made on the account:** new projects, imports, duplicates and the tutorial. Offline, they are made on the device and move when the connection is back.
> 6. **Saving.** A project on the account saves as it changes on every device, with its history on the server. On the desk there is no Save to press; File ▸ Save stays, greyed: "This project saves as it changes." A signed-out writer's desk keeps explicit Save and the crash backup (ADR 0011). This is Word's own split: AutoSave for a file on the account, Save for a file on the computer. A phone saves as it changes either way (ADR 0247 point 7).
> 7. **What goes.** The banner asking for a backup copy goes for everyone: no product warns this way while the person works. For a signed-in writer the recovery strip, the backup folder, File ▸ Back up now, the paused-backup notice and Preferences ▸ Backups go too, because every change is already on the server and on the device a moment after it is made. File ▸ Download a copy (.ktb)… stays, as Word keeps Save a Copy.
> 8. **Signing out** asks first only while changes are not yet sent (Figma's question). Then the account's projects leave this browser, as tldraw and Apple remove the account's data at sign-out, so the next person on a shared computer sees none of them.
> 9. **Room.** A writer has 15 GB across the projects they own (ADR 0240 point 4), shown in the Account window. An alert shows when it runs low and when it is full. At the limit nothing new can be added; typing in an existing document is never refused.
> 10. **Deleting the account** deletes every project the writer owns, for everyone in it, after the confirmation names the ones other people are in. Export account data gives every project first, as Notion and Google offer before deleting.
> 11. **The cost.** The server is awake while a writer writes: about 10 to 30 cents a month for each writer who writes daily in one or two projects, so about $100 to $300 a month at 1,000 such writers and $1,000 to $3,000 at 10,000, with storage a few cents more. A writer who never signs in costs nothing.
> 12. **What does not change:** sharing, roles and the Share window; the reader's link; a signed-out writer's desk, except the banner.
>
> ## Units
>
> ACCT-0 the records; ACCT-1 the server takes a whole project; ACCT-2 every project made on the account; ACCT-3 the move at sign-in; ACCT-4 signing out; ACCT-5 saving and the safety surfaces, with the phone's P1F; ACCT-6 every project on every device; ACCT-7 room on the account, with G-2; ACCT-8 deleting the account; ACCT-9 the public texts. MB-3 and G-2's cap on shares come before ACCT-3.

---

## 7. What the ruling makes untrue

### 7.1 Record lines

| Where | The line | Why it is untrue now |
|---|---|---|
| `docs/studio/NOW.md` §1 (the owner's text) | "The work stays on the writer's own machine." | A21 already carries the owner's wording; its proposal after this ruling: "The work stays with the writer: on their own device, and on their account once they sign in." |
| `NOW.md` §3 | "A writer signs in only to share;" | A writer signs in to keep their work on the account |
| `CLAUDE.md`, Working rules | "No autosave in a writer's own project; a shared project saves as it changes (ADR 0011, ADR 0236)." | Only a signed-out writer's desk keeps Save. A26 records that the harness refuses the main session's edits to CLAUDE.md, so the owner pastes the line: "No autosave in a signed-out writer's own project on the desk; a project on the account, and any project on a phone, saves as it changes (ADR 0011, ADR 0236, ADR 0247, ADR 0248)." |
| `docs/studio/HANDOFF.md` constraint 5 | the same sentence | the same |
| ADR 0011, Decision | "the explicit Save above holds for the writer's own projects"; "Persistence = real, browser-local, behind a PORT" | Save holds for a signed-out writer's desk; a signed-in writer's projects are on the server |
| ADR 0236 §1 point 1 | "A writer signs in only to share. Their own projects need no account, and the studio works signed out exactly as before." | The first sentence; the second stays true |
| ADR 0236 §2 | "A writer's own project keeps the explicit Save of ADR 0011." | Only while signed out, on the desk |
| ADR 0236 §4, "Each device's copy" | "the writer's own projects keep today's door" | Only a signed-out writer's |
| ADR 0240 point 4 | "A person may share 20 projects in an hour" | Would stop ten projects moving at sign-in; the cap must count a project when someone else is first added |
| ADR 0244 §1 and MB-3 | "Locally, the only limit is the browser's storage. In a shared project, files count toward ADR 0240's 15 GB (MB-3)." | Every signed-in project's files count; MB-3 becomes a prerequisite of ACCT-3 |
| ADR 0247 point 7 and the P1A–P1F row | "P1F after ADR 0248" | P1F is built inside ACCT-5 |
| ADR 0115 (the automatic safety copy) | its banner for browsers without a folder | The banner goes for everyone; the folder stays for a signed-out desk |
| ADR 0112, ADR 0114 | the `persist()` request at the first Save; the storage facts in Preferences | Signed-out only; `persist()` moves to each start (spec Part 9) |
| `reference/phone-design-2026-09-26/phone-design.md` Part 9 | its rows | They are a signed-out phone's rows; a signed-in phone meets none of the backup, recovery or storage rows |
| `reference/patterns/deleting-an-account-that-owns-shared-items.md`, Differences, row 4 | "Every project you own that others are in will be deleted" | Every project the writer owns is on the account and is deleted; Notion's own sentence fits whole |
| `research/optional-accounts-and-teams.md` §1 | Notion "need[s] to sign into your Notion account before going offline" (a search summary) | Agent B: the sentence is no longer on the page |
| `research/team-sharing-in-docs-figma-notion.md` | Notion's history of 30 days on Personal and Team, unlimited on Enterprise | Now "7 days if you're on a Free Plan. 30 days if you're on a Plus Plan. 90 days if you're on a Business Plan." (agent B) |

### 7.2 Public sentences

**The site** (`apps/web/src/pages/en/`):

| Page | Sentence |
|---|---|
| `index.astro`, the heading | "Your work stays on your device" |
| `index.astro`, under it | "The studio runs in your browser, works offline, and saves to files you own. You need an account only to share a project, and nothing is uploaded unless you do. It saves when you save, keeps safety copies, and can write a backup file you keep yourself." |
| `index.astro`, the station "Your work is protected" | "Local storage, explicit save, automatic safety copies, and a backup file you own." |
| `about.astro` | "Your work stays on your device unless you share it." |
| `privacy.astro`, the description | "your work stays on your device unless you choose to share it, you need an account only to share, and this site sets no cookies." |
| `privacy.astro`, the lead | "Your work stays on your device unless you choose to share it, and this site does not track you." |
| `privacy.astro`, "The studio" | "Your projects are stored on your own device and are not uploaded anywhere unless you choose to share them. You need an account only to share a project." |
| `privacy.astro`, "Accounts and shared projects" | "You need an account only to share a project or to open one shared with you." · "When you share a project, the whole project moves to the studio's servers at Cloudflare" (it now moves when you sign in) · "Your own projects stay on your device and are never sent to the server." · "Sharing and shared projects cannot work without it." (the cookie) · "Export account data, which saves your account, your shared projects and roles, and the invitations and requests you made" (will hold every project) · "Deleting your account removes you from every shared project and deletes every shared project you own" (every project you own) |
| `terms.astro`, "Using the studio" | "You need an account only to share a project." |
| `terms.astro`, "Your work" | "Your own projects are stored on your device. When you share a project, the studio keeps it on its servers and shows it only to the people it is shared with." |
| `terms.astro`, "Your account" | "If you delete your account, you leave every shared project you are in, and every shared project you own is deleted, for everyone in it." (every project you own) |
| `help.astro`, "Start a project" | "You need an account only to share a project." |
| `help.astro`, "Where your work is stored" | "Projects are stored on your own device, in the browser's storage. Nothing is uploaded unless you choose to share a project; a shared project is kept on the studio's servers as well. Clearing the browser's site data removes the projects on this device." |
| `help.astro`, "Save, export, restore" | "The studio saves when you save; there is no autosave. A shared project is the one exception: it saves each change as you make it." (also already untrue on a phone) |
| `help.astro`, "Data-loss steps" | "Do not clear the browser's site data. That is the one step that can destroy work. … The studio keeps safety copies under Preferences" (for a signed-in writer, clearing site data loses only changes not yet sent) |

**In the studio:** Help's "Getting started" ("Everything you write stays on this computer unless you share a project."; "You save; the studio does not" / "There is no autosave."; "Signing in" / "You need an account only to share a project or open one shared with you. Your own projects need no account.") and "Saving, history and backups" whole (section 4.1, L12, L13); Preferences ▸ Backups (L9); the crash page's "Your last save is safe on this device." (L4).

---

## 8. What only the owner can decide

1. **Signing in with projects already in this browser: move them unasked, or ask once?** The two products shaped like the studio (tldraw, Excalidraw+) move them unasked and say nothing; Figma moved drafts the same way. Apple asks "Merge iCloud data from this [device]?" when the device holds a previous owner's data, and Obsidian warns before merging a second device's notes; Apple Notes, Ulysses and Scrivener leave them for the person to move. Recommended: unasked, as tldraw, because the ruling is that the projects stay on the account and a question is a step the owner did not ask for. The cost stated: on a shared computer, a person who signs in takes into their own account whatever someone else wrote there signed out, as tldraw does today.
2. **NOW §1's sentence** (A21, already waiting): "The work stays with the writer: on their own device, and on their account once they sign in." Accept it or give the words.
3. **The CLAUDE.md and HANDOFF line** in section 7.1: the owner pastes it (A26: the harness refuses the session's edit).

Everything else here is settled by a precedent, the owner's earlier rulings, or both: one kind of project (every account product), no Save on a signed-in desk (Word, Docs, Figma, Notion, Pages, Ulysses), Save kept on a signed-out desk (Word, ADR 0011), every project on every device (the writing apps), the account's data leaving at sign-out (tldraw, Apple), the banner gone (no product warns this way; the owner's "AI anxiety"), no device-only choice for a signed-in writer (Docs, Notion, Figma, tldraw; the ruling says the projects stay on the account), 15 GB (ADR 0240), and the words each surface copies (section 4).

---

## 9. Noticed along the way, outside the job

1. **Signing out today leaves a person's shared projects readable in the browser.** `signOut` (`features/account/react/useAccountState.ts`) forgets only the "last person" record; every copy stays in `katib-shared-copies`, hidden from the library but in the browser's storage for the next person. tldraw fixed the same leak on 2026-09-22 (PR #10882: it "leaks the previous user's files on shared machines"). This is true of shared projects now, before ADR 0248.
2. **Sharing today leaves the project's saved versions and its materials' files on the first device.** `buildProjectSeed` carries no versions, and the door keeps `materialFiles` on the device (section 1.2). A project with a PDF material, once shared, has no PDF on a collaborator's device. ADR 0244 greys adding a file to a shared project but not a project that already has one being shared.
3. **"There is no autosave" is already untrue on a phone**, where ADR 0247 point 7 landed (`phoneSaving.tsx`): Help's "Getting started" and "Saving, history and backups", Preferences ▸ Backups' "What is not here" row, and the site's "Save, export, restore" all say it without a width.
4. **Help's "Nothing in Trash expires" is already untrue for a shared project**, which its owner's Trash deletes forever after 30 days (S-12b, `purgeTrashedProjects`).
5. **The sign-in window lacks its record's rows 8 and 9** (tldraw's line saying what the account is for, and its invitation variant), and the record's Differences do not list them (`reference/patterns/sign-in-when-an-app-works-signed-out.md`; `pages/account/SignInWindow.tsx`).
6. **Export account data holds no project content** (`accountRoutes.ts`), though a person reading the privacy page's "saves your account, your shared projects and roles" may expect the projects.
7. **G-2's planned cap** ("20 projects in an hour") counts sharing, and sharing is how a project reaches the server; left as written it would stop ADR 0248's move.
8. **Duplicate of a shared project makes a project in the browser**, not on the server (`useSharedProjectActions.ts`), so a signed-in writer's duplicate does not reach their other devices today.
9. **Two corpus rows are out of date** (agent B): Notion's version history days in `team-sharing-in-docs-figma-notion.md`, and a Notion sentence quoted in `optional-accounts-and-teams.md` §1 that is no longer on the page.
10. **The research INDEX was at 39,933 of its 40,000 bytes** before this pass's row; two long rows moved to the archive to make room (section 10).
11. **tldraw keeps the local copy after moving it**, "(temporarily do not delete the db in case something goes wrong and people lose their stuffs)", and Excalidraw+ reads the guest canvas without clearing it. The studio's `adopt` deletes the local project once the server has it; J2.4 keeps the originals until each project is read back whole, the precedents' safety with the studio's one-project rule.
12. **Notion's offline mode is app-only, never the browser** ("This feature isn't available on web browsers"), which leaves Figma, Linear and tldraw as the browser precedents for a device's own copy.
13. **Scrivener asks where each new project goes** ("On my iPhone or Dropbox"), the one product that asks per project; the account products never ask.

## 10. The research this pass added

- `docs/studio/research/projects-kept-on-the-account.md`: the three agents' notes whole (Apple Notes, Ulysses, Scrivener; Google Docs, Notion, Figma; Obsidian, Excalidraw and Excalidraw+, tldraw), with this session's four fetches (Word's AutoSave and Document Recovery, Pages' saving) and a verdict across all ten. One row in `research/INDEX.md`; to make room, two long rows (`arabic-script-standards-and-typography.md`, `ideation-and-thinking-tools.md`) were shortened, their full text moved verbatim to `reference/research-index-archive-2026-09.md`.
- The agents' raw downloads stay in this scratchpad (`acct/src/`, `acct/pages/`, the `.txt` and `.html` files); nothing of them enters the repository.
