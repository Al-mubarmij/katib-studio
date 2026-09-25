# Search on a phone

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Journey:** a writer on a phone searches all their writing from the library, opens a result, and finds text inside the open document.
- **Who walks it:** every writer, a few times a week.
- **Primary product:** Google Drive for Android, for a search field at the top of the list ("At the top, tap Search in Drive."); Apple Notes for search across everything and find inside one note.
- **Cross-checks:** Pages; Material Search; the HIG on search fields and searching.
- **Sources:**
  - Google Drive for Android, "Find files": https://support.google.com/drive/answer/2375114?hl=en&co=GENIE.Platform%3DAndroid ("At the top, tap Search in Drive.")
  - Apple Notes for iPhone, "Search notes": https://support.apple.com/guide/iphone/search-notes-iphb8628c6b8/27/ios/27 ("Tap [the Search button], then enter what you're looking for."; "Tap [the Note Actions button], then tap Find in Note.")
  - Pages for iPhone, "Find a document": https://support.apple.com/guide/pages-iphone/find-a-document-tan4d7be9bf0/15.3/ios/1.0 ("Tap in the search field, then enter all or part of the document's name.")
  - Apple HIG, Search fields: https://developer.apple.com/design/human-interface-guidelines/search-fields ("position an inline search field above the list it searches"); Searching: https://developer.apple.com/design/human-interface-guidelines/searching ("Aim to make your app's content searchable through a single location.")
  - Material 3, Search: https://m3.material.io/components/search/guidelines ("Full-screen layout on mobile")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | in the library, taps "Search all your writing…" at the top of the list | the field pinned at the top, the keyboard up, results filling the screen | `../search-on-a-phone.md` | Drive: "At the top, tap Search in Drive." |
| 2 | phone | types | results as they type | same record | Notes: "enter what you're looking for" |
| 3 | phone | taps a result | the document at the match, pushed | `../the-navigation-stack.md` | — |
| 4 | phone | taps Back | the results, as left | same record | — |
| 5 | phone | in a document, More ▸ "Find and replace" | Pass B's find bar | Pass B | Notes: "tap Find in Note." |

**Counts:** a search 1 and typing · a result 1 · find in a document 2 · 0 emails · 1 typed field.

**Before (the built shell):** the field sits under the brand block and three buttons, just above the first card (1 and typing) · find in a document: Menu ▸ Edit ▸ "Find and replace" (2 and a scroll).

## Variants

- **Searching one project only:** no surface on the desk either; the library's search covers every project, as Notes' covers every note. A desk gap, not a phone one.
- **Commands:** More ▸ "Command palette" searches commands, not writing.
- **A tablet:** Material docks the results under the field; on an iPad with only the on-screen keyboard the field does not take focus by itself (HIG).
- **In Arabic:** the field takes Arabic and shows it right to left (`autoDir`, `LibraryPage.tsx`); the chrome stays English.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the field at the top of the list, not at the bottom as the HIG prefers on iOS 26 | Safari's compact layout puts its own search field at the bottom of the screen; Drive and Material put it at the top | `../search-on-a-phone.md` |
