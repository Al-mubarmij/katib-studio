# One example at a time

_A pattern record (ADR 0237), written from `TEMPLATE.md` for a count (roadmap row CY, `../two-instruments-design-2026-12-27.md`). Provenance: Opus 5.6 · subagent · 2026-12-27._

- **Pattern:** a person goes through a long list one item at a time and answers the same question about each, with a button or a push of the thumb, and the next item is there at once.
- **Sources:**
  - Covidence, "Can I undo a vote?", https://support.covidence.org/help/can-i-undo-a-vote (read through a fetch tool 2026-12-27): on a phone "Undo last vote"; at a desk an "Undo" button; a vote is changed later where the item is listed.
  - The University of North Carolina's guide to Covidence, https://guides.lib.unc.edu/systematic-reviews/screen (read through a fetch tool 2026-12-27): the buttons "No", "Maybe" and "Yes", in that order, under one title and abstract.
  - Rayyan, "Rayyan Mobile App", https://www.rayyan.ai/rayyan-mobile-app (read through a fetch tool 2026-12-27): "Fast, intuitive screening with a simple swipe gesture."; left and right include and exclude; "Auto-scroll to the next reference after each decision"; work offline, and "Automatic real-time sync when back online".
  - **Where they differ:** Covidence has three buttons and no swipe on its page, Rayyan a swipe. The record takes both, as the phone has both: the push does what the button on its side does.
- **Date:** 2026-12-27

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [the question] | What every item is asked. It stays while the items change. |
| 2 | text | [the item] | One item, large, with who it is from under it. |
| 3 | button | No | Answers, and the next item is there. |
| 4 | button | Maybe | Leaves it for later. |
| 5 | button | Yes | Answers, and the next item is there. |
| 6 | button | Undo | Takes the last answer back, and its item is there again. |

## Steps

1. The person reads an item and presses No or Yes. The next one takes its place.
2. They pressed too soon. Undo, and it is there again with no answer.
3. They leave in the middle and come back. The first item with no answer is there.
4. The last answer shows what it came to ([a-number-and-its-pile.md](a-number-and-its-pile.md)).

## Sizes, states and gestures

- On a phone No and Yes are 64 high across the foot, with Back before them and Out after. A push of 70 or more to a side does what the button on that side does.
- In Arabic the row turns round, so No is still met first. A push and the arrow keys follow the side.
- At a desk: the arrow to a side, N and Y (ل and ن), Down for Out, Up for Back. A key held down answers once.
- An item that has an answer shows it on its button.
- In a pile that has been counted again there is nothing to press: the item's answer stands in words where the buttons are in the others, and Back goes to the item before ([a-number-and-its-pile.md](a-number-and-its-pile.md), element 11).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 4 | Out | There is no Maybe: an item that is not one to be asked is taken out of the count. Somebody who cannot decide makes the question smaller. | ADR 0261 |
| 6 | Back | The word on the approved page. With nothing to take back it goes to the item before. | ADR 0261 |
| 3 | لا | The page's own words are in the language of the question. | ADR 0261 |
| 5 | نعم | The same. | ADR 0261 |
| 4 | استبعاد | The same. | ADR 0261 |
| 6 | رجوع | The same. | ADR 0261 |
