# An old line beside the page

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the Notebook (ADR 0262 NB-3; drawing 04 in `../people-with-no-fixed-way-2026-12-27/`). Provenance: Opus 5.6 · subagent · 2026-12-28; what is from a search's text and not the page itself says so._

- **Pattern:** a person who is writing looks through what they wrote before, beside the page, and brings a piece of it in.
- **Sources:**
  - Google Docs with Keep, https://support.google.com/docs/answer/7298487 (search text): Keep's notes stand in the side panel of a document, and a note is dragged from it onto the page. https://www.engadget.com/2017/02/28/google-keep-notes-docs-integration (search text): the panel has a search of its own, and what is put in keeps its look. The panel's older menu row, Add to document, is told of at https://www.addictivetips.com/?p=186273 (search text).
  - Obsidian, https://obsidian.md/help/plugins/search (search text): the search stands beside the page and shows each match in the words round it.
  - Where they differ: a list of matches in their lines is Obsidian's, and the one press that brings a piece onto the page is Docs'.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Search | Over the panel, with a cross that closes it. |
| 2 | field | Search | Looks as it is typed. |
| 3 | text | [the line, with the words lit] | Each match in the words round it. |
| 4 | text | [where it is from] | Under it. |
| 5 | button | Add to document | Puts it on the page where the caret is. |
| 6 | button | Open | Goes to the page it is on. |

## Steps

1. The person opens the panel. The caret is in its field, and the page stays as it was.
2. They type a word. The lines with it are listed as they type.
3. They press Add to document. It is on the page where the caret was, and they go on writing.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Search all your writing | The command, the field and, on a phone, the screen: the words the Library's and the Notebook's search have. | ADR 0262 point 6 |
| 2 | Search all your writing… | The same, in the empty field. | ADR 0262 |
| 1 | Close search | The cross over the panel, read out. | WCAG 2.4.6 |
| 1 | Back to the page | A phone's Back, read out. | WCAG 2.4.6 |
| 2 | Clear search | The field's own cross. | ADR 0237 |
| 2 | Searching… | The Library's word while it reads. | ADR 0237 |
| 2 | No matches for [the words] | The Library's words where nothing was found. | ADR 0237 |
| 2 | Sorry, your documents could not be searched. | The Library's words where the writing could not be read. | ADR 0237 |
| 3 | Lines with [the words] | What the list is read out as. | WCAG 2.4.6 |
| 3 | 1 line | How many there are, read out as they change. | WCAG 4.1.3 |
| 3 | [n] lines | The same, for more than one. | WCAG 4.1.3 |
| 4 | Note | A page of the Notebook that is nothing else yet. | ADR 0262 |
| 4 | published [day] | It is out, and since when, so nobody posts a line twice without knowing. | ADR 0262 point 6 |
| 5 | Put here | One line comes in and not the whole page, as a paragraph of its own where the caret is. It is the studio's own part. | ADR 0262 point 6 |
