# The text context menu

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the gap the surface audit names (`reference/research-2026-09-25-surface-audit.md`, row 10: "no Cut, Copy or Paste")._

- **Pattern:** The menu that opens on a right-click, or its equivalent, over selected text or an empty caret in a document: cutting, copying and pasting, a little formatting, and selecting everything, without opening the menu bar.
- **Sources:** four, all read on 2026-09-25. Apple's HIG states the rules a context menu follows — no title, a small number of items, hide an item that doesn't apply rather than grey it out (except that Cut, Copy and Paste may show unavailable on macOS), at most about three groups, and no keyboard shortcuts (those stay in the main menu) — but gives no example item list for a text-selection menu itself. Microsoft's is the only source with an itemized, ordered list for exactly this menu: TextCommandBarFlyout's own "Available commands" table, each row naming the item and the condition that shows it. The record follows that table's order and its per-item conditions. Redo appears beside Undo in Microsoft's general, non-text CommandBarFlyout example, but the text-specific table doesn't include it, so the record leaves Redo out, following the more specific source. Google Docs' own help page confirms its right-click menu holds Cut, Copy and Paste, without giving their order; Word's own help page describes a floating Mini toolbar of formatting options that appears apart from the shortcut menu on a text selection, without itemizing that shortcut menu itself. Both stand here as confirmation of Microsoft's table rather than as a separate order.
  - Apple, Human Interface Guidelines, "Context menus": https://developer.apple.com/design/human-interface-guidelines/context-menus ("Aim for a small number of menu items"; "Hide unavailable menu items, don't dim them... In macOS, the exceptions are the Cut, Copy, and Paste menu items, which may appear unavailable if they don't apply to the current context"; "In general, you don't want more than about three groups in a context menu"; "Show keyboard shortcuts in your app's main menus, not in context menus"; "A context menu seldom displays a title"; "Aim to place the most frequently used menu items where people are likely to encounter them first")
  - Microsoft Learn, "Menus and context menus - Windows apps": https://learn.microsoft.com/en-us/windows/apps/design/controls/menus-and-context-menus ("If you want to add commands (such as Cut, Copy, and Paste) to a text or image element, use a context menu"; "use command bar flyout and group these common commands together as primary commands so that they will be shown as a single, horizontal row")
  - Microsoft Learn, "Command bar flyout - Windows apps": https://learn.microsoft.com/en-us/windows/apps/design/controls/command-bar-flyout (the TextCommandBarFlyout "Available commands" table: Bold, Italic, Underline, Proofing, Cut, Copy, Paste, Undo, Select all, and the condition each needs; the general example's primary row — Cut, Copy, Paste — against its secondary group — Undo, Redo, Select all — behind the "see more" button; "Each text control shows the TextCommandBarFlyout automatically as a context menu (right-click), or when text is selected")
  - Google Docs Editors Help, "Copy and paste text and images": https://support.google.com/docs/answer/161768 (cut, copy and paste "from the right-click menu")
  - Microsoft Support, "Use the Mini toolbar to format text": https://support.microsoft.com/en-us/word/use-the-mini-toolbar-to-format-text ("When you select text with the mouse, the Mini toolbar appears... It has options for changing fonts, alignment, text color, indenting, and bullets"; "If you move the mouse elsewhere, the Mini toolbar disappears")
- **Date:** 2026-09-25

## Elements

_Rows 1-4 and 8-9 show or hide by their own condition, not by what's selected alone; rows 5-6 need a selection, row 7 doesn't. Microsoft's general, non-text example groups Cut, Copy and Paste into the row of icons shown at once, and Undo and Select all behind the "see more" control the person opens for the rest; the record carries that same split over to this table's items, since the text-specific table gives no primary/secondary split of its own._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | Bold | Toggles bold on the selection; shown whenever the text control isn't read-only, whether or not anything is selected (Microsoft: rich-text controls only). |
| 2 | other control | Italic | Toggles italic on the selection, on the same condition as Bold (Microsoft). |
| 3 | other control | Underline | Toggles underline on the selection, on the same condition as Bold (Microsoft). |
| 4 | menu item | Proofing | Offers a spelling correction; shown only when spell-check is on and the selected text is misspelled (Microsoft). |
| 5 | menu item | Cut | Removes the selection and stores it on the clipboard; shown only when the control isn't read-only and text is selected — not on an empty caret (Microsoft). |
| 6 | menu item | Copy | Copies the selection to the clipboard; shown only when text is selected — not on an empty caret (Microsoft). |
| 7 | menu item | Paste | Inserts the clipboard's contents at the caret; shown whenever the control isn't read-only and the clipboard has content, so it shows on an empty caret too (Microsoft; Google Docs' own help confirms Paste is one of the right-click menu's items). |
| 8 | menu item | Undo | Reverses the last change; shown whenever there is one to reverse, whether or not anything is selected (Microsoft). |
| 9 | menu item | Select all | Highlights everything selectable; shown whenever text can be selected, whether or not the caret already has a selection (Microsoft). |

## Steps

1. The person selects text, or leaves the caret with no selection, then right-clicks, or its equivalent — Control-click or a secondary trackpad click on macOS (Apple), a right-click or press-and-hold on Windows (Microsoft).
2. The menu opens at the pointer, holding only the rows whose condition is met. On an empty caret, that's Bold, Italic, Underline (rows 1-3), Paste if the clipboard has content (row 7), Undo if there's a change to reverse (row 8), and Select all if there's anything to select (row 9) — never Cut, Copy or Proofing (rows 4-6), which need a selection.
3. Bold, Italic, Underline, Cut, Copy and Paste show at once, in a row; Undo and Select all sit behind a "see more" control (Microsoft's collapsed and expanded modes).
4. Nothing in the menu carries a keyboard shortcut (Apple: those stay in the app's own menu bar); nothing carries a title (Apple: "A context menu seldom displays a title").
5. On macOS, Cut, Copy and Paste may show unavailable instead of leaving the menu when they don't apply — the one exception to hiding rather than dimming (Apple).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 5, 6, 7 (Cut, Copy, Paste) | greyed, with its own one-line reason, rather than left off the menu when its own condition (row 5/6: a selection; row 7: a readable clipboard) is not met | The studio's own rule for a command that cannot act: shown greyed with its reason, never hidden — Apple's own macOS exception for these same three (Steps §5) generalised to every platform this studio ships | ADR 0236 §2a (the owner's ruling, 2026-09-24) |
