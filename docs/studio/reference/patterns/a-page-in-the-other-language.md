# A page in the other language

_A pattern record (ADR 0237), written from `TEMPLATE.md` for two pages that say the same thing to readers of two languages, each written on its own (ADR 0259 point 12). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** the writer ties a page to the one in the other language, or starts it from there, sees the two part by part beside each other, and writes in either.
- **Sources:**
  - Polylang, Translating pages, posts, categories and tags, https://polylang.pro/documentation/support/getting-started/translating-pages-posts-categories-and-tags/ (read 2026-12-29): each language is a page of its own. The Languages box in a page's side panel has the language it is in, a plus that adds the other one, and a field to choose "an already existing page as translation". In the list of pages, a mark for each language says which it is in and whether the other one is there.
  - Literature & Latte, See more of your project, https://www.literatureandlatte.com/blog/see-more-of-your-project-splitting-the-scrivener-editor (read 2026-12-29): the editor is split, "click a document in the Binder to display it in a second pane"; a click in a pane makes it the one that is worked in; Toggle Split closes it.
  - Contentful, several locales of one entry (https://www.contentful.com/help/localization/add-locales-to-an-entry/, through a search's summary): the same field in two languages stands together.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Languages | The row in the page's Properties. |
| 2 | button | — (a plus) | Makes the page in the other language. |
| 3 | field | [the title of a page there already] | Ties that page to this one. |
| 4 | other control | [the language the page is in] | Changes it. |
| 5 | other control | [a mark for each language] | In the list of pages: opens that one. |
| 6 | button | Toggle Split | Shows the two together, and one alone again. |
| 7 | text | [the other page's words] | A click works there. |

## Steps

1. The writer is on the Arabic page. In Properties, Other language has the project's pages of the same kind, and a new one. She chooses the English page.
2. In the tree the two are one row, with AR and EN at its end. A press on either opens it.
3. She presses Side by side. English stands at the left and Arabic at the right, and each part is level with the same one of the other.
4. She presses in the English, at a word. The caret is there, and nothing on the screen has moved. The Arabic is still beside it.
5. A part that only one of them has leaves its place in the other, with a plus and the part's name. A press writes it there and puts the caret in it.

## Sizes, states and gestures

- A post has a language and another as a page does. The two stand on the Calendar each on its own day.
- Which part is which: one the writer has said, or made from the other; else the first of a role and the first of that role, the second and the second. With five on one page and three on the other the first three stand level, and the last two leave their places.
- A part that stands elsewhere on the other page leaves a place too, with its name, and a press goes to it.
- The two scroll as one.
- What only one of them has is seen. Nothing counts it, colours it or calls it a fault.
- With one of them in the Trash the other is an ordinary row; when it is back, the two are one again.
- Somebody who may only read or comment sees the two and may go from one to the other.
- On a phone the other page is a sheet over the one being written, at the part that is being read. A page that is a table has the other one in the pane beside it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Other language | A page has one other, Arabic or English. | ADR 0259 point 12 |
| 1 | None | A page has one other, Arabic or English. | ADR 0259 point 12 |
| 1 | Choose a page… | A page has one other, Arabic or English. | ADR 0259 point 12 |
| 2 | New [the kind of page] | The kind is the page's own, so the row says what is made. | ADR 0259 point 12 |
| 3 | Open | What the row's menu does with the one it is tied to; Remove unties the two and deletes neither. | ADR 0259 point 12 |
| 3 | Show | What the row's menu does with the one it is tied to; Remove unties the two and deletes neither. | ADR 0259 point 12 |
| 3 | Remove | What the row's menu does with the one it is tied to; Remove unties the two and deletes neither. | ADR 0259 point 12 |
| 4 | This page is in Arabic | The studio reads the language from the words, and the writer may say otherwise. | ADR 0259 point 12 |
| 4 | This page is in English | The studio reads the language from the words, and the writer may say otherwise. | ADR 0259 point 12 |
| 4 | This page is in [the language] | The studio reads the language from the words, and the writer may say otherwise. | ADR 0259 point 12 |
| 4 | This page is in | The studio reads the language from the words, and the writer may say otherwise. | ADR 0259 point 12 |
| 4 | Arabic | The studio reads the language from the words, and the writer may say otherwise. | ADR 0259 point 12 |
| 4 | English | The studio reads the language from the words, and the writer may say otherwise. | ADR 0259 point 12 |
| 5 | AR | The two codes are read by everybody the studio is for; a screen reader hears the language's name. | ADR 0259 point 12 |
| 5 | EN | The two codes are read by everybody the studio is for; a screen reader hears the language's name. | ADR 0259 point 12 |
| 5 | Arabic | The two codes are read by everybody the studio is for; a screen reader hears the language's name. | ADR 0259 point 12 |
| 5 | English | The two codes are read by everybody the studio is for; a screen reader hears the language's name. | ADR 0259 point 12 |
| 6 | Side by side | The studio's name for the view, since ADR 0232. | ADR 0232 |
| 6 | Close side by side | The studio's name for the view, since ADR 0232. | ADR 0232 |
| 6 | Resize side by side | The studio's name for the view, since ADR 0232. | ADR 0232 |
| 6 | Alternatives side by side | The view of a campaign's alternatives, on a page that also has another language. | ADR 0232 |
| 6 | Choose this document’s other language in Properties first. | Why the row is grey. | ADR 0013 |
| 7 | Arabic: [the page's title] | The other page's name, for a screen reader. | ADR 0259 point 12 |
| 7 | English: [the page's title] | The other page's name, for a screen reader. | ADR 0259 point 12 |
| 7 | [the language]: [the page's title] | The other page's name, for a screen reader. | ADR 0259 point 12 |
| 7 | Add [the part], in [the language] | What the place of a missing part does. | ADR 0259 point 12 |
| 7 | Go to [the part], in [the language] | What the place of a missing part does. | ADR 0259 point 12 |
| 7 | In Arabic | The row of a part in Properties: which part of the other page it is. | ADR 0259 point 12 |
| 7 | In English | The row of a part in Properties: which part of the other page it is. | ADR 0259 point 12 |
| 7 | In [the language] | The row of a part in Properties: which part of the other page it is. | ADR 0259 point 12 |
| 7 | Write it | The row of a part in Properties: which part of the other page it is. | ADR 0259 point 12 |
| 7 | None | The row of a part in Properties: which part of the other page it is. | ADR 0259 point 12 |
| 7 | Untitled | The row of a part in Properties: which part of the other page it is. | ADR 0259 point 12 |
| 2 | This project already has its [the kind of page]. | Why a new one is not made. | ADR 0135 |
