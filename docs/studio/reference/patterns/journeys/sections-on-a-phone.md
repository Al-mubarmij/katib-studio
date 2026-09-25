# Sections on a phone

_A journey record (ADR 0237), Pass B of the mobile grounding. It carries the desk's `working-with-sections.md` and `splitting-and-joining.md` (the sections pass, whose "On a phone" variant read "the wall (ADR 0150)") onto a phone, under the ADR 0242 draft. The evidence is in `../mobile-page-journey-2026-09-25.md` Part 6. Provenance: Opus 5.5 · subagent · 2026-09-25 (finished 2026-09-26). Draft for the main session._

- **Journey:** a writer on a phone adds a section, names it, splits one at the caret, joins one with the next, moves one, gives it a role, cuts it and brings it back.
- **Who walks it:** every writer of a structured piece.
- **Primary product:** Ulysses for iPhone and iPad [ULY-SG], the one writing app read that does every section job on a phone. It splits "Split Here" at the position, glues from a list, reorders by "tap and hold [...] and then move it", and sends to the trash from a hold.
- **Cross-checks:**
  - Pages' Section Break at the insertion point (Pass A's capture `pages-iphone-sections.txt` (not filed));
  - Word on touch ("tap to place your cursor in the heading to see the triangle", in the desk's `a-section-heading-on-the-page.md`) and Notion's "no hover states [...] ••• and + icons" [NOT-MOB];
  - UIKit's reorder control [UIK-REORDER] and HIG "Lists and tables" [HIG-LT];
  - Material 3's long press and drag [M3-GEST];
  - WriterDuet's refusal on mobile [WDU].
- **Sources:**
  - https://help.ulysses.app/567894-sheets-groups
  - https://support.apple.com/guide/pages-iphone/add-and-format-sections-tan7984a4b96/ios
  - https://www.notion.com/help/notion-for-mobile
  - https://developer.apple.com/documentation/uikit/uitableviewcell/showsreordercontrol
  - https://m3.material.io/foundations/interaction/gestures
  - `scratchpad/adr-drafts/0242-sections-work-like-the-manuscript-tools.md`
  - `reference/first-hand-phone-walk-2026-09-25.md`
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | puts the caret in a section | the section's heading shows its "•••" at the line's end | `../a-section-heading-on-a-phone.md` | "More actions for "[title]"" |
| 2 | phone | taps the heading and types a title | the title in the heading, in its own direction; the outline's row follows | same | the placeholder, the studio's fallback word (ADR 0242 §2) |
| 3 | phone | taps "•••", then `Add section after "[title]"` | a new section after this one; the caret in its heading | same | `Add section after "[title]"` |
| 4 | phone | places the caret mid-section, then + on the bar, then `Split "[title]" here` | two sections; the caret where they meet; no scroll unless off screen | `../the-bar-above-the-keyboard.md`; `split-and-join.md` | `Split "[title]" here`; Ulysses: "Split Here" |
| 5 | phone | or + then "Insert a section here" | an empty section between the halves | same | "Insert a section here" |
| 6 | phone | "•••", then `Join with "[next]"` | one section; the first's title and role stand | `../a-section-heading-on-a-phone.md`; `split-and-join.md` | `Join with "[next]"` |
| 7 | phone | taps the role's word before the title | the role list in a sheet; the choice set | `../a-section-heading-on-a-phone.md` | the role's word (ADR 0242 §3) |
| 8 | phone | taps the position control (keyboard down) | the outline sheet | `../jumping-through-a-long-document.md` | — |
| 9 | phone | holds a row and drags, or drags its handle | a line where it will land; the section moved; a live region says where; the pulse on the page | `../reordering-in-a-list-by-touch.md` | M3: "A long press and drag allows people to reorder content."; UIKit: "Users can drag this control to reorder the cell within the table." |
| 10 | phone | or "•••" on the row, then `Move "[title]" up` | moved one place | same | `Move "[title]" up`, `Move "[title]" down` (ADR 0242 §5) |
| 11 | phone | "•••", then `Remove "[title]"` | the section gone to Cuts; the notice with Undo | `../a-section-heading-on-a-phone.md`; `notices-that-pass.md` | `Remove "[title]"`; Ulysses: "Move to Trash" |
| 12 | phone | opens Cuts, then Restore | the section back in its place, pulsing | Pass C's Cuts tray record; `the-cuts-tray.md` | "Restore" |

**Counts:**

| Job | After | Today |
|---|---|---|
| add | 2 | 2, on a 24px "+" |
| name | 1 tap + 1 typed field | same |
| split or insert | 2 | 2 and a scroll, from the Menu |
| join | 2 | 2 and a scroll |
| role | 2 | 2–3 and a screen change |
| move | 2 taps and a drag, or 3 taps | no reliable path on touch |
| remove | 2 | 2, on a 24px "×" beside "+" |
| restore | Pass C | — |

## Variants

- **Today's studio:**
  - The heading keeps 160px of end padding, so a title has 103px on a 375px screen.
  - The hover tool row is drawn on touch.
  - The tree's move is HTML5 drag (K9), with a hover move pair over the title.
  - Split and join are reachable only from the Menu sheet (`reference/first-hand-phone-walk-2026-09-25.md`).
- **An Arabic title:** the heading in its own direction, with the "•••" at its logical end. The outline row reads from the title's start (ADR 0242 §1, §6).
- **The last section:** `Join with "[next]"` greyed with "This is the last section — there is nothing after it to join." (`commands.ts`).
- **No caret in a section:** Split and Insert greyed with "Put the cursor where the new section should start."
- **A hardware keyboard:** ⌥⌘K split; ⌥⇧⌘K join; ⌃⌘↑ and ⌃⌘↓ move (ADR 0242 §5).
- **A tablet at regular width:**
  - The heading's tool row in flow, revealed by the caret on touch, with 44px buttons.
  - The Navigator's tree beside the page, with the same drag and handle, and the move pair shown under a coarse pointer.
- **Fold one section:** not built, on the desk or the phone (ADR 0242 Stated limits). The Skim lens folds the page.
- **A reviewer:** every act greyed with the role's reason.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | one "•••" instead of the desk's tool row | a 343px line cannot hold the title and five controls at 44px; Notion replaces its hover controls with ••• on mobile | NOT-MOB; ADR 0242 §1 (in flow, at the line's end) |
| 4 | split from the bar's "+", not from a hold at the position | a page cannot add to the system menu a hold opens; the bar is at the thumb | [C-EDIT] Q1; Ulysses' Split Here at the caret |
| 6 | join from the section's own menu, not from a multi-select | the studio joins with the next, as the desk does | ADR 0166, ADR 0242 §4 |
| 9 | the handle is always shown; there is no edit mode | the outline has no selection to guard, only a move; HIG-LT's edit mode is for selecting rows | open point for the main session |
| 11 | remove is inside "•••", one tap more than the desk's "×" | a 24px "×" beside "+" on a phone is a mis-tap | AC-5.1; the removal still asks nothing and has Undo |
