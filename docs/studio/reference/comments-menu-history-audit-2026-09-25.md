# Comments, the right-click menu and version history: where the studio shows them, and what the records say

_Read-only audit, 2026-09-25, from the brief `comments-menu-history-brief-2026-09-25.md`, on the owner's words that day: "the right click menu looks and behaves like highly invented / the version history doesn't belong between craft and inspector this is also invented and in weird way, comments need their own tab and the whole comments behaviour and appearance and place everything needs to be audited as there hard to use hard to read and they're not convenient or scalable and look ugly". Every line number is from HEAD 41bafb21, checked with `grep -n`. The three records this audit measures against: `patterns/comments-in-a-document.md` (new), `patterns/the-text-context-menu.md` (extended) and `patterns/version-history-in-a-document.md` (extended), all in `patterns-c3/` beside this file._

## What the records say, in one line each

- **Comments.** A comment starts from selected words (the toolbar's Add comment, Insert ▸ Comment, ⌥⌘M); its card stands beside the words on the right with the writer's name and picture, the time and the text, read, not edited in place; Reply and Resolve on the card, Edit, Delete and Link to comment behind More; one list of every comment, "Comments", opens at the side with tabs All comments and For you and a filter for open or resolved, each row jumping to its words; Expand, Minimize and Hide for many at once. The studio's list is a Comments tab of the right dock (the owner's ruling, Differences row 1).
- **The right-click menu over selected words.** Cut, Copy, Paste; Undo, Select all; Bold, Italic, Underline; then the document's two acts on chosen words, a comment and a link. No shortcuts, no title, at most about three groups and 15 rows, at the pointer, closed by a choice, Escape or a click outside. Everything else the studio does to chosen words stays in the menu bar, the toolbar and the "@" and "/" menus.
- **Version history.** Opened from the Last edit clock at the top right or File ▸ Version history ▸ See version history; a panel on the right, versions by time, newest first, Only show named versions, More on each row, the page read-only with Restore this version at its top and Back at the top left. In the studio the panel takes the right side in place of the Properties dock while it is open; it is not a tab of the dock (the owner's ruling, Differences row 1).

## Part 1: every place a comment shows

Each row: where, what it shows today, what the record says, and what goes. "Goes" means removed so that the thing has one home; "changes" means the same place, the record's words.

### The card and the composer (`apps/studio/src/pages/editor/InspectorTab.tsx`)

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `InspectorTab.tsx:2491` | `CommentsGroup` rendered as a card of the Inspector, between "Carried in" (`:2489`) and Sources (`:2493`), for the picked section only (`:534-537`) | Rows 9-13: the card stands beside its words on the page; rows 28-35: one list of every comment in the document, in the Comments tab | Goes from the Inspector. The cards move beside the words; the list moves to the Comments tab. |
| `InspectorTab.tsx:632-633` | heading "Comments" | Row 29: "Comments", the list's heading | Changes: the tab's name and the list's heading. |
| `InspectorTab.tsx:634-657` | the composer: the quoted words in curly quotes (`:636`), a field named "Comment on “…”" (`:642`), buttons "Add comment" (`:644`) and "Cancel" (`:654`), shown inside the Inspector while words are selected | Rows 5-8: the box opens beside the selected words, headed by the writer's name and picture; the post button is "Comment"; Cancel stays | Goes from the Inspector. The box opens in the margin beside the words; "Add comment" as the post button becomes "Comment"; the quoted words are not repeated in the box (no source shows them); the field's placeholder has no words in any source, so none. |
| `InspectorTab.tsx:659` | "No comments in this Section." | No source shows an empty-state line; the list simply has no rows | Goes. |
| `InspectorTab.tsx:664-673` | up to five cards, the rest behind "Show N more" (`BoundedList`) | Row 35: every thread, newest first; row 30: search; rows 31-34: the tabs and the filter | Changes: the list is filtered, not bounded. |
| `InspectorTab.tsx:430-432` | "Attached" or "Detached — the original words no longer have one clear place" on every card | No source shows a state line on a card; a comment whose words were deleted has no words in any source (Steps 11) | Goes. What to show for a detached comment is an open point for the main session (below). |
| `InspectorTab.tsx:434` | the author's name, in a shared project only | Rows 6 and 11: the name with the picture on every card, in every project | Changes: name and picture always; in a writer's own project it is the writer's own. |
| `InspectorTab.tsx:435` | the quoted words on the card | Rows 9-10: the card stands beside the highlighted words; no source repeats the words on the card | Goes from the card. The list's row (row 35) has no quoted words in any source either. |
| `InspectorTab.tsx:436-445` | the comment's text as an always-open `<textarea>`, edited by clicking into it, saved on blur (the accidental edit the brief names) | Row 13: the text is read; row 16 then 17: More ▸ Edit opens it | Changes: read-only text, Edit behind More. |
| `InspectorTab.tsx:446-453` | "Resolve" or "Reopen", then "Remove" | Row 15 "Resolve"; row 26 "Re-open"; row 18 "Delete" behind row 16 "More", with row 17 "Edit" and row 19 "Link to comment" | Changes: "Remove" becomes "Delete" inside More; "Reopen" becomes "Re-open"; Resolve stays on the card's top corner. |
| `InspectorTab.tsx:423` | `aria-label` "[open/resolved] comment N on “…”: …" | No source gives an accessible name; Word reads "the name of the person who started it, and the number of replies" | Changes to the name, time and text (the card's own content). |
| `InspectorTab.tsx:385-387`, `CommentReplies.tsx:25-42` | a control a role cannot use stays greyed with `roleLimits.ts:16-23`'s sentence | Differences row 2 | Stays. |
| `InspectorTab.tsx:574-596` | the card scrolls into view and pulses when its words are clicked (ADR 0054) | Row 9-10: a click on the words opens or lights the card; Word lights both ways | Stays, pointed at the margin card. |
| `InspectorTab.tsx:598-629` | the composer pulses when a selection lands | No source | Goes with the composer. |
| No time anywhere on the card | — | Row 12: the time under the name | Added. |
| No picture anywhere on the card | — | Rows 6, 11: the picture with the name | Added. |
| No "New" badge | — | Row 14 | Added in a shared project. |
| No More menu, no Link to comment | — | Rows 16-19 | Added. |

### Replies (`apps/studio/src/pages/editor/CommentReplies.tsx`)

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `CommentReplies.tsx:117` | list named "Replies to [comment]" | Row 21 and Steps 4: a reply "added underneath the comment", with its own name and time | Stays as the thread under the card. |
| `CommentReplies.tsx:71-78` | "[name] · [date, time]" as one line, the name only in a shared project | Rows 11-12: name with picture, time under it, in every project | Changes. |
| `CommentReplies.tsx:79-88` | each reply an always-open `<textarea>`, saved on blur | Row 13 and rows 16-17: read text, Edit behind More | Changes. |
| `CommentReplies.tsx:90` | "Remove" | Row 18 "Delete" ("Delete comment" for one reply in Word), behind row 16 | Changes. |
| `CommentReplies.tsx:123-139` | a Reply field always shown under an open comment, with "Reply" | Row 20: the field shows once the card is clicked; row 21 "Reply" | Changes: the field opens on the picked card only. |
| `CommentReplies.tsx:104` | no reply on a resolved comment | Steps 7 | Stays. |

### The field with "@" (`apps/studio/src/pages/editor/MentionField.tsx`, `pages/editor/canvas/AtMenu.tsx`)

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `MentionField.tsx:112` | the project's people by name after "@" | Row 22 and `mentioning-someone-without-access.md` row 2 | Stays. |
| `MentionField.tsx:113-121`, `:143-163` | "Share with [address]" shares the whole project at once as Commenter, then "Shared with [name]. They can comment." (`:157`) or "Shared with [address]. They can comment once they sign in." (`:162`); greyed with "Only an editor or the owner can share this project." (`:119`) | `mentioning-someone-without-access.md` Steps 3: the ask comes when the comment is posted; its words are in no source | Goes (ADR 0236 S-15 already names it). |
| `MentionField.tsx:219` | the list labelled "People" | No source gives the list's label | Goes or is recorded; the main session's call. |
| `AtMenu.tsx:301` | "No match — press Escape to keep the “@”." | No source | Goes or is recorded with the "@" menu (its own row in LEGACY). |

### The project tree (`apps/studio/src/pages/editor/projectTreeModel.ts`, `ProjectTree.tsx`)

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `projectTreeModel.ts:330`, `:667-675` | a "Comments" branch with a count under the open document | The list of every comment is the Comments tab (rows 28-35); no source puts comments in a document tree (the surface audit, row 8) | Goes. |
| `projectTreeModel.ts:372`, `:677` | "No comments yet — select some writing and add one." | No source | Goes. |
| `projectTreeModel.ts:678-691` | one row per comment, its quoted words as the label, "detached · resolved" as a note, jumping to its words (`ProjectTree.tsx:270`; `EditorPage.tsx:3170-3186`) | Row 35: the list's row jumps to its words | Goes; the jump lives in the Comments tab's rows. |
| `helpContent.ts:168`, `:180` | Help says a document "opens out into its Sections, Comments, Shorts to cut, Cuts and Versions", and that a comment row "jumps to it" | — | Changes with the tree. |

### Findings (`apps/studio/src/pages/editor/FindingsPanel.tsx`, `Shelf.tsx`)

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `FindingsPanel.tsx:205`, `:281`, `:291` | a "Comments" chip, first of the categories | The comments' list is the Comments tab; the surface audit (row 12) found no checks pane that lists comments | Goes. |
| `FindingsPanel.tsx:633-640` | one row per open comment: the stamp "Comments", the comment's text, the quoted words, "Open comment" or "Detached comment", jumping on click (`EditorPage.tsx:5880-5892`) | Row 35 | Goes; the jump lives in the Comments tab. |
| `Shelf.tsx:66-67`, `:124-131`, `:172-179` | the comments threaded to Findings | — | Goes with the rows above. |
| `helpContent.ts:430` | "Findings is also where a comment or a link whose anchor has come loose shows up." | Steps 11: no source gives a rule for a comment whose words were deleted | Changes; an open point below. |

### The page's marks and the ways in (`pages/editor/canvas/`, `app/commands.ts`, `app/contextMenus.ts`)

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `marks.css:52-55` | the commented words carry a quiet fill (`.pc-comment`) | Row 9: the words highlighted | Stays. |
| `marks.css:59-61` | a resolved comment keeps a fainter fill | Row 15 and Steps 7: the card leaves the margin when resolved; no source keeps a highlight on resolved words (the file's own note: "Docs and Word drop the highlight altogether") | Changes: no fill on resolved words. |
| `ProseCanvas.tsx:622-630` | the decorations carry the comment's id so a click opens its card (`EditorPage.tsx:4009-4012` → `revealInProperties`, which opens the Inspector tab, `:2312-2321`) | Row 9: a click on the words opens or lights the card beside them | Changes: the click lights the margin card, not the Inspector. |
| `EditorPage.tsx:1299`, `anchoredRecords.ts:26` | "Comment" as the row word in the stacked-marks chooser (ADR 0054) | Steps 9: the card side shows several notes on one place | Stays, as the chooser's word. |
| `FormattingToolbar.tsx:380-401` | the toolbar's "Add comment" button, tooltip with ⌥⌘M, greyed with a reason | Rows 1 and 3 | Stays. |
| `commands.ts:1771-1779` | `edit.addComment`, "Add comment", Insert ▸ notes, ⌥⌘M (`commandFacts.ts:133`) | Row 2: Insert ▸ Comment; row 3: Ctrl + Alt + M / ⌘ + Option + M | Changes: the shortcut is Docs' and Word's (Ctrl + Alt + M; ⌘ + Option + M is what ⌥⌘M already is); the Insert row's word stays "Add comment" (Differences row 3 of the menu record). |
| `commands.ts:2435-2440` | View ▸ Marks ▸ Comments, a tick that hides the fill | Rows 37-39: View ▸ Comments ▸ Expand comments, Minimize comments, Hide comments | Changes: the three rows replace the tick. |
| `contextMenus.ts:160` | "Add comment" in the selection menu | The menu record's row 10 | Stays (see Part 2). |
| `contextMenus.ts:388`, `:406`, `:459` | "Add comment" in the "@" menu, the inline entry acts and the "/" menu | No comment source; the "@" menu is ADR 0145's own surface, in LEGACY | Out of this audit's records; unchanged here. |
| `EditorPage.tsx:3650-3660` | `openCommentComposer` sets the selection for the Inspector's composer | Rows 5-8 beside the words | Changes: opens the margin box. |
| `EditorPage.tsx:3953-3961` | the inline entry act posts a comment typed in the line | — | Unchanged by these records. |
| `EditorPage.tsx:3282-3293` | a comment email's link opens the studio on the comment, with its Reply field (`?comment=`, `&reply=1`) | Row 19 and `comment-notification-emails.md` rows 10-13 | Stays, pointed at the margin card. |
| `EditorPage.tsx:5796-5824` | the dock is threaded `commentSelection`, `revealComment` | — | Rewired to the margin and the tab. |
| `features/session/detachedRecords.ts:17-38`, `:85` | detached comments counted with the other detached records, and the toast "[N] comment lost its place — see Findings" | Steps 11: no source | An open point below; the toast's words have no source. |
| `properties.css:642-683`, `:786-803`; `app/controls.css:52`, `:71`, `:96`, `:101`, `:216` | the card's, the composer's and the replies' styles; `.ed-comment-actions button` in the studio's control sheet | — | Goes with the Inspector card. |
| `BoundedList.tsx:100-103` | "Show N more comments" / "Show fewer comments" under the bounded card | Rows 30-35: a filtered list, not a bounded one | Goes for comments. |
| `shared/commandFacts.ts:126`, `:142-143` | "Select some words inside one section first." and "These need words inside one section — this selection crosses a section break." as the greyed reasons on Add comment | Differences row 2 keeps greyed-with-reason; the words are the studio's own | Stay; not in any source, so they are the Difference's words. |

### Help (`apps/studio/src/pages/help/helpContent.ts`)

| Where | Today | Goes or changes |
|---|---|---|
| `:284` | "Select any words, then use the Insert menu or right-click: either offers the three things that attach to a range — a comment, a link to a source passage, and on-screen text or a quote card." | Changes: the right-click menu holds the comment and the link, not on-screen text or a quote card (Part 2). |
| `:308` | the "@" menu's acts, "Add comment" first | Unchanged by these records. |
| `:461-462` | "Comments: Select words and add a note. It sticks to those words as you edit, and says so plainly if it comes loose. Reply under a comment to answer it; resolving it closes the thread." | Changes: the card beside the words, the Comments tab; "says so plainly if it comes loose" waits on the open point. |
| `:466` | a cue written as a comment starting "Cue:" | Unchanged. |
| `:492`, `:510-512` | View ▸ Marks and the comment fill, "Resolving a comment fades the fill further" | Changes: View ▸ Comments' three rows; no fill on resolved words. |
| `:1517`, `:1535-1536` | a shared project's comments; the Commenter role "Reads, comments and replies" | Stays (Steps 13). |

### Other studio surfaces that say "comment"

- `pages/account/AccountWindow.tsx:530-582`: the Notifications choice "Comments": "All comments", "Comments for you", "None", with Google's own blurbs. This is `notification-settings.md`'s surface (FROM_PATTERN), not this audit's; unchanged.
- `apps/studio/src/pages/editor/packaging/PackagingView.tsx:547` "Pinned comment" and `ProjectNodeView.tsx:56`: a YouTube field, not a document comment; out of scope.
- `features/session/tutorialSeed.ts:88-89`, `:211-219`: the tutorial project's three comments; content, not chrome; they will show in the new cards.
- `features/sharing/react/RolePill.tsx:27` "Commenting": the role pill (S-16's surface); unchanged.
- `pages/share/ShareWindow.tsx:77` "Commenter": the Share dialog's role word; unchanged.
- `pages/editor/InspectorTab.tsx:828-1234` (the Takes card: "Previous version", "Choose a version", "Name for this version", "Put back") and `TimelineLanes.tsx:406` ("No takes yet. File a take on a section to keep a version of it."): a section's takes, not the document's version history; out of these records' scope, and a vocabulary collision ("version" for a take) for the main session to weigh under ADR 0039.

### The reader's link (`apps/share/src/client/comments.ts`, `commentsLogic.ts`, `pageBanner.ts`, `pageRewrite.ts`)

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `comments.ts:140-161` | a "Comment" button appears under the selection (`:143`, `:158-160`) | Row 4: a control in the margin beside the line (Docs' bubble); row 1: a toolbar button. The reader's page has no toolbar, so the margin control is its one way in | Changes: the control sits in the margin, not under the words. |
| `comments.ts:181-197` | a form with "Your name" (`:121`), "Comment" (`:120`), "Send" (`:122`), "Cancel" (`:123`), placed by the script | Rows 5-8: the box beside the words, headed by the name, with "Comment" and "Cancel" | Changes: "Send" becomes "Comment"; the box stands beside the words. "Your name" has no words in any source read (Frame.io's name-and-email step is a search summary only, the surface audit row 53); an open point below. |
| `comments.ts:124-126`, `:133-135` | "Type your name first.", "Write the comment first.", "That did not go through. Try again." (and their Arabic) | No source gives the words of these | Open point: record them under `a-problem-with-the-service.md` or cut. |
| `comments.ts:246` | a list "Comments on this section" under each section | Rows 10-13: the card beside its words; rows 28-35: one list of every comment at the side | Changes: cards beside the words and one list at the side; nothing under a section. |
| `commentsLogic.ts:97-112` | each card: the quoted words, the text, the name; no time | Rows 11-13: name (with picture), time, text; no quoted words | Changes: add the time, drop the quote. A reader has no picture; an open point. |
| `commentsLogic.ts:98` | an empty section lists nothing | — | Stays. |
| `pageBanner.ts:43-46`, `:67-68`; `pageRewrite.ts:59-67` | the banner and the script that loads the comments layer | Not these records' (the surface audit row 53 names the banner) | Unchanged here. |
| No reply, no resolve, no edit or delete of one's own comment on the reader's page | — | Rows 15-21 | Added, or recorded as a Difference of the reader's link (ADR 0235 `road-0b`); the main session's call. |

### The comment emails (`apps/share/src/sharingEmails.ts`, `commentNoticeMailer.ts`, `commentNotices.ts`)

Measured against `comment-notification-emails.md` (its rows in brackets).

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `sharingEmails.ts:56-58`, `:81-83`, `:278` | the subject "[name] commented on [project]", "[name] replied on [project]", "[name] mentioned you in [project]" | [2] the subject "[file name] - [comment]"; [3] the heading "[name] added a comment to [file name]"; [4] "[name] mentioned you" | Changes: the subject and the heading take the record's forms; the reply heading has no source ([4]: "no source shows ... anyone's for a reply"). |
| `sharingEmails.ts:285-286` | the passage in a quote bar, then the text | [6] the passage with the commented words highlighted; [7]-[9] the author with their picture, "New", the text | Changes: add the author and "New"; highlight the words in the passage. |
| `sharingEmails.ts:287-288` | "Reply" (a button that opens the studio with the Reply field) and "Open" | [10]-[11] a Reply field and button in the email; [12] "Resolve"; [13] "Open" | The in-email field is Gmail's dynamic email; the record's own head says the studio follows Figma's grouping and Google's screen. An open point: keep Reply as a link (a Difference to record) or build the field. "Resolve" is missing. |
| `sharingEmails.ts:290-292` | "To change which comment emails you get, open Notifications." | [15] "Notification settings" | Changes the link's words. |
| `commentNotices.ts:42` | one email per person after five minutes | [Steps 5] Figma: "every 30 minutes" | Changes to 30 minutes, or a Difference with a reason (ADR 0236's stated limit says the five minutes "is the session's pick"). |
| `commentNotices.ts:178-188` | who is emailed: the people mentioned, the thread's participants on a reply, and the owner and editors who chose all comments | [Steps 1-3] | Stays. |

## Part 2: every place the right-click menu shows

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `app/contextMenus.ts:123-174` | the selection menu: `edit.cut`, `edit.copy`, `edit.paste` · `edit.undo`, `edit.selectAll` · seven marks (bold, italic, underline, strikethrough, emphasis, highlight, color) · `edit.addOnScreenText`, `edit.addQuoteCard`, `edit.addShotRow` · `edit.toggleReel` · `edit.addComment`, `edit.linkSourcePassage`, `edit.addDoNotTranslate`, `edit.addPronunciation`, `edit.addBreathMark`: 22 rows in six groups | Rows 5-7 · 8-9 · 1-3 · 10-11: eleven rows in four groups (the record's Differences row 6 folds Microsoft's "see more" into the list); Strikethrough, Emphasis mark, Highlight, Text colour and the eight studio acts leave (Differences row 7) | Changes: the four groups above; the eleven other rows go from this menu and keep their homes in Insert, Markers, the toolbar, "@" and "/". |
| `app/contextMenus.ts:522` | only `edit.undo` is kept from printing its shortcut; the seven marks and Add comment print theirs (`ContextMenu.tsx:398-402`, `:371`) | Steps 5: no shortcut in the menu (Apple, Microsoft) | Changes: no row prints a shortcut; `aria-keyshortcuts` stays or goes with it. |
| `ContextMenu.tsx:15-22` | the head: "the SAME menu the bar drops", the menu bar's row style with the ✓ column and the shortcut column | Steps 5 | Changes: the head cites the record; no shortcut column here. |
| `ContextMenu.tsx:119`, `:161-188` | placed at the pointer, clamped to the viewport with an 8px margin; a menu taller than the window is pinned to its top (`:166`, `:173`), which is the jump the brief saw | Steps 2: at the pointer, "above or below" the selected content (Apple); with eleven rows the menu fits at the pointer | Changes by the row count alone; the clamp stays. |
| `ContextMenu.tsx:276-297` | closes on a mousedown outside, Escape, resize and scroll | Steps 7: a choice, Escape (focus returns to the opener), a click outside | Stays; scroll and resize are the studio's own extension, already named as such in `research/keyboard-and-popover-contracts.md`. |
| `ContextMenu.tsx:363` | no submenus | Steps 5 | Stays. |
| `ContextMenu.tsx:366`, `:378` | a greyed row keeps its reason in a tooltip | Differences rows 1-2 | Stays. |
| `ContextMenu.tsx:351-352` | `role="menu"` named "Selection" (`contextMenus.ts:124`) | Steps 5: no title; the label is for screen readers only | Stays as the accessible name; nothing visible. |
| `EditorPage.tsx:4593-4650` | the studio's menu opens only on a selection in the manuscript; a caret and every field keep the browser's menu | Differences row 2 (ADR 0033 §2) | Stays. |
| `EditorPage.tsx:5972-5983` | the menu rendered at the click point | Steps 2 | Stays. |
| `EditorPage.tsx:5992-6000` | the stacked-marks chooser (ADR 0054) borrows `ContextMenu` with the label "Marks" | Not a context menu; the comments record's Steps 9 | Unchanged by this record; its own precedent stays ADR 0054's. |
| `PreferencesWindow.tsx:423-443` | the right-click preference: "Right-click in the writing", "The studio's menu over a selection" with its blurb naming "the studio's actions", "Always the browser's menu", and "Panels, tree rows and the project bar always show the studio's menu." | Differences row 2 | Stays; its blurb (`:431`) changes with the menu's rows. |
| `helpContent.ts:1160-1179` | "Menus, keys and right-click": "every right-click item ... comes from one list"; the caret rule | Steps 5-7 | Changes: the paragraph names the menu's four groups. |
| `helpContent.ts:284`, `:809`, `:939`, `:1482` | Help says on-screen text, a quote card, a shot-list row, a pronunciation guide and Keep as-is are added "from the Insert menu or right-click" | Differences row 7: those rows leave the menu | Changes: "from the Insert menu, the toolbar or the @ menu". |
| `contextMenus.ts:195-296` | the Document, Section, Material, Panel and Deliverable menus | Not this record's; the surface audit rows 8 and 10 name their gaps (bare format names, no Open, Rename or Delete) | Unchanged here; each needs its own record or goes. |
| `app/precedents.test.ts:413` | the guard's suffix net misses `ContextMenu.tsx`, and its words live in `contextMenus.ts` and `commands.ts` as constants the guard cannot read | ADR 0237 §3 and its Consequences: words are written where they are shown, or the file is declared | Changes: `ContextMenu.tsx` joins FROM_PATTERN with a `Precedent:` line; the rows' labels are the registry's, so the main session decides how the guard reads them. |

## Part 3: every place version history shows

| Where | Today | The record | Goes or changes |
|---|---|---|---|
| `PropertiesPanel.tsx:46-52` | the dock's tabs: Inspector, "Version history", Craft; `:217-227` the panel rendered inside the tab | Row 6 and Differences row 1: a panel that takes the right side in place of the dock while it is open; not a tab | Goes: the tab. The dock's tabs become Inspector, Comments, Craft (the comments record's Differences row 1). |
| `PropertiesPanel.tsx:22-25`, `:117-124` | the panel lazy-loaded with the tab; `pickedVersion`, `onPickVersion`, `onVersionRestored`, `revealLockDraft` threaded through the dock | — | Rewired to the history view. |
| `EditorPage.tsx:2806-2809` (`openVersions`), `:740-741`, `:4822` | File ▸ Version history opens the dock on the tab | Rows 1-3: the Last edit clock, or File ▸ Version history ▸ See version history, open the panel | Changes: the File row becomes a submenu with rows 3 and 4; a Last edit clock joins the project bar (Differences row 2). |
| `commands.ts:1133-1138` | `file.versionHistory`, "Version history", File ▸ history | Rows 2-3 | Changes: "Version history ▸" with "See version history". |
| `commands.ts:1141-1158` | `file.lockDraft`, "Name this draft…", opens the panel's name field | Row 4: File ▸ Version history ▸ "Name current version", a box with Save (row 5) | Changes the words and the place; the box replaces the bar below. |
| `EditorPage.tsx:2319-2321`, `:3295-3302` | a "lock-draft" reveal (`openLockDraft`) opens the history tab on its name field | Row 4 | Goes with the bar. |
| `EditorPage.tsx:3161-3166` | the tree's "reveal" action opens the history tab | Rows 1-3 | Goes with the tree row. |
| `VersionHistoryPanel.tsx:90-115`, `:65` | "Name this draft" field and button at the top of the panel; a blank name becomes "Untitled draft" | No source has a field in the panel (the surface audit, row 17); Google's box takes a name and Save (rows 4-5) | Goes. |
| `VersionHistoryPanel.tsx:161-187` | the change note: "What changed in this version", Save, Cancel, "Say what changed" / "Edit what changed" | No source (ADR 0198's note) | An open point below. |
| `VersionHistoryPanel.tsx:223` | the rename field "Version name" | Row 15: the name typed in place, kept with Enter | Changes to typing in place. |
| `versionHistoryModel.ts:74` | "A deleted account" for a person whose name is gone | No source | Goes or is recorded; the main session's call. |
| `VersionHistoryPanel.tsx:405-408` | "Only show named versions" | Row 7 | Stays. |
| `VersionHistoryPanel.tsx:421` | "Named versions" as its own group first | Row 7: one list with the toggle | Goes. |
| `versionHistoryModel.ts:88-98` | "Today", "Yesterday", dates as headings | No source; row 10: every version by date and time, row 12: Expand groups them | Goes; Expand replaces the day headings. |
| `VersionHistoryPanel.tsx:230-256` | the row: the name, the time, each editor with a dot and name, "[N] words", the note | Rows 9-11; "[N] words" and the note have no source | Changes: "[N] words" goes; the note is ADR 0198's change note (an open point below). |
| `VersionHistoryPanel.tsx:257-281` | "Name this version" / "Rename this version" and "Restore this version" as buttons inside the picked row; "Say what changed" | Row 13 "More" holding rows 14-18; row 25 "Restore this version" at the top of the page | Changes: a More menu per row; Restore at the top of the page. |
| `VersionHistoryPanel.tsx:263-275` | "Restore this version? Your current draft stays one Undo (⌘Z) away." / "Restore this version? The page as it is now stays in the history." with Restore and Cancel | Rows 25-26: "Restore this version" then "Restore" | Changes: the two sentences go; the confirmation is "Restore". |
| `VersionHistoryPanel.tsx:312`, `:411-415` | "Older versions could not be loaded. Try again." / "The version history could not be loaded." with "Try again" | `a-problem-with-the-service.md` | Changes to that record's words. |
| `VersionHistoryPanel.tsx:434`, `:437`, `:441-443` | "Opening…"; "No named versions yet." / "No saved versions yet. Each time you save, a version is kept here — or name this draft above."; "Show older versions" | No source for the empty lines; Figma "Show older" | Goes; "Show older versions" becomes "Show older" or the record's Expand. |
| `VersionHistoryPanel.tsx:117-125`, `roleLimits.ts:17-19` | a viewer's or commenter's Name and Restore greyed with the reason | Differences row 3 | Stays. |
| `VersionLens.tsx:171` | the centre region named "Past version" | Row 21: the page | Changes the name. |
| `VersionLens.tsx:174` | "Read-only" kicker | No source | Goes. |
| `VersionLens.tsx:175-176` | the version's name or time as a heading | Rows 9-10 in the list; no source puts a heading over the page | Goes. |
| `VersionLens.tsx:178-180` | "Return to manuscript" | Row 27 "Back" at the top left | Changes. |
| `VersionLens.tsx:182-191` | the editors repeated over the page | Row 11 in the list | Goes. |
| `VersionLens.tsx:198`, `:202` | "Compared with the page as it is now." / "Changes since [x]."; "Who made each change is no longer kept for this version." | No source | Goes, or recorded as a Difference with S-7's reason (the steps gone from the server). |
| `VersionLens.tsx:139-160` | added words highlighted in each person's colour, removed words struck through | Row 21 | Stays. |
| No Restore at the top of the page; no Show changes; no Total / Edit n of n; no Expand; no Make a copy; no More menu | — | Rows 12, 13, 17, 22-26 | Added. |
| `projectTreeModel.ts:335`, `:736-742` | a "Versions" row with a count that opens the history tab | Rows 1-3 are the ways in; no source puts a version row in a document tree (the surface audit, row 8) | Goes. |
| `LineageLine.tsx:126` | "See what changed there" opens Version history on the newer save (`EditorPage.tsx:3234-3271`, `pendingComparison`) | — | Rewired to the history view; its own words are `LineageLine`'s (in LEGACY under `EditorPage`'s row). |
| `features/sharing/offlineNotice.ts:16-18`; `sharedProjectsEngine.ts:861` | "Review" opens Version history on the offline changes (`StudioProvider.tsx:2551`); the kept version is named "Offline changes, [time]" | `working-offline-on-a-shared-item.md` (FROM_PATTERN) | Rewired; words unchanged. |
| `tutorialSeed.ts:105` | the tutorial project's named version "First full draft" | Content, not chrome | Unchanged. |
| `helpContent.ts:683`, `:1090`, `:1112`, `:1118-1119`, `:1303`, `:1556`, `:1559-1560` | "Properties ▸ Version history" and "Properties > Version history" in two glossary entries, and the saving page's "every save is a point you can go back to" | Rows 1-3 | Changes: "File ▸ Version history" and the clock; the sharing entry's "lists the project's versions by day" changes with the day headings. |
| `pages/editor/versionHistory.css:178` | the note form "is the Inspector's comment composer" | — | Changes with the bar. |

## Part 4: the frozen list, row by row (`apps/studio/src/app/precedents.test.ts`)

`LEGACY_CEILING` is 40 (`:410`). A row leaves when its file cites a pattern record and joins `FROM_PATTERN` (`:306-332`).

- **The comments rebuild** takes off `pages/editor/CommentReplies.tsx` (`:363`, unit "ADR 0236 S-15") and `pages/editor/MentionField.tsx` (`:364`), and their census rows (`:281`, `:285`); the ceiling goes to 38. `pages/editor/InspectorTab.tsx` (`:383`) stays: its other cards are unrecorded, but the Comments card leaves it, and the new files (the margin cards, the Comments tab) go straight into `FROM_PATTERN` citing `comments-in-a-document.md`. `pages/editor/FindingsPanel.tsx` (`:381`), `pages/editor/canvas/FormattingToolbar.tsx` (`:398`) and `pages/editor/canvas/AtMenu.tsx` (`:399`) stay; comments leave Findings. `pages/editor/PropertiesPanel.tsx` (`:386`) stays until the dock itself is recorded, though its tabs change.
- **The right-click rebuild** takes no row off: `pages/editor/ContextMenu.tsx` is outside the suffix net (`:413`) and in neither list. It joins `FROM_PATTERN` citing `the-text-context-menu.md`; the ceiling does not move.
- **The version-history rebuild** takes off `pages/editor/VersionHistoryPanel.tsx` (`:360`, "ADR 0236 S-14") and `pages/editor/VersionLens.tsx` (`:361`), and their census rows (`:232`, `:236`); the ceiling goes to 36. `pages/editor/EditorPage.tsx` (`:366`) stays.

## Part 5: open points for the main session

1. **A comment whose words were deleted.** No source read gives a rule or a word (the record's Steps 11). The studio keeps such a comment as "Detached" and lists it in Findings. Under ADR 0237 the words go; what the card shows, and whether the comment stays in the list without a highlight, needs a source or an owner ruling.
2. **Action items** (rows 22-24, "Assign to", "Assign"). Docs has them; the studio has no task record. The record lists them; the unit either builds them or the main session adds a Differences row.
3. **The reader's link.** "Your name", the three error lines and "Send" have no source; Frame.io's name-and-email step is a search summary only. A fetched source, or a Differences row on the reader's link's own record (`road-0b`), is needed before its form is rebuilt. A reader has no picture (row 6).
4. **The comment emails.** Reply as a link rather than an in-email field, "Resolve" missing, the subject and heading forms, and the five-minute wait against Figma's 30 minutes: each is a change or a Differences row on `comment-notification-emails.md`.
5. **"Say what changed"** (ADR 0198's change note on a saved version, printed by a copy deck's start-here page). No version-history source has it; Figma's nearest is "Description of the changes made" on a named version. Keep it with a Differences row citing ADR 0198, or move it off the panel.
6. **The margin.** The comments record puts the card beside the words on the right (rows 9-10). The studio's centre has no margin lane today; the rebuild adds one, with Minimize comments (row 38) for a narrow centre. Where the cards go in a right-to-left paragraph has no source (Steps 12).
7. **The other right-click menus** (Document, Section, Material, Panel, Deliverable in `contextMenus.ts:195-296`) are outside the text-menu record; the surface audit's rows 8 and 10 name their gaps.
8. **The dock's tabs** become Inspector, Comments, Craft. `PropertiesPanel.tsx`'s own precedent line (After Effects' Properties panel) is a research entry, not a pattern record; the dock stays in LEGACY.

## Pages read this pass (2026-09-25)

Reached and used: Google Docs help 65129, 179738, 161768, 57859, 45893, 6033474, 190843; Google Accessibility Help 6239410, 6282736; Google Workspace Updates 2021-02 (locating new comments), 2024-02 (manage comments faster), 2017-08, 2023-03; Google's role words via `research/team-sharing-in-docs-figma-notion.md`; Baz Roberts (13) comments and (17) version history; OpenStax 3.4, 3.9, 5.6; Microsoft "Using modern comments in Word", "Modern Comments in Word", "Use a screen reader to add, read, and delete comments in Word", "Delete a comment", "Insert, delete, or change a comment" (Word 2019 for Mac), "Track changes and view, add, or edit comments" (iPad), "Create or edit a hyperlink", "Look up words in the thesaurus", "Translate text into a different language", "Change the track changes color", "View previous versions of Office files", "Use the Mini toolbar"; Microsoft Learn "Menus and context menus", "Command bar flyout", "Windows 7 Menus"; Apple HIG "Context menus" through its data feed; Notion "Comments, mentions & reactions", "Delete & restore content"; Figma "Comment on files", "View and manage comments", "Guide to comments in Figma", "View a file's version history"; the corpus entries `research/annotated-text-interaction.md`, `research/comment-review-surfaces-and-add-flow.md`, `research/keyboard-and-popover-contracts.md`, `research/team-sharing-in-docs-figma-notion.md`, `research/trash-and-version-history-patterns.md` (no comment rows).

Reached and empty for this pass: OpenStax 3.1, 3.6, 3.8 (no right-click menu, no comment box); Google's "Edit & view text from right to left" 65166 (nothing on comments); Microsoft "Track Changes Options" (no Margin option on the page as it is now).

Not reached: Apple's HIG page as HTML (no text served; its JSON feed was read instead); Microsoft "Get insights into what you're working on with Smart Lookup" (HTTP 404), so Word's right-click "Search" row has no source; no Google page names Comment or Link in the right-click menu; no page read gives a Docs comment card's placeholder, a rule for deleted words, or the side of the cards in a right-to-left document.
