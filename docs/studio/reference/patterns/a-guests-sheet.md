# A guest's sheet

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's first release (ADR 0238 P-2, `../podcast-first-release-2026-12-25.md`): what the show keeps on a guest, and the page the guest is sent. Provenance: Opus 5.6 · subagent · 2026-12-25._

- **Pattern:** the producer keeps what is known of a guest in one place, and sends the guest what the conversation will be about without the questions.
- **Sources:**
  - Baserow, "Podcast Content Manager", https://baserow.io/templates/podcast-content-manager (read through a fetch tool 2026-12-25): a Guests table with Name, Title, Known for and the episodes each has been on.
  - Transistor, T §5, and Captivate, T §1 (`../podcast-grounding-tools-2026-09-25.md`): a record for each person, tagged on the episodes they are in; Captivate's recording notes made from an idea, printed or emailed so that people "come fully prepared with talking points".
  - Rundown Studio, https://rundownstudio.app/podcasts-and-radio/, T §12: permissions by column "so your guest only sees their talking points while your producer sees the full picture".
  - Lower Street, W I6 (`../podcast-grounding-work-2026-09-25.md`): the guest is told the topics, how long it takes and what to set up; not the questions.
  - Carnegie on Saudi podcasts, `../podcast-grounding-hand-off-2026-09-25.md` §8: producers go over the main themes with a guest beforehand.
  - Sending it: [sending-a-page-for-comments.md](sending-a-page-for-comments.md).
  - **Where they differ:** Castos's template sends "questions/notes" to the guest. The record follows Lower Street and Rundown Studio, as ADR 0238 does.
- **Date:** 2026-12-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Guests | Everyone the show has had or wants. |
| 2 | text | [the guest's name] | The record's name. |
| 3 | text | Known for | Who they are, in a line. |
| 4 | text | Guest on episode(s) | The episodes they are in, each a way to it. |
| 5 | text | talking points | The topics the guest sees. |

## Steps

1. The producer adds a guest and writes who they are, why them, what to talk about and what to leave out. Articles and recordings about them go in that page's materials.
2. In an episode they choose the guest. The guest's page can be read beside the episode.
3. They write the topics and the questions.
4. They open the guest's sheet. It has the topics' titles and the show's standing words for a guest. They take a topic off it where the guest should not see it.
5. They print it, or send it as a page. The guest can comment on it.

## Sizes, states and gestures

- The sheet is made each time from the episode. It holds topic titles, and never a question, a follow-up, a note, a read or a break.
- A topic taken off the sheet stays in the episode as it was.
- It is in the project's language and runs that way.
- A guest who has been on before shows the older episodes, newest first.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Untitled guest | A new guest before the name is typed, the studio's form. | ADR 0063 |
| 3 | Who they are; Why them; To talk about; To leave out | The new page's headings. The writer can rename or cut any. | ADR 0238 |
| 4 | Episodes | The podcast's own word for them. | ADR 0039 |
| 5 | Guest's sheet | The page's name under Deliverables. | ADR 0238 |
| 5 | On the sheet | The tick beside each topic. | ADR 0238 |
| 5 | On the guest's sheet | After the title of For the guest, where a spoken part has its length. | ADR 0238 |
| 5 | For the guest | The part of the episode template that is copied to every sheet and is never spoken. | ADR 0238 |
| 1 | Guest: Choose a guest, New guest | The episode's row in the Inspector, and its menu. | ADR 0238 |
