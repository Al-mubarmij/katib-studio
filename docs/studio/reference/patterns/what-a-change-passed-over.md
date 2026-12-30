# What a change passed over

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what a campaign lacked (roadmap row C9, unit C9-8). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** a change made across the project lists the places it leaves alone, each with the reason, before it is made and after.
- **Sources:**
  - Microsoft Word, "Replace text", https://support.microsoft.com/en-US/Word/replace-text (read 2026-12-29): Match case finds and replaces only the words with the capitals that were typed. Word asks once for the whole document. Here each place of other capitals is shown, and ticked or not.
  - The studio's own Find in project, its rows, ticks and groups ([words-found-across-the-project.md](words-found-across-the-project.md)), and Rename (ADR 0225), which changes only the capitals it was given and does not decide that two spellings are one name.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | Match case | Finds and replaces only the exact capitals. |
| 2 | text | [the words around it] | The place in its sentence, with what was found lit. |
| 3 | other control | [tick] | Puts the place in or out of the replacing. |
| 4 | button | Replace | Replaces at the ticked places. |

## Steps

1. The writer types the new words. Under the places that change is *Not changed*, with the rest and why.
2. They tick one that is only in other capitals. It changes with the others and keeps its capitals.
3. They press Replace. What stayed is still listed, and a press opens the place where it is.

## Sizes, states and gestures

- One list for Rename, for Find in project's Replace, and for a fact's Replace all, drawn by one component.
- With nothing passed over the group is not there. Nothing of it is stored: it is worked out from the pages as they are.
- The order: other capitals, places Ignored, pages marked Final, pages that went out, exact quotes, then the other places of the list.
- Only a place in other capitals has a tick, or on a page marked Final, and in Find in project one that is Ignored; each starts without one.
- On a phone each place is a row of its screen, with the reason under the words.
- Rename shows the pages' own places. Materials and cuts are in Find in project's list, whose scope they are.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Not changed | The group's name; Word leaves a place out and does not say so. | ADR 0259 point 8 |
| 1 | Other capitals | The reason beside a place Match case would leave out. | ADR 0259 point 8 |
| 2 | Ignored | The reason beside words the writer has said are right as they are, as Checks heads its own. | ADR 0177 |
| 2 | Final | The reason beside a page of that Status, in the Status's own word, as a fact's Replace all says it. | ADR 0259 point 8 |
| 2 | Exact quote | The reason beside words a source has (ADR 0257). | ADR 0259 point 8 |
| 2 | Sent, [day] | The reason beside a page that went out, by its Format's own word. | ADR 0259 point 8 |
| 2 | After [day] | Beside usual words that wait under others until a day. | ADR 0259 point 8 |
| 4 | Replace [n] | How many are ticked, since places are ticked in two groups. | ADR 0259 point 8 |
