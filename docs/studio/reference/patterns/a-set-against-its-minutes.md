# A set in order, against its minutes

_A pattern record (ADR 0237), written from `TEMPLATE.md` for Stand-up (ADR 0262 SU-2; drawings 07 and 08 in `../people-with-no-fixed-way-2026-12-27/`). Provenance: Opus 5.6 · subagent · 2026-12-28; the pages were read through a fetch tool that day._

- **Pattern:** a performer puts what they have into the order of one night. Each row has when it starts and how long it takes, and the list says how much of the night's minutes is left.
- **Sources:**
  - Tabula, a band's set lists: [Building the running order](https://tabula-docs.pages.dev/tabs/set-lists/building-the-running-order/) and [Timings and the target](https://tabula-docs.pages.dev/tabs/set-lists/timings-and-the-target/). The songs are found by a search and pressed into the list, those in it are marked, a row is dragged or moved with two buttons, and the total stands against a target in minutes, as time to spare or over, with ≈ where a length is not known from the song itself. This record follows it.
  - Bitbook, [its App Store page](https://apps.apple.com/app/id1672879200): bits dragged into set lists, with the running time in sight.
  - Bits, [its App Store page](https://apps.apple.com/us/app/-/id1481029465): a comic's jokes put in order by dragging, for one set or several.
  - The studio's [run of show](a-run-of-show.md): the table, the handle, the start of each row and the time left or over at its foot. The [Notebook's list](a-notebook-and-its-notes.md): the rows beside the page and the field that finds one.
  - Apple Music, the queue on an iPhone: the handle stands on every row with no Edit first, in a list that is there to be put in order.
  - **Where they differ:** Tabula lets one song stand in a set twice. A joke is told once a night, so a set has it once.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | list | [every joke] | Beside the set: a press opens one, a drag or + puts it in, and a tick marks those that are in. |
| 2 | field | [words] | Finds one by a word in it. |
| 3 | table | [the set] | The rows in order, each moved by its handle. |
| 4 | text | [start] | When the joke begins, counted from those before it. |
| 5 | text | [length] | How long it takes, with ≈ where it is worked out. |
| 6 | field | [target] | The night's minutes, typed once. |
| 7 | text | [time] to spare, [time] over | What is left of them. |
| 8 | menu item | Remove | Takes the row out of the set; the song stays. |
| 9 | button | + New set list | Starts another. |

## Steps

1. The comic makes a set and types its name. Every joke is beside it.
2. She drags one in, and a line shows where it will land. The starts under it move on, and the foot says when the set ends.
3. She types the minutes. The foot says what is left, or how much is over.
4. On a phone she presses Add jokes and ticks them, and moves a row by its handle.

## Sizes, states and gestures

- A row is dragged by its handle or anywhere on it at a desk; with the keyboard, Option and an arrow move it and Delete takes it out. A handle is 24 px at a desk and 44 under a finger.
- A press on a row's name opens the joke; Back goes to the set. A right-click, or a held finger, has the row's menu.
- A callback stands on the row of the joke that calls. Out of place it is in the studio's colour for a caution, and its words say it as well.
- Being over is told in the same place and size as what is left.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Jokes | The list's heading, its count in the Inspector, and the column of names. | ADR 0262 SU-2 |
| 1 | Jokes to add | The list beside the set, named for whoever cannot see it. | ADR 0262 SU-2 |
| 1 | Jokes in the set | The set's own list, named the same way. | ADR 0262 SU-2 |
| 1 | Add to the set | The +, on hover. | ADR 0046 |
| 1 | Add “[joke]” to the set | The + of one joke, named. | ADR 0046 |
| 1 | In this set | The tick, named. Tabula writes “In the list”; a comic says a set. | ADR 0046 |
| 1 | Add jokes | A phone has no room beside the set, so the list is a sheet of rows to tick. | Drawing 08 |
| 1 | New joke | On the list's own heading, since a joke is often thought of while the set is made. | ADR 0262 SU-2 |
| 2 | Find in Jokes | The field's name, as the Notebook's list has it. | ADR 0262 SU-2 |
| 2 | Find in Jokes… | What stands in it while it is empty. | ADR 0262 SU-2 |
| 2 | Clear search | The × in it, named. | ADR 0046 |
| 2 | No matches. | Nothing has these words. | ADR 0262 SU-2 |
| 3 | No jokes yet. | A set with nothing in it, or a project with no jokes. | ADR 0262 SU-2 |
| 3 | Joke | The column of names, and the heading of the Inspector's card for the row pressed. | ADR 0262 SU-2 |
| 3 | “[joke]”, [n] of [total] | Where a row was moved to, said once. | ADR 0242 §5 |
| 4 | Starts | The column. | [a-run-of-show](a-run-of-show.md) |
| 5 | Length | The column. | [a-run-of-show](a-run-of-show.md) |
| 5 | — | A joke with no words has no length. | [a-run-of-show](a-run-of-show.md) |
| 5 | No length | The dash, read aloud. | ADR 0046 |
| 6 | Time on stage | The words a comic has for it. | Drawing 07 |
| 6 | minutes | The field's unit. | [a-planned-length](a-planned-length.md) |
| 7 | [time] left | The studio's word for what a planned length has left; Tabula says “to spare”. | [a-planned-length](a-planned-length.md) |
| 7 | Left | The same, in the Inspector. | [a-planned-length](a-planned-length.md) |
| 7 | Over | The same, when it is over. | [a-planned-length](a-planned-length.md) |
| 7 | Ends[what is left] | At the foot of the table, beside when the last joke is over. | [a-run-of-show](a-run-of-show.md) |
| 7 | [time] ends [what is left] | The same under a phone's rows. | [a-run-of-show](a-run-of-show.md) |
| 8 | Remove from the set | Remove alone, on a joke, would read as deleting it. | ADR 0262 SU-2 |
| 8 | Open joke | The rest of a row's menu. | ADR 0262 SU-2 |
| 8 | Move up | The way to move without a drag. | ADR 0242 §5 |
| 8 | Move down | The same. | ADR 0242 §5 |
| 8 | In Cuts | A row whose joke was cut from its page and can be restored. | ADR 0262 SU-2 |
| 8 | Deleted joke | A row whose joke is gone. | ADR 0262 SU-2 |
| 9 | New set | In File on the desk and under + on a phone. | ADR 0262 SU-2 |
| 9 | Untitled set | A set with no name. | ADR 0262 SU-2 |
| 9 | Name of the set | The name over the table is a field, and this names it. | ADR 0046 |
| — | Set | The heading of the Inspector's card. | ADR 0262 SU-2 |
| — | Calls back to | A callback is not in any product read. The joke that calls is told which one it calls. | ADR 0262 SU-2 |
| — | Called back in | On the joke that is called: which ones do. | ADR 0262 SU-2 |
| — | Choose a joke… | The list to pick it from. | ADR 0262 SU-2 |
| — | Calls back to [joke] | On the row, which is where the order is changed. | ADR 0262 SU-2 |
| — | Calls back to [joke], told later | The joke it calls comes after it. | ADR 0262 SU-2 |
| — | Calls back to [joke], not in this set | The joke it calls is not told that night. | ADR 0262 SU-2 |
| — | Remove the callback to “[joke]” | The × beside one, named. | ADR 0046 |
