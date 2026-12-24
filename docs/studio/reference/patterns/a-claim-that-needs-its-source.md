# A claim that needs its source

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-15 of ADR 0257 (roadmap row P34-source): the mark on the page, its row in Properties, the kind of a material, what the selected words rest on, and the sources table of the hand-off, on the desk and on a phone (`apps/studio/src/pages/editor/sourceNeeds.tsx`, `apps/studio/src/pages/editor/sourcesGroup.tsx`, `apps/studio/src/pages/phone/phoneSourceNeeds.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-24._

- **Pattern:** the writer marks words that still need a source. The mark stands after them, with its date and a reason, until a source is linked there.
- **Sources:**
  - Wikipedia, "Template:Citation needed", https://en.wikipedia.org/wiki/Template:Citation_needed, and "Template:Citation needed span", https://en.wikipedia.org/wiki/Template:Citation_needed_span (read first-hand 2026-12-24, with one example put through Wikipedia's own parser). The mark is a bracketed phrase straight after the words. Its tooltip is the reason, then the month and year in brackets. The span form wraps the exact words, drawn with a thin light border. It is removed "when you append a citation to a statement, or when removing the statement".
  - Arabic Wikipedia, "قالب:بحاجة لمصدر", https://ar.wikipedia.org/wiki/قالب:بحاجة_لمصدر (read 2026-12-24): the same mark, "[بحاجة لمصدر]".
  - Zotero, "Item Types and Fields", https://www.zotero.org/support/kb/item_types_and_fields, and its list in Arabic, https://api.zotero.org/itemTypes?locale=ar (read first-hand 2026-12-24): what kind of thing a source is, one name from a list.
  - The studio's own: a source link's row in Properties and its acts (`linking-a-passage-to-the-writing.md`), the pronunciation guide after its word (ADR 0073), and the row of Findings (ADR 0176, ADR 0177).
  - **Where they differ:** Wikipedia's mark links to a page about citations, and its reason is written in the page's code. Here a press opens the mark's row in Properties, where the reason is a field. Wikipedia also greys the words themselves; the studio draws the border alone, so the writer's words keep their colour.
  - **Not confirmed:** the look of Zotero's own control for an item's type. No page read shows it.
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Citation needed | Marks the selected words. |
| 2 | button | [citation needed] | Stands after the words. |
| 3 | text | [reason] ([date]) | The mark's tooltip. |
| 4 | field | reason | Why a source is needed. |
| 5 | other control | Item Type | What kind of source this is, from a list. |
| 6 | menu item | Interview | One kind. |
| 7 | menu item | Report | One kind. |
| 8 | menu item | Book | One kind. |
| 9 | menu item | Journal Article | One kind. |
| 10 | menu item | Newspaper Article | One kind. |
| 11 | menu item | Magazine Article | One kind. |
| 12 | menu item | Webpage | One kind. |
| 13 | menu item | Video Recording | One kind. |
| 14 | menu item | Audio Recording | One kind. |
| 15 | menu item | Dataset | One kind. |
| 16 | menu item | Statute | One kind. |
| 17 | menu item | Letter | One kind. |

## Steps

1. The writer selects a claim and chooses Needs a source. The mark stands after the words, and a notice offers Add a reason.
2. They press Add a reason, or the mark. Properties opens on the mark's row, under Sources, with the words, the date and the reason.
3. They link a source to those words, from the row or as for any words. The mark goes in the same step, and one Undo brings back what was.
4. Or they press Remove, or delete the words. The mark goes with either, and Undo brings it back.
5. On a material they pick its kind, if they want one.
6. They select linked words. Sources says what they rest on.
7. Review writing lists the open marks. The Outline's Source column says how many a section has, before the names of its sources, so a narrow column cuts off a name and never the count.
8. The hand-off has a table: each linked line with its sources and their kinds, then the open marks.

## Sizes, states and gestures

- The mark is in the interface's language and in the writing's flow: at the end of a line that starts from the right it stands at the left of the words.
- Words over two paragraphs have one mark, after the last of them.
- View ▸ Marks ▸ Source links hides it with the links.
- It is not in the words: no count, caption, prompter, copied text or file of the script has it.
- Someone who may only view or comment sees the mark and its row, and no act.
- On a phone the mark is chosen from the "+" over the keyboard; its row in Properties opens a page.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Needs a source | "Source" is the studio's word for what a line rests on. | ADR 0020; ADR 0257 |
| 2 | needs a source | The same. It stands in square brackets, as Wikipedia's does. | ADR 0257 |
| 3 | [reason] ([date]) — open in Properties | What a press does, as the guide after a word says. With no reason it is [date] — open in Properties. | ADR 0073 |
| 2 | Marked as needing a source. | The notice after the act, on the desk and a phone, with Add a reason; it passes on the clock. | ADR 0237 C-4; ADR 0257 |
| 4 | Reason | A field's name starts with a capital here. | ADR 0046 |
| 4 | Add a reason | The notice after an act offers the next one. | ADR 0050; ADR 0257 |
| 5 | Kind | The table's column has the same word. | ADR 0257 |
| 5 | No kind | It is never asked for. | ADR 0257 |
| 9 | Journal article | Capitals at the start alone. | ADR 0039 |
| 10 | Newspaper article | The same. | ADR 0039 |
| 11 | Magazine article | The same. | ADR 0039 |
| 12 | Web page | The studio's spelling. | ADR 0039 |
| 13 | Video recording | Capitals at the start alone. | ADR 0039 |
| 14 | Audio recording | The same. | ADR 0039 |
| 2 | Rests on [an interview and a report] | What the selected words are linked to, in words and not as a count to pass. A source with no kind is said by its title. | ADR 0004; ADR 0257 |
| 2 | [1] needs a source | The Outline's Source column; [2] need a source for more. | ADR 0250; ADR 0257 |
