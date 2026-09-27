# Projects on the account

_A journey record (ADR 0237), written from `TEMPLATE.md` for ADR 0248's unit ACCT-0, from `../../projects-on-the-account-grounding-2026-09-26.md` section 3 (journeys J1 to J8). Every quotation is copied from the page or file named in Sources, as `../../../research/projects-kept-on-the-account.md` holds it, read on the date below._

- **Journey:** A writer who made projects in this browser signs in; from then on every project is on their account, opens on every device, and saves as it changes.
- **Who walks it:** every writer who signs in: once at the first sign-in on each device, and every time they open the studio after.
- **Primary product:** tldraw.com, the one browser editor that works signed out and then keeps a signed-in person's work on the account, the studio's own shape: it moves the signed-out work at sign-in, unasked, and clears the account's data at sign-out. Word gives the saving split (AutoSave on the account, Save on the computer), and Google Docs the saving and the room on the account.
- **Cross-checks:** Excalidraw+, Obsidian Sync, Apple Notes, Ulysses, Figma, Google Drive, Notion.
- **Sources:** each read on the date below.
  - tldraw.com, its source at github.com/tldraw/tldraw, `main` (`tla/pages/local.tsx`, `tla/utils/slurping.tsx`, `SlurpFailure.tsx`, `TldrawApp.ts`, `menu-items.tsx`, `en.json`), and its sign-in dialog's line "Create a free account to save your files and tldraw with your teammates." (`../sign-in-when-an-app-works-signed-out.md` row 8)
  - Excalidraw+, "How to start": https://plus.excalidraw.com/how-to-start ("In most cases, we are now auto-importing your Excalidraw.com scene to your new workspace.")
  - Microsoft Support, "What is AutoSave?": https://support.microsoft.com/en-us/office/what-is-autosave-6d6bd723-ebfd-4e40-b5f6-ae6e8088f7a5 ("AutoSave is enabled by default in Microsoft 365 when a file is stored on OneDrive, OneDrive for Business, or SharePoint Online.")
  - Google Docs Editors Help, "Switch from Microsoft Word to Google Docs": https://support.google.com/docs/answer/9310150 ("Your document saves automatically in Drive as you work, so you don't need to click Save."), and "Work on Google Docs, Sheets, & Slides offline": https://support.google.com/docs/answer/6388102 ("If you aren't connected to the internet, you can still create, view, and edit files")
  - Apple, "Add or remove accounts in Notes on iPhone": https://support.apple.com/guide/iphone/add-or-remove-accounts-iph7262fd4fe/ios ("You can also have an On My iPhone account for notes you keep only on this device."), and "Sign out of your Apple Account and iCloud on your devices": https://support.apple.com/en-us/104958 ("Your iCloud data will be removed from your device unless you choose to keep a copy of that data when prompted.")
  - Ulysses Help, "First steps: library and editor": https://help.ulysses.app/en_US/getting-started/first-steps-library-editor ("By default, your texts are synchronized with iCloud, making them available on all your devices")
  - Figma Help, "What can I do offline in Figma?": https://help.figma.com/hc/en-us/articles/360040328553 ("Figma will add two checkpoints to the file's version history. One before applying your offline changes, and one after.")
  - Google One Help, "Your Google Account storage": https://support.google.com/googleone/answer/9312312 ("Each Google Account includes up to 15 GB of storage, which is shared across Gmail, Google Drive, and Google Photos."), and Google Workspace Admin Help, "Set storage limits for your users": https://support.google.com/a/answer/12002975 ("an alert at the top of My Drive says either "Storage low" or "Storage full."")
  - Notion Help, "Delete your account": https://www.notion.com/help/delete-your-account ("You might want to export any data that you want to keep after you delete the account.")
- **Date:** 2026-09-26

## The path

_A writer with projects in this browser signs in on the desk with a code, then goes on writing. Every project on the account is a shared project with only its owner in it (ADR 0248 point 3), so what a shared project does is what each of these does._

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | presses Sign in | the sign-in window, with the line that says what an account is for | `../sign-in-when-an-app-works-signed-out.md` | "Create a free account to save your files and tldraw with your teammates." (tldraw) |
| 2 | app | types their email address and presses Continue | the code step | `../sign-in-with-an-emailed-code.md` | "Check your email" |
| 3 | inbox | opens the code email | the code | `../sign-in-with-an-emailed-code.md` | — |
| 4 | app | types the code | signed in, in the library; the projects move to the account by themselves, with no word | `../moving-work-to-the-account.md` | tldraw's code: `if (getShouldSlurpFile()) { const res = await app.slurpFile() … }` |
| 5 | app | opens a project and writes | the project, saving as it changes, with no Save to press | `../saving-when-the-work-is-on-the-account.md` | "Your document saves automatically in Drive as you work, so you don't need to click Save." (Google) |

**Counts:** 5 steps · 1 email · 2 typed fields.

## Variants

1. **Never signed in.** The library as it is; File ▸ Save and the crash strip on the desk, as Word keeps Save for a file on the computer; saving as it changes on a phone (ADR 0247 point 7). Nothing warns about the browser's storage: tldraw's English messages hold no such line. 0 emails, 0 typed.
2. **Signed in with Google.** Steps 2 and 3 are Google's own window (`../sign-in-with-google.md`): 4 steps, 0 emails, 0 typed.
3. **A project that cannot move.** It stays in the library under "On this device", with one notice saying why and Try again, and is tried again at each start (`../moving-work-to-the-account.md` rows 1 to 10, Apple Notes' "On My iPhone"). Same counts.
4. **On a phone.** More ▸ "Sign in…", the window as a full-height sheet (`../a-window-on-a-phone.md`); then as the path. The account's projects are the library's list, and every one is kept on the phone, as Apple Notes, Ulysses and Obsidian keep the whole library on each device ("By default, your texts are synchronized with iCloud, making them available on all your devices", Ulysses). 5 steps, 1 email, 2 typed.
5. **Offline on a plane.** Every project opens from the device's copy; the footer says "Offline", then "Saved to this device" (`../working-offline-on-a-shared-item.md` rows 16 and 19); new projects can be made and move when the connection is back ("If you aren't connected to the internet, you can still create, view, and edit files", Docs). Back online, "Your offline changes were synced" once (row 37). 0 emails.
6. **Two devices offline in one project.** Text merges; what does not is kept as a version before the merge, and the notice's Review opens Version history on it (`../working-offline-on-a-shared-item.md` rows 39 and 41; Figma's two checkpoints). 0 emails.
7. **Signing out on a shared computer.** The account menu's Sign out; the question only while changes wait (`../working-offline-on-a-shared-item.md` rows 24 to 28); then every copy of the account's projects leaves the browser (`../signing-out-where-the-account-keeps-a-copy.md`). The next person to sign in sees only their own. 1 step, 0 emails.
8. **Running out of room.** 1 GB across the projects the writer owns, their versions and files counted with them, Obsidian's and Craft's figure (ADR 0249 point 1), shown in the Account window; "Storage low" as it fills and "Storage full" at the limit, once each (`../a-limit-on-use.md` rows 5 to 7); at the limit nothing new is added and typing in a document already there goes on. 0 emails.
9. **Deleting the account.** Export account data first, which gives every project the writer owns ("You might want to export any data that you want to keep after you delete the account.", Notion); the confirmation names the projects other people are in (`../deleting-an-account-that-owns-shared-items.md`); then the account's copies leave the browser, as at sign-out. 0 emails, 1 typed.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | The line reads "Create a free account to save your projects and share them." | tldraw's line with the studio's noun and sharing in place of tldraw's own verb (`../sign-in-when-an-app-works-signed-out.md`, row 8's Difference) | ADR 0248 point 2 |
| 4 | Every project moves: its documents and records, its saved versions, its Trash and its materials' files; the browser's copy goes once each project is read back whole | tldraw carries one board and keeps its copy; the studio keeps one copy of a project, never two | ADR 0248 point 4 |
| 5, on the desk | File ▸ Save stays, greyed: "This project saves as it changes." | A control that cannot act says why (`../saving-when-the-work-is-on-the-account.md`, Differences) | ADR 0047; ADR 0248 point 6 |
| Variant 1 | No banner asking for a backup copy, signed in or out | No product read warns this way while the person works | ADR 0248 point 7 |
| Variant 7 | Nothing is asked when every change is sent | tldraw asks nothing; Apple's "Keep a Copy" is not offered, since the projects come back from the server at the next sign-in | ADR 0248 point 8 |
