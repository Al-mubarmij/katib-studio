# A list brought in

_A pattern record (ADR 0237), written from `TEMPLATE.md` for a count (roadmap row CY, `../two-instruments-design-2026-12-27.md`). Provenance: Opus 5.6 · subagent · 2026-12-27._

- **Pattern:** a person has a list somewhere else and brings it in whole, by pasting it or by choosing a file, sees what came, and puts it right before going on.
- **Sources:**
  - Datawrapper Academy, "How to upload data to Datawrapper", https://www.datawrapper.de/academy/upload-data (read through a fetch tool 2026-12-27): "Simply copy data in the spreadsheet, then paste."; "XLS/CSV upload" opens a file window; or the file is dropped "into the Datawrapper window"; the next step is "Check & Describe", where what came is shown.
  - GOV.UK Design System, "File upload": "Choose file" ([attaching-a-file.md](attaching-a-file.md)).
  - Apple HIG, Toolbars: the act that moves the work on is trailing in the bar ([the-navigation-stack.md](the-navigation-stack.md)).
- **Date:** 2026-12-27

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | Copy & paste | Takes what is pasted. |
| 2 | button | XLS/CSV upload | Opens the computer's file window. A file dropped on the page does the same. |
| 3 | heading | Check & Describe | What came, shown whole, to be put right. |
| 4 | button | Proceed | Goes on with the list as it is. |

## Steps

1. The person pastes, or chooses a file. The whole list is there at once.
2. They look down it. What does not belong is taken out.
3. They go on.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Paste a list | What is brought is a list and not cells. The words of the approved page. | ADR 0261 |
| 2 | Choose a file… | The studio's own words for a file window, with the ellipsis of every row that opens one. | ADR 0261 |
| 3 | [name] [number] | The list's own name and how many it holds. The name is the feed's or the file's, and the writer can change it. | ADR 0261 |
| 3 | Pile | The name until there is one. | ADR 0261 |
| 3 | Your question | The question is written on the same page, above the list, and is the document's title. | ADR 0261 |
| 3 | Take out… | Finds a word and takes out every line that has it. | ADR 0261 |
| 3 | Take out [number] | The act itself, with how many lines it takes. | ADR 0261 |
| 3 | Find | The field for the word. | ADR 0261 |
| 3 | Cancel | Ends the finding with nothing taken out. | ADR 0261 |
| 3 | [number] left out | The lines of the web page round the list, and the ones taken out. A press shows them. | ADR 0261 |
| 3 | Put back | A line goes back to its place in the list. | ADR 0261 |
| 4 | Start | The counting starts. | ADR 0261 |
| 4 | Write your question first. | Why Start waits. | ADR 0261 |
| 4 | Paste a list first. | Why Start waits. | ADR 0261 |

In Arabic, for the same elements: لصق قائمة · اختيار ملف… · كومة · سؤالك · استبعاد… · استبعاد [number] · بحث · إلغاء · المستبعد: [number] · إعادة · ابدأ · اكتب سؤالك أولاً. · الصق قائمة أولاً. (ADR 0261).

## The studio's messages

| Words | Where the person meets them | Act | Where |
|---|---|---|---|
| No list in that. | goes by itself | What was pasted or chosen has no words in it to count, a picture or a program's own file. The words of the approved page. | `count/useCount.ts` |
| A pile holds up to [number] examples, so [number] were not added. | goes by itself | The list was longer than a pile holds. | `count/useCount.ts` |
| This count is full, so [number] were not added. | goes by itself | All the piles together weigh what one count can (ADR 0261 point 3). | `count/useCount.ts` |
| This file is over the [number] MB limit. | goes by itself | The file is larger than a list is ([a-limit-on-use.md](a-limit-on-use.md)). | `count/useCount.ts` |
