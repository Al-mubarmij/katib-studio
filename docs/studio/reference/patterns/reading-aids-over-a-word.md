# Reading aids over a word

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-11 of ADR 0257 (roadmap row P34-tashkeel): the pronunciation guide's vocalised words, shown in the Teleprompter on the desk (`apps/studio/src/pages/editor/TeleprompterLens.tsx`) and on a phone (`apps/studio/src/pages/phone/fullScreens.tsx`), and said by Read Aloud. Provenance: Opus 5.6 · subagent · 2026-12-24._

- **Pattern:** how a word is said is kept apart from the word. A reader turns it on and off over the text, a voice always speaks by it, and the text never changes.
- **Sources:**
  - Microsoft Support, "Use furigana (phonetic guides) with Japanese text" in Excel, https://support.microsoft.com/en-us/excel/use-furigana-phonetic-guides-with-japanese-text (read 2026-12-24). "Show Phonetic Fields" is one item with a check mark; "To hide phonetic guides, clear the check mark." The command is off where a cell has none: "If there's no furigana information in the cell, the Show/Hide command is disabled."
  - Microsoft Learn, "Options.ShowDiacritics property (Word)", https://learn.microsoft.com/en-us/office/vba/api/word.options.showdiacritics (read 2026-12-24). "True if diacritics are visible in a right-to-left language document": a view of the text, one choice for all of it.
  - W3C, "Pronunciation Lexicon Specification (PLS) Version 1.0", https://www.w3.org/TR/pronunciation-lexicon/ (read 2026-12-24). An `alias` is another spelling said in the word's place, "Thailand" as "tie land". A word with two readings and nothing to tell them apart cannot be given the right one.
  - Apple Support, "Change your VoiceOver settings on iPhone", https://support.apple.com/en-us/111800 (read 2026-12-24). A list of pronunciations: "Phrase", and "Substitution", spelled "how you want the phrase to be pronounced", with the languages it is for. The voice uses it whenever it reads; nothing in the reading controls turns it off.
  - NV Access, NVDA's user guide, https://download.nvaccess.org/documentation/userGuide.html (read 2026-12-24). Speech dictionaries: a pattern and its replacement, with "Whole word", and capitals ignored unless asked.
  - The studio's own: the Diacritics row, Show and Hide, in the same settings, there only where the script has any (ADR 0163).
  - **Where they differ:** Excel draws the guide in small type over the word. Arabic's own guide is the marks on its letters, so the word itself is drawn with them. Excel turns its guides on a cell at a time and Word its diacritics for the whole document; a prompter is read whole, so the record follows Word.
  - **Not confirmed:** no product was found that shows a writer's own vocalised spellings over bare Arabic text.
- **Date:** 2026-12-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | toggle | Show Phonetic Fields | Shows the guides over their words, and hides them (Excel). |

## Steps

1. The writer has a term in the pronunciation guide, with its respelling. They open the prompter's settings and turn the row on.
2. Every appearance of the term is drawn in its vocalised form.
3. They turn it off. The script is as written.
4. With nothing to turn on, Read Aloud says the term as the guide has it, and the word marked on the page is the one written there.

## Sizes, states and gestures

- The row stands under Diacritics, on the desk and on a phone, in the same form, for this session, as the options beside it are. It opens at Hide. It is there only where the guide has a vocalised form for a word of the script.
- A vocalised form is a respelling with the word's own letters and Arabic diacritics on them. A respelling in other letters is not drawn over its word. It stays in the pronouncer beside the first mention.
- The pronouncer beside a word is left out while that word is drawn in the same form.
- و ف ب ك ل and ال joined to a term stay as written, and the term inside takes its diacritics. A word that may be another word is left as written.
- A word the writer gave other vowels on the page is another reading and is left as written. A case ending they wrote there stays.
- With Diacritics at Hide, the aids are the only diacritics shown, beside an exact quote's own.
- An exact quote is shown as its source has it. The voice says a term in it by the guide, which changes none of its letters.
- The voice takes a respelling in the letters it reads: Latin letters in an English line, Arabic letters in an Arabic one. Otherwise it says the word as written.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Reading aids | "Phonetic fields" is Excel's name for Japanese readings. The name is the plan's. | ADR 0257 VD-11 |
| 1 | Show · Hide | The Diacritics row's own two answers, beside it. | ADR 0163 |
