# Chapter times

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's chapters (ADR 0238 P-4, `../podcast-episode-page-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** a list of chapters, each with the time it starts in the finished file, read from a list or put right by hand.
- **Sources:**
  - Transistor, "How do I add MP3 chapters to my podcast episode?", https://support.transistor.fm/en/article/how-do-i-add-mp3-chapters-to-my-podcast-episode-1ts9azc/: "Enter one chapter per line, starting with its start time, like `00:00 Intro`".
  - Buzzsprout, https://www.buzzsprout.com/help/61-chapter-markers: a Title and a Timestamp to a chapter, and “+ New Chapter” for another (read again 2026-12-30); the Express Chapter Editor reads them from Text Input or a JSON File.
  - Podigee, https://help.podigee.com/article/272-importing-chapter-marks-from-a-text-file: one line for each chapter, starting with the time.
  - Descript, "Markers and chapters", https://help.descript.com/hc/en-us/articles/10164735239693-Markers-and-chapters: "Copy chapters for YouTube".
  - Subtitle Edit, "Point sync" and "Adjust all times", https://github.com/SubtitleEdit/subtitleedit (docs/features): the right time set on a few lines and the rest moved to fit; a shift for all lines, or for the selected lines and forward.
  - WAI-ARIA Authoring Practices, "Grid", https://www.w3.org/WAI/ARIA/apg/patterns/grid/ (2026-12-30): a letter or a digit typed on a cell opens its field, Escape leaves it as it was, and Down Arrow goes one cell down.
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
| 8 | button | New Chapter | A chapter nobody had written a part for: its title and its time. |
| 7 | field | Adjustment; Show earlier; Show later; Selected lines and forward | Moves this line and every line after it. |

## Steps

1. The writer opens the chapters. Every part has an estimated time.
2. They read in the editor's list. Each line is beside the chapter it fits. They change a wrong one and accept.
3. Without a list, they type the time of one chapter. The estimates around it move.
4. They type the finished length. The estimates end there.
5. Where something was put in front, they move a chapter and all after it.
6. Where a second subject began inside a part, they add a chapter with its title and its time. It is a part of the episode, after the one it starts in.
7. They copy the list, or hand off the folder with its three files.

## Sizes, states and gestures

- A line fits the chapter with the same title. The rest fit in order, when there are as many of them as chapters left. Anything else is left for the writer to choose.
- A line whose name is a program's own, a word and a number, fits nothing by itself.
- An estimate has ≈ and is in the quieter ink. A time that is known has neither.
- A time is typed as m:ss, mm:ss or hh:mm:ss, in either set of digits, and is shown in Western digits. Parts of a second are kept, and a file that takes whole seconds has them rounded down.
- Down the list by the keyboard: a digit on a time opens its field with that digit in it, Return keeps it, and Down Arrow goes to the next chapter’s time.
- The first time read from the finished file puts the first chapter at 00:00, where nothing was said of it.
- An added chapter takes its share of the length planned for the part it starts in, so the run of show is as long as it was.
- A time earlier than the one before it is refused in the row, with the row's own message.
- A part with no length and no known time after it shows no time.
- An unticked part shows no time, and the chapter before it runs to the next ticked one.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Time | The column. | ADR 0238 |
| 1 | Chapter | The column, the Inspector's card, and the switch on a phone. | ADR 0238 |
| 1 | Runs | The column: to the next chapter, or the end. | ADR 0238 |
| 1 | [46:12] long | The line above. Pressed, the finished length is typed there. | ADR 0238 |
| 1 | [7] chapters | The same line. | ADR 0238 |
| 1 | [name]: [time] | A time and the finished length to a screen reader: Time of “[title]”, or Finished length. | ADR 0046 |
| 1 | “[title]” is a chapter | The tick, to a screen reader. | ADR 0046 |
| 1 | Part | The Inspector's card for a part that is not ticked. | ADR 0238 |
| 1 | No parts yet. | In the run of show's words. | [a-run-of-show.md](a-run-of-show.md) |
| 1 | Untitled section | A part with no title. | ADR 0039 |
| 2 | ≈ | The run of show's own sign for an estimate. | ADR 0238 |
| 3 | Open on the page | A chapter's title is the part's heading, and is changed there. | ADR 0238 |
| 3 | Longest title | The Inspector's count of the longest title against Apple's 45 and Spotify's 40, as the page is counted. | ADR 0208 |
| 3 | [30] of [45] characters | The same. | ADR 0208 |
| 3 | [30] characters | One title's own. | ADR 0208 |
| 4 | Times from the cut… | The list is of the edited episode, which the studio's script calls the cut. The window has the same name. | ADR 0238 |
| 4 | Choose a file… | The studio's button for one file. | [attaching-a-file.md](attaching-a-file.md) |
| 4 | Choose another file… | Once a list is shown. | ADR 0238 |
| 4 | Paste a list | The field, and the way back to it. | ADR 0238 |
| 4 | In the list | The dialog's column of the names in the list. | ADR 0238 |
| 4 | Not used | A line that is no chapter. | ADR 0238 |
| 4 | [name ·] [8] markers | What was read. The program's own word for its lines. | ADR 0238 |
| 4 | [name ·] [8] marker | The same, of one. | ADR 0238 |
| 4 | Chapter at [time] | A line's menu, to a screen reader. | ADR 0046 |
| 4 | Finished length | The length of the file, typed. | ADR 0238 |
| 4 | Use these times | The dialog's act. | ADR 0238 |
| 4 | Cancel | The studio's window that ends in an act. | [version-history-in-a-document.md](version-history-in-a-document.md) |
| 5 | Copy | The view is already named Chapters. Greyed until the times are known. | ADR 0238 |
| 6 | Keep these times | Accepts every estimate as it stands. Return does it for one row. | ADR 0238 |
| 8 | New chapter… | It asks for two things before it is made. The window has the same name, and so has the choice in a line’s menu that makes a chapter of the line. | ADR 0238 |
| 8 | Title | Buzzsprout’s field. | ADR 0238 |
| 8 | Time | The column’s word for Timestamp. | ADR 0238 |
| 8 | Add | The window’s act. | ADR 0238 |
| 7 | Shift this and later… | The studio has parts, not lines. | ADR 0039 |
| 7 | Shift by | The field, after Subtitle Edit's Adjustment, in the act's own word. | ADR 0238 |
| 7 | Earlier | Show earlier, shorter. | ADR 0238 |
| 7 | Later | Show later, shorter. | ADR 0238 |
| 3 | [7] chapters in [46] [minutes]. Apple asks for [6] an hour at most. | The platform's rule beside the count, in the Inspector. | ADR 0208 |
| 3 | [2 chapters]. Apple asks for [3] or more. | The same. | ADR 0208 |
| 3 | [Intro and Outro] are under [2] minutes. | The same. | ADR 0208 |
| 3 | [Intro] is under [2] minutes. | The same, of one. | ADR 0208 |
| 5 | Chapters copied. | As "Link copied." | [notices-that-pass.md](notices-that-pass.md) |

## The studio's messages

| Form | Words | Says |
|---|---|---|
| inline, in the tooltip on Copy, and on Hand off's greyed row | Chapters need their times from the cut. | Why they are not ready. |
| inline, in the dialog | No times found in this list. | The file or the paste has no line with a time. |
| inline, under a row | This is before the chapter above it. | The time cannot be right. |
| inline, in the field of the finished length and under the line | This is before the last chapter. | The length cannot be right. |
| inline, in a time's field | Type a time like 8:30 or 1:05:00. | The run of show's own sentence for a length that cannot be read (`a-planned-length.md`), of a time. |
| inline, under Shift by | This is before 00:00. | It would start before the file does. |
| inline, under a row, and under Chapter on a phone | It is a chapter once it has a title. | Why it cannot be ticked, as the guest's sheet says of a topic. |
| toast | Chapters copied. | Copy, as "Link copied." |
| inline, under Copy | The chapters could not be copied. | The same, when it fails. |
| inline, over the counts | The first chapter starts at [0:35]. Players need one at 00:00. | Nothing starts at zero. |
| in the Inspector, under Apple Podcasts | [7] chapters in [46] [minutes]. Apple asks for [6] an hour at most. | A rule of Apple's the list does not meet. It stops nothing. |
| in the Inspector, under Apple Podcasts | [2 chapters]. Apple asks for [3] or more. | The same. |
| in the Inspector, under Apple Podcasts | [Intro and Outro] are under [2] minutes. | The same. |
| in the Inspector, under Apple Podcasts | [Intro] is under [2] minutes. | The same, of one. |
