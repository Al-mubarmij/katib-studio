# Sign in when an app works signed out

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0237's unit C-1._

- **Pattern:** An app that works without an account asks for one only when the person reaches an action that needs it (sharing, commenting, opening a shared file), and signs them in without taking them away from the work.
- **Sources:** six, each read on the date below. The design guidance agrees on when: Apple, GOV.UK and Nielsen Norman Group all say to let people use the app first and ask at the action. On where, one source is this exact case: tldraw.com, a browser editor that works signed out and asks for an account at Share, at Comment and at a file that needs one. It signs in through a dialog over the canvas, and the record follows it. GOV.UK One Login, a separate service, sends the person to a page of its own; the record gives its words for the same moment in the Does column only.
  - tldraw.com, the app's own source code (tldraw/tldraw, `apps/dotcom/client`): `src/tla/components/TlaEditor/TlaEditorTopRightPanel.tsx`, `src/tla/components/TlaEditor/CommentsOnCanvas.tsx`, `src/tla/components/TlaFileError/TlaFileError.tsx`, `src/tla/components/dialogs/TlaSignInDialog.tsx`, at https://github.com/tldraw/tldraw/tree/main/apps/dotcom/client/src/tla/components, and its close button's label, `ui.close`, in https://github.com/tldraw/tldraw/blob/main/assets/translations/main.json
  - Apple Human Interface Guidelines, "Managing accounts": https://developer.apple.com/design/human-interface-guidelines/managing-accounts ("Delay sign-in for as long as possible"; "Explain the benefits of creating an account and how to sign up")
  - GOV.UK Design System, "Create accounts": https://design-system.service.gov.uk/patterns/create-accounts/ ("let them use as much of your service as possible before they need to create an account")
  - Nielsen Norman Group, "Login Walls Stop Users in Their Tracks": https://www.nngroup.com/articles/login-walls/ (ask at the action, as Gilt does at purchase, not at the door)
  - GOV.UK One Login's own sign-in service, its English screen text: https://github.com/govuk-one-login/authentication-frontend/blob/main/src/locales/en/translation.json (`signInOrCreate.optional`)
  - NN/g, "Passwordless Accounts": https://www.nngroup.com/articles/passwordless-accounts/ (the cost of leaving the app to fetch a code)
- **Date:** 2026-09-24

## Elements

_Rows 1 to 5 are where the app asks; rows 6 to 9 are the dialog, whose sign-in follows `sign-in-with-google.md` and `sign-in-with-an-emailed-code.md` below row 9._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Sign in to share | Sits at the top right of the editor for a signed-out person, where a signed-in person has Share; opens the dialog (tldraw, which also keeps a share icon beside it whose menu offers "Copy link" and "Export", without inviting anyone). |
| 2 | button | Sign in to comment | Takes the place of the comment box for a signed-out person on a file they can edit; the comment tool opens the dialog too (tldraw). |
| 3 | heading | Sign in | Shown in place of a file that needs an account (tldraw). |
| 4 | text | You need to sign in to view this file. | Under row 3 (tldraw). |
| 5 | button | Sign in | Under row 4; opens the dialog (tldraw). |
| 6 | button | Close | The label of the dialog's close button, a cross at its top corner; closes the dialog and leaves the person where they were (tldraw). |
| 7 | other control | — | The app's mark at the top of the dialog; the dialog has no title (tldraw). |
| 8 | text | Create a free account to save your files and tldraw with your teammates. | Says what the account is for (tldraw); Apple asks for this line in the sign-in view. GOV.UK One Login's line for the same moment heads its page: "Create a GOV.UK One Login or sign in to save your progress". |
| 9 | text | You have been invited to join [workspace]. Create a free account to continue. | Takes the place of row 8 when the person came from an invitation (tldraw). |

## Steps

1. Signed out, the person uses the app. The controls for actions that need an account stay in place and say so (rows 1 and 2).
2. The person presses Sign in to share or Sign in to comment, or uses the comment tool. The dialog opens over the work, showing rows 6 to 8, then the sign-in of the two records named above. tldraw puts its Google button first, then "or", then the email field, with "Terms of Use" and "Privacy Policy" links at the foot.
3. The person opens a link to a file that needs an account. Rows 3 to 5 show in place of the file; Sign in (row 5) opens the same dialog. A person who came from an invitation sees row 9 in the dialog instead of row 8.
4. The person presses Close (row 6). The dialog closes and the work is as it was.
5. The person signs in. The dialog closes and the person is where they were, now signed in (tldraw). tldraw has one flow for new and returning people: an address it does not know starts an account with the same code step.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 4 | You need to sign in to view this project. | The studio's unit of work is a project, not a file | ADR 0039, one word one thing; ADR 0236 §1 |
| 8 | Create a free account to save your projects and share them. | The studio's unit is a project, not a file, and sharing takes the place of tldraw's own verb; since ADR 0248 an account keeps a writer's projects as well as sharing them | ADR 0039, one word one thing; ADR 0248 point 2 |
