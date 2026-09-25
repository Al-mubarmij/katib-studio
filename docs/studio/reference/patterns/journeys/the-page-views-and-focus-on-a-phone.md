# The page's views and focus on a phone

_A journey record (ADR 0237), Pass B of the mobile grounding. The evidence is in `../mobile-page-journey-2026-09-25.md` Part 9. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** on a phone, a writer changes how the page reads without changing it. They turn a lens on (Focus, Skim, Shorts, Coverage, and Pass C's Teleprompter, Preview, Side by side), change the text size, choose which marks show, and choose how comments show.
- **Who walks it:** every writer.
- **Primary product:** Pages for iPhone's More, then "View Options" ([PG-TOC], Pass A's capture `pages-iphone-wordcount.txt` (not filed)), and its Screen View with "the large A" and "the small A" [PG-SCREEN].
- **Cross-checks:** Ulysses' Typewriter Mode and text size [ULY-ED]; iA Writer's Focus Mode [IA-FOCUS]; the corpus's focus modes on mobile (`research/mobile-text-editing-and-rtl.md` Q4).
- **Sources:**
  - https://support.apple.com/guide/pages-iphone/view-an-optimized-version-of-your-document-tan320d2e8cf/ios
  - https://support.apple.com/guide/pages-iphone/table-of-contents-tan5b8c588d6/ios
  - https://help.ulysses.app/en_US/dive-into-editing/editor-customization-guide
  - https://ia.net/writer/support/editor/focus-mode
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | opens the page's overflow, then "View options" | the view options sheet | Pass A's overflow and sheet records | Pages: "Tap [the More button] [...] View Options" |
| 2 | phone | chooses a lens | the page in that lens; the sheet closes | — (the lens rows; no record yet) | "Focus lens", "Skim", "Shorts", "Coverage", "Teleprompter", "Preview", "Side by side" |
| 3 | phone | with the Focus lens on, types | the paragraph with the caret lit, the rest stepped back | — (`canvas/focus.ts`) | iA: Focus "Paragraph" |
| 4 | phone | chooses a text size | the page's text larger or smaller | — | "Standard", "Large", "Largest"; Pages: "tap the large A to increase the font size" |
| 5 | phone | chooses which marks show | the marks shown or hidden | — | "All", "None", "Source links", "Screen-note anchors", "[Shot list]", "Kept as-is" |
| 6 | phone | chooses how comments show | the highlight shown or hidden | `../a-comment-on-a-phone.md` | "Hide comments", "Minimize comments"; "Expand comments" greyed |

**Counts:** a lens 3 taps: overflow, View options, the lens (today 2 taps and a scroll in the Menu sheet) · text size 3.

## Variants

- **Today's studio:** the status bar, which holds the lens toggles, is hidden at compact width (`editor.css`, the compact block). Its own comment says the readouts "need a mobile home in a later phase".
- **Column width:** "Standard", "Wide" and "Full" are greyed with one line of reason on a phone, which already fills the width.
- **A hardware keyboard:** ⌘⇧F (Focus lens) and ⌘⇧K (Skim), as on the desk.
- **Tablet:** the desk's status bar and its toggles return at 600px and wider, at 44px under a coarse pointer.
- **Fixed Scrolling** (Ulysses: "keeps the current line in place vertically as you type [...] top, middle, or bottom of the screen"): not in the studio today; open point for the owner.
- **A lens that replaces the page** (Shorts, Skim) turns off the one it replaces, as on the desk.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | no swipe between lenses | no writing app read switches views by swipe; a page swipe competes with selection, the edge swipe and the comment sheet's swipe | changes AC-2.6 and AC §10.1; open point for the owner |
| 4 | three named steps, not Pages' two As | the desk's three steps are the studio's text size | `commands.ts` `view.textSize.*` |
