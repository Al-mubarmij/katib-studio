# The picture in a post

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C10, `../social-media-in-the-campaign-2026-12-26.md`, question 3). Provenance: Opus 5.6 · subagent · 2026-12-28._

- **Pattern:** the writer puts a picture in a post, from the library or from a file, sees it where readers will, and changes it or takes it out.
- **Sources:**
  - WordPress, "Featured images", https://wordpress.com/support/featured-images/ (read through a fetch tool 2026-12-28): the picture is a part of the post's settings, in the sidebar. "Set featured image" opens the Media Library, where "Add new" brings in a file. After that the same place has "Replace" and "Remove". No picture is needed.
  - The studio's own Materials ([a-materials-own-page.md](a-materials-own-page.md), [adding-a-material.md](adding-a-material.md)): a file is dropped, chosen or pasted, up to 25 MB, and is shown by its name.
  - The studio's own feed ([a-post-as-the-feed-draws-it.md](a-post-as-the-feed-draws-it.md)): the plate where the picture goes.
  - Buffer's help page on its composer could not be read (2026-12-28), and nothing here rests on it.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Set featured image | In the post's settings: opens the library. |
| 2 | button | Add new | In the library: a file, from the computer or the phone. |
| 3 | button | [the picture, with its name] | Puts it in. |
| 4 | button | Replace | Opens the library again. |
| 5 | button | Remove | Takes it out of the post. The library keeps it. |

## Steps

1. The writer presses Choose… beside Picture in the post's facts, presses a picture that is there or Choose a file…, and it stands in the feed.
2. Or they drop a file on the feed, or paste one while they are in the post.
3. They press Change… for another, or Remove. The words are in the feed again.

## Sizes, states and gestures

- The library is what Materials has in this campaign, the post's own first. Each picture once, with its name. The one in the post has a line around it.
- A file goes into the post's Materials in the same step of Undo.
- The feed shows the picture right way up and cropped as the platform crops it. The crop is not chosen.
- A slide, a story and a post of a thread each have their own. A film has a cover, seen before its first shot.
- While a file is not on this device, the frame has its words, and the picture comes when the file does.
- On a phone it is a row of Properties, with the library behind it.
- A post written in the Notebook has its picture the same way, for the part the caret is in. A page that becomes another kind keeps its picture, in the first place that kind has for one.
- On a page that is sent, the words are there first and the picture comes into a place kept for it. If it cannot come, Show picture asks for it again. Approve waits for the pictures of its post.
- On the sheet to post from, Save picture gives it to the phone's own sheet, or to the computer's downloads.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Picture | The fact's name, and the window's. | ADR 0258 point 4 |
| 1 | Cover | A film's, by the platforms' own word. | ADR 0258 point 4 |
| 1 | Choose… | A post's facts have a name and a value beside it. | ADR 0258 point 4 |
| 2 | Choose a file… | The words Materials has for the same press. | ADR 0258 point 4 |
| 4 | Change… | The word the other facts have. | ADR 0258 point 4 |
| 4 | Change picture… · Change cover… | The same button, for a screen reader. | ADR 0258 point 4 |
| 5 | Remove picture · Remove cover | The same, and on a phone, where the row stands alone. | ADR 0258 point 4 |
| — | None | On a phone, a post with no picture. | ADR 0258 point 4 |
| — | Save picture · حفظ الصورة | On the sheet to post from. | ADR 0258 point 4 |
| — | Save pictures · حفظ الصور | The same, for a carousel. | ADR 0258 point 4 |
| — | Saved · حُفظت | For two seconds, in the button's place. | ADR 0258 point 4 |
| — | Show picture · عرض الصورة | On a page that is sent, where a picture did not come. | ADR 0258 point 4 |

## The studio's messages

| Words | Form | Act | Where |
|---|---|---|---|
| This browser cannot open a HEIC picture. Save it as a JPEG first. | toast | A HEIC file chosen, dropped or pasted in a browser that cannot read one | `pictures/putPicture.ts` |
| This file is not a picture this browser can open. | toast | The same, for any other file | `pictures/putPicture.ts` |
| The picture in “[post]” could not be read. | inline, in Send a page… | Create link or Update, when a picture's file is not here or cannot be read. Nothing is sent | `answers/sendingWords.ts` |
