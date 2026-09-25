# The invitation email

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-18, from `../research-2026-09-25-journeys.md` journey 1. The journey it sits on is `journeys/invited-by-email.md`. The server's strings are not read by `precedents.test.ts` (ADR 0237 §3 sees the studio's surfaces only), so `apps/share/src/sharingEmails.ts` cites this record in its head instead._

- **Pattern:** The email a person gets when someone shares an item with them by email: the sharer's message, if they wrote one, and one control that opens the item.
- **Sources:** seven, each read on the date below. Google Docs, the primary product (ADR 0236 §1), gives the sharer's side and the email's one control; Figma, Slack, Notion and Dropbox each name the email and its control; no first-party page of Google, Figma, Notion or Dropbox gives the email's other words (its subject, its heading, how it names the sharer and the item), and the one secondary source that shows Google's email, TechCrunch in 2012, describes it only as "a more streamlined email design". The record follows Docs, and gives the control Docs' word, which Figma's words hold too.
  - Google Docs Editors Help, "Share files from Google Drive": https://support.google.com/docs/answer/2494822 ("When you share your file, each email address gets an email. Optional: Add a message to your notification email. If you don't want to notify people, uncheck the box.")
  - Google Drive Help, "Share documents with visitors": https://support.google.com/drive/answer/9195194 ("In your email inbox, open the invitation email from your contact."; "Select Open.")
  - Figma Learn, "Share files and prototypes": https://help.figma.com/hc/en-us/articles/360040531773, and "Accept invitations": https://help.figma.com/hc/en-us/articles/1500008023902 ("Invitees get both an email and a notification in the file browser."; "Use the Open in Figma button to accept the invitation and open the file.")
  - Slack Help, "Join a Slack workspace": https://slack.com/help/articles/212675257 ("Check your inbox for an email invitation from Slack."; "Click Join Now.")
  - Notion Help, "Add members, admins, guests & groups": https://www.notion.com/help/add-members-admins-guests-and-groups ("Once you've invited someone to your page as a guest, they'll receive an email with a link to the page.")
  - Dropbox Help, "How to join a shared folder": https://help.dropbox.com/share/add-shared-folder ("When you're invited to a shared Dropbox file or folder, you will receive a notification on dropbox.com, in the Dropbox apps, and by email."; "Click the invitation link that you received.")
  - TechCrunch, 2012-10-16, on Google's redesigned share email: https://techcrunch.com/2012/10/16/google-streamlines-the-email-you-get-when-someone-shares-a-google-drive-document-with-you/ ("a more streamlined email design"; no words of the email)
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | [message] | The sharer's message, shown only when they wrote one (Docs: "Optional: Add a message to your notification email."). |
| 2 | button | Open | Opens the item (Docs: "Select Open."; Figma "Open in Figma"; Slack "Join Now"; Notion and Dropbox a link). What it does next is the journey's, `journeys/invited-by-email.md`. |

## Steps

1. The sharer shares with the box to notify people ticked. Each address gets an email (Docs). With it unticked, none goes (Docs: "If you don't want to notify people, uncheck the box.").
2. The person opens the email in their inbox and presses Open (row 2). Figma also shows the invitation in its file browser; the studio has no such list.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| — | Katib Studio | The sender's name. No source gives Google's, Figma's or Slack's | ADR 0236 §1 point 10 ("Email carries the invitation"); the checkpoint of 2026-09-23, screen 5, which the owner corrected none of |
| — | [Name] shared a project with you | The subject. An email needs one and no first-party page gives its words; it says who shared and what, the sharer named by their address when they have given no name (`shownName`) | ADR 0236 §6, the checkpoint of 2026-09-23, screen 5 |
| — | [Name] shared a project with you. [project] | The subject again as the email's first line, then the project's name in large type; no source gives words for either. Row 1 follows them, the sharer's own text; the Share dialog calls it a note ("Add a note"), since "message" is the campaign's own word, which is that dialog's Difference, not this email's | ADR 0236 §6, the checkpoint of 2026-09-23, screen 5; ADR 0039, ADR 0158 |
| 2 | Open: [link] | The plain-text part of the email, for a mail program that shows no HTML; the button's word is the record's. Its link is the magic link that signs the invited address in and opens the project | ADR 0236 row S-18 |
| — | شارك [Name] مشروعًا معك, فتح | The email in Arabic when the sharer's studio asks for it, awaiting the owner's native check | ADR 0101; ADR 0236 row S-5 |
