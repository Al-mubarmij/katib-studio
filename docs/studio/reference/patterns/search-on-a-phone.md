# Search on a phone

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25. Provenance: Opus 5.5 · subagent · 2026-09-25._

- **Pattern:** the library's search field sits at the top of the list it searches. Tapping it takes the whole screen for results while the keyboard is up. Inside a document, finding text is a command in the document's More menu, which opens Pass B's find bar. Search across the whole app is the library's; there is no second search box.
- **Sources:**
  - Apple HIG, Search fields, https://developer.apple.com/design/human-interface-guidelines/search-fields (change log June 8, 2026): search on iOS goes "As a tab in a tab bar", "In a toolbar at the bottom or top of the screen", or "Directly inline with content"; "Place search at the bottom if there's room"; "Place search as an inline field when its position alongside the content it searches strengthens that relationship"; "position an inline search field above the list it searches, and consider pinning it to the top toolbar when scrolling"; "Use placeholder text to help people know what they can search for"; "Consider showing suggested search terms… recent searches"; iPadOS: "An exception to this is on iPad when only a virtual keyboard is available… leave the field unfocused".
  - Apple HIG, Searching, https://developer.apple.com/design/human-interface-guidelines/searching: "Aim to make your app's content searchable through a single location."; "Clearly display the current scope of a search."
  - Material 3, Search, https://m3.material.io/components/search/guidelines: "The search bar is a persistent and prominent search field at the top of the screen", with the hint "Search your messages"; "Full-screen layout on mobile", "Docked layout on a tablet"; "Use a maximum of two trailing icons"; "Combine an avatar with up to one other trailing icon button".
  - Material 3, App bars, https://m3.material.io/components/app-bars/guidelines: a search app bar's hint "should always include the word Search".
  - Google Drive for Android, "Find files", https://support.google.com/drive/answer/2375114?hl=en&co=GENIE.Platform%3DAndroid: "At the top, tap Search in Drive."
  - Pages for iPhone, "Find a document", https://support.apple.com/guide/pages-iphone/find-a-document-tan4d7be9bf0/15.3/ios/1.0: "Tap in the search field, then enter all or part of the document's name."
  - Apple Notes for iPhone, "Search notes", https://support.apple.com/guide/iphone/search-notes-iphb8628c6b8/27/ios/27: "Tap [the Search button], then enter what you're looking for."; within a note: "Tap [the Note Actions button], then tap Find in Note."
  - Google Docs for Android: where its find-in-document lives was not found in the pages read.
  - Where they differ: the HIG prefers a bottom search field on iOS 26 (Notes, Mail, Settings); Material, Drive and Pages keep it at the top. This record follows the HIG's inline form, at the top of the list: that is where the studio's field already is, Google's apps put it there, and the bottom of a web page in Safari's compact layout is where Safari's own search field sits ("At the bottom, from left to right, are the Back button, Page menu button, search field, Reload button, and More button", https://support.apple.com/guide/iphone/browse-the-web-iph1fbef4daa/27/ios/27).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | placeholder: [what it searches: M3 "Search your messages"; Drive "Search in Drive"] | takes the query; the search keyboard, its return key labelled for search |
| 2 | button | — (the clear glyph, inside the field once it holds text) | empties the field |
| 3 | button | "Cancel" (iOS, trailing, while the field has focus) | leaves search and returns to the list |
| 4 | other control | — (the results, filling the screen below the field) | each result opens its item at the match |
| 5 | menu item | "Find in Note" (Notes), in the note's Note Actions menu | opens the find bar for the open document |

## Steps

1. The person taps the field. The large title slides away, the field pins to the top, the keyboard rises and the list gives way to results.
2. The person types. Results fill in as they type.
3. The person taps a result. The item opens at the match, pushed on the stack; Back returns to the results.
4. The person taps Cancel or clears the field. The list returns as it was.

## Sizes, states and gestures

- The field: 44 pt tall at least, full width inside the 16px gutters.
- The keyboard: `type="search"`, `inputMode="search"`, `enterKeyHint="search"` (already set, `LibraryPage.tsx:618-619`).
- On an iPad with only the on-screen keyboard, the field does not take focus on its own when the screen opens (HIG).
- Gestures: scrolling the results closes the keyboard.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Search all your writing… | the studio's own words (`LibraryPage.tsx`, the field's placeholder); they say what is searched, as both sources ask | kept |
| 1 | Search all your writing | the field's name to a screen reader: the placeholder without its "…" (`LibraryPage.tsx`) | ADR 0039 |
| 2 | "Clear search" (`LibraryPage.tsx:625`) | the accessible name of the clear glyph | kept |
| 3 | no Cancel; the clear glyph and Back do its work | the field lives in a web page, where a Cancel beside the field would be the studio's own button; the clear glyph plus the system back cover it | open: Pass A leaves it to the look pass |
| 5 | "Find and replace" (`commands.ts:1377`), in the document's More | the desktop's words for the same act | ADR 0039 |
| — | the built field sits under the brand block and the three stacked buttons, just above the first card, which starts about 535px down (`reference/first-hand-phone-walk-2026-09-25.md`) | the pattern puts it at the top of the list | this record |
| 4 | Searching… | said in the results' place while the search runs, as the desk says it (`SearchResults.tsx`) | ADR 0039 |
| 4 | No matches for [the query] | said in the results' place when nothing matches, as the desk says it (`SearchResults.tsx`) | ADR 0039 |
| 4 | Search results | the results' name to a screen reader, the desk's heading over them (`LibraryPage.tsx`) | ADR 0039 |
| 4 | Search results for [the query] | the list's name to a screen reader, as the desk names its list (`SearchResults.tsx`) | ADR 0039 |
| 4 | [n] match for [the query] | the count, said to a screen reader while the rows show it on screen, in the desk's words (`SearchResults.tsx`) | ADR 0039 |
| 4 | [n] matches for [the query] | the same, for more than one | ADR 0039 |
| 4 | · | a result's second line: its project, then the words with the match in semibold, as a row's facts are parted (`rows-and-lists-on-a-phone.md`) | the phone design's §4.1, mock 03 |
