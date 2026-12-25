# A sponsor read and a break

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's first release (ADR 0238 P-3, `../podcast-first-release-2026-12-25.md`). Provenance: Opus 5.6 · subagent · 2026-12-25._

- **Pattern:** the maker marks where the show stops for ads and for how long, writes the read the host gives for a sponsor, and sees that what the sponsor asked for is in it.
- **Sources:**
  - Runsheet, W R1 (`../podcast-grounding-work-2026-09-25.md`): "Mark where the reads land, how long each one runs, and which are host-read versus dropped in".
  - Gumball's brief and SiriusXM's advice, W S1 and S2: the sponsor sends points, an address and a code, sometimes words to be said exactly; the host writes the read.
  - Megaphone and Spotify, `../podcast-grounding-hand-off-2026-09-25.md` §5: a break is a place in the episode, before, in the middle or after; mid-rolls come with "a quick note from the host".
  - The FTC, the same file §6: what is said aloud is disclosed aloud.
  - The studio's own: the brief's must-say words and the check that looks for them (ADR 0191).
  - **Not confirmed:** no page read shows a live tick beside a sponsor's points while the read is written.
- **Date:** 2026-12-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [the sponsor's name] | The read's title. |
| 2 | text | [the read] | What the host says. |
| 3 | text | [the points, the code and the address] | What must be said. |
| 4 | text | [the break and its length] | Where the show stops for ads. |

## Steps

1. The writer adds a break where the talk turns, gives it a length, and writes what is said going into it.
2. They add a sponsor read, title it with the sponsor, and paste what the sponsor asked for into Must say, one to a line.
3. They write the read. Each line of Must say is ticked as soon as its words are in it, and unticked if they go.
4. Before the break they write a line about what is still to come and mark it as a setup. When the later part gives it, they mark the payoff. Until then the run of show lists it as open.

## Sizes, states and gestures

- A break is a part of its own. Its time is the ads' length and the time of any words in it.
- Insert has a row for each, "Add break after [the part]" and "Add sponsor read after [the part]", under Add section. The new part stands after the one the writer is in, its title empty with the caret in it. An untitled part is named by its role.
- Must say is a card under the Section card. With nothing in it, it is the field. Leaving the field, or Escape, shows the lines with their ticks and Edit, which opens the field again with the caret at the end.
- A tick is looked for in the read's words and not in its title, which nobody says. Whole words count, in the order they were sent. A bullet or a number in front of a line is not part of it.
- Review writing lists each missing line under Must say, and a press on it goes to the read.
- Divided, a read's first part keeps the lines. Joined, both parts' lines are kept.
- On a phone the card is a group in Properties, each line a row read to its end, and Edit the last row. The ticks stand in one column, on the side the episode's writing starts, each line's words against its own.
- Must say goes in no file of the episode's folder.
- A viewer and a commenter read the lines and the ticks. Edit is greyed and says why.
- A sponsor read for every episode is written on the episode template and arrives with its Must say.
- A tick is by the words themselves, letter case and Arabic diacritics aside. It says that the words are there and nothing about the read.
- The setup and payoff marks are the ones a script has (ADR 0133). A promise for a later episode is paid in that episode (ADR 0193).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Sponsor read | The role's word, as in a video script. | ADR 0039 |
| 3 | Must say | The brief's own words for it, shortened. | ADR 0191 |
| 3 | Edit | Opens the lines for typing. | ADR 0191 |
| 3 | + In the read, Not in the read | The two ticks' names, where a pointer rests on one and to a screen reader. No source ticks a sponsor's points. | ADR 0004 |
| 1 | + Add sponsor read after "[part]" | The form Add section has. | ADR 0242 |
| 4 | + Add break after "[part]" | The same. | ADR 0242 |
| 3 | One to a line | The field's hint. | ADR 0191 |
| 4 | Break | The role's word; in Arabic «فاصل», the word Thmanyah's teams use. | ADR 0219 |
| 4 | Ads | The length's name on a break. | ADR 0238 |
