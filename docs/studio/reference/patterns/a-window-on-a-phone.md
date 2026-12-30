# A window on a phone: Preferences, Help, Sign in, Share

_2026-09-26: New project now opens a window on the desk, or a full-height sheet on a phone, with the project types, a Language dropdown (one row on a phone) and Create (ADR 0243 §1; `a-create-button-and-its-menu.md`). Where a row below describes New project as a menu of types, or says no language is asked at creation, it predates that._

_A pattern record (ADR 0237), for a surface the phone's path needs and no record held. Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Pattern:** the desk's floating windows (`StudioWindow`) become full-height sheets on a phone. A window whose desk form has a rail of categories (Preferences, Help) becomes a list inside the sheet: tapping a category pushes its page, with Back to the list, as in the phone's own Settings. A window with one short form (Sign in, About) keeps its content and takes the sheet's large height.
- **Sources:**
  - Apple HIG, Sheets, https://developer.apple.com/design/human-interface-guidelines/sheets: iOS compose-style sheets use the large, full height; iPadOS: "Prefer using the page or form sheet presentation styles"; Cancel at the leading edge, Done at the trailing edge.
  - Apple HIG, Lists and tables, https://developer.apple.com/design/human-interface-guidelines/lists-and-tables: "iOS Settings uses a hierarchy of lists to help people choose options".
  - Apple HIG, Settings, https://developer.apple.com/design/human-interface-guidelines/settings: task-specific options belong in the screens they affect; general settings in one place.
  - Apple HIG, Split views, https://developer.apple.com/design/human-interface-guidelines/split-views: "Prefer using a split view in a regular — not a compact — environment."
  - Material 3, Dialogs, https://m3.material.io/components/dialogs/guidelines, and Breakpoints, https://m3.material.io/foundations/layout/applying-layout/window-size-classes: at compact, a simple dialog or a full-screen dialog.
  - Notion Help, https://www.notion.com/help/workspaces-on-mobile: "Many more Notion settings are available on desktop. We've slimmed these down for mobile" (Notion drops settings on a phone; the studio does not, see Differences).
  - Where they differ: Material's full-screen dialog and Apple's large sheet are the same shape on a phone. This record follows Apple's sheet (swipe down to close, a grabber) because the studio's other phone panels are sheets. Notion's cut of the settings on mobile is not followed: the HIG says functionality stays the same across sizes.
- **Date:** 2026-09-25 (sources); written 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [the window's title] | names the sheet |
| 2 | button | "Done" (trailing) | closes the sheet |
| 3 | other control | — (the list of categories, where the desk has a rail) | each row pushes its page inside the sheet |
| 4 | button | — (Back, leading, on a category's page; accessible name "Back to [the window's title]") | returns to the list |
| 5 | other control | — (the page's own controls, unchanged) | the setting, the help page, the form |

## Steps

1. The person opens Preferences from the library's More. A sheet rises to full height with the list of categories.
2. The person taps a category. Its page slides in within the sheet, with Back.
3. The person taps Done, or swipes the sheet down. It closes.

## Sizes, states and gestures

- The sheet: the large height, under the top safe area; the list's rows 44 pt at least.
- On a tablet under 840 wide, a centred form sheet; from 840, the desk's window, as today.
- Gestures: swipe down to close; the system back goes back a page, then closes.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | each window's own title, as on the desk: "Sign in to Katib Studio" (`SignInWindow.tsx:208`) and the others (`StudioWindow` variants: about, account, deleted-documents, help, move-to-trash, no-access, offline-changes, preferences, share, sign-in) | one word, one thing | ADR 0039 |
| 2 | the desk window's close control, whose words stay | the window's own close is the studio's; Done is Apple's | kept; the look pass decides the glyph |
| 3 | Preferences' rail, "Preference categories" (`PreferencesWindow.tsx:310-313`), and Help's, "Help pages" (`HelpWindow.tsx:139-150`) | on a phone the rail becomes the first page of the sheet | this record |
| — | today every window is a centred card, 24px from the screen's edges (`studioWindow.css:16-28`), with its rail squeezed beside its page in about 327px | no phone form exists | this record |
| 3 | Put everything back to the studio’s defaults | Preferences' last row on a phone, in red, which asks in an alert first: the desk's reset, where Settings keeps its red Reset row; the desk's "Shortcuts" is left out, since it lists keys a phone does not have | the phone design, Part 8 (ADR 0247 P1E) |
| 5 | Speaking | General's first pace on a phone, a field inside its row on the number pad: the desk's field | ADR 0039; the phone design, Part 8 |
| 5 | Reading | General's second pace, the same way | ADR 0039; the phone design, Part 8 |
| 5 | words a minute | the unit after each pace's field: the desk's own | ADR 0039 |
| 5 | Text size | Editor's one choice on a phone, a checked list; "How wide the writing runs" and "Right-click in the writing" are left out | the phone design, Part 8 |
| 5 | Storage used | Backups' first fact on a phone, "[X] MB of about [Y] GB"; a phone's Backups has no folder to choose and no sentences | the phone design, Part 8 |
| 5 | This browser’s storage | Backups' second fact, "Protected" or "Not protected" | the phone design, Part 8 |
| 3 | Help pages | Studio help's list of pages on a phone: the desk rail's own name | ADR 0039 |
| 5 | Search help | the search band over Help's pages, its name and its placeholder | the phone design, Part 8 |
| 5 | Nothing here matches that. Try a plainer word — “chapters”, “save”, “sources”. | when a search of Help finds nothing: the desk's sentence | ADR 0039 |
| 5 | Open the YouTube video tutorial project; Open the Campaign tutorial project | on Getting started's page, as on the desk | ADR 0039 |
| 2 | the close glyph, named "Close", trailing; a form not yet sent has "Cancel" leading and its act trailing (Share's "Send", Sign in's none); Share with nothing typed has "Done" | one bar, never two: the desk's footer buttons move into the bar | the phone design, §3.2 and Part 8 |
