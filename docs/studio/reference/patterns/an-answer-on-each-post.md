# An answer on each post

_A pattern record (ADR 0237), written from `TEMPLATE.md` for social media in the Campaign (roadmap row C9, `../social-media-in-the-campaign-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-26._

- **Pattern:** a client goes through the posts in the order people will see them and answers on each, on a phone, without an account.
- **Sources:**
  - Planable, https://planable.io/guides/content-approvals-in-planable/ (read through a fetch tool 2026-12-26): "Awaiting approval", "Feedback left", "Approved"; a post that is changed after approval may need it again; its shared link shows and takes comments, and approving needs a free account.
  - Agorapulse, https://support.agorapulse.com/en/articles/12010367-how-to-access-the-shared-calendar-as-an-external-user (read through a fetch tool 2026-12-26): an outside person opens the shared calendar, presses a post, sees all of it, and approves or rejects it with a comment, after a sign-in by email.
  - Google Drive approvals, https://support.google.com/drive/answer/9387535 (read through a fetch tool 2026-12-26): "Approve", "Reject", an optional note; "Edits reset all approvals. All reviewers must review and approve the new changes."
  - The studio's own page for comments ([sending-a-page-for-comments.md](sending-a-page-for-comments.md)): a typed name and no account.
  - **Where they differ:** Planable and Agorapulse ask an approver to sign in and the studio's page asks for a name. The record follows the studio's page, and the owner decides (`../social-media-in-the-campaign-2026-12-26.md`, part g).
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

1. The writer presses Send a page… on the Calendar and chooses To approve, and the days.
2. The client opens the address and goes down the posts.
3. They press Approve, or the second button and write what to change. The first time, they type their name.
4. In the studio each post has its answer. A request is a comment on the post, on the words that were selected when there were any.
5. The words of an approved post change. It is In review again, and Send again offers it.

## Sizes, states and gestures

- An answer can be changed on the page until the writer updates it.
- The approved words are kept as a version named for the person and the day.
- Two buttons, at least 48 px high, under every post. Approve is never pressed for more than one post at a time.
- The page is in the project's language, its controls too, as the page for comments is.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 6 | Request a change | Most answers that are not yes ask for something, and a plain no is a request that says to drop it. | C9, waits on the ADR this design proposes |
| 6 | طلب تعديل | The same in an Arabic project. | C9, waits on the ADR this design proposes |
| 5 | موافقة | The same button in an Arabic project. | C9, waits on the ADR this design proposes |
| 1 | Waiting for you | Said to the client, on their page. | C9, waits on the ADR this design proposes |
| 1 | بانتظار ردّك | The same in an Arabic project. | C9, waits on the ADR this design proposes |
