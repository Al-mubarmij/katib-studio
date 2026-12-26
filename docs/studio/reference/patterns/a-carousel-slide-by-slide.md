# A carousel, slide by slide

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C9, `../social-media-in-the-campaign-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** the words of each picture are written and re-ordered in their own place, and the caption stands apart.
- **Sources:**
  - Google Slides, "Add, delete & organize slides", https://support.google.com/docs/answer/1694830 (read through a fetch tool 2026-12-26): the filmstrip at the side; "Drag the slide or slides where you want them."
  - Planable, "Create a carousel post", https://help.planable.io/en/articles/2367440-create-a-carousel-post (from search text): images dragged into place under "Reorder".
  - Instagram for developers, IG User Media (read through a fetch tool 2026-12-26): up to 20 items, one caption for all, none for a slide; alt text for each image.
  - Job 58 of `copywriting-studio/08-one-real-job.md`: a designer who reads no Arabic needs the slides without the caption, what each line means, the big word and the line breaks.
  - **Not found:** any published sheet of a carousel's words, or how Instagram orders slides for an Arabic reader.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | other control | [number] | A slide, in order. It is dragged on the page or in the strip. |
| 2 | text | [the slide's words] | What will be in the picture. |
| 3 | text | [n] words | The words on it, counted. |
| 4 | text | [n]/[all] | The slide the frame shows. |
| 5 | button | Reorder | Lets the pictures be dragged. |

## Steps

1. The writer types a slide and presses Return twice. The next slide begins.
2. They drag slide 3 above slide 4. The numbers change; the words do not.
3. Under For the designer they write what the Arabic means and what is behind the words.
4. They write the caption, in its own part after the last slide.

## Sizes, states and gestures

- In an Arabic post slide 1 is on the right in the strip, the frame and the sheet.
- Bold marks the word to make big. Shift and Return break the line; the designer keeps that break.
- The count of words is a count. It has no limit and gives no opinion.
- Past 20 slides the count says "1 too many of 20", as every cap does.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 5 | — (not offered) | A slide is dragged at any time, so no mode is needed for it. | the owner: "arrows are stupid"; ADR 0014 |
| 2 | For the designer | A card in the Inspector for the slide selected: Meaning, and the studio's own Notes. | C9, waits on the ADR this design proposes |
| 2 | Meaning | The trade says "back translation"; the plain word does for a writer and a designer. | C9, waits on the ADR this design proposes |
