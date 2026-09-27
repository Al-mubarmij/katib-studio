# Word count on a phone

_A pattern record (ADR 0237), for a surface the phone's path needs and no record held. Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. Rewritten 2026-09-27 by P2A (ADR 0247) to the phone design the owner approved (`../phone-design-2026-09-26/phone-design.md` §6.14, Part 2 decisions 3 and 24): the figure is off until the writer turns it on, and the statistics are a sheet of their own._

- **Pattern:** the desk's status bar does not fit a phone. The writer opens the document's statistics as a short sheet: its language, its save state, its length, its words, its reading time, its runtime target. With words selected, the sheet counts the selection. A small counter showing the one figure the writer watches can be turned on; it sits near the bottom of the page, a tap on it opens the statistics, and the writer drags it to a corner.
- **Sources:**
  - Pages for iPhone, "Show word count and other statistics", https://support.apple.com/guide/pages-iphone/show-word-count-and-other-statistics-tand47165437/15.3/ios/1.0: "Tap [the More button] at the top of the screen, tap View Options, then tap Show Word Count."; "The word count appears near the bottom of the screen—you can drag it to a corner to reposition it."; "To see other statistics, tap the word counter."; "select the text that you want to check—the count updates to reflect only the selected text."
  - Ulysses, "Everything at Your Fingertips: The Dashboard on iPhone", https://stories.ulysses.app/the-dashboard-on-iphone/: Progress shows "your text's number of characters, words, and average reading time"
  - Apple HIG, "Lists and tables", https://developer.apple.com/design/human-interface-guidelines/lists-and-tables (a label leading and its value trailing, Settings' form)
  - Where they differ: Pages shows its statistics from the counter; Ulysses from its dashboard. This record follows Pages for the counter and its sheet, and adds the document's More as the sheet's first door (Pages' own route to the setting).
- **Date:** 2026-09-25 (sources); rewritten 2026-09-27

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | toggle | Show Word Count | In the document's More ▸ View Options; turns the counter on (Pages). |
| 2 | button | [one figure: Pages "word count"] | The counter near the bottom of the screen; tapping it opens the statistics (Pages). |
| 3 | other control | — | The counter's place: dragged to a corner (Pages). |
| 4 | text | [each statistic: Pages characters with and without spaces, words, paragraphs, pages] | The statistics, each a row; with text selected they count the selection (Pages). |

## Steps

1. The writer opens More ▸ Word count. A short sheet rises over the lower part of the page, titled by the document's format, a row per figure.
2. The writer turns on View options ▸ Show Word Count. The counter shows near the bottom of the page.
3. The writer drags the counter to the top right corner. It stays there.
4. The writer selects a passage and opens Word count. The sheet reads "Selection" and counts only the passage.

## Sizes, states and gestures

- **The sheet:** a nonmodal panel sheet as tall as its rows (`a-sheet-and-its-heights.md`), so the page stays in view above it; plain rows of 48, the label leading and the value trailing. Closed by its close glyph, a swipe down, or the system back.
- **The counter:** the lead figure at 13 in a 32px pill of the overlay's colour, inside a 44px target, near the bottom of the page in the middle. It hides while the keyboard is up (the bar on the keyboard holds that edge). Off by default; whether it shows and where it stands are remembered by the browser.
- **Doors:** More ▸ Word count; the Outline's head line (`jumping-through-a-long-document.md`); the counter.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | 4 min run · 0:45 · 6 min read · 1,240 words | the studio's lead figure is the format's own length, not a word count: the run time for a script, the clock for a Short, the read time for a newsletter, the words for an article | the phone design's Part 2, decision 3 (ADR 0247) |
| 4 | Language · Saved · Length · Words · Reading · Runtime target | the desk's status bar facts, in its order and words: the project's language, the save state (the one place it shows while nothing is wrong), the length in the format's unit, the words, the reading clock where the format states a pace, and the runtime target where a spoken format has one. The design's "Speaking" row is left out: on a spoken format the length is the run time, the speaking figure itself, and the desk states it once (ADR 0042; `honestClock.test.tsx`) | the phone design's §6.14 |
| 4 | Document | the sheet's title is the document's format ("Video script"), or, for a document with none, the desk's word for it (`EditorPage.tsx`'s status bar) | the phone design's §6.14 |
| 4 | Selection | the sheet's title while words are selected | Pages: "the count updates to reflect only the selected text" |
| 4 | Saving… · Unsaved changes · Syncing · Offline · Saved to this device | the save state's own words where it is not "Saved" (`SaveStatus.tsx`) | ADR 0011; ADR 0236 |
| — | Close | the sheet's close glyph takes the desk's word | the phone design's Part 2, decision 9 |
