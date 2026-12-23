# One name written in two forms

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-4 of ADR 0257 (roadmap row P34-ledger): the consistency check in Review writing's Findings, its pass over every word (Spelling variations), and the forms on a name's page, on the desk and on a phone (`apps/studio/src/pages/editor/NameForms.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** the writing has one name in two spellings. The check says so and lists each spelling with how often it is written; the writer picks the one to keep, then changes one place or all of them.
- **Sources:**
  - PerfectIt 5, "Correcting with PerfectIt 5", https://intelligentediting.com/docs/perfect-it/getting-started-with-perfect-it/correcting-with-perfect-it (read first-hand 2026-12-23, its screenshots too). "Where applicable, choose the preferred form." "Choose the location." "Click Fix." The screenshots show one issue at a time: a title ("Abbreviations in Two Forms"), one sentence ("An abbreviation appears in two different forms."), "Choose preferred abbreviation" over a radio per form with its count ("S.A. [found 5 times]", "SA [found 3 times]"), then only the places not in the chosen form, each a line of the text with the word in bold and Fix, and Fix All under them. "This option should be used with caution since it does not provide the opportunity to check each location carefully": the caution is in the guide and not on the screen.
  - PerfectIt, "Spelling Variations", "Accents" and "Capitalization of Phrases", from https://intelligentediting.com/docs/perfect-it/understanding-perfect-its-checks-index (read first-hand 2026-12-23). Spelling Variations looks for one word in two of English's national spellings; Accents for a word with and without its accent, "only if exactly the same word appears in two variations"; capitals are compared for a phrase and not for a word. "Unless there is a direct quotation, words should not be spelled in two ways."
  - Google Docs for Android, "Check your spelling & grammar", read for `a-finding-at-the-pages-foot.md`: one suggestion at the page's foot, "Change", "More" and then "Change all", "Ignore".
  - The studio's own: the finding's row with its Ignore, and Ignored with Restore (`FindingsPanel.tsx`, ADR 0177); a place's line with the name in bold (`a-names-own-page.md`); "Rename in every document" (ADR 0225).
  - **Where they differ:** PerfectIt's word is Fix and Docs' is Change. The studio follows Docs, whose words its phone already copies: neither form is wrong, so there is nothing to fix. PerfectIt shows one issue at a time in a pane of its own; the studio's Findings is one list, so an issue opens under its row.
  - **Not confirmed:** what PerfectIt puts in order first among the forms; how its list of places behaves past 500.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | An abbreviation appears in two different forms. | Names the issue. |
| 2 | heading | Choose preferred abbreviation | Stands over the forms. |
| 3 | other control | [form] [found 5 times] | A radio per form. Choosing one keeps that form, and the places under it are the others'. |
| 4 | link | — (a line of the text, the word in bold) | Goes to those words on the page. |
| 5 | button | Change | Changes that one place to the form kept. |
| 6 | button | Change all | Changes every place to the form kept. |
| 7 | button | Ignore | Sets the issue aside. |
| 8 | heading | Spelling Variations | Names the check over every word. |

## Steps

1. The writer runs Review writing. A name in two forms is one row: which name, and each form with its count.
2. They open it. The forms are radios, the name's own word chosen; under them stand the places written otherwise.
3. They choose the form to keep. The places change to those not in it.
4. They press Change beside a place. That place changes, and leaves the list. Or they press Change all, and the row leaves Findings.
5. They undo. Each press is one step.
6. Or they press Ignore. The row goes to Ignored, and comes back if the name is written in a form it did not have then.
7. They press Spelling variations. Words written in more than one form that are on no list are shown the same way. They choose a form and add it to Names and terms, and the row becomes a name's, with Change and Change all.
8. On a name's page the forms stand with their counts over the whole job, and one of them can be changed to the page's word in every document.

## Sizes, states and gestures

- The name's own word is the first radio and the one chosen, whether or not the writing has it. The other forms follow: the spellings listed under Also written, then the rest as they are met.
- A form is its letters. Diacritics, tatweel, the style of a digit, and a capital asked for by a sentence, a title or a line in capitals make no second form (ADR 0257).
- What Arabic attaches to a name stands when the name changes: «واحمد» becomes «وأحمد».
- A long list of places scrolls inside the row, at about ten lines.
- On a phone the row pushes a page with the radios, Change all, Ignore and the places. A place lowers the sheet to the finding bar, with the kept form as its act, and the next place follows it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | “[name]” appears in two different forms. | The issue names the name, as every row of Findings names its words; three and more are counted the same way. | ADR 0257 |
| 2 | Choose preferred spelling | What is chosen is a spelling. | ADR 0257 |
| 3 | [form] · [5 places] | The studio's shipped count, "one place" and "5 places", as on a name's page. | `a-names-own-page.md` |
| 5 | Change to “[form]” | The button's name to a screen reader, among other Change buttons. | WCAG 2.4.6 |
| 6 | Change all to “[form]” | The same. | WCAG 2.4.6 |
| 6 | Change in every document | On a name's page, where the act reaches the whole job: the words of "Rename in every document" beside it. | ADR 0225; ADR 0257 |
| 6 | Change in every document: [form] | The button's name to a screen reader, among other such buttons. | WCAG 2.4.6 |
| 6 | Change “[form]” in every document | The same on a phone, where the act is a row of its own and names its form. | ADR 0247; ADR 0257 |
| 7 | Ignore this finding | The button's name to a screen reader, the row's shipped one. | ADR 0177 |
| 8 | Spelling variations | The studio's capitals. | ADR 0039 |
| 8 | Nothing flagged | The shipped words for a check that found nothing. | `FindingsPanel.tsx` |
| 7 | Add to Names and terms | The act on a word that is on no list, beside the forms: the shipped one of a spelling row. | ADR 0186 |
