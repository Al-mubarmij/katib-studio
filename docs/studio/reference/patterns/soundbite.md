# A soundbite

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's soundbites (ADR 0238 P-4, `../podcast-episode-page-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** a short passage of the episode chosen for sharing, with its place in the file and a title.
- **Sources:**
  - Podcasting 2.0, `podcast:soundbite`, https://github.com/Podcastindex-org/podcast-namespace/blob/main/docs/tags/soundbite.md: a start and a duration, "recommended between 15 and 120 seconds"; the title to 128 characters.
  - Buzzsprout's soundbite, T §6 (`../podcast-grounding-tools-2026-09-25.md`), and Spotify's clips, H §3 (`../podcast-grounding-hand-off-2026-09-25.md`).
  - Words kept in their place as the script changes: the studio's own `asked:` and `need:` pins.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Soundbites | The passages of this episode. |
| 2 | field | [title] | What the clip is called. |
| 3 | field | [start time] | Where it begins in the finished file. |
| 4 | field | [duration] | How long it is. |

## Steps

1. The writer selects words on the page and makes them a soundbite, or adds one for something said.
2. They give it a title, a start and a length.
3. It goes out with the feed's tags, and to whoever makes the clips.

## Sizes, states and gestures

- In the order they are heard. One with no start stands at its part, last.
- One with no start is not in the feed's tags. Its words and title still go to whoever makes the clip.
- Marked words follow the script as it changes. Words of a talk part are typed or pasted.
- A length outside 15 to 120 seconds is stated, and stops nothing.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | No soundbites yet. | The empty view, with its one button. | ADR 0238 |
| 1 | Soundbite | The button, and Insert's row for selected words. | ADR 0238 |
| 3 | Starts; Length; Part | The Inspector's rows, in the run of show's words. | ADR 0238 |
| 2 | What was said; What to do next | The words, and the line that goes with the clip. | ADR 0238 |
| 2 | Copy | One soundbite to the clipboard. | ADR 0238 |
| 4 | [34] seconds, of 15 to 120; [17] of 128 characters | The Inspector's counts. | ADR 0208 |
