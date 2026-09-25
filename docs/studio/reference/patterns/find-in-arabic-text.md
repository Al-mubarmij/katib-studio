# Find in Arabic text

_A pattern record (ADR 0237). Drafted 2026-09-25 by the Arabic grounding pass; not yet
indexed in `../INDEX.md` (read-only pass). The words are as the corpus quotes Microsoft's
page; the checkbox labels themselves were not fetched and are marked not found._

- **Pattern:** the writer searches Arabic and finds a word whether or not it was typed with
  kashida, with a hamza carrier, or with diacritics
- **Sources:** Microsoft, "Using right-to-left languages in Office",
  https://support.microsoft.com/en-us/office/languages/using-right-to-left-languages-in-office
  (fetched 2026-09-03, `docs/studio/research/arabic-writing-software.md:92-96`): "Find can
  search RTL strings, and characters with or without kashidas, Alef Hamzas, and diacritics";
  Google Docs ships none of these (`:220-226`). The folds' cost is in
  `docs/studio/research/arabic-script-standards-and-typography.md:736-766`: alef maqsura and
  teh marbuta folds are "a search convenience and an error in storage".
- **Date:** 2026-09-03 (the corpus's fetch); re-read 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | — | the text to find; RTL strings are searched (label not found) |
| 2 | toggle | — | match "with or without kashidas" (label not found) |
| 3 | toggle | — | match "with or without … Alef Hamzas" (label not found) |
| 4 | toggle | — | match "with or without … diacritics" (label not found) |

## Steps

1. The writer types the word to find. Matches appear whether or not the document's
   spelling carries a kashida, a hamza on its alef, or diacritics, according to the toggles.
2. The writer turns a toggle off to match strictly.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | "Find in document" (`FindReplaceBar.tsx:117`), `dir="auto"` | the studio's own field | ADR 0240 §5 |
| 2–4 | (none: the folds are always on — alef variants, marks, tatweel, three digit families, bidi controls, case; never ى/ي or ة/ه) | one behaviour, no option; the two meaning-bearing folds are refused on the typography entry's reasoning | `searchNormalization.ts:4, 71-73`; owner may add Word's strict toggles |
| — | "Match case" (`FindReplaceBar.tsx:132`) | a control that does nothing for Arabic, shown to every writer | chrome; reported, not ruled |
