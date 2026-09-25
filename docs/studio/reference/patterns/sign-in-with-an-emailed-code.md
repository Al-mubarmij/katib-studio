# Sign in with an emailed code

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0237's unit C-1._

- **Pattern:** Signing in with a code sent by email: the person gives an email address, then types the code from that email.
- **Sources:** fourteen, each read on the date below. Where they differ, the record takes the form most of them share. Where no form is shared, the screens follow tldraw.com, the one source that is the studio's case (a browser app that works signed out and signs in by a six-digit code sent by email or by Google, in one flow for new and returning people); where tldraw has no such element, they follow Auth0's passwordless email-code screen (a sign-in by an emailed code, with no password), then Clerk's email-code sign-in, the other passwordless source. The error messages all come from GOV.UK (the Design System and One Login), the only sources that publish rules for how an error reads and the only ones that give a wrong code and an out-of-date code a message each; the Design System's rules name "invalid" as a word not to use, which is Auth0's word.
  - GOV.UK Design System, "Confirm a phone number": https://design-system.service.gov.uk/patterns/confirm-a-phone-number/ (the code step, its errors, a new code)
  - GOV.UK Design System, "Email addresses": https://design-system.service.gov.uk/patterns/email-addresses/ (the address field and its format error)
  - GOV.UK Design System, "Confirm an email address": https://design-system.service.gov.uk/patterns/confirm-an-email-address/ (show the address the email went to; let the person resend or change it)
  - GOV.UK Design System, "Error message": https://design-system.service.gov.uk/components/error-message/ (how an error reads)
  - GOV.UK One Login's own sign-in service, its English screen text: https://github.com/govuk-one-login/authentication-frontend/blob/main/src/locales/en/translation.json (`checkYourEmail`, `enterEmailExistingAccount`, `securityCodeInvalid`)
  - tldraw.com's sign-in dialog, the app's own source code: https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/tla/components/dialogs/TlaSignInDialog.tsx (`TlaEnterEmailStep`, `TlaVerificationCodeStep`)
  - Auth0 Universal Login, the default text of every screen: https://auth0.com/docs/customize/login-pages/universal-login/customize-text-elements (`login-id`, `login-passwordless-email-code`)
  - Clerk's prebuilt sign-in component, its English text: https://github.com/clerk/javascript/blob/main/packages/localizations/src/en-US.ts (`signIn.start`, `signIn.emailCode`, `formButtonPrimary`, `formFieldLabel__emailAddress`, `formFieldInputPlaceholder__emailAddress`, `identityPreviewEditButton__emailAddress`)
  - Slack, "Sign in to Slack": https://slack.com/help/articles/212681477-Sign-in-to-Slack (email, then a code from the email)
  - Linear, "Login methods": https://linear.app/docs/login-methods (the code goes in the "Enter code" field)
  - Notion, "Log in & out": https://www.notion.com/help/log-in-and-out (a verification code sent to the email address)
  - Slack's, Notion's, Linear's and Figma's first screens, seen by the session, 2026-09-24: https://slack.com/signin, https://www.notion.so/login, https://linear.app/login, https://www.figma.com/login
  - Mobbin, Whereby's email verification screen: https://mobbin.com/explore/screens/52510d3e-d2fb-4d14-b215-f8eead00ae12 (the screen is a picture; its caption calls it a "Check your email" page prompting for a six-digit login code)
  - Nielsen Norman Group, "Passwordless Accounts: One-Time Passwords (OTPs) and Passkeys": https://www.nngroup.com/articles/passwordless-accounts/ (what an emailed code costs the person; no screen words)
  - Google Drive Help, "Share documents with visitors": https://support.google.com/drive/answer/9195194 (a visitor's code sent to the address the invitation already knows, entered with no email step; read 2026-09-25 for `../research-2026-09-25-journeys.md` journey 1)
- **Date:** 2026-09-24; Google's visitor page and Steps 7, 2026-09-25

## Elements

_Rows 1 to 8 are the email step; rows 9 to 21 are the code step. Record `sign-in-with-google.md` places its Google button and divider between rows 1 and 2._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Sign in to [product] | Names the screen. Figma and Clerk say "Sign in to"; Linear and Notion say "Log in to". "Sign in" is also Slack's, GOV.UK's and tldraw's word, and Google's and Apple's (`sign-in-with-google.md`), so the record takes it. tldraw's dialog has no heading; `sign-in-when-an-app-works-signed-out.md` gives what it shows instead. |
| 2 | field | Email address | The field's label (GOV.UK, One Login, Clerk, Auth0, tldraw; Notion's is "Email", Figma's "EMAIL"). |
| 3 | field | Enter your email address | The field's placeholder (Clerk, tldraw; Notion ends the same words with "...", Linear with "…"; GOV.UK's examples show none). |
| 4 | button | Continue | Sends the code to the address and opens the code step (Notion, Auth0, Clerk, GOV.UK; Linear and tldraw say "Continue with email", Slack "Sign In With Email"). |
| 5 | text | Don’t have an account? | Sits at the foot of the screen (Auth0, Clerk; Linear adds "or learn more"). tldraw has no such line: one flow signs in a known address and makes an account for a new one. |
| 6 | link | Sign up | Opens sign-up in the sources that keep it apart from sign-in. |
| 7 | text | Enter your email address | The error under the field when it is empty (One Login). |
| 8 | text | Enter an email address in the correct format, like name@example.com | The error under the field when the text is not an email address (GOV.UK Design System, One Login). |
| 9 | heading | Check your email | Names the code step (One Login, Clerk, and Whereby by Mobbin's caption; GOV.UK's phone version is "Check your phone"; Auth0's is "Verify Your Identity"; tldraw has no heading and one line, "Check your email for a verification code."). |
| 10 | text | We’ve sent an email with your code to [address] | Says where the code went, with the address typed on the email step (Auth0; One Login "We have sent an email to: [address]"; tldraw names no address). |
| 11 | button | Edit email address | The button beside the address; goes back to the email step to change it (Clerk: the label of the edit button in its identity preview, the part of its sign-in that shows the address). |
| 12 | field | Enter the code | The code field's label (Auth0). GOV.UK sets it to take a one-time code from the device and to show a number keyboard. tldraw draws it as six boxes, one per digit. |
| 13 | button | Continue | Checks the code (Auth0, Clerk, GOV.UK, One Login). tldraw has no button: it checks the code as soon as the sixth digit is typed. |
| 14 | text | Didn’t receive a code? | Sits under the button, before the link (tldraw, Clerk; Auth0 "Didn’t receive an email?"). tldraw ends the line with a full stop after the link. |
| 15 | link | Resend | Sends a new code to the same address (tldraw, Clerk, Auth0). |
| 16 | link | Resend ([seconds]) | The link's words for 30 seconds after a new code is sent, counting down, while it cannot be pressed (tldraw). |
| 17 | text | Enter the code | The error under the field when it is empty (One Login). |
| 18 | text | Enter the code using only 6 digits | The error when the code is too short, too long or not digits (One Login). |
| 19 | text | Enter a correct security code | The error when the code is wrong (GOV.UK Design System). |
| 20 | text | The security code has expired. New code sent. | The error when the code is out of date; a new code goes to the same address (GOV.UK Design System). |
| 21 | text | You entered the wrong security code too many times | Shown when too many wrong codes were typed (One Login, where it heads a page of its own). |

## Steps

1. The person presses Sign in. The email step shows rows 1 to 8, with rows 7 and 8 hidden until they apply.
2. The person types an address and presses Continue (row 4). An empty field shows row 7; text that is not an address shows row 8. Otherwise the code is sent and the code step shows rows 9 to 15, row 10 naming the address. tldraw sends the same code step to an address it does not know, and makes the account when the code is right.
3. The person presses Edit email address (row 11). The email step shows again (Clerk).
4. The person types the code and presses Continue (row 13). GOV.UK accepts the code with spaces, hyphens and dashes in it; tldraw keeps only the digits. An empty field shows row 17; a code that is not six digits shows row 18; a wrong code shows row 19 and tldraw empties the field; a code out of date shows row 20 and a new code is sent. After too many wrong codes, One Login shows row 21 as the heading of a page that says "You need to wait 15 minutes." and "You can then get a new code and try again."; Auth0's own words for the same state are "Too many failed codes. Wait for some minutes before retrying."
5. The person presses Resend (row 15). A new code is sent and the code step stays; tldraw shows row 16 for the next 30 seconds.
6. The code is right. The person is signed in and goes on to where they were going; tldraw closes its dialog. No source shows a message for this. A first sign-in that makes the account is `first-time-name.md`.
7. The address is already known, because the link the person opened carries it: the code step opens first. The code goes to that address and the code step shows rows 9 to 15, row 10 naming it, with no email step before it; Edit email address (row 11) is the only way to the email step. Google's visitor path, whose visitor never types their address because the invitation's link carries it (`../research-2026-09-25-journeys.md` journey 1, 1d): "In your email inbox, open the verification code email from Google.", "Copy the verification code.", "Return to the 'Verification' browser tab.", "In the box provided, enter the verification code.", "Select Next." The studio's case is an invitation whose own sign-in cannot be used (`journeys/invited-by-email.md`, variants 5 and 6).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Sign in to Katib Studio | The studio's name fills the record's [product] | ADR 0237 §1: a bracketed part is filled with what it names |
