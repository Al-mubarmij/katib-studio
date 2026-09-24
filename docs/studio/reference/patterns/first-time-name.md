# First-time name

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0237's unit C-1._

- **Pattern:** Whether and how a product asks a new account for the person's name, the first time they sign in.
- **Sources:** eight, each read on the date below. Four of the six sign-ins read ask for a name: Slack when a person accepts an invitation, Canva during sign-up by email, Notion after sign-up, and Clerk's component on its sign-up form and again, on a "Fill in missing fields" step, for any required detail still missing after a Google sign-in. tldraw and GOV.UK One Login never ask. Slack, Canva and Clerk's form ask before the code; Notion and Clerk's missing-fields step ask once the account exists. The studio has no sign-up form before the code (`sign-in-with-an-emailed-code.md`), so the record follows the two that ask once the account exists, and takes its words from Clerk, the only one of the two whose words were read. For the field, GOV.UK, Slack and Canva ask for the name in one field, Clerk in two ("First name", "Last name"); the record takes one field labelled "Full name", GOV.UK's label and Slack's words ("Enter your full name"), for GOV.UK's reason: "Not everyone’s name fits the first-name, last-name format."
  - Clerk's prebuilt sign-up component, its English text: https://github.com/clerk/javascript/blob/main/packages/localizations/src/en-US.ts (`signUp.continue`, `formFieldLabel__firstName`, `formFieldLabel__lastName`, `formButtonPrimary`), and "Build a sign-up flow with Clerk Elements": https://clerk.com/docs/guides/customizing-clerk/elements/guides/sign-up ("Should a user attempt to sign up via Google while a username is a required field, the `continue` step will be necessary")
  - GOV.UK Design System, "Names": https://design-system.service.gov.uk/patterns/names/ (the label, its error, "Only ask for people’s names if you need that information", "allow users to change their name")
  - GOV.UK Design System, "Question pages": https://design-system.service.gov.uk/patterns/question-pages/ (one question to a page)
  - Slack, "Join a Slack workspace": https://slack.com/help/articles/212675257-Join-a-Slack-workspace ("Enter your full name, then click Continue.")
  - Canva, "Creating and logging in to your Canva account": https://www.canva.com/help/sign-up-log-in/ ("Enter your preferred account name.", between the email and the code; read through a fetch tool, as the page refuses a plain download)
  - Candu, "How Notion Crafts a Personalized Onboarding Experience": https://www.candu.ai/blog/how-notion-crafts-a-personalized-onboarding-experience-6-lessons-to-guide-new-users (Notion asks for a name and an optional photo after sign-up; the screen's words are in images only)
  - tldraw.com, the app's own source code: https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/tla/components/dialogs/TlaSignInDialog.tsx, https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/tla/components/dialogs/TlaLegalAcceptance.tsx and https://github.com/tldraw/tldraw/blob/main/apps/dotcom/client/src/tla/components/TlaSidebar/components/TlaSidebarUserSettingsMenu.tsx (no name step; the account menu shows "Account" where there is no name)
  - GOV.UK One Login's own sign-in service, its English screen text: https://github.com/govuk-one-login/authentication-frontend/blob/main/src/locales/en/translation.json (no page asks for a name)
- **Date:** 2026-09-24

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Fill in missing fields | Names the step (Clerk). |
| 2 | text | Please fill in the remaining details to continue. | Under the heading (Clerk). |
| 3 | field | Full name | The one name field's label (GOV.UK; Slack asks for the "full name"; Clerk has "First name" and "Last name"). |
| 4 | button | Continue | Saves the name and goes on (Clerk, Slack). |
| 5 | text | Enter your full name | The error under the field when it is empty (GOV.UK). |

## Steps

1. The person's first code is right (`sign-in-with-an-emailed-code.md`) and the account is new. The step shows rows 1 to 4, one question on the page (GOV.UK).
2. The person types a name and presses Continue. An empty field shows row 5. Otherwise the name is saved and the person goes on to where they were going.
3. Clerk shows this step only for a required detail it still lacks, such as after a Google sign-in. tldraw shows no name step, puts "Account" where a name would be, and its first-time step is the terms instead ("Accept terms of use", "Accept and continue").
4. The name can be changed later in account settings (GOV.UK: "Allowing users to change their name helps your service respect their personal identity"); see `account-settings.md`.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
