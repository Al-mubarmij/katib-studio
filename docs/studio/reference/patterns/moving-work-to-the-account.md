# Moving work to the account

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0248's unit ACCT-0, for ACCT-3 (the move at sign-in) and ACCT-2 (the one mover). Every quotation is copied from the page or file named in Sources, as `research/projects-kept-on-the-account.md` holds it, read on the date below._

- **Pattern:** A person who worked signed out signs in. The work they made in this browser moves to their account by itself, with no question and no word when it works. What cannot move stays on the device, under a heading that names the device, and one message says what failed, with a way to try again.
- **Sources:** four, read on the date below. The products split on whether the work moves by itself. tldraw.com and Excalidraw+, the two browser editors that work signed out and then keep a signed-in person's work on the account (the studio's own shape), move it unasked and unannounced; Obsidian joins the vault already in use and warns only when a second device's vault already holds notes; Apple Notes leaves device-only notes in their own account, headed with the device's name, for the person to move. The record follows tldraw for the move and its failures, the one source whose code and words were read whole, and Apple Notes for the heading of what stays on the device.
  - tldraw.com, its own source at github.com/tldraw/tldraw, `main`: `apps/dotcom/client/src/tla/pages/local.tsx` (`if (getShouldSlurpFile()) { const res = await app.slurpFile() … }`), `tla/utils/slurping.tsx` ("reset the persistence key so that if the user logs out they don't see the same content we already slurped"; the local database kept "(temporarily do not delete the db in case something goes wrong and people lose their stuffs)"), `tla/components/TlaEditor/SlurpFailure.tsx` (the failure dialog), `tla/app/TldrawApp.ts` (`slurpFile()`), and `apps/dotcom/client/public/tla/locales/en.json` (the file limit's toast); the maintainers' pull requests #5059, "feat(dotcom): slurp local files on sign in", and #5460, "retry slurping document records"
  - Excalidraw+, "How to start", its FAQ "Where can I find my Excalidraw.com scene?": https://plus.excalidraw.com/how-to-start ("In most cases, we are now auto-importing your Excalidraw.com scene to your new workspace."), and excalidraw.com's `excalidraw-app/ExcalidrawPlusIframeExport.tsx` ("Scene is empty, nothing to export.")
  - Apple, "Add or remove accounts in Notes on iPhone": https://support.apple.com/guide/iphone/add-or-remove-accounts-iph7262fd4fe/ios ("You can also have an On My iPhone account for notes you keep only on this device."), and "Organize your notes in folders on iPhone": https://support.apple.com/guide/iphone/organize-in-folders-ipha61270292/ios ("Touch and hold the note, tap Move, then choose a folder.")
  - Obsidian Help, "Set up Obsidian Sync": https://obsidian.md/help/sync/setup ("You don't need to create a new, empty local vault to use Obsidian Sync"; "If the vault on your device already contains some notes (not recommended), you'll be warned that those notes will be merged before proceeding.")
- **Date:** 2026-09-26

## Elements

_Rows 1 to 7 are tldraw's dialog when some of the work did not upload, rows 8 and 9 its toast when the account holds all it may, row 10 Apple Notes' heading for what stays on the device. Nothing shows when the move works._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Upload failed | Heads the dialog when some of the work made before sign-in did not reach the account (tldraw). |
| 2 | text | We failed to upload some of the content you created before you signed in. | Says what failed (tldraw). |
| 3 | text | Follow these steps to import the content manually: | Leads into the steps of rows 4 and 5 (tldraw). |
| 4 | link | Go here to see the content | Opens the copy still kept in this browser (tldraw). |
| 5 | text | Export the content as a .tldr file: Select 'Download' in the top left menu. | The second step; the third is to drag the file into the sidebar or use "Import file" (tldraw). |
| 6 | button | Try Again | Tries to upload what failed again (tldraw). |
| 7 | button | Close | Closes the dialog; the work stays in this browser (tldraw). |
| 8 | text | File limit reached | The toast's title when the account holds as many files as it may; it stays until closed (tldraw). |
| 9 | text | You have reached the maximum number of files. You need to delete old files before creating new ones. | Under row 8; the work stays in this browser, to move once there is room (tldraw: "leaving the local content unslurped means it's still there when they log out"). |
| 10 | heading | On My iPhone | Heads the notes kept only on this device, beside the iCloud ones; on a Mac "On My Mac" (Apple Notes). |

## Steps

1. Signed out, the person works in the browser. tldraw notes whether the board holds anything; an empty board is never carried (tldraw; Excalidraw+ "Scene is empty, nothing to export.").
2. The person signs in. As the signed-in app starts, the work moves into the account by itself: tldraw makes a new file in the person's workspace and loads the board into it; Excalidraw+ imports the guest scene into the new workspace. Nothing asks, and nothing says a move that worked.
3. The browser's copy is kept out of sight: tldraw keeps it "in case something goes wrong" and starts the signed-out board empty, so a person who signs out does not see again what already moved; Excalidraw+ reads it without clearing it.
4. A move fails. When some of the work did not upload, the dialog of rows 1 to 7 opens; when the account holds all it may, the toast of rows 8 and 9 shows and the work waits in the browser. A move left half-done is tried again when the file is opened again (tldraw #5460).
5. Where nothing moves by itself, the work stays in a list of its own under the device's name (row 10, Apple Notes; Ulysses "On My Mac"), and the person moves each item with Move (Apple). Obsidian's second device warns that its notes will be merged, then merges them.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1, 3 to 5, 7 | — | Not shown: a failed move is said in one notice with one action, the studio's form for an act that failed and can be run again (`notices-that-pass.md` row 4); the project stays in the library under row 10's heading, where it opens and downloads as it is, so there are no steps to do by hand | ADR 0248 point 4, "one notice saying why and Try again" |
| 2 | We failed to upload some of the projects you created before you signed in. | The studio's unit is a project | ADR 0039, one word one thing; the studio's unit is a project and its parts are documents |
| 2, a project too large | [project] is too large to upload to your account. | The one failure a retry cannot mend: the project is larger than the server takes in one piece. No source gives words for it; the sentence names the project and says why, in row 2's verb | ADR 0248 point 4, "one notice saying why" |
| 6 | Try again | The studio's action for an act that can be run again, in the case its notices use (`notices-that-pass.md` row 4) | ADR 0237 C-4 |
| 8, 9 | Your projects are over the [number] GB limit. | The studio's limit is room on the account, and its words are G-2's (`a-limit-on-use.md`, element 4's Difference); the project waits in this browser as tldraw's work does | ADR 0240 point 4; ADR 0248 point 9 |
| 10 | On this device | Apple names the device; the studio runs in a browser on any device, so the heading takes the words the studio already uses for a device's copy (Docs' "Saved to this device", `working-offline-on-a-shared-item.md` row 16). It shows only while a project is there | ADR 0248 point 4 |
| 10, with its count | On this device [the count] | The heading shows how many projects are under it, as the Library's own list header does (`rows-and-lists-on-a-phone.md` row 8, "Projects [the count]") | ADR 0248 point 4 |
| Step 2 | Every project moves: its documents and records, its saved versions, its Trash and its materials' files | tldraw carries one board; the studio's browser holds whole projects, and a project half moved would leave part of the writer's work behind | ADR 0248 point 4, "Everything goes" |
| Step 3 | The browser's copy of each project goes once the project is read back from the server whole | tldraw keeps its copy for good; the studio keeps one copy of a project, never two (ADR 0236, S-12), so the copy is kept only until the server's is proved | ADR 0248 point 4 |
| Step 4 | A project that could not move is tried again at each start | tldraw retries when the file is opened again; a project in the studio's library that did not move has no account file to open | ADR 0248 point 4 |
