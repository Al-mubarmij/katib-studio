# The language of a passage

_A pattern record (ADR 0237), written for VD-18 of ADR 0257: which Arabic a passage is in, and a
passage that is not to be checked. Every word below is quoted from the source named; an element no
source gives is left out. The script's own language has its record,
`a-documents-language-and-direction.md`._

- **Pattern:** the writer says which language some of the words are in, or that they are not to be
  checked, and the checks go by it
- **Sources:** LibreOffice Help, "Language" (Tools ▸ Language),
  https://help.libreoffice.org/latest/en-US/text/shared/01/06010500.html (the record follows it for
  the form: rows in a submenu, and the paragraph as what they are said of; its string for the last
  row is `framework/inc/strings.hrc`, "None (Do not check spelling)"); Microsoft Support, "Set up or
  change the languages used to check spelling and grammar",
  https://support.microsoft.com/en-us/word/set-up-or-change-the-languages-used-to-check-spelling-and-grammar,
  and "Turn spell check on or off in Word for the web" (the record follows Word for what "Do not
  check" does and its words); Apple, "Use bidirectional text in Pages on Mac", for what Return does
  with a paragraph's setting. Word sets any run of words and has a window; LibreOffice has a submenu,
  and offers the selection, the paragraph and all the text
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Language | opens the languages (LibreOffice, Tools; Word, Review) |
| 2 | menu item | For Selection | a submenu of languages for the words selected (LibreOffice) |
| 3 | menu item | For Paragraph | the same for the paragraph the caret is in (LibreOffice) |
| 4 | menu item | For all Text | the same for the document (LibreOffice) |
| 5 | menu item | Set Proofing Language | opens a window with the list of languages for the words selected (Word, Review ▸ Language) |
| 6 | menu item | None (Do not check spelling) | the words are left out of the check (LibreOffice, in each of 2, 3 and 4) |
| 7 | toggle | Do not check spelling or grammar | Word marks no errors in the words selected (in 5's window) |
| 8 | menu item | Reset to Default Language | takes the language off again (LibreOffice) |
| 9 | toggle | Detect Language Automatically | Word sets the language from what is typed (in 5's window) |

## Steps

1. The writer puts the caret in a paragraph, or selects words. Nothing asks for a language.
2. They choose a language in 2 or 3, or press 5 and choose one there. Those words are checked by that
   language from then on.
3. They choose 6, or tick 7. No error is marked there.
4. They press Return at the paragraph's end. What was set on the paragraph "carries to the next
   paragraph" (Pages, of a direction; neither page of the other two says it of a language).
5. They choose 8, or untick 7, and the words are checked as the document is.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1, 2, 3, 5 | Edit ▸ Arabic: Modern Standard (Fusha), Egyptian, Levantine, Gulf, Moroccan / Maghrebi | which Arabic is the only thing asked, because Arabic and English are told apart by their letters; the names are the ones a translation already uses. They are said of the paragraph, as 3 is, with the paragraph's direction | ADR 0257, VD-18; ADR 0175 |
| 4 | File ▸ Language | the script's language has its own row, which the studio has had since ADR 0243 | ADR 0243 §1 |
| 6, 7 | Do not check | one row, in Edit with the paragraph's direction. The studio checks more than spelling and grammar, and the row stops all of it | ADR 0257, VD-18 |
| 8 | (none; a second press on the marked row) | how the direction rows beside it go back | ADR 0175 |
| 9 | (none) | the studio never guesses a dialect | ADR 0257, Decision 2 |
