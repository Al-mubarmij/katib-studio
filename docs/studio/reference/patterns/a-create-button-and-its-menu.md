# A create button, and its menu

_A pattern record (ADR 0237), for a surface the phone's path needs and no record held. Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26._

- **Pattern:** a list's one primary act, making a new item, is a single round button with a plus, floating at the bottom trailing corner above the list. Tapping it opens a short menu of what can be made or brought in; picking one makes it and opens it. The library's button makes projects; a project's button adds documents.
- **Sources:**
  - Material 3, FAB, https://m3.material.io/components/floating-action-button/guidelines: "Use a FAB for the most important action on a screen; it appears in front of all other content."; "Avoid using a FAB for minor or destructive actions"; "Use clear and simple icons such as add, message, or edit"; "When hovering over a FAB on web products, FABs should display a tooltip with an accompanying icon text label."; "Use the FAB menu when there are many kinds of actions relevant to the FAB"; "FABs remain in place on scroll."; "Use a medium FAB for mobile layouts".
  - Google Docs for Android, "Create a document", https://support.google.com/docs/answer/148833?hl=en&co=GENIE.Platform%3DAndroid: "In the bottom corner, tap New."; "Tap Choose template."
  - Google Drive for Android, https://support.google.com/drive/answer/2375091?hl=en&co=GENIE.Platform%3DAndroid: "At the bottom right, tap Add."; "Tap Folder."; and https://support.google.com/drive/answer/2424368?hl=en&co=GENIE.Platform%3DAndroid: "Tap New Upload."
  - Apple Notes for iPhone, "Get started", https://support.apple.com/guide/iphone/get-started-with-notes-iph9e04f3be2/27/ios/27: "Tap [the New Note button], then enter your text." (the button sits at the trailing end of the bottom toolbar).
  - Apple HIG, File management, https://developer.apple.com/design/human-interface-guidelines/file-management: "include an Add (+) button to help people create a new document".
  - Pages for iPhone, "Create a document", https://support.apple.com/guide/pages-iphone/create-a-document-tan85812a11d/15.3/ios/1.0: "tap Choose a Template… If you don't see Choose a Template, tap [the Create Document button]."
  - Where they differ: Google's button floats (a FAB); Apple's Notes puts New Note in the bottom toolbar's trailing end; Pages puts Create Document in the list. Google and Notes agree on the place, the bottom trailing corner, in reach of the thumb. This record follows that place, as a floating button, because the studio's library has no bottom toolbar for it to sit in.
- **Date:** 2026-09-25 (sources); written 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — (a plus in a round container; accessible name and hover label: Docs "New", Drive "Add") | opens the menu |
| 2 | menu item | [each kind that can be made: Docs "Choose template"; Drive "Folder"] | makes one and opens it |
| 3 | menu item | [bringing a file in: Drive "Upload"] | opens the phone's file chooser |

## Steps

1. The person taps the button (1). A menu opens above it (a sheet from the bottom on a phone).
2. The person taps a kind (2). The new item is made and opens, pushed on the stack.
3. Or the person taps a way to bring a file in (3). The phone's chooser opens (Pass C's `choosing-a-file-on-a-phone.md`).

## Sizes, states and gestures

- The button: Material's medium FAB on a phone; it stays put while the list scrolls, with 16px from the trailing edge and the bottom safe area below it.
- It hides while the keyboard is up and while a sheet is open.
- No long press, no swipe.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | "New project" in the library; "Add document" in a project (the desk's File ▸ New project and File ▸ Add document, `commands.ts:650`, `:732`) | the studio's words for the two acts | ADR 0039 |
| 2 | in the library: each project type by its label (`commands.ts:650`, today one: "YouTube video"); in a project: "Add a [Format]" / "Add an [Format]" (`commands.ts:732`) | the desk's rows | ADR 0039 |
| 3 | in the library: "Add a Project Copy (.ktb)…" and "Import older writing (.txt, .md, .docx)…" (`commands.ts:1099`, `:1126`; `LibraryPage.tsx:553`, `:560`) | Drive keeps Upload beside New; the desk shows these as two buttons beside New project, and a phone has room for one | ADR 0039 for the words; this record for the place |
| 1 | the built library stacks the three desk buttons one per row near the top (`reference/first-hand-phone-walk-2026-09-25.md`) | the pattern is one button in the thumb's reach | this record |
