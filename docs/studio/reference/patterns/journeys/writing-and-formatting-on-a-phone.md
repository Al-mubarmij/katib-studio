# Writing and formatting on a phone

_A journey record (ADR 0237), written for the mobile grounding pass, Pass B. The evidence and every count are in `../mobile-page-journey-2026-09-25.md` Parts 0 and 1, and the short source codes used here ([PG-QF] and the rest) are named there once. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** a writer opens a document on a phone and types, makes a word bold or italic, adds one of the studio's marks to a phrase, and sets a paragraph's direction.
- **Who walks it:** every writer who writes on a phone.
- **Primary product:** Pages for iPhone's Quick Format bar, "directly above the iPhone keyboard" [PG-QF]. It is the first-party phone app of the kind of document the studio is, and it states when its bar shows and when it does not.
- **Cross-checks:** Notes' format bar [NOTES-FMT]; Notion's "editing toolbar located above your keyboard" [NOT-EDIT]; Obsidian's mobile toolbar, built on web technology [OBS-MOB]; Scrivener iPhone's "row above your keyboard" [SCR-FMT]; Ulysses' markup buttons [ULY-CMT]; iA Writer's keyboard bar [IA-BAR]; Drafts' action bar [DRA-BAR]; Material 3 toolbars [M3-TB]; Apple HIG "Virtual keyboards" [HIG-KB].
- **Sources:**
  - https://support.apple.com/guide/pages-iphone/quickly-format-text-and-objects-tan83a228834/ios
  - https://support.apple.com/guide/pages-iphone/change-the-look-of-text-tana29e86157/ios
  - https://support.apple.com/guide/iphone/create-and-format-notes-iph1ac0b3a2/27/ios/27
  - https://www.notion.com/help/writing-and-editing-basics
  - https://raw.githubusercontent.com/obsidianmd/obsidian-help/master/en/Getting%20started/Mobile%20app.md
  - https://scrivener.tenderapp.com/help/kb/ios/changing-formatting-and-setting-default-formatting-on-ios
  - https://m3.material.io/components/toolbars/guidelines
  - https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards
  - `reference/first-hand-phone-walk-2026-09-25.md`
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | taps into the page | the caret; the keyboard rises; the bar stands on it; the tab bar goes | `../the-bar-above-the-keyboard.md` | Pages: "directly above the iPhone keyboard"; Obsidian: "When editing a note, you will notice a row of icons at the bottom of the app" |
| 2 | phone | types | the line being typed stays above the bar | same; `../mobile-page-journey-2026-09-25.md` Part 10.2 | HIG: "keep important parts of your interface visible while the virtual keyboard is onscreen" |
| 3 | phone | double-taps a word | the word selected; the system's edit menu at it; the bar's controls apply to it | `../the-edit-menu-on-a-selection.md` | iPhone: "Double-tap with one finger." |
| 4 | phone | taps B or I on the bar | the word bold or italic; the button shows pressed | `../the-bar-above-the-keyboard.md` | "Bold", "Italic" |
| 5 | phone | taps Aa for the rest | the format panel in the keyboard's place, holding the desk toolbar's order | same | Notes: "Tap [the Format button], then choose a style such as Heading, bold or italic font, highlight, and more." |
| 6 | phone | taps +, then a studio act | the act on the words; its own field where it has one | same | the desk's labels: "Add on-screen text", "Add pronunciation guide", … |
| 7 | phone | in Aa, taps a direction | the paragraph's direction set | same; `a-documents-language-and-direction.md` | "Right-to-left text direction", "Left-to-right text direction" |
| 8 | phone | taps outside, or scrolls to read with the keyboard down | the bar goes; the tab bar returns | `../the-bar-above-the-keyboard.md` | Pages: the bar "isn't displayed if [...] The iPhone keyboard is hidden"; Obsidian: "The navigation bar shows up when you're not editing" |

**Counts:** bold a written word 2 taps (today 2, at the top) · a studio mark 3 (today 3, at the top) · direction 2 (today 1, at the top) · 0 typed fields beyond the writing.

## Variants

- **Today's studio:** three bars (149px) before the page; the desk toolbar at the top with 28px buttons; the rest in "More actions"; nothing above the keyboard; the tab bar up while typing (`reference/first-hand-phone-walk-2026-09-25.md`).
- **iPhone in landscape:** Pages hides its bar in landscape [PG-QF]. The studio keeps it, because its marks have no other home while typing. Differences row 1.
- **A hardware keyboard on a phone:** Pages shows its bar with the keyboard hidden [PG-QF]. The studio does the same, and ⌘B, ⌘I and ⌘U work.
- **A tablet, 600px and wider:** the desk toolbar above the page, at 44px under a coarse pointer, and no bar above the keyboard (Scrivener iPad [SCR-FMT]; Word iPad [WD-RIB]).
- **A tablet window narrower than 600px:** the phone's path.
- **In Arabic:** the same. The keyboard is the system's (`writing-arabic-and-both-languages-on-a-phone.md`), and the bar stays left to right until D11.
- **A view that cannot be edited** (Teleprompter, Preview): no keyboard and no bar (Pass C).
- **Signed out, or in a shared project:** the same.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the bar shows in landscape too | the studio's acts (comment, marks, sections) have no other home while typing; Pages' bar holds only formatting | open point for the main session |
| 6 | the "+" sheet holds the studio's own acts | Pages' bar inserts lists, dates and page breaks; the studio's inserts are its marks and section acts, the desk's "@" and "/" menus | ADR 0013 (the acts' one home is the command list); Notion's "+" [NOT-EDIT] |
| 7 | the direction pair, in Aa | the desk keeps the pair always shown (ADR 0175); a phone row cannot hold it and the rest | open point for the owner (the journey file's Part 12, point 3) |
