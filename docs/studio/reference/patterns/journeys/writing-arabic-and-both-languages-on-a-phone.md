# Writing in Arabic and in both languages on a phone

_A journey record (ADR 0237), Pass B of the mobile grounding. It carries the desk's `writing-a-project-in-arabic.md` and `a-project-in-both-languages.md` onto a phone. The evidence is in `../mobile-page-journey-2026-09-25.md` Part 8. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** a writer on a phone writes Arabic, switches to English in the middle of a paragraph and back, fixes a paragraph whose direction came out wrong, and selects mixed-direction words.
- **Who walks it:** every Arabic writer, and every bilingual one.
- **Primary product:** the phone's own keyboards, since the switch is theirs: Gboard ("Touch and hold the space bar to switch languages" [GB-LANG]) and the iPhone keyboard ("Touch and hold [the Emoji button] or [the Switch Keyboard key]" [IPH-KB]). For a paragraph's direction, Pages for iPhone [PG-BIDI].
- **Cross-checks:** Docs Android's "Paragraph direction" [GD-RTL-A]; HIG "Right to left" [HIG-RTL]; the corpus's mobile RTL (`research/mobile-text-editing-and-rtl.md` Q3) and its keyboard diacritics (`research/arabic-writing-software.md`); the desk's `a-documents-language-and-direction.md`, ADR 0175, and the ADR 0243 draft.
- **Sources:**
  - https://support.google.com/gboard/answer/7068494?hl=en
  - https://support.apple.com/guide/iphone/type-with-the-onscreen-keyboard-iph3c50f96e/ios
  - https://support.apple.com/guide/pages-iphone/use-bidirectional-text-tan297cf5754/ios
  - https://support.google.com/docs/answer/65166?hl=en&co=GENIE.Platform%3DAndroid
  - https://developer.apple.com/design/human-interface-guidelines/right-to-left
  - `reference/first-hand-arabic-walk-2026-09-25.md`
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | taps into an Arabic paragraph | the caret at the right; the keyboard the writer last used | `../the-caret-and-selection-handles.md` | — (the system's) |
| 2 | phone | types Arabic; holds a key for a diacritic | the letters, right to left | — (the keyboard's) | "Gboard puts them behind the period key" (`research/arabic-writing-software.md`) |
| 3 | phone | holds the space bar (Gboard) or the globe (iPhone) and picks English | the English keyboard; the caret's direction at the boundary follows the keyboard | — (the keyboard's) | Gboard: "Touch and hold the space bar to switch languages." |
| 4 | phone | types an English phrase inside the Arabic paragraph | the phrase left to right inside a right-to-left paragraph | — (the browser's bidi) | HIG: "Align a paragraph based on its language, not on the current context." |
| 5 | phone | starts a new paragraph in English | the paragraph takes its own direction from its first strong letter | — (`dir="auto"`) | MDN via the corpus: `dir="auto"` "uses a basic algorithm" |
| 6 | phone | finds a paragraph whose direction came out wrong: Aa, then the direction | the paragraph set; the caret moves to the other side | `../the-bar-above-the-keyboard.md`; `a-documents-language-and-direction.md` | "Right-to-left text direction", "Left-to-right text direction"; Pages: "The insertion point moves to the other side" |
| 7 | phone | double-taps mixed words and drags a grab point | the selection, in the words' own order | `../the-caret-and-selection-handles.md` | — (not found: no source on handles in right-to-left text) |
| 8 | phone | names a section in Arabic | the heading in its own direction, whole, "•••" at its logical end | `../a-section-heading-on-a-phone.md` | ADR 0242 §1 |

**Counts:** switching the keyboard 1 hold and 1 tap (the system's) · fixing a paragraph's direction 2 taps (today 1, at the top; Pages 3; Docs Android 4).

## Variants

- **Today's studio:**
  - The heading has no `dir` on its `<h2>`, and 160px of end padding.
  - An Arabic title on a 375px screen gets 103px and the tool row over its start (`reference/first-hand-phone-walk-2026-09-25.md`; `reference/first-hand-arabic-walk-2026-09-25.md` S1 to S3).
  - The direction pair is on the desk toolbar at the top.
- **A project whose language is Arabic** (the ADR 0243 draft): the chrome stays English. The content, the placeholder word and the outline read Arabic.
- **A phone set to Arabic:** the page's chrome stays English until D11. The system's own menus (the edit menu, the keyboard) are Arabic, as the system draws them.
- **Find in Arabic:** folds always on (`find-on-a-phone.md`).
- **Marks while composing:** the device test is owed (AC-4.6; K12).
- **Tablet with a hardware keyboard:** the system's layout switch; the studio claims no key.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 6 | the pair is in Aa, not always shown | the desk shows the pair always (ADR 0175); a phone row cannot | open point for the owner (the journey file's Part 12, point 3) |
| 3 | the studio draws no language switch | the switch belongs to the keyboard; a studio switch would change the direction only and confuse the two | [C-EDIT] Q3 (the keyboard decides the caret) |
