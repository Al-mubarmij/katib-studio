# Every journey, end to end, against the precedent's whole journey

**Provenance:** Claude Fable 5.1 · subagent · 2026-09-25

Read-only grounding for the brief `journeys-brief-2026-09-25.md`. Nothing in the repository was changed. Every word in quotation marks is copied from the source named beside it; where a source gives no words, it says "no words given"; where a page could not be reached, it says so.

## What was read

- ADR 0236 and ADR 0237 whole; `reference/patterns/TEMPLATE.md` and the 27 pattern records, of which 17 were read whole (sign-in with an emailed code, with Google, when an app works signed out; first-time name; account menu; a link visitor without an account; a waiting access request; access ended; comment notification emails; a shared item in the file list; transferring ownership; leaving a shared item; deleting a shared item; deleting an account that owns shared items; notification settings; a problem with the service; mentioning someone without access).
- `research/INDEX.md` whole, then `research/team-sharing-in-docs-figma-notion.md`, `research/sign-in-behaviour-in-real-products.md`, `research/handing-work-to-a-second-person.md`, `research/a-link-that-lets-a-guest-work.md`, and the lines of `research/sign-in-on-cloudflare.md` on invitations; the grounding `reference/shared-projects-grounding-2026-09-23.md` part A §3 and §4 by search.
- The studio: `apps/studio/src/pages/account/{SignInWindow,EmailCodeStep,AccountWindow}.tsx`, `features/account/{accountClient.ts,react/useAccountState.ts,react/AccountCorner.tsx}`, `features/sharing/react/{useProjectLink,useOpenSharedProject,useSharedProjects,ShareButton}.ts(x)`, `pages/share/{ShareWindow,NoAccessWindow}.tsx`, `pages/share/useSharedProjectActions.ts`, `app/AppShell.tsx` (the sign-in and share wiring), `pages/library/{LibraryPage,SharedProjectCard}.tsx`, `pages/editor/{InspectorTab,CommentReplies,MentionField,EditorPage}.tsx` (the comment surfaces), `app/SmallScreenGate.tsx`, `packages/packs/src/registry.ts`, `apps/web/src/pages/en/index.astro`, `apps/web/src/i18n/ui.ts`.
- The server: `apps/share/src/{auth,signInCodeEmail,sharingEmails,sharingRoutes,projectsStore,commentNotices,commentNoticeMailer,pageBanner,pagesRoutes}.ts`, `apps/share/src/client/comments.ts`; `apps/share/node_modules/better-auth/package.json` (1.7.5) and its `dist/plugins/` folder (the plugins installed).
- Pages read on 2026-09-25, each by a fetch of its own address: Google Docs Editors Help "Share files from Google Drive" (support.google.com/docs/answer/2494822), "Learn more about access to Google files" (support.google.com/docs/answer/16722399), "Can't edit a file" (support.google.com/docs/answer/6239515), "How to use Google Docs" (support.google.com/docs/answer/7068618); Google Drive Help "Share documents with visitors" (support.google.com/drive/answer/9195194), "Share files with non-Google Accounts" (support.google.com/drive/answer/6033939), "Find files shared with you in Drive" (support.google.com/drive/answer/2375057), "Get Google Drive notifications" (support.google.com/drive/answer/6318501); Google Workspace Admin Help "Allow sharing to non-Google users with visitor sharing" (knowledge.workspace.google.com/admin/drive/allow-sharing-to-non-google-users-with-visitor-sharing); Figma Learn "Accept invitations" (help.figma.com/hc/en-us/articles/1500008023902), "Share files and prototypes" (…/360040531773), "Manage public link sharing and open sessions" (…/5726756336791), "Restrict or prevent guest access" (…/4410793238167); Notion Help "Add members, admins, guests & groups" (notion.com/help/add-members-admins-guests-and-groups), "Sharing & permissions" (notion.com/help/sharing-and-permissions), "Log in & out" (notion.com/help/log-in-and-out); Dropbox Help "How to join a shared folder" (help.dropbox.com/share/add-shared-folder), "How to share files or folders in Dropbox" (help.dropbox.com/share/share-file-or-folder); Slack Help "Join a Slack workspace" (slack.com/help/articles/212675257), "Sign in to Slack" (slack.com/help/articles/212681477), "Manage pending invitations and invite links for your workspace" (slack.com/help/articles/360060363633); Better Auth docs "Magic link" (better-auth.com/docs/plugins/magic-link), "Email OTP" (better-auth.com/docs/plugins/email-otp), "One-Time Token" (better-auth.com/docs/plugins/one-time-token), "Session management" (better-auth.com/docs/concepts/session-management); TechCrunch, 2012-10-16, on Google's redesigned share email (techcrunch.com/2012/10/16/google-streamlines-the-email-you-get-when-someone-shares-a-google-drive-document-with-you/).
- Not reached: support.google.com/drive/answer/9873284 and support.google.com/a/answer/9855610 (404 and a redirect; the visitor-sharing content was found at the two addresses above instead); help.dropbox.com/share/share-folders and help.dropbox.com/share/join-shared-folder (404; the two Dropbox pages above were found by search instead). Not found on any first-party page, this pass and the passes of 2026-09-23 and 2026-09-24: the words of Google's, Figma's, Notion's and Dropbox's invitation emails. The one secondary source that shows Google's share email (TechCrunch 2012) describes it only as "a more streamlined email design" and gives no words.

## How the counts are made

A step is one thing the person does (press, type, read a screen). An email is one message that reaches their inbox. "Typed" counts the fields they must fill. Every count starts at the invitation email already in the inbox and ends at the work.

---

## Journey 1. Invited by email

### The precedent's path

**Google Docs, the primary product (ADR 0236 §1).**

The sharer's side, from "Share files from Google Drive" (support.google.com/docs/answer/2494822, read 2026-09-25): "When you share your file, each email address gets an email. Optional: Add a message to your notification email. If you don't want to notify people, uncheck the box." The email's body: no words given on any Google page (see What was read). Its one control is named on the visitor page below: "Select Open."

1a. **Has a Google account and is signed in on this device.** (1) Opens the email. (2) "Select Open." (3) The document opens. Nothing else is asked. — 3 steps, 1 email, 0 typed.

1b. **Has a Google account, signed out on this device.** (1) Opens the email. (2) "Select Open." (3) Google's own sign-in: "To access files that aren't public, you need to sign in or learn how to create a Google Account." and "Make sure you're signed in to the account the file is shared with." (support.google.com/docs/answer/16722399, read 2026-09-25). Google's sign-in is its account's own (a password or a passkey), not a code for this file. (4) The document opens. — 4 steps, 1 email, Google's own fields.

1c. **No Google account, personal sharing.** Google does not let the file reach them at all: "If the person doesn't have a Google Account, they'll need to sign up for one before you can share the file." and "To help them sign up, send them this link: https://accounts.google.com/signupwithoutgmail" (support.google.com/drive/answer/6033939, read 2026-09-25). The same page: "Alternatively, files can be shared with non-Google accounts using visitor sharing."

1d. **No Google account, visitor sharing (Google Workspace).** "Visitors get an email invitation to collaborate and a PIN to verify their identity." (knowledge.workspace.google.com, admin page above, read 2026-09-25). The visitor's steps, in Google's words (support.google.com/drive/answer/9195194, "Collaborate on Drive files as a visitor", read 2026-09-25):
   1. "In your email inbox, open the invitation email from your contact."
   2. "Select Open."
   3. "In your email inbox, open the verification code email from Google."
   4. "Copy the verification code."
   5. "Return to the 'Verification' browser tab."
   6. "In the box provided, enter the verification code."
   7. "Select Next."
   Then the document. No name is asked; no account is made. How long it holds: "Visitors can edit, comment on, or view your document for 7 days after they verify their email address. If they must collaborate longer, they can use the link from the original sharing email to verify their identity again." What the code looks like (its digits): not found. Limits: "Visitors can't access files on mobile or in downloaded clients, such as Google Drive for desktop." and "Visitors can delete their session, which removes their name from the document history and any comments they made." — 7 steps, 2 emails, 1 typed (the code). The visitor never types their address: the link already carries it.

1e. **Forwarded to someone else.** The grant is on the address, so another account meets the closed door: "Make sure you're signed in to the account the file is shared with." and 'If you receive a "You need access" message when you try to open a file... it means you don't have permission to view the file.' (support.google.com/docs/answer/16722399). From there, journey 3. For a visitor, the PIN goes to the invited address, so the forwarded link cannot admit anyone else. Google's help does not say this in one sentence; it follows from the steps in 1d.

1f. **Opened long after.** Google states no expiry for a named grant on a personal account; a Workspace expiry is an owner-set, paid option (the corpus, `research/a-link-that-lets-a-guest-work.md` §5, 2026-09-17). For a visitor the 7 days run from the verification, and "they can use the link from the original sharing email to verify their identity again."

1g. **On a phone.** Docs opens on the phone; a visitor cannot: "Visitors can't access files on mobile" (admin page above).

**Figma** (help.figma.com, "Share files and prototypes" and "Accept invitations", read 2026-09-25). "Invitees get both an email and a notification in the file browser." The email's words: not found. (1) Opens the email. (2) "Use the Open in Figma button to accept the invitation and open the file." (3) "You need to have a Figma account to accept a file, team, or organization invitation." So a person signed out meets Figma's log-in page (its first screen was seen on 2026-09-24 for record C-1: "Continue with Google" or an email and a password). A person with no account: not found on either page. (4) The file. A team invitation shows an in-app choice: "Click Accept to join the team. Click Decline to ignore the invitation." Expiry, forwarding: not found. — 3 steps and 1 email when signed in; a log-in when not.

**Notion** (notion.com/help, "Add members, admins, guests & groups", "Sharing & permissions", "Log in & out", read 2026-09-25). A guest: "Once you've invited someone to your page as a guest, they'll receive an email with a link to the page." "To access your page, your guest will need their own Notion account." "If they don't already use Notion, they'll need to sign up to access your page." A member: "They'll receive an email with a link to sign in and join your workspace." Notion's email sign-in: "Using your email address and a verification code that's sent to your email address." Notion's sign-up asks for a name and an optional photo after the code (the first-time-name record, from Candu; the screen's words are in images only). So a guest with no account: (1) the email, (2) the link, (3) Notion's sign-up, (4) a second email with the code, (5) the code, (6) the name, (7) the page. — 7 steps, 2 emails, 3 typed. The corpus already calls Notion "the strictest of the three" (`research/team-sharing-in-docs-figma-notion.md` §11, 2026-09-23): "Account REQUIRED even for a single-page guest invite".

**Dropbox** (help.dropbox.com, "How to join a shared folder", read 2026-09-25). "When you're invited to a shared Dropbox file or folder, you will receive a notification on dropbox.com, in the Dropbox apps, and by email." "You need a Dropbox account and a verified email address to accept a shared folder invite." "If you don't have a Dropbox account yet, you can create one and then accept the invite." "Click the invitation link that you received. Click Request access." "If you have more than one Dropbox account, select which account you'd like to join with." "Hover over the folder you'd like to join and select Join folder." The email's words: not found. Dropbox's sign-up words: not read. — the email, the link, an account (made if none, its address verified), Join folder, the folder.

**Slack** (slack.com/help, "Join a Slack workspace" and "Manage pending invitations and invite links", read 2026-09-25). The shortest documented path, and the one where the link itself admits: (1) "Check your inbox for an email invitation from Slack." (2) "Click Join Now." (3) "Enter your full name, then click Continue." (4) The workspace. No code, no password on this page; the code is Slack's sign-in for a later visit ("Check your email for a confirmation code from Slack and enter it.", "Sign in to Slack"). Expiry: "Invitations and invite links will expire after 30 days." and "You can resend or extend invitations to give invited members more time to accept." — 4 steps, 1 email, 1 typed (the name).

**Better Auth 1.7.5, the studio's sign-in library** (better-auth.com/docs, read 2026-09-25; the plugins are installed at `apps/share/node_modules/better-auth/dist/plugins/`: `magic-link`, `email-otp`, `one-time-token` among them).
- Magic link: "Magic link or email link is a way to authenticate users without a password." `sendMagicLink` receives the email, the token and the `url`; the person is verified at `GET /magic-link/verify` with the token and an optional `callbackURL`; `newUserCallbackURL` is "URL to redirect after new user signup", `errorCallbackURL` "URL to redirect if an error happen on verification"; `expiresIn` "The default value is `300` seconds (5 minutes)" and is a setting; with `disableSignUp` "the user will not be able to sign up using the magic link"; tokens are "consumed atomically on the first attempt". So one link can make the account, sign the person in and land them on a page, once, within its time.
- Email OTP, what the studio runs today (`apps/share/src/auth.ts:105-126`): `otpLength` "Defaults to 6", `expiresIn` "Defaults to 300 seconds", `allowedAttempts` "Defaults to 3", and "If the user is not registered, they'll be automatically registered."
- One-time token: "secure, single-use session tokens", "commonly used for across domains authentication", "By default, the token will expire in 3 minutes." It carries a session that already exists across a domain; it is not for an invitee who has none.
- Sessions: `expiresIn` "60 * 60 * 24 * 7" (7 days), `updateAge` "60 * 60 * 24"; `listSessions`, `revokeSession`, `revokeOtherSessions`.

**The settlement the brief asks for: may an invitation's link sign its invitee in, or carry them past a second email?**

The precedents split, and the split is documented:
- Slack's link admits by itself ("Click Join Now.", then the name). The corpus's standing warning applies: "A link is a bearer credential." (`research/handing-work-to-a-second-person.md` §6, from the W3C TAG's capability-URL note) — a forwarded, unused Join Now link admits whoever holds it.
- Google admits by link only with a second proof: an existing Google sign-in (1b), or the visitor's PIN sent to the invited address (1d). The PIN is what stops a forwarded link (1e). The cost is the second trip to the inbox, and Google pays it.
- Notion, Figma and Dropbox admit only an account, which for Notion is itself a code by email (two emails), for Figma and Dropbox a password.
- Better Auth ships both shapes: the magic link (single-use, expiring, makes the account, lands on `callbackURL`) and the email code the studio already runs.

So: yes, a link may sign its invitee in; Slack does it and the library supports it. It carries them past the second email at the price Slack accepts and Google refuses: an unused link forwarded admits its holder as the invitee, bounded by the token's single use and its expiry. Google's visitor path is the one precedent that keeps the second email and drops everything else the owner objected to: no typing the address (the link carries it), no name, no account.

### The studio's path

The invitation email (`apps/share/src/sharingEmails.ts:149-161`): subject "[Name] shared a project with you" (line 43), the project's name, the note, and a button "Open" (line 62) to `https://app.katibstudio.com/?project=<id>` (`sharingRoutes.ts:113-115`). Sent when "Notify people" is on (`sharingRoutes.ts:309-322`). An address with an account is a member at once; any other address is a pending invitation that becomes a membership at that address's first sign-in (`sharingRoutes.ts:299-306`; `auth.ts:151-163` calls `claimPending` on every new session; `projectsStore.ts:136-143`).

1a. **Signed in on this device.** (1) The email. (2) Open. (3) The app starts; `useAccountState.ts:119-139` asks `GET /api/switch`, then the session; `useProjectLink.ts:70-86` reads `?project=`, asks `fetchLinkAccess`, and on "access" enters (`AppShell.tsx:404`, `useOpenSharedProject.ts:39-59`). The project opens on its last or first document. — 3 steps, 1 email, 0 typed. The same as Docs 1a.

1b. **Has an account, signed out.** (1) The email. (2) Open. (3) The app starts and `useProjectLink.ts:72-75` opens the sign-in window at once: "Sign in to Katib Studio" (`SignInWindow.tsx:208`), "Email address", "Continue" (235-267). The invitee types the address the invitation was already sent to. (4) `sendSignInCode` (`accountClient.ts:165-173`) → the code email: "Your Katib Studio sign-in code is 123456" and "It expires in 5 minutes." (`signInCodeEmail.ts:32-35`). (5) Back to the inbox for the second email. (6) "Check your email", "Enter the code", "Continue" (`EmailCodeStep.tsx:134-180`). (7) The person is signed in (`SignInWindow.tsx:163-171`), the window closes, and `useProjectLink.ts:77-85` runs again for the new person and enters. — 7 steps, 2 emails, 2 typed.

1c. **No account.** As 1b to step 6, then (7) "Fill in missing fields", "Please fill in the remaining details to continue.", "Full name", "Continue" (`SignInWindow.tsx:281-319`; Better Auth's email-code sign-up makes the account with an empty name, line 16-20 of that file's head). (8) The project. — 8 steps, 2 emails, 3 typed. The pending invitation becomes a membership on the new session (`auth.ts:151-163`).

1d. **Forwarded.** Anyone who opens the link and signs in with a different address meets `GET /api/projects/:id` → `403 no-access` (`sharingRoutes.ts:219-226`) → "You need access", "Request access" (`NoAccessWindow.tsx:73-105`): journey 3. The code goes to whatever address the holder types, so a forwarded link admits nobody but the invited address. Sound, and the same as Docs 1e.

1e. **Long after.** A pending invitation has no expiry ("a pending invitation keeps S-2's token and expiry columns filled with its own id and no expiry, as nothing reads them", ADR 0236 Stated limits, from S-5). A member's link works as long as the membership does. The sign-in code lasts 5 minutes; an expired one sends a new one ("The security code has expired. New code sent.", `EmailCodeStep.tsx:97-106`).

1f. **On a phone.** The app shows one line and nothing else: "Katib Studio needs a bigger screen." (`app/SmallScreenGate.tsx:89`; ADR 0150). The invitee cannot open the project on a phone at all. Docs opens on a phone (a visitor cannot).

1g. **With Google (once A27's keys exist).** (3) becomes "Continue with Google" (`SignInWindow.tsx:213-221`) → `POST /api/auth/sign-in/social` → the page leaves for Google with `callbackURL = window.location.href` (`SignInWindow.tsx:125-137`, `accountClient.ts:190-199`) → Google's own screens → back to `/?project=<id>`, the app starts again, signed in, and 1a runs. — 4 steps, 1 email, Google's own fields, no name step (Google carries the name). That is Docs 1b exactly. Without Google, every signed-out invitee walks 1b or 1c.

1h. **Accounts hidden.** When `GET /api/switch` does not answer "open" and the address has no `?preview=shared`, `status` stays `hidden` (`useAccountState.ts:133-136`) and `useProjectLink.ts:72` never asks for sign-in: the link opens the library with no word about the project. The switch is open since 2026-09-24 (ADR 0236 §5), so this is the offline case only; then `useAccountState.ts:124-132` signs the person in as the device's last person and 1a runs from the device's copy.

### The difference, step by step

| | Docs 1a (signed in) | Docs 1b (signed out, account) | Docs 1d (visitor) | Slack | Studio 1b | Studio 1c |
|---|---|---|---|---|---|---|
| Emails | 1 | 1 | 2 | 1 | 2 | 2 |
| Steps | 3 | 4 | 7 | 4 | 7 | 8 |
| Types their address | no | Google's sign-in | no, the link carries it | no | yes, again | yes, again |
| A code | no | no | yes | no | yes | yes |
| A name | no | no | no | yes | no | yes |
| Account made | — | — | none | yes | — | yes, with no name |

Step by step against the primary product:
1. The email: Docs, one email, "Select Open."; the studio, "Open". Same.
2. Signed in: identical (1a).
3. Signed out with an account: Docs' Open lands on Google's sign-in and then the file, 1 email; the studio's Open lands on "Sign in to Katib Studio" and asks for the address the email already knows, then sends a second email. The step the studio adds and no precedent has: typing the invited address again.
4. The second email: Docs pays it only for a visitor with no account, and then asks nothing else; the studio pays it for everyone signed out, and then, for a new account, asks a name.
5. The name: Docs' visitor is never asked; Google accounts and Google sign-in carry a name. Slack asks it at Join Now. The studio asks it after the code, on Clerk's and Notion's shape (the first-time-name record's own reasoning: "the studio has no sign-up form before the code"). This is where the studio's path is Notion's guest path, the one the corpus names strictest, and not Docs'.
6. The phone: Docs opens; the studio walls.
7. Forwarding and time: sound on both sides.

### The path the studio should take

Copied from Docs, with Slack's link where Docs has Google's own sign-in, and Google's visitor path as the fallback. In numbered steps:

1. The email, as today: "[Name] shared a project with you", the project's name, the note, "Open". (Add Docs' own sharer-side words to the Share dialog's record: "Notify people", "Add a message to your notification email"; the dialog says "Add a note" today, `ShareWindow.tsx:425-427`, a Difference by ADR 0158's "message".)
2. **Open signs the invitee in.** The button's address is a magic link (Better Auth's `magic-link` plugin, installed) whose `callbackURL` and `newUserCallbackURL` are the project's link `/?project=<id>`; `expiresIn` set to the invitation's life, not the plugin's 5-minute default (Slack: 30 days; the pending invitation today has none). Verified, the person is signed in and the project opens: Slack's "Click Join Now." with Docs' words. For a person already signed in as that address, nothing changes (1a). — 3 steps, 1 email, 0 typed, for every invitee.
3. **No name step at the door.** A new account carries no name until the person sets one in Manage account (GOV.UK, in the first-time-name record: "allow users to change their name"; tldraw shows "Account" where there is no name, and the studio already does, `AccountCorner.tsx:145`; the server already shows the address where there is no name, `projectsStore.ts`'s `shownName`, used at `sharingRoutes.ts:241`). Docs' visitor is never asked a name. Slack asks one; if the main session keeps Slack's shape, the name goes on the same screen as Join, before the project, never after a code.
4. **A used, expired or forwarded link falls to Docs' visitor path, not to the sign-in dialog.** The link still carries the project id: the app asks the server to send a code to the invited address and opens the code step directly ("Check your email", the address shown, "Enter the code", "Continue"), never the address field: Google's steps 3 to 7 (1d). The studio's `EmailCodeStep.tsx` already is that screen; only the entry changes (`useProjectLink.ts:72-75` opens the whole sign-in window today). The address must be known to the link (a second parameter, or the invitation id) and never guessed; a link with no address keeps today's path. A forwarded link then admits only the invited inbox, as Docs' PIN does.
5. Signed in, the project opens on its document, as today.
6. With Google: keep "Continue with Google" on the sign-in dialog for everyone who arrives without an invitation; an invitee never needs it.
7. The phone: outside this journey (ADR 0150 stands); say it in the journey record so no email promises a phone.

What changes, in which files:
- `apps/share/src/auth.ts`: add the `magicLink` plugin beside `emailOTP`, its `sendMagicLink` unused for sign-in (the studio's sign-in stays the code); the invitation route mints the token and puts its `url` in the email.
- `apps/share/src/sharingRoutes.ts:309-322` (`invite`) and `:448-474` (`approve`): the email's link becomes the verified link; `sharingEmails.ts:136-161`: no words change.
- `apps/studio/src/features/sharing/react/useProjectLink.ts:70-86`: a link with a known address opens the code step, not the sign-in window; `pages/account/SignInWindow.tsx:59-71`: a way to open at the code step with the address given; `:281-319`: the name step goes, or moves as step 3 says.
- Better Auth's `newUserCallbackURL` return lands on `/?project=<id>`, which `useProjectLink` already reads; nothing else in the app.

Records to write or rewrite:
- A journey record, `reference/patterns/journeys/invited-by-email.md` (format at the end of this file), with the six variants above and the counts; `sign-in-with-an-emailed-code.md` gains a Steps line for "the address already known: the code step opens first"; `first-time-name.md`'s Steps 1 is rewritten (the name is not asked at the door; or asked with Join, Slack) and its Sources gain Google's visitor page (no name asked); a new screen record for the invitation email itself (Docs' sharer words, the visitor page's "Select Open.", Figma's "Open in Figma", Slack's "Join Now") since `sharingEmails.ts` is on no record today (ADR 0237 §3 does not see the server's strings; the journey record must name them).

---

## Journey 2. Opening a link the project's general access allows

### The precedent's path

Google Docs (support.google.com/docs/answer/2494822, read 2026-09-25): "Anyone with the link: Anyone who has the link can use your file, without signing in to their Google Account." The sharer's steps: "Choose Anyone with the link." The rest is in the record `a-link-visitor-without-an-account.md` (2026-09-25): the visitor opens the link, the file opens at the link's role, "nothing asks them to sign in", they show as "Anonymous [animal]", and only a comment asks for a sign-in ("Sign in to comment", tldraw's words; Notion: "page visitors will need to be logged into Notion if they want to comment on or edit your page.", read 2026-09-25). — 2 steps (the link, the file), 0 emails, 0 typed.

With an account and signed in: the same, and Docs still shows them as an animal ("the rule is about the grant, not the identity", the corpus).

Figma, an ordinary design file: "Anyone, even those outside your organization, will be able to access this file" (Share files and prototypes); whether a signed-out visitor is asked to log in: not found on the three Figma pages read this pass either, the same gap the corpus has carried since 2026-09-17.

### The studio's path

1. The sharer sets General access to "Anyone with the link" and a role (`ShareWindow.tsx:583-616`); the dialog's own line under it reads "Anyone signed in who has the link can open it." (line 614).
2. Someone opens the link signed out: `useProjectLink.ts:72-75` opens the sign-in window first. Journey 1's 1b or 1c: 2 emails, a name.
3. Signed in: `fetchLinkAccess` answers "access" by the link's role (`sharingRoutes.ts:219-226`, `roleOn` reads membership and the link together) and the project opens, the person shown by their name.

### The difference

Docs: the link opens the file, no sign-in, an animal face. The studio: the link opens the sign-in, two emails and a name for a new person, then the project under their name. The dialog says so in its own words ("Anyone signed in"), a Difference no record holds. S-13 is planned for exactly this (ADR 0236 §6) and its record exists; the row is behind S-12b and S-14 in the roadmap.

### The path the studio should take

S-13 as `a-link-visitor-without-an-account.md` gives it: the link opens the project at its role without sign-in; the visitor is "Anonymous [animal]" in the faces and carets; "Sign in to comment" at the comment box. Files: `useProjectLink.ts` (no sign-in on a link whose general access is open: the server must answer the role to a signed-out request, `sharingRoutes.ts:177-179` refuses every signed-out call today with `401 signed-out`), `projectRoom.ts` (a socket for a visitor), `ShareWindow.tsx:614` (Docs' line: "Anyone who has the link can use your file, without signing in", with "project" for "file"). Records: the journey record `opening-a-link.md` with two variants (no account; an account, signed in); the existing screen record stands.

---

## Journey 3. Asking for access, and the owner answering

### The precedent's path

Google Docs (support.google.com/docs/answer/16722399 and /6239515, read 2026-09-25; the record `a-waiting-access-request.md`, 2026-09-25):
1. The person opens a link they cannot open. 'When a message of "You need access" shows, click Request access.' They "need to be online" and signed in.
2. "Optional: Add an explanation why you need access." "Click Send request."
3. The owner's email holds "The name and email address on the Google Account you're signed in to", "The link and name of the file you want to access", "The message you add", and "The option to notify you of their decision". The email itself offers to "share the file or decline the request" (Google Workspace Updates, 2023-06-20, in the record).
4. In the file, those who can answer see 'a notification dot on the "Share" button' and "a new banner at the top of the sharing dialog"; "select the Review button in the new banner"; "Approve" and "Deny" (Figma's words, the record's choice); the "Notify" checkbox.
5. "If your request is approved and you're notified: You get an email... with a link to the file" and "If your request is denied and you're notified: You get an email that informs you that the request is denied". With Notify unchecked, nothing, and Docs tells them to try the file again.
Someone who can only view: "Click Request edit access." "If you want, add a note to the owner of the file."
Notion: "you can select No access on the page to send a request. This will notify the page's creators or editors, who can choose to accept or deny your access request." (read 2026-09-25).

Counted for the asker: 4 steps (the link, Request access, the note, Send request), then 1 email with the answer. For the owner: 1 email, an answer from it or from Share, 3 controls.

### The studio's path

1. The link, signed in, no role: `403 no-access` (`sharingRoutes.ts:224`) → "You need access" (`NoAccessWindow.tsx:73`), "Request access" (83), the note (86-95), "Send request" (102-104). Signed out: journey 1's sign-in first (`useProjectLink.ts:72-75`).
2. `POST /api/projects/:id/requests` (`sharingRoutes.ts:406-438`): an email to the owner and every editor, "[Name] asked for access to [Project]", "[Name] ([email]) asked for access to this project:", the note, "To answer, open the project and choose Share.", "Open" (`sharingEmails.ts:44-48, 177-192`). A viewer or commenter asking to edit: "[Name] asked to edit [Project]" (46-47; `sharingRoutes.ts:433`).
3. The owner opens the project, presses Share: "Requests" with the name, the email, a role menu, "Approve", "Decline" (`ShareWindow.tsx:458-492`). No dot on Share (S-16 planned). No banner, no Review, no Notify.
4. Approve: a membership at the chosen role and the invitation email again, "[Name] shared a project with you" with no note (`sharingRoutes.ts:448-474`). Decline: nothing is sent (476-483). The window closed when the request was sent, so the asker sees nothing until the email comes or they open the link again.

### The difference

1. The asker's screen: the same four elements, Docs' words. Same.
2. The owner's email: Docs lets the owner answer from the email; the studio's says "To answer, open the project and choose Share." One more trip for the owner.
3. The dot and the banner: Docs has them; the studio has the Requests section only.
4. Notify: Docs asks; the studio always emails on approve and never on decline.
5. The answer's email: Docs sends "a link to the file" on approval and a denial notice; the studio sends the share email (right in substance) and nothing on a decline. The denied person is told nothing, ever.

### The path the studio should take

S-16's record already has the dot, the banner, Review, Approve, Deny and Notify. Add: an answer from the email (two links, approve and decline, each a signed request the server accepts once, as Docs' email offers "share the file or decline the request"); a decline email when Notify is on (Docs: "You get an email that informs you that the request is denied"; no words given for its body). Files: `sharingRoutes.ts:448-483`, `sharingEmails.ts` (a decline email; the request email's answer links), `ShareWindow.tsx:458-492` (Notify), the Share button (the dot, S-16). Records: a journey record `asking-for-access.md` (the asker's side, the owner's side, from the email and from the studio); a screen record for the request email and the answer emails, whose words no record holds today (`sharingEmails.ts` cites the grounding, not a record).

---

## Journey 4. Sharing for the first time, from a writer who has never signed in

### The precedent's path

Google Docs: a person is signed in before they reach a document, so Share needs no sign-in step; the dialog's steps are in journey 1's sharer side. The case the studio is in, an app that works signed out, is tldraw's, in the record `sign-in-when-an-app-works-signed-out.md` (2026-09-24): (1) "Sign in to share" at the top right, where a signed-in person has Share. (2) The dialog over the work: the app's mark, "Create a free account to save your files and tldraw with your teammates.", then Google, "or", the email field. (3) "The person signs in. The dialog closes and the person is where they were, now signed in (tldraw)." Before Google, tldraw saves the page so that Google's return lands there (`setRedirectOnSignIn`, `research/sign-in-behaviour-in-real-products.md` §2). (4) They press Share and the dialog opens. — with an emailed code: Sign in to share, the address, one email, the code (six digits, checked at the sixth), then Share: 5 steps, 1 email, 2 typed; tldraw asks no name.

### The studio's path

1. The editor's corner: "Sign in to share" (`ShareButton.tsx:22`); File ▸ Share… is the same act.
2. `requestShare` (`AppShell.tsx:372-380`) remembers the press and opens Sign in.
3. The sign-in as journey 1: address, one email, the code, and, for a new account, "Fill in missing fields", "Full name".
4. The dialog closes; `AppShell.tsx:381-385` opens the Share dialog by itself once the person is signed in and the sign-in window has closed, if the view is still the editor. So the writer does not press Share twice. Better than tldraw by one press.
5. With Google: `SignInWindow.tsx:130-133` sets `window.location.href` to Google's address; the page leaves and comes back to `window.location.href` as it was (the `callbackURL`, `accountClient.ts:190-199`). The app starts again; `shareAfterSignIn` (`AppShell.tsx:371`) is a ref in the old page and is gone. The writer is back in the editor, signed in, and must press Share again. tldraw saves the intent before leaving; the studio does not.
6. Share: "Add people by email", a role, "Notify people", "Add a note", "Send" (`ShareWindow.tsx:390-454`); the first Send, Copy link or change to general access moves the project to the server (`ensureShared`, 197-226), saving the open document first.

Counted, with the code, new account: Sign in to share, the address, the email, the code, the name, then the dialog opens: 6 steps, 1 email, 3 typed. With Google: Sign in to share, Continue with Google, Google's screens, back, Share again: 5 steps, 0 emails.

### The difference

1. The name step (journey 1's point 5): tldraw asks none.
2. Google's return loses the writer's intent to share; tldraw keeps it.
3. Otherwise the studio matches tldraw and improves on it (the dialog opens itself).

### The path the studio should take

Keep the shape. Two changes: the name step as journey 1 decides; and before leaving for Google, keep the intent where the page can find it when it comes back (tldraw's `setRedirectOnSignIn` keeps the page; the studio can keep "open Share" in the `callbackURL` as a query the app reads once, the way it reads `?project=` and `?notifications=`, `useAccountState.ts:72-74`). Files: `SignInWindow.tsx:125-137`, `AppShell.tsx:371-385`, `useAccountState.ts`. Records: a journey record `sharing-for-the-first-time.md` (signed out with a code; signed out with Google; already signed in), pointing at `sign-in-when-an-app-works-signed-out.md`, `sign-in-with-google.md` (add tldraw's saved return to its Steps 3), and the Share dialog's own screen record, which does not exist: `ShareWindow.tsx` cites the grounding and the checkpoint, not a record, and is on ADR 0237's frozen list.

---

## Journey 5. Signing in on a second device, signing out, switching accounts

### The precedent's path

Google Docs (support.google.com/docs/answer/6239515, read 2026-09-25): "To switch to another account: 1. Open a link to the file. 2. In the top right, click your account profile picture. 3. Click Sign out. 4. Sign in with a different Google Account and open the link to the file again." The account menu (record `account-menu.md`, 2026-09-24, from Google's help): the picture or initial at the top right, the name and the email address, "Manage your Google Account" (the record takes Clerk's "Manage account"), "Add account", "Sign out", "Sign out of all accounts" when more than one is signed in. Google's help and Clerk show no question after Sign out. tldraw: signing out "asks nothing" and then deletes the account's data kept on the device (`research/sign-in-behaviour-in-real-products.md` §3). Notion: "Log out of all devices" keeps the current session and ends the others (notion.com/help/log-in-and-out, read 2026-09-25). A second device: the product's sign-in again (journey 1's 1b for Docs); Slack: "Check your email for a confirmation code from Slack and enter it."

### The studio's path

1. A second device: "Sign in" in the library's corner (`AccountCorner.tsx:112-120`) or "Sign in to share" in the editor → the address, one email, the code (`SignInWindow.tsx`), no name (the account has one) → the library lists the shared projects from the server (`useSharedProjects.ts:15-36`, "Shared with me", `LibraryPage.tsx:641-650`). Each device keeps its own copies (S-12). The session lasts seven days (Better Auth's default, `expiresIn` 7 days; ADR 0236 S-2).
2. Sign out: the initial → "Manage account", "Sign out" (`AccountCorner.tsx:149-170`); no question; the device forgets the person for offline opening (`useAccountState.ts:164-171`); the device's copies stay (S-12b lists "signing out with offline changes" as left out).
3. Switch: Sign out, then Sign in with another address. No "Add account" (cut by the C-2 brief, `AccountCorner.tsx:5-7`), so two accounts cannot be signed in side by side; no list of sessions, no "Log out of all devices" (Better Auth has `listSessions`, `revokeOtherSessions`).

### The difference

Docs' four steps for switching are the studio's four. "Add account" and "Sign out of all accounts" are the record's rows 6 and 8, cut without a Differences row. The second device matches Slack's and Notion's code sign-in. Nothing here needs a second email beyond the sign-in itself.

### The path the studio should take

As is, with the cut written into `account-menu.md`'s Differences (the C-2 brief's "one account per browser" needs a ruling cell). A journey record `second-device-and-switching.md` with three variants; no code change.

---

## Journey 6. A comment's round: a comment, a reply, a mention; the email; opening it; resolving

### The precedent's path

From `comment-notification-emails.md` (2026-09-25, Google's own animation of its email and its help pages) and `mentioning-someone-without-access.md`:
1. Someone comments. Google's owner "receives an email notification when anyone adds a comment to the file"; anyone who chose All comments too.
2. Someone replies: "Everyone in the thread is emailed, unless they chose None".
3. Someone mentions a person: 'Anywhere in your comment, enter "@" and their name or email address.' "Click Comment." "They will receive an email notification with your comment."
4. The email: sender "[name] (Google Docs)"; subject "[file name] - [comment]"; heading "[name] added a comment to [file name]"; the file's chip; the passage with the words highlighted; "[name]", "New", "[comment]"; a "Reply" field and button; "Resolve"; "Open"; "Notification settings". Several close together: Figma "grouped and sent every 30 minutes" (the record follows Figma); Google keeps one email per thread up to date in Gmail.
5. From the email: "You can also reply to or close comments directly from your email." "Open" opens the file; Microsoft's "Go to comment" is "a link that takes you to the comment in the file".
6. Resolving: "Resolve" in the email or in the file; "Marked as resolved" then shows in the thread.
Counted for the person emailed: 1 email; reply or resolve in 1 step from the email, or Open and 1 step in the file.

### The studio's path

1. A comment: the Inspector's "Add comment" (`InspectorTab.tsx:644`; the command `commands.ts:1773`) on selected words. In a shared project it carries its author (`InspectorTab.tsx:433`).
2. A reply: the Reply field under the comment, "Reply" (`CommentReplies.tsx:123-136`); `@` offers the project's people, and an address outside offers to share at Commenter through the Share dialog's route (`MentionField.tsx:4-9`). (Docs asks at posting; the record's Steps 3.)
3. The project's object keeps a notice per comment or reply and waits `NOTICE_WAIT_MS`, five minutes (`commentNotices.ts:42`); one email per author to each reader (`commentNoticeMailer.ts:47-60`). Who: the people mentioned; for a reply, the comment's author and earlier repliers; for a new comment, the owner and editors who chose All comments; never the writer (`commentNotices.ts:17-22`).
4. The email (`sharingEmails.ts:56-62, 274-301`): subject "[Name] commented on [Project]", "[Name] replied on [Project]" or "[Name] mentioned you in [Project]", the strongest reason first; the body: the subject as a sentence, then for each item "“[passage]”", the text, a "Reply" button and an "Open" link, and the foot "To change which comment emails you get, open Notifications." The links: `/?project=<id>&comment=<id>` and `&reply=1` (`commentNoticeMailer.ts:19-21`); the foot's link `/?notifications`.
5. From the email: Open or Reply opens the app; signed out, the sign-in first (`useProjectLink.ts:72-75`, journey 1's 1b); signed in, `useOpenSharedProject.ts:47-53` finds the document and `openComment` selects the comment, Reply putting the caret in the Reply field (`EditorPage.tsx:3274-3295`).
6. Resolving: "Resolve" and "Reopen" on the card (`InspectorTab.tsx:447-451`); nothing from the email.
Counted: 1 email (after up to five minutes); reply from the email: Reply → the app starts (→ sign-in, a second email, if signed out) → the field: 2 steps signed in, 6 signed out.

### The difference

1. The subject: Docs "[file name] - [comment]"; the studio "[Name] commented on [Project]". The heading: Docs "[name] added a comment to [file name]"; the studio the subject with a full stop.
2. The passage is a quote in both; Docs highlights the words inside the surrounding text.
3. Reply: Docs' field is in the email (Gmail's dynamic email); the studio's Reply is a button to the app. Docs' "Resolve" in the email: the studio has none.
4. "New" and the thread's earlier replies: the studio's email shows the new items only.
5. Grouping: the record follows Figma's 30 minutes; the studio waits five (ADR 0236's Stated limits from S-9: "the session's pick").
6. Opening from the email while signed out: Docs, Google's sign-in, then the comment; the studio, journey 1's two emails, then the comment. The email's link cannot carry the reader past the sign-in today.
7. The email's language: always English (`accountClient.ts:298`; the Stated limits).
The record has no Differences rows, and `sharingEmails.ts` and `commentNoticeMailer.ts` cite the grounding, not the record.

### The path the studio should take

S-15 as its record: Docs' subject and heading, the passage in its context, the thread's earlier replies with "New" on the new ones, Figma's grouping window, "Resolve" and "Open" as links that act once (as journey 3's answer links); a "Reply" the email cannot hold without Gmail's dynamic email is a Differences row. The link from a comment email carries the reader in as journey 1's Open does. Files: `sharingEmails.ts:244-301`, `commentNotices.ts:42`, `commentNoticeMailer.ts`, the comment routes for a resolve-by-link. Records: a journey record `a-comments-round.md` (comment, reply, mention; signed in; signed out; the owner with All comments); `comment-notification-emails.md` gains its Differences; C-3's commenting record (planned) covers the in-app half.

---

## Journey 7. Leaving, removing someone, transferring ownership, deleting a shared project, deleting an account

### The precedent's path

From the five records read (2026-09-25) and the corpus:
- **Leaving.** Figma: "Find your name in the list of collaborators. Click on your current access level and select Leave from the options." Dropbox confirms with "Remove my access"; "If you leave a folder accidentally, you'll need to ask the owner of the shared folder to invite you again." No email to anyone: no source names one.
- **Removing someone.** Docs: "Remove access" in the down-arrow next to the person (the corpus, support.google.com/docs/answer/2494893, 2026-09-23). What the removed person meets next time: "You need access" (`access-ended.md`); Figma: "They no longer appear in the Share list. They can't open or edit the file or folder". An email to the removed person: none in any source; ADR 0236 §1 point 10: "no email tells someone they were removed". What an open file shows at the moment: "None of the sources says" (`access-ended.md` Steps 1).
- **Transferring ownership.** Docs: "The pending owner is notified by email that if they accept the transfer request, they become the file owner. Until then, you remain the owner."; the person answers from Drive: "Click Share and then Accept ownership? and then Accept or Decline."; "If the pending owner accepts, you're downgraded to Editor."; "Cancel ownership transfer". — 1 email; the answer in the product.
- **Deleting a shared project.** Drive: "Anyone you shared your file with can continue to access it until the file is permanently deleted."; "Files you move to the Trash are deleted forever after 30 days."; Delete forever: "anyone you shared the file with loses access". Figma's confirmation: "You're about to delete the file [name] forever. You won't be able to restore it." An email to the others: none in any source.
- **Deleting an account.** Notion: "Any shared workspaces in which you were the only admin will be deleted."; "A window will pop up to confirm which of your workspaces will be deleted along with your account. To proceed, manually enter your account email. Then, click Permanently delete account and {#} workspaces." An email to the members: not found.

### The studio's path

- **Leaving.** The person's own row in Share → their role → "Leave" → "Remove my access" (`ShareWindow.tsx:515-536`), or the card's menu in the library (`SharedProjectCard.tsx:9-12`); `POST /api/projects/:id/leave` (`sharingRoutes.ts:552-563`); "with no email" (the file head, line 37); the device's copy goes (`useSharedProjectActions.ts:7-9`).
- **Removing someone.** "Remove access" in the person's role menu (`ShareWindow.tsx:553`); `DELETE /api/projects/:id/people/:userId` (`sharingRoutes.ts:342-368`) closes their socket and **emails them** "[Name] removed you from [Project]" (`sharingEmails.ts:52-53, 233-242`). With the project open, it closes and "You need access" shows (`StudioProvider.tsx:545-547`, `AppShell.tsx:444-445`, `NoAccessWindow.tsx:4-6`).
- **Transferring.** "Transfer ownership" in the role menu → "Make [name] the owner?", "They get an email and must accept. When they do, you become an editor.", "Transfer", "Cancel" (`ShareWindow.tsx:619-634`); the email "[Name] wants to make you the owner of [Project]", "To accept or decline, open the project." (`sharingEmails.ts:49-51`); the person opens Share and sees "[owner] wants to make you the owner of this project.", "Accept", "Decline" (`ShareWindow.tsx:368-388`); "Pending owner" and "Cancel ownership transfer" (513, 549). — 1 email; the answer in the product. Matches Docs.
- **Deleting.** "Move to trash" (the owner's card menu) → "Move project to trash"; the project stays open to everyone (`sharingRoutes.ts:565-572`); "Delete forever" from the Trash → "Permanently delete project", the record's sentence; `DELETE /api/projects/:id` removes everyone and **emails each member** "[Name] deleted [Project]" (`sharingRoutes.ts:599-619`).
- **Deleting an account.** "Delete account" → the phrase "Delete account" typed; when the person owns projects others are in, Notion's confirmation with the projects named and "Permanently delete account and [number] projects" (`AccountWindow.tsx` head; `deleting-an-account-that-owns-shared-items.md` Differences). The server deletes every owned project and its object (`auth.ts:142-149`, `projectsStore.ts:789-797`); **no email** to the people in them (the record's Differences says "no email... by point 10").

### The difference

1. Leaving and transferring: the studio matches the records.
2. Removing and deleting forever: the studio sends an email no precedent sends, against ADR 0236 §1 point 10 ("no email tells someone they were removed"). S-15's finding 14 already names it.
3. What an open project shows at the moment access ends: the studio closes it and shows "You need access"; no source documents the moment, so this is the studio's own and needs a Differences row in `access-ended.md`.
4. Deleting an account: consistent with the record.

### The path the studio should take

Remove the two emails (`sharingRoutes.ts:353-366` and `:602-615`; `sharingEmails.ts:219-242` goes), as S-15 plans. Write the open-project moment into `access-ended.md`'s Differences with its reason (the socket closes; the page cannot stay). A journey record `access-ends.md` with five variants (left; removed, with the project open and closed; the transfer offered; the project trashed then deleted; the owner's account deleted), each pointing at its screen record, and the email column saying "none" where the precedent sends none.

---

## Journey 8. A new writer's first visit, and the next day

### The precedent's path

Google Docs (support.google.com/docs/answer/7068618, read 2026-09-25): "On your computer, open the Docs home screen at docs.google.com." "In the top left, under "Start a new document," click Blank". The page names no sign-in step ("A sign-in link appears in the header navigation, but no requirement to sign in is mentioned"), though Docs needs a Google account to hold a document. The studio's own precedent for the front door is the corpus's `startup-and-project-models.md` (DaVinci Resolve's Project Manager; "chooser in front, workspace hidden until chosen; first-run empty state doing NN/g's three jobs", `LibraryPage.tsx:5-19`) and, for "new" from a fixed header control, Figma, Canva, Notion and Craft (the same head). Notion's onboarding after sign-up asks a name and a photo (`first-time-name.md`, from Candu; words in images). Figma's and Notion's site-to-app path was not read this pass.

Docs, counted: the site, sign in, "Blank", the document: 4 steps. Coming back: docs.google.com lists the documents under the same account.

### The studio's path

1. katibstudio.com: "Open Studio" (`apps/web/src/pages/en/index.astro:208` and `:310`, to `STUDIO_URL`, `i18n/ui.ts:73`).
2. app.katibstudio.com opens the library with no sign-in (ADR 0236 §1 point 1). On a phone: "Katib Studio needs a bigger screen." (`SmallScreenGate.tsx:89`).
3. Empty: "No projects yet — make your first one above." (`LibraryPage.tsx:658-660`). "New project" (`:546`): with more than one type offered, a menu of the types (`:561-571`); the packs offer "YouTube video" and "Campaign" (`packages/packs/src/registry.ts:106-122`; `projectTypes.ts:398, 471`); "Blank project" and the tutorial are hidden (`registry.ts:112-121`). The podcast type is ADR 0238's, not registered yet.
4. The editor opens on the new project's first document. No account, no name, nothing typed but the project's work.
5. The next day: the library reads the browser's storage and lists the projects; nothing to sign in to. If the writer signed in to share, the seven-day cookie keeps them signed in and the shared projects list from the server (`useSharedProjects.ts`); with no connection, the device's last person (`useAccountState.ts:124-132`).

Counted: the site, Open Studio, New project, a type, the editor: 5 steps, 0 emails, 0 typed. Coming back: 2 steps.

### The difference

The studio's door is shorter than Docs' (no sign-in) and matches the corpus's chooser shape. Two things no precedent has and the record does not state: the phone wall (ADR 0150's own decision), and the site's "Open Studio" as the one call, which is the site's own precedent (`research/website-marketing-site.md`, not re-read). Nothing here contradicts a precedent; it is the journey the other eight assume and it has no record.

### The path the studio should take

Write the journey record `first-visit.md` (from the site; from a search result; on a phone; the next day; the next day offline) with the counts, so that the invite and link journeys can say where they join it (an invitee's first visit is journey 1, never this one). No code change.

---

## Journey 9. Handing off: the package, the reader's link, and their notes coming back

### The precedent's path

The corpus, `research/handing-work-to-a-second-person.md` (2026-09-03) and `research/a-link-that-lets-a-guest-work.md` (2026-09-17): six mechanisms; the two the studio has are the round-trip file (mechanism 6) and the review link (mechanism 1). Frame.io's Share, first-hand: "Shares are how you create external links to send media to collaborators, clients, producers, stakeholders, and more for review", with "Comment", "Download", "Passphrase", "Expiration date"; the reader: "If this is your first comment and you're not actively signed into Frame.io, you will be prompted to enter your name and email address." and, signed out when they leave, "you will not be able to edit your previous session's comments". Filestage: "They don't need to make an account to give feedback". Docs' own way is a role on a link (journey 2) or "Publish to the web". Counted for the reader, Frame.io: the link, read, comment (name and email at the first one): 3 steps, 0 emails.

### The studio's path

1. The writer's Hand off page (`PublishView.tsx:744`, "Hand off"): the recipe's items ticked, then the folder downloaded (the deliverables' own downloads, `DeliverablesView.tsx:455-456, 695`: "Download CSV", "Download a readable page", "Download the untimed draft"). The package leaves as files; the reader opens them in their own tools (mechanism 6).
2. The reader's link exists on the server only (L-1, live: `apps/share/src/pagesRoutes.ts`, `/p/<id>`; the banner "Sent from Katib Studio, for [name].", "This link ends on [date].", "Privacy", `pageBanner.ts:44-46`; the comments layer "Comment", "Your name", "Send", "Cancel", "Type your name first.", "Write the comment first.", "That did not go through. Try again.", `client/comments.ts:119-127`; a gone page: "There is no page here." / "This page is no longer available.", `pageBanner.ts:53-56`). The studio has no way to make one: L-2 is "brief on disk, unstarted" and L-3 "the comments back" is planned (`roadmap.md` row 10, 2026-09-23). So today no writer can send a reader's link, and no note can come back.

### The difference

The package matches mechanism 6 and needs no precedent beyond the corpus's. The reader's link: the server's page follows Frame.io's shape (a typed name at the first comment, an end date, a banner); the writer's side and the return of notes do not exist. None of the server's strings is on a pattern record; `pageBanner.ts` and `client/comments.ts` predate ADR 0237.

### The path the studio should take

L-2 and L-3 as ADR 0235 §6 plans them, each begun with records: a screen record for the reader's page (Frame.io's share page and its client explainer as sources; Filestage), one for the writer's list of links (Frame.io's Shares: created, named, listed, revoked), and the journey record `handing-off.md` (the writer makes the package; sends the link; the reader reads and comments, signed out; the notes come back as comments on the words; the link ends or is taken back). Files: `pages/editor/publish/PublishView.tsx` (the second destination), a links store, `apps/share/src/client/comments.ts` (words from the record).

---

## A journey record, beside `TEMPLATE.md`

Proposed: `docs/studio/reference/patterns/journeys/TEMPLATE.md`, one file per journey in that folder, each with a row in `reference/INDEX.md` under a heading Journey. A screen record stays what it is; a journey record is the path through them. ADR 0237 §1 gains one sentence: before a surface is built, the journey it sits on is recorded, and its brief cites both.

```
# [Journey]

_A journey record (ADR 0237): the whole path a person walks, from the first touch to the
work, across screens and emails, written from the precedent's own documentation before any
of its screens is built. Each step points at the screen record that holds that step's words.
Copy this file to `journeys/<journey>.md`, fill every part, and give it a row in
`../../INDEX.md`. Nothing here is guessed: a step no source gives is left out._

- **Journey:** [what the person is doing, in plain words]
- **Who walks it:** [invitee, owner, reader, writer; how many of them, roughly]
- **Primary product:** [the product the path is copied from, and why]
- **Cross-checks:** [the products read beside it]
- **Sources:** [each page's name and address]
- **Date:** [YYYY-MM-DD]

## The path

_One row per step, in order. Where is `inbox`, `browser`, `app` or `phone`. Meets is the
screen or email, and Record is the screen record that holds its words (`—` while none
exists, which is a unit's first task). Words are quoted from the source._

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | inbox | opens the invitation | the invitation email | `../invitation-email.md` | "Open" |

**Counts:** [N] steps · [N] emails · [N] typed fields.

## Variants

_One short path per case the journey must cover, each with its own counts: no account;
an account, signed out; signed in on this device; on a phone; forwarded to someone else;
opened long after; offline. Say "same as the path" where nothing changes._

## Differences

_Only where the studio's path must differ from the precedent's: a step added, dropped or
reordered, with its reason and its ruling. A Difference here is not a licence for a screen
to differ; the screen's own record holds that._

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
```

Two guards worth adding to `precedents.test.ts` when the folder exists: every `Record` cell names a file that exists in `patterns/`; every screen record's `Precedent:` citation in a surface that sits on a journey (the brief names which) is joined by the journey file. Both are the guard's existing mechanic (a file must exist and carry its head facts) applied one level up.

---

## The journeys, ranked

By how many people meet the journey, and how far the studio's path is from the precedent's (the counts above; "far" means a step, an email or a typed field the precedent does not have, or a surface that does not exist).

| Rank | Journey | Who meets it | Distance from the precedent |
|---|---|---|---|
| 1 | Invited by email | every member of every shared project, once each, and again on each new device | Far: 2 emails and a name against Docs' 1 email and no name; the invitee types the address the email already carries; the phone walls. The owner's complaint, exactly. |
| 2 | Opening a link | everyone a link reaches, members or not | Far: a sign-in (journey 1's whole path) where Docs asks nothing; the dialog says "Anyone signed in". S-13 is the planned fix. |
| 3 | A comment's round | every member who comments, replies or is mentioned, many times | Middle: the email's subject and heading differ, no Resolve or Reply from the email, five minutes not thirty, and opening it signed out walks journey 1. |
| 4 | Asking for access | some of the people a link reaches | Middle: the owner cannot answer from the email, no dot, no Notify, and a decline is silent. |
| 5 | Sharing for the first time | every owner, once | Near: the shape is tldraw's and better by one press; the name step, and Google's return loses the Share intent. |
| 6 | Handing off | every writer at the end of every project | Far for the reader's link (no studio side, no notes back), near for the package; few walk the link today because nobody can send one. |
| 7 | Access ends | few: the removed, the offered, the deleted | Near: two emails no precedent sends; the open-project moment unrecorded. |
| 8 | A new writer's first visit | everyone, once | Near: shorter than Docs; unrecorded. |
| 9 | Second device, sign out, switch | every signed-in person, sometimes | Near: Docs' own four steps; "Add account" cut without a row. |

Ordered by the product of the two: 1, 2, 3, 4, 6, 5, 7, 8, 9. Journey 1 is the one to record and rebuild first; journeys 2 and 3 share its sign-in path and shorten with it.
