# Moving through a long document on a phone

_A journey record (ADR 0237), Pass B of the mobile grounding. The evidence is in `../mobile-page-journey-2026-09-25.md` Part 4. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** a writer scrolls a long script on a phone, sees which section they are in, jumps to another section, and comes back to where they were writing.
- **Who walks it:** every writer of a long piece: a video script, an article, a newsletter.
- **Primary product:** Pages for iPhone. Its page number button sits "at the bottom of the screen" and opens the Table of Contents, whose entries jump and close ([PG-NAV] [PG-TOC]). It is the one first-party phone source read that gives both a position cue and a jump from it.
- **Cross-checks:** Docs' document outline, which "will open on the bottom" [GD-OUT-A] [GD-OUT-I]; Bear's ToC [BEAR-TOC]; Notes' collapsible sections [NOTES-FMT]; HIG "Scroll views" [HIG-SV].
- **Sources:**
  - https://support.apple.com/guide/pages-iphone/quick-navigation-tan72488052/ios
  - https://support.apple.com/guide/pages-iphone/table-of-contents-tan5b8c588d6/ios
  - https://support.google.com/docs/answer/6367684?hl=en&co=GENIE.Platform%3DAndroid
  - https://bear.app/faq/how-to-use-the-info-panel-table-of-contents-and-backlinks-in-bear/
  - https://developer.apple.com/design/human-interface-guidelines/scroll-views
  - `reference/first-hand-phone-walk-2026-09-25.md`
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | swipes to scroll | the page moves; the system's indicator shows how far | — (the system's) | HIG: the indicator "shows whether the currently visible content is near the beginning, middle, or end of the view" |
| 2 | phone | looks at the foot of the page, keyboard down | the position control with the current section's title | `../jumping-through-a-long-document.md` | Pages: "the page number button at the bottom center of the screen" |
| 3 | phone | taps it | the outline sheet from the bottom, the current section marked | same | Docs: "The outline will open on the bottom." |
| 4 | phone | taps a section | the sheet closes; the page at that heading | same | Pages: "Tap an entry to jump to that page and close the table of contents." |
| 5 | phone | taps into the page and types | the page back at the caret | — (ProseMirror's own scroll) | HIG: "scroll back to the insertion point as soon as they begin to enter text" |

**Counts:** jump to a section 2 taps, 1 sheet (today 2 taps and a scroll in a half-height tree, with no cue while writing) · see where I am 0 taps (today not possible).

## Variants

- **Today's studio:**
  - No cue while writing, because the status bar is hidden at compact width.
  - The tree is a 406px half-height dock (`editor.css:774-778`) with 32px rows, and 16 of its rows are reachable only by scrolling inside it (`reference/first-hand-phone-walk-2026-09-25.md`).
  - Tapping a section row returns to the page.
- **Keyboard up:** no position control. The bar holds the edge, and the caret is the cue.
- **Back to the start:** the outline's first row. A tap on the iOS status bar, if it reaches the page's scroller (K8).
- **Another document in the project:** the Navigator (Pass A's navigation stack), not the outline.
- **Tablet, regular width:** the Navigator's tree beside the page is the outline, with 44px rows under a coarse pointer (Pass A's tablet layouts).
- **Arabic titles:** each row in its title's direction (ADR 0242 §6).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | the control shows the section's title, not a page number | the studio's page is one continuous page with sections and no pages | ADR 0014 |
| 2 | it shows only with the keyboard down | with the keyboard up the bar holds the bottom edge | Pages' own bar rule [PG-QF]; M3-TB |
| 3 | the outline sheet also holds the reorder | the ADR 0242 draft moves sections "in the outline, not on the page" | ADR 0242 draft, Stated limits; `sections-on-a-phone.md` |
