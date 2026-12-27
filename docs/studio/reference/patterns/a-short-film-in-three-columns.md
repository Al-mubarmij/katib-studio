# A short film in three columns

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C9, `../social-media-in-the-campaign-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** what is seen, what is written on the screen and what is said run side by side, a moment to a row, with its seconds.
- **Sources:**
  - StudioBinder, "AV script template", https://www.studiobinder.com/blog/av-script-template/ (read through a fetch tool 2026-12-26): one column for the audio and one for the visuals; each line of audio in the same row as what is seen; a time for each row, added up at the foot; the script read aloud to time it.
  - Boords' and StudioBinder's short-form sheets (from search text): the platform and the length in the heading; on-screen text written into the visual column.
  - The studio's own: seconds typed for a part ([a-planned-length.md](a-planned-length.md)) and words read at speaking pace.
  - Snap for developers, https://developers.snap.com/api/marketing-api/Public-Profile-API/ProfileAssetManagement (read through a fetch tool 2026-12-26): a Spotlight film is 5 to 300 seconds, with a description of up to 160 characters.
  - **Where they differ:** no source gives the words on screen a column. Job 22 needs one, since most people watch without the sound, and since those words cannot be changed later. This record adds it.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | [time] | When the row starts, and its seconds under it. Pressed, it goes to the seconds; dragged, it moves the row. |
| 2 | heading | Visual | What the camera sees. |
| 3 | heading | Audio | What is heard. |
| 4 | text | [total] | The seconds added up, in the film's own card (Reel, Video, Spotlight) and at the foot of the window. |
| 5 | input | Seconds | The row's seconds, in the Inspector, and in Shot on a phone. |
| 6 | fact | Said aloud | About how long the words said take, for the row and for the film. |
| 7 | input | Said by | Who says the row's words. |
| 8 | text | [time], [n] of [all] | Under the frame, between Previous shot and Next shot. |
| 9 | tick | Films to shoot | In Hand off: the page to film from, as a page and as a Word file. |

## Steps

1. The writer types what is seen, then Tab, the words on screen, then Tab, what is said.
2. Return adds a row. Tab from the last cell goes on to the next row, and makes one after the last.
3. They press a row's time and type its seconds. The later rows start later.
4. They step through the frame beside it, and read the words on screen alone. The caption is at its foot, folded and opened with more as in the feed.
5. In Hand off, Films to shoot is ticked. Whoever films gets a page for each film.

## Sizes, states and gestures

- In an Arabic film the columns run from the right.
- A cell takes as many lines as it needs. An empty cell of the last column shows a dash.
- For a screen reader it is a table, each cell named by its column and time.
- On a phone a row is a block: time, what is seen, On screen, Said. Nothing is scrolled sideways ([a-table-or-grid-on-a-phone.md](a-table-or-grid-on-a-phone.md)).
- Between two docks on a tablet the page is as narrow as a phone's, and a row is the same block. With the navigator put away it is a table.
- Under the pointer a row shows + and ×: a row after this one, and remove it. A row is taken out, moved and brought back whole.
- Several cells marked are copied, cut and typed over. Rows copied go in as rows; in another app they are a table.
- Stories are the same table, a story to a row, with no seconds.
- Seconds are typed. Said aloud is an estimate and shows ≈.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Seen | What the person filming asks: what do we see? | ADR 0258 §12 |
| 3 | Said | The studio's word for spoken words, from the podcast. | ADR 0238 |
| 3 | On screen | The column added between the two. | ADR 0258 §12 |
| 3 | To tap | The last column of Stories: a link, a poll or a question, in its words. | ADR 0258 §12 |
| 1 | the time is the handle | As a slide's number is: on the page the words are for the caret. | ADR 0258 §12 |
| 4 | Length | The studio's word for a film's seconds added up. | [a-planned-length.md](a-planned-length.md) |
