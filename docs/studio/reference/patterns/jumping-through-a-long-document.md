# Jumping through a long document on a phone

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session. The desk's form is the Navigator's tree beside the page (`a-section-in-the-project-tree.md`). This record is the phone form: a position cue at the foot of the page, and the document's outline as a sheet from it. Evidence: `../mobile-page-journey-2026-09-25.md` Part 4._

- **Pattern:** reading a long document on a phone, the writer sees which part they are in from a small control at the bottom of the screen. A tap on it opens the document's headings from the bottom, and a tap on a heading goes there and closes the list.
- **Sources:**
  - Pages for iPhone, "Quick navigation", https://support.apple.com/guide/pages-iphone/quick-navigation-tan72488052/ios, and "Table of contents", https://support.apple.com/guide/pages-iphone/table-of-contents-tan5b8c588d6/ios
  - Pages for iPhone, "Add and format sections" (Pass A's copy Pass A's capture `pages-iphone-sections.txt` (not filed))
  - Google Docs Help, "Use a document outline", Android https://support.google.com/docs/answer/6367684?hl=en&co=GENIE.Platform%3DAndroid and iPhone `...%3DiOS`
  - Bear FAQ, "Table of Contents and Backlinks", https://bear.app/faq/how-to-use-the-info-panel-table-of-contents-and-backlinks-in-bear/
  - Apple HIG, "Scroll views", https://developer.apple.com/design/human-interface-guidelines/scroll-views
  - Where they differ: Docs opens its outline from More, and Bear from ⓘ at the top; Pages opens it from the page number button at the bottom. This record follows Pages, because its button is also the position cue that ADR 0110 found no precedent for, and it is at the thumb.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — | The page number button "at the bottom center of the screen" (Pages). It shows where the reader is and opens the navigation. "If you don't see a page number button, tap [the More button] and turn Navigator on." |
| 2 | other control | — | The view it opens: "Tap the page number button at the bottom of the screen, then tap Table of Contents at the bottom of the view that opens." (Pages). Docs: "The outline will open on the bottom." |
| 3 | heading | Table of Contents | The list's name (Pages). Docs: "Document outline". |
| 4 | link | [heading] | One entry per heading: "Entries in the TOC are links, so you can tap a link to jump to that page." "Tap an entry to jump to that page and close the table of contents." (Pages). Docs: "Tap the heading you want to go to in the document. You will move to that place in the document." Bear: "Click or tap any heading in the ToC to quickly navigate to that part of the note." |
| 5 | button | Close document outline | Closes the list without going anywhere (Docs). |
| 6 | other control | — | Back to the start: "Tap the status bar (the border displaying the time, above the Pages toolbar)." (Pages). |
| 7 | other control | — | The scroll indicator "shows whether the currently visible content is near the beginning, middle, or end of the view" (HIG). |

## Sizes, states and gestures

- **The position control (row 1):**
  - centred at the page's foot, above the safe area, with a 44px target;
  - its label is the title of the section in view, truncated at the end in the title's own direction. The studio already computes that section for the tree: "The scroll-spy's answer, so the outline can light the section the viewport is showing" (`EditorPage.tsx:3080-3084`, `visibleSectionId`);
  - it shows only when the page is not being edited, since while editing the bar holds the edge;
  - it moves out of the way of Pass A's tab bar when that is up (to settle with Pass A).
- **The outline sheet (rows 2 to 5):**
  - a sheet from the bottom (Pass A's sheet record), at medium height, taller by a drag;
  - one row per section, in order, each at least 44px, holding the title (in its own direction, ADR 0242 §6), the role's word and the section's length, as the desk's tree shows them;
  - the section in view is marked (`aria-current="location"`);
  - each row also has the reorder handle (`reordering-in-a-list-by-touch.md`) and a "•••" (`a-section-heading-on-a-phone.md`);
  - it closes by the handle's swipe down, by a tap outside, or after a jump.
- **The jump:**
  - The page scrolls so the heading stands at the top of the view, with the caret at the heading's start.
  - The page is not focused, so no keyboard rises, until the writer taps the text.
  - HIG: scroll "back to the insertion point as soon as they begin to enter text"; ProseMirror's own scroll does that.
- **Gestures:** tap; a swipe down on the sheet's handle to close; a hold or the handle to reorder.

## Steps

1. The writer, reading, sees "Payoff beat" at the page's foot.
2. The writer taps it. The outline rises from the bottom, with "Payoff beat" marked.
3. The writer taps "Hook". The sheet closes, and the page stands at the Hook's heading.
4. The writer taps into the text and types. The keyboard rises, the bar stands on it, and the position control goes.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | [section title] | the studio's page has sections and no pages, so the cue names the section | ADR 0014 (one continuous page) |
| 1 | Outline | the control's name for a screen reader, followed by the section's title and its place: "[title], 3 of 9" | the corpus's name for the job (`research/tracking-position-in-long-documents.md`); open point for the vocabulary check |
| 1 | always on | Pages asks for Navigator to be turned on first; the studio's page always has sections | this record |
| 3 | Outline | the sheet's heading, the same word as row 1 | open point for the vocabulary check |
| 4 | [title] · [role] · [length] | the desk tree's facts for each section | `a-section-in-the-project-tree.md` |
| 5 | not shown | the sheet closes by its handle or a tap outside (Pass A's sheet record); a close button would be a second way in the same place | Pass A's sheet record |
| 6 | the outline's first row | the status-bar tap may not reach the page's own scroller on iOS | device check K8 |
