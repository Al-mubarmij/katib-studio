# The caret and the selection handles, in both directions

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session. Evidence: `../mobile-page-journey-2026-09-25.md` Parts 2 and 8._

- **Pattern:** on a touch screen, the writer places the caret, moves it, and grows or shrinks a selection with the system's own caret, magnifier and grab points. In Arabic and in mixed text the system lays them out by the text's direction. The page's part is to give every block its direction and to leave the gestures alone.
- **Sources:**
  - iPhone User Guide, "Select, edit, and move text", https://support.apple.com/guide/iphone/select-edit-and-move-text-iph1a9cae52c/ios
  - iPad User Guide, "Select, edit, and move text", https://support.apple.com/guide/ipad/select-edit-and-move-text-ipadac2fea3c/ipados
  - Pages for iPhone, "Select text", https://support.apple.com/guide/pages-iphone/select-text-tan0a80d512e/ios
  - Google Docs Help, "Change how paragraphs & fonts look" (Android), https://support.google.com/docs/answer/1663349?hl=en&co=GENIE.Platform%3DAndroid
  - Android's `Magnifier`, as `research/mobile-text-editing-and-rtl.md` Q4 quotes developer.android.com
  - Apple HIG, "Right to left", https://developer.apple.com/design/human-interface-guidelines/right-to-left, and "Gestures"
  - MDN on `dir="auto"`, as the corpus Q3 quotes it
  - For the handles in right-to-left or mixed text, no source read describes them (not found). The record states only what the page controls.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | — | The caret. "Touch and hold to magnify the insertion point, then drag it." (iPhone). On iPad: "touch and hold the Space bar of the onscreen keyboard until the characters on the keys disappear, then drag your finger around the keyboard to move the insertion point elsewhere." |
| 2 | other control | — | The magnifier. Android: "The magnifier is triggered immediately when the user grabs an insertion or selection handle", built into `WebView` since Android 9 (the corpus, Q4). iOS brought a smaller one back in iOS 15 (the corpus, Q4). |
| 3 | other control | — | A word selected: "Double-tap with one finger." (iPhone); "Double-tap the place in your document you want to edit." (Docs Android). |
| 4 | other control | — | A paragraph selected: "Triple-tap with one finger." (iPhone). |
| 5 | other control | — | The grab points: "drag the grab points" (iPhone); "move the drag points to include more or less text" (Pages); "Move the blue markers to select more text." (Docs Android). |
| 6 | other control | — | A block from a hold: "Double-tap and hold the first word in the block, then drag the grab points." (iPhone). |
| 7 | other control | — | Clearing it: "tap anywhere on the page outside a selection" (Pages). |
| 8 | other control | — | A paragraph's direction: "Align a paragraph based on its language, not on the current context." (HIG). `dir="auto"` "uses a basic algorithm as it parses the characters inside the element until it finds a character with a strong directionality" (MDN, via the corpus). |
| 9 | other control | — | The caret at a boundary between an Arabic word and an English one follows "the CURRENT KEYBOARD LANGUAGE" (the corpus, Q3, from Microsoft RichEdit). On a phone that is the keyboard the writer switched to. |

## Sizes, states and gestures

- **Everything in rows 1 to 7 is drawn and handled by the system,** in both directions. The page draws no caret, no handles and no magnifier of its own.
- **The page never takes these gestures for anything else:**
  - the double-tap and the triple-tap;
  - the hold;
  - the hold on the space bar;
  - the three-finger pinches and swipes.

  HIG: "Avoid conflicting with gestures that access system UI." AC-5.4.
- **`touch-action`** is set only on the page's own drag handles (the outline's reorder, `reordering-in-a-list-by-touch.md`), never on the text.
- **Direction:**
  - every block the writer types into carries `dir`: its own set direction, or `auto` (`canvasSchema.ts:148-159` for paragraphs, `:80` for the title, `:123` for the heading's text);
  - the heading's `<h2>` carries its title's direction (ADR 0242 §1);
  - every field that holds the writer's words carries `dir="auto"` (AC-7.2).
- **Checked on a device:** the handles in a mixed paragraph, on both platforms, in an Arabic run (AC-7.3).

## Steps

1. The writer double-taps an Arabic word. It is selected, and the grab points stand at its two ends as the system lays them out for right-to-left text.
2. The writer drags a grab point to the left, into an English phrase inside the Arabic paragraph. The selection grows in the text's logical order.
3. The writer taps outside the selection. The caret stands where they tapped.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 8 | the heading's whole line takes its title's direction, not only the title's span | today the `<h2>` has no `dir`, so its padding and tools are laid out left to right under an Arabic title | ADR 0242 §1 |
| 1 | the studio adds no caret control of its own (no arrow keys on the bar) | iA Writer's bar has "two navigation keys", and Scrivener's row has a "navigating text" set; both platforms already give the hold-and-drag caret and, on iPad, the space-bar trackpad | the bar's set (`the-bar-above-the-keyboard.md`); open point if writers ask for them |
