# Points, one at a time

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the Notebook (ADR 0262 NB-5; drawing 10 in `../people-with-no-fixed-way-2026-12-27/`). Provenance: Opus 5.6 · subagent · 2026-12-28; what is from a search's text and not the page itself says so._

- **Pattern:** a person talks from a few short lines. One is on the screen, large, and a tap brings the next.
- **Sources:**
  - Cue Cards, https://apps.apple.com/ca/app/cue-cards/id1454456052 (search text): one card on the screen, and the next or the last by a swipe, with a timer.
  - HintApp, https://apps.apple.com/app/id1445294581 (search text): cards in a large type of strong contrast, to be read from a distance, with a timer.
  - Pitch Mode, https://apps.apple.com/app/id6821425392 (search text): a presenter's view with the words now, what is next and a timer.
  - Pages' Presenter Mode, as [the-prompter-on-a-phone-and-a-tablet](the-prompter-on-a-phone-and-a-tablet.md) has it: a tap on the words, light on dark, the whole screen, and out at the place that was reached.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Present | Opens it over the page. |
| 2 | button | Close | Back to the page, at the line it was on. |
| 3 | text | [the time] | How long it has been open. |
| 4 | text | [which] of [how many] | The line it is on. |
| 5 | text | [the line] | Large. A tap on it goes on. |
| 6 | text | [the next line] | Faint, under it. |
| 7 | button | Previous | One back. |
| 8 | button | Next | One on. |

## Steps

1. The person opens the note's menu and presses Points. The note's name fills the screen, with the first point faint under it.
2. They tap. The first point is on the screen, and the count begins.
3. They tap through to the last, and close it. The page is at the line they were on.

## Sizes, states and gestures

- The space bar, Return, the arrows, Page Up and Page Down go on and back, as a clicker's two buttons do. Home and End go to the ends.
- A long line is drawn smaller until it is all on the screen, to half the size; past that it scrolls.
- Nothing moves by itself, so there is nothing to lessen for a person who asked for less movement. The screen stays awake.
- Each line stands on the side it is read from.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Points | What the note is made of; it is opened to talk and not to show. | ADR 0262 point 8 |
| 4 | [which] of [how many] | A note's first line is its name: it is shown first, with no number, and is not counted. | Drawing 10 |
