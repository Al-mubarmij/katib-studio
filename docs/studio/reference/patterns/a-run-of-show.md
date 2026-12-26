# A run of show

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's first release (ADR 0238 P-3, ADR 0239 I-1, `../podcast-first-release-2026-12-25.md`). Provenance: Opus 5.6 · subagent · 2026-12-25._

- **Pattern:** every part of a show in order with its length and its start, the end time against the time there is, and what goes first when it is too long.
- **Sources:**
  - Runsheet, "Run of Show and Rundown Templates", W R1 (`../podcast-grounding-work-2026-09-25.md`), and its home page, https://www.runsheetapp.tv/ (read through a fetch tool 2026-12-25). "Start times are calculated, not typed"; breaks and sponsor reads "don't move"; the cut list, in the order things are dropped; "Show length", "Segments total", "Over by".
  - Rundown Creator, "Timing 101", https://www.rundowncreator.com/how-it-works/timing-101/ (read the same way). "Front Time" is when a segment starts; "Back Time" is when to try to start it to end on time; the program is over, under or on time.
  - Rundown Studio, "Rundown basics", https://rundownstudio.app/docs/rundown/rundown-basics, and "Running a show", https://rundownstudio.app/docs/rundown/running-a-show/ (read the same way). The row: number, start, duration, title, then the maker's columns; "Planned end", "Calculated end", "Over / Under"; a skipped cue stays on the list and is "Excluded from timing".
  - Avid MediaCentral's help, through a search summary 2026-12-25 (its page refused the reader): "Float" keeps a story in the list and takes its time out of the show. So "float" is not used here for a part whose length can change.
  - The studio's own: the table's form is the Outline's ([an-outline-with-columns.md](an-outline-with-columns.md)); a part taken out goes to the Cuts tray and can come back ([the-cuts-tray.md](the-cuts-tray.md)).
  - **Where they differ:** Rundown Studio skips a cue where Runsheet drops it. The record follows Runsheet, because the studio's Cuts already keeps what is taken out.
- **Date:** 2026-12-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Run of show | The page's name. |
| 2 | text | Front Time | A column: when the part starts. |
| 3 | text | Est. Duration | A column: its length. |
| 4 | text | Back Time | A column: when it must start for the show to end on time. |
| 5 | text | Calculated end | When the show ends as it stands. |
| 6 | text | Show length | How long it may be. |
| 7 | text | Over by [time] | How much too long it is. |
| 8 | text | Under | It is shorter than it may be. |
| 9 | text | On time | It ends on the target. |
| 10 | heading | cut list | What goes first, in order. |

## Steps

1. The writer opens the run of show. Every part of the episode is a row, with its start worked out.
2. They change a length or drag a row. Every start below it, and the end, change at once.
3. It is too long. They look at the cut list: each row says when the show would end if that part and those above it went.
4. They press Cut on the first. The part goes to Cuts and the end time falls.
5. They restore it from Cuts. It returns to its place.

## Sizes, states and gestures

- A break and a sponsor read are fixed: they cannot be put on the cut list. The row says so with the lock the page uses for words not to be translated.
- Rows cannot be sorted here, because the order is the show. A row is dragged by the mouse from anywhere on it, and by a finger from its handle; Alt and an arrow key move it from the keyboard.
- A press on a row selects its part, which the Inspector shows. A press on its title, or Return, goes to its words. A press on its length makes it a field in its place, where Return keeps it and Escape puts it back.
- "Then ends at" in the list counts the part and those above it. On a part's own screen on a phone it counts that part alone, because Cut there takes that part alone.
- A page of the show that is not an episode has no run of show: its button in the status bar and its row in View are greyed and say so.
- A must-start time earlier than the show's beginning is a dash.
- With no target there is no must-start column, no "over", and the cut list says only the end.
- A length that comes from the words has the sign every estimate in the studio has. A typed length has none.
- On a phone it is a sheet, as the Outline is there, with Edit and a close. A row is the start, the title and the length; a press opens the part's own screen in the sheet, with its length, its place on the cut list and its cue. Edit gives each row its handle.
- A sound cue is typed in the part's row of the Inspector, "None" greyed while there is none, and on a page of Properties on a phone. On the page it stands between the title and the words, with a speaker before it, on the side the title starts; a press on it goes to where it is typed. It is not in the part's word count, its time or the prompter.
- In the episode's folder it is a page to print and a table for a spreadsheet, with the columns the studio shows. A column nothing is in is left out, and "Cut first" is a column with each part's place in it.
- In the script's files a cue is a line of its own in square brackets under the part's title.
- In a viewer's or a commenter's copy the table reads the same and nothing in it can be changed; each control is greyed and says why.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Starts | Plain words for the trade's term. | the owner's plain-words rule, 2026-09-12 |
| 3 | Length | The word on the part. | ADR 0039 |
| 4 | Must start by | The same; Runsheet says "when the next segment must start". | the owner's plain-words rule, 2026-09-12 |
| 5 | Planned end [time] | Every time is planned until the edit. Rundown Studio's "Planned end" is the target, which is Target here. | ADR 0238 |
| 6 | Target [time] | The studio's word for a document's length to aim at. | ADR 0015 |
| 8 | Under by [time] | After "Over by". | ADR 0238 |
| 10 | Cut first | The list's name in two words. | ADR 0238 |
| 10 | Then ends at [time] | Each row's answer. | ADR 0238 |
| 10 | Cut | The studio's own act. | ADR 0014 |
| 10 | Open on the page | On a phone, from a part's screen to its words. | ADR 0247 |
| 10 | If it runs long: Stays, Cut [n]th | The part's row in the Inspector, for one not on the list. | ADR 0238 |
| 1 | Said | A column after the title: how the part is said, in the part's own words for it. | ADR 0238 |
| 1 | Promises | On the printed page and in the spreadsheet, the column that says Setup or Payoff. | ADR 0095 |
| 1 | Setup | Beside the title of the part that makes a promise, as on the page. | ADR 0095 |
| 1 | Payoff | The same, of the part that pays it off. | ADR 0095 |
| 1 | “[title]”, [place] of [count] | Said to a screen reader when a row has moved. | ADR 0046 |
| 3 | [name]: [time] | The row's own length to a screen reader: Length of “[title]”, or Ads of “[title]” for a break, then the time. | ADR 0046 |
| 1 | No payoff | After a setup nobody has paid off, in the row of the part that makes it. | ADR 0238 |
| 1 | Payoff cut | The same, once the part that paid it off is in Cuts. | ADR 0238 |
| 1 | Stays | The lock's name, for a break and a sponsor read, and what "If it runs long" says of a part not on the list. | ADR 0238 |
| 1 | Open | A row's menu, as an episode's in its season: its words. | [episodes-in-a-table.md](episodes-in-a-table.md) |
| 1 | Move up | The same: the part before the one above. | [episodes-in-a-table.md](episodes-in-a-table.md) |
| 1 | Move down | The same: after the one below. | [episodes-in-a-table.md](episodes-in-a-table.md) |
| 1 | [the part's job]: Break, Topic | A part with no title, by the job it does, as the hand-off's file has it. “Untitled section” where it has no job. | ADR 0039 |
| 5 | [n] with no length | After the end, while a part from notes has none, as the status bar says. | [a-planned-length.md](a-planned-length.md) |
| 10 | No parts yet. | Under Cut first while nothing is on it, in the studio's form for an empty list. | [episodes-in-a-table.md](episodes-in-a-table.md) |
| 10 | Words | On a phone, a part's own screen: how many are in it, as in Properties. | ADR 0247 |
| 10 | Role | The same: the job the part does, opened to choose another. | ADR 0247 |
| 2 | Starts [time] | On a phone, the start before a title, to a screen reader. | ADR 0046 |
| 10 | Cut “[title]” | The button, by its part's name to a screen reader. | ADR 0046 |
| 10 | Edit | On a phone, the handles for both lists; Done puts them away. | [reordering-in-a-list-by-touch.md](reordering-in-a-list-by-touch.md) |
| 1 | Sound cue | A line on a part saying what is heard as it starts, in the table under the title and on the page over the words. | ADR 0239 I-10 |
| 1 | None | Greyed in the cue's field, and beside its name on a phone, while there is no cue. | ADR 0238 |
