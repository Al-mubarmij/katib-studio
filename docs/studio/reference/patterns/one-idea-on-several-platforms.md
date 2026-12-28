# One idea on several platforms

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C9, `../social-media-in-the-campaign-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** a post is started from an idea, and all that carry the idea are read beside each other.
- **Sources:**
  - Planable (read through a fetch tool 2026-12-26 and from search text): one post adapted for each page it goes to, each with its own words and preview.
  - Captivate's ideas, by way of [an-episode-idea.md](an-episode-idea.md): an idea made into the work, and kept with a line to it.
  - The studio's own: a pillar and what carries it (ADR 0224), and pages side by side ([reading-a-second-document-beside-the-writing.md](reading-a-second-document-beside-the-writing.md), ADR 0232).
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Start episode | Makes the work from the idea. |
| 2 | heading | [the idea] | The pillar, with a menu of the others. |
| 3 | text | [a post, as its platform shows it] | One to a column, in the order they go out. |
| 4 | text | [the other pages that carry it] | Each a way to the page. |

## Steps

1. In the Message the writer selects a pillar and presses Start post, then a platform and a kind.
2. The post opens, empty, and carries the pillar.
3. They press Same idea. The posts that carry it stand side by side.

## Sizes, states and gestures

- Three columns at a time on a desk, the rest by scrolling across. On a phone one under another.
- Read only. A press on a post opens it. A film is stepped through and a carousel's slides turned in their place.
- Every page of the project that carries the idea is named but the Message, which is where it is written. That is what goes when the idea is dropped.
- A new post never copies the Message's words, proofs or notes.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Start post | The object is a post. | ADR 0258 |
| 2 | Same idea | The name of the view: on a post's facts and in its menu, on a pillar of the Message, and in View. | ADR 0258 |
| 2 | Same idea: | Before the idea's name, for a screen reader: the page is called that. | ADR 0046 |
| 2 | Idea | The menu of the others, for a screen reader and on hover. | ADR 0046 |
| 2 | Close | Back to where it was opened from. | ADR 0046 |
| 2 | Open | Beside the idea's own words in the Inspector: to the pillar in the Message. | ADR 0258 |
| 2 | Back | The same way back on a phone. | ADR 0247 |
| 3 | [n] posts | How many carry it, before the pages that do. | ADR 0258 |
| 3 | No day yet | A post with no day stands last, as on the Calendar. | ADR 0258 |
| 3 | No posts carry this idea yet. | An idea nothing was made from. | ADR 0258 |
| 3 | Untitled | A page with no title yet. | ADR 0039 |
| 4 | · | Between them, in one line with the count, as the drawing has it. | ADR 0258 |
| 4 | Pages | The name of their list on a phone, for a screen reader. | ADR 0046 |
