# A status readout on a phone

_A pattern record (ADR 0237), for a surface the phone's path needs and no record held. Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Pattern:** the desk's status bar does not fit a phone. The one figure a writer watches (length, reading time or runtime) floats as a small counter near the bottom of the page. Tapping it opens the rest of the status facts in one short sheet: the save state, reading time, length, the runtime target. Selecting text makes the counter count the selection.
- **Sources:**
  - Pages for iPhone, "Show word count and other statistics", https://support.apple.com/guide/pages-iphone/show-word-count-and-other-statistics-tand47165437/15.3/ios/1.0: "Tap [the More button] at the top of the screen, tap View Options, then tap Show Word Count."; "The word count appears near the bottom of the screen—you can drag it to a corner to reposition it."; "To see other statistics, tap the word counter."; "To display another statistic in the counter, tap it."; "select the text that you want to check—the count updates to reflect only the selected text."
  - Obsidian Help, "Status bar", https://help.obsidian.md/status-bar (source text: github.com/obsidianmd/obsidian-help, en/User interface/Status bar.md): it shows "small bits of information in the bottom right corner of the window"; what the mobile app shows in its place is not stated (not found).
  - Apple HIG, Toolbars, https://developer.apple.com/design/human-interface-guidelines/toolbars: "Consider temporarily hiding toolbars for a distraction-free experience".
  - Where they differ: only Pages documents a phone's readout; Obsidian's page covers the desk. This record follows Pages.
- **Date:** 2026-09-25 (sources); written 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | [one figure: Pages "word count"] | shows the figure; tapping it opens the statistics |
| 2 | menu item | [each statistic: Pages characters with and without spaces, words, paragraphs, pages] | picks which one the counter shows |
| 3 | other control | — (the counter's place: dragged to a corner) | moves it out of the way |

## Steps

1. The writer turns the counter on from the document's More ▸ View Options (Pages), or finds it on. It shows near the bottom of the page.
2. The writer taps it. A list of the statistics opens; tapping one makes the counter show it.
3. The writer selects a passage. The counter counts only the selection.

## Sizes, states and gestures

- The counter: a small pill, its hit region 44 pt tall, off the page's text column, above the bottom safe area.
- It hides while the keyboard is up; Pass B's bar above the keyboard holds that edge then.
- Gesture: drag to a corner (Pages).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | the desk's length readout and "Reading ≈ [minutes]" (`EditorPage.tsx`, status bar, `ed-statusbar-length`, `ed-statusbar-clocks`) | the studio's figures are length and time, not words alone | ADR 0039 for the words; which figure shows first is the owner's |
| 2 | the sheet holds the desk's status facts, in the desk's order: the format ("[Format]"), the save state ("Saving…", "Unsaved changes", "Saved [time]"; in a shared project "Saved", "Syncing", "Offline", "Saved to this device"), "Reading ≈ [minutes]", the length, "Runtime target" (`EditorPage.tsx:5156-5165`; `SaveStatus.tsx:42-63`) | the studio's status bar has more than statistics; on a phone they are hidden today (`editor.css:506`, "its readouts clip at this width") | this record; the sheet is `a-sheet-and-its-heights.md` |
| — | while there are unsaved changes, the document's top bar holds a "Save" button | the studio saves only when asked (ADR 0011) and no phone precedent does; with the status bar hidden, nothing on a phone says the work is unsaved | for the owner: ADR 0011 against HIG File management ("avoid making people take an explicit action to save") and Pages ("Pages automatically saves your document as you work") |
| 3 | no drag | a dragged position is a layout setting the studio would have to keep; the counter's one place is enough | this record |
