# Suggesting edits

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-17._

- **Pattern:** Changing someone's text as a suggestion instead of an edit: the person switches from Editing to Suggesting, what they type and delete shows in the text and in a card in the margin, and someone who may edit accepts or rejects each suggestion, one at a time or all at once.
- **Sources:** eighteen, read in one pass from late on 2026-09-24 into the date below, but for Google's words for the roles, which the grounding read on 2026-09-23. The record follows Google Docs, the product ADR 0236 names for this unit and whose three roles (editor, commenter, viewer) are the studio's. Where the sources differ: the switch has three modes in Docs (Editing, Suggesting, Viewing), in Overleaf (Editing, Reviewing, Viewing) and in Word (Microsoft's page names an "Editing or Reviewing mode", and PCWorld its Viewing mode); Notion has one item, "Suggest edits", in the page's ••• menu, with "Suggesting" and an X at the top of the page while it is on, and "Stop" beside the item. The record takes the three-mode switch, the form three of the four share, and Docs' word "Suggesting", which Notion also uses. Word marks added text with an underline, and tracks everyone's changes or only one's own (For Everyone, Just Mine); the record follows Docs, which shows added text in a colour and has no such choice. The card in the margin names the change the same way in Docs and in Notion ("Delete: “…”"). Accept and Reject are the words of Docs, Word and Notion alike; Overleaf's are "Accept selected changes" and "Reject selected changes". Docs' Viewing shows the document without suggestions; Word's shows it with every change accepted (PCWorld).
  - Google Docs Editors Help, "Suggest edits in Google Docs", computer: https://support.google.com/docs/answer/6033474 ("Select the text you want to change. A button appears on the right margin. Click Suggest edits"; "At the top right, click Editing"; "You’ll see your change in a new color. Anything you delete will be crossed out."; "Click Accept or Reject"; Tools, Review suggested edits, "Accept all or Reject all"; "People can suggest edits when you give them permission to comment on or edit your document.")
  - Google Docs Editors Help, "Keyboard shortcuts for Google Docs": https://support.google.com/docs/answer/179738 ("Switch to editing", "Switch to suggesting", "Switch to viewing", "Move to next suggestion", "Move to previous suggestion", "Review suggested edits")
  - Google Accessibility Help, "Collaborate & comment with a screen reader": https://support.google.com/accessibility/answer/6239410 (View, Mode, Suggesting; "presented as “deleted”" and "“inserted”"; the “Reply” edit field; Accessibility, Comments, "Accept suggestion" and "Reject suggestion"; the review box's “Preview suggestions”, Preview “Accept all” and Preview “Reject all”)
  - Google Workspace Learning Center, "Google Docs cheat sheet": https://support.google.com/a/users/answer/9299931 (Editor: share, edit, suggest, comment; Commenter: suggest, comment; Viewer: none), and "Switch from Microsoft Word to Google Docs": https://support.google.com/a/users/answer/9310150 ("Your suggestions won’t change the original text until the document owner approves them.")
  - Google's own words for the roles, from the grounding `reference/shared-projects-grounding-2026-09-23.md` A §2 (support.google.com/docs/answer/16722399): Commenter "You can add comments and make suggestions, but you can't change the file's content."; Editor "You can make changes to the file, accept or reject suggestions, and add comments."
  - OpenStax, "Workplace Software and Skills", 3.6 Navigating Google Docs: https://openstax.org/books/workplace-software-skills/pages/3-6-navigating-google-docs (Figure 3.40, a screenshot of the mode menu, read by the session: Editing "Edit document directly", Suggesting "Edits become suggestions", Viewing "Read or print final document"; Figure 3.41, the Tools menu with Review suggested edits)
  - Thibault Martin, "Google Docs can preview suggestions", 2025-02-18: https://ergaster.org/til/gdocs-preview-suggestions/ (three screenshots of the live Docs screen, "the 2025 screen" below, read by the session: the card with the suggester's initial, name, "12:36 Today" and "Replace: “…” with “…”"; the box headed "Suggested edits" with up and down arrows, "Accept all", "Reject all", Preview "Accept all" and a close ×; the Tools menu)
  - Baz Roberts, "Google Docs (13) – Adding comments & suggesting", 2016: https://bazroberts.com/2016/04/24/google-docs-adding-comments-suggesting/ (the tick and the cross; "lines with little arrows above and below it to show where it starts and ends"; the “Show suggested edits” menu; a confirmation after Accept all)
  - Wandering Words Media, "Google Docs Basics": https://wanderingwordsmedia.com/google-docs-basics/ (the card for a moved word, in the page's own quoting: Delete: this", Add: "this.)
  - PCWorld, Alaina Yee, "How to track changes in Google Docs", 2022-02-01: https://www.pcworld.com/article/606677/how-to-track-changes-in-google-docs.html (a commenter kept in Suggesting mode; the box's up and down arrows; Viewing shows the document without the suggestions; the differences from Word)
  - Toronto Metropolitan University, "Suggested Edits in Google Docs", 2014-07-09: https://www.torontomu.ca/google/news/Archive/suggested-edits-in-google-docs/ (viewers do not see suggested edits until they are accepted)
  - CloudShed, "How to Use Suggesting Mode in Google Docs to Track Changes", 2025: https://www.onlinelearning.cloudshedtraining.co.uk/post/how-to-use-suggesting-mode-in-google-docs-to-track-changes (View, Mode, Suggesting; "a green box around the new content")
  - CustomGuide, "Track Changes in Google Docs": https://www.customguide.com/course/google-docs/track-changes-in-google-docs (Editing is "the mode you're in by default"; Viewing "Lets you view the document read-only")
  - Spreadsheet Point, "How to Accept All Changes in Google Docs": https://spreadsheetpoint.com/how-to-accept-all-changes-in-google-docs/ (the “Show suggested edits” drop-down list in the review box)
  - Microsoft Support, "Track changes in Word": https://support.microsoft.com/en-us/office/track-changes-in-word-197ba630-0f5f-4a8e-9a77-3712475e806a, and "Accept or reject tracked changes in Word": https://support.microsoft.com/en-us/office/accept-or-reject-tracked-changes-in-word-b2dac7d8-f497-4e94-81bd-d64e62eee0e8 ("Deletions are marked with a strikethrough, and additions are marked with an underline. Different authors' changes are indicated with different colors."; the card that "displays the commentor name and the option to accept or reject")
  - Notion Help, "Suggested edits": https://www.notion.com/help/suggested-edits, and its screenshot, read by the session (the card: name, "4m", ✓, ✗, "Delete: “Campaign overview”", "Reply..."; "You must have Can comment access and above to suggest edits.")
  - Overleaf, "Reviewing and reviewers": https://docs.overleaf.com/collaborating/reviewing-and-reviewers, and "Track changes": https://docs.overleaf.com/collaborating/track-changes (a Reviewer "cannot change to Editing"; "If you only have review or view access, you won't be able to change your mode.")
  - The research corpus, `research/several-people-on-one-piece-of-writing.md` §2 (Final Draft shows a collaborator's changes in "the same color as their cursor")
- **Date:** 2026-09-25

## Elements

_Rows 1 to 12 are the switch; rows 13 to 17 are the text; rows 18 to 26 are the card in the margin; rows 27 to 30 are Docs' keyboard route through suggestions; rows 31 to 41 are the review box. A Docs shortcut is written for Windows first, then the Mac._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Editing | The mode button at the right end of the toolbar, a pencil and the mode's name (OpenStax fig. 3.40; Docs help "At the top right, click Editing"); opens the menu of rows 2 to 7. It shows the mode the person is in: Editing by default for an editor (CustomGuide, Baz Roberts), Suggesting while suggesting (Docs help: "If you don't find Suggesting on the toolbar"). A narrow window shows the icon alone (PCWorld, and the 2025 screen). |
| 2 | menu item | Editing | Changes go straight into the document. First of three, each with an icon and a line under it (OpenStax fig. 3.40). |
| 3 | text | Edit document directly | The line under Editing (OpenStax fig. 3.40). |
| 4 | menu item | Suggesting | What this person types or deletes from now on becomes a suggestion, and the original text stays until someone accepts it (Docs help, Learning Center). |
| 5 | text | Edits become suggestions | The line under Suggesting (OpenStax fig. 3.40). |
| 6 | menu item | Viewing | Read-only (CustomGuide); shows the document without the suggestions (PCWorld), with the toolbar's edit options unavailable (Baz Roberts). |
| 7 | text | Read or print final document | The line under Viewing (OpenStax fig. 3.40). |
| 8 | menu item | Mode | In the View menu; holds the same three modes (Google Accessibility Help: "Open the View menu. Select Mode and then Suggesting."; CloudShed). |
| 9 | other control | Switch to editing | Keyboard: Ctrl + Alt + Shift + z; ⌘ + Option + Shift + z (Docs shortcuts). |
| 10 | other control | Switch to suggesting | Keyboard: Ctrl + Alt + Shift + x; ⌘ + Option + Shift + x (Docs shortcuts). |
| 11 | other control | Switch to viewing | Keyboard: Ctrl + Alt + Shift + c; ⌘ + Option + Shift + c (Docs shortcuts). |
| 12 | button | Suggest edits | Appears in the right margin when text is selected; the way in to suggesting a change to that text (Docs help). |
| 13 | text | — | Added text shows in a colour of the suggester's own (Docs help: "a new color"; Word: each author a different colour; Final Draft: the colour of their cursor). |
| 14 | text | — | Deleted text is crossed out in the same colour and stays on the page until the suggestion is accepted (Docs help, Learning Center). |
| 15 | text | — | Small marks at the start and end of each suggestion show where it begins and ends (Baz Roberts: "lines with little arrows above and below it"; CloudShed: "a green box around the new content"). |
| 16 | text | inserted | What a screen reader presents for added text (Google Accessibility Help). |
| 17 | text | deleted | What a screen reader presents for deleted text (Google Accessibility Help). |
| 18 | text | [name] | Heads the card, beside the suggester's picture or initial (the 2025 screen, Notion's screen; Word's card "displays the commentor name"). |
| 19 | text | [time] | When the suggestion was made, under the name (the 2025 screen shows "12:36 Today"; Notion's "4m"). |
| 20 | text | Replace: “[old text]” with “[new text]” | Names a replacement. "Replace:" is bold and the quoted texts are in italics (the 2025 screen). |
| 21 | text | Add: “[text]” | Names an addition, in the form of row 20 (Wandering Words, for Docs). |
| 22 | text | Delete: “[text]” | Names a deletion (Notion's screen; Wandering Words, for Docs). A moved word shows as a Delete and an Add (Wandering Words). |
| 23 | button | Accept | A tick on the card; the change becomes part of the text (Docs help: "If the owner approves your suggestions, they replace the original text."; Notion: "Your page’s contents will update accordingly."; Word's card). |
| 24 | button | Reject | A cross on the card; the suggestion goes and the original text is back (Baz Roberts; Notion "The suggestion will disappear."). |
| 25 | field | Reply | Under the suggestion; a comment on it, to explain or discuss it (Google Accessibility Help: the “Reply” edit field; Notion's field reads "Reply..."). |
| 26 | button | Reply | Posts that comment under the suggestion (Docs help: "type a comment. Then click Reply."). |
| 27 | menu item | Move to next suggestion | Puts the cursor at the start of the next suggestion. In Accessibility, Comments; keyboard: holding Ctrl + Alt, press n then u (Google Accessibility Help, Docs shortcuts). |
| 28 | menu item | Move to previous suggestion | The same, backwards; holding Ctrl + Alt, press p then u. |
| 29 | menu item | Accept suggestion | Accepts the suggestion at the cursor. In Accessibility, Comments (Google Accessibility Help). |
| 30 | menu item | Reject suggestion | Rejects it (Google Accessibility Help). |
| 31 | menu item | Review suggested edits | In the Tools menu; opens the box of rows 32 to 41 at the top right of the page (Docs help, OpenStax fig. 3.41, the 2025 screen). Keyboard: holding Ctrl + Alt, press o then u (Docs shortcuts). |
| 32 | heading | Suggested edits | Heads the box (the 2025 screen). |
| 33 | button | — | An up arrow beside the heading; goes to the suggestion before (PCWorld, the 2025 screen). Docs' name for this move is row 28's. |
| 34 | button | — | A down arrow; goes to the next suggestion (PCWorld, the 2025 screen). Docs' name for this move is row 27's. |
| 35 | button | Accept all | Accepts every suggestion in the document; the box's filled button (Docs help, the 2025 screen). |
| 36 | button | Reject all | Rejects every suggestion; outlined, under Accept all (Docs help, the 2025 screen). |
| 37 | other control | Preview suggestions | The drop-down under the heading; changes only what the page shows, not the document (Google Accessibility Help). |
| 38 | menu item | Show suggested edits | What the drop-down shows when the box opens: the suggestions in the text as rows 13 to 15 draw them (Baz Roberts, Spreadsheet Point). |
| 39 | menu item | Preview "Accept all" | Shows the document as if every suggestion were accepted (Google Accessibility Help; chosen on the 2025 screen). |
| 40 | menu item | Preview "Reject all" | Shows the document as if every suggestion were rejected, the original text (Google Accessibility Help, PCWorld). |
| 41 | button | — | A cross at the box's top right; closes it (the 2025 screen). |

## Steps

1. An editor presses Editing (row 1). The menu shows rows 2 to 7. The editor picks Suggesting (or View, Mode, Suggesting, or row 10). The button now names Suggesting. The person chooses the mode themselves: Docs' steps are the suggester's own, and Overleaf's switch "automatically turns on Track Changes for you". Word instead turns Track Changes on from its Review tab, For Everyone or Just Mine.
2. A commenter opens the document. They work in Suggesting and cannot switch to Editing (PCWorld: "Sharing with Commenter permissions will keep contributers in Suggesting mode."; Overleaf: "If you only have review or view access, you won't be able to change your mode."). No source says how Docs shows the Editing item to a commenter.
3. A viewer cannot suggest. Docs' help sends them to Request edit access, or to ask the owner to share the document with them as a Commenter or Editor. A viewer does not see suggestions until they are accepted (TMU, 2014). Notion: "You must have Can comment access and above to suggest edits."
4. The person types and deletes in Suggesting. Added text shows in their colour (row 13), deleted text is crossed out (row 14), and marks show where each suggestion begins and ends (row 15). A card appears in the margin beside it with rows 18 and 19 and one of rows 20 to 22. A person's changes to their own suggested text are not tracked again (PCWorld). Selecting text also shows Suggest edits in the right margin (row 12), another way in (Docs help).
5. To explain a suggestion, the person clicks it, types in Reply (row 25) and presses Reply (row 26).
6. The document's owner is told: Docs emails the owner "about your suggestions"; Notion sends an inbox notification. The email's words belong to the comment-email record.
7. An editor or the owner clicks a card. Accept (row 23) puts the change into the text; Reject (row 24) removes the suggestion and leaves the original text. Undo takes either back (PCWorld: Ctrl + Z, or Edit, Undo). Rows 27 to 30 do the same from the keyboard. Notion shows the same tick and cross on hover, with an emoji reaction beside them.
8. The editor opens Tools, Review suggested edits (row 31). The box shows rows 32 to 41. The arrows move from suggestion to suggestion; Preview suggestions (row 37) shows the page with all accepted or all rejected; Accept all (row 35) or Reject all (row 36) settles every suggestion, and a confirmation says it is done (Baz Roberts; its words are not given). The cross (row 41) closes the box.
9. Anyone picks Viewing (row 6). The page shows the document without the suggestions, read-only.
10. A Word file with tracked changes opened in Docs shows them as suggestions, and a Docs file saved as Word turns its suggestions into tracked changes (Docs help).

Notion limits suggestions to text, to-do, heading and list blocks, and lets the page's owner stop them with Lock page; no other source has either.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 20 | Replace: | Row 20's line drawn in its parts, the verb in bold and the quoted words in italics, as the 2025 screen draws it | the record's words, in their parts; S-17's build, 2026-10-16 |
| 20 | “[old text]” with “[new text]” | The same line's quoted part | the record's words, in their parts; S-17's build, 2026-10-16 |
| 21 | Add: | Row 21's verb, in bold as row 20's is | the record's words, in their parts; S-17's build, 2026-10-16 |
| 22 | Delete: | Row 22's verb, in bold as row 20's is | the record's words, in their parts; S-17's build, 2026-10-16 |
| 21, 22 | “[text]” | Rows 21 and 22's quoted part, in italics | the record's words, in their parts; S-17's build, 2026-10-16 |
| 41 | Close | The cross's name, on hover and for a screen reader; no source gives one. The studio names every icon button on hover | S-17's build, 2026-10-16 |
| Steps 8 | Suggestions accepted. | The confirmation after Accept all (Baz Roberts shows one and gives no words), a passing notice as the studio's others are (`notices-that-pass.md`) | S-17's build, 2026-10-16 |
| Steps 8 | Suggestions rejected. | The same after Reject all | S-17's build, 2026-10-16 |
| 27, 28, 33, 34, 35, 36 | There are no suggested edits. | The reason on a greyed row or arrow while the document holds no suggestion: the studio greys a command that cannot act, with its reason, and never hides it | ADR 0236 §2a; S-17's build, 2026-10-16 |
| 29, 30 | Put the cursor in a suggestion first. | The reason on Accept suggestion and Reject suggestion while the cursor is in none | ADR 0236 §2a; S-17's build, 2026-10-16 |
| 24, 36 | You can reject only your own suggestions. | A commenter withdraws their own suggestions and no one else's (the grounding's B.7, Nutrient's reviewer); their cross on another person's is greyed with this reason | ADR 0236 §2a; S-17's build, 2026-10-16 |
| 2, 23, 35 | the same words, greyed for a commenter with the reason "You can comment on this project but not change it." (`roleLimits.ts`) | Steps 2: a commenter cannot switch to Editing, and no source shows how Docs draws the item; the studio shows a choice a role cannot use greyed, with its reason | ADR 0236 §2a; S-17's build, 2026-10-16 |
| 1 | View only | A viewer has no mode to pick (Steps 3), so the corner shows what it had before this unit: Docs' "View only" (`a-waiting-access-request.md`, its source "Can't edit a file") | kept from S-6b (ADR 0236 §1.8) |
| 1 | Request edit access | A viewer's and a commenter's way to ask for more: S-16's button and its window with a note (`a-waiting-access-request.md` rows 3 to 5, Docs' word), beside the mode button | S-16 (ADR 0236 §6) |
| 1 | Your request to edit was sent. | What Send request says once sent (`notices-that-pass.md`) | S-16 (ADR 0236 §6) |
| 2, 4, 5 | Suggesting greyed with the reason "Sign in to suggest." for someone in the project by its link with no account; their Request edit access opens sign-in | A suggestion carries its suggester's name, so with no account there is none, as there is no comment (S-13's "Sign in to comment", `a-link-visitor-without-an-account.md`); the words follow that button's. The server refuses such a person's suggestion too | ADR 0236 §2a; S-17's build, 2026-10-16 |
| 12 | not shown | The studio has no button in the margin for a new comment either; Suggesting is reached from the mode button, View ▸ Mode and its keys (rows 1, 8, 10) | S-17's build, 2026-10-16 |
| 27 to 31 | the same words, in the Edit menu, without Docs' keys | The studio has no Tools or Accessibility menu; Edit holds its other acts on the text. Docs' keys for these are two-key sequences, which the studio's keys do not take | S-17's build, 2026-10-16 |
| 13, 14 | not shown: in Suggesting, formatting, a section's title and a heading cannot be changed | The suggestion marks hold text and a paragraph's break and nothing else (the grounding's C.1); Notion also suggests in some blocks only. A change the rewrite cannot express is not made (the grounding's C.2) | S-17's build, 2026-10-16 |
| 13, 14, 18 | the suggester's colour is their colour in the project, the one their caret, their face and their changes in the history have; the card's face is ringed in it, as their face at the top right is | One colour per person in a project (`person_color`, S-14), which the server sends each studio as it joins; Final Draft draws a collaborator's changes in the colour of their cursor (source above). No source rings a card's face; the studio's faces at the top right are ringed this way | S-17's build, 2026-10-16 |
| 20 to 22 | the quoted words without the spaces at their ends, on the card and in the email | The page and the mark keep the spaces; a space just inside a quote mark reads as a stray character. A suggestion of spaces alone is quoted as it is | S-17's build, 2026-10-16 |
| Steps 4 | ¶ | A suggested new paragraph, or a suggestion to join two, shows as a pilcrow at the paragraph's end, added or crossed out in the suggester's colour: a break has no character for the marks to sit on, and no source shows how Docs draws one | S-17's build, 2026-10-16 |
| 6, 40 | Viewing and Preview "Reject all" show a suggested new paragraph as two paragraphs | The page cannot draw one paragraph as two without changing the document; the words read as they will | S-17's build, 2026-10-16 |
| 37 | closing the box shows the suggestions again | The preview belongs to the box: with the box closed nothing would say the page is a preview, and a preview takes no typing | S-17's build, 2026-10-16 |
| 1 to 41 | on a phone: the suggestions in the text, with no card and no mode button; a commenter's page on a phone takes no typing | A phone's comments are its own design (the comments sheet, ADR 0247); suggesting on a phone waits for a design of its own | ADR 0247; S-17's brief |
