# A line, and the pieces that owe it

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit C9-6 (ADR 0259 point 6). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** a list of what the work has to say, a line to a row, with the kinds of piece each is asked of at the end of its row; and, for the line in hand, the pieces with whether each says it.
- **Sources:**
  - Vale, ".vale.ini", https://docs.vale.sh/topics/.vale.ini (read first-hand 2026-12-26, for `../what-a-campaign-lacked-2026-12-26.md`): a checker of written rules has a section for each kind of file, and one rule can be off in one kind and on in another.
  - The studio's own Holds up, in [ask-and-catch-up.md](ask-and-catch-up.md): a button that names what is ticked and opens the list, a tick by each.
  - Google Docs and Word, a list: Return begins the next line, Backspace at a line's start joins it to the one before.
  - Apple, iOS Settings, a list of switches on a screen of its own, as read in [rows-and-lists-on-a-phone.md](rows-and-lists-on-a-phone.md).
  - **Where they differ:** Vale's choice is in a settings file, away from the rule. No product was found that ends a brief's line with where it is owed, so that place is the studio's own.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | — (one line of the list) | Return begins the next, and several pasted are several lines. |
| 2 | button | [the kinds chosen, by name] | Opens the list of kinds, each with its tick. |
| 3 | toggle | [a kind] | Asks the line of that kind, or not. |
| 4 | heading | — (the pieces it is asked of) | Each with whether it says the line; a press goes to it. |

## Steps

1. The writer types a line. It is asked of the pages, as its end says.
2. She presses the end of the line and ticks another kind.
3. With the caret in the line, Properties lists the pieces it is asked of. A press on one goes there.
4. The checks of a page name each line it owes and does not say.

On a phone a line opens as its own screen: its words, a switch for each kind, and the pieces under them.

## Sizes, states and gestures

- A line reworded keeps its kinds. One taken out leaves nothing behind, and Undo brings both back.
- A line is asked only of pieces with words in its language, and one without letters of both.
- A line asked of no kind says None.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Line [number] | A row's name for a screen reader. | ADR 0259 point 6 |
| 1 | Line | The field, on a phone. | ADR 0259 point 6 |
| 1 | Add a line | On a phone, after the last. | ADR 0259 point 6 |
| 2 | Asked of: [line] | The button's name for a screen reader. | ADR 0259 point 6 |
| 2 | None | No kind is ticked. | ADR 0259 point 6 |
| 4 | Must say | The Brief's own word for the list. | ADR 0191 |
| 4 | Asked of | The pieces, on a phone's screen of a line. | ADR 0259 point 6 |
| 4 | Said | The piece says the line. | ADR 0259 point 6 |
| 4 | Not said | It does not. | ADR 0259 point 6 |
| 4 | No page is asked for it. | No piece of a kind that is ticked has words in its language. | ADR 0259 point 6 |
