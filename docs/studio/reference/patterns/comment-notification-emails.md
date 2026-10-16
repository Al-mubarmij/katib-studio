# Comment notification emails

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-15._

- **Pattern:** The email a person gets when someone comments on a shared file, replies in a thread they are in, or mentions them: who and where, the passage the comment is on, the comment, and a way to reply or open the file at the comment; several at once grouped into one.
- **Sources:** nine published pages, read on the date below. The one first-party screen of a whole comment email found is Google's, in its Workspace Updates post of March 2019 (an animation of the email in Gmail, read frame by frame); the record's Elements follow it. Microsoft's help shows its email for a mention, which gives the only heading for a mention the sources show (row 4). Figma, Notion and Linear describe their emails in words only. The sources agree on what an email holds: a preview of the place commented on, the comment, and a link to it in the file (Google, Microsoft; Figma "the details of your comment and a preview of the design"). They differ on grouping: Figma groups comment emails "every 30 minutes"; Notion and Linear send an email only when the in-app notice has gone unseen; Google keeps one email per comment thread up to date in Gmail; Microsoft puts several mentions in one email. The record follows Figma: Notion's and Linear's rule rests on an in-app inbox, which the studio does not have, Google's on Gmail's dynamic email, and Microsoft's covers only mentions; ADR 0236 names Figma's as well.
  - Google Workspace Updates, "Dynamic email in Gmail (beta)" (2019-03-26): https://workspaceupdates.googleblog.com/2019/03/dynamic-email-in-gmail-beta.html, and its animation of a Google Docs comment email: https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjFw7hb-_zGj49Iwn2EhUBV58Kq_0DqQ0pjTi9FCqdcBvgFpJ18Bo2103Qa0q6J7HqCoRI9fv-wbzy6rPXalxcXzLzzhmPL6i-v8sMnsbckM5v3vXJyChr0okaCDZ94zU-GYHl5B1JmWSU/s1600/Dynamic-Mail_Docs.gif (the sender, the subject, the heading, the passage, the comment, "New", "Reply", "Resolve", "Open", "Marked as resolved")
  - Google Workspace Updates, "Dynamic email in Gmail becoming generally available on July 2, 2019": https://workspaceupdates.googleblog.com/2019/06/dynamic-email-in-gmail-becoming-GA.html ("Instead of receiving individual email notifications when someone mentions you in a comment, now, you'll see an up-to-date thread in Gmail where you can easily reply or resolve the comment, right from within the message.")
  - Google Workspace Updates, "New owners receive all notifications in Google Docs, Sheets, and Slides" (2015-08-10): https://workspaceupdates.googleblog.com/2015/08/new-owners-receive-all-notifications-in.html (the owner "receives an email notification when anyone adds a comment to the file, even if the owner's name isn't explicitly added to the comment")
  - Google Docs Editors Help, "Use comments, action items & emoji reactions": https://support.google.com/docs/answer/65129 ("They will receive an email notification with your comment."; "You can also reply to or close comments directly from your email."), and "Manage your notifications": https://support.google.com/docs/answer/91588 ("When you receive an email notification for comments, click Notification settings within the email.")
  - Microsoft Support, "Use @mention in comments to tag someone for feedback": https://support.microsoft.com/en-us/word/use-mention-in-comments-to-tag-someone-for-feedback, and its screen of the email: https://support.microsoft.com/en-us/word/media/screenshot-of-a-comment-email-notification-001.png ("[Name] mentioned you", "Add a comment", "Go to comment"; "a link that takes you to the comment in the file"; "If you're mentioned more than once, you may receive multiple mention links in a single email."; "the original document creator and any participants in a comment thread are notified whenever someone creates or updates a comment thread")
  - Figma Learn, "Manage your notification preferences": https://help.figma.com/hc/en-us/articles/360039813234-Manage-your-notification-preferences ("Notifications from comments are grouped and sent every 30 minutes."), "Adjust comment notification settings": https://help.figma.com/hc/en-us/articles/360041547813 (who gets which by default), and "Comment on files": https://help.figma.com/hc/en-us/articles/360041068574 ("Figma will send an email to the collaborator with the details of your comment and a preview of the design.")
  - Notion Help, "Notification settings": https://www.notion.com/help/notification-settings ("Email notifications are sent if you don't have Notion open at the time of the notification, or if you have mobile notifications turned off and you haven't seen a notification within five minutes."; "Always send email notifications")
  - Linear Docs, "Notifications": https://linear.app/docs/notifications ("Email digests send with time delays based on urgency, and are only sent if you haven't already read the Linear inbox notification."; "email digest or immediate delivery")
  - Figma Forum, "Why can't you include the comments in the new comments email notification" (a user's post of March 2025, read 2026-10-16 for S-15): https://forum.figma.com/suggest-a-feature-11/why-can-t-you-include-the-comments-in-the-new-comments-email-notification-38638 (Figma's grouped email as the user quotes it: the subject "2 new comments in [file]", the line "2 new comments from [name]", and "View in Figma"; the post asks for the comments' text, which that email leaves out)
- **Date:** 2026-09-25; the Figma Forum source added 2026-10-16

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | [name] (Google Docs) | The sender: the person who commented, then the product (Google; from the address comments-noreply@docs.google.com). |
| 2 | text | [file name] - [comment] | The subject: the file's name, a dash, and the comment's first words, each shortened with "..." when long (Google). |
| 3 | heading | [name] added a comment to [file name] | The email's first line, the file's name in blue as a link (Google). |
| 4 | heading | [name] mentioned you | The first line of an email about a mention, under the file's name (Microsoft). No source shows Google's line for a mention or anyone's for a reply. |
| 5 | other control | [file name] | A chip with the file's icon and name (Google). |
| 6 | other control | — | The passage: the file's text around the comment, with the words it is on highlighted (Google; Microsoft "a preview of the text and comment thread"). |
| 7 | text | [name] | The comment's author, with their picture (Google). |
| 8 | text | New | Beside the name on each new comment or reply (Google). |
| 9 | text | [comment] | The comment's text; a later reply in the thread shows under it, with its own name (Google). |
| 10 | field | Reply | Under the thread, for a reply written in the email (Google, in Gmail). |
| 11 | button | Reply | Sends row 10's reply to the thread in the file; greyed while row 10 is empty (Google). Microsoft: "Add a comment". |
| 12 | button | Resolve | Resolves the comment from the email (Google). |
| 13 | link | Open | Opens the file (Google). Microsoft's "Go to comment" opens it at the comment: "a link that takes you to the comment in the file". |
| 14 | text | Marked as resolved | In the thread, under the name of whoever resolved the comment; row 12 then goes (Google). |
| 15 | link | Notification settings | In the email: opens the choice of comment emails (Google's help; `notification-settings.md`). |

## Steps

1. Someone posts a comment. The file's owner is emailed about every new comment by default (Google's post of 2015; Figma), and so is anyone who chose All comments (`notification-settings.md`). Figma also sends every new comment on a file to anyone who "leave[s] two or more comments" on it; Microsoft notifies "the original document creator and any participants in a comment thread" whenever a thread is created or updated.
2. Someone replies in a thread. Everyone in the thread is emailed, unless they chose None (Google "threads involving you"; Figma "replies or reacts to threads you've created or participated in"; Microsoft, above).
3. Someone mentions a person in a comment. That person is emailed with the comment (Google: "They will receive an email notification with your comment."). Figma sends a mention email even to someone who chose Nothing.
4. Google's email holds rows 1 to 3 and 5 to 13 in that order, and row 15, whose place the screen does not show; row 14 appears once the comment is resolved. For a mention, Microsoft's opens with the file's name and row 4, and ends with "Add a comment" and "Go to comment".
5. Several notices come close together. Figma groups them and sends them "every 30 minutes". Notion sends an email only when Notion is not open or a notice has gone unseen for five minutes; Linear sends a digest "with time delays based on urgency" and only for what the person has not read, or each at once if they choose "immediate delivery". Google, in Gmail, keeps one email per thread up to date instead of sending one per mention. Microsoft puts several mentions in one email. The record follows Figma.
6. The person writes in row 10 and presses row 11: the reply lands in the file's thread and shows in the email under row 9, marked New. Row 12 resolves the comment and row 14 shows. Row 13 opens the file.
7. The person presses row 15: the choice of comment emails opens (`notification-settings.md`).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | [name] (Katib Studio); Katib Studio for an email of several | Google's sender is the person who wrote the one comment; Figma's grouped email comes from the product | ADR 0236 S-15 |
| 2 | [project] - [comment]; [N] new comments in [project] for an email of several | Several in one email take Figma's subject (the Figma Forum source). Each part is cut at 50 characters, the studio's measure: the record gives none | ADR 0236 S-15 |
| 3 | [name] added a comment to [project]; [N] new comments from [name] for an email of several, or in [project] when several people wrote them | Figma's grouped line, from the same source; no source shows a line for a reply, so a reply alone comes in Figma's form as 1 new comment | ADR 0236 S-15 |
| 5 | The project's name as a link, no icon | The studio's emails carry no images | ADR 0236 S-15 |
| 6 | «...» in Arabic | The studio's Arabic quotes with «» | ADR 0236 S-15 |
| 10, 11, 12, 14 | Reply opens the studio at the comment's Reply field; no Resolve in the email | Google's are Gmail's dynamic email, which needs a sender registered with Google; the studio sends through Cloudflare's Email Service | ADR 0236 S-15 |
| Step 1 | The owner gets Comments for you until they choose | The studio keeps one choice per person, not per file (`notification-settings.md`), so there is no owner's default per project | ADR 0236 S-15 |
| Step 5 | One email per reader per project, 30 minutes after the first comment | Figma's, as the record follows | ADR 0236 S-15 |
| 2, 3, 6, 9 | [name] suggested edits in [project], and in place of the passage and the comment the line the suggestion's card shows (`suggesting-edits.md` rows 20 to 22): Replace: “[old text]” with “[new text]”, Add: “[text]” or Delete: “[text]”; in Arabic «اقترح [name] تعديلات في [project]», «استبدال: «[old text]» بـ «[new text]»», «إضافة: «[text]»», «حذف: «[text]»» | Docs emails the owner about a person's suggestions (`suggesting-mode-grounding-2026-10-16.md` A.9) and no source shows the email's words; it takes the comment email's form and the card's words. Its subject is row 2's, with the card's line for the comment. It goes to the owner unless they chose None, and to everyone who chose All comments | ADR 0236 S-17 |
