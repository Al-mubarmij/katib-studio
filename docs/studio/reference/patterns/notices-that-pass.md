# Notices that pass

**Provenance:** Opus 5.5 · subagent · 2026-09-25

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the toasts audit of 2026-09-25 (`notices-audit-2026-09-25.md`). The owner, that day: "toasts behave weirdly and don't vanish, they seem very invented as well"._

_How the sources are used here: the Words column and the example messages are the sources' own UI words, copied exactly. The guidance around them is given in plain words with its source named, not copied sentence by sentence, because most of these pages are someone else's copyrighted prose. The pages as read are kept beside this file in the pass's scratchpad (`sources/`)._

- **Pattern:** A short message at the bottom of the window that says what the person just did, offers at most one way to take it back or go to what it made, and goes away by itself.
- **Sources:** fourteen, read on the date below. The record follows Material Design 3's snackbar, the form the studio's toast already has (dark, at the bottom, one line, an Undo) and the form Google's own products use (Gmail, Drive). Carbon, Atlassian, Adobe's React Spectrum and Radix are cross-checks; GOV.UK and WCAG decide what must not be a passing message.
  - Material Design 3, "Snackbar" (Overview, Specs, Guidelines and Accessibility tabs): https://m3.material.io/components/snackbar/guidelines and https://m3.material.io/components/snackbar/accessibility. The pages draw in the browser, so they were read from the site's own content file, https://m3.material.io/_dsm/content/m3/2026-09-23_06-10-05/26cf2750-80f7-43f8-a155-834aa01276df.json (page updated 2026-07-28). What it says: a snackbar reports a process the app did or will do, near the bottom, and does not interrupt; only one shows at a time, one after another, never stacked, and one with newer information may replace an older one; one action at most, and an "Undo" lets people amend a choice; a separate Dismiss action is not needed; a snackbar must not be the only way to a core task; without an action it may go after 4 to 10 seconds, but on the web only with inline feedback as well; with an action it stays until the person acts or dismisses it; announce it politely, never move focus to it, never trap focus; give a documented key to reach one with an action; Esc dismisses it while focused, Tab moves inside it; keep the text to one line where possible (two on a phone), no icon, no bold text or inline links (use a button instead); an opaque rectangular container with a shadow, the action in a colour of its own, not the text's colour, never a filled or raised button; on wide screens left-aligned or centred, always in the same spot, never flush to an edge, clear of navigation and docked bars, never fully covering the element that has focus; a line of 40 to 60 characters is ideal.
  - Material Components for Android, "Snackbar": https://raw.githubusercontent.com/material-components/material-components-android/master/docs/components/Snackbar.md (the parts: container, supporting text, optional action, optional close button; an action can undo what was just done or retry what failed; showing a new snackbar dismisses the one before; an "indefinite" length keeps one until it is dismissed or replaced).
  - IBM Carbon, "Notifications" pattern: https://carbondesignsystem.com/patterns/notification-pattern/ (source: https://raw.githubusercontent.com/carbon-design-system/carbon-website/main/src/pages/patterns/notification-pattern/index.mdx). Toasts are short, timed, top right, best for messages from the system rather than one part of the page; several stack, newest on top; one action, of two words or fewer; a toast with an action stays until dismissed; a message about the task in hand belongs in the part of the page the person is working in; timed notifications are not for critical messages.
  - IBM Carbon, "Notification" component, Usage, Style and Accessibility: https://carbondesignsystem.com/components/notification/usage/ (source: https://raw.githubusercontent.com/carbon-design-system/carbon-website/main/src/pages/components/notification/usage.mdx, `style.mdx`, `accessibility.mdx`). A toast persists by default and can be set to go after five seconds; it has a close button; because it can go, the person must be able to find it again elsewhere; two lines of text at most; a fixed width of 288 px, text at 14 px, a close button 48 px square; closed with its "x", or Esc; the roles alert, log or status for a notification with nothing to do.
  - Atlassian Design System, "Flag", Usage, Examples and Code: https://atlassian.design/components/flag/usage, https://atlassian.design/components/flag/examples, https://atlassian.design/components/flag/code. Flags sit bottom left over the content; several stack, newest on top; never auto-dismiss a critical warning or error; loss of data or of a function belongs in a banner; above any open modal; after something is created, offer to view it; auto-dismiss is 8 seconds by default, and 8 seconds is the suggested minimum. Example words: "View task"; the error flag "We're having trouble connecting" with "Try again".
  - Atlassian's code, `@atlaskit/flag` 19.0.0, as published: https://unpkg.com/@atlaskit/flag@19.0.0/dist/esm/auto-dismiss-flag.js, `flag-group.js`, `internal/dismiss-button.js`. The timer stops while the pointer is over the flag or focus is in it and starts again when they leave; only the first flag of a group can be dismissed, and flags past the second (past the third under a newer style flag in the code) are hidden; the close button's name is "Dismiss".
  - GOV.UK Design System, "Notification banner": https://design-system.service.gov.uk/components/notification-banner/. GOV.UK has no toast. It tells the person the outcome of what they just did in a banner at the top of the page, before the heading, the width of the content; one banner per page; used sparingly, because people miss them; information about the thing the person is doing goes in the page itself; validation errors go in an error message and error summary, never a banner; a success banner goes when the person moves to a new page. Its words give no rule against toasts: no words given. Its own research list still asks whether people should be able to dismiss a notification.
  - W3C, Understanding WCAG 2.2, 2.2.1 Timing Adjustable: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html. A message that goes by itself sets no time limit when the person can learn the same thing, or do the same thing, another way; its example is a toast about new email that goes after 5 seconds while the inbox still shows the mail. If there is no other way, the message must meet the criterion (turn off, adjust ten times, or warn and extend).
  - W3C, Understanding WCAG 2.2, 2.2.4 Interruptions: https://www.w3.org/WAI/WCAG22/Understanding/interruptions.html. Updates can be put off or turned off, except emergencies, which include data loss and loss of connection.
  - W3C, Understanding WCAG 2.2, 4.1.3 Status Messages: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html. A message about the result of an action, a wait, progress or an error is announced by assistive technology without taking focus; its examples include a pop-up reading "Saved in 'Wedding' album".
  - MDN, "ARIA live regions": https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions. A live region must exist, empty, before its content changes; the most reliable way is to have it in the page from the start.
  - Adobe React Spectrum, "Toast": https://react-spectrum.adobe.com/react-spectrum/Toast.html. Bottom centre by default; a timeout of at least 5 seconds; a toast with an action never auto-dismisses; timers pause while the toast is hovered or focused; the region is a landmark named "Notifications", reached with F6; the layout flips for right-to-left languages such as Arabic.
  - Radix Primitives, "Toast": https://www.radix-ui.com/primitives/docs/components/toast. Closes itself after 5000 ms by default; the timer pauses on hover, on focus and when the window loses focus; F8 jumps to the region, whose name is "Notifications ({hotkey})"; an action must be safe to ignore, so no one is held to a time limit.
  - Google's help pages, for Google Docs' own behaviour. Docs Editors Help, "Delete a document, spreadsheet, presentation, or video": https://support.google.com/docs/answer/6023494 (File, then "Move to trash"; the page names no message after it: no words given). Drive Help, "Let Gemini organize your files": https://support.google.com/drive/answer/16671865 (after a move, an Undo in the confirmation message at the bottom of the screen, and the same with ctrl + z or command + z). Gmail Help, "Send or unsend Gmail messages": https://support.google.com/mail/answer/2819488 (bottom left, "Message sent" with "Undo" or "View message"; the undo window can be set to 5, 10, 20 or 30 seconds).
  - **Where they differ, and which this record follows.** _Where:_ M3 bottom, left or centre; Gmail and Atlassian bottom left; Carbon top right; React Spectrum bottom centre. The record follows M3, centred, the studio's current place and Spectrum's default. _How many:_ M3 and Android show one and let a newer replace it; Carbon, Atlassian and React Spectrum stack. The record follows M3: Carbon's and Atlassian's stacks are cards with titles and icons, paired with a notification panel or a flag group, which the studio does not have. _The clock with an action:_ M3, Carbon and React Spectrum keep a toast with an action on screen until the person acts or dismisses it; Gmail's and Drive's Undo, Radix and WCAG's note let it go when the same act is reachable another way. The record follows the second wherever another way exists, because M3 itself says a snackbar must not be the only way to a task, and on the owner's words of 2026-09-25 that the studio's toasts "don't vanish". Where no other way exists, it follows M3. _How long:_ M3 4 to 10 seconds, Atlassian 8 by default and at least 8, React Spectrum at least 5, Carbon and Radix 5. The record takes 10 seconds, inside every range and the studio's current window. _What stops the clock:_ Atlassian's code, React Spectrum and Radix (pointer, focus; Radix also the window losing focus); M3 and Carbon say nothing. _Focus:_ M3 never moves focus to a snackbar; Carbon's actionable notification takes and holds focus. The record follows M3 and WCAG 4.1.3. _The close button's name:_ Atlassian "Dismiss", Carbon a close "x", Radix a Close part; the record follows Atlassian, the word the studio's offline record already uses for Figma's and Docs' notices (`working-offline-on-a-shared-item.md` rows 14, 38, 40).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The toast. One container at the bottom of the window, in front of the content, centred, always in the same spot (M3), clear of the status bar and other docked bars along the bottom edge (M3 nudges it up past them), above any open dialog (Atlassian). Opaque, in the inverse surface colour (dark on a light page), with a shadow; a rectangle with rounded corners, not reshaped (M3). Wide enough for its line, which is best at 40 to 60 characters (M3); Carbon fixes its toast at 288 px with 14 px text. |
| 2 | text | [what happened] | One short line about the act just done, in the words of the thing acted on: "Email archived", "Saved in Vacation album", "Email marked as read" (M3), "Message sent" (Gmail). One line where it fits, two at most (M3, Carbon); no icon, no bold, no link inside it (M3). |
| 3 | button | Undo | The one action after an act that can be taken back (M3's example beside "Email archived"; Gmail; Drive). Pressing it reverses the act and closes the toast. |
| 4 | button | Try again | The one action after an act that failed and can simply be run again (Atlassian's error flag; Android: an action can retry what failed). |
| 5 | button | View [item] | The one action after an act that made or moved something, to go to it: "View task" (Atlassian, whose guidance is to offer a view of what was just created), "View message" (Gmail). |
| 6 | button | Dismiss | At the end of the toast: an icon button, named Dismiss (Atlassian's close button; M3 and Android: an optional close button; Carbon: the close "x"). Closes the toast; Esc does the same while focus is in it (M3, Carbon). |
| 7 | other control | Notifications | The region the toast appears in: a landmark by this name (React Spectrum; Radix "Notifications ({hotkey})"), there from the page's first render so what arrives in it is announced (MDN), politely (M3, WCAG 4.1.3). A key documented in Help moves focus into it when a toast has an action (M3; React Spectrum F6; Radix F8). |

Rows 3, 4 and 5 are alternatives: a toast carries one of them or none (M3: a single action; Carbon: one action per notification). Gmail's "Undo" beside "View message", and Atlassian's two links, are the exceptions the record does not follow.

## Steps

1. The person does something the studio can report in a line: moves a document to the Trash, removes a section, copies a link. The toast appears (row 1) with row 2 and, when there is one, rows 3, 4 or 5, and row 6. Focus stays where it was; the words are announced once, politely (M3; WCAG 4.1.3). The change itself is also visible where it happened, in the list or on the page, so the toast is never the only sign of it (M3's web rule).
2. Something else happens while a toast shows. The new toast replaces the old one; toasts are never stacked and never shown side by side (M3; Android). An Undo that is replaced stays reachable by Edit, then Undo, or by the Trash or tray that holds the item (step 4).
3. The toast goes by itself 10 seconds after it appears (inside M3's 4 to 10, Atlassian's 8 or more, Spectrum's 5 or more). The clock stops while the pointer is over the toast or focus is in it, and starts again when they leave (Atlassian's code; React Spectrum; Radix); Atlassian's code starts it again from the full time. It also stops while the window does not have focus (Radix), so a message that arrives while the person is in another tab or window is still there when they come back.
4. A toast with an action goes on the same clock when the same act is reachable another way: an Undo that Edit, then Undo, or ⌘Z also performs (Drive), a document the Trash can restore, a place the project tree also opens (WCAG 2.2.1's note; Radix: an action safe to ignore; M3: never the only way to a task). A toast whose action has no other way stays until the person presses it or row 6 (M3, Carbon, React Spectrum; WCAG 2.2.1).
5. The person presses the action. It runs and the toast closes (M3: it stays only until the person acts). The person presses row 6, or Esc with focus in the toast: it closes. Tab moves between the action and row 6 (M3, Carbon). When focus leaves the toast it returns to where it was before, or to the next sensible place if that is gone (M3).
6. Something fails. A failure is not a passing toast (Atlassian: never auto-dismiss an error; Carbon: timed notifications are not for critical messages; WCAG 2.2.4: data loss and loss of connection are emergencies). Where it goes depends on what failed:
   - a field or a form in a dialog: an error message beside the field, in the dialog (GOV.UK's error message and error summary; Carbon: in the part of the page the person is working in);
   - an act that risks the person's work, or a function they rely on stopping (a save that failed, storage full, backups paused): a banner that stays until the problem is solved (Atlassian: loss of data or function belongs in a banner; Carbon: a banner stays until dismissed; GOV.UK: one banner, above the page's content). A passing toast never covers or replaces it;
   - an act with no field that did not happen (a menu command failed): a toast that does not go by itself, with row 6 and, when running it again may work, row 4 (Atlassian's error flag);
   - a failure of the service itself: `a-problem-with-the-service.md`.
   A command that cannot run yet (nothing is selected) is not a failure and shows no message at all: the command is greyed and says why (the studio's rule, ADR 0047).
7. The same message would come again and again. It is said once (Carbon: do not send the same notification again if the person has not acted on it); messages that come often are shortest (Atlassian).
8. The studio's interface runs right to left. The toast's layout mirrors: the text at the start, the action and row 6 at the end (React Spectrum flips it for Arabic; M3 speaks of leading and trailing edges). A centred toast stays centred. A document title inside row 2 keeps its own direction.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 7 | — | The region has no name. M3 names none, and "Notifications" is already the Account window's word for one of its sections (ADR 0039: one word, one thing). The key is Radix's F8, and Help says so. | The main session, 2026-09-25 (the toasts brief's open points) |
| 3 to 5 | Reload to update | The one action on ADR 0113's notice that a new version is ready. It stays, because nothing else reloads the page for the writer (step 4). The studio's words are kept: no source in this pass gave words for it; Atlassian's flag for a new version says "Refresh to see the changes." as text, with no button. | ADR 0113; the main session, 2026-09-25 |
| 3 to 5 | Reconnect backup folder | The next step on the banner "Backups are paused…" (step 6), which is none of Undo, Try again or View. ADR 0115's own words for the act are kept. No source in this pass gave words for it, and Carbon asks for two words or fewer. | ADR 0115; ADR 0237 C-4 |
| 3 to 5 | Download a copy | The next step on the banner for a browser that cannot keep a backup folder (step 6): the File menu's own name for the act (ADR 0115), kept. No source in this pass gave words for it. | ADR 0115; ADR 0237 C-4 |
| step 3, on a phone | — | Only a pointer that can rest on the toast stops its clock. A phone (`(hover: none)`) has none: a finger is over nothing once it lifts, so a toast that appears under the last tap still goes after its ten seconds (the phone design's §3.11, "Gone after 10 seconds"). Focus in it still holds it. | ADR 0247 P2G |

Every other choice above is one a source makes, and the record says which source it follows where they differ.

## The studio's messages

Every message the studio shows, as ADR 0237 C-4 left it: its words, with each value put in at run time in [brackets]; its form; the act that raises it; and where. The forms are the record's: a toast that passes on the clock (step 3), with Undo or View [item] where it has one (step 4); a toast that stays until it is dismissed or acted on (steps 4 and 6); a toast that stays until its job is done; and a banner that stays until its problem is solved (step 6). Messages recorded elsewhere are not repeated here: the offline notices are in `working-offline-on-a-shared-item.md` rows 37 to 41, and "Your profile has been updated." is in `account-settings.md` row 9. `precedents.test.ts` fails on a message whose words are in no record.

| Words | Form | Act | Where |
|---|---|---|---|
| Sorry, your changes could not be saved. | banner with Try again | Save, when the save fails | `StudioProvider.tsx`, `save` |
| Sorry, this browser's storage for Katib Studio is full, so this change did not save. Your work is still here. Use File > "Download a copy (.ktb)…" to protect it, then free up space or try a different browser. | banner with Try again (Save); banner (a change to the project) | Save, or a change to the project, with the browser's storage full | `StudioProvider.tsx`, `save`, `writeProject` |
| Sorry, this browser's storage for Katib Studio is full, so this change did not save. Your work is still here. Use File > "Download a copy (.ktb)…" to protect it, then free up space or try a different browser. | stays | Keeping a material's file (adding one, or a new version) with the browser's storage full; nothing is added (ADR 0244 §1; the save's sentence for the same failure) | `StudioProvider.tsx`, `materialFileSeam.keepFailed` |
| Sorry, your changes could not be saved. | stays | The same, when the file could not be kept for another reason (the save's sentence) | `StudioProvider.tsx`, `materialFileSeam.keepFailed` |
| That file could not be read. It takes .txt, Markdown and Word (.docx) files. | stays | Filling the Brief from a file the studio cannot read (ADR 0182); the brief's own sentence for a file it cannot read (`an-attached-file-in-a-list.md` row 14). Since MB-3, a material's file is always kept, in a shared project too, so this no longer stops adding one | `StudioProvider.tsx`, `importProjectBrief` |
| Sorry, that change to the project could not be saved. | banner | A change to the project (its brief, its terms, its order) that does not write | `StudioProvider.tsx`, `writeProject` |
| Could not [add a Project copy / close this document / move this document to Trash / open another document / save a Project copy / start a new document / start the new document] because your visible changes could not be protected. Your work is still here. | banner | An act that would hide what is on screen, when its safety copy fails | `StudioProvider.tsx`, `protectVisibleWork` |
| The new name is still on screen, but it could not be protected yet. | banner | Renaming the open document, when its safety copy fails | `StudioProvider.tsx`, `renameDocument` |
| Backups are paused until you reconnect “[folder]”. | banner with Reconnect backup folder | Opening the studio when the backup folder needs its permission again | `StudioProvider.tsx`, the backup folder's check at start |
| This browser can’t keep an automatic backup folder. Use File > "Download a copy (.ktb)…" now and then to keep a safety copy outside the browser. | banner with Download a copy | Save, in a browser with no backup folder, when no recent copy exists | `StudioProvider.tsx`, `runBackupAfterSave` |
| A new version of Katib Studio is ready. | stays with Reload to update | A new version reaching the page (ADR 0113); or reading the library or the projects in a tab whose studio is older than the browser's database, because another tab runs a newer one (L13) | `StudioProvider.tsx`, `onNeedRefresh`; `loadFailure.ts` |
| Sorry, your documents could not be loaded. | stays with Try again | Reading the library, when the read still fails after the studio has opened the browser's database again (L13). Nothing is said when the browser refuses the site its storage: trying again cannot help | `StudioProvider.tsx`, `refreshLibrary`; `loadFailure.ts` |
| Sorry, your projects could not be loaded. | stays with Try again | Reading the projects, on the same terms | `StudioProvider.tsx`, `refreshProjects`; `loadFailure.ts` |
| Katib Studio is open in another tab. Close the other tabs, then try again. | stays with Try again | Reading the library or the projects while another tab's older studio holds the browser's database (L13). The studio's words: Firestore's message for the same state tells the person to close the other tabs and reload, and tldraw's says the same (`research/a-failed-or-dropped-indexeddb-connection.md` 2.3); no source gave words a writer reads | `loadFailure.ts` |
| Sorry, your documents could not be searched. | stays | Search, in the Library | `StudioProvider.tsx`, `searchLibrary` |
| Sorry, a new document could not be created. | stays | New document | `StudioProvider.tsx`, `createDocument` |
| “[title]” is now its own document in this project. | toast with View document | Make a Short its own document | `StudioProvider.tsx`, `promoteShort` |
| View document | the action on the line above (row 5) | Goes to the new document | `StudioProvider.tsx`, `promoteShort` |
| Sorry, that Short could not be made into a document. | stays | The same, when it fails | `StudioProvider.tsx`, `promoteShort` |
| Started from “[title]”. | toast | A new document from this one | `StudioProvider.tsx`, `newFromScript` |
| Sorry, a [format] could not be made from this document. | stays | The same, when it fails | `StudioProvider.tsx`, `newFromScript` |
| Sorry, that document could not be opened. | stays | Opening a document that is gone or does not read | `StudioProvider.tsx`, `openDocument` |
| Moved "[title]" to Trash | toast with Undo | Move a document or a project to Trash | `StudioProvider.tsx`, `deleteDocument`, `deleteProject` |
| Moved "[title]" and [its document / its n documents] to Trash | toast with Undo | Move a project that holds documents to Trash | `StudioProvider.tsx`, `deleteProject` |
| Sorry, that document could not be moved to Trash. Your work was kept. | stays | Move a document to Trash, when it fails | `StudioProvider.tsx`, `deleteDocument` |
| Sorry, that project could not be moved to Trash. Your work was kept. | stays | Move a project to Trash, when it fails | `StudioProvider.tsx`, `deleteProject` |
| Restored from Trash. | toast | Restore, in the Trash | `StudioProvider.tsx`, `restoreDocument`, `restoreProject` |
| Sorry, that document could not be restored. It remains in Trash. | stays | The same, when it fails | `StudioProvider.tsx`, `restoreDocument` |
| Sorry, that project could not be restored. It remains in Trash. | stays | The same, when it fails | `StudioProvider.tsx`, `restoreProject` |
| Sorry, that document could not be erased. It remains in Trash. | stays | Delete forever, when it fails | `StudioProvider.tsx`, `eraseDocumentPermanently` |
| Sorry, that project could not be erased. It remains in Trash. | stays | The same, for a project | `StudioProvider.tsx`, `eraseProjectPermanently` |
| Sorry, that document could not be renamed. | stays | Renaming a document | `StudioProvider.tsx`, `renameDocument` |
| Sorry, that project could not be created. | stays | New project | `StudioProvider.tsx`, `createProject` |
| Sorry, that project could not be renamed. | stays | Renaming or naming a project | `StudioProvider.tsx`, `renameProject`, `nameProject` |
| Sorry, your project could not be exported. | stays | File > Download a copy (.ktb)… | `StudioProvider.tsx`, `exportProject` |
| Sorry, that file could not be made. | stays | File > Export | `StudioProvider.tsx`, `exportActiveDocument` |
| Sorry, this browser could not open its print dialog. | stays | Export as PDF | `StudioProvider.tsx`, `exportActiveDocument` |
| Preparing the Word file… | stays until the file is made | Export as Word, while the file is made | `StudioProvider.tsx`, `exportActiveDocument` |
| Sorry, the Word file could not be made. | stays | The same, when it fails | `StudioProvider.tsx`, `exportActiveDocument` |
| Sorry, this project could not be backed up. | stays | File > Back up now, with no folder to write to | `StudioProvider.tsx`, `backupNow` |
| Backed up to “[folder]”. | toast | File > Back up now | `StudioProvider.tsx`, `backupNow` |
| Sorry, this backup failed — [the error's own message] | stays | The same, when the write fails | `StudioProvider.tsx`, `backupNow` |
| Imported [n] document[s][ into n new project(s)]. | toast | Add a Project copy | `StudioProvider.tsx`, `importProject` |
| That file had no documents to import. | toast | The same, with an empty file | `StudioProvider.tsx`, `importProject` |
| Sorry, that file could not be imported. | stays | The same, when it fails; the importer's own message instead when the file is not a valid copy | `StudioProvider.tsx`, `importProject` |
| Sorry, that could not be changed. | stays | Changing a step of the sequence | `StudioProvider.tsx`, `setSequenceStep` |
| Sorry, that word could not be changed. | stays | Change a name or term everywhere | `StudioProvider.tsx`, `renameTermEverywhere` |
| One document could not be saved with the new word. | stays | The same, when one document does not save | `StudioProvider.tsx`, `renameTermEverywhere` |
| [n] documents could not be saved with the new word. | stays | The same, when several do not save | `StudioProvider.tsx`, `renameTermEverywhere` |
| Sorry, that keyword could not be changed. | stays | Change a keyword everywhere | `StudioProvider.tsx`, `renameKeywordEverywhere` |
| One document could not be saved with the new keyword. | stays | The same, when one document does not save | `StudioProvider.tsx`, `renameKeywordEverywhere` |
| [n] documents could not be saved with the new keyword. | stays | The same, when several do not save | `StudioProvider.tsx`, `renameKeywordEverywhere` |
| That line is already saved. | toast | Edit > Save this line, for a line already kept | `StudioProvider.tsx`, `saveLine` |
| Line saved. | toast | Edit > Save this line | `StudioProvider.tsx`, `saveLine` |
| Line forgotten. | stays with Undo | Forget, in Craft > Memory; nothing else brings the line back (step 4) | `StudioProvider.tsx`, `forgetSavedLine` |
| Marked as a setup. | toast | Mark as setup | `StudioProvider.tsx`, `markPromiseSetup` |
| Payoff marked. | toast | Payoff here, in this document or from another | `StudioProvider.tsx`, `markPromisePayoff`, `keepPromiseFromElsewhere` |
| Comment added to the selected words. | toast | Add comment | `StudioProvider.tsx`, `addRangeComment` |
| Added [duration] Held Beat to Section [title]. | toast | Add a Held Beat | `StudioProvider.tsx`, `addHeldBeat` |
| Edited Held Beat in Section [title] to [duration]. | toast | Change a Held Beat | `StudioProvider.tsx`, `editHeldBeat` |
| Reordered [duration] Held Beat in Section [title]. | toast | Move a Held Beat | `StudioProvider.tsx`, `reorderHeldBeat` |
| Removed [duration] Held Beat from Section [title]. | toast | Remove a Held Beat | `StudioProvider.tsx`, `removeHeldBeat` |
| Section and its attached records moved to Cuts. | toast with Undo | Remove a section | `StudioProvider.tsx`, `removeSection` |
| This Section was not removed because its Cut records could not be preserved. | stays | The same, when the Cut cannot be kept | `StudioProvider.tsx`, `removeSection` |
| Section and its attached records restored from Cuts. | toast | Undo on the removal, or Restore in the Cuts tray | `StudioProvider.tsx`, `restoreSection`, `restoreCut` |
| This Cut was not restored because its Held Beat identities conflict. | stays | The same, when a Held Beat it holds is already in the document | `StudioProvider.tsx`, `restoreSection`, `restoreCut` |
| This Cut was not restored because its comment identities conflict. | stays | The same, when a comment it holds is already in the document | `StudioProvider.tsx`, `restoreSection`, `restoreCut` |
| This Cut was not restored because its breath-mark identities conflict. | stays | The same, when a breath mark it holds is already in the document | `StudioProvider.tsx`, `restoreSection`, `restoreCut` |
| This Cut was not restored because its source-link identities conflict. | stays | The same, when a source link it holds is already in the document | `StudioProvider.tsx`, `restoreSection`, `restoreCut` |
| This Cut was not restored because its passage-link identities conflict. | stays | The same, when a passage link it holds is already in the document | `StudioProvider.tsx`, `restoreSection`, `restoreCut` |
| This Cut was not restored because its deliverable identities conflict. | stays | The same, when a deliverable it holds is already in the document | `StudioProvider.tsx`, `restoreSection` |
| This Cut was not restored because its Section identity already exists. | stays | Restore in the Cuts tray, for a section already back | `StudioProvider.tsx`, `restoreCut` |
| This Cut remains in the tray because its restore could not be verified. | stays | Restoring a Cut that does not check out | `StudioProvider.tsx`, `restoreSection`, `restoreCut` |
| Undo was stopped because the Cuts tray could not be preserved. | stays | Edit > Undo or Redo over a removal | `StudioProvider.tsx`, `stepTo` |
| This Material was not edited because its Cut links could not be preserved. | stays | Editing a Material that a Cut links to | `StudioProvider.tsx`, `editMaterial` |
| This Material was not removed because its Cut links could not be preserved. | stays | Removing a Material that a Cut links to, when the Cuts tray cannot be rewritten (ADR 0244 §6; the edit's sentence above, for the same failure) | `StudioProvider.tsx`, `removeMaterial` |
| Linked to source: [title] | toast | Pasting words copied from a Material | `StudioProvider.tsx`, `capturePaste` |
| Link recorded; source not checked. | toast | Link a passage to its source | `StudioProvider.tsx`, `linkMaterialPassage` |
| Inserted into [section], linked to [material]. | toast | Insert a passage from a source | `StudioProvider.tsx`, `insertMaterialPassage` |
| Link reattached; source not checked. | toast | Reattach a link | `StudioProvider.tsx`, `reattachMaterialPassage` |
| Restore was stopped because a retained Cut refers to source Material that is not present in that snapshot. The current document and Cuts were kept. | stays | Restore, in Version history | `StudioProvider.tsx`, `restoreDocumentWithCuts` |
| Restore was stopped because conflicting Cuts could not be safely removed. The current document and Cuts were kept. | stays | The same | `StudioProvider.tsx`, `restoreDocumentWithCuts` |
| Named [name]. | toast | Name this draft, in Version history | `StudioProvider.tsx`, `lockDraft` |
| That section is gone, so it wasn't moved. | stays | A move in a shared project that the server refused, the section being gone | `StudioProvider.tsx`, `refusalText` |
| That change is too large to save to the project. | stays | A change in a shared project too large for the server | `StudioProvider.tsx`, `refusalText` |
| [n comments, … and n source links] lost [its / their] place — see [Comments / Findings / Comments and Findings] | toast | An edit that takes away the words a record was anchored to; a comment stays in the Comments tab with its quoted words (`comments-in-a-document.md`, Differences row 6), every other kind is a row of Findings | `detachedRecords.ts`, `newlyDetachedMessage` |
| 1 take lost its place — its text is kept in Takes for this document. | toast | Save, when a take's section cannot be found | `takesStore.ts`, `lostTakesMessage` |
| [n] takes lost their place — their text is kept in Takes for this document. | toast | The same, for several | `takesStore.ts`, `lostTakesMessage` |
| Added under Deliverables > [Quote cards / On-screen text / Shot list]. | toast with View [item] | Add quote card, Add on-screen text, Add to shot list | `EditorPage.tsx`, `startScreenNote`, `startShotRow` |
| Kept as-is. | toast with View [Translations] | Keep as-is (do not translate) | `EditorPage.tsx`, `startDoNotTranslate` |
| Pronunciation added. | toast with View [Pronunciation] | Add pronunciation | `EditorPage.tsx`, `startPronunciation` |
| Breath mark added. | toast | Add breath mark | `EditorPage.tsx`, `startBreathMark` |
| Removed the diacritics in [one place / n places]. | toast | Remove diacritics | `commandFacts.ts`, `arabicOperationDone` |
| Removed the tatweel in [one place / n places]. | toast | Remove tatweel | `commandFacts.ts`, `arabicOperationDone` |
| Restored ordinary letters in [one place / n places]. | toast | Restore ordinary letters | `commandFacts.ts`, `arabicOperationDone` |
| Changed the punctuation in [one place / n places]. | toast | Use Arabic punctuation | `commandFacts.ts`, `arabicOperationDone` |
| Changed [one number / n numbers] to Arabic-Indic digits. | toast | Arabic-Indic digits | `commandFacts.ts`, `arabicOperationDone` |
| Changed [one number / n numbers] to Western digits. | toast | Western digits | `commandFacts.ts`, `arabicOperationDone` |
| Changed [one place / n places]. | toast | Any other of these | `commandFacts.ts`, `arabicOperationDone` |
| No diacritics to remove. | toast | Remove diacritics, with none there | `commandFacts.ts`, `arabicOperationFoundNothing` |
| No tatweel to remove. | toast | Remove tatweel, with none there | `commandFacts.ts`, `arabicOperationFoundNothing` |
| No shaped letters to restore. | toast | Restore ordinary letters, with none there | `commandFacts.ts`, `arabicOperationFoundNothing` |
| The punctuation is already the Arabic form. | toast | Use Arabic punctuation, with nothing to change | `commandFacts.ts`, `arabicOperationFoundNothing` |
| No numbers to change. | toast | Either digits act, with none there | `commandFacts.ts`, `arabicOperationFoundNothing` |
| Nothing to change. | toast | Any other of these | `commandFacts.ts`, `arabicOperationFoundNothing` |
| Those words have changed since the checks ran. Run them again to see where things stand. | toast | A finding's fix or Ignore, after the words moved on | `commandFacts.ts`, `FINDING_MOVED_ON` |
| Added “[word]” to Names and terms. | toast | Add to Names and terms | `commandFacts.ts`, `addedToTerms` |
| “[word]” is already in Names and terms. | toast | The same, for a word already there | `commandFacts.ts`, `alreadyInTerms` |
| Your request to edit was sent. | toast | Send request, after Request edit access | `RolePill.tsx`, `EditorPage.tsx` |
| Suggestions accepted. | toast | Accept all, in Suggested edits | `app/suggesting.tsx` |
| Suggestions rejected. | toast | Reject all, in Suggested edits | `app/suggesting.tsx` |
| This project could not be opened. Try again. | stays | Opening a shared project | `useOpenSharedProject.ts` |
| Shared with [name]. They can comment. | toast | Naming someone in a comment, who can then comment | `MentionField.tsx` |
| Shared with [email]. They can comment once they sign in. | toast | The same, for someone with no account yet | `MentionField.tsx` |
| Link copied. | toast | Copy link, in Share and in Send a page | `ShareWindow.tsx`, `SendPageWindow.tsx`, `copyLink` |
| The link could not be copied. | stays | The same, when it fails | `ShareWindow.tsx`, `SendPageWindow.tsx`, `copyLink` |
| 1 new comment. · [n] new comments. | toast | Send a page, when comments readers left come onto the document | `SendPageWindow.tsx`, `newComments` |
| The project could not be shared. Try again. | stays | Share | `sharingClient.ts`, `createSharedProject` |
| This project is too large to share. | stays | The same, for a project too large | `sharingClient.ts`, `createSharedProject` |
| The people could not be added. Try again. | stays | Adding people, in Share or in a comment | `sharingClient.ts`, `addPeople` |
| [address] is not an email address. | stays | The same, for an address that is not one | `sharingClient.ts`, `addPeople` |
| The role could not be changed. Try again. | stays | Changing someone's role | `sharingClient.ts`, `changeRole`, `changeWaitingRole` |
| Access could not be removed. Try again. | stays | Remove access | `sharingClient.ts`, `removeAccess`, `removeWaiting` |
| General access could not be changed. Try again. | stays | General access | `sharingClient.ts`, `setLinkAccess` |
| The request could not be answered. Try again. | stays | Approve or deny a request | `sharingClient.ts`, `approveRequest`, `declineRequest` |
| The request could not be sent. Try again. | stays | Request access, Request edit access | `sharingClient.ts`, `requestAccess` |
| Ownership could not be transferred. Try again. | stays | Transfer ownership | `sharingClient.ts`, `transferOwnership` |
| The transfer could not be cancelled. Try again. | stays | Cancel the transfer | `sharingClient.ts`, `cancelTransfer` |
| Your answer could not be sent. Try again. | stays | Accept or decline a transfer | `sharingClient.ts`, `answerTransfer` |
| You could not leave the project. Try again. | stays | Leave | `sharingClient.ts`, `leaveProject` |
| The project could not be moved to the Trash. Try again. | stays | Move to trash, for a shared project | `sharingClient.ts`, `trashSharedProject` |
| The project could not be restored. Try again. | stays | Restore, for a shared project | `sharingClient.ts`, `restoreSharedProject` |
| The project could not be deleted. Try again. | stays | Delete forever, for a shared project | `sharingClient.ts`, `deleteSharedProject` |
| The version could not be named. Try again. | stays | Naming a version of a shared document | `sharingClient.ts`, `nameVersion` |
| The version could not be restored. Try again. | stays | Restoring a version of a shared document | `sharingClient.ts`, `restoreVersion` |
| That file could not be shared. Try again. | stays | Adding or replacing a material's file, in a shared project (MB-3) | `sharingClient.ts`, `uploadMaterialFile`; `materialFileActs.ts` |
