# A create button, its menu, and the New project window

_A pattern record (ADR 0237), for a surface the phone's path needs and no record held. Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. The New project window added 2026-09-26 on the owner's ruling (a window, the Pages, Xcode and Final Cut pattern), Opus 5.5 · subagent._

- **Pattern:** a list's one primary act, making a new item, is a single round button with a plus, floating at the bottom trailing corner above the list. In a project, tapping it opens a short menu of what can be added; picking one adds it and opens it. Making a project asks two things first, so its second step is a window, as Pages', Xcode's, Android Studio's and Final Cut's New Project are: the kinds as one choice with the first picked, a Language pop-up, and Cancel and Create. The library's New project button, File ▸ New project… and, on a phone, the create button's New menu open it; on a phone it is a full-height sheet.
- **Sources:**
  - Material 3, FAB, https://m3.material.io/components/floating-action-button/guidelines: "Use a FAB for the most important action on a screen; it appears in front of all other content."; "Avoid using a FAB for minor or destructive actions"; "Use clear and simple icons such as add, message, or edit"; "When hovering over a FAB on web products, FABs should display a tooltip with an accompanying icon text label."; "Use the FAB menu when there are many kinds of actions relevant to the FAB"; "FABs remain in place on scroll."; "Use a medium FAB for mobile layouts".
  - Google Docs for Android, "Create a document", https://support.google.com/docs/answer/148833?hl=en&co=GENIE.Platform%3DAndroid: "In the bottom corner, tap New."; "Tap Choose template."
  - Google Drive for Android, https://support.google.com/drive/answer/2375091?hl=en&co=GENIE.Platform%3DAndroid: "At the bottom right, tap Add."; "Tap Folder."; and https://support.google.com/drive/answer/2424368?hl=en&co=GENIE.Platform%3DAndroid: "Tap New Upload."
  - Apple Notes for iPhone, "Get started", https://support.apple.com/guide/iphone/get-started-with-notes-iph9e04f3be2/27/ios/27: "Tap [the New Note button], then enter your text." (the button sits at the trailing end of the bottom toolbar).
  - Apple HIG, File management, https://developer.apple.com/design/human-interface-guidelines/file-management: "include an Add (+) button to help people create a new document".
  - Pages for iPhone, "Create a document", https://support.apple.com/guide/pages-iphone/create-a-document-tan85812a11d/15.3/ios/1.0: "tap Choose a Template… If you don't see Choose a Template, tap [the Create Document button]."
  - Pages for Mac, "Create a document", https://support.apple.com/guide/pages/create-a-document-tan85812a11d/mac (seen 2026-09-26): "In the template chooser, browse templates by category or click All Templates, then double-click a template to open it." The page's figure of the template chooser shows the Language and Region pop-up menu at the bottom-left corner, and Cancel and Create at the bottom-right.
  - Xcode, "Creating an Xcode project for an app", https://developer.apple.com/documentation/xcode/creating-an-xcode-project-for-an-app (seen 2026-09-26): "choose File > New > Project and select App from anywhere in Xcode."; "Choose other options from pop-up menus below depending on the template you select, such as SwiftUI for the interface and Swift for the language."; "select other options, and click Create."
  - Android Studio, "Create a project", https://developer.android.com/studio/projects/create-project (seen 2026-09-26): "If you have a project open, create a new project by selecting File > New > New Project from the main menu."; "Select the Language you want Android Studio to use when creating sample code for your new project."; "When you're ready to create your project, click Finish."
  - Final Cut Pro for Mac, "Create a new project", https://support.apple.com/guide/final-cut-pro/create-a-new-project-verdb79783e/mac (seen 2026-09-26): "Choose File > New > Project (or press Command-N)"; "In the window that appears, type a name for the project in the Name field."; "Click OK."
  - Apple HIG, Sheets, https://developer.apple.com/design/human-interface-guidelines/sheets: on a phone, Cancel at the sheet's leading edge and its act at the trailing edge (`a-window-on-a-phone.md`).
  - Where they differ: Google's button floats (a FAB); Apple's Notes puts New Note in the bottom toolbar's trailing end; Pages puts Create Document in the list. Google and Notes agree on the place, the bottom trailing corner, in reach of the thumb. This record follows that place, as a floating button, because the studio's library has no bottom toolbar for it to sit in. For the New project window: Pages shows the kinds and the Language in one window and ends in Create; Xcode and Android Studio spread the same choices over two pages (Next, then Create or Finish); Final Cut asks for a name and ends in OK. This record follows Pages, one window ending in Create, because the studio asks for two things and no name (a project takes its kind's name and is renamed in place).
- **Date:** 2026-09-25 (sources); 2026-09-26 (the New project window's sources); written 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — (a plus in a round container; accessible name and hover label: Docs "New", Drive "Add") | opens the menu; in the library, the New project window |
| 2 | menu item | [each kind that can be made: Docs "Choose template"; Drive "Folder"] | makes one and opens it |
| 3 | menu item | [bringing a file in: Drive "Upload"] | opens the phone's file chooser |
| 4 | window | [the act that opened it: Android Studio's "New Project" screen; Pages' template chooser] | holds the kinds, the Language and the two buttons |
| 5 | radio group | [each kind that can be made, the first picked: Pages' templates; Xcode's App; Android Studio's Templates pane] | picks the kind; a double-click on one makes it (Pages) |
| 6 | pop-up menu | Language | the language the project is made in (Pages' Language and Region pop-up, bottom-left; Xcode's and Android Studio's Language) |
| 7 | button | Cancel | closes the window and makes nothing (Pages, bottom-right) |
| 8 | button | Create | makes the project and opens it (Pages, Xcode; Android Studio's Finish, Final Cut's OK) |

## Steps

1. On the desk, the person clicks New project in the library, or chooses File ▸ New project… in a project. The New project window (4) opens: the first kind picked (5), the Language (6) on the last language chosen, or before any, the device's.
2. The person picks a kind, by a click or the arrow keys, and a language from the pop-up.
3. The person clicks Create (8) or presses Return. The window closes; the project is made in that language and opens at its first document. A double-click on a kind does the same. Cancel (7) or Escape closes the window and makes nothing.
4. On a phone, the person taps the create button (1); its menu, a sheet titled "New", holds New project… and, after a band, the two ways to bring work in (3). The person taps New project…. The window rises as a full-height sheet: Cancel at the top bar's leading edge, Create at its trailing edge, the kinds as rows with a tick on the picked one, and Language as one row showing the choice.
5. The person taps Language. The languages slide in within the sheet, with Back; a tap on one goes back with it chosen. The person taps Create.
6. In a project, the person taps the create button (1). A menu opens above it, as a sheet from the bottom on a phone. The person taps a kind (2); it is added and opens, pushed on the stack. Or the person taps a way to bring a file in (3); the phone's chooser opens (Pass C's `choosing-a-file-on-a-phone.md`).

## Sizes, states and gestures

- The button: Material's medium FAB on a phone; it stays put while the list scrolls, with 16px from the trailing edge and the bottom safe area below it.
- It hides while the keyboard is up and while a sheet is open.
- No long press, no swipe.
- The window: sized to its content, 30rem wide at most, the Language pop-up at its foot's leading edge and Cancel and Create at the trailing edge. The keyboard lands on the picked kind. On a phone the kinds' rows are 48px, and the sheet closes on a swipe down as Cancel does.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | "New project" in the library; "Add document" in a project (the desk's File ▸ New project… and File ▸ Add document, `commands.ts`, `file.newProject` and `file.addDocument.*`) | the studio's words for the two acts | ADR 0039 |
| 2 | in a project: "Add a [Format]" / "Add an [Format]" (`commands.ts`, `file.addDocument.*`); in the library there is no menu, the kinds are the window's (5) | the desk's rows; a project's two questions need a window, not a menu | ADR 0039; the owner's ruling of 2026-09-26 |
| 3 | in the library: "Add a Project Copy (.ktb)…" and "Import older writing (.txt, .md, .docx)…" (`commands.ts`, `file.importProject` and `file.importWriting`): on the desk the library's two header buttons beside New project; on a phone the create button's New menu, after New project… and a band (`phoneMenus.ts`) | every way a project comes to be stands in one menu, as Drive's New holds Upload beside Folder | ADR 0039 for the words; the owner's ruling of 2026-09-26 for the window; the phone design's §4.1 (mock 05b) for the place |
| 1 | the built library stacks the three desk buttons one per row near the top (`reference/first-hand-phone-walk-2026-09-25.md`) | the pattern is one button in the thumb's reach | this record |
| 4 | New project | the window takes the act's name, in the studio's sentence case, as the library's button and the File row say it | ADR 0039 |
| 4 | New project… (the File menu's row; one row, no submenu of kinds) | the ellipsis says the row asks for more before it acts, as Xcode's, Android Studio's and Final Cut's File ▸ New ▸ Project open a window | ADR 0039; the owner's ruling of 2026-09-26 |
| 5 | Project type | the choice's accessible name: the studio's word for a kind of project | ADR 0023, ADR 0039 |
| 5 | [each project type's label] (the offered types, `listOfferedProjectTypes`; today "YouTube video" and "Campaign") | the kinds are pack data | ADR 0002 |
| 5 | Start from material | the name over the kinds that begin with something the writer brings, a list to count, and not with a kind of piece | ADR 0261 |
| 6 | [each row of File ▸ Language] (`PROJECT_LANGUAGE_CHOICES`) | Pages lists languages and regions; the studio's choices are File ▸ Language's rows, so the language is chosen and changed in the same words | ADR 0243 §1 |
| 6 | on a phone: Language [the choice], one row that opens the languages in place, with Back | a phone has no pop-up menu in a form; iOS Settings shows a choice as a row with its value (`a-window-on-a-phone.md`) | the owner's ruling of 2026-09-26 |
| 5 | on a phone: the kinds as rows, each its name and under it the pack's one line about it, with a tick on the picked one, the radio kept for the keyboard and the screen reader | iOS marks the chosen row of a list with a tick | the owner's ruling of 2026-09-26 |
| 7, 8 | on a phone: Cancel and Create in the sheet's top bar, where the desk has them at the window's foot | Apple HIG, Sheets | the owner's ruling of 2026-09-26 |
| 3 | Project | Import older writing's first row on a phone, a choice of the writer's projects: the desk panel's field (`BackCatalogueImport.tsx`) | ADR 0039; the phone design's §4.4 |
| 3 | Format | its second row, a choice of the desk's formats: the desk panel's field | ADR 0039; the phone design's §4.4 |
| 3 | Files | its third row, whose "Choose files…" opens the phone's file picker, and the list of the files chosen: the desk panel's field | ADR 0039; the phone design's §4.4 |
| 3 | [n] imported; [n] not imported. | the result, in the form's place after Import: the desk panel's line | ADR 0039 |
| 1 | Add | in a project on a phone: the button's name and its menu's title, a sheet titled "Add" (the phone design's Part 5, mock 10). Its menu adds documents and materials both, so it takes Drive's word for the act, where the desk's File ▸ Add document adds documents only | the phone design's Part 5 (ADR 0247) |
| 2 | Add document from "[the open document's title]" | in a project on a phone: the formats made from the open document, as a group (File ▸ Add document's "Add document from [its role]" group, `deriveSubmenuPath`), named for the document by its title, shortened as the desk's rows shorten a title | the phone design's Part 5, mock 10 |
| 3 | Add a material | in a project on a phone: a group of the three ways a material comes in, "From a file…", "From a web address…", "Paste text" (the Navigator's "+" on Materials, ADR 0244 §2), after a band | the phone design's Part 5, mock 10 |
