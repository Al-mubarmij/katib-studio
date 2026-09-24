# Sign in with Google

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0237's unit C-1._

- **Pattern:** Signing in with a Google account from a button on the sign-in screen, beside the email path of `sign-in-with-an-emailed-code.md`.
- **Sources:** eight, each read on the date below. Google's own guidelines set the button's words, mark, colours and weight and allow three sets of words; the record takes "Continue with Google", the words Figma and Linear show, Notion's and Slack's help pages name, and Clerk and Auth0 build ("Continue with [provider]"). tldraw shows "Sign in with Google", Google's default. Notion's and Slack's current screens, which list three or more providers, show the bare word "Google" beside the mark; Clerk shows the mark alone once three or more providers are on (`socialButtonsVariant`), and Google's guidelines say not to use the word alone. With one provider the record keeps the full words. On where the button sits, Figma, Linear, tldraw and Clerk's default put Google above the email path; Notion and Slack put the email field first and the providers below a divider. The record puts Google first, with most of the sources and with tldraw, the one source that is the studio's case (a browser app that works signed out and signs in by an emailed code or by Google).
  - Google, "Sign in with Google Branding Guidelines": https://developers.google.com/identity/branding-guidelines (last updated 2026-07-07)
  - Google Identity Services, HTML reference, `data-text`: https://developers.google.com/identity/gsi/web/reference/html-reference (the four texts Google's own button can show)
  - Apple Human Interface Guidelines, "Managing accounts": https://developer.apple.com/design/human-interface-guidelines/managing-accounts ("Always identify the authentication method you offer")
  - tldraw.com's sign-in dialog, the app's own source code: https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/tla/components/dialogs/TlaSignInDialog.tsx
  - Clerk's prebuilt sign-in component, its English text: https://github.com/clerk/javascript/blob/main/packages/localizations/src/en-US.ts (`dividerText`, `socialButtonsBlockButton`), and its layout options: https://clerk.com/docs/nextjs/guides/customizing-clerk/appearance-prop/layout (`socialButtonsPlacement` "Defaults to 'top'")
  - Auth0 Universal Login, the default text of every screen: https://auth0.com/docs/customize/login-pages/universal-login/customize-text-elements (`login-id`: "Or", "Continue with [connection]")
  - Slack, "Sign in to Slack": https://slack.com/help/articles/212681477-Sign-in-to-Slack, and Notion, "Log in & out": https://www.notion.com/help/log-in-and-out (both name the button "Continue with Google")
  - Slack's, Notion's, Linear's and Figma's first screens, seen by the session, 2026-09-24: https://slack.com/signin, https://www.notion.so/login, https://linear.app/login, https://www.figma.com/login
- **Date:** 2026-09-24

## Elements

_Both rows come after row 1 (the heading) of `sign-in-with-an-emailed-code.md` and before its row 2 (the email field)._

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Continue with Google | Signs in with a Google account (Figma, Linear, Clerk, Auth0, and Notion's and Slack's help; tldraw "Sign in with Google"; Google allows "Continue with Google", "Sign in with Google" and "Sign up with Google"). The standard-colour Google "G" sits at the left of the words, at Google's fixed size, never recoloured or redrawn. Google's light button: fill #FFFFFF, a 1px #747775 stroke inside, words #1F1F1F in Google Sans Medium 14/20; dark: fill #131314, stroke #8E918F, words #E3E3E3; neutral: fill #F2F2F2, no stroke, words #1F1F1F. On the web, 12px before the "G", 10px after it and 12px after the words. Google recommends its own rendered button over a custom one. |
| 2 | text | or | The divider between the Google button and the email path (Figma, Clerk, tldraw; Auth0 "Or"; Notion "or continue with"; Slack "OR SIGN IN WITH"). |

## Steps

1. The sign-in screen shows its heading, then row 1, then row 2, then the email path. The button is at least as prominent as any other outside sign-in button: about the same size and of similar visual weight (Google). Google allows the words to be translated into the language of the app.
2. The person presses Continue with Google. Google asks for the account in a pop-up window (Notion) and the person selects the account (Slack). Those screens are Google's own.
3. Google returns the person signed in, to the page they started from (tldraw). A first sign-in that makes the account is `first-time-name.md`.

Google's guidelines forbid: the "G" alone without the button's edge and words; a single-colour "G"; the "G" on a background other than light, dark or neutral; a home-made or outdated "G"; and the word "Google" alone as the button's words.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
