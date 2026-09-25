# First-hand walk on the phone shell: the main session, local build, 2026-09-25

The browser pane's mobile preset: 375 by 812, an Android Chrome user agent, touch, dark theme. Measurements were read from the live page with `getBoundingClientRect` and computed styles.

## The library (the front door)

- **The top.** A bar holding only the word "Menu", 56px tall. There is no screen title.
- **The brand block.** Under the bar, "KATIB STUDIO" and the mark take about 400px.
- **Three desktop buttons, stacked one per row:** "Add a Project Copy (.ktb)…", "Import older writing (.txt, .md, .docx)…" and "+ New project". The file extensions and the ellipses are desktop words.
- **Then** the search field.
- **The first project card starts about 535px down**, past the middle of the screen. The cards are full width, each with a ⋮ button ("More actions for YouTube video"). A card has no long-press menu and no swipe action.
- **Sign in is not on the screen.** The desktop library shows it at the top right.
- **"Menu" opens a bottom sheet with the whole desktop menu bar in it:**
  - its headings are File, Edit, Insert, Markers, View and Help;
  - it holds 118 rows, and in the library 108 of them are greyed out: Undo, Bold, Split section here, Add comment and every other editing act;
  - 25 rows show desktop shortcuts ("Ctrl+S", "Ctrl+Alt+M") on a phone;
  - project acts sit in it with no project open ("Rename…", "Use this one in the hand-off").

## A project open (the Write area)

- **Three bars before the page, 149px in all:**
  - the "Menu" bar (56px);
  - the project bar: "← Library", the project name and "Hand off" (56px);
  - the desktop formatting toolbar (37px): B, I, U, S, the emphasis mark, highlight, text colour and the two direction buttons.
- **No bar sits above the keyboard.** The formatting stays at the top of the screen, away from the thumb and the keyboard.
- **The recovery banner** ("Unsaved changes from a previous session were found…", with Restore and Dismiss) adds 129px. The page then starts at y 326, 40% of the way down the screen.
- **The page column is 263px wide on a 375px screen:** 32px at the start and 80px at the end.
- **Section headings keep the desktop's 160px end padding** (the ADR 0242 fault). Each heading has 103px for its title, so "Payoff beat" breaks onto two lines.
- **The section tool row (+ ×)** floats beside the Hook heading, a desktop hover control drawn on a touch screen.
- **The bottom bar**, `nav` "Workspace areas": four buttons, "Write", "Navigator", "Inspector" and "Shelf", each 52px tall.
  - There is no Deliverables area.
  - The words are the desktop's panel names.

## Navigator

- It replaces the page. It keeps the desktop header "NAVIGATOR" with its "Hide navigator" chevron and the "PROJECT" section toggle.
- **The dock is 406px tall inside a 667px body**, and below it the screen is black. The tree scrolls inside that dock: 330px showing out of 856px. So the tree seems to stop at "Packaging", and 16 rows (Deliverables to Keywords) are reachable only by scrolling a half-height box.
- **Rows are 32px tall**, under the 44pt the platforms ask for.
- **There is no push navigation.** Tapping a row does not open the document in a new screen with a back button.

## Inspector

- The whole right dock replaces the page. It is not a sheet over the page, as ADR 0110 §2 decided.
- It keeps the desktop header "PROPERTIES" with its collapse chevron, and the tabs Inspector, Comments and Craft, each 39px tall.
- Its cards carry uppercase eyebrow labels (SECTION, KEYWORDS, SOURCES, TAKES).

## Shelf

- Also full screen: the tabs Findings and Rhythm, with a desktop collapse chevron.
- It shows the desktop's filter pair, Role and Condition, side by side.
- A black strip about 28px tall sits between the panel and the bottom bar.

## Hand off

- **"Hand off" opens the hand-off page, and the bottom bar keeps "Write" selected.** The page is not an area of the bar, so the bar shows the wrong place.
- **The recovery banner covers its top.**
- **A pinned footer takes the bottom 20%:** "1 document · 9 files · about 3 KB · youtube-video-2026-09-25/ inside YouTube video — 2026-09-25.zip" and "Make the folder". What is left to read is about 300px between the banner and the footer.
- **"Make the folder" downloads a zip.** It does not use the phone's share sheet, and nothing says where the file goes.
- **Nothing is wider than the screen:** the page's `scrollWidth` equals its width.

## In short

The shell is the desktop's panels shown one at a time, each keeping its desktop header, chevron, row height, menu and words. No screen was designed from how a phone app does that job.
