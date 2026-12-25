# An episode template

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the podcast's first release (ADR 0238 P-1, `../podcast-first-release-2026-12-25.md`). Provenance: Opus 5.6 · subagent · 2026-12-25, over the tools pass of 2026-09-25 (`../podcast-grounding-tools-2026-09-25.md`, T)._

- **Pattern:** what every episode of a show has in common is written once, and each new episode starts with it already on the page.
- **Sources:**
  - Alitu, T §12: the show's intro and outro are set once and put on "every new episode".
  - Transistor Help, T §5: one show notes template for the show, which "automatically appears in the show notes field" of a new episode, with an "Episode summary placeholder" for the episode's own words.
  - Rundown Studio, https://rundownstudio.app/podcasts-and-radio/, T §12: "Duplicate a previous rundown as your starting template".
  - Coda, T §11: a "New Episode" template that makes the episode's page with its headings.
  - Captivate, T §1: a default template for a new episode's notes.
  - **Where they differ:** Rundown Studio copies the last episode; the others keep one template. The record follows the template, because a copied episode brings its own questions with it. A single episode can still be copied with Duplicate.
  - **Not confirmed:** no page says what happens to episodes already made when the template changes. Alitu's words say "new".
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Template | The page the standing parts are written on. |
| 2 | button | New Episode | Makes an episode with the template's parts on its page. |
| 3 | text | Episode summary placeholder | Holds the place of what the episode itself adds. |
| 4 | text | [the intro] | Said at the start of every episode. |
| 5 | text | [the outro] | Said at the end of every episode. |

## Steps

1. The writer opens the template and writes the intro, the outro and any part the show has every time.
2. They press New Episode. The episode opens with those parts on its page, and the episode's own parts in the placeholder's place.
3. They change the template later. The next new episode has the change.

## Sizes, states and gestures

- The template is a document of the show, one to a project, written on the ordinary page.
- The placeholder is one part that can be dragged between the others and cannot be cut.
- A part an episode took from the template keeps its record of birth (ADR 0149). Where the template's words changed since, the Inspector says so there and offers them, as it does for a newsletter cut from a script.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Episode template | The name in the project tree says what it is a template of. | ADR 0039 |
| 2 | New episode | Sentence case, the studio's own. It opens a menu of the Formats. | ADR 0002 |
| 2 | Episodes made from it | A count in the template's own card. | ADR 0149 |
| 3 | The episode | The placeholder's heading, in the studio's shorter form. | ADR 0238 |
