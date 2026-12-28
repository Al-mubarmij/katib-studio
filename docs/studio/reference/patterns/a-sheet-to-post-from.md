# A sheet to post from

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C9, `../social-media-in-the-campaign-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** the person who posts goes through a day on their phone, copies each text whole, pastes it in the platform's app, and says it is done.
- **Sources:**
  - Buffer, "Using notification publishing", https://support.buffer.com/articles/using-notification-publishing-gvZQiMxVa2 (read through a fetch tool 2026-12-26): the post is previewed in the app, its caption and notes are copied, the platform's app is opened and the text pasted; what was posted goes to "Sent".
  - Later and Planable (from search text): a story's stickers are notes that a person copies by hand.
  - HubSpot's and Hootsuite's sheets (from search text): day, hour, words and link in columns, a tab to a platform.
  - Jobs 28 and 69 of `copywriting-studio/08-one-real-job.md`: the picture or film by name, the alt text, the first comment, which post to pin, a thread in order.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [day] | The posts of a day, by the hour. |
| 2 | text | [hour] · [platform and kind] | Which post it is. |
| 3 | text | [the picture or film, by name] | What to upload. |
| 4 | button | Copy | Copies one text whole. |
| 5 | button | Next | The next post of the day. |
| 6 | text | Sent | The post is done. |

## Steps

1. They open the address on the phone and press a post.
2. They press Copy at the caption, go to the platform's app, paste, and come back. The page is where they left it.
3. They do the same for the alt text and the first comment.
4. They press Published. The day's list says so, and so does the studio's calendar.

## Sizes, states and gestures

- One post to a screen. A thread is one post with a Copy at each part, numbered.
- Copy says Copied for a moment. The buttons are 44 px or more.
- A caption is copied as plain text with its line breaks, both languages in one piece.
- The post's pictures stand over its texts, at their own size, with Save picture under them ([the-picture-in-a-post.md](the-picture-in-a-post.md)).
- A post on hold is named and greyed, says On hold, and has no Copy.
- After an Update each post that changed says when. A post already marked Published that has changed since says that first.
- The file of the same name in the hand-off works without the internet, and its Published is kept on that phone only.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| — | To post from | The sheet, in Send a page…'s choice of what is sent, beside To approve. | ADR 0258 point 14 |
| 1 | New bio · نبذة جديدة | A bio that begins that day, first on it, with its Copy. | ADR 0258 point 17 |
| 6 | Done · تم | In Published's place, for a bio. | ADR 0258 point 17 |
| — | [n] posts · new bio | An account that has a bio to change too. | ADR 0258 point 17 |
| — | Accounts | Which platforms' posts go in the link, ticked in a list as Frame.io's share has its assets. Whoever has the link sees no post of another. | ADR 0258 point 14 |
| — | 1 post | How many of the platform's posts have a day. | ADR 0258 point 14 |
| — | [n] posts | The same, plural. | ADR 0258 point 14 |
| — | [project] · [zone] | Over the days, once: "Riyadh time", «بتوقيت المملكة العربية السعودية». A browser knows a zone's country in Arabic and not its city. | ADR 0258 point 14 |
| 4 | Copied · نُسخ | For two seconds, in the button's place. | ADR 0258 point 14 |
| 4 | Selected · حُدِّد النص | Where the browser will not copy, the words are selected and the button says that, never that they were copied. | ADR 0258 point 14 |
| 5 | Previous · السابق | Beside Next. Both stay in the day. | ADR 0258 point 14 |
| 5 | [n] of [m] · [n] من [m] | Which post of the day it is, at the top of the post. | ADR 0258 point 14 |
| 6 | Published, [day, hour] | In the button's place once it is pressed. | ADR 0258 point 14 |
| 6 | Undo · تراجع | Beside it: pressed by mistake, it is taken back there. | ADR 0258 point 14 |
| 6 | Not sent yet · لم يُرسل بعد | After it, while the phone has no connection. The press is kept and goes by itself. | ADR 0258 point 14 |
| — | Changed [day, hour] · تغيّر | On a post, and on the one text that changed, after an Update. | ADR 0258 point 14 |
| — | Added [day, hour] · أُضيف | A post that came with an Update. | ADR 0258 point 14 |
| — | Changed since it was published · تغيّر بعد نشره | First on a post that is out and says something else now. Published stands under it again. | ADR 0258 point 14 |
| — | On hold · موقوف | In the row and on the post, in place of its texts; any other stage that does not go out says its own name. | ADR 0258 point 14 |
| — | This link has ended. · انتهى هذا الرابط. | On a page that was open when its link ended. | ADR 0258 point 14 |
| 6 | Published | The studio's word for a piece that is out, as an episode has it. | ADR 0238 |
| 6 | نُشر | The same in an Arabic project. | ADR 0258 point 14 |
| 4 | نسخ | Copy, in an Arabic project. | ADR 0258 point 14 |
| 5 | التالي | Next, in an Arabic project. | ADR 0258 point 14 |

## The studio's messages

| Words | Form | Act | Where |
|---|---|---|---|
| “[post]” is published. | toast | Published came back from a link | `calendar/sheetHome.ts` |
| [number] posts are published. | toast | The same, of several | `calendar/sheetHome.ts` |
| It was on hold. | toast | After it, where the writer had put it On hold meanwhile | `calendar/sheetHome.ts` |
| It has changed since. | toast | After it, where the post says something else in the studio | `calendar/sheetHome.ts` |
| “[post]” is not published. | toast | Published taken back on the page | `calendar/sheetHome.ts` |
| No post has a day yet. | in the window | Create link, and the list of accounts, while there is nothing to post | `SheetChoices.tsx` |
| These posts are too long to send together. Send fewer accounts at once. | in the window | Create link and Update, when the sheet is over what the server keeps | `SheetChoices.tsx` |
