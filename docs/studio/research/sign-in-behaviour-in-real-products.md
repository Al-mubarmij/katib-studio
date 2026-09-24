# How real sign-ins behave underneath: codes, one flow, signing out, exports

**Provenance:** Claude Opus 5.5 · subagent · 2026-09-24

**Index summary:** Read while writing the account-setup pattern records (ADR 0237, C-1), this keeps what those sources say about behaviour rather than screens. GOV.UK keeps an old code valid when a new one is sent and treats a code over two hours old as wrong; tldraw.com, a browser editor that works signed out, runs sign-in and sign-up as one flow with the same six-digit code, checks the code at the sixth digit, and clears the work it kept on the device once the person signs out. GitHub, Google and Notion all send a copy of one's data as an emailed link, which GitHub and Notion keep for seven days.

_Method note: read first, `research/INDEX.md` in full, `optional-accounts-and-teams.md`, `sign-in-on-cloudflare.md` and `team-sharing-in-docs-figma-notion.md`. Every page below was downloaded whole and read on 2026-09-24, except Canva's, which refuses a plain download and was read through a fetch tool. tldraw's behaviour comes from its own source code (github.com/tldraw/tldraw, `apps/dotcom/client`), read at the `main` branch. The screens' words went to the pattern records in `../reference/patterns/`; this entry holds only how things work._

## 1. The code

- **GOV.UK Design System, "Confirm a phone number"** (design-system.service.gov.uk/patterns/confirm-a-phone-number/): a code lasts 15 minutes. A code entered after 15 minutes gets "a 'code has expired' error message" and a new code is sent; one sent more than two hours ago gets "an 'incorrect security code' message, even if the code was correct". A new code has its own 15 minutes and "The previous code should remain valid within its original time limit." The field accepts "additional spaces, hyphens and dashes", uses `autocomplete="one-time-code"` and `inputmode="numeric"`, and the pattern asks for "a time delay after 10 incorrect number entries". It also names the domain-bound code format (`@www.example.service.gov.uk #12345` on its own line) that lets a device offer the code for that site only.
- **GOV.UK One Login** (github.com/govuk-one-login/authentication-frontend, English strings): its sign-in service's email code "will expire after one hour", its account service's after 15 minutes. Too many wrong codes: "You need to wait 15 minutes", then a new code; a repeat is a two-hour lockout ("You will not be able to sign in for 2 hours."). Too many requests for a new code: two hours.
- **Auth0 Universal Login** (its default screen text): "Too many failed codes. Wait for some minutes before retrying." and "You have exceeded the allowed number of codes. Please go back and try again."
- Beside the studio's own library defaults in `sign-in-on-cloudflare.md` §1 (Better Auth: five minutes, three tries, a new code each time one is sent again, its `rotate` mode), GOV.UK adds a rule that page does not state either way: the old code stays good when a new one is sent.

## 2. One flow for new and returning people (tldraw.com)

`TlaSignInDialog.tsx`: the email step calls sign-in with the address; when the answer is "not found", it starts a sign-up with the same address and sends the same six-digit email code, so the person sees one screen for both. A new account's terms come after the code ("legal acceptance handled after verification if required", its own comment), in a separate step. The code field keeps digits only, stops at six and submits by itself on the sixth; a wrong code empties the field and shows the server's message, "Invalid code" if there is none. After a new code is sent, Resend waits 30 seconds. Before Google, the page the person is on is saved so that Google's return lands there (`setRedirectOnSignIn`).

## 3. Signing out where the work is kept on the device (tldraw.com)

`menu-items.tsx`, `SignOutMenuItem`: signing out asks nothing. After it, tldraw resets the device's session state but keeps the theme, then deletes the account's data kept on the device, in that order because "an IndexedDB delete waits for every connection to the database to close, and other tabs only drop theirs once Clerk propagates sign-out" (its own comment). A signed-out person's anonymous shared file can turn read-only; its message says to sign in and copy it to one's own files.

## 4. When a product asks for a name

Clerk asks for missing required details on a "continue" step: "Should a user attempt to sign up via Google while a username is a required field, the `continue` step will be necessary" (clerk.com/docs/guides/customizing-clerk/elements/guides/sign-up). tldraw never asks and shows "Account" where the name would be. Slack asks an invited person's full name when they accept the invitation; Canva asks the "preferred account name" between the email and the code.

## 5. Proving it is you before a change

GOV.UK One Login asks for the password again before changing the email address or deleting the account ("We need to make sure it’s you before you can change your email address."). GitHub may ask for the password again when the export's link is opened. Better Auth gates deletion on a fresh session (`sign-in-on-cloudflare.md` §1).

## 6. A copy of one's data

- **GitHub** (docs.github.com, "Requesting an archive of your personal account's data"): a `tar.gz` of the account's metadata, sent as a link to the primary email; the link "expires after seven days" and can be deleted sooner; the file "reflects the data stored at the time you started the data export."
- **Notion** ("Export your Notion content"): the whole workspace as HTML, Markdown or CSV; an emailed link that "will expire after 7 days"; "Exports can take up to 30 hours to process"; with email notices off, the link goes to the in-app inbox.
- **Google** ("How to download your Google data"): the person picks products, then a delivery: an emailed link, or Drive, Dropbox or OneDrive.

## 7. Comment emails

Figma groups comment emails and sends them "every 30 minutes"; Notion emails only when the person is not in the app (unless "Always send email notifications" is on); Linear sends digests timed by urgency, only for notices not yet read in its inbox. Google Docs keeps the choice per document and puts a link to it in every comment email. Figma's two levels of choice are in `team-sharing-in-docs-figma-notion.md` §10.

## What could not be determined this pass

- The words of Slack's, Notion's and Linear's code screens. Page Flows asks for a sign-up before its recordings play ("Sign up to watch the full flow"), and Mobbin shows each screen as a picture with a one-line caption, so the galleries gave one caption's words and no screen's: Whereby's, which calls its screen a "Check your email" page prompting for a six-digit login code (mobbin.com/explore/screens/52510d3e-d2fb-4d14-b215-f8eead00ae12).
- Whether Auth0's default screen puts the email field above or below its social buttons: its screen-text page gives the words, and its pictures could not be read as text.
- Clerk's messages for a wrong or expired code: they come from its server, not from the component's text file.
- The head of Google's account menu in Google's own words; its help says only that the email "shows up for you next to your name and profile photo".
- GitHub's notification settings: every docs address tried returned 404.

## Corrections kept visible

1. `team-sharing-in-docs-figma-notion.md` §10 gave Figma's per-file comment choices ("Everything", "Just mentions and replies", "Nothing") as its per-person ones, from a search summary. Both pages were fetched directly on 2026-09-24 and that paragraph was rewritten with both levels.
