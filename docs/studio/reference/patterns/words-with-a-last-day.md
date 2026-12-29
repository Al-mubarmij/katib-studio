# Words with a last day

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what a campaign lacked (roadmap row C9, unit C9-8). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** other words stand for a while, with their last day, and the usual ones are kept under them and never typed again.
- **Sources:**
  - Google Business Profile, "Set special hours", https://support.google.com/business/answer/6303076 (read 2026-12-29): special hours are set on their own, beside the regular ones, for the dates chosen. They stand on those dates alone, and the regular hours are left as they were. A date is edited or removed later in the same place.
  - The studio's own Catch up ([ask-and-catch-up.md](ask-and-catch-up.md)), for a line that waits with its act at its end, and Find in project ([words-found-across-the-project.md](words-found-across-the-project.md)).
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | [date] | The days the other hours are for. |
| 2 | field | [open time], [close time] | The hours on them. |
| 3 | button | Save | Keeps them, beside the regular ones. |
| 4 | button | Edit | Changes them later. |
| 5 | button | Remove day | Takes them away; the regular ones stand again. |

## Steps

1. The writer finds Wednesday, types Thursday, and sets Until, Sunday 21 March. They press Replace.
2. Until then the places have a dashed line under them, and Properties says the day and the usual words.
3. When the day is over, Catch up says how many places there are to put back. They press Put back, and one Undo takes that back.
4. Where somebody wrote the place again meanwhile, it is a line of its own with both wordings, and they choose.

## Sizes, states and gestures

- Google puts the regular hours back by itself. Here nothing in the writing changes by itself: the words are the writer's, and they are published by a person who has to know.
- "Until Sunday" is the whole of Sunday, in the project's time zone. With an hour, it is until that hour.
- For one passage the window opens on the words selected. Either wording can be the new one.
- Before the day the line in Catch up asks for nothing and is not counted.
- Somebody who may only comment or read sees the words and the day, and is asked for nothing.
- On a phone the day and hour are rows of the sheet the new words are typed in, and Catch up lists the places under their line.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Until | One last day in place of a list of dates: words are said on every day up to it. | ADR 0259 point 8 |
| 1 | Until… | The button that opens it beside the new words. | ADR 0259 point 8 |
| 1 | No last day | The button that closes it again. | ADR 0259 point 8 |
| 1 | None | No hour is set. | ADR 0259 point 8 |
| 1 | Until [day] | The heading of a place's rows on a phone. | ADR 0259 point 8 |
| 2 | Hour | One hour, the last. | ADR 0259 point 8 |
| 3 | Change until… | The command for the words selected. | ADR 0259 point 8 |
| 3 | Change until | The window it opens. | ADR 0259 point 8 |
| 3 | Change | The window's act. | ADR 0259 point 8 |
| 3 | Cancel | Leaves the window. | ADR 0259 point 8 |
| 3 | Now | The words that stand until the day. | ADR 0259 point 8 |
| 3 | After | The words that stand once it is over. | ADR 0259 point 8 |
| 3 | Until a day | The card in Properties, and the group in Catch up. | ADR 0259 point 8 |
| 4 | Change… | The card's way to the same window. | ADR 0259 point 8 |
| 5 | Put back | The usual words come back, since here a person does it. | ADR 0259 point 8 |
| 5 | Keep as it is | What was written since stays, and the usual words go. | ADR 0259 point 8 |
| 5 | Keep | The same, in Catch up's narrower place. | ADR 0259 point 8 |
| 5 | Taken out | In place of words that are not there any more. | ADR 0259 point 8 |
