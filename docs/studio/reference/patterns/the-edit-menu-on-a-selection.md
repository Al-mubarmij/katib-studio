# The edit menu on a selection, on a phone

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session. The desk's own records are `the-edit-menu.md` (the menu bar's Edit menu) and `the-text-context-menu.md` (the studio's right-click menu over a selection). This record is the phone's: the system's own menu at the words, and what a web page may and may not do with it. Evidence: `../mobile-page-journey-2026-09-25.md` Part 2._

- **Pattern:** the writer selects words by touch, and the system shows a small menu at the words with the clipboard and its own text commands. The app's own acts are elsewhere, because a web page cannot add to that menu.
- **Sources:**
  - Apple HIG, "Edit menus", https://developer.apple.com/design/human-interface-guidelines/edit-menus
  - iPhone User Guide, "Select, edit, and move text", https://support.apple.com/guide/iphone/select-edit-and-move-text-iph1a9cae52c/ios
  - Android's floating text-selection toolbar, as `research/mobile-text-editing-and-rtl.md` Q1 records it (`ActionMode.TYPE_FLOATING`)
  - browser-compat data for `contextmenu`, https://bcd.developer.mozilla.org/bcd/api/v0/current/api.Element.contextmenu_event.json, and WebKit bug 213953, https://bugs.webkit.org/show_bug.cgi?id=213953
  - ProseMirror's changelog on iOS' own formatting buttons (prosemirror-view 1.42.3, installed)
  - Where they differ: Pages and Docs add Comment to the menu; a web page cannot. This record follows the platform for the menu and puts the studio's acts on the bar above the keyboard (`the-bar-above-the-keyboard.md`).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The menu: "In iOS, the edit menu displays commands in a compact, horizontal list that appears when people touch and hold or double-tap to select content in a view." It stands "above or below the insertion point or selection" (HIG). Android: a toolbar "positioned near the selection, carrying Cut/Copy/Paste plus app-registered custom actions" (the corpus, Q1). |
| 2 | menu item | Cut | Copies the words and removes them. HIG: "a Cut menu item copies the selected content to the system pasteboard before deleting it". Gesture: "Pinch closed with three fingers two times." |
| 3 | menu item | Copy | Copies the words. Gesture: "Pinch closed with three fingers." |
| 4 | menu item | Paste | Puts the clipboard at the caret or over the words. Gesture: "Pinch open with three fingers." HIG: "avoid showing a Paste option when there's nothing to paste". |
| 5 | menu item | Delete | "a Delete menu item behaves the same as pressing a Delete key" (HIG). |
| 6 | other control | — | The chevron: "People can tap a chevron on the trailing edge to expand it into a context menu." (HIG). |
| 7 | other control | — | The system's own bold and italic, which change the words in the page: "the bold/italic buttons in iOS' context menu" (ProseMirror's changelog, which records them as mark changes). |
| 8 | other control | — | With a keyboard or a pointer on iPadOS, "the edit menu opens directly in a context menu" (HIG). |

## Sizes, states and gestures

- **To open it:** "After selecting the text you want to revise, tap the selection, then tap an editing option." (iPhone). "Let people reveal an edit menu using the system-defined interactions they already know." (HIG).
- **What shows:** only what applies ("removing or dimming commands that don't apply"; "if nothing is selected, avoid showing options that require a selection, such as Copy or Cut", HIG).
- **Size and place:** drawn by the system. The page sets neither.
- **A web page can:**
  - let the menu appear, which it does by default on a contenteditable;
  - read what the menu did (a cut, a paste, a format), through `beforeinput` and the DOM change.
- **A web page cannot:**
  - add an item (`UIMenuController`, `allowsEditingTextAttributes` and `ActionMode.TYPE_FLOATING` "are both native-app-only APIs with no web equivalent", the corpus Q1);
  - open its own menu on iOS from a touch, since Safari on iOS never fires `contextmenu` (browser-compat data `version_added: false`; WebKit 213953 NEW).
- **On Android,** Chrome fires `contextmenu` on a long press (since 18). If the page opened its own menu then, it would stand beside or over the system's toolbar (device check K4).

## Steps

1. The writer double-taps a word. The word is selected, with the system's grab points (`the-caret-and-selection-handles.md`).
2. The writer taps the selection. The menu opens at the words.
3. The writer taps Copy. The words are copied and the menu closes.
4. The writer taps where the words should go, taps the caret, then Paste. The words are pasted.
5. For the studio's own acts on the selection (a comment, a mark, a link), the writer uses the bar above the keyboard, which is in view at the same time.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | the studio adds nothing to the menu | a web page cannot | the corpus Q1; HIG: "Prefer the system-provided edit menu." |
| 1 | the studio's own menu over the page's text does not open when the `contextmenu` event comes from a touch; it opens for a mouse or trackpad's secondary click, as on the desk | on iOS no event comes; on Android the studio's menu would stand over the system's toolbar | HIG: "In general, avoid implementing other controls that perform the same functions as edit menu items."; open for device checks K4 and K13 |
| 7 | the bold and italic the system writes are the studio's own bold and italic | ProseMirror turns them into mark steps, if the studio's schema reads the tag Safari writes (`canvasSchema.ts:222-240` reads `strong` and `em` only) | device check K2; a parse rule for `b` and `i` if K2 shows them |
| 4 | in the overflow (Pass A's), Paste stays greyed, but its reason is the phone's, not the desk's "Most browsers will not let a menu read the clipboard. Use the keyboard shortcut."; the phone's words wait on the record | the desk's reason points at a keyboard the phone does not have; the phone's path is the system's own Paste at the words | ADR 0013 (greyed, not hidden); `the-edit-menu.md`; open point for the main session |
