# A sheet and its heights

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** a panel rises from the bottom edge over part of the screen. It stops at a set height, and the person drags it taller, drags it shorter, or swipes it away. On a phone this is where a panel that sits beside the page on a desk goes: the Inspector, the Shelf, a status card, a menu of choices, a window such as Preferences.
- **Sources:**
  - Apple HIG, Sheets, https://developer.apple.com/design/human-interface-guidelines/sheets (change log March 24, 2026): a sheet on iOS and iPadOS can be modal or nonmodal; "Notes on iPhone and iPad uses a nonmodal sheet to let people format various text selections"; the system detents are large and medium; "Include a grabber… tap it to cycle through the detents… works with VoiceOver"; "Support swiping to dismiss"; "Display only one sheet at a time"; iPadOS: "Prefer using the page or form sheet presentation styles"; Cancel at the leading edge, Done at the trailing edge.
  - Apple HIG, Popovers, https://developer.apple.com/design/human-interface-guidelines/popovers: "Avoid displaying popovers in compact views… use… a sheet instead."
  - Apple HIG, Designing for iPadOS, https://developer.apple.com/design/human-interface-guidelines/designing-for-ipados: "minimizing modal interfaces and full-screen transitions".
  - Material 3, Bottom sheets, https://m3.material.io/components/bottom-sheets/guidelines: standard and modal sheets; a modal sheet is "used in mobile apps only"; the initial height is "capped at 50% of the screen height"; it is dismissed by an item, the scrim, a swipe down or a close control; the drag handle cycles the preset heights, with a single-pointer alternative; "On larger expanded breakpoints… a bottom sheet can be swapped for a side sheet"; "A predictive back swipe on a bottom sheet goes back to the previous screen" (M3 Gestures).
  - Material 3, Supporting pane, https://m3.material.io/foundations/layout/canonical-layouts/supporting-pane: its use cases include "Document editing and commenting"; at compact "A bottom sheet can be useful"; at expanded a fixed 360dp pane at the side.
  - Where they differ: Apple's medium detent is about half the screen; Material caps the first height at 50%. They agree. Apple lets a sheet be nonmodal, so the page stays usable above it; Material's standard sheet does the same. This record follows the nonmodal form for the Inspector and the Shelf (ADR 0003: non-modal; ADR 0110 §2 decided the same) and the modal form for a menu of choices and for a window.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — (the grabber, centred at the top edge) | drag to change height; tap to cycle the heights; a button to a screen reader |
| 2 | heading | [the sheet's title: "Inspector", "Preferences"] | names the sheet |
| 3 | button | "Done" (trailing), or a close glyph | closes the sheet |
| 4 | button | "Cancel" (leading, only where the sheet holds an unsaved change) | closes and drops the change |
| 5 | other control | — (the sheet's content, scrolling inside it once it is at its tallest) | the panel itself |
| 6 | other control | — (the scrim, on a modal sheet only) | closes the sheet |

## Steps

1. The person taps the control that opens the sheet. The sheet rises to its medium height; on a nonmodal sheet the page above stays live, with the selection still showing.
2. The person drags the grabber up. The sheet grows to its large height and its content scrolls inside it.
3. The person drags down or swipes down. The sheet returns to medium, then closes. Done, the scrim (modal only), or the system back also close it.

## Sizes, states and gestures

- Heights: medium, about half the screen (Apple's medium detent; Material's 50% cap); large, the full height below the top safe area. A menu-of-choices sheet is as tall as its rows, up to large.
- The grabber: its hit region at least 44×44 pt (HIG Accessibility), though it is drawn as a short bar. A sheet of one height standing on the keyboard, the box for a new comment, draws none: there is no height to drag to (mock 22; ADR 0247 P2B).
- A sheet may keep a docked toolbar at its foot, in its own colour (Previous and Next under a comment's thread, mock 21).
- A press on the bar's words (Cancel, the act) keeps the keyboard up until the word acts, so a sheet on the keyboard does not drop under the finger first (ADR 0247 P2B).
- The sheet's bottom padding includes `env(safe-area-inset-bottom)`.
- One sheet at a time (HIG). A second sheet replaces the first.
- Gestures: drag the grabber; swipe down to shrink or close; the system back closes it (M3 predictive back).
- On a tablet at medium width the sheet keeps a maximum width and centres (M3); at expanded width the Inspector is a side pane instead (see `the-tablet-sidebar-and-split-layouts.md`).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | the built Menu sheet draws a grabber that does nothing ("presentational… not yet wired", `MobileMenu.tsx:185`) | a grabber that does not drag or cycle is a control that lies | wire it, or remove it |
| 5 | on a phone the Properties sheet holds rows under group headings, not the desk's cards: the section's groups first, Document last; a choice, the takes, a keyword's sections, a source link and a Held Beat each push a page inside the sheet, with Back to where it came from (`the-navigation-stack.md`) | the desk's cards are a column of forms; a phone's inspector is a list, as iOS Settings and Pages' Format sheet are | the phone design's §6.12 (ADR 0247, P2C 2026-09-28) |
| 3 | Close menu | a sheet that is a menu (a screen's More, the create button's menu, a row's menu) closes by its glyph, and these are the glyph's name; the words were the built Menu sheet's (`MobileMenu.tsx`), and the glyph is Apple's close control | ADR 0247 point 3, for menu sheets only |
| 1 | Drag handle | the grabber's name to a screen reader; Apple's grabber has no words, and Material names this control the drag handle (Material 3, Bottom sheets) | ADR 0247 point 3 |
| 3 | Hide properties | the Inspector sheet's close; the desk dock's own collapse button for the same panel (`PropertiesPanel.tsx`) | ADR 0247 point 3 |
| 3 | Hide shelf | the Shelf sheet's close; the desk dock's own collapse button for the same panel (`Shelf.tsx`) | ADR 0247 point 3 |
| 3 | Close | the status sheet's close, and a window's on a phone; the desk's word for closing a window (`StudioWindow.tsx`) | ADR 0247 point 3 |
| 3 | — (a close glyph, an × in a 30px circle, at the bar's trailing end, named with the desk's word); a form not yet sent has Cancel leading and its act trailing, dimmed until it can run | one close on every sheet, where Pages' Format sheet closes; HIG Sheets, Cancel leading and Done trailing "or a close glyph" | the phone design's Part 2, decision 9 (ADR 0247) |
| 2 | Properties | the Inspector's sheet takes the desk's panel name as its name; its bar holds the segmented control "Inspector · Craft" in the title's place (HIG: a segmented control switches views "in a toolbar or inspector pane", `controls-on-a-phone.md`), and a page pushed inside shows its own title, leading-aligned as every bar's title is | the phone design's Part 2, decisions 10 and 23, and §6.12 (ADR 0247) |
