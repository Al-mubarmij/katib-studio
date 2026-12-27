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
| 1 | button | [number] | Drags the slide up or down the page. Pressed, it puts the caret in the slide. |
| 2 | text | [the slide's words] | What will be in the picture. |
| 3 | text | [n] words | The words on it, counted. Under the pointer, + and × take its place: a slide after this one, and remove it. |
| 4 | text | [n]/[all] | The slide the frame shows, over its corner, with a dot for each below. |
| 5 | button | Slide [n] | One of the strip under the post. It opens the slide and puts the caret in it, and is dragged to move it. |
| 6 | heading | For the designer | In the Inspector, and in Properties on a phone, for the slide that is selected. |
| 7 | input | Meaning · Notes | What the words mean, and what the picture needs. |
| 8 | fact | Slides | In Counts: how many of the 20 the platform takes. |
| 9 | tick | Slides for the designer | In Hand off: the sheet, as a page and as a Word file. |

## Steps

1. The writer types a slide and presses Return twice. The next slide begins.
2. They drag slide 3 above slide 4, by its number or in the strip. The numbers change; the words do not.
3. Under For the designer they write what the Arabic means and what is behind the words.
4. They write the caption, in its own part after the last slide.
5. In Hand off, Slides for the designer is ticked. The designer gets the sheet.

## Sizes, states and gestures

- In an Arabic post slide 1 is on the right in the strip and the dots, and the numbers stand at the right of the page. The strip's arrow keys go the way they point.
- Bold marks the word to make big, and the frame and the sheet draw it large. Shift and Return break the line; the designer keeps that break.
- The count of words is a count. It has no limit and gives no opinion.
- Past 20 slides the count says "1 too many of 20", as every cap does.
- While a slide is carried, a line stands where it will go. Escape puts it back.
- On a phone a slide has a small line over it, SLIDE 5 · 8 words. It moves by its handle in the Outline, or held in the strip, which is under Preview.
- Return in a slide with nothing in it does nothing. Backspace there takes the slide away.
- One slide alone, or the words on a picture, has no number on the sheet.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 5 | — (no Reorder button) | A slide is dragged at any time, so no mode is needed for it. | the owner: "arrows are stupid"; ADR 0014 |
| 6 | For the designer | A card in the Inspector for the slide selected: Meaning, and the studio's own Notes. | ADR 0258 §11 |
| 7 | Meaning | The trade says "back translation"; the plain word does for a writer and a designer. | ADR 0258 §11 |
| 1 | the number is the handle | A filmstrip's slide is dragged by itself; on the page the words are for the caret, so the number is what is held. | ADR 0258 §11 |
