# A translation under its original

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-6 of ADR 0257 (roadmap row P34-attest): a quote's translation on its source link and on a quote card, on the desk and on a phone (`apps/studio/src/pages/editor/quoteTranslationForm.tsx`, `deliverables/phoneQuoteTranslations.tsx`), and in the hand-off. Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** words stand in their own language with their translation under them. The translation is work in progress until a person stands behind it with their name; a change to it, or to what it translates, makes it work in progress again.
- **Sources:**
  - Weblate, "Translating using Weblate", https://docs.weblate.org/en/latest/user/translating.html (read first-hand 2026-12-23). The source string stands above the field for its translation, a field a language. "Needs editing" is a check box beside the field. Every change is kept with who made it and when.
  - Weblate, "Translation workflows", https://docs.weblate.org/en/latest/workflows.html (read first-hand 2026-12-23). The states of a string are Needs editing, Waiting for review and Approved. When the source string changes, its translations are kept and marked as needing editing.
  - memoQ, "The grid", https://docs.memoq.com/current/en/Workspace/the-grid.html (read first-hand 2026-12-23). A segment is "Translator confirmed" until it is changed; then it is "Edited", which means changed and not confirmed since.
  - American Translators Association, "What is a certified translation?", https://www.atanet.org/client-assistance/what-is-a-certified-translation/ (read first-hand 2026-12-23). What makes a translation certified is a signed statement with the translator's name and the date.
  - Slavic and East European Journal, style guide, "Translation", https://styleguide.seej.org/translation (read first-hand 2026-12-23). In a block quotation the original comes first and the translation beneath it, and the translator is credited after it.
  - The studio's own: "Add a language" on the desk and on a phone (ADR 0067, `the-instruments-on-a-phone.md`), the source link and the quote card (`an-exact-quote-against-its-source.md`), "Your name" on the page sent for comments (`apps/share/src/client/comments.ts`).
  - **Where they differ:** Weblate and memoQ have a reviewer approve another person's string; the certified translation is signed by the one who answers for it. The studio follows the second, since a project may have one writer: whoever ticks the box is the name on it.
  - **Not confirmed:** what any of these does with a translation whose source string goes back to the words it was approved for. The studio's rule is its own: the words that were attested are attested.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | — (the source string) | The original, first. |
| 2 | other control | Add a language | Chooses a language and adds a field for it. |
| 3 | field | — (the language's name) | The translation, written in its language's direction. |
| 4 | text | Needs editing | Says the translation is not finished. |
| 5 | other control | Approved | A check box. On, a person stands behind these words. |
| 6 | text | [name], [date] | Who, and when. |
| 7 | field | Your name | The name, where the account has none to give. |
| 8 | button | Remove | Takes the language off this quote. |

## Steps

1. On an exact quote, the writer picks a language. Its field opens under the quote, ready to type in, and says Draft.
2. They write the translation. It shows under the quote on the quote card.
3. They tick Attested. The line says whose translation it is and the day. Someone who is not signed in types their name first.
4. The captions in that language now have those words for the quote, and the hand-off has both.
5. They change a word. The box is empty again and the line says Draft.
6. The original is marked as edited: the translation is kept, and is a draft of the new original. The source's words are restored: it is attested again.

## Sizes, states and gestures

- The desk adds a language from a native list; a phone opens the languages as a screen with a search field.
- Attested cannot be ticked while there are no words or no name.
- Someone who may only view or comment sees the words, and Draft or who attested them, with no control.
- A name typed is kept on the device for the next quote.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | Add a translation | What is added is the quote's translation; "Add a language" adds one to the whole script. | ADR 0067; ADR 0257 |
| 4 | Draft | The studio's word for work in progress. | ADR 0257 |
| 4 | Translation: Draft | On what is handed off, where nothing beside it says what the line is about. | ADR 0257 |
| 5 | Attested | "Approved" is a reviewer's word for another person's work; this is the person's own word for theirs. | ADR 0257 |
| 5 | attested: [words] | On Translations, beside the paragraph the quote stands in, in the form that page already lists a phrase kept as it is. | ADR 0257 |
| 6 | Translation: [name], [date] | Under a quote, a name alone reads as the speaker's. | ADR 0257 |
