# Invited by email

_A journey record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-18, from `../../research-2026-09-25-journeys.md` journey 1. Every quotation is copied from the page named in Sources, as the pass read it on the date below._

- **Journey:** Someone shared a project with this person by email; they open the email and reach the project.
- **Who walks it:** the invitee: every member of every shared project, once each, and again on each new device (the pass's ranking, row 1).
- **Primary product:** Google Docs, the primary product of ADR 0236 §1, for the email and its one control ("Select Open.") and for the path after a link that can no longer sign anyone in (its visitor path, whose visitor never types their address because the invitation's link carries it: the pass, journey 1, 1d). Where Docs' Open meets Google's own sign-in, the studio has no account of its own to send the person to, so the path takes Slack's: the invitation's link admits by itself ("Click Join Now."). Better Auth 1.7.5, the studio's sign-in library, ships that link as its magic-link plugin.
- **Cross-checks:** Figma, Notion, Dropbox, Slack; Better Auth's magic-link and email-code plugins.
- **Sources:** each read on the date below.
  - Google Docs Editors Help, "Share files from Google Drive": https://support.google.com/docs/answer/2494822 ("When you share your file, each email address gets an email. Optional: Add a message to your notification email. If you don't want to notify people, uncheck the box.")
  - Google Docs Editors Help, "Learn more about access to Google files": https://support.google.com/docs/answer/16722399 ("To access files that aren't public, you need to sign in or learn how to create a Google Account."; "Make sure you're signed in to the account the file is shared with.")
  - Google Drive Help, "Share documents with visitors": https://support.google.com/drive/answer/9195194 (the visitor's seven steps; "Visitors can edit, comment on, or view your document for 7 days after they verify their email address. If they must collaborate longer, they can use the link from the original sharing email to verify their identity again.")
  - Google Drive Help, "Share files with non-Google Accounts": https://support.google.com/drive/answer/6033939 ("If the person doesn't have a Google Account, they'll need to sign up for one before you can share the file.")
  - Google Workspace Admin Help, "Allow sharing to non-Google users with visitor sharing": https://knowledge.workspace.google.com/admin/drive/allow-sharing-to-non-google-users-with-visitor-sharing ("Visitors get an email invitation to collaborate and a PIN to verify their identity."; "Visitors can't access files on mobile or in downloaded clients, such as Google Drive for desktop.")
  - Figma Learn, "Share files and prototypes": https://help.figma.com/hc/en-us/articles/360040531773, and "Accept invitations": https://help.figma.com/hc/en-us/articles/1500008023902 ("Invitees get both an email and a notification in the file browser."; "Use the Open in Figma button to accept the invitation and open the file."; "You need to have a Figma account to accept a file, team, or organization invitation.")
  - Notion Help, "Add members, admins, guests & groups": https://www.notion.com/help/add-members-admins-guests-and-groups ("Once you've invited someone to your page as a guest, they'll receive an email with a link to the page."; "To access your page, your guest will need their own Notion account.")
  - Dropbox Help, "How to join a shared folder": https://help.dropbox.com/share/add-shared-folder ("You need a Dropbox account and a verified email address to accept a shared folder invite."; "Click the invitation link that you received.")
  - Slack Help, "Join a Slack workspace": https://slack.com/help/articles/212675257 ("Check your inbox for an email invitation from Slack."; "Click Join Now."; "Enter your full name, then click Continue."), and "Manage pending invitations and invite links for your workspace": https://slack.com/help/articles/360060363633 ("Invitations and invite links will expire after 30 days.")
  - Better Auth, "Magic link": https://better-auth.com/docs/plugins/magic-link ("Magic link or email link is a way to authenticate users without a password."; tokens are "consumed atomically on the first attempt"; `newUserCallbackURL` is "URL to redirect after new user signup")
  - The corpus, `research/handing-work-to-a-second-person.md` §6, from the W3C TAG's capability-URL note: "A link is a bearer credential."
- **Date:** 2026-09-25

## The path

_Every invitee, with an account or without one, signed in on this device or not, and someone whose request for access was approved, who gets the same email. The Open is Better Auth's magic link, minted for the invited address with the project's link as where it lands (`apps/share/src/sharingRoutes.ts`, `invite` and `approve`)._

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | inbox | opens the invitation | the invitation email | `../the-invitation-email.md` | "In your email inbox, open the invitation email from your contact." (Google) |
| 2 | inbox | presses Open; the link signs them in as the invited address, and makes the account if there is none | the email's one control | `../the-invitation-email.md` | "Select Open." (Google); "Click Join Now." (Slack) |
| 3 | app | works in the project | the project, on its document | — | "Use the Open in Figma button to accept the invitation and open the file." (Figma) |

**Counts:** 3 steps · 1 email · 0 typed fields.

## Variants

1. **No account.** Same as the path: 3 steps, 1 email, 0 typed. The Open makes the account, as Slack's Join Now does, and asks no name, as Google's visitor is never asked one (`../first-time-name.md`); the account shows its address until the person names it in Manage account (`../account-menu.md` row 4, `../account-settings.md`). Docs: "If the person doesn't have a Google Account, they'll need to sign up for one before you can share the file."; Notion: "To access your page, your guest will need their own Notion account."
2. **An account, signed out on this device.** Same as the path: 3 steps, 1 email, 0 typed. Docs' Open meets Google's own sign-in first ("To access files that aren't public, you need to sign in or learn how to create a Google Account."): 4 steps, 1 email.
3. **Signed in on this device.** Same as the path: 3 steps, 1 email, 0 typed, as Docs' own ("Select Open." and the document).
4. **On a phone.** The Open signs the person in on the phone, and the studio shows one line: "Katib Studio needs a bigger screen." (ADR 0150's wall, `apps/studio/src/app/SmallScreenGate.tsx`). 2 steps, 1 email, 0 typed, and no project. The link is then used: opened again on a computer, it lands on the code step (variant 6). Docs opens on a phone; its visitor does not: "Visitors can't access files on mobile or in downloaded clients, such as Google Drive for desktop."
5. **Forwarded to someone else.** A link never used signs its holder in as the invited address, once (Differences, the trade). A link already used signs nobody in: the studio sends a code to the invited address and opens the code step for it (`../sign-in-with-an-emailed-code.md` rows 9 to 15), so only the invited inbox gets in, as Google's PIN does. The holder, signed in as themselves, meets "You need access" instead (`../access-ended.md`): "Make sure you're signed in to the account the file is shared with."
6. **Opened long after.** The link lasts 30 days, Slack's number ("Invitations and invite links will expire after 30 days."). After that, or once it is used, the Open lands on the code step for the invited address, Google's visitor path ("they can use the link from the original sharing email to verify their identity again."): (1) the invitation email; (2) Open; (3) "Check your email", the address shown; (4) the code email, "In your email inbox, open the verification code email from Google."; (5) the code typed, "In the box provided, enter the verification code.", and Continue; (6) the project. 6 steps, 2 emails, 1 typed, against the visitor's 7 steps, 2 emails, 1 typed. The invitation itself does not end: a code signs the invited address in, and its first sign-in claims it.

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 2 | Open signs the invitee in, and makes the account for an address that has none | Docs' Open meets Google's own sign-in (variant 2); the studio has no account of its own to send the person to, so the link is the proof of the address, as Slack's is ("Click Join Now."). Before S-18 the Open asked for the address the email was sent to, sent a second email with a code and, for a new account, asked a name: 7 or 8 steps and 2 emails | the owner, 2026-09-25: "don't patch and don't invent you ground things end to end"; ADR 0236 row S-18 |
| 2, forwarded | A link never used signs whoever opens it in as the invited address, once | The trade the precedents split on. Slack's link admits by itself, and the corpus's warning holds for it: "A link is a bearer credential." Google refuses it, sending a PIN to the invited address, and pays a second email for every visitor. The studio takes Slack's side for the first use only, bounded by the link's single use and its 30 days, and Google's side for every use after it (variant 5). Opened in a browser signed in as someone else, the link signs the invited address in instead | ADR 0236 row S-18 |
| 2, used or out of date | The code step for the invited address, the code sent as the page opens, never the address field | Google's visitor path, steps 3 to 7 ("In your email inbox, open the verification code email from Google." to "Select Next."), whose visitor never types their address because the invitation's link carries it | ADR 0236 row S-18; the pass, journey 1, "The path the studio should take" step 4 |
| 2 | No name step | Google's visitor is never asked a name, and Google sign-in carries one; Slack asks it at Join Now ("Enter your full name, then click Continue."). The studio follows Docs | ADR 0236 row S-18 ("no name asked at the door") |
| 2 | The link lasts 30 days | Slack's "Invitations and invite links will expire after 30 days."; Docs states no end for a named grant, and its visitor's verification lasts 7 days | ADR 0236 row S-18 |
| 3, on a phone | The phone wall, with the link used up by the phone | While the wall stands no phone reaches the editor (ADR 0236, Stated limits); the email promises no phone | ADR 0150 |
