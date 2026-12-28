# An answer on each post

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C9, `../social-media-in-the-campaign-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** a client goes through the posts in the order people will see them and answers on each, on a phone, without an account.
- **Sources:**
  - Planable, https://planable.io/guides/content-approvals-in-planable/ (read through a fetch tool 2026-12-26): "Awaiting approval", "Feedback left", "Approved"; a post that is changed after approval may need it again; its shared link shows and takes comments, and approving needs a free account.
  - Agorapulse, https://support.agorapulse.com/en/articles/12010367-how-to-access-the-shared-calendar-as-an-external-user (read through a fetch tool 2026-12-26): an outside person opens the shared calendar, presses a post, sees all of it, and approves or rejects it with a comment, after a sign-in by email.
  - Google Drive approvals, https://support.google.com/drive/answer/9387535 (read through a fetch tool 2026-12-26): "Approve", "Reject", an optional note; "Edits reset all approvals. All reviewers must review and approve the new changes."
  - The studio's own page for comments ([sending-a-page-for-comments.md](sending-a-page-for-comments.md)): a typed name and no account.
  - **Where they differ:** Planable and Agorapulse ask an approver to sign in and the studio's page asks for a name. The record follows the studio's page (ADR 0258).
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | Awaiting approval | The posts with no answer yet, and how many. |
| 2 | text | Approved | The posts said yes to. |
| 3 | text | [day and hour] · [platform] | Above each post. |
| 4 | text | [the post] | Its picture or what it will be, its words in each language, folded nowhere. |
| 5 | button | Approve | Says yes to this post. |
| 6 | button | Reject | Says no, with a note. |

## Steps

1. The writer presses Send a page… on the Calendar and chooses To approve. The posts are listed by day, and those with a day and words that wait for a yes are ticked.
2. The client opens the address and goes down the posts, in the order people will see them.
3. They press Approve, or the second button and write what to change. The first time, they type their name.
4. In the studio each post has its answer. A request is a comment on the post, on the words that were selected when there were any.
5. The words of an approved post change. It is In review again, and Update sends them to the address she has. That post stands first there, and the others stay as she left them.

## Sizes, states and gestures

- A post that is answered folds to one line: its name, what was said and when. A press opens it again, and the other answer can still be given.
- At the top, how many wait, how many are approved and how many she wants changed. A press on a count shows those alone.
- A carousel is swiped, or stepped with Next and Previous, and each slide says which it is. A film and a day of stories are rows of words. A thread has every post in order.
- An answer is kept on the phone as it is given. With no connection it says so on its own line, goes by itself, and arrives once. The name, what is being written and what was asked are there tomorrow.
- A post whose words or picture changed after her answer stands first and says so. The words she approved are kept as a version named for her and the moment, and the yes keeps which pictures it was given to.
- A post's picture comes into a place kept for it, with the words there until then, and Approve waits for it ([the-picture-in-a-post.md](the-picture-in-a-post.md)).
- An open page takes an Update in by itself, never while a finger is down or something is being written.
- Two buttons under every post, 56 px high. Approve is never pressed for more than one post at a time.
- A post that is out is folded, says Published and is in no count.
- The page is in the project's language, its controls too, as the page for comments is.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Waiting [n] | Said to the client, on her page. Three counts stand on one line of a phone. | ADR 0258 point 15 |
| 1 | بانتظار ردّك [n] | The same in an Arabic project. | ADR 0258 point 15 |
| 2 | Approved [n] · موافقة | The second count, and the line of a post said yes to. | ADR 0258 point 15 |
| — | Changes [n] · تعديل | The third count: the posts she asked to change. | ADR 0258 point 15 |
| — | Change requested, [time] · طُلب تعديل | The line of one of those. The words are the page's for an approval ([an-approval.md](an-approval.md)). | ADR 0258 point 15 |
| 6 | Request a change | Most answers that are not yes ask for something, and a plain no is a request that says to drop it. | ADR 0258 point 15 |
| 6 | طلب تعديل | The same in an Arabic project. | ADR 0258 point 15 |
| 5 | موافقة | The same button in an Arabic project. | ADR 0258 point 15 |
| 6 | What to change · ما الذي تريد تعديله؟ | The field's name, as on every page sent for an answer. | ADR 0259 point 3 |
| — | Changed since your answer · تغيّر بعد ردّك | Over a post whose words or picture are not the ones she answered. | ADR 0258 point 15 |
| — | Not sent yet · لم يُرسل بعد | After an answer, while the phone has no connection ([a-sheet-to-post-from.md](a-sheet-to-post-from.md)). | ADR 0258 point 14 |
| — | [n] of [m] · [n] من [m] | Which slide it is. | ADR 0258 point 14 |
| — | Slides · الشرائح | The carousel's name for a screen reader. | ADR 0258 point 11 |
| — | Previous · Next · السابق · التالي | Under a carousel. | ADR 0258 point 14 |
| — | [n] posts, [day] to [day] | Under the project's name: how much there is to answer. | ADR 0258 point 15 |
| — | From [name] · من | Who sends it, when they are signed in, as on every page sent. | ADR 0259 point 3 |
| — | Published · نُشر | On a post that is out. | ADR 0258 point 14 |
| — | This link has ended. · انتهى هذا الرابط. | On a page that was open when its link ended. | ADR 0258 point 14 |
| — | Posts | In Send a page…, over the list of the campaign's posts. | ADR 0258 point 15 |
| — | All posts | Ticks every post that has words, over the list. | ADR 0258 point 15 |
| — | [n] of [m] | Beside it: how many are ticked. | ADR 0258 point 15 |
| — | Nothing written yet | On a post with no words, which cannot be ticked. | ADR 0259 point 3 |

## The studio's messages

| Words | Form | Act | Where |
|---|---|---|---|
| “[post]” is approved. · [number] posts are approved. | toast | A yes came back from a link, or was given in the project | `answers/stageOfAnswer.ts` |
| A change is requested on “[post]”. · Changes are requested on [number] posts. | toast | The same, for a change | `answers/stageOfAnswer.ts` |
| It is on hold still. · [number] are on hold still. | toast | After it, where the writer had put it On hold | `answers/stageOfAnswer.ts` |
| It is published already. · [number] are published already. | toast | After it, where the post is out | `answers/stageOfAnswer.ts` |
| It has changed since. · [number] have changed since. | toast | After a yes to words or a picture the post has no more | `answers/stageOfAnswer.ts` |
| There is nothing left to send on this page. | inline, under the link's row | Update, when nothing of what the link had is in the project | `SendPages.tsx` |
