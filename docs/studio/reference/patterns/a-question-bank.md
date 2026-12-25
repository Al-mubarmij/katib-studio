# A question bank

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's first release (ADR 0238 P-1 and P-2, `../podcast-first-release-2026-12-25.md`): the question plan on an interview's page, and the show's questions read beside it. Provenance: Opus 5.6 · subagent · 2026-12-25._

- **Pattern:** the interviewer keeps questions for the whole show, takes some into an episode, puts them in order under topics, and writes what to ask next under each.
- **Sources:**
  - InterviewCue, T §13 (`../podcast-grounding-tools-2026-09-25.md`): "Persistent question libraries organized by show"; questions in a set order, each with private notes. Its home page, read again through a fetch tool 2026-12-25 (https://interviewcue.com/), describes the questions inside an interview and no longer the library.
  - StoryCorps's great questions, W I4 (`../podcast-grounding-work-2026-09-25.md`): a public list of questions grouped by theme, to choose from.
  - *Fresh Air*, W I1 and I2: questions planned so each builds on the one before, and dropped or moved as the talk goes.
  - Thmanyah's teams, W X1 and X2: the plan of an interview is its «محاور», with questions under each.
  - The studio's own: the pane beside the writing ([the-reading-pane-beside-the-editor.md](the-reading-pane-beside-the-editor.md)), its sheet on a phone ([reading-a-second-document-beside-the-writing.md](reading-a-second-document-beside-the-writing.md)), and a passage dragged onto the page ([dragging-a-source-onto-the-page.md](dragging-a-source-onto-the-page.md)).
  - **Not confirmed:** no page read says where a library tells you a question was used before. The studio's line for it is its own.
- **Date:** 2026-12-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Questions | The library's name. |
| 2 | heading | [a theme] | Questions on one subject, together. |
| 3 | text | [a question] | One question. |
| 4 | text | [a private note under it] | Only the interviewer sees it. |

## Steps

1. The writer has the caret in a topic and opens Questions beside the episode.
2. They read down the themes and press Insert on a question, or drag it to its place.
3. It is the topic's next question. Its row in the pane says it is in this episode.
4. They write what to ask next under it, on a line of its own.
5. They select a question they wrote here and add it to Questions, under a theme.

## Sizes, states and gestures

- In a topic, each paragraph is a question and has a number in the margin, counted through the episode. Return starts the next question. Shift and Return starts a line under it, set in, for a follow-up or a note.
- The number is drawn and never typed, so a question that moves takes its new number.
- A question written differently for this guest still counts as the bank's question.
- In a viewer's copy Insert is greyed and says why.
- On a phone the questions are the sheet over the lower half of the page, with Insert in each row.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 3 | Insert | The studio's word for a source's words put at the caret. | ADR 0257 |
| 3 | In this episode | After Insert, in the row. | ADR 0238 |
| 3 | Asked in [the episodes' numbers] | What the show knows and a list does not. Each number opens its episode at the question. | ADR 0238 |
| 3 | Not asked yet | The same line where no episode has it. | ADR 0238 |
| 3 | Add to Questions | From the page's selection, with the themes as its menu. | ADR 0238 |
| 1 | Questions beside the episode | The View menu's row, after "Materials beside the [Script]". | ADR 0110 |
