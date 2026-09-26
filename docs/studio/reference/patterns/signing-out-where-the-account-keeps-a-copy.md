# Signing out where the account keeps a copy

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0248's unit ACCT-0, for ACCT-4 (signing out) and ACCT-8 (after the account is deleted). Every quotation is copied from the page or file named in Sources, as `research/projects-kept-on-the-account.md` and `research/sign-in-behaviour-in-real-products.md` hold it, read on the date below._

- **Pattern:** A person signs out on a device that keeps a copy of their account's work. Whether anything is asked, and what leaves the device.
- **Sources:** six, read on the date below. The products agree that the account's work leaves the device at sign-out and differ on whether they ask. tldraw.com, a browser editor like the studio, asks nothing and then deletes the account's data kept in the browser, since 2026-09-22, because keeping it leaked one person's files to the next on a shared computer. Apple removes the account's data unless the person chooses to keep a copy, and warns about data not yet synced. Figma asks only while changes made offline are not yet sent. Google Drive for desktop removes offline files when the account is disconnected. Scrivener asks whether to delete the synced projects or keep copies; Notion asks nothing. The record follows tldraw, the product of the studio's shape, with Figma's question for changes not yet sent, which the studio already copies.
  - tldraw.com, its own source at github.com/tldraw/tldraw, `main`: `apps/dotcom/client/src/tla/components/menu-items/menu-items.tsx` (`SignOutMenuItem`), `tla/app/TldrawApp.ts` (`deleteLocalData()`: "Drops this user's Zero replica from IndexedDB. Zero keeps synced data on disk across sign-out so the next sign-in is fast, which leaks the previous user's files on shared machines."), and the maintainers' pull request #10882, "fix(dotcom): delete the local Zero replica on sign out"
  - Apple Support, "Sign out of your Apple Account and iCloud on your devices": https://support.apple.com/en-us/104958 ("Your iCloud data will be removed from your device unless you choose to keep a copy of that data when prompted."; "Choose Erase this [Device] or Sign Out But Don't Erase."; "If you chose Sign Out But Don't Erase, tap Confirm and Sign Out."; on a Mac, "Then click Keep a Copy.")
  - Apple Support, "What happens after you choose Sign Out But Don't Erase": https://support.apple.com/en-us/122682 ("In some cases, you might get a warning that data that hasn't yet synced with iCloud will be removed from the device if you choose Sign Out But Don't Erase.")
  - Figma Help, "What can I do offline in Figma?": https://help.figma.com/hc/en-us/articles/360040328553 ("Figma will give you the option to discard your changes if your try to close a tab, quit Figma, or log out of your account."); its question's words are `working-offline-on-a-shared-item.md` rows 24 to 28
  - Google Drive Help, "Use Google Drive files offline": https://support.google.com/drive/answer/2375012 ("If you disconnect your Google Drive account, offline streamed files are removed. Mirrored files remain.")
  - Scrivener, "Changing your Dropbox sync folder": https://scrivener.tenderapp.com/help/kb/ios/changing-your-dropbox-sync-folder ("You will be asked whether you want to delete any projects you currently have synced with Dropbox from the device or to keep copies of them locally.")
- **Date:** 2026-09-26

## Elements

_Row 1 is the account menu's item; rows 2 to 5 are Apple's choices at sign-out. Figma's question, when changes wait, is `working-offline-on-a-shared-item.md` rows 24 to 28 and is not repeated here._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Sign out | Signs out; asks nothing when every change is sent (tldraw, Google; Figma "Log out"). The account menu's own row is `account-menu.md` row 7. |
| 2 | button | Sign Out But Don't Erase | Signs out and leaves most of the account's data on the device (Apple, iPhone). |
| 3 | button | Erase this [Device] | Signs out and erases the device (Apple, iPhone). |
| 4 | button | Confirm and Sign Out | Confirms row 2 (Apple, iPhone). |
| 5 | button | Keep a Copy | Keeps a copy on the Mac of the data the person ticked, then signs out (Apple, Mac). |

## Steps

1. The person presses Sign out (row 1).
2. Changes not yet sent: Figma asks first, with `working-offline-on-a-shared-item.md` rows 24 to 28; Apple warns that data not yet synced will be removed. Every change sent: tldraw, Google and Figma ask nothing.
3. The account's work leaves the device. tldraw deletes the account's data kept in the browser once the person is signed out; Apple removes the iCloud data "unless you choose to keep a copy" (rows 2 to 5); Drive for desktop removes offline files; Scrivener asks whether to delete the synced projects or keep copies.
4. What the person made signed out, apart from the account, stays: tldraw's signed-out board, which is empty when its work already moved to the account (`moving-work-to-the-account.md` step 3).
5. The next person to sign in on the device sees only their own work. Signing in again brings the account's work back from the server.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 to 5 | — | Not shown: the studio asks nothing when every change is sent, as tldraw. The account's projects are on the server and come back at the next sign-in, and a copy left on the device could be read by the next person on a shared computer | ADR 0248 point 8 |
| Step 3 | Every copy of the account's projects leaves this browser, with what the studio kept for each (the document it was last on, and the takes and cuts of its documents), once the person is signed out, and after the account is deleted. The other tabs of this browser sign out with it | tldraw deletes the account's data in the browser; the studio's copies of a person's projects are that data. tldraw's other tabs drop theirs "once Clerk propagates sign-out" | ADR 0248 points 8 and 10 |
