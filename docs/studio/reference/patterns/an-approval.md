# An approval

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit C9-5 (ADR 0259 point 3). Provenance: Opus 5.6 · subagent · 2026-12-26. What a client says of a dated post, and the order they go down the posts in, is [an-answer-on-each-post.md](an-answer-on-each-post.md); the link itself is [sending-a-page-for-comments.md](sending-a-page-for-comments.md)._

- **Pattern:** somebody says yes to a page, a part of it or a picture, or asks for a change; everyone sees who and when, and sees it when the words have changed since.
- **Sources:**
  - Google Drive, "Make & manage approvals", https://support.google.com/drive/answer/9387535 (read through a fetch tool 2026-12-26): File ▸ Approvals; "Approve", "Reject", an optional note with each; a pane with a person to a line and what they said.
  - Google Drive API, "Manage file approvals", https://developers.google.com/workspace/drive/api/guides/approvals (read through a fetch tool 2026-12-26): an approval belongs to the content it was given for, and Docs shows a banner when the version on the screen is not the approved one. A comment can be given without a verdict.
  - Figma, "Dev statuses and notifications", https://help.figma.com/hc/en-us/articles/26781702258583 (read through a fetch tool 2026-12-26): "Changed" on a part edited after it was marked ready or completed, set by the edit itself, and "Compare changes" beside it.
  - GitHub, "About pull request reviews", https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews (read through a fetch tool 2026-12-26): "Comment", "Approve" and "Request changes", three answers a reviewer chooses from; several people each with an answer of their own.
  - Frame.io, reviewer links (from a search summary, not opened): a status on each asset, set by somebody with no account, on a page that holds only what was shared; what goes in a share is ticked in a list.
  - **Where they differ:** Drive resets every approval when anything is edited, and Figma marks the part that changed. The record follows Figma there, because a page's other sections still read as they were approved. It follows Drive for where the acts live and for the list of people, and GitHub for asking a change with a note.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Approvals | In File; holds the acts. |
| 2 | button | Approve | Says yes to what is on the screen. |
| 3 | button | Reject | Says no, with a note. |
| 4 | field | Note | What the person writes with it. |
| 5 | text | Approved | The person said yes, and it still reads as it did. |
| 6 | text | [name] | Who. |
| 7 | text | [date and time] | When. |
| 8 | text | Changed | The part was edited after it was approved (Figma). |
| 9 | button | Compare changes | Shows the approved wording and the one that stands (Figma). |
| 10 | button | Cancel | Closes the note. |
| 11 | button | Send | Sends the note. |

## Steps

1. A person who may comment reads the page and presses Approve. Their name and the time stand on it.
2. Or they press the second button, write what to change and send it. It is a comment on the page, on the section or on the words they had selected.
3. The writer edits a section that was approved. That section says so, with the name and the time of the yes. The other sections do not change.
4. Compare opens the approved wording under the section, with the words that differ marked in both. Put back returns the approved wording.
5. On a page whose Format says which stage a yes gives it, such as a campaign's post, the answer to the whole page moves the stage, whoever gives it and wherever: an editor's own at once, a commenter's by the studio of an editor.
6. A person with no account opens a link to a few pages, reads them one under another and answers under each. The studio shows their answer with the name they typed.

## Sizes, states and gestures

- A yes is never edited. A second yes by the same person stands in front of the first, and both are kept.
- A section that moved is approved still. One added since is not, and says so. One that is gone is named in the list of people.
- In a film or a day of stories, Approve section says yes to the whole shot, whichever of its cells the caret is in, as a shot moves and goes whole. What changed since stands under the shot and names the cell. A new shot says Added since approved once, and [n] of [m] counts a shot as one.
- On a phone each shot's ⋯ stands where somebody who comments can press it, for they have no caret to bring it.
- Two people's answers stand side by side; neither takes the other's place.
- In a campaign's Calendar the post that is pressed has the same lines, with what was asked for under the name, since its page is not open.
- Nobody answers for somebody else, an editor included. An answer that came by a link says "by link" beside its time wherever the name is read: under Answers, on its section, in the comments.
- On a phone, Approve and Request a change are docked at the foot of the page for somebody who reads and does not write: Figma's and Drive's phone apps keep a review's acts there. Each is at least 44 px high.
- Someone who may only read sees the acts greyed, with the reason.
- A page set to Final takes the same rule: when its words change it reads Revised, and Undo makes it Final again.
- A fact is answered by the same two words, and the page of facts sent to a lawyer is one link of several: `a-fact-and-its-places.md`.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Approve page | The page, in File ▸ Approvals and on a phone's Properties. | ADR 0259 point 3 |
| 1 | Approve section | The section the caret is in, there and in the section's own menu. | ADR 0259 point 3 |
| 2 | موافقة | On a page sent in Arabic. | ADR 0259 point 3 |
| 3 | Request a change | Most answers that are not yes ask for something. The menu's row ends in "…", since a window opens. | ADR 0259 point 3 |
| 3 | Request a change… | The control that opens the window. | ADR 0259 point 3 |
| 3 | Change requested. | Said once it is sent. | ADR 0259 point 3 |
| 3 | Request a change to the section… | The section's row, beside the page's in one menu. | ADR 0259 point 3 |
| 3 | طلب تعديل | On a page sent in Arabic. | ADR 0259 point 3 |
| 4 | Change | The field's name for a screen reader; what it is about stands above it. | ADR 0259 point 3 |
| 4 | Untitled section | A section with no title, as everywhere in the studio. | ADR 0039 |
| 4 | Untitled | A page with no title, as everywhere in the studio. | ADR 0039 |
| 5 | [n] of [m] approved | How much of the page the yes still stands on. A count of parts, as the project tree counts them, and nothing is worked out from it. | ADR 0259 point 3 |
| 5 | Approved by | Under a picture, before the person's name and the time. | ADR 0259 point 3 |
| 5 | Approved, [time] | At a phone's foot, in the place of Approve, once this person's yes stands. | ADR 0259 point 3 |
| 5 | Asked for a change | The person's last answer was a request. | ADR 0259 point 3 |
| 5 | Changed since they asked | A request whose words have changed since it was made. | ADR 0259 point 3 |
| 6 | Answers | The card's and the group's heading: who said what. | ADR 0259 point 3 |
| 7 | by link | The answer came from a page sent as a link, under a name that was typed. | ADR 0259 point 3 |
| 7 | [name], [time] | One line on a section. | ADR 0259 point 3 |
| 6 | Slide [n] | A slide with no title of its own, by its number while it is on the page; one removed since goes by the words it opens with, since the number was only its place. | ADR 0258, ADR 0259 point 3 |
| 6 | Shot [n], [column] | In a film or a day of stories, the cell whose words changed or that a change is asked for; the shot alone when it is the whole of it. | ADR 0258, ADR 0259 point 3 |
| 8 | Changed since approved | "Changed" alone does not say since when. | ADR 0259 point 3 |
| 8 | Added since approved | A section the yes does not cover. | ADR 0259 point 3 |
| 8 | Removed since approved | A section that was approved and is gone. | ADR 0259 point 3 |
| 9 | Compare | One word beside a line of text. | ADR 0259 point 3 |
| 9 | Put back | Returns the approved wording in one step. The studio's word for returning words, as Cuts has it. | ADR 0039 |
| — | Send a page… | The act that opens the window for the link, in File and on the card. | ADR 0235 §6 |
| — | Page | Which page is sent, where the project's type makes one of its own beside this one. | ADR 0258 point 14 |
| — | To approve | This one, in that choice, by what the person it is for does with it. | ADR 0258 point 14 |
| — | Posts | A type whose pages are approved one by one has them in a list of their own, over the others ([an-answer-on-each-post.md](an-answer-on-each-post.md)). | ADR 0258 point 15 |
| — | All posts | Ticks every one that has words. | ADR 0258 point 15 |
| — | [n] of [m] | Beside it: how many are ticked. | ADR 0258 point 15 |
| — | Pages | Which pages go in the link, ticked in a list as Frame.io's share has it. | ADR 0259 point 3 |
| — | Pictures | Which pictures go with them. | ADR 0259 point 3 |
| — | Nothing written yet | Beside a page that cannot be sent, because it is empty. | ADR 0259 point 3 |

## The studio's messages

| Words | Form | Act | Where |
|---|---|---|---|
| Page approved. | toast | Approve page, from a menu | `answers/commands.ts` |
| Section approved. | toast | Approve section, from a menu | `answers/commands.ts` |
| Change requested. | toast | Request a change, sent | `RequestChangeWindow.tsx` |
| “[post]” is approved. · A change is requested on “[post]”. | toast | The same, on a page whose stage the answer moves, and to an editor when a commenter gave it; the words are in `an-answer-on-each-post.md` | `answers/stageOfAnswer.ts` |
| [number] new answers. | toast | Answers came home from a link | `answers/bringHome.ts` |
| [number] new answers and [number] new comments. | toast | Answers and comments came home from a link | `answers/bringHome.ts` |
| These are too long to send together. Send fewer at once. | in the window | Create link, when the pages are over what the server keeps | `SendPages.tsx` |
| One of the pictures could not be read. | in the window | Create link, when a picture's file is not here and cannot be fetched | `SendPages.tsx` |
