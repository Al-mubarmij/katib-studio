# A month of posts

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C9, `../social-media-in-the-campaign-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** a writer sets out what goes out on which day, moves a post by dragging it, and keeps the posts that have no day in reach.
- **Sources:**
  - Notion, "Calendars", https://www.notion.com/help/calendars (read through a fetch tool 2026-12-26): "Click and hold any card to drag and drop it to any other day on your calendar."; the month first, a week if chosen; the week starts on Sunday or Monday; on a phone "a daily view … by tapping on any date in your calendar".
  - Airtable, "Guide to calendar view", https://support.airtable.com/docs/guide-to-calendar-view (read through a fetch tool 2026-12-26): "Records without dates" in a side list, dragged onto a day, and dragged back to lose the date; "Customize labels" chooses what a card shows.
  - Buffer, "How to use Buffer's calendar feature", https://support.buffer.com/articles/how-to-use-buffers-calendar-feature-FSSKbH32DN (read through a fetch tool 2026-12-26): Week and Month; "All Channels", "All Posts"; "+New Post"; "No Date" with its count; dragging "to the desired new time and date"; a press on a day starts a post there.
  - Planable, https://planable.io/guides/content-approvals-in-planable/ (read through a fetch tool 2026-12-26), and its help site (from search text): Feed, Calendar, Grid and List of the same posts; notes on a day.
  - Later, https://help.later.com/hc/en-us/articles/40954654500375 (from search text): "Calendar Notes" on a day; on the phone a List, a Preview and a Calendar where a post is dragged to another day.
  - **Where they differ:** Airtable keeps the undated records at the side and Buffer behind a button. The record follows Airtable, and puts the list at the foot, where the Cuts tray is ([the-cuts-tray.md](the-cuts-tray.md)), because a month needs its width.
  - **Not confirmed:** dots under the days on a phone are in none of the pages read. They are the phone's own calendar's habit, known and not cited.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Calendar | The month of posts, in the project's list and at its own page. |
| 2 | heading | [month and year] | The month shown, with a control to the one before and the one after. |
| 3 | other control | Month | Chooses the view: Month, Feed. |
| 4 | other control | All Channels | Shows one platform. |
| 5 | button | +New Post | Starts a post. |
| 6 | text | [the post] | A card on its day: what the writer called it, where it goes. A press opens it; a drag moves it. |
| 7 | text | [note] | A note on a day. |
| 8 | heading | No Date | The posts with no day, and how many. |
| 9 | text | [n] more | The rest of a full day. |

## Steps

1. The writer presses a day. A menu of platforms opens, and each has its kinds.
2. They choose one. The post is on that day, and its page opens.
3. They drag a card to another day. The day fills with an outline as the card passes, and the post is there.
4. They drag a card to the foot. It has no day.
5. On a phone they tap a day, and the list under the month goes to it.

## Sizes, states and gestures

- A week is a row of seven, first day by the project's setting: Saturday, Sunday or Monday.
- A card has three lines at most: its title, its platform and kind, its idea. A full day shows one card and the count of the rest, and a press on the count opens the day.
- A selected card has the ring every selected thing has, and its facts are in the Inspector.
- An Arabic month begins at the right, and the two arrows beside its name go the way its days run, as in Google Calendar in Arabic.
- By keyboard: arrows go from day to day and card to card, Return opens, and Day in the Inspector moves it. Alt and an arrow moves the card a day or a week, with its place spoken, as it does for a section ([reordering-sections-by-drag.md](reordering-sections-by-drag.md)).
- On a phone a card is moved by touch and hold, or from its menu, Move to…, which opens the phone's own date picker.
- Nothing is sent on the day. No screen says it will be.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 3 | Feed | The second view, in Planable's word: [a-month-in-its-feed.md](a-month-in-its-feed.md). | ADR 0258 |
| 3 | Month or Feed | The name of the control for a screen reader. | ADR 0046 |
| 6 | Same idea | What else carries the post's idea: [one-idea-on-several-platforms.md](one-idea-on-several-platforms.md). | ADR 0258 |
| 6 | New bio | A day somebody changes a bio on, among its posts: [a-bio-and-the-day-it-changes.md](a-bio-and-the-day-it-changes.md). | ADR 0258 |
| 6 | Creator | Whose account a post goes out on, where the campaign has a creator's page: [a-page-for-a-creator.md](a-page-for-a-creator.md). | ADR 0258 point 19 |
| 4 | All platforms | The studio holds no channel or account of the writer's. | ADR 0258 |
| 4 | All ideas | The same control over the Message's pillars, so an idea can be read through the month. | ADR 0258 |
| 5 | Post | The word on the button beside a plus sign, as New episode has it. | ADR 0258 |
| 8 | [arrow] No day yet [n] | The heading with its count, which opens and shuts. | ADR 0258 |
| 8 | No day yet | A post has a day, and the hour apart from it. | ADR 0258 |
| 8 | No day | In the Notebook, whose notes mostly have none. | ADR 0262 point 7 |
| 2 | Previous month | The control to the month before, named for a screen reader and on hover. | ADR 0046 |
| 2 | Next month | The same, to the month after. | ADR 0046 |
| 2 | bar title | On a phone the month and year are the bar's title, with the two controls beside More. | ADR 0258 |
| 4 | Platform | The name of the control for a screen reader, and of a phone's list of answers. | ADR 0046 |
| 4 | Idea | The same over the pillars, and the row of the Inspector that carries it. | ADR 0258 |
| 5 | New post | The phone's round button, and the menu that lists the kinds. | ADR 0258 |
| 5 | New post on [day] | The plus sign on a day, for a screen reader. | ADR 0046 |
| 5 | New note on [day] | The same, in the Notebook. | ADR 0262 point 7 |
| 5 | Start post | The same act from a pillar of the Message, which the post then carries. | ADR 0258 |
| 5 | No posts on this day. | A phone's day, tapped, with nothing on it. | ADR 0258 |
| 6 | press | One press selects the card and shows its facts; Return or a second press opens it. The studio's table of episodes works this way ([episodes-in-a-table.md](episodes-in-a-table.md)). On a phone a tap opens it. | ADR 0046 |
| 6 | Title | The first fact in the Inspector, where a title is typed without leaving the month. | ADR 0258 |
| 6 | Untitled | A post with no title yet, as everywhere in the studio. | ADR 0039 |
| 6 | Where | The platform and the kind. | ADR 0258 |
| 6 | Day | The day it goes out. | ADR 0258 |
| 6 | Hour | The hour it goes out. | ADR 0258 |
| 6 | Stage | Where it stands. It stops nothing. | ADR 0258 |
| 6 | Pinned | It is to be pinned on its account. | ADR 0258 |
| 6 | None | No day, hour or idea chosen. | ADR 0039 |
| 6 | The words | What the post says, in the Inspector. | ADR 0258 |
| 6 | Open | The way into it. | ADR 0258 |
| 6 | Day of “[title]” | The date picker that Move to… opens, for a screen reader. | ADR 0046 |
| 7 | Note on [day] | The field a note is typed in, for a screen reader. | ADR 0046 |
| 9 | Less | Closes a day that was opened. | ADR 0046 |
| 1 | Week starts on | The setting of the first day of a week, in the Inspector while no post is selected. | ADR 0258 |
| 1 | Time zone | The time the project's days are counted in. | ADR 0258 |
| 1 | This device’s | The time zone until one is chosen. | ADR 0258 |
| 6 | Unsaved | A post whose words wait for Save, as in the project's list. | ADR 0258 |
| 7 | · [note] | On a phone the note follows its day in the list's heading. | ADR 0258 |
