# Working offline on a shared item

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-12._

- **Pattern:** A shared item kept on the device and edited without a connection: the status that says where the work is saved, the changes waiting to be sent, the warning before a tab with unsent changes closes, and what shows when the connection is back.
- **Sources:** eleven, read on the date below. The products split on how an item comes to be on the device. Google Docs and Notion ask the person to turn it on, for all files or for one page; Figma and Linear, both of which run in a browser as the studio does, keep unsent changes on the device by themselves, and Figma keeps them "even if you close the tab or browser". The record carries both; the studio's case, a copy each device keeps by itself (ADR 0236 §1 point 2), is Figma's and Linear's. For the status, the one source whose words by the item's name were read on the product's own screenshot is Google's: "Saved to Drive" online and "Saved to this device" offline. Figma shows an icon with a tooltip whose words its help does not give; Notion names its state "Offline"; Linear shows "Syncing" with the number of changes waiting, the one source that counts them. For the warning before a tab closes, the browser shows its own dialog and the page cannot set its words (MDN; Figma: "Figma isn't able to control the message included in this dialog"); Chrome's words are taken from Chromium's source and Firefox's from Firefox's. What shows on reconnecting is Figma's alone: no other source gives words for it.
  - Google Workspace Updates, "New document save status and offline indicator for Docs, Sheets, and Slides", 2020-06-08: https://workspaceupdates.googleblog.com/2020/06/new-save-status-online-offline-google-docs.html, its two images: the status beside the document's name ("Saved to Drive" online, "Saved to this device" offline), and the status panel with the dialog that turns offline on
  - Google Docs Editors Help, "Work on Google Docs, Sheets, & Slides offline": https://support.google.com/docs/answer/6388102 ("At the top, next to the file title, click See document status"; "Click Available offline."; "File, then Make available offline")
  - Google Drive Help, "Use Google Drive files offline": https://support.google.com/drive/answer/2375012 ("If you edit a file offline: Changes are implemented when you're back online. New changes overwrite previous changes. You can find edits in the file's version history.")
  - Figma Help, "What can I do offline in Figma?": https://help.figma.com/hc/en-us/articles/360040328553-What-can-I-do-offline-in-Figma, with its five screenshots ("If you lose your connection to Figma while you're working, an icon will appear in the toolbar."; "There will also be a tooltip to confirm your connection status."; "You'll also see a notification at the bottom of your screen that your file has unsaved changes."; "If you try to close a tab or browser window with offline changes, you may get an alert from your browser. Unfortunately, Figma isn't able to control the message included in this dialog."; "Figma will store your offline changes, even if you receive a 'Changes you made may not be saved' message from your browser.")
  - Notion Help, "Use pages offline": https://www.notion.com/help/use-pages-offline ("Toggle on Available offline."; "While Notion attempts to automatically resolve conflicts (edits made by several people at once) for text-based edits, note that there are still risks associated with conflicts related to non-text edits.")
  - Notion Help, "Everything you need to know about working offline in Notion": https://www.notion.com/help/guides/working-offline-in-notion-everything-you-need-to-know ("Any changes you make offline will save locally and sync automatically the next time your device connects to the internet."; "When you're back online, check the sync indicator to make sure your changes are saved.")
  - Notion Help, "Common Notion errors": https://www.notion.com/help/notion-error-messages ("If you see an error that says 'Offline' or 'Connect to the internet to get started'")
  - Linear Docs, "Get the app", Real time sync and offline: https://linear.app/docs/get-the-app ("You'll start seeing the words 'Syncing' appear next to the workspace name at the top of your sidebar when the app detects that there are a lot of changes waiting to be synced or when sending changes take longer than expected. The number next to it shows how many changes are waiting to be sent.")
  - Chromium, `components/javascript_dialogs_strings.grdp`: https://github.com/chromium/chromium/blob/main/components/javascript_dialogs_strings.grdp (`IDS_BEFOREUNLOAD_MESSAGEBOX_TITLE`, `IDS_BEFOREUNLOAD_MESSAGEBOX_MESSAGE`, `IDS_BEFOREUNLOAD_MESSAGEBOX_OK_BUTTON_LABEL`)
  - Firefox, `dom/locales/en-US/chrome/dom/dom.properties`: https://github.com/mozilla-firefox/firefox/blob/main/dom/locales/en-US/chrome/dom/dom.properties (`OnBeforeUnloadTitle`, `OnBeforeUnloadMessage2`, `OnBeforeUnloadStayButton`, `OnBeforeUnloadLeaveButton`)
  - MDN, "Window: beforeunload event": https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event ("Only show a generic browser-specified string in the displayed dialog. This cannot be controlled by the webpage code.")
- **Date:** 2026-09-25

## Elements

_Rows 1 to 15 keep an item on the device, rows 16 to 20 are the status, rows 21 to 28 the warnings before leaving, rows 29 to 42 the return of the connection. Row 42 was added for S-12b from Figma's "What can I do offline in Figma?", saved 2026-09-25 (under "Sync offline changes")._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | Saved to Drive | Beside the item's name, online: the work is saved to the cloud (Docs). |
| 2 | text | All changes saved to Drive | Heads the status panel that opens from row 1 (Docs). |
| 3 | text | This document is not ready for offline use | In the panel, when the item is not kept on the device (Docs). |
| 4 | text | If you lose internet connectivity, you will not be able to edit this document. To access your documents without internet connectivity, turn on offline sync. | Under row 3 (Docs). |
| 5 | button | Turn on | Starts turning offline on (Docs). |
| 6 | heading | Turn on offline for all files? | Heads the confirmation (Docs). |
| 7 | text | Turn on offline to access files without an Internet connection. | (Docs.) |
| 8 | text | Not recommended on public or shared computers. | (Docs.) |
| 9 | link | Learn more | Opens Docs' help on working offline. |
| 10 | button | Cancel | Closes the confirmation (Docs). |
| 11 | button | Turn on | Turns offline on for every file (Docs). |
| 12 | text | Reload to allow offline editing. | A notice once offline is on (Docs). |
| 13 | link | Reload | Reloads the page (Docs). |
| 14 | button | Dismiss | Closes the notice (Docs). |
| 15 | toggle | Available offline | Keeps one item on the device (Notion, on a page's ••• menu; Docs, on a file's menu on the home screen; Docs' File menu says "Make available offline"). |
| 16 | text | Saved to this device | Beside the item's name, offline: the work is saved on the device (Docs: "saved to the cloud (when online) or to the device (offline)"). |
| 17 | text | Syncing | Beside the workspace's name, when changes are waiting to be sent or are slow to send (Linear). |
| 18 | text | [number] | Next to row 17: how many changes are waiting (Linear). |
| 19 | text | Offline | Notion's word for the state when it cannot be reached. |
| 20 | text | Connect to the internet to get started | Notion's other wording for the same state. |
| 21 | heading | Leave site? | The browser's own warning when a tab with unsent changes is closed or left; the page cannot change it (Chrome; Firefox "Are you sure?"). |
| 22 | text | Changes you made may not be saved. | (Chrome; Firefox "This page is asking you to confirm that you want to leave — information you’ve entered may not be saved.") |
| 23 | button | Leave | Leaves the page (Chrome; Firefox "Leave page", beside "Stay on page"). |
| 24 | heading | Sync your offline changes | Figma's desktop app, when the person logs out with offline changes. |
| 25 | text | Logging out will discard your offline changes. Select “Show changes” to sync them before you log out. | (Figma.) |
| 26 | button | Discard & Log out | Clears the offline changes kept on the device and logs out; this cannot be undone (Figma). |
| 27 | button | Cancel | Keeps the person signed in (Figma). |
| 28 | button | Show changes | Opens the items with offline changes so they sync (Figma). |
| 29 | text | Changes you made to [file name] while offline haven't synced yet. | A banner at the foot of the file list, back online (Figma). |
| 30 | button | Open to sync | Opens the item, which applies the changes (Figma). |
| 31 | button | Later | Closes the banner (Figma). |
| 32 | heading | Sync your offline changes | Heads the list of items with unsent changes, opened from the banner (Figma). |
| 33 | text | There are unsynced changes from when you were offline. Open these files to sync these changes. | (Figma.) |
| 34 | text | [file name] | One row per item with offline changes (Figma). |
| 35 | button | Open to Sync | On each row: opens that item in a new tab and applies its changes (Figma). |
| 36 | button | Later | Closes the list (Figma). |
| 37 | text | Your offline changes were synced | Shown once the item's offline changes are saved (Figma). |
| 38 | button | Dismiss | Closes the notice (Figma). |
| 39 | text | Your offline changes were synced, but there may be conflicts | Shown instead of row 37 when others changed the item meanwhile (Figma). |
| 40 | button | Dismiss | Closes the notice (Figma). |
| 41 | button | Review | Opens the item's version history (Figma). |
| 42 | button | Tap to review | On the banner in the file list: opens the list of rows 32 to 36 (Figma: "If you open Figma in the file browser first, you'll see a blue notification at the bottom of your screen."; "Click Tap to review on the banner to open the offline changes modal."). |

## Steps

1. Online, the status beside the item's name reads row 1; pressing it opens rows 2 to 5 when the item is not yet kept on the device (Docs). Turn on shows rows 6 to 11, then row 12 (Docs). Notion keeps one page with row 15. Figma and Linear need no step: changes not yet sent are kept on the device on their own, Figma's in the browser's own storage (IndexedDB), "even if you close the tab or browser".
2. The connection drops. Docs' status reads row 16. Figma shows an icon in its toolbar with a tooltip, and a notice at the foot of the screen that the file has unsaved changes. Linear shows rows 17 and 18 while changes wait. Only the pages already loaded can be opened in Figma; Docs and Notion open the items kept on the device.
3. The person closes the tab with changes not yet sent. The browser asks, with rows 21 to 23 (Chrome) or Firefox's words; Figma still keeps the changes. Logging out of Figma's desktop app with offline changes shows rows 24 to 28 instead.
4. The connection comes back. The changes are sent without a step (Docs, Notion, Linear). In Figma, a file already open applies them when its tab reloads; from the file list, row 29 offers Open to sync, and Tap to review (row 42) opens rows 32 to 36, which list every file waiting. Figma then shows row 37, or row 39 when others changed the file meanwhile.
5. How the changes join others' work, from the sources: Docs, "New changes overwrite previous changes", with the edits in version history; Figma adds a version before and after applying them, and Review (row 41) opens that history; Notion merges text by itself and warns that other changes can conflict; Linear does not check when a change was made, so offline edits can overwrite a teammate's.
6. Figma keeps offline changes for 30 days (7 in Safari) and says so when older changes cannot be synced.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | All changes saved | "Drive" is Google's store; the studio names no store, the form Figma uses (grounding part A §5, "All changes saved") | ADR 0237 §2 |
| 1 | Saved | The same, for the short form | ADR 0237 §2 |
| 3 to 15 | — | Not shown: the studio keeps each shared project on the device by itself, as Figma and Linear do, so there is no offline to turn on; the status panel holds row 2 alone | ADR 0236 §1 point 2, "Each device keeps a synced copy for offline work" |
| 17, 18 | Syncing [number] | Shown only when a change is slow to send: still not on the server one window after it was due to go, 10 seconds alone and 1 second with someone else in the project. The studio sends typing in batches, so changes wait on purpose, and this device's copy holds them within a second; Linear's other case, "a lot of changes waiting", describes every batch, and would keep the word on screen while the writer types. Until then the footer reads row 1 | ADR 0249 point 2 |
| 25 | Signing out will discard your offline changes. Select “Show changes” to sync them before you sign out. | The studio's account menu says "Sign out", not "Log out" | ADR 0237 C-2, the account menu's "Sign out" (`account-menu.md` row 7) |
| 26 | Discard & Sign out | The same | ADR 0237 C-2, the account menu's "Sign out" (`account-menu.md` row 7) |
| 33 | There are unsynced changes from when you were offline. Open these projects to sync these changes. | The studio's unit is a project, not a file | ADR 0039, one word one thing; the studio's unit is a project and its parts are documents |
| 39 | [name]'s offline changes were synced, but there may be conflicts | Said to the person whose words the returning person's changes took out, with row 41's Review; Figma tells only the one who was offline. Row 39's own words, with whose changes they were in place of "Your"; with no name, "Offline changes were synced, but there may be conflicts" | ADR 0259 point 1 (both people are told); C9-1 |
| 41 | Review | Where the server kept the page before the changes, Review opens Version history on that version and the page as the returning person had it, beside each other; else on the offline version compared with the page as it is now | ADR 0259 point 1; C9-1 |
| 30, 35 | Open to sync | Opens the project in this tab, where every project opens, not in a new tab; row 35 takes row 30's spelling, one act with one name | ADR 0236 §1 point 4, a shared project opens in the same studio; ADR 0039, one word one thing |
