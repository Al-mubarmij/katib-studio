# An idea into an episode

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's first release (ADR 0238 P-2, `../podcast-first-release-2026-12-25.md`). Provenance: Opus 5.6 · subagent · 2026-12-25._

- **Pattern:** the show keeps a list of episodes it may make, each a title and some notes; one of them is made into an episode and brings its notes along.
- **Sources:**
  - Captivate Help, "How to create an episode idea", https://help.captivate.fm/en/article/how-to-create-an-episode-idea-15yeuil, and "How to Convert an Episode Idea into an Episode", https://help.captivate.fm/en/article/how-to-convert-an-episode-idea-into-an-episode-1iq12tv (the first through a search summary, the second through a fetch tool, 2026-12-25). "Episode Planning", "Add an Episode Idea", a title, a summary and notes; the convert icon beside each idea; the summary and the research links go into the episode.
  - Coda's planner, T §11 (`../podcast-grounding-tools-2026-09-25.md`): all topics, and fresh topics, those no episode has used.
  - The studio's own: a section made into a document of its own, the Short's Promote (ADR 0037).
  - **Not confirmed:** Captivate does not say what becomes of the idea. Coda keeps the topic and marks it used.
- **Date:** 2026-12-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Episode Planning | The list of ideas. |
| 2 | button | Add an Episode Idea | Adds one. |
| 3 | text | [the idea's title and notes] | The idea. |
| 4 | button | Convert to Episode | Makes the episode. |

## Steps

1. The writer types an idea's title and, under it, whatever they have.
2. They press Start episode and choose its Format. The episode opens: the template's parts, the idea's title as its own, and the idea's notes as its first topic.
3. In Ideas, that idea now names its episode, and a press on the name opens it.

## Sizes, states and gestures

- Ideas is one document of the show; an idea is a section of it. It is dragged, cut, commented on and searched as any section is.
- The idea stays after it is used. The Outline of Ideas can show only those with no episode.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Ideas | The short word, in the project tree. | ADR 0238 |
| 2 | Add section | The page's own control. | ADR 0014 |
| 4 | Start episode | ADR 0238's words for the act. | ADR 0238 |
| 4 | Episode: [number and title] | The same row once it is done. | ADR 0037 |
