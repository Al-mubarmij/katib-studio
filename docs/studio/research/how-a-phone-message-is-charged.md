# How a phone message is charged

**Provenance:** Opus 5.6 · subagent · 2026-12-29

What a network counts when somebody sends an SMS, and what turns one message into two. It grounds the count of the Campaign's phone message (ADR 0259 point 11, `packages/core/src/phoneMessage.ts`).

## What was found

| # | Rule | Source | Verdict |
|---|---|---|---|
| 1 | Letters that are all in the phones' alphabet: 160 to a message, 153 to each part of a longer one | Twilio, SMS character limit; Unifonic, message parts (Arabic page) | Confirmed by both |
| 2 | One letter outside it: the whole message has 70, and 67 to a part | The same two | Confirmed by both |
| 3 | The alphabet is 128 places, listed letter by letter | Unicode's table of GSM 03.38 | Confirmed; the published table is copied into `phoneMessage.published.ts` and the count is tested against it |
| 4 | Ten signs stand behind an escape and count as two: form feed, ^ { } \ [ ~ ] and the vertical line, and € | The same table; Twilio, GSM-7 | Confirmed |
| 5 | Unicode's file gives place 0x09 as ç and says in its notes that the standard means Ç | Unicode's table; Wikipedia, GSM 03.38 | Ç is counted as plain, ç as outside |
| 6 | An emoji is a pair of UTF-16 units and counts as two; a flag is two pairs, four; an Arabic haraka is one | Follows from UTF-16, which row 2's messages are sent in | Worked out, not read as a rule |
| 7 | A curly quote or a long dash is outside the alphabet, and a gateway can replace it with the plain one | Twilio, Smart Encoding's list; Unifonic says hyphens and quotes lower the limit | Confirmed. The studio replaces nothing by itself |
| 8 | Arabic digits are outside the alphabet and Latin digits inside; an Arabic message is a 70 one with either | Unicode's table | Confirmed |
| 9 | A line break is one character | Unicode's table, 0x0A | Confirmed |
| 10 | A phone joins the parts of one message and shows them as one | Twilio, SMS character limit | Confirmed; so the preview draws one bubble |
| 11 | A Saudi gateway holds a message to 10 parts, and its page shows their number as it is typed | Unifonic, message parts | Confirmed. The studio sets no limit |

A link counts as long as it is typed. Some gateways make it shorter or longer with their own tracking, and each does it its own way, so the studio counts what is on the page. What a merge field becomes is not known before it is sent: with an example given it counts the example, and without one it leaves the field out and names it.

## Sources, read 2026-12-29

- Unicode, GSM 03.38 to Unicode, https://www.unicode.org/Public/MAPPINGS/ETSI/GSM0338.TXT
- Twilio, What is GSM-7 character encoding, https://www.twilio.com/docs/glossary/what-is-gsm-7-character-encoding
- Twilio, SMS character limit, https://www.twilio.com/docs/glossary/what-sms-character-limit
- Twilio, Smart Encoding's list of characters, https://www.twilio.com/docs/messaging/services/smart-encoding-char-list
- Unifonic, أجزاء الرسالة, https://docs.unifonic.com/articles/ar-docs/understanding-sms-message-parts
- Wikipedia, GSM 03.38, https://en.wikipedia.org/wiki/GSM_03.38
- A second Saudi gateway's support page did not give its text to a fetch, and nothing rests on it.
