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
| 1 | text | [time] | When the row starts, and its seconds under it. |
| 2 | heading | Visual | What the camera sees. |
| 3 | heading | Audio | What is heard. |
| 4 | text | [total] | The seconds added up. |

## Steps

1. The writer types what is seen, then Tab, the words on screen, then Tab, what is said.
2. Return adds a row.
3. They type a row's seconds in the Inspector. The later rows start later.
4. They step through the frame beside it, and read the words on screen alone.

## Sizes, states and gestures

- In an Arabic film the columns run from the right.
- A cell takes as many lines as it needs. An empty cell of the last column shows a dash.
- For a screen reader it is a table, each cell named by its column and time.
- On a phone a row is a block: time, what is seen, On screen, Said. Nothing is scrolled sideways ([a-table-or-grid-on-a-phone.md](a-table-or-grid-on-a-phone.md)).
- Stories are the same table, a story to a row, with no seconds.
- Seconds are typed. Said aloud is an estimate and shows ≈.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Seen | What the person filming asks: what do we see? | C9, waits on the ADR this design proposes |
| 3 | Said | The studio's word for spoken words, from the podcast. | ADR 0238 |
| 3 | On screen | The column added between the two. | C9, waits on the ADR this design proposes |
| 3 | To tap | The last column of Stories: a link, a poll or a question, in its words. | C9, waits on the ADR this design proposes |
