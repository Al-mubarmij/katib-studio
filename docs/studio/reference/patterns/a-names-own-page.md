# A name's own page, and every place it is written

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-2 of ADR 0257 (roadmap row P34-names): `apps/studio/src/pages/editor/terms/TermPage.tsx` on the desk, its parts on the phone record in `PhoneTermPlaces.tsx`, and the row's Open in `TermsView.tsx`. Provenance: Opus 5.6 · subagent · 2026-12-22._

- **Pattern:** one name in a list opens as a page of its own. The page holds the name, its other spellings and what it is, and lists every place in the work that writes the name in any of those spellings, grouped by document, each with some of the words around it. A press on a place goes to it.
- **Sources:**
  - Obsidian Help, "Backlinks", https://obsidian.md/help/plugins/backlinks (read first-hand 2026-12-22). A note's page lists what mentions it. "Unlinked mentions" are "any unlinked occurrence of the name of the active note". "Collapse results" "toggles whether to expand each note to display the mentions in it". "Show more context" "toggles whether to truncate or display the full paragraph that contains the mention".
  - Obsidian Help, "Aliases", https://obsidian.md/help/aliases (read first-hand 2026-12-22). A note's other names are the `aliases` property, a list, in the note's properties at its head; the backlinks "find unlinked mentions of aliases".
  - Notion Help, "Intro to databases", https://www.notion.com/help/intro-to-databases (read first-hand 2026-12-22). A table's row is itself a page: hover the first column "and click the `OPEN` button that appears". The cells stay editable in the table; the page shows the same row's title at its head, its properties under it and its content below.
  - JetBrains, "Find tool window", as read in `../../research/where-used-lists-before-an-edit.md` §1: what uses a thing is a list of rows grouped under the file each is in; a row goes to the use.
  - The studio's own: a record pushed from a list on a phone (`the-instruments-on-a-phone.md`, `the-navigation-stack.md`), a deliverable's page and its Back (`../../research/sub-surfaces-and-the-way-back.md`), the words chips of `KeywordField.tsx`.
  - **Where they differ:** Obsidian lists places in a pane beside the note, or at its foot ("Backlinks in document"); Notion's page has the properties at the head. The record takes Notion's order (title, properties, content) and puts Obsidian's list in the content's place, as Obsidian's own foot-of-the-note form does. Obsidian separates linked and unlinked mentions; the studio's names are words in the writing and never links, so there is one list.
- **Date:** 2026-12-22

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | — (Notion's `OPEN`, on a row of the list) | Opens the row as its page. The row's cells stay fields. |
| 2 | field | — (the page's title: the name itself, edited in place) | Renames the entry. |
| 3 | field | — (a property under the title, its name before it) | Holds one fact about the name. |
| 4 | other control | — (the list of aliases: each a chip with its remove, and a way to add one) | Another spelling the work uses for the same name; its places join the list, and leave it when it is removed. |
| 5 | heading | [a document's title] | Groups the places by the document each is in. |
| 6 | button | [the words around the name, the name marked] | One place; a press goes to those exact words. |
| 7 | toggle | Show more context | Each place shows its whole paragraph; off, the line round the name. |
| 8 | other control | — (the way back to the list) | Returns to the list of names. |

"Collapse results", "Change sort order" and "Show search filter" are Obsidian's too, and are not taken: ADR 0257's unit asks for the places and the jump, and the places stand in the order the job is read.

## Steps

1. The writer presses Open on a row of the list. The name's page takes the list's place, with every place under its facts.
2. They add another spelling. The places that use it join the list.
3. They press a place. Its document opens, if it is not the open one, and the words are selected on the page.
4. They come back to Names and terms. The name's page is there as they left it, the place they went to marked.
5. They press Back. The list of names shows.

On a phone the row itself opens the record (`the-instruments-on-a-phone.md`), a place pushes the document's screen with the words marked, and Back returns to the record with that place marked and in view (`the-navigation-stack.md`, step 2).

## Sizes, states and gestures

- The words marked in a place are in semibold in the page's ink, as the Library's search results mark theirs.
- A place is the same occurrence "Rename in every document" would change for that spelling: section titles and bodies, found by the same matcher. Where two spellings meet at one spot the longer is the place, counted once.
- No place: one line says so, and no toggle shows.
- Until the job has been read nothing is drawn under the facts, as the Keywords page does.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Open | Notion's `OPEN`, in the studio's sentence case. It is always shown: a control that appears on hover is not found by touch or by keyboard. | ADR 0257 |
| 1 | Open [name] | The button's name to a screen reader: which name it opens. | WCAG 2.4.6 |
| 1 | Open this word | The same, for a row with no name yet. | WCAG 2.4.6 |
| 2 | Word or name | The field's name, the list's own word for the same field. | ADR 0186 |
| 3 | What it is | The list's own word for the note. | ADR 0186 |
| 3 | optional | The empty note's placeholder; the row's "What it is (optional)" with its label already beside it. | ADR 0186 |
| 4 | Also written | Obsidian's property is `aliases`; the studio's word says what the list holds: how else the name is written. | ADR 0257 |
| 4 | + spelling | The chip that adds one, in the form of the studio's one chip list ("+ keyword"). | ADR 0046 |
| 4 | Spelling… | The field that chip becomes, in the form of "Keyword…". | ADR 0046 |
| 4 | Add a spelling of [name] | That chip's and field's name to a screen reader. | WCAG 2.4.6 |
| 4 | Remove the spelling [spelling] | The chip's ×, by name. | WCAG 2.4.6 |
| 3 | Pronunciation | The name of the list that says how the name is said, shown only when that list has it; the entry stays there. | ADR 0073; ADR 0257 |
| 3 | Open Pronunciation | The button in that row, to a screen reader; it goes to the list. | ADR 0073; ADR 0257 |
| 2 | Rename in every document | The act the list's row already has, on the page of the same name. | ADR 0225 |
| 2 | Rename in every document: [name] | Its name to a screen reader, as on the row. | ADR 0225 |
| 2 | Remove | The row's own act; the list shows after it. | ADR 0186 |
| 2 | Remove [name] | Its name to a screen reader, as on the row. | ADR 0186 |
| 2 | New word | The heading of a page whose name is still empty, the phone record's word. | ADR 0247 |
| 2 | “[name]” is not in any document. | Said in place of the list when there is no place, and after a rename that found none: the row's own sentence. | ADR 0225 |
| 5 | [n] places in [n] documents | The list's heading is its count, in the studio's words for where a word stands ("one place in one document"); "mention" is the act of naming a person in a comment. | ADR 0039; ADR 0229 |
| 5 | Untitled | A document with no title, the studio's word. | ADR 0012 |
| 5 | Untitled section | A section with no title, the studio's word. | ADR 0229 |
| 5 | [document] · [section] | On a phone one heading holds both, over the places in that section. | `the-instruments-on-a-phone.md` |
| 8 | Names and terms | The bar's Back is named for where it goes, as a deliverable's page names Deliverables. | ADR 0147 |
| 8 | Back to Names and terms | That Back's name to a screen reader. | ADR 0147 |
| 8 | Back to “[name]” | On a phone, the document's Back after a place was pressed: it returns to the record. | `the-navigation-stack.md` |
