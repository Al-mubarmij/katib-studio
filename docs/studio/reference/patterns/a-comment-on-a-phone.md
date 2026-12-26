# A comment on a phone

_A pattern record (ADR 0237) for the phone's comments, rewritten by ADR 0247 P2B (2026-09-27) to the approved phone design's §6.11 and mocks 20, 21 and 22 (`../phone-design-2026-09-26/phone-design.md`), with the three wires of `../phone-comments-and-materials-grounding-2026-09-27.md` Part D1: mentions, arriving from a link or an email, and the roles. First written 2026-09-25 as Pass B of the mobile grounding (Opus 5.5, subagent; evidence `../mobile-page-journey-2026-09-25.md` Part 7). The desk's record is `comments-in-a-document.md` (47 elements, Docs-based): every word it gives stands on the phone unless a row below says otherwise, and the phone's surface (`apps/studio/src/pages/phone/commentsSheet.tsx`) cites both._

- **Pattern:** on a phone, commented words are highlighted and nothing else is drawn beside them. The comment count at the top opens every comment in a sheet from the bottom; a row opens its thread in the same sheet, with its words in view above it. The thread holds the text, the names, the replies, a reply field, Resolve, and arrows to the previous and next thread. A new comment is written in a box that stands on the keyboard. Typing @ in either field lists the people to mention. A link or an email naming a comment opens the thread.
- **Sources:**
  - Google Docs Help, "Add comments", iPhone & iPad https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DiOS and Android https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DAndroid
  - Pages for iPhone, "Add and print comments", https://support.apple.com/guide/pages-iphone/add-and-print-comments-tancde3b34f/ios
  - Microsoft Support, "Track changes and view, add, or edit comments" (Word for iPad and iPhone), https://support.microsoft.com/en-us/office/track-changes-and-view-add-or-edit-comments-56343a35-b64c-4aeb-ac5b-d1bdb979490a
  - Figma Help, "Guide to the Figma mobile app", https://help.figma.com/hc/en-us/articles/1500007537281
  - Notion Help, "Comments, mentions & reactions", https://www.notion.com/help/comments-mentions-and-reminders
  - Where they differ: Docs opens a full-screen discussion; Pages opens a comment with a handle and arrows at its bottom; Word opens a review pane with arrow buttons. The record follows Pages' and Word's form (a sheet over the page, arrows at its foot), because a sheet keeps the words in view, with Docs' steps and words (the desk record follows Docs).
- **Date:** 2026-09-27

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The commented words, highlighted: "yellow highlighted text" (Docs iPhone); "Highlighted text indicates that somebody has added a comment." (Word). |
| 2 | button | Comment | "Tap Comment" at the top to "View all comments" (Docs Android); the Comment button "at the top of the screen" (Docs iPhone). |
| 3 | heading | Comments | Every comment in the document, one row a thread (Docs "View all comments"; the desk record's row 29). |
| 4 | text | [name] · [time] | Who wrote a thread and when, on its row (Pages: "each person's comments appear in a unique color and include their author name"). |
| 5 | text | “[words]” | The words a thread was left on, on its row. |
| 6 | button | View comment | Opens the thread from the words: "tap the cell or text" then "View comment" (Docs iPhone). Word: "Tap highlighted text to open the comment pane."; Notion: "tap the comment if you're on mobile". |
| 7 | other control | — | The thread, with a handle at its top: "swipe down on the handle at the top of the comment to close it" (Pages). |
| 8 | button | Resolve | "Above the comment, tap Resolve" (Docs Android); "At the bottom of a comment, tap Resolve." (Docs iPhone). |
| 9 | button | More | "Tap More" then "Edit" or "Delete" (Docs Android). |
| 10 | menu item | Edit | Edits one's own comment (Docs Android). |
| 11 | menu item | Delete | Removes it (Docs Android). |
| 12 | field | Add a reply | "At the bottom, tap Add a reply" (Docs Android). Pages: "Tap Reply at the bottom of the comment, type your reply, then tap Done." |
| 13 | button | Reply | "At the bottom of the comment, tap Reply." (Docs iPhone). |
| 14 | button | — | The arrows between threads: "Tap the arrows at the bottom of a comment" (Pages); "Tap any changed text, and in the review pane, tap one of the arrow buttons." (Word). |
| 15 | button | Add Comment | "Select the text or cell and tap Add Comment." (Docs iPhone); Pages: "tap the Show More Items button, then tap Comment". |
| 16 | button | Send | Posts a new comment (Docs Android). Docs iPhone and Pages: "Done". |
| 17 | text | @[name] | "You can also @mention collaborators in comments by pressing @ symbol and typing their name" (Figma mobile). |

## Sizes, states and gestures

- **The page:** at compact width commented words carry the highlight and nothing else: no margin card and no icon lane (§6.11, "Nothing floats over the page").
- **Every comment:** the top bar's count (while threads are open), or More ▸ Comments. A panel sheet at medium height, taller by a drag, closed by its × or a swipe down. Under its bar, "All types" (All types, Resolved), and in a shared project "All comments" and "For you" beside it. Rows about 110px: the author and the time at 13 (the time alone in a writer's own project), the comment at 17 in two lines, the words in quotes at 15. Newest first.
- **A thread:** a page pushed inside the sheet: Back to the list, "Comment", "Resolve" (or "Re-open") at the bar's end. The card: the author and time with ⋯ (Edit, Delete, Link to comment), the text at 17, each reply, then the reply field. "Previous" and "Next" at the sheet's foot walk the threads in page order. The page scrolls only as far as it must to show the thread's words above the sheet, washed stronger. With the keyboard up the sheet takes the large height, and the field and its "Reply" stay above the keyboard. The system's Back goes from the thread to the list, then closes the sheet.
- **Opening a thread from the words:** in Reading View a tap on the words opens it; while writing a tap places the caret, and the bar's Comment button reads "View comment" inside commented words (`the-bar-above-the-keyboard.md`).
- **The new-comment box:** words selected, the bar's "Add comment"; a sheet on the keyboard with no title and no handle, "Cancel" leading and "Comment" last, dimmed while empty; the field focused, growing a line at a time; the words washed above it.
- **A mention:** @ in either field lists the project's people above the field, over the keyboard, the list as wide as the field; each person a phone row (`rows-and-lists-on-a-phone.md`), 64px with the initial in the circle a thread's author wears, the name at 17 and the address under it, the row the keys stand on marked as a current row is (the accent's tint and its bar). A choice puts the name in the text. The person is emailed as the desk's mention emails them (`mentioning-someone-without-access.md`, `comment-notification-emails.md`).
- **A comment added:** no notice; the new row in the list and the lit words are the answer (the phone design's Part 9, "the screen is the answer"). The desk keeps its notice.
- **From a link or an email:** the desk's "Link to comment" and a comment email's Open and Reply (`?project=…&comment=…`, `&reply=1`) open the document with this sheet on that thread and its words in view; Reply puts the keyboard in the reply field. Signed out, the link goes through sign-in and lands on the thread.
- **Roles:** the desk's (`roleLimits.ts`). A viewer's reply field and Resolve are dimmed; a commenter's Resolve, Edit and Delete are dimmed on another person's thread. A touch has no hover, so the sentence stands in view under the thread, and as the second line of a dimmed ⋯ row.
- **Offline:** as the desk: a comment, a reply, a resolve made offline waits on the device with the page's other changes and goes when the network is back; the bar's second line says "Offline".

## Steps

1. The editor opens a comment's email and taps Open. The document opens with the sheet on the thread and its words above it.
2. The editor types in the reply field, types @ and a letter, and chooses a name from the list above the field; then taps "Reply". The reply is added under the comment.
3. The editor taps "Next". The sheet shows the next thread, and the page moves to its words.
4. The editor taps "Resolve". The thread's highlight goes, and the bar reads "Re-open".
5. Writing later, the editor selects a phrase and taps "Add comment" on the bar. The box stands on the keyboard. They type and tap "Comment".

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Comments, as the name of the count at the top (a speech bubble and the number of open threads) | the desk's name for the list the button opens (`comments-in-a-document.md` row 29) | ADR 0039; the phone design §6.2 |
| 3 | Comment | the title of a thread's page inside the sheet: the desk's noun for one thread | the phone design Part 11 (ADR 0247) |
| 4 | the time alone, no name | a writer's own project shows no author: with one person every comment is theirs | the desk record's Differences row for 6 and 11 |
| 4 | [the time] · Resolved | the list keeps a settled thread, and four alike had read as four open ones (the coffee campaign, 2026-12-26); the filter's own word for it | ADR 0039 |
| 5 | “[words]” | the quoted words are the writer's own, drawn with the quotation marks of the reader's language | the phone design §6.11 (ADR 0247) |
| 7 | the sheet's handle, and its × named "Close" | the phone's sheet (`a-sheet-and-its-heights.md`) | ADR 0247 point 3 |
| 8 | Resolve · Re-open | the desk's pair (`comments-in-a-document.md` rows 15 and 26), at the sheet bar's end; a resolved thread stays on screen with "Re-open", as the desk's list keeps it | the phone design §6.11 (ADR 0247) |
| 9, 10, 11 | More · Edit · Delete · Link to comment | the desk's (rows 16 to 19), behind the thread's ⋯ | ADR 0039 |
| 12 | Reply | the desk's field name (`comments-in-a-document.md` row 20), shown in the empty field | ADR 0039; mock 21 |
| 14 | Previous · Next | Word's Review ▸ Previous and Next, as text at the two ends of a docked toolbar at the sheet's foot | the phone design §6.11 (ADR 0247) |
| 15 | Add comment | the desk's one word (`comments-in-a-document.md` row 1, Differences row 2) | ADR 0039 |
| 16 | Comment · Cancel | the desk's buttons (rows 7 and 8), in the new-comment sheet's bar, Cancel leading and Comment last | ADR 0039; mock 22 |
| 17 | the desk's @ list, in the phone's form | the desk's own list and its own people (`MentionField.tsx`, `AtMenu.tsx`), drawn as the phone's rows as wide as the field, above it over the keyboard, the person's address as line 2 as Docs' phone list shows it | the grounding's Part D1 (2026-09-27); the main session's review of P2B (2026-09-28) |
| 1 | the icon lane is not drawn at compact width | the lane takes 48px of a 375px page; Docs shows the highlight alone on a phone | the owner, "Highlight only"; the phone design §6.11 |
