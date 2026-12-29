# An email that was sent

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what a campaign lacked (roadmap row C9, unit C9-8). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** a page that has gone out says so and when, and can be seen as it went.
- **Sources:**
  - Mailchimp, "Why We Can't Stop or Edit Sent Campaigns", https://quickbooks.intuit.com/learn-support/en-us/help-article/tax-filing-status/stop-edit-sent-campaigns/L95Rbj2JW_US_en_US (from search text, 2026-12-29): the page of a sent campaign cannot be edited, and what people received does not change. Its reports list each campaign that was sent.
  - The studio's own Published, a post's last stage, which keeps a version (ADR 0258), Status in Properties, and Compare in Version history.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | Sent | What the campaign is now. |
| 2 | text | [day and hour] | When it went. |
| 3 | button | View email | Shows it as it went. |

## Steps

1. The writer chooses Sent under Status. A version is kept, and the page says Sent and the day over its words.
2. They change the price across the project. The page is listed under *Not changed*.
3. Asked what people received, they open the page. Properties shows the words as they went.

## Sizes, states and gestures

- A Format says whether its page goes out, and in which word: Sent for an email and a phone message, Published for an ad. A page with stages of its own, a post, has Published among them already.
- Status keeps Draft, Revised and Final. Choosing one of them, or Undo, takes Sent off; the version stays in Version history.
- A day that is not set, or is still to come, becomes today.
- Nothing here sends anything, and there is no Calendar for it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Published | An ad's word for it, as Meta's own. | ADR 0259 point 8 |
| 1 | Changed since it was sent | Mailchimp refuses the typing. No Status here stops a hand, so the page says that its words are not the ones that went. | ADR 0259 point 8 |
| 1 | Compare | Beside it: the version that went and the page as it is now, by Version history's word. | ADR 0259 point 8 |
| 2 | Day | The day, for a page with no such row of its own. | ADR 0259 point 8 |
| 3 | As it was sent | The card's name in Properties, with the words in it. | ADR 0259 point 8 |
| 3 | Open | The whole of it, as a version. | ADR 0259 point 8 |
