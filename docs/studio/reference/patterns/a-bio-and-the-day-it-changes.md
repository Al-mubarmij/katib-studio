# A bio and the day it changes

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the Campaign's Profile (roadmap row C10, ADR 0258). Provenance: Opus 5.6 · subagent · 2026-12-28._

- **Pattern:** the few words under an account's name are written against that platform's limit, and a wording that begins on a day is something to do on that day, among what goes out.
- **Sources:**
  - X, "How to customize your profile", https://help.x.com/en/managing-your-account/how-to-customize-your-profile (from search text 2026-12-26; the page answers 403): a bio of up to 160 characters, and the profile it stands on.
  - Instagram Help Center, https://help.instagram.com/728994388226960 (from search text 2026-12-28; the page could not be read): a bio of up to 150 characters.
  - TikTok Support, https://www.tiktok.com/support/faq_detail?id=7096681482017692162 (from search text 2026-12-28): a bio of up to 80 characters.
  - TechCrunch, https://techcrunch.com/2022/06/07/instagram-pin-posts-to-your-profile/ (from search text 2026-12-28): posts are pinned at the top of the profile's grid.
  - Google Calendar Help, "Create & manage tasks in Google Calendar", https://support.google.com/calendar/answer/9901136 (from search text 2026-12-28): a task with a date stands on the calendar among the events, and is marked complete there.
  - **Where they differ:** the platforms hold one bio, which is changed by hand on the day. Google keeps what is to be done on its day and what is written in it apart. The studio's bio holds both, since the words are written before the day.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [platform] | One account's bio. |
| 2 | text | [count] | How much of the limit is left. |
| 3 | field | From | The day these words go on the account. |
| 4 | heading | Pinned | The posts at the top of the account. |
| 5 | text | [task] | On its day in the calendar, apart from what goes out. |
| 6 | button | Complete | The task is done. |

## Steps

1. The writer writes the bio under the platform's name, and sees what is left of its limit.
2. They add another for the same platform and give it a day. The day stands in the calendar, one card for every account that changes then.
3. On that day whoever posts has it first on their sheet, with a Copy, and says it is done.

## Sizes, states and gestures

- Beside the page the account is drawn in greys: a place for the picture, the bio, the pinned posts three across.
- With the caret in no bio, the one used today is drawn: the last to begin of those with a day, or the one without.
- The card is dashed, because it is not a post. It is dragged, moved with Alt and an arrow, and opened as a post is. It cannot be put with those that have no day.
- On a phone the day is under the bio's name, with the count.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | [platform] profile | The title of the account as it is drawn beside the page. | ADR 0258 |
| 1 | Profile | The page, and the title beside it while it has no account. | ADR 0258 |
| 1 | New bio | The act in Insert, which asks for the platform. | ADR 0258 |
| 2 | Length | The count, in the row every part has it in. Snapchat publishes no limit, so there it is how long the bio is. | ADR 0258 |
| 3 | from [day] | Beside the bio's name on the page. | ADR 0258 |
| 5 | New bio | The card, with the platforms under it. | ADR 0258 |
| 5 | Day | The day, in the card's facts, where all of its bios are moved together. | ADR 0258 |
| 5 | Open | Goes to that account's words. | ADR 0258 |
| — | Copy bio | The words as they are pasted in the account. | ADR 0258 |
| — | Close preview | As beside a post. | ADR 0046 |
| — | Resize preview | As beside a post. | ADR 0046 |
