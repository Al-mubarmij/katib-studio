# Reading a material beside the writing, on a phone and a tablet

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-09-25 by Pass C of the mobile grounding (Opus 5.5, a subagent). The desk's journey is `docs/studio/reference/patterns/journeys/reading-a-material-beside-the-writing.md`, whose phone line reads "Sources: not found"; this record fills it. Section 2 of `../mobile-instruments-journey-2026-09-25.md` holds the evidence. Draft for the main session._

- **Journey:** A writer keeps a source in view while writing on a phone or a tablet, reads more of it, opens it in full, and closes it.
- **Who walks it:** the writer, many times per session.
- **Primary product:** none among writing apps: no writing app documents this on a phone (Ulysses' split view is iPad and Mac only; Obsidian mobile switches notes; Notion: "There are no columns on mobile"). The path is copied from the platforms: Material 3's supporting pane at compact width and Apple's nonmodal sheet, whose own example is Notes. On a tablet, Ulysses' "Open in New Window" and iPadOS's windows.
- **Cross-checks:** Obsidian mobile (switching from the tab counter), Android's activity embedding (stacked below 840dp).
- **Sources:** Material 3, "Supporting pane", https://m3.material.io/foundations/layout/canonical-layouts/supporting-pane · Apple HIG, "Sheets", https://developer.apple.com/design/human-interface-guidelines/sheets, and "Split views" · Ulysses Help, "Split View", https://help.ulysses.app/en_US/dive-into-editing/split-view · Obsidian Help, "Mobile", https://obsidian.md/help/mobile · Apple, "Multitask on iPad with iPadOS 26", https://support.apple.com/en-us/125309. All read 2026-09-25 (`../mobile-instruments-evidence-2026-09-25/second-document-beside.md`).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | asks for the document beside the writing | a sheet below the writing, at the medium detent | `../patterns/reading-a-second-document-beside-the-writing.md` | "The supporting pane should appear below the focus pane. A bottom sheet can be useful for keeping focus on the primary pane" (Material) |
| 2 | app | reads; the writing above stays usable | the same | same record | "people use its functionality to affect the parent view without dismissing the sheet" (Apple) |
| 3 | app | drags the grabber up, or taps it | the large detent | same record | "they can also tap it to cycle through the detents" (Apple) |
| 4 | app | swipes the sheet down | the writing alone | same record | "People expect to swipe vertically to dismiss a sheet" (Apple) |

**Counts:** open 2 taps · read more 1 · close 1 · 0 typed fields.

## Variants

- **Obsidian mobile:** the tab counter, then the other note (2 taps); the same to come back (2). The writing leaves the screen.
- **Ulysses on iPad:** "Touch and hold the sheet in the sheet list and select 'Open in New Window.'" (2), after Windowed Apps is on.
- **iPadOS side by side:** drag an app "to the left or right edge of the screen" (1 drag); the divider sizes both.
- **The studio, on a phone (built, P2G):** More ▸ "Materials beside the [Script]" or Read beside ▸ the material, or a material row's long-press or ⋯ ▸ "Read beside the script" (2 taps); the sheet at the medium detent with the material's title and menu fixed and one scroll; the grabber to the large detent (1); Open in full pushes the material's page with Back (1); a swipe down closes (1). A linked passage's way back opens the sheet at the words (1); its words are underlined in the sheet as in the writing, and a tap on them goes back to the writing's words (1). The built record is `../materials-on-a-phone.md`.
- **The keyboard up:** the sheet drops to its bar so the caret stays in view, and rises again as the keyboard goes (ADR 0247 point 6).
- **A tablet, 840dp and up:** the desk's pane beside the writing with the window splitter. **600 to 839dp:** the sheet, docked. **Under 600dp:** the phone path. Resized across a line, the material stays open.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the desk's doors and words, reached on a phone through More and the row's long-press menu; the row's own is "Read beside the script", without the name its row already shows | One set of words; Pass A's menus | ADR 0244 point 3; the phone design §7.14 (ADR 0247) |
| 1 | the sheet's header is the material's title and its menu, fixed | "the pane's header (the material's title and its menu) stays fixed" | ADR 0244 point 3 |
| after 3 | Open in full pushes the material's page | the desk's header control | the desk's record |
| keyboard | the sheet drops to its bar while the keyboard is up | no precedent; follows from the nonmodal sheet | ADR 0247 point 6 |
| tablet | the pane with the window splitter at 840dp and up | ADR 0244's splitter; Material's 360dp is its default | ADR 0244 point 3 |
