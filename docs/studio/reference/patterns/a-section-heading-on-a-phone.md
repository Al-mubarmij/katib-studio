# A section heading on a phone

_Pass B of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session. The desk's record is `a-section-heading-on-the-page.md`, rebuilt under the ADR 0242 draft. This record holds only what a phone changes: the tool row becomes one menu button revealed by the caret, and the section's acts open in a sheet. Everything else (the direction, the placeholder, no rule mark, the role's word) is the desk record's and ADR 0242's. Evidence: `../mobile-page-journey-2026-09-25.md` Part 6._

- **Pattern:** on a touch screen a heading shows its controls when the caret is in it, not on hover. On a phone they are one "•••" at the end of the heading's line that opens the section's acts.
- **Sources:**
  - Notion Help, "Notion for mobile", https://www.notion.com/help/notion-for-mobile
  - Word on a touch device, as `a-section-heading-on-the-page.md` quotes Microsoft Support
  - iPhone User Guide (iOS 27), "Create and format notes", https://support.apple.com/guide/iphone/create-and-format-notes-iph1ac0b3a2/27/ios/27, for a heading's own control on a phone
  - Ulysses Help, "Sheets & Groups", https://help.ulysses.app/567894-sheets-groups, for the acts a phone keeps
  - Material 3, "Lists" (Pass A's copy Pass A's capture `m3-lists.txt` (not filed)), for a "more icon" as the way to hidden acts
  - Where they differ: Notion shows ••• and + on mobile, and Word shows its triangle. This record follows Notion's ••• and puts the "+" inside it, because the studio's tool row holds five things and a 343px line cannot give two 44px buttons and the title room.
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [title] | The section's name, typed in place (the desk record's row 1). |
| 2 | other control | — | The heading's control on touch: "If you're working on a touch device, tap to place your cursor in the heading to see the triangle" (Word). Notion: "There are no hover states on mobile. Instead, you'll see ••• and + icons. On desktop, these icons only appear on hover." |
| 3 | button | ••• | Opens the block's menu (Notion). M3: "Swipeable list items should include alternative ways to access hidden actions, such as a more icon." |
| 4 | button | + | Adds a block after (Notion). |
| 5 | button | — | Folding: "Collapse a section: Tap [the Collapse button]." (Notes). |
| 6 | menu item | Split Here | "touch and hold the position where you'd like to split the sheet, tap the arrow and then Split Here" (Ulysses). |
| 7 | menu item | Move to Trash | "touch and hold the sheet or group, then select Move to Trash" (Ulysses). |

## Sizes, states and gestures

- **Revealed by the caret.** The "•••" shows when the caret is in the section (Word's rule; the desk's `.pc-section.is-caret`). The desk's `:hover` reveal is gated behind `@media (hover: hover)`, so on touch a tap never leaves it stuck.
- **Place:**
  - the last item of the heading's line, in flow, at the line's logical end, in the heading's own direction (ADR 0242 §1);
  - no space is reserved for it on other headings;
  - on a 375px screen the title has the line less 44px.
- **Size:** a 44px target; the glyph as the desk's other "More actions" buttons.
- **The role's word** before the title stays a button (ADR 0242 §3). It opens the role list as a sheet.
- **The section sheet** ("•••"):
  - a sheet from the bottom (Pass A's sheet record);
  - titled with the section's title in its own direction;
  - its rows are the desk tree row's list in its order, then the move pair, the role, the section's counts, and last, apart, the removal (Differences);
  - each row greyed with its command's own reason when it cannot run.
- **Gestures:**
  - a tap on "•••" and on each row;
  - in the Navigator's tree and the outline sheet, a long press on the section's row opens the same list (Pass A's "a long-press menu on a row").
- **At 600px and wider with a coarse pointer:** the desk's tool row in flow, revealed by the caret, each button 44px.

## Steps

1. The writer taps into the "Hook" section. "•••" appears at the end of its heading's line.
2. The writer taps "•••". The section sheet rises, titled "Hook".
3. The writer taps `Join with "Setup"`. The sheet closes, the two are one, and the caret stands where they met.
4. Later, in another section, the writer taps "•••", then `Remove "Aside"`. The section goes to Cuts, and a notice offers Undo.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 3 | More actions for "[title]" | the button's name, in the desk's form for a row's menu ("More actions for [x]") | ADR 0039 |
| 4 | not on the heading; `Add section after "[title]"` is the sheet's first row | two 44px buttons and the chips would take the title's room on a phone | this record; Notion's + is kept inside the sheet |
| 3 | Add section after "[title]" · Join with "[next]" · Add take to "[title]" · Add Held Beat to "[title]" · Mark "[title]" as a Short (or Remove Short mark from "[title]") · Make this a Short document: “[title]” · Mark "[title]" as a setup · Mark as the payoff for "[setup]" · Move "[title]" up · Move "[title]" down · Role · [n] sources · [n] takes · Remove "[title]" | the desk tree row's list and order (`a-section-in-the-project-tree.md`), with the row's own move pair, the role, and the heading's chips ("Short", "[n] sources", "[n] takes") as rows, because a phone line cannot hold them beside the title | ADR 0242 §5 (the move pair); ADR 0013 (one home per act); `commands.ts` labels |
| 5 | not shown | one section is not folded in place; the Skim lens folds the page | ADR 0242 Stated limits |
| 6 | Split "[title]" here | the desk's split, from the bar's "+" at the caret, not from a hold, because a page cannot add to the system's menu | ADR 0166, ADR 0242 §4; `the-bar-above-the-keyboard.md` |
| 7 | Remove "[title]" | the desk's removal to Cuts, which asks nothing and offers Undo; inside the sheet, not a 24px "×" beside "+" | `notices-that-pass.md`; AC-5.1 |
| 2 | the "•••" is revealed by the caret anywhere in the section, not only in the heading | the desk's rule reveals the row for the section the caret is in | `marks.css:303-304` (`.pc-section.is-caret`) |
