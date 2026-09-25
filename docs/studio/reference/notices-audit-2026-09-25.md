# The studio's passing messages: the audit

**Provenance:** Opus 5.5 · subagent · 2026-09-25

Every place the studio shows a passing message, read in the main checkout on 2026-09-25 (branch `main`; HEAD `41bafb21` at the start and `1f1b5a66` at the end, a docs-only commit from another session, so no code line cited here moved; other sessions' uncommitted record edits were in the tree), measured against `notices-that-pass.md`. Line numbers are the line of the call that raises the message. Read only; nothing was changed, run in a browser or committed.

The owner's words that started it (2026-09-25): "toasts behave weirdly and don't vanish, they seem very invented as well".

In the tables, **Now** says what the message does today: _passes_ means it clears itself after 10 seconds (`NoticeToast.tsx:32`); _stays_ means it stays until the ✕ is pressed (every `error`, and every `sticky: true`, `NoticeToast.tsx:45`). **Record** is what `notices-that-pass.md` says it should be:

- _Toast_: passes on the record's clock (10 s, stopped while the pointer or focus is on it, or the window lacks focus).
- _Toast · Undo_ or _Toast · View_: a toast with that one action, passing, because the same act is reachable another way (record step 4).
- _Toast that stays_: a failure with no field; stays until Dismiss, with "Try again" where a second run may work (record step 6).
- _Inline_: an error or result beside the field or row where the act was made.
- _Banner_: a failure or stopped function that puts the work at risk; stays until solved, never pushed off by a toast.
- _Nothing_: no message. The command greys and says why (ADR 0047), or the same words already show in place.

## 1. What the owner saw, and why

Six causes, each found in the code.

1. **Refusals are dressed as failures, and failures never go.** Eighteen of the provider's error notices do not report a failed act. Fifteen say a command could not run yet ("Select the manuscript words this shot covers, inside one Section.", `StudioProvider.tsx:5076`), and three repeat what the Inspector already says beside the field (`:2267`, `:4513`, `:4531`). Every `error` stays until ✕ (`NoticeToast.tsx:45`). So an everyday mis-press leaves a message on screen for good. The record gives these no message: the command greys with its reason (ADR 0047), or the line in place is enough.
2. **Confirmations that stay.** Six confirmations are `sticky: true` although their action is reachable another way, or they have no action at all: the five marking notices (`EditorPage.tsx:3760`, `:3804`, `:3835`, `:3868`, `:3898`) and "is now its own document" (`StudioProvider.tsx:2726`). The breath-mark notice has no button and still never goes (`EditorPage.tsx:3898-3902`).
3. **Nothing stops the clock.** The timer runs through hover and focus (`NoticeToast.tsx:46-50`), and on in a hidden tab. A passing message can go while it is being read; a sticky one never goes. Side by side, the two read as random.
4. **One act, two toasts, two clocks.** Removing a section posts the provider's "Section and its attached records moved to Cuts." (10 s, with ✕, `StudioProvider.tsx:4741`) and the editor's own "Section removed" · "Undo" row (6 s, no ✕, `EditorPage.tsx:278`, `:5955-5964`) at the same moment. They leave at different times. A run of removals piles up to three rows and a count line (`EditorPage.tsx:289`, `:5949-5953`).
5. **Pressing the action does not close the toast.** The owner of each notice decides (`NoticeToast.tsx:63-64`). "Download a copy" (`StudioProvider.tsx:3326-3334`) and "Reconnect backup folder" (`:2435-2439`) run and leave the toast up.
6. **A failure that must stay can be pushed off.** There is one slot (`StudioProvider.tsx:1500`), so any later notice replaces "Sorry, your changes could not be saved." (`:5778-5787`) while the save is still failed.

What reads as invented, with no source behind it:

- the stack of undo rows and the "[n] more sections removed" line (M3: never stack; no source has a count line);
- the pill shape (`noticeToast.css:24`, `--w-radius-full`; M3: a rectangle, not reshaped);
- the action in the text's own colour, underlined (`noticeToast.css:62-72`; M3: the action in a colour of its own, never the text's colour);
- messages of two and three sentences, with explanations, "You are still where you were in the script.", "see Findings" inside the text, and "Deliverables > Quote cards" paths (M3: one line, no inline links; a way somewhere is a button);
- two voices for one kind of failure: "Sorry, that document could not be opened." (`StudioProvider.tsx:2890`) beside "Couldn't open — it may have been deleted" (`:2896`);
- a 6-second window for one kind of toast and 10 seconds for the rest;
- the ring that marks an error (`noticeToast.css:56-60`): no source has it.

A correction to the brief: not every delete's Undo is sticky. The document's and the project's "Moved … to Trash" Undo notices pass after 10 seconds (`StudioProvider.tsx:3011-3021`, whose comment says "NOT sticky (C-027)", and `:3794`), and the section rows run their own 6-second timer. The one sticky Undo is "Line forgotten." (`:4314-4317`). The eleven `sticky: true` sites are `StudioProvider.tsx:2258`, `:2373`, `:2742`, `:4317`, `:5783`; `offlineNotice.ts:17`; `EditorPage.tsx:3779`, `:3814`, `:3845`, `:3878`, `:3901`.

## 2. The one component, against the record

`shared/NoticeToast.tsx`, `shared/noticeToast.css`, the slot in `features/session/StudioProvider.tsx:1500`; rendered at `EditorPage.tsx:5945`, `LibraryPage.tsx:735`, `TrashPage.tsx:135`.

| What | The studio | The record | Change |
|---|---|---|---|
| Where | Fixed, 24 px above the bottom edge, centred (`noticeToast.css:7-10`), above dialogs (`--w-z-toast` 70 over `--w-z-modal` 50) | Bottom, centred, one spot, clear of docked bars, above dialogs (row 1) | Keep the place. In the editor the status bar runs along the bottom edge (`EditorPage.tsx:6084`, `editor.css:1683`); the toast should sit above it, not over it. Not measured: no browser in this pass. |
| Right to left | `inset-inline-start: 50%` with a physical `translateX(-50%)` (`noticeToast.css:9-10`). Under `dir="rtl"` the start edge is the right, so the stack would sit one toast-width left of centre | Centred stays centred; the layout mirrors (step 8) | Centre it in a way that does not depend on direction. Latent today: the chrome is English and `dir="ltr"` (`index.html:11`; ADR 0183, ruling D11). |
| How many | One slot; a new notice replaces the old (`StudioProvider.tsx:1500`) | One at a time, the newer replaces (step 2) | Keep. Remove the editor's extra rows (section 4). |
| The clock | 10 s for `info`; none for `error` or `sticky` (`NoticeToast.tsx:32`, `:45-50`) | 10 s for every passing toast; a toast whose action has no other way stays (steps 3, 4) | One clock for all; `sticky` only where the action has no other way. |
| What stops it | Nothing | Pointer over, focus in, window without focus (step 3) | Add all three. |
| The action | One button, owner decides whether it closes (`:63-69`) | One action; pressing it closes the toast (row 3 to 5, step 5) | Close on press. |
| Action words | "Undo", "Open it", "Retry", "Reload to update", "Reconnect backup folder", "Download a copy", "Review" | "Undo", "Try again", "View [item]" (rows 3 to 5) | "Retry" → "Try again". "Open it" → row 5. "Reload to update": no source gives words for it in this pass. "Reconnect backup folder" and "Download a copy" move to a banner (section 3). "Review" is recorded (`working-offline-on-a-shared-item.md` row 41). |
| Close | "✕" as text, named "Dismiss", with a tooltip (`:70-74`) | An icon button named Dismiss; Esc closes it while focused (row 6, step 5) | Keep the name. Draw the ✕ as an icon, not a text glyph (the guard reads JSX text, section 5). Add Esc. |
| Keyboard | No way to reach it except Tab through the page | A documented key moves focus into a toast with an action (row 7) | Add the key and say it in Help. |
| Live region | `role="status"`, `aria-live="polite"`, unnamed, rendered only when there is something to show (`:52-55`) | In the page from the first render, named Notifications (row 7) | Mount it empty and keep it. MDN: content that arrives with its own new region may not be announced. The name collides with the Account window's Notifications (section 6). |
| Focus | Not moved | Not moved; announced politely (step 1) | Keep. |
| Look | Pill, dark ink, 13 px text, no width limit, action underlined in the text's colour, error ring (`noticeToast.css:18-72`) | Rounded rectangle, inverse surface, 40 to 60 characters, action in a colour of its own, no icon (row 1) | Shape and action colour change; the colour itself is the owner's call, none is picked here. The ring has no source. |
| Page changes | Each page mounts its own `NoticeToast`; the timer starts again on each mount | One clock per toast | Minor; one mount above the pages would end it. |
| Hidden tab | The timer runs on; a notice raised while the tab is hidden, such as "Your offline changes were synced" (`StudioProvider.tsx:2551`), is gone on return | Stopped while the window lacks focus (step 3) | Covered by "what stops it". |
| A long job | "Preparing the Word file…" is an `info` notice (`StudioProvider.tsx:3283-3292`), so the 10 s clock can clear it while the file is still being made | A progress line stays until the job ends (WCAG 4.1.3's progress case) | Exempt a progress line from the clock. |

## 3. Every passing message, file by file

### `features/session/StudioProvider.tsx`

Titles in square brackets are the values put in at run time.

| Line | Words | Now | Record | Note |
|---|---|---|---|---|
| 1799 | "Sorry, that change to the project could not be saved." or the full-storage text (`:367-369`): "Sorry, this browser's storage for Katib Studio is full, so this change did not save. Your work is still here. Use File > "Download a copy (.ktb)…" to protect it, then free up space or try a different browser." | stays | Banner | Work at risk (WCAG 2.2.4). |
| 1853 | "Could not [act] because your visible changes could not be protected. Your work is still here." ([act]: add a Project copy, close this document, move this document to Trash, open another document, save a Project copy, start a new document, start the new document) | stays | Banner | The safety copy failed; the next act may lose work. |
| 2258 | "1 take lost its place — its text is kept in Takes for this document." / "[n] takes lost their place — their text is kept in Takes for this document." (`takesStore.ts:96-100`) | stays (error, sticky) | Toast · View | Nothing failed and nothing is lost; the same form as the lost-place notices at 3909. Never sticky. |
| 2267 | "Held Beats data has [n] integrity issue(s). It was not changed; fix or restore this document before using Held Beats." | stays | Nothing | The Inspector already says it in place (`InspectorTab.tsx:1819`). |
| 2307 | "Sorry, your documents could not be loaded." | stays | Inline | In place of the list that did not load. |
| 2369 | "A new version of Katib Studio is ready." · "Reload to update" | stays (sticky) | Toast that stays | An action with no other way (M3). The button's words have no source in this pass. |
| 2435 | "Backups are paused until you reconnect “[folder]”." · "Reconnect backup folder" | passes; the action leaves it up | Banner | A function stopped (Atlassian: loss of a function). Three-word action (Carbon: two or fewer). |
| 2492 | "Sorry, your projects could not be loaded." | stays | Inline | In place of the list. |
| 2551 | "Your offline changes were synced" / "Your offline changes were synced, but there may be conflicts" · "Review" (`offlineNotice.ts:15-19`) | passes / stays (sticky) | Toast / Toast that stays | Already recorded (`working-offline-on-a-shared-item.md` rows 37 to 41). The second is a risk to work, so it stays. |
| 2555 | From `refusalText` (`:380-393`, `roleLimits.ts:18-23`): "You can view this project but not change it.", "You can comment on this project but not change it.", "Your role in this project doesn't allow that change.", "You can change only your own comments.", "That section is gone, so it wasn't moved.", "That change is too large to save to the project.", "A document can't be moved out of a shared project." | stays | Nothing (role and "can't be moved out"); Toast that stays ("gone", "too large") | The role limits already grey the controls; the server's own refusals of a race are real failures. |
| 2663 | "Sorry, a new document could not be created." | stays | Toast that stays | |
| 2726 | "“[title]” is now its own document in this project. The short stays marked in the script." · "Open it" | stays (sticky) | Toast · View | The document is in the project tree. First sentence only. Never sticky. |
| 2745 | "Sorry, that Short could not be made into a document." | stays | Toast that stays | |
| 2821 | "Sorry, a [format] could not be made from this document." | stays | Toast that stays | |
| 2839 | "Started from “[title]”. The words are copied — this document is yours now, and the [role] is untouched." | passes | Toast | First sentence only. |
| 2890 | "Sorry, that document could not be opened." | stays | Toast that stays | |
| 2896 | "Couldn't open — it may have been deleted" | stays | Toast that stays | One voice with 2890. |
| 2976 | "Couldn't move to Trash — it may already be gone" | stays | Toast that stays | One voice. |
| 3021 | "Moved "[title]" to Trash" · "Undo" | passes | Toast · Undo | The Trash restores it. The title is not isolated for Arabic (`isolateAuto` is used only at 5941 and in the Held Beat texts). |
| 3023 | "Sorry, that document could not be moved to Trash. Your work was kept." | stays | Toast that stays | |
| 3046 | "Restored from Trash." | passes | Toast | |
| 3048 | "Sorry, that document could not be restored. It remains in Trash." | stays | Toast that stays | |
| 3088 | "Sorry, that document could not be erased. It remains in Trash." | stays | Toast that stays | |
| 3113 | "The new name is still on screen, but it could not be protected yet." | stays | Banner | As 1853. |
| 3118 | "Couldn't rename — it may have been deleted" | stays | Toast that stays | One voice. |
| 3140 | "Sorry, that document could not be renamed." | stays | Inline | Beside the name field it was typed in. |
| 3158 | "Sorry, your documents could not be searched." | stays | Inline | In the search results' own status line (`SearchResults.tsx:34`). |
| 3181 | "Open a project first, or use "Download a copy" on its row in the Library." | stays | Nothing | A command that cannot run yet. |
| 3205 | "Sorry, your project could not be exported." | stays | Toast that stays | |
| 3267 | "Sorry, that file could not be made." | stays | Toast that stays | |
| 3278 | "Sorry, this browser could not open its print dialog." | stays | Toast that stays | |
| 3284 | "Preparing the Word file…" | passes, or cleared when done | Toast until done | Section 2, "a long job". |
| 3295 | "Sorry, the Word file could not be made." | stays | Toast that stays | |
| 3326 | "This browser can’t keep an automatic backup folder. Use File > "Download a copy (.ktb)…" now and then to keep a safety copy outside the browser." · "Download a copy" | passes; the action leaves it up | Banner | A function this browser lacks; said once. |
| 3392 | "Sorry, this project could not be backed up." | stays | Toast that stays | |
| 3412 | "Backed up to “[folder]”." | passes | Toast | |
| 3416 | "Sorry, this backup failed — [the error's own message]" | stays | Toast that stays | The raw error text is technical (`a-problem-with-the-service.md`). |
| 3444 | "Imported [n] document(s)[ into [n] new project(s)]." / "That file had no documents to import." | passes | Toast | |
| 3452 | The importer's own message, or "Sorry, that file could not be imported." | stays | Toast that stays | |
| 3544 | "Sorry, that project could not be created." | stays | Toast that stays | |
| 3672 | "That project has no documents yet. Add one to start writing." | passes | Nothing | The project's own empty state says it in place. |
| 3694, 3736 | "Sorry, that project could not be renamed." | stays | Inline | Beside the name field. |
| 3794 | "Moved "[title]" to Trash" / "Moved "[title]" and its document to Trash" / "Moved "[title]" and its [n] documents to Trash" · "Undo" | passes | Toast · Undo | The Trash restores it. |
| 3803 | "Sorry, that project could not be moved to Trash. Your work was kept." | stays | Toast that stays | |
| 3818 | "Restored from Trash." | passes | Toast | |
| 3820 | "Sorry, that project could not be restored. It remains in Trash." | stays | Toast that stays | |
| 3843 | "Sorry, that project could not be erased. It remains in Trash." | stays | Toast that stays | |
| 3909, 3926 | "[n] comment(s)[, … and [n] source link(s)] lost its/their place — see Findings" (`detachedRecords.ts:69-86`) | passes | Toast · View | "see Findings" becomes the action (M3: no link inside the text). |
| 4086 | "Couldn't change that one — it may have been deleted" | stays | Toast that stays | One voice. |
| 4094 | "Sorry, that could not be changed." | stays | Toast that stays | "that" names nothing. |
| 4166 | "Sorry, that word could not be changed." / "Sorry, that keyword could not be changed." (`:4214`, `:4239`) | stays | Inline | In Names and terms or Keywords, where the rename was typed (`TermsView.tsx:241`, `KeywordBoardView.tsx:216` already have result lines). |
| 4193 | "One document could not be saved with the new word." / "[n] documents could not be saved with the new word." / the same with "keyword" (`:4215-4218`, `:4240-4243`) | stays | Inline | As 4166. |
| 4277 | "Select the words you want to keep, then save the line." | passes | Nothing | A command that cannot run yet. |
| 4296 | "That line is already saved." | passes | Toast | Says why nothing happened (ADR 0047). |
| 4300 | "Line saved. It will come back to you in Craft > Memory." | passes | Toast | First sentence; the way there, if offered, is row 5. |
| 4314 | "Line forgotten." · "Undo" | stays (sticky) | Toast · Undo that stays | Forgetting a line is not on the undo history, so this Undo is the only way back (WCAG 2.2.1). If ⌘Z is taught to bring it back, it passes. |
| 4353 | "Marked as a setup. It is listed under Promises in Properties, and stays open until a later section pays it off." | passes | Toast | First sentence. |
| 4368 | "Payoff marked. That promise is closed — both ends are listed under Promises in Properties." | passes | Toast | First sentence. |
| 4406 | "Payoff marked. That promise was set up in "[title]" and is closed across this project." | passes | Toast | First sentence. |
| 4434 | "Select manuscript words in one Section and enter a comment." | stays | Nothing | A command that cannot run yet. |
| 4436 | "Comment added to the selected words." | passes | Toast | |
| 4513, 4531 | "Enter a duration greater than zero for this Held Beat." | stays | Nothing | The field already says "Enter a duration greater than zero." beside it (`InspectorTab.tsx:1679`). |
| 4517 | "Added [duration] Held Beat to Section [title]." | passes | Toast | |
| 4538 | "Edited Held Beat in Section [title] to [duration]." | passes | Toast | |
| 4554 | "Reordered [duration] Held Beat in Section [title]." | passes | Toast | |
| 4570 | "Removed [duration] Held Beat from Section [title]." | passes | Toast | With "Undo" if the removal is on the undo history (not checked in this pass). |
| 4648 | "Put the cursor where the new section should start." | stays | Nothing | A command that cannot run yet. |
| 4734 | "This Section was not removed because its Cut records could not be preserved." | stays | Toast that stays | Plain words for "Cut records could not be preserved". |
| 4741 | "Section and its attached records moved to Cuts." | passes | Toast · Undo | Joined with the editor's row (section 4). |
| 4755 to 4780 | "This Cut was not restored because its [Held Beat / comment / breath-mark / source-link / passage-link / deliverable] identities conflict." | stays | Toast that stays | Raised by the Undo row. "identities conflict" is the code's word, not the writer's. |
| 4786 | "This Cut remains in the tray because its restore could not be verified." | stays | Toast that stays | |
| 4795 | "Section and its attached records restored from Cuts." | passes | Toast | |
| 5003 | "Select the manuscript words this should belong to, inside one Section." | stays | Nothing | A command that cannot run yet. |
| 5076 | "Select the manuscript words this shot covers, inside one Section." | stays | Nothing | Same. |
| 5116 | "Select the manuscript phrase to keep as-is, inside one Section." | stays | Nothing | Same. |
| 5147 | "Select the word in the script to place a pronunciation on, inside one Section." | stays | Nothing | Same. |
| 5184 | "Put the cursor in the script to place a breath mark." | stays | Nothing | Same. |
| 5231 | "This Material was not edited because its Cut links could not be preserved." | stays | Toast that stays | Plain words. |
| 5256 | "Unlink this Material from every Section and passage before removing it." | stays | Nothing | Remove greys with this reason. |
| 5263 | "Remove the keywords on this Material’s passages before removing it." | stays | Nothing | Same. |
| 5354 | "Linked to source: [title]" | passes | Toast | |
| 5386 | "Select valid words in one Material and one manuscript Section." | stays | Nothing | A command that cannot run yet. |
| 5390 | "Link recorded; source not checked." | passes | Toast | |
| 5414 | "Select words in this source, then name the keyword." | stays | Nothing | Same. |
| 5465 | "Select words in this source, and a place in the writing to put them." | stays | Nothing | Same. |
| 5474 | "Inserted into [section], linked to [material]." | passes | Toast | |
| 5492 | "Select valid words in the original linked item." | stays | Nothing | Same. |
| 5496 | "Link reattached; source not checked." | passes | Toast | |
| 5619 | "Undo was stopped because the Cuts tray could not be preserved." | stays | Toast that stays | |
| 5787 | "Sorry, your changes could not be saved. Your work is still here." or the full-storage text · "Retry" | stays (error, sticky) | Banner | Stays until a save works; never replaced by a passing toast; "Try again" (row 4). |
| 5841 | "Restore was stopped because a retained Cut refers to source Material that is not present in that snapshot. The current document and Cuts were kept." | stays | Inline | In Version history, where Restore was pressed. Plain words. |
| 5853 | "Restore was stopped because conflicting Cuts could not be safely removed. The current document and Cuts were kept." | stays | Inline | Same. |
| 5941 | "Named [name]. It is at the top of Version history." | passes | Toast | First sentence. |
| 5986 | "This Cut was not restored because its Section identity already exists." | stays | Inline | Raised by the Cuts tray's Restore (`CutsTab.tsx:126`): beside that row. |
| 5995 to 6015 | "This Cut was not restored because its [Held Beat / comment / breath-mark / source-link / passage-link] identities conflict." | stays | Inline | Same. |
| 6021 | "This Cut remains in the tray because its restore could not be verified." | stays | Inline | Same. |
| 6030 | "Section and its attached records restored from Cuts." | passes | Toast | |

### `pages/editor/EditorPage.tsx`

| Line | Words | Now | Record | Note |
|---|---|---|---|---|
| 2515 | From `commandFacts.ts:285-300`: "No diacritics to remove.", "No tatweel to remove.", "No shaped letters to restore.", "The punctuation is already the Arabic form.", "No numbers to change.", "Nothing to change." | passes | Toast | |
| 2524 | From `commandFacts.ts:264-283`: "Removed the diacritics in [one place / n places].", "Removed the tatweel in […].", "Restored ordinary letters in […].", "Changed the punctuation in […].", "Changed [one number / n numbers] to Arabic-Indic digits.", "… to Western digits.", "Changed [n places]." | passes | Toast | On the undo history, so "Undo" may ride it (row 3). |
| 2686, 2776 | "Those words have changed since the checks ran. Run them again to see where things stand." (`commandFacts.ts:330-331`) | passes | Inline | On the finding's row in Findings, where the button was pressed. |
| 2723 | "“[word]” is already in Names and terms." (`commandFacts.ts:353-355`) | passes | Toast | |
| 2728 | "Added “[word]” to Names and terms." (`commandFacts.ts:348-350`) | passes | Toast | |
| 3760 | "Added under Deliverables > [Quote cards / On-screen text]. You are still where you were in the [script]." · "Open it" | stays (sticky, `:3779`) | Toast · View | The item is in the project tree. First sentence; drop "You are still where you were". Never sticky. |
| 3804 | The same, "> [Shot list]" · "Open it" | stays (sticky, `:3814`) | Toast · View | Same. |
| 3835 | "Kept as-is. It is listed under Deliverables > [Translations] to keep verbatim. You are still where you were in the [script]." · "Open it" | stays (sticky, `:3845`) | Toast · View | Same. |
| 3868 | "Pronunciation added. It stands after the word in the [script], and is listed under Deliverables > [Pronunciation]. You are still where you were in the [script]." · "Open it" | stays (sticky, `:3878`) | Toast · View | Same. |
| 3898 | "Breath mark added. It stands after this point in the [script] — a reading cue, never a change to the words or the runtime clock." | stays (sticky, `:3901`), no action | Toast | First sentence. Never sticky. |
| 5240 | "Unsaved changes from a previous session were found[ (backed up [date])]." · "Restore" · "Dismiss" | stays until chosen | Banner | Already the right form: the recovery bar below the toolbar. Its own record is Word's Document Recovery (surface audit row 85). |
| 5950 | "[n] more section(s) removed" | 6 s per row | Removed | Section 4. |
| 5956 | "Section removed" · "Undo" | 6 s, no Dismiss | Removed | Joined with `StudioProvider.tsx:4741`. |

### The sharing and account files

| File:line | Words | Now | Record | Note |
|---|---|---|---|---|
| `pages/account/AccountWindow.tsx:252` | "Your profile has been updated." | passes | Toast | Recorded (`account-settings.md` row 9, Clerk). |
| `pages/editor/MentionField.tsx:148` | From `sharingClient.ts:239-249`: "The people could not be added. Try again." / "[email] is not an email address." | stays | Inline | Under the comment field where the address was typed (GOV.UK: an error message beside the field). |
| `pages/editor/MentionField.tsx:157` | "Shared with [name]. They can comment." | passes | Toast | |
| `pages/editor/MentionField.tsx:162` | "Shared with [email]. They can comment once they sign in." | passes | Toast | |
| `pages/share/ShareWindow.tsx:211` | From `sharingClient.ts:193-201`: "The project could not be shared. Try again." / "This project is too large to share." | stays | Inline | In the Share dialog, as its own error lines already are (`:439`, `:499`). |
| `pages/share/ShareWindow.tsx:233` | From `sharingClient.ts:254-318`: "The role could not be changed. Try again.", "Access could not be removed. Try again.", "General access could not be changed. Try again.", "The request could not be answered. Try again.", "Ownership could not be transferred. Try again.", "The transfer could not be cancelled. Try again.", "Your answer could not be sent. Try again." | stays | Inline | In the dialog, beside the row acted on. |
| `pages/share/ShareWindow.tsx:356` | "Link copied." | passes | Toast | M3's web rule: say it at the button too. |
| `pages/share/ShareWindow.tsx:357`, `:359` | "The link could not be copied." | stays | Inline | Beside the copy button in the dialog. |
| `pages/share/useSharedProjectActions.ts:99` (called at `:114`, `:122`, `:127`, `:135`) | "You could not leave the project. Try again.", "The project could not be moved to the Trash. Try again.", "The project could not be restored. Try again.", "The project could not be deleted. Try again." (`sharingClient.ts:323-338`) | stays | Toast that stays | From a card's menu, no field. "Try again" belongs on the button (row 4), not in the text. |
| `features/sharing/react/RolePill.tsx:23` | "Your request to edit was sent." / "The request could not be sent. Try again." (`sharingClient.ts:299`) | passes / stays | Toast / Toast that stays | |
| `features/sharing/react/useOpenSharedProject.ts:43` | "This project could not be opened. Try again." | stays | Toast that stays | With "Try again" as row 4. |
| `features/sharing/offlineNotice.ts:16-18` | See `StudioProvider.tsx:2551` | | | Recorded. |

### The places the brief named that show no toast of their own

- `app/StudioErrorBoundary.tsx:120-136`: a whole page, not a toast, because the toast's renderer is gone when it shows (`:49-62`). "Part of the studio could not load" or "Something went wrong", "The studio may have been updated since this page opened.", "Your last save is safe on this device. Reload the page — if you had typed anything since, the studio will offer to bring it back.", "Reload". Its form is `a-problem-with-the-service.md` (surface audit row 83), outside this record.
- The canvas keymap, `shared/canvas/keymap.ts:11-13` and `:282-284`: its refusals say nothing, on purpose ("quietly refused"). Record: nothing. The comment in `pages/editor/canvas/useProseCanvas.ts:36` says the keymap "refuses those moves and says why"; it does not say anything, so the comment is stale.
- `pages/editor/canvas/ProseCanvas.tsx:323-329`: only the slot for the recovery banner.
- `app/CommandPalette.tsx:231`: "No matching commands", an empty state inside the palette. Not a passing message.
- `pages/editor/CutsTab.tsx:103-109`: "No cuts yet. Removed sections are kept here so nothing is lost." and "No cuts match your search.", empty states. Its Restore raises the provider's messages at 5986 to 6030; "Put back" raises none.
- `pages/editor/FindingsPanel.tsx`: none of its own; its fix and dismiss buttons raise `FINDING_MOVED_ON` through the editor (2686, 2776).

### Inline lines that are already the right form

Not toasts, and the record agrees they stay where they are: `MaterialReader.tsx:365`, `:1585`; `TermsView.tsx:241`; `KeywordBoardView.tsx:216`; `PublishView.tsx:1073`; `BriefView.tsx:374`; `BackCatalogueImport.tsx:89`; `SearchResults.tsx:34-49`; `FindReplaceBar.tsx:125`; `TeleprompterLens.tsx:864`, `:896`, `:1095`; `CharacterCount.tsx:132`; the save state in `SaveStatus.tsx`; the field errors `InspectorTab.tsx:1679`, `:1819`, `ShareWindow.tsx:439`, `:499` and the account windows' `role="alert"` lines.

## 4. The stacked "Section removed" rows

`EditorPage.tsx:278` (`UNDO_WINDOW_MS = 6000`), `:289` (`MAX_VISIBLE_TOASTS = 3`), `:3477-3524` (the `removals` list and its timers), `:5218-5220`, `:5945-5966` (the rows in `NoticeToast`'s `children`), `noticeToast.css:107-113` (`.toast-more`).

- One removal shows two messages: the provider's "Section and its attached records moved to Cuts." and the row "Section removed" · "Undo". The record has one toast per act.
- Up to three rows stack, then "[n] more sections removed". M3 and Android show one and let the newer replace it; no source has a count line.
- The rows have no Dismiss and a 6-second clock; every other toast has a Dismiss and 10 seconds. The record has one clock and one close button for all.
- The Undo a newer removal replaces is not lost: the removal is on the undo history (`commitSnapshot`, `StudioProvider.tsx:1927-1935`), so Edit, then Undo, and ⌘Z take it back, and the Cuts tray keeps every removed section. That is what lets the toast pass (record step 4; WCAG 2.2.1's note).

Record: one toast, the provider's line with "Undo", on the common 10-second clock, replaced by the next toast. Its words are "Section and its attached records moved to Cuts." today; shortening them is the rebuild brief's call, and whatever it chooses must be recorded (section 6).

## 5. What the rebuild removes, and `precedents.test.ts`

Removed:

- the `removals` list, its timers, `UNDO_WINDOW_MS`, `MAX_VISIBLE_TOASTS`, the rows and the count line (`EditorPage.tsx:278`, `:289`, `:3477-3524`, `:5218-5220`, `:5946-5965`), `.toast-more` (`noticeToast.css:107-113`), and `NoticeToast`'s `children` slot (`NoticeToast.tsx:37-41`, `:77`);
- `sticky: true` on the six confirmations (`EditorPage.tsx:3779`, `:3814`, `:3845`, `:3878`, `:3901`; `StudioProvider.tsx:2742`) and on the lost-takes line (`:2258`), and `kind: 'error'` on that line;
- twenty notices in `StudioProvider.tsx`, in favour of greyed commands and the lines already in place (section 3, "Nothing"): the sixteen "cannot run yet" notices (`:2555` for the role limits and "can't be moved out", `:3181`, `:4277`, `:4434`, `:4648`, `:5003`, `:5076`, `:5116`, `:5147`, `:5184`, `:5256`, `:5263`, `:5386`, `:5414`, `:5465`, `:5492`), the empty-project notice (`:3672`), and the three duplicates of an inline line (`:2267`, `:4513`, `:4531`);
- the second sentences listed in section 3;
- the error ring (`noticeToast.css:52-60`) and the pill radius (`:24`).

Frozen-list rows it takes off: **none.** `LEGACY_CEILING` stays 40 (`precedents.test.ts:410`). The files it touches that sit in LEGACY cannot leave on a notice rebuild alone: `pages/editor/EditorPage.tsx` (unit "ADR 0236 S-13 and S-16"), `pages/library/LibraryPage.tsx` and `pages/library/TrashPage.tsx` (their own chrome is not recorded), `pages/editor/MentionField.tsx` (S-15), `pages/share/ShareWindow.tsx` (S-12 to S-16), `pages/editor/CutsTab.tsx` and `pages/editor/FindingsPanel.tsx` (not yet scheduled). `NoticeToast.tsx` is not in the census or LEGACY: its name misses the suffix net (`precedents.test.ts:413`). It joins FROM_PATTERN, declared outside the net as `offlineNotice.ts` and `SaveStatus.tsx` were, citing `reference/patterns/notices-that-pass.md`. Its "Dismiss" is row 6; its "✕" is JSX text the guard reads (`NoticeToast.tsx:72`), so it must become an icon or the check fails.

What the guard cannot see, which the rebuild brief should settle: it reads only string literals passed to `infoNotice(` and `errorNotice(` (`precedents.test.ts:470`, `:601`) in surface files. `StudioProvider.tsx` is not a surface, so its hundred-odd notice texts are outside it, and the editor's `showNotice({ kind: 'info', text: … })` object literals are outside it too. Either route every notice through the two helpers in a declared file, or widen the guard; that is the main session's choice.

## 6. Open points for the main session

1. **The words of each message.** The record gives the form and the action words, not the words of each studio act. Before a surface that shows them cites the record, each message it keeps must be recorded: in this record's Differences, or in the record of the act that raises it (as `offlineNotice.ts` and "Your profile has been updated." already are). Nothing in section 3 proposes new words; it only says what to cut.
2. **"Notifications"** (row 7) is also the name of a section of the Account window (`account-settings.md`, `notification-settings.md`). ADR 0039 allows one word one thing. Either the region stays unnamed (M3 names none) or the owner rules.
3. **The action's colour.** M3 puts the action in a colour of its own. Which token is the owner's call.
4. **"Reload to update"** has no source words in this pass; Atlassian's flag for a new version says "Refresh to see the changes." as text, with no button.
5. The brief's claim that every delete's Undo is sticky does not hold (section 1).
6. The studio's own research index has no toast entry; the sources this pass read are listed in the record's head and kept in the scratchpad's `sources/` folder, for a corpus entry if the main session wants one.
