# Selecting words and acting on them on a phone

_A journey record (ADR 0237), Pass B of the mobile grounding. The evidence is in `../mobile-page-journey-2026-09-25.md` Part 2, with the source codes named at its head. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** a writer selects a word, a phrase or a paragraph on a phone. They cut, copy or paste it, then comment on it, mark it, or link it to a material.
- **Who walks it:** every writer, and every editor in a shared project.
- **Primary product:** the system's own selection and edit menu on iPhone ([IPH-TEXT]; [HIG-EM]), because a web page gets it and must not redefine it. For the studio's own acts on the words, Notion's toolbar above the keyboard [NOT-EDIT]: a web-built app that also cannot add to the system menu.
- **Cross-checks:** Google Docs on iPhone and Android [GD-CMT-I] [GD-CMT-A] [GD-FMT-A]; Pages for iPhone [PG-SEL] [PG-CMT]; Android's floating text-selection toolbar ([C-EDIT] Q1); browser-compat data for `contextmenu` [BCD-CTX].
- **Sources:**
  - https://support.apple.com/guide/iphone/select-edit-and-move-text-iph1a9cae52c/ios
  - https://developer.apple.com/design/human-interface-guidelines/edit-menus
  - https://www.notion.com/help/writing-and-editing-basics
  - https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DiOS
  - https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DAndroid
  - https://support.apple.com/guide/pages-iphone/select-text-tan0a80d512e/ios
  - https://bcd.developer.mozilla.org/bcd/api/v0/current/api.Element.contextmenu_event.json
  - https://bugs.webkit.org/show_bug.cgi?id=213953
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | double-taps a word, or triple-taps a paragraph | the words selected, with the system's grab points | `../the-caret-and-selection-handles.md` | iPhone: "Double-tap with one finger." "Triple-tap with one finger." |
| 2 | phone | drags a grab point | more or less selected | same | iPhone: "drag the grab points"; Docs Android: "Move the blue markers to select more text." |
| 3 | phone | taps the selection | the system's edit menu at the words | `../the-edit-menu-on-a-selection.md` | iPhone: "tap the selection, then tap an editing option"; HIG: "a compact, horizontal list" |
| 4 | phone | taps Cut, Copy or Paste, or pinches with three fingers | the system does it | same | "Copy: Pinch closed with three fingers." |
| 5 | phone | taps "Add comment" on the bar | the comment box docked above the keyboard | `../a-comment-on-a-phone.md` | "Add comment" (the desk's word); Notion: "Add a comment" |
| 6 | phone | taps + then "Link source passage" or a mark | the act on the words | `../the-bar-above-the-keyboard.md` | the desk's labels |
| 7 | phone | taps outside the words | the selection clears | `../the-caret-and-selection-handles.md` | Pages: "tap anywhere on the page outside a selection" |

**Counts:** comment 2 taps + 1 typed field (today 3 + 1) · link a material 3 (today 3) · a mark 2 (today 2, at the top) · the clipboard 1–2 (the system's, unchanged).

## Variants

- **Today's studio:**
  - On iOS the studio's own menu over a selection never opens (no `contextmenu` in Safari on iOS).
  - On Android it may open by a long press over the system's toolbar (K4).
  - The acts are behind "More actions" at the top.
  - The comment box floats over the page's end edge and may sit under the keyboard (K5).
- **Keyboard down while reading:** the edit menu shows, and the bar does not. If the double-tap raises the keyboard (K6), the bar is there. If not, the acts are in the page's overflow (Pass A).
- **Android:** the same path, with Android's floating toolbar in place of the iOS edit menu.
- **Tablet with touch:** the same. **Tablet with a trackpad:** "the edit menu opens directly in a context menu" [HIG-EM], and the studio's desk menu over a selection opens on a secondary click (K4, K13). The acts are on the desk toolbar.
- **A reviewer in a shared project:** "Add comment" is live, and the marks and links are greyed with the role's reason (`roleLimits.ts`).
- **Arabic words:** the same. The handles are drawn by the system in the words' direction.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 3 | the studio adds nothing to the edit menu, and does not open its own menu from a touch | a web page cannot add items ([C-EDIT] Q1); iOS never fires `contextmenu` [BCD-CTX]; on Android it would stand over the system's toolbar | HIG-EM "Prefer the system-provided edit menu"; open for K4 |
| 5 | the comment starts from the bar, not from the edit menu | Docs iPhone and Pages add Comment to the edit menu; a web page cannot | [C-EDIT] Q1; Notion's form |
