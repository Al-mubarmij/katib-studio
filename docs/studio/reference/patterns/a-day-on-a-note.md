# A day on a note

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the Notebook (ADR 0262 NB-4; drawings 04 and 05 in `../people-with-no-fixed-way-2026-12-27/`). Provenance: Opus 5.6 · subagent · 2026-12-28; what is from a search's text and not the page itself says so._

- **Pattern:** most of what a person keeps has no day. One thing gets one, and stands on it with the few others that have one.
- **Sources:**
  - Things, https://culturedcode.com/things/support/articles/2803579/ and /4001304/ (search text): When opens a date picker on a to-do; one with a date stands in Upcoming under its day, one without is in a list of its own, and Clear takes the date off.
  - The Campaign's Calendar in this studio, [a-month-of-posts](a-month-of-posts.md): the month, a card carried to another day, Move to…, and the tray of what has no day. The Notebook's is the same one.
  - Apple Calendar on an iPhone, the list view as [a-month-of-posts](a-month-of-posts.md) has it: each day's name over what is on it.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | When | Opens the device's date picker on the note. |
| 2 | menu item | Clear | Takes its day off. |
| 3 | button | Upcoming | Those with a day, and how many. |
| 4 | text | [the day] | Over what is on it, with how near it is. |
| 5 | button | Someday | Those with none. |
| 6 | field | Day | The same day among the facts of the open page. |
| 7 | field | Hour | Its hour. |

## Steps

1. The person opens the menu of the page, or of its row in the list, and presses Choose a day. The date picker opens, and the day picked is the note's.
2. Calendar stands at the foot of the list from then on. It opens the month at a desk and the list of days on a phone.
3. The last day is taken off, or its note goes out, and Calendar goes from the list.

## Sizes, states and gestures

- What went out stands on the day it did and stays there. It is not in the count.
- A day with nothing on it is not drawn in a phone's list. The list begins today, or at the first thing still to go out.
- A phone's rows have their swipe and their held menu, as in the list of notes.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Choose a day… | It says what is asked for in the menus of a page, which have no field beside them. | Drawing 05 |
| 1 | Day of “[the note]” | The picker's name, read out. | WCAG 4.1.2 |
| 2 | Take off this day | The Campaign's words for it. | ADR 0258 |
| 2 | “[the note]” has no day now | The notice, with Undo. | ADR 0237 |
| 2 | Undo | The day it had. | ADR 0237 |
| 2 | Sorry, that could not be changed. | The notice where it could not be kept. | ADR 0237 |
| 3 | Calendar | The studio's word for it. | ADR 0258 |
| 4 | today | Beside the day's number. | Drawing 05 |
| 4 | tomorrow | The same. | Drawing 05 |
| 4 | yesterday | The same, for one that was not sent. | ADR 0262 point 7 |
| 4 | Published | On a row that went out. | Drawing 05 |
| 5 | No day | Closed until it is pressed. | Drawing 05 |
| 5 | Back to the Calendar | The way back from it, on a phone. | WCAG 2.4.6 |
