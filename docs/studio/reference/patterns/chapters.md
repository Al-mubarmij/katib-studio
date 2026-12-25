# Chapter times

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's chapters (ADR 0238 P-4, `../podcast-episode-page-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** a list of chapters, each with the time it starts in the finished file, read from a list or put right by hand.
- **Sources:**
  - Transistor, "How do I add MP3 chapters to my podcast episode?", https://support.transistor.fm/en/article/how-do-i-add-mp3-chapters-to-my-podcast-episode-1ts9azc/: "Enter one chapter per line, starting with its start time, like `00:00 Intro`".
  - Buzzsprout, https://www.buzzsprout.com/help/61-chapter-markers: a Title and a Timestamp to a chapter; the Express Chapter Editor reads them from Text Input or a JSON File.
  - Podigee, https://help.podigee.com/article/272-importing-chapter-marks-from-a-text-file: one line for each chapter, starting with the time.
  - Descript, "Markers and chapters", https://help.descript.com/hc/en-us/articles/10164735239693-Markers-and-chapters: "Copy chapters for YouTube".
  - Subtitle Edit, "Point sync" and "Adjust all times", https://github.com/SubtitleEdit/subtitleedit (docs/features): the right time set on a few lines and the rest moved to fit; a shift for all lines, or for the selected lines and forward.
  - The platforms' rules: part d of the design.
  - **Where they differ:** the hosts begin with an empty list. Subtitle Edit begins with every line already timed and moves them, which is where an episode with planned lengths stands. The record takes the hosts' list and Subtitle Edit's way of correcting it.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Chapters | The list, in the episode's order. |
| 2 | field | Timestamp | Typed for one chapter. |
| 3 | text | Title | What a player shows. |
| 4 | button | Express Chapter Editor; Text Input; JSON File | Reads a list or a file. |
| 5 | button | Copy chapters for YouTube | The list, a time and a title to a line. |
| 6 | button | Set sync point | Fixes one line's time; the others move. |
| 7 | field | Adjustment; Show earlier; Show later; Selected lines and forward | Moves this line and every line after it. |

## Steps

1. The writer opens the chapters. Every part has an estimated time.
2. They read in the editor's list. Each line is beside the chapter it fits. They change a wrong one and accept.
3. Without a list, they type the time of one chapter. The estimates around it move.
4. They type the finished length. The estimates end there.
5. Where something was put in front, they move a chapter and all after it.
6. They copy the list.

## Sizes, states and gestures

- A line fits the chapter with the same title. The rest fit in order, when there are as many of them as chapters left. Anything else is left for the writer to choose.
- A line whose name is a program's own, a word and a number, fits nothing by itself.
- An estimate has ≈ and is in the quieter ink. A time that is known has neither.
- A time is typed as m:ss, mm:ss or hh:mm:ss, in either set of digits, and is shown in Western digits. Parts of a second are kept, and a file that takes whole seconds has them rounded down.
- A time earlier than the one before it is refused in the row, with the row's own message.
- A part with no length and no known time after it shows no time.
- An unticked part shows no time, and the chapter before it runs to the next ticked one.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Time; Chapter; Runs | The columns. | ADR 0238 |
| 1 | [46:12] long; [7] chapters | The line above. The length is typed there. | ADR 0238 |
| 2 | ≈ | The run of show's own sign for an estimate. | ADR 0238 |
| 3 | Open on the page | A chapter's title is the part's heading, and is changed there. | ADR 0238 |
| 4 | Times from the cut…; Choose a file…; Choose another file…; Paste a list | The list is of the edited episode, which the studio's script calls the cut. | ADR 0238 |
| 4 | In the list; Not used; Finished length; Use these times; Cancel | The dialog's columns and ends. | ADR 0238 |
| 3 | Longest title; [30] of 45 characters | The Inspector's count of the longest title against Apple's 45 and Spotify's 40, as the page is counted. | ADR 0208 |
| 5 | Copy | The view is already named Chapters. Greyed until the times are known. | ADR 0238 |
| 6 | Keep these times | Accepts every estimate as it stands. Return does it for one row. | ADR 0238 |
| 7 | Shift this and later…; Earlier; Later | The studio has parts, not lines. | ADR 0039 |

## The studio's messages

| Form | Words | Says |
|---|---|---|
| tooltip on Copy, and Hand off's greyed row | Chapters need their times from the cut. | Why they are not ready. |
| inline, in the dialog | No times found in this list. | The file or the paste has no line with a time. |
| inline, under a row | This is before the chapter above it. | The time cannot be right. |
| inline, over the counts | The first chapter starts at [0:35]. Players need one at 00:00. | Nothing starts at zero. |
| in the Inspector, under Apple Podcasts | [7] chapters in [46] minutes. Apple asks for 6 an hour at most. | A rule of Apple's the list does not meet. It stops nothing. |
| in the Inspector, under Apple Podcasts | [Intro and Outro] are under 2 minutes. | The same. |
