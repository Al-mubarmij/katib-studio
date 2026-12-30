# A number and its pile

_A pattern record (ADR 0237), written from `TEMPLATE.md` for a count (roadmap row CY, `../two-instruments-design-2026-12-27.md`). Provenance: Opus 5.6 · subagent · 2026-12-27._

- **Pattern:** a count is shown as so many out of so many, with one mark for each thing counted, and the things themselves are a press away. Two that may be one thing are put side by side for a person to decide, and a second count stands beside the first.
- **Sources:**
  - Google Forms Help, "View & manage form responses", https://support.google.com/docs/answer/139706 (from search text 2026-12-27): the summary of a question's answers, and each response read one at a time.
  - Storytelling with Data, "What is a unit chart?", https://www.storytellingwithdata.com/blog/what-is-a-unit-chart, and Datylon, "Icon array", https://www.datylon.com/resources/chart-library/icon-array (from search text 2026-12-27): one mark for each thing, all the same size, the ones that count in another colour; for a number like "23 out of 100".
  - Rayyan, "Resolving duplicates", as the University of Georgia's guide has it, https://guides.libs.uga.edu/rayyan/duplicates (read through a fetch tool 2026-12-28): two records that may be one stand side by side, with "Choose Left Article", "Choose Right Article" and "Keep Both" under them; Rayyan's own help (from search text) has "Not duplicate". Nothing is joined until somebody says so.
  - The merge of two entries, `two-names-into-one.md`: what is joined shows once and can be taken apart again.
  - Google Forms, the same summary for a second question: a number and its picture for each, one after another. Storytelling with Data's unit charts: two of them side by side, drawn to one scale.
  - The studio's own Copy of a post's words, `calendar/PostCounts.tsx` (ADR 0258): the words go to the clipboard and a notice says so.
  - WISK, "Starting a new inventory count", https://help.wisk.ai/en/articles/6473414-starting-a-new-inventory-count (read through a fetch tool 2026-12-30): a count taken later is a new one, and "Never edit a completed inventory when you intend to take a new count."
  - ServiceTitan, "Complete inventory counts", https://help.servicetitan.com/docs/complete-inventory-counts.md (read through a fetch tool 2026-12-30): Recount, in the count's own Actions menu, makes a new count with the first one's items, and the first becomes Completed.
  - Oracle NetSuite, "Recounting Cycle Counts", https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_0807110426.html (read through a fetch tool 2026-12-30): once a count is completed and waits for approval, it cannot be recounted.
  - Android Developers, "Tabs", https://developer.android.com/develop/ui/compose/components/tabs (read through a fetch tool 2026-12-30): things of one kind stand in a row at the top, the chosen one is underlined, and a press on another shows its content under the row. Material's scrollable tabs (from search text) are for more of them than the screen has room for.
  - **Where they differ:** ServiceTitan's recount has only the items that did not agree. The record's asks for a whole new list, as WISK's does.
  - **Where they differ:** Rayyan looks for repeats before the reading begins and gives a percentage of likeness. The record asks at the end, only about the ones that count, and shows no figure: two adverts that look alike can deserve two answers.
- **Date:** 2026-12-27, elements 4 to 9 2026-12-28, elements 10 to 12 2026-12-30

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | 23 out of 100 | How many of how many. |
| 2 | other control | — | One mark for each thing, in the order they came. The ones that count are in another colour. |
| 3 | text | [the thing] | A thing counted, in its own words. |
| 4 | button | Choose Left Article | The two are one thing, and it shows once from then on. |
| 5 | button | Keep Both | They are two things, and are not asked about again. |
| 6 | text | [number] duplicates | How many times a thing that shows once was in the list. |
| 7 | input | — | The writer's own words about what the count came to. |
| 8 | button | Copy | Puts those words on the clipboard, with what was counted and when under them. |
| 9 | icon button | + | One more list, asked the same question. |
| 10 | menu item | Recount | The same question asked of a new list, for a pile that has been counted. |
| 11 | text | Completed | A pile that has been counted again is read, and nothing in it is asked or changed. |
| 12 | button | [number] of [number], [day] | On a phone, one of the times a list was counted. A press shows that one under the row. |

## Steps

1. The last answer is given. The number, the marks and the ones answered Yes are there. The pile's name stands over the number and its day under it, so the number says what was counted and when.
2. The person presses a mark or a line. That one is there with its answer, which they can change.
3. Two that look alike stand together over the others. The person says whether they are one. The next two take their place, until there are none.
4. The figure beside one that was joined brings its lines together again, and they can be parted.
5. The person writes a sentence, and copies it.
6. They press +, bring a second list and count it. The two stand side by side. Back, before it is counted, is back to the number.
7. A month later they choose Recount in the count's menu. The question and the pile's name are there, and a new list is asked for. Before its counting starts, everything in the first can still be changed.
8. It starts, and the first is closed. The two stand side by side, the newest first and the one before it quieter, with the month over the marks of each.
9. A press on an example of the first shows it with the answer it was given, and the way back.

## Sizes, states and gestures

- Copied is said in a notice: “Sentence copied.” Refused, it says so in the same place: “The sentence could not be copied.”
- The piles are side by side at a desk, each in a column no narrower than 12rem, with their marks together after them. More than fit have each their marks at their own side with a line between two, and the row runs on to its side while the question stays. A page too narrow for two is laid out as a phone's is. On a phone different lists are one under another, each with its marks at its side, and the times one list was counted are a row of numbers with one of them whole under it, and the sentence and Copy stay at the foot.
- Somebody who may only read sees no two to decide between. The sentence can be copied.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | [number] of [number] | The words on the approved page. Never without the second number, and never as a percentage. | ADR 0261 |
| 1 | [number] من [number] | The same in Arabic. | ADR 0261 |
| 2 | [place] of [number] | A mark's place, for a screen reader. | ADR 0261 |
| 4 | Same one | The approved drawing's words. An example is no article, and neither is thrown away: both stay in the list. | ADR 0261 |
| 4 | مثال واحد | The same in Arabic. | ADR 0261 |
| 5 | Not the same | The approved drawing's words. | ADR 0261 |
| 5 | مثالان مختلفان | The same in Arabic. | ADR 0261 |
| 6 | ×[number] | The approved drawing's figure, at the end of the line. How many there are without the repeats stands under the number: "[number] without the repeats", «[number] دون المكرر». | ADR 0261 |
| 7 | Your sentence | The field's name, as Your question is the other's; «جملتك». | ADR 0261 |
| 8 | [pile]: [number] of [number], counted [day] | One line for each pile. The drawing has "31 of 100 flats to rent"; a name inside the sentence would have to lose its capital, and a name can be a person's or a paper's. | ADR 0261 |
| 8 | Sentence copied. | In a notice, as a post's caption is. | ADR 0261 |
| 8 | The sentence could not be copied. | The browser refused. | ADR 0261 |
| 9 | Add a pile | Its name on hover and to a screen reader; «إضافة كومة». With three, "A count holds up to 3 different lists."; with twelve piles, "A count holds up to 12 piles." | ADR 0261 |
| 10 | Count again | The approved page's words. In File at the desk, and in the menu at the top on a phone and a tablet. Greyed with "Count a list first." where nothing has been counted, and "A count holds up to 12 piles." where it is full. With more lists than one it opens their names, as Turn into opens the kinds. | ADR 0261 |
| 11 | Yes | Nothing says Completed. The answer stands where the buttons were, and the older piles are in a quieter ink, as on the approved page. | ADR 0261 |
| 2 | January | Over the marks of a list counted more than once; January 2027 where two are in one month of different years, or 27 Jan where two are in one month. In a project in Arabic, its month names and its digits. | ADR 0261 |
| — | Continue | A pile left in the middle, or a list nobody has started, stands beside the others with this under it; «متابعة». Two people who each bring a list at one moment make one of these. | ADR 0261 |
