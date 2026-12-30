# Duplicating a project

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the second round of a campaign (ADR 0259 point 13, job 51 of `../copywriting-studio/08-one-real-job.md`). Provenance: Opus 5.6 · subagent · 2026-12-30._

- **Pattern:** the writer makes a new project out of one she has, names it, chooses what comes along, and can go back from the copy to the first.
- **Sources:**
  - Asana, Create project templates with Duplicate Project, https://asana.com/inside-asana/create-project-templates-with-duplicate-project (read 2026-12-30): Duplicate project in the project's menu, a name for the new one, then which details to copy ("only the task names, or also notes, assignees, tags, followers, projects, and due dates"), then the act. This record follows it. Its own help page did not open; a search's summary of its forum (2026-12-30) has the details as boxes to tick.
  - Atlassian, Copying cards, lists, or boards, https://support.atlassian.com/trello/docs/copying-cards-lists-or-boards/ (read 2026-12-30): Copy board brings the cards and their descriptions, and not the comments, the activity or the people. A second product where what comes is not everything.
  - GitHub, About forks, https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/about-forks (through a search's summary, 2026-12-30): the first one is named beneath the copy's own name, "forked from github/docs", and opens from there.
- **Date:** 2026-12-30

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Duplicate project | In the project's menu. Opens the window. |
| 2 | field | Name | The new project's name. |
| 3 | toggle | Include | A box for each thing that may come along, ticked or not. |
| 4 | button | Create New Project | Makes the copy. |
| 5 | button | Cancel | Closes the window. Nothing is made. |
| 6 | link | forked from [the first project] | On the copy. Goes to the first. |

## Steps

1. The writer chooses Duplicate in the menu of a project in the Library. The window opens with everything ticked but what is over.
2. She changes the name, takes away a folder of ads and a question, and presses Duplicate.
3. The copy stands in the Library. The first project is as it was.
4. She opens a page of the copy. Copied from, among its facts in Properties, names the first project, and a press opens the same page there.

## Sizes, states and gestures

- It opens only where there is something to choose: two pages, a fact, an open question or a comment. A project with none of these is copied at once.
- Not ticked when it opens: a fact whose last day has passed, and the days where every one of them has, and the version history. The fact that replaces it is ticked.
- A line is there only where the project has some of what it names, with how many.
- A folder's tick is for all of its pages, and is half set when some of them come.
- With no page ticked, or no name, Duplicate is grey.
- On a phone it is a sheet: Cancel and Duplicate stand in its head.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Duplicate | The word the menu of a project has already. | journeys/the-library.md, row 5 |
| 4 | Duplicate | The window's title and its button say one act. | ADR 0259 point 13 |
| 3 | Open questions | What a project here has beside its pages. | ADR 0259 point 13 |
| 3 | Comments | What a project here has beside its pages. | ADR 0259 point 13 |
| 3 | Days | What a project here has beside its pages. | ADR 0259 point 13 |
| 3 | Version history | What a project here has beside its pages. | ADR 0259 point 13 |
| 3 | Facts | Each fact is chosen alone. One that is over says when it ended. | ADR 0259 point 13 |
| 3 | Untitled | A fact with no name yet. | ADR 0259 point 13 |
| 3 | Ended [day] | Each fact is chosen alone. One that is over says when it ended. | ADR 0259 point 13 |
| 3 | Pages | Each page is chosen alone, or a folder of them, or all. | ADR 0259 point 13 |
| 3 | All pages | Each page is chosen alone, or a folder of them, or all. | ADR 0259 point 13 |
| 3 | [n] of [n] | How many of a folder's pages, or of all, come along. | ADR 0259 point 13 |
| 6 | Copied from | The studio has no forks. | ADR 0259 point 13 |
| 6 | Copied from [the first project] | The studio has no forks. | ADR 0259 point 13 |
