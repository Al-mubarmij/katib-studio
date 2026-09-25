# Comments on a phone

_A journey record (ADR 0237), Pass B of the mobile grounding. It carries the desk's `comments-in-a-document.md` (ADR 0019, ADR 0236) onto a phone. The evidence is in `../mobile-page-journey-2026-09-25.md` Part 7. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** on a phone, a writer or a reviewer sees that words carry a comment, reads it, adds one, replies, resolves, sees who wrote each, and finds every comment in the project.
- **Who walks it:** the writer of their own project; everyone in a shared project, from its owner to a reviewer.
- **Primary product:** Google Docs on iPhone and Android ([GD-CMT-I] [GD-CMT-A]), because the desk's record follows Docs, so the phone keeps the same product's own phone steps.
- **Cross-checks:** Pages for iPhone [PG-CMT] (the arrows at the bottom, the handle, "each person's comments appear in a unique color and include their author name"); Word for iPhone and iPad [WD-CMT]; Notion [NOT-CMT] [NOT-EDIT].
- **Sources:**
  - https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DiOS
  - https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DAndroid
  - https://support.apple.com/guide/pages-iphone/add-and-print-comments-tancde3b34f/ios
  - https://www.notion.com/help/comments-mentions-and-reminders
  - `reference/patterns/comments-in-a-document.md` (Word's quotes)
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | reads the page | the commented words highlighted; nothing else drawn | `../a-comment-on-a-phone.md` | Docs iPhone: "yellow highlighted text"; Word: "Highlighted text indicates that somebody has added a comment." |
| 2 | phone | with the keyboard down, taps the highlighted words | the thread in a sheet at medium height; the words above it | same | Word: "Tap highlighted text to open the comment pane."; Notion: "tap the comment if you're on mobile" |
| 3 | phone | with the keyboard up, taps into the words, then the bar's "View comment" | the same sheet | same | Docs iPhone: "tap the cell or text" and "View comment" |
| 4 | phone | reads the name, the time, the text, the replies | the thread | same | [name] (signed in); [time] |
| 5 | phone | types in "Reply", then taps "Reply" | the reply under the comment | same | Pages: "Tap Reply at the bottom of the comment, type your reply, then tap Done." |
| 6 | phone | taps "Resolve" | the thread closed; the highlight gone | same | Docs Android: "Above the comment, tap Resolve" |
| 7 | phone | taps "Move to next comment", or swipes sideways across the sheet | the next thread, its words in view | same | Pages: "Tap the arrows at the bottom of a comment"; Docs: "swipe left or right" |
| 8 | phone | selects words, then "Add comment" on the bar | the box docked above the keyboard | same | "Add comment" |
| 9 | phone | types, then "Comment" | the comment posted; the words highlighted | same | "Comment", "Cancel" (the desk's words) |
| 10 | phone | opens the page's overflow, then "Comments" | every thread in a full-height sheet, newest first | same | Docs: "Tap Comment" at the top to "View all comments" |

**Counts:**

| Job | After | Today |
|---|---|---|
| read | 1 tap with the keyboard down, 2 with it up | an icon in a 48px lane, then a 284px card over the page's end edge |
| reply | 2 + 1 typed field | — |
| resolve | 1 | — |
| add | 2 + 1 typed field | 3 + 1, under the keyboard perhaps (K5) |
| all comments | 2 | 2, a full-screen Inspector area with the desk's header |

## Variants

- **Signed out, own project:** the time alone on each comment, no name (the desk's Differences row for 6 and 11).
- **Shared project:** names and pictures; the list's two tabs, "All comments" and "For you".
- **A reviewer or a viewer:** the words greyed with one line of reason from `roleLimits.ts`, as on the desk.
- **Edit or delete one's own:** "More" in the sheet, then "Edit" or "Delete"; "Link to comment" beside them.
- **Arabic comment text:** each text in its own direction (`dir="auto"`). The sheet's chrome stays left to right until D11. In an Arabic interface, "Move to previous comment" and "Move to next comment" and the swipe would flip [HIG-RTL].
- **Tablet, 960px and wider:** the desk's margin with cards ("Expand comments"). Below that, the minimized icon lane with 44px icons under a coarse pointer.
- **View ▸ Comments on a phone:** "Hide comments" removes the highlight; "Minimize comments" is the phone's state; "Expand comments" is greyed with its reason.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | no margin mark | Pages draws a square in the margin; a 375px screen has no margin to spare, and Docs mobile shows the highlight alone | open point for the owner |
| 3 | a tap in commented words while typing places the caret; "View comment" on the bar opens the thread | otherwise the thread would open every time the writer places the caret in commented words | Docs iPhone's two-step; the word needs the vocabulary check (ADR 0039) |
| 9 | "Comment" posts, not "Send" or "Done" | one word, one thing: the desk's button | ADR 0039; `comments-in-a-document.md` row 7 |
| 10 | the list is reached from the page's overflow | on the desk it is a tab of the right dock; on the phone the right dock is not beside the page | the desk record's Differences row for 28 and 29; Pass A's Inspector on a phone |
