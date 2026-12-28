# Sending a page for comments

_A pattern record (ADR 0237), written for ADR 0235's unit L-2 on 2026-10-16 (Opus 5.5, a subagent). The window the writer uses to send one page as a link, and the list of links already sent. What the reader sees on the page is L-1's (`apps/share/src/pageBanner.ts`, `apps/share/src/client/comments.ts`); the whole path is `journeys/sending-a-page-for-comments.md`._

- **Pattern:** the writer sends one finished page to someone outside the studio as a link that expires, then sees, for each link sent, when it expires, how often it was opened and how many comments it has, and can copy it again or delete it.
- **Sources:**
  - Dropbox Help, "How to create and send a transfer", https://help.dropbox.com/share/create-dropbox-transfer: "Create transfer"; name the transfer with the edit icon; the settings icon for expiration, password and notifications; "Create transfer"; then "Send email" or "Copy link". Read through a fetch tool.
  - Dropbox Help, "How to view sent and received transfers", https://help.dropbox.com/share/sent-received-transfers: the Sent tab; "To view transfer activity, see the number of Views and Downloads next to each transfer."; "To change the expiration date of a transfer, click the date next to the transfer"; "To delete a transfer, click (more options) next to a transfer, then click Delete."; "Deleted transfers can't be recovered."; "Click Expired" to see expired transfers.
  - Dropbox Help, "Set link permissions", https://help.dropbox.com/share/set-link-permissions: "Next to Expiration, click to toggle it On"; "Choose when you'd like the link to expire."; "Save".
  - Dropbox's own help on deleting a shared link, as a search summary gave it (the page itself, https://help.dropbox.com/share/disable-link, answered 404): "Click Delete link and confirm in the dialog box that pops up." The same search gave Dropbox Transfer's lifetimes as seven, 30, 60 or 90 days, and "Expired transfers are only visible to the sender, and are no longer accessible to anyone with the link."
  - Frame.io Help, "Shares in Frame.io", https://help.frame.io/en/articles/9105232-shares-in-frame-io: "Share Visibility is where you can grab the short URL for the share link you created and send it out immediately."; "Expiration date puts in place a date and time the link will be viewable before their access is removed."; the share's activity: "Opened Share Link, Viewed Asset, Commented, and Download".
  - Where they differ: Dropbox Transfer names each transfer and lists it in Sent with its date and its views; Frame.io keeps a feed of what each reader did. The record follows Dropbox Transfer for the form and the list, the closer shape (one thing sent, a lifetime, a count beside it), and takes the comment count from Frame.io, since comments are what this page is sent for.
- **Date:** 2026-10-16

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Create transfer | names the screen where a transfer is made |
| 2 | field | — (the transfer's name, by the edit icon) | names what is sent |
| 3 | other control | Expiration | sets when the link stops working |
| 4 | button | Create transfer | makes the link |
| 5 | field | — (the short URL, Frame.io's Share Visibility) | holds the link to copy |
| 6 | button | Copy link | puts the link on the clipboard |
| 7 | button | Send email | sends the link from Dropbox |
| 8 | heading | Sent | the list of transfers sent |
| 9 | text | Views | the number of views next to each transfer |
| 10 | text | Commented | Frame.io's activity: a reader commented |
| 11 | text | Expired | a transfer past its date |
| 12 | menu item | Delete | deletes the transfer, under more options |
| 13 | button | Delete link | confirms the delete |
| 14 | button | Cancel | backs out of the confirm |

## Steps

1. The writer presses "Send a page…" on the Hand off page. The window opens: For, Expiration, Create link, and under them Sent, the links already made from this document on this device.
2. The writer types who the page is for, picks how long it lasts and presses Create link. The link shows with Copy link beside it, and the new link tops Sent.
3. The writer presses Copy link and sends it their own way.
4. Each time the window opens, every row in Sent reads its views and comments from the server. A link the server no longer has leaves the list.
5. The writer presses Delete on a row. Delete link and Cancel take its place; Delete link removes the row, and the link stops working.

## Sizes, states and gestures

- On a phone the window is the studio's sheet (`a-window-on-a-phone.md`), with the Share window's grouped list; Create link is the bar's act.
- An expired row keeps Delete and loses Copy link: Dropbox's expired transfers "are no longer accessible to anyone with the link".
- While the link is being made the button reads "Creating link…" and does nothing more.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| — | Send a page… | the control on the Hand off page that opens this window, beside Make the folder: the destination's name, one page sent rather than a folder | ADR 0235 §6, the L-2 brief's item 6 |
| 1 | Send a page | the window's title: the studio sends one page, never a set of files | ADR 0235 §6 |
| 2 | For | the reader's page prints "Sent from Katib Studio, for [name].", so the name says who it is for | ADR 0235, L-1's banner (`pageBanner.ts`) |
| 3 | [n] days | the server keeps a page 7, 14, 30 or 90 days, 14 unless changed (`HANDOFF_PAGE_LIMITS`); Dropbox Transfer's list is seven, 30, 60 or 90 days | ADR 0235 §1 |
| 4 | Create link | what is made is a link, the studio's word in Share's Copy link; a transfer is Dropbox's object | ADR 0039 |
| 4 | Creating link… | the studio's busy words for a button whose act takes a moment ("Making it…", "Sending…") | ADR 0047 |
| 5 | [link], as text beside Copy link, wrapping where it must | a field scrolls a long link sideways inside itself, which a phone's window may not do; the words can still be selected | ADR 0247 |
| 7 | — (not offered) | the studio holds no address for the reader; the writer sends the link their own way | ADR 0235 §1 |
| 9, 10, 11 | [when] · [views] · [comments] | one line under the name, as the Share window's rows have it: the expiry, the views and the comments; no downloads, since the page is read, not downloaded | ADR 0235 L-2 |
| 11 | Expires [date] | a live row says its date, as Dropbox shows "the date next to the transfer" | ADR 0235 L-2 |
| 9 | 1 view | the count in a sentence, singular | ADR 0235 L-2 |
| 9 | [n] views | the count in a sentence, plural | ADR 0235 L-2 |
| 10 | 1 comment | the comment count, singular; comment is the studio's word for what a reader leaves | ADR 0019 |
| 10 | [n] comments | the comment count, plural | ADR 0019 |
| 12 | Delete | a button in the row beside Copy link, not under more options: two acts fit the row, as the Share window's rows show theirs | ADR 0235 L-2 |
| 13, 14 | Delete link · Cancel, in place of the row's buttons | the studio's one inline confirm (`useInlineConfirm`), as Leave in Share is confirmed, rather than a dialog | ADR 0046 |
| 4 | The link could not be created. Try again. | a failed Create link says so under the form, as the Share window says its own failed calls under their controls, in its words (`notices-that-pass.md` step 6) | ADR 0237 C-4 |
| 13 | The link could not be deleted. Try again. | the same, under the link's row, for a failed Delete link | ADR 0237 C-4 |
| — | Update | the page as it reads now, sent to the address it has, on the row of a page that is made to be sent again (a sheet to post from, a campaign's posts to approve); a link never moves | ADR 0258 points 14 and 15 |
| — | Updating… | while it is being sent, as Creating link… is | ADR 0258 point 14 |
| — | The page could not be updated. Try again. | the same as a failed Delete link, under the row | ADR 0258 point 14 |
| 9, 10, 11 | [when] · [views] · Updated [when] · [n] posts changed since | the row of such a page: nobody comments on it, and it says when it was last sent and what an Update would take there | ADR 0258 point 14 |
| 6 | Link copied. | Copy link says it worked, in the Share window's notice (`notices-that-pass.md`) | ADR 0237 C-4 |
| 6 | The link could not be copied. | when the browser refuses the clipboard, said under the Copy link that was pressed (`notices-that-pass.md` step 6) | ADR 0237 C-4 |
| 10 | 1 new comment. | when the window opens, the comments readers left come onto the document, and a notice counts them, as Acrobat's shared review says when there are new comments (`journeys/sending-a-page-for-comments.md`) | ADR 0235 L-3 |
| 10 | [n] new comments. | the same, plural | ADR 0235 L-3 |
