# An exact quote against its source

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-5 of ADR 0257 (roadmap row P34-quote): the quotes check in Review writing, the mark on a source link, "Include quotes" in Find and replace, and a quote card whose words changed, on the desk and on a phone (`apps/studio/src/pages/editor/exactQuotes.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** a passage is quoted from a source word for word. The check compares the page's words with the source's, shows what differs, and the writer puts the source's words back or keeps their own.
- **Sources:**
  - LexisNexis, "Lexis for Microsoft Office User Guide", the topic on verifying quotes, https://support.lexisnexis.com/lndownload/software/LexisForMicrosoftOfficeUserGuide.pdf (read first-hand 2026-12-23). Check Quotes lists each quotation in a pane beside the document. A quotation clicked opens: the source's text, with "Differences between source text and your text are marked using red and green", then "Use Source Text" and "Use Current". A quotation kept with its differences is marked as reviewed: "despite having inaccuracies, you have confirmed that the current version is acceptable". "Not a Quotation" takes it off the list for this check and later ones. An option keeps citation formatting out of quotations, whose text "stays exactly as you entered it".
  - Thomson Reuters, Drafting Assistant, "Verify quotations with QuoteRight", https://www.thomsonreuters.com/en-us/help/drafting-assistant/drafting-assistant-add-in-for-word-online/verify-quotations-quoteright.html (read first-hand 2026-12-23). It says of each quotation whether it is identical to the source or different, and a quotation chosen in the list is scrolled to and highlighted on the page.
  - Microsoft, "Set up or change the languages used to check spelling and grammar", https://support.microsoft.com/en-gb/word/set-up-or-change-the-languages-used-to-check-spelling-and-grammar (read first-hand 2026-12-23). A check box on the selected words, "Do not check spelling or grammar": the words stay as they are and the checks pass over them.
  - Adobe InDesign and InCopy, Find/Change (https://helpx.adobe.com/incopy/using/find-change.html, from a search result; the page itself refused the read). Its options "Include Locked Stories" and "Include Footnotes" stand in the window as icons that are on or off: what is protected is searched or left by one switch.
  - The studio's own: the row of Findings with its acts and Ignored (ADR 0176, ADR 0177), the Inspector's source link with its two quotes (`linking-a-passage-to-the-writing.md`), the finding at the page's foot (`a-finding-at-the-pages-foot.md`), and the struck and underlined words of Compare versions (`VersionLens.tsx`).
  - **Where they differ:** Lexis shows the source and the page as two texts with coloured differences; Compare versions, already in the studio, shows one text with the words that went struck and the words that came underlined, which does not lean on colour (WCAG 1.4.1). The studio follows its own. Lexis asks for a choice on every quotation; the studio lists only those that differ.
  - **Not confirmed:** how either legal product treats a quotation whose source text was itself changed, since theirs cannot be.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Check Quotes | Names the check. |
| 2 | text | different | Says that a quotation and its source are not the same. |
| 3 | text | — (the source's text with the differences marked) | Shows what differs. |
| 4 | button | Use Source Text | Puts the source's words in the place of the page's. |
| 5 | button | Use Current | Keeps the page's words. The quotation is marked as reviewed. |
| 6 | other control | Do not check spelling or grammar | A check box on the selected words. On, the checks leave them alone. |
| 7 | button | Not a Quotation | Takes the quotation off this check and later ones. |
| 8 | toggle | Include Locked Stories | On, Find/Change reaches what is locked. |

## Steps

1. The writer puts a passage in from a material. It is an exact quote from the start. Another link is made one with its check box.
2. They run Review writing. A quote whose words are no longer its source's is a row: which section, and what differs.
3. They press the row. The page goes to the quote's words and selects them.
4. They press Restore the source's words. The words come back in place, and the row leaves. One undo takes that back.
5. Or they press Mark as edited. The row leaves, and stays away until those words change again.
6. In Find and replace, Replace all leaves the quotes. With Include quotes on, it changes them too.
7. A link that is not to be compared is unmarked, and its quote leaves the check.

## Sizes, states and gestures

- Only the words around each change are shown in Findings and at the page's foot; the Inspector and a phone's page of the link show the quote whole.
- When the source no longer has the words, its row says so and offers Mark as edited alone.
- Someone who may only view or comment sees the row and what differs, and no act.
- Include quotes shows only in a document that has an exact quote, as the Diacritics row shows only where there are diacritics (ADR 0163).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Exact quotes | A kind of finding is named for what it is about, as Filler and Numbers are. | ADR 0177; ADR 0257 |
| 2 | This quote no longer matches its source. | The sentence a row of Findings has. | ADR 0004; ADR 0257 |
| 2 | This quote no longer matches its source, and the source has changed since. | The studio's sources are the writer's to edit. | ADR 0257 |
| 2 | This quote no longer matches its source, which is no longer in this project. | The same, for a source that was deleted. | ADR 0244; ADR 0257 |
| 4 | Restore the source’s words | "The source's exact words" is what a quote card already calls them, and Restore is the studio's word for putting back. | ADR 0077; ADR 0257 |
| 5 | Mark as edited | "Use Current" says nothing of why; the studio marks a promise and a setup the same way. | ADR 0257 |
| 6 | Exact quote | One mark: what it is, and so what the checks leave alone. | ADR 0257 |
| 7 | — (the check box, off) | The mark and its opposite are one control. | ADR 0257 |
| 8 | Include quotes | What is protected here is a quote. | ADR 0257 |
