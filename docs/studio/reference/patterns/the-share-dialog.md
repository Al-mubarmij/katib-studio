# The share dialog

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-16, from Google's own help pages and the S-1 grounding's part A (`../shared-projects-grounding-2026-09-23.md` §1, §2 and §8), which read the same pages on 2026-09-23. Its requests are `a-waiting-access-request.md`, its ownership transfer `transferring-ownership.md`, and Leave `leaving-a-shared-item.md`._

- **Pattern:** The owner or an editor opens Share on the open file. They add people by email at a role, choose whether those people are emailed and with what words, see everyone with access and change or remove each one's role, set who else can open the file by its link, copy the link, and close the dialog.
- **Sources:** four Google help pages, the dialog the studio copies, as ADR 0236 §1 point 2 names it. Figma's and Notion's dialogs have the same parts in other words (the grounding's part A §1); the record follows Docs. Docs' help gives the invite field no words of its own, only steps ("Enter a recipient."; "Enter the email address you want to share with."); Figma's field reads "Enter email addresses or user group names". The 2026-10-16 read of the first page names the box to untick only as a step ("If you don't want to notify people, uncheck the box."); the grounding of 2026-09-23 read its label as "Notify people", and the record keeps that.
  - Google Docs Editors Help, "Share files from Google Drive": https://support.google.com/docs/answer/2494822 ("Enter a recipient."; "Decide how people can use your file. Select one: Viewer, Commenter, Editor"; "When you share your file, each email address gets an email."; "Optional: Add a message to your notification email."; "If you don't want to notify people, uncheck the box."; "Click Send."; 'Under "General access", click the Down arrow.'; "Restricted: Only people with access can open the file."; "Anyone with the link: Anyone who has the link can use your file, without signing in to their Google Account."; "Click Copy link."; "Click Done."; 'next to "People with access"')
  - Google Docs Editors Help, "Learn more about access to Google files": https://support.google.com/docs/answer/16722399 (the three roles and what each may do; Viewers and Commenters "can't directly share the file with others")
  - Google Docs Editors Help, "Stop, limit, or change sharing": https://support.google.com/docs/answer/2494893 (from "People with access", the down-arrow next to a person's name offers "Remove access")
  - Figma Learn, "Share files and prototypes": https://help.figma.com/hc/en-us/articles/360040531773-Share-files-and-prototypes ("Enter email addresses or user group names"), as the grounding read it
- **Date:** 2026-10-16

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | — | The invite field at the top: one or more email addresses (Docs: "Enter a recipient."). |
| 2 | other control | — | The role for the people being added, beside the field (Docs). |
| 3 | menu item | Viewer | Can open the file, but not change it or comment (Docs). |
| 4 | menu item | Commenter | Can comment and suggest, not change the text (Docs). |
| 5 | menu item | Editor | Can change the file and share it (Docs). |
| 6 | toggle | Notify people | Ticked, each address gets an email (Docs: "each email address gets an email"; "uncheck the box" not to). |
| 7 | field | — | The words that go in that email (Docs: "Optional: Add a message to your notification email."). |
| 8 | button | Send | Adds the people at the role and sends the emails (Docs). |
| 9 | heading | People with access | Everyone who has the file, each with their role (Docs). |
| 10 | text | Owner | The owner's role on their row; it cannot be changed there (Docs: "an editor can't change the owner"; the grounding's part A §2). |
| 11 | menu item | Remove access | In the role menu next to a person's name; ends their access (Docs). |
| 12 | heading | General access | Who else can open the file by its link (Docs). |
| 13 | menu item | Restricted | Only the people listed can open it (Docs). |
| 14 | text | Only people with access can open the file. | Under row 13 (Docs). |
| 15 | menu item | Anyone with the link | Anyone who has the link can open it, at the role beside it (Docs). |
| 16 | text | Anyone who has the link can use your file. | Under row 15; Docs' sentence goes on "without signing in to their Google Account." |
| 17 | button | Copy link | Copies the file's link (Docs). |
| 18 | button | Done | Closes the dialog (Docs). |

## Steps

1. The person presses Share. The dialog shows the invite field (row 1), People with access (rows 9 to 11), General access (rows 12 to 16), Copy link and Done (rows 17 and 18). A Viewer or a Commenter sees the people and general access and changes neither (Docs).
2. They type an address. The field gains its role (rows 2 to 5), Notify people (row 6) and, while it is ticked, the field for the email's words (row 7). Send (row 8) adds them, and they appear under People with access.
3. Next to a person's name, the role menu changes their role or holds Remove access (row 11).
4. Under General access they pick Restricted or Anyone with the link, and for the link a role (rows 12 to 16).
5. Copy link copies the link; Done closes the dialog.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Add people by email | A field needs a name a screen reader reads and a person sees before typing (WCAG 3.3.2; ADR 0046). Docs' help gives the field no words of its own ("Enter a recipient." is a step), and Figma's names user groups, which the studio has none of; the words are the field's job, in the studio's | ADR 0236 S-16, named open in the unit's report |
| 2 | Role | Row 2's select, named for a screen reader (ADR 0046); not shown | ADR 0236 S-16 |
| 7 | Add a note | "Message" is the campaign's Format in this studio (ADR 0158, `vocabulary.test.ts`); "note" is Docs' own word for what goes with a request (`a-waiting-access-request.md` row 3) | ADR 0158 |
| 8 | Sending… | Send, greyed, while the people are added | ADR 0236 S-5 |
| 2 | Cancel | The invite view's way back to the dialog's first view with nothing sent, beside Send (ADR 0236 row T1's two views) | ADR 0236 T1 |
| 9 | [name] (you) | The person's own row, so they find it to change or leave it (`leaving-a-shared-item.md` row 1) | ADR 0236 S-12 |
| 9 | Invited | An address with no account yet, waiting for its first sign-in, on its own row with its role (`journeys/invited-by-email.md`); no source shows the words | ADR 0236 S-5 |
| 9 | Role for [name] | A person's role menu, named for a screen reader (ADR 0046); not shown | ADR 0236 S-5 |
| 14 | Only people with access can open the project. | "Project" for "file": the studio shares a project | ADR 0154 |
| 16 | Anyone who has the link can use your project. | "Project" for "file". Docs' "without signing in to their Google Account" is left out: someone at the studio's link with no account reads, but signs in to comment or to ask for access (`a-link-visitor-without-an-account.md` rows 9 and step 6) | ADR 0236 S-13 |
| 15 | Role for anyone with the link | Row 15's role select, named for a screen reader (ADR 0046); not shown | ADR 0236 S-5 |
| 17 | Link copied. | Copy link says it worked, in the studio's passing notice (`notices-that-pass.md`) | ADR 0237 C-4 |
| 17 | The link could not be copied. | When the browser refuses the clipboard, said under the dialog's buttons, where Copy link is (`notices-that-pass.md` step 6) | ADR 0237 C-4 |
