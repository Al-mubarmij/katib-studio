# Jumping through a long document on a phone

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Rewritten 2026-09-27 by P2A (ADR 0247) to the phone design the owner approved (`../phone-design-2026-09-26/phone-design.md` §6.10, Part 2 decisions 3 and 4): the Outline opens from an icon in the top bar, not from a position control at the page's foot. The desk's form is the Navigator's tree beside the page (`a-section-in-the-project-tree.md`) and the desk's Outline (roadmap row 56). Evidence: `../mobile-page-journey-2026-09-25.md` Part 4; `../../research/phone-writing-screen-precedents.md` §3._

- **Pattern:** reading a long document on a phone, the writer opens the document's outline from the top of the screen. A list of its headings rises from the bottom, with how long the document is at its head; a tap on a heading goes there and closes the list. The same list filters the headings, and in an edit mode it reorders them.
- **Sources:**
  - Ulysses, "Everything at Your Fingertips: The Dashboard on iPhone", https://stories.ulysses.app/the-dashboard-on-iphone/: "the dashboard on the iPhone is not a sidebar but an overlay"; Progress shows "your text's number of characters, words, and average reading time"; the Outline "displays all headings in a hierarchical order"
  - Ulysses Help, "Dashboard", https://help.ulysses.app/en_US/the-dashboard/dashboard: "you can see the sheet's statistics and goal from here"; a tap on a heading goes there
  - Pages for iPhone, "Table of contents", https://support.apple.com/guide/pages-iphone/table-of-contents-tan5b8c588d6/ios: "Tap an entry to jump to that page and close the table of contents."
  - Google Docs Help, "Use a document outline", Android https://support.google.com/docs/answer/6367684?hl=en&co=GENIE.Platform%3DAndroid and iPhone `...%3DiOS`: "Tap the heading you want to go to in the document. You will move to that place in the document."
  - Bear FAQ, "Table of Contents and Backlinks", https://bear.app/faq/how-to-use-the-info-panel-table-of-contents-and-backlinks-in-bear/: the table of contents opens from the top of the note
  - Apple HIG, "Toolbars", https://developer.apple.com/design/human-interface-guidelines/toolbars, and "Sheets", https://developer.apple.com/design/human-interface-guidelines/sheets
  - Where they differ: Pages opens its table of contents from a page number button at the bottom; Docs from More; Bear and Ulysses from the top. This record follows the top (Ulysses, Bear), because the owner ruled out anything floating at the page's foot and the foot belongs to the bar on the keyboard (§6.10; Part 2, decision 4). The figures at the list's head are Ulysses' (its dashboard holds the outline and the figures in one overlay).
- **Date:** 2026-09-25 (sources); rewritten 2026-09-27

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Outline | The icon in the document's top bar that opens the list (Ulysses' dashboard icon; Bear's top control). |
| 2 | heading | Outline | The list's name (Docs: "Document outline"; Ulysses: "Outline"). |
| 3 | text | [number of characters, words, and average reading time] | The document's figures at the list's head (Ulysses: Progress). |
| 4 | link | [heading] | One entry per heading: "Tap an entry to jump to that page and close the table of contents." (Pages). |
| 5 | button | Close document outline | Closes the list without going anywhere (Docs). |

## Sizes, states and gestures

- **The Outline icon (row 1):** a list glyph in a 48×48 target in the document's Reading bar (§6.2), before More. It shows as pressed while a filter is on. While the keyboard is up it is not in the bar: Done first.
- **The sheet (rows 2 to 5):** a panel sheet (`a-sheet-and-its-heights.md`) that opens at the large height, so the whole piece's shape is in view; dragged down it keeps the medium height (mock 19b). Its bar: "Outline", then "Edit" (while reordering, "Done"), then the close glyph.
- **The head line and the filter (row 3)** share one 44px row under the bar. The head line leads with the length in the format's own unit, in the ink, then the words and any target in the secondary ink ("4 min run · 576 words"). A tap on it opens Word count (`a-status-readout.md`). The filter trails, a pop-up button in the accent. While a filter is on, the head line counts its reach: "1 of 6 sections".
- **A row (row 4):** plain, 88px (64 for a section with no small line). Line 1 the section's small line as the page's heading shows it; line 2 its title, up to two lines; line 3 its opening words with its length trailing ("0:24"). The section in view is marked (`aria-current`). A row reads in its heading's direction: an Arabic document's rows run right to left.
- **The jump:** the sheet closes and the heading stands at the top of the page, under the bar. The page is not focused, so no keyboard rises until the writer taps the text.
- **A long press on a row** opens the section's menu (`a-section-heading-on-a-phone.md`).
- **Edit** shows the reorder handles (`reordering-in-a-list-by-touch.md`). It is not offered while a filter hides rows.

## Steps

1. The writer, reading, taps Outline in the top bar. The list rises at the large height, the section in view marked, "4 min run · 576 words" at its head.
2. The writer taps "How the word traveled". The sheet closes, and the page stands at that heading.
3. The writer opens the Outline again and picks "Marked as a Short" from the filter. The list shows the one marked section, the head line reads "1 of 6 sections", and the page dims the others. The Outline icon shows pressed.
4. The writer picks "All sections". Every row is back.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 3 | 4 min run · 576 words · Target 5 min | the studio's figure is the format's own length (run time for a script, read time for a newsletter, words for an article), then the words, then a spoken format's runtime target where one is set, in the status bar's words; Ulysses' characters, words and reading time are one format's figures | the phone design's Part 2, decision 3 (ADR 0247) |
| 3 | [n] of [total] sections | while a filter is on, the head line states its reach, the desk's own shown-of-total words (`ManuscriptMasthead.tsx`, the Keywords filter's count) | `research/keyword-filtering-presentation.md` (ADR 0079 addendum) |
| 3 | Filter | the list filters by what the desk's lenses showed; the menu's name is the desk Outline's (row 56) | the phone design's §6.10 |
| 3 | All sections · Marked as a Short · Linked to a source · No source linked · [keyword] | the filter's choices replace the desk's Skim, Coverage and Shorts lenses and its Keywords filter over the page; a choice filters the list and the page | the phone design's §6.10 and Part 11 |
| 4 | [small line] · [title] · [opening words] · [length] | the page heading's facts, the title, and Skim's opening line, with the section's length in the format's unit (a clock for a spoken format, words otherwise) | the phone design's §6.10 |
| 5 | Close | the sheet's close glyph takes the desk's word for closing a sheet | the phone design's Part 2, decision 9 |
| 2 | Edit · Done | the edit mode that shows the reorder handles, in the bar's act place | `reordering-in-a-list-by-touch.md` row 3; the phone design's §6.10 |
| 4 | Outline | the list's own name for a screen reader | the phone design's Part 11 |
