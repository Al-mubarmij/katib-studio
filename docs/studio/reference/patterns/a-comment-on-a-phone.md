# A comment on a phone

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session. The desk's record is `comments-in-a-document.md` (47 elements, Docs-based). This record holds only what the phone changes: how a comment shows on a narrow page, how its thread opens, where its box sits with the keyboard up, and how to go from thread to thread. Every word the desk record gives stands unless a row below says otherwise. Evidence: `../mobile-page-journey-2026-09-25.md` Part 7._

- **Pattern:** on a phone, commented words are highlighted, and a tap opens the thread from the bottom of the screen. The thread holds the text, the names, the replies, a reply field, Resolve, and arrows or a swipe to the next thread. A new comment is written in a box that sits on the keyboard.
- **Sources:**
  - Google Docs Help, "Add comments", iPhone & iPad https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DiOS and Android https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DAndroid
  - Pages for iPhone, "Add and print comments", https://support.apple.com/guide/pages-iphone/add-and-print-comments-tancde3b34f/ios
  - Word for iPad and iPhone, as `comments-in-a-document.md` quotes Microsoft Support
  - Notion Help, "Comments, mentions & reactions", https://www.notion.com/help/comments-mentions-and-reminders
  - Where they differ: Docs opens a full-screen discussion ([C-SHELL] Q5); Pages opens a comment with a handle and arrows at its bottom. This record follows Pages' form (a sheet, arrows at the bottom) with Docs' steps (tap the words, swipe between threads, Reply and Resolve), because a sheet keeps the words in view, and the desk record follows Docs.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The commented words, highlighted: "yellow highlighted text" (Docs iPhone); "Highlighted text indicates that somebody has added a comment." (Word). |
| 2 | other control | — | A mark in the margin: "A small square appears in the left margin of a document to indicate a comment is attached to text (which is also highlighted)." (Pages). |
| 3 | button | View comment | Opens the thread from the words: "tap the cell or text" then "View comment" (Docs iPhone). Word: "Tap highlighted text to open the comment pane."; Notion: "tap the comment if you're on mobile". |
| 4 | other control | — | The thread, with a handle at its top: "swipe down on the handle at the top of the comment to close it" (Pages). |
| 5 | text | [name] | Who wrote it: "each person's comments appear in a unique color and include their author name" (Pages). |
| 6 | button | Resolve | "Above the comment, tap Resolve" (Docs Android); "At the bottom of a comment, tap Resolve." (Docs iPhone). |
| 7 | button | More | "Tap More" then "Edit" or "Delete" (Docs Android). |
| 8 | menu item | Edit | Edits one's own comment (Docs Android). |
| 9 | menu item | Delete | Removes it (Docs Android). |
| 10 | field | Add a reply | "At the bottom, tap Add a reply" (Docs Android). Pages: "Tap Reply at the bottom of the comment, type your reply, then tap Done." |
| 11 | button | Reply | "At the bottom of the comment, tap Reply." (Docs iPhone). |
| 12 | button | — | The arrows between threads: "Tap the arrows at the bottom of a comment" (Pages). |
| 13 | other control | — | "To move through discussion threads, swipe left or right" (Docs Android); "Swipe left or right" (Docs iPhone). |
| 14 | button | Add Comment | "Select the text or cell and tap Add Comment." (Docs iPhone); Docs Android: "Tap More" then "Add Comment"; Pages: "tap the Show More Items button, then tap Comment". |
| 15 | button | Send | Posts a new comment (Docs Android). Docs iPhone and Pages: "Done". |
| 16 | button | Comment | "Tap Comment" at the top to "View all comments" (Docs Android). The Comment button "at the top of the screen" (Docs iPhone). |

## Sizes, states and gestures

- **The page:**
  - At compact width, commented words carry the highlight and nothing else: no icon lane and no margin card. The page takes the lane's 48px back (`comments.css:15-24`).
- **Opening a thread:**
  - While reading (the page not focused), a tap on the highlighted words opens the thread.
  - While editing, a tap places the caret, and the bar's comment button reads "View comment" when the caret is inside commented words (`the-bar-above-the-keyboard.md`).
- **The thread sheet:**
  - A sheet from the bottom (Pass A's sheet record), at medium height, taller by a drag, closed by a swipe down on its handle or a tap outside.
  - While it is up, the page scrolls only as much as it needs to show the thread's words above it.
- **Inside it, in the desk card's order:**
  - the name and picture, or the time alone when signed out;
  - the time;
  - the text, in its own direction (`dir="auto"`);
  - "Resolve" at the top corner;
  - "More";
  - the replies;
  - at the bottom, the reply field and its "Reply".
  - Every button has a 44px target.
- **Between threads:**
  - "Move to previous comment" and "Move to next comment", as arrows at the sheet's foot;
  - a sideways swipe across the sheet's body that starts away from the screen's edges, which the system owns (AC-5.4).
  - In document order; the page brings each thread's words into view.
- **The new-comment box:**
  - It opens from the bar's "Add comment" with words selected, docked on the keyboard as the last row of the frame.
  - It holds the writer's name when signed in, the field, "Comment" and "Cancel".
  - The field keeps the keyboard up. The selected words stay highlighted above it.
- **The list of all comments:**
  - from the page's overflow, a full-height sheet, one row per thread, newest first, as the desk's Comments tab;
  - in a shared project, "All comments" and "For you";
  - a row opens its thread on its words.
- **Roles:** the desk's greyed words and reasons (`roleLimits.ts`).
- **A tablet at 960px and wider:** the desk's margin cards. Below 960px, the desk's minimized icon lane, with 44px icons under `pointer: coarse`.

## Steps

1. The writer, reading, sees "yellow" words and taps them. The thread rises from the bottom, and the words stay in view above it.
2. The writer types in the reply field and taps "Reply". The reply is added under the comment.
3. The writer taps "Move to next comment". The sheet shows the next thread, and the page moves to its words.
4. The writer taps "Resolve". The thread closes and its highlight goes.
5. Writing later, the writer selects a phrase and taps "Add comment" on the bar. The box sits on the keyboard. They type and tap "Comment".

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | not shown | a 375px page has no margin to spare, and Docs shows the highlight alone on a phone | open point for the owner |
| 3 | View comment | the bar's comment button, when the caret is inside commented words; the tap on the words is the caret's while editing | Docs iPhone's two-step; open point for the vocabulary check (ADR 0039) |
| 10 | Reply | the desk's field name (`comments-in-a-document.md` row 20) | ADR 0039 |
| 12 | Move to previous comment · Move to next comment | the desk record's names for the same move (its keyboard rows 40 and 41), on the two arrows | ADR 0039 |
| 14 | Add comment | the desk's one word (`comments-in-a-document.md` row 1, Differences row 2) | ADR 0039 |
| 15 | Comment · Cancel | the desk's buttons (rows 7 and 8) | ADR 0039 |
| 16 | Comments | the list's name on the desk (row 29), reached from the page's overflow | `comments-in-a-document.md` Differences row for 28 and 29 |
| 1 | the icon lane is not drawn at compact width | the lane takes 48px of a 375px page | the desk record's Differences row for 5, 10, 38 (the margin minimizes on a narrow centre); this record carries it one step further on a phone |
| 16 | Expand comments, greyed with one line of reason on a phone | a phone has no margin beside the page for cards | ADR 0008 (greyed, not hidden); the reason's words wait on this record |
