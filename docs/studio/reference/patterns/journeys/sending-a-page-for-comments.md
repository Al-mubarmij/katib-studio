# Sending a page for comments

_A journey record (ADR 0237), written from `journeys/TEMPLATE.md` on 2026-10-16 for ADR 0235's units L-2 and L-3 (Opus 5.5, a subagent). The writer's window is `../sending-a-page-for-comments.md`; the reader's page is L-1's (`apps/share/src/pageBanner.ts`, `apps/share/src/client/comments.ts`)._

- **Journey:** a writer sends the editor's hand-off page to someone as a link; that person reads it in a browser with no account and comments on words in it; the comments come back onto the writer's page.
- **Who walks it:** the writer, once per round of review; one or a few readers per link.
- **Primary product:** Dropbox Transfer for the sending and the list of what was sent: one thing sent, with a lifetime and a count beside it.
- **Cross-checks:** Frame.io's Shares (a review link with an expiration date and a record of who commented); Adobe Acrobat's shared review (comments come back into the sender's own copy; its help pages answered 403, so only a search summary was read: Acrobat checks for new comments and says when there are some).
- **Sources:** https://help.dropbox.com/share/create-dropbox-transfer · https://help.dropbox.com/share/sent-received-transfers · https://help.dropbox.com/share/set-link-permissions · https://help.frame.io/en/articles/9105232-shares-in-frame-io · https://helpx.adobe.com/acrobat/using/shared-reviews.html (403). All read 2026-10-16.
- **Date:** 2026-10-16

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | the writer opens Hand off and presses Send a page… | the Send a page window | `../sending-a-page-for-comments.md` | "Create transfer" |
| 2 | app | types who it is for, picks the expiration, presses Create link | the link and Copy link | same record | "Create transfer"; "Copy link" |
| 3 | app | presses Copy link and sends the link their own way | the notice "Link copied." | `../notices-that-pass.md` | "Copy link" |
| 4 | browser | the reader opens the link | the page, with "Sent from Katib Studio, for [name]." and "This link ends on [date]." | L-1, `pageBanner.ts` | none given |
| 5 | browser | selects words, presses Comment, types a name and the comment, presses Send | the comment under its section | L-1, `client/comments.ts` | "Commented" (Frame.io) |
| 6 | app | the writer opens Send a page again | each row's views and comments; the new comments placed on the writer's page, in the margin and in the Comments tab, with the reader's name; the notice "[n] new comments." | `../sending-a-page-for-comments.md`; `../comments-in-a-document.md` | "see the number of Views and Downloads next to each transfer" |
| 7 | app | presses Delete, then Delete link | the row goes; the link stops working | `../sending-a-page-for-comments.md` | "click (more options) next to a transfer, then click Delete" |

**Counts:** 4 presses and 1 typed field for the writer to send (steps 1 to 3) · 1 press to bring the comments back (step 6) · 0 emails · the reader types 2 fields per comment.

## Variants

- **On a phone:** the same window as a sheet; Send a page… is a row of the Hand off screen's More; Create link is the sheet's act.
- **The link expired:** the row reads Expired and keeps Delete; the reader's page says it has ended. The server keeps the comments 30 days past the end (`HANDOFF_PAGE_LIMITS.keepAfterEndDays`), so they still come back in that time; after it, the row leaves the list.
- **Another device:** the list is this device's; a link made elsewhere is not listed here.
- **The server does not answer:** the rows keep what they last read; Create link and Delete say they failed, in a notice that stays.
- **The section a comment was on is gone:** the comment is not placed.
- **The words a comment was on have changed:** it lands where its words are found again; when they cannot be found in one clear place, it lands detached, in the Comments tab with its quoted words, as C-4 shows every other.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | the link only; no "Send email" | the studio holds no address for the reader | ADR 0235 §1 |
| 6 | the comments come back when the window opens, not on a timer | nothing runs at start (ADR 0188); Acrobat checks when asked as well as on its own clock | ADR 0235 L-3 |
| 7 | Delete removes the page and what the server holds of it; the comments already brought back stay on the writer's page | a deleted transfer "can't be recovered" (Dropbox); the comments are the writer's once they are on the page | ADR 0235 L-3 |
