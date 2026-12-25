# A table of episodes

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's first release (ADR 0238 P-1, ADR 0239 I-2, `../podcast-first-release-2026-12-25.md`): the Episodes view on the desk and its screen on a phone. Provenance: Opus 5.6 · subagent · 2026-12-25._

- **Pattern:** every episode of a show in one table, in order, with its number, its guest and how far along it is; the maker opens one, moves one, or changes a fact about it.
- **Sources:**
  - Baserow, "Podcast Content Manager", https://baserow.io/templates/podcast-content-manager (read through a fetch tool 2026-12-25). An Episodes table with Title, Season, Episode number, Status, Release date, Duration in minutes and Featured guests; the status says whether an episode is an idea or has been recorded or edited; views by season and by status.
  - HubSpot Knowledge Base, "Review and manage your podcasts", https://knowledge.hubspot.com/podcasts/review-and-manage-your-podcasts (read through a fetch tool 2026-12-25). A table of a show's episodes, sorted by a click on a column's header, filtered by "Publish status" (Published, Draft).
  - Asana, "Podcast template", https://asana.com/templates/podcast (read through a fetch tool 2026-12-25). "Ready to Record" as a status.
  - Apple's tag table, `../podcast-grounding-hand-off-2026-09-25.md` §2: season and episode numbers are whole numbers, a season is not shown while there is only one, a title carries no number, and an episode is full, trailer or bonus.
  - Lower Street's episode list (E1, `../podcast-grounding-work-2026-09-25.md`): each episode says why it is in the season.
  - The studio's own: the table's form, its sort and its phone rows are the Outline's ([an-outline-with-columns.md](an-outline-with-columns.md)).
  - **Where they differ:** Baserow also shows cards in lanes. ADR 0239 I-2 rules a list with a stage column, so the record has no lanes.
  - **Not confirmed:** Baserow's status words are not listed on its page. No page read shows an empty Episodes table's words.
- **Date:** 2026-12-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Episodes | The table's name. |
| 2 | other control | Episode number | A column: the episode's number in its season. |
| 3 | other control | Title | A column: the title, a way into the episode. |
| 4 | other control | Featured guests | A column: who is on it. |
| 5 | other control | Status | A column and a choice in each row. |
| 6 | other control | Duration in minutes | A column: how long it is. |
| 7 | other control | Season | Shows one season's episodes, or all. |
| 8 | text | Draft | A status. |
| 9 | text | Ready to Record | A status. |
| 10 | text | Published | A status. |
| 11 | text | recorded | A status, from the description of the field. |
| 12 | text | edited | A status, from the description of the field. |

## Steps

1. The maker opens Episodes and sees the season in order.
2. They press a row. Its facts are in the panel beside the table, where they can be changed.
3. They change its status in the row. The count at the top follows.
4. They drag a row. The numbers below it change with it.
5. They press a title, or Return on a row. The episode opens.

## Sizes, states and gestures

- A status stops nothing and starts nothing. Any can be chosen at any time, forwards or back.
- A header's click sorts by that column, then the other way, then back to the season's order. Rows are dragged only in the season's order.
- While the show has one season, no season is shown.
- A trailer and a bonus have a dash where the number is, and a screen reader hears Trailer or Bonus there.
- A new show's table has its header, one line saying there are no episodes yet, and New episode.
- On a phone a row is the number and title, with the status, the guest and the length under them. A press opens the episode; its facts are in Properties and Edit gives each row its handle.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | No. | The column is one number wide; the cell reads "Episode 9" to a screen reader. | ADR 0046 |
| 4 | Guest | The word the podcast's other surfaces use. | ADR 0039 |
| 5 | Stage | ADR 0239's word. A document's status already means draft, revised or final in other project types. | ADR 0239 |
| 6 | Length | The word on a part and in the run of show. | ADR 0039 |
| 2 | Episode [n] | What a screen reader hears for the cell. | ADR 0046 |
| 7 | Season [n] | A choice above the table, once the show has a second season. | ADR 0239 |
| 7 | All seasons | The same. | ADR 0239 |
| 7 | All stages | The choice beside it, of a stage to see. | ADR 0239 |
| 5 | Stage of “[title]” | The row's own choice, by its episode's name to a screen reader. | ADR 0046 |
| 9 | Ready to record | Sentence case. | ADR 0039 |
| 11 | Recorded | The same. | ADR 0039 |
| 12 | Edited | The same. | ADR 0039 |
| 1 | No episodes yet. | The empty table, in the studio's form for an empty list. | ADR 0238 |
| 1 | [n] episodes · [n] recorded | Counts of what is there, one for each stage in use. | ADR 0004 |
| 3 | Why this one is here | The Sequence's own field, in the panel and as the last column. | ADR 0205 |
| 1 | No episodes at this stage. | The same line, where a stage is chosen and nothing is at it. | ADR 0238 |
| 6 | Over by 4:03 | Beside the length, in words as well as the amber: a figure over its target is not said by colour alone (WCAG 1.4.1). On a phone it stands in the length's place, as drawn. | ADR 0004 |
| 7 | Season, among an episode's facts | Shown there while the show has one season too: typing 2 is how the second one starts. | ADR 0238 |
| 3 | Open, Stage, Move up, Move down | The row's menu: the same acts with no drag (WCAG 2.5.7), Alt and an arrow on the desk. | ADR 0046 |
| 3 | Reorder “[title]” | A row's handle on a phone, in the words of the studio's other handles. | ADR 0247 |
| 1 | Podcast | The Inspector's card while no episode is selected. | ADR 0238 |
| 1 | Language | Its first row; the second counts the episodes. | ADR 0243 |
| 1 | Episode | The Inspector's card of the episode selected. | ADR 0238 |
| 2 | Number | The column's name in full, where there is room for it. | ADR 0238 |
| 2 | 1 | In grey in the Season's field while no season was typed: the season it is in. | ADR 0238 |
| 2 | Type | Full, Trailer or Bonus, Apple's words. A trailer and a bonus take no number. | ADR 0238 |
| 6 | minutes | The studio's own runtime target, as the document's card has it. | ADR 0039 |
| none | New episode | The button that starts one, over the table (`an-episode-template.md`, element 2). | ADR 0238 |
