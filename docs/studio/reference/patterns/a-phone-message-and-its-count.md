# A phone message and its count

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what a real campaign lacked (ADR 0259 point 11, `../what-a-campaign-lacked-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** somebody types a message for a phone, sees how many characters it is charged as and how many messages it goes out as, and sees it on a phone.
- **Sources:**
  - Unifonic, message parts, https://docs.unifonic.com/articles/ar-docs/understanding-sms-message-parts (read 2026-12-29): a Saudi gateway's page shows the number of parts as the message is typed; 160 and 153, or 70 and 67 with an Arabic letter or a special sign.
  - Twilio, SMS character limit, https://www.twilio.com/docs/glossary/what-sms-character-limit (read 2026-12-29): how a longer message is parted and joined again on the phone.
  - Twilio, Smart Encoding's list, https://www.twilio.com/docs/messaging/services/smart-encoding-char-list (read 2026-12-29): the curly quotes and long dashes that are replaced so that a message keeps its 160.
  - The counting itself: `../../research/how-a-phone-message-is-charged.md`.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | [the message] | Is typed on the page. |
| 2 | text | [used] of [room] · [parts] messages | Stands under the words and changes with them. |
| 3 | text | [the sender's name] | Over the message, on the phone. |
| 4 | text | [the message, in a bubble] | One bubble, however many parts it goes out as. |
| 5 | button | Use plain letters | Puts the plain quote or dash in place of the curly one. |

## Steps

1. The writer types. The line under the words says "55 of 70 · 1 message".
2. At the first character past the room it says "2 messages", and the words of the second are marked on the page and on the phone.
3. An English message with a curly quote in it says "70 because of", the sign itself, and offers the plain one.

## Sizes, states and gestures

- Each wording of the page has its own count and its own bubble. Nothing is said under an empty one.
- A field in the message counts as its example. One with no example is left out and named in the line.
- The phone stands beside the page as it is typed. On a phone, and on a tablet held upright, it is Preview.
- The line stands at the side the words begin on.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | [used] of [room], and [field] · 1 message | What a field becomes is not known, so it is left out and said. | ADR 0259 point 11 |
| 2 | Characters · Sent as | The same two facts, in the Inspector and in Properties. | ADR 0259 point 11 |
| 3 | — | A grey bar, where no name is given (ADR 0233). | ADR 0259 point 11 |
| 5 | 70 because of | The Inspector's row the button stands in. A gateway replaces the signs without asking; here the writer does. | ADR 0259 point 11 |
| 5 | a hidden space | A sign that cannot be seen goes by its name. | ADR 0259 point 11 |
| — | Day · Hour · Goes to · From | The facts of the page. | ADR 0259 point 11 |
| — | Phone | The pane's name. | ADR 0259 point 11 |
| — | Nothing written yet | On the phone, before the first word. | ADR 0259 point 11 |
| — | 1 wording · [n] wordings | The status bar's count of the page's parts. | ADR 0259 point 11 |
