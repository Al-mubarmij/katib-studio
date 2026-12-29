# An email in the inbox

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what a real campaign lacked (ADR 0259 point 11, `../what-a-campaign-lacked-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** the writer sees the row their email will be in an inbox, before anybody opens it, with the reader's name and without it.
- **Sources:**
  - Mailchimp, About preview text, https://mailchimp.com/help/about-preview-text/ (read 2026-12-29): the preview text stands beside the subject line and the From name; where none is written the first words of the email are shown; most mail programs show only some of it.
  - Mailchimp, Getting started with merge tags, https://mailchimp.com/help/getting-started-with-merge-tags/ (read 2026-12-29): a default value stands where a contact has nothing for a field; without one the place is blank.
  - Apple, iPhone User Guide, Mail, https://support.apple.com/guide/iphone/iph461684497/ios (through a search's summary, 2026-12-29): two lines of the email under its subject, unless the reader chooses another number.
  - Gmail publishes neither its width nor its cut. The computer's row is measured at the studio's own numbers, 720 px of letters 14 px high, which stand in `sent/SentPreview.tsx`.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | [From name] | Who it is from, first in the row. |
| 2 | text | [the subject] | One line, cut at the row's end. |
| 3 | text | [the preview text, then the email's own first words] | What comes after the subject. |
| 4 | text | [the hour] | At the row's end, where the email has one. |
| 5 | field | Default merge tag value | What stands for a contact with nothing in the field. |

## Steps

1. The writer opens Preview on an email. The inbox stands beside the page, on a phone's width and on a computer's.
2. Where a {field} is in what an inbox shows, each list has two rows: one for a reader whose name is known, one for a reader whose is not.
3. They type an example and what stands without it, and the rows change with them. The email keeps its {field}.
4. A press on a row goes to the words in the page.

## Sizes, states and gestures

- On a phone: the subject on one line, two lines after it. On a computer: the subject and what follows on one line, as far as it reaches.
- A row runs the way its subject does, an Arabic one from the right with its hour at the left.
- What stands for a field is the project's, so the six emails of a sequence have it once.
- It opens with Preview and stays as one goes from email to email, and closes with it.
- An email's row on a phone, and on a tablet held upright, is Preview in the page's place.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | From | The fact's name in the Inspector. A grey bar stands in the row where it is empty. | ADR 0259 point 11 |
| 5 | Example | What the reader's name might be, for looking only. | ADR 0259 point 11 |
| 5 | If missing | The default, in the words of the case it is for. | ADR 0259 point 11 |
| — | Fields | The card's name in the Inspector. | ADR 0259 point 11 |
| — | Inbox · Phone · Computer | The pane's name, and its two lists. | ADR 0259 point 11 |
| — | With [field] · Without [field] | Each row's name, for a screen reader. | ADR 0259 point 11 |
| — | Day · Hour · Goes to | The facts of the email. | ADR 0259 point 11 |
