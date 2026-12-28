# Replies ready to send

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the Campaign's Replies (roadmap row C10, ADR 0258). Provenance: Opus 5.6 · subagent · 2026-12-28._

- **Pattern:** answers are written before they are needed, each under what brings it up, and whoever answers finds one by a word, takes it whole and sends it.
- **Sources:**
  - Missive, "Canned responses", https://missiveapp.com/docs/core-features/canned-responses (read through a fetch tool 2026-12-28): a title and a body; the search matches the title, the subject and the body, and part of a word is enough, "pers better" for "How to be a better person?".
  - Front, "Understanding message templates and folders", https://help.front.com/t/63244r (read through a fetch tool 2026-12-28): "Message templates", searched by keywords, seen whole before it is put in, and changed before it is sent.
  - The studio's own sheet to post from, [a-sheet-to-post-from.md](a-sheet-to-post-from.md), whose box with a Copy is this one's.
  - **Where they differ:** both put the answer in their own composer. A comment under a post is answered in the platform's app, so here each has a Copy, as on the sheet to post from.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [title] | What brings the answer up. |
| 2 | text | [body] | The answer. |
| 3 | field | Search | Finds by the title or the body. |
| 4 | button | [insert] | Takes the answer whole. |

## Steps

1. The writer names a part by what people write, and writes each wording as a paragraph under it.
2. Whoever answers opens the page on their phone and types the word somebody used. What has it stays.
3. They press Copy at one wording, and paste it under the comment.

## Sizes, states and gestures

- The search stays at the top while the page is read. Each word typed is met at the start of a word, and Arabic is met whichever hamza, final letter, vowel sign or digit it was typed with, and with «ال» and what else joins to its front.
- Several wordings under one title are numbered, so that people do not all get the same line.
- A part with a note and no wording is on the page too: nobody answers that one alone.
- The file in the folder works without the internet.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Replies | The page, the item of the folder and the choice in Send a page. | ADR 0258 point 18 |
| — | Notes | Who is called for a hard one, and by when, over its wordings. | ADR 0258 point 18 |
| — | Who to call, and by when | What the empty Notes of a reply ask for. | ADR 0258 point 18 |
| — | It goes out with the replies. | Over the same Notes. | ADR 0195 |
| 3 | بحث | The search, in an Arabic page. | ADR 0258 point 18 |
| 3 | No results. · لا نتائج. | Nothing has the words typed. | ADR 0258 point 18 |
| 4 | Copy · نسخ | With Copied and Selected, as on the sheet to post from. | ADR 0258 point 18 |
| — | Pages | Which Replies pages go, where the project has several. | ADR 0258 point 18 |
| — | Untitled | A page with no title yet. | ADR 0039 |
| — | 1 reply changed since | Under a link: the work says otherwise now. | ADR 0258 point 18 |
| — | [n] replies changed since | The same, plural. | ADR 0258 point 18 |
| — | No replies yet. | Nothing to send. | ADR 0258 point 18 |
| — | These replies are too long to send together. | More than a page may hold. | ADR 0258 point 18 |
