# [Pattern]

_A pattern record writes down an established UI pattern, its layout and its words, from published sources about UI and UX: design systems' pattern pages (GOV.UK, Material, Apple's Human Interface Guidelines, Atlassian, Shopify Polaris, IBM Carbon), galleries of real products' screens (Mobbin, Page Flows), UX research (Nielsen Norman Group, Baymard), or a product's own documented screen (ADR 0237). Copy this file to `<pattern>.md` in this folder, fill every part, and give it a row in `../INDEX.md`. A studio surface that cites a record may show only the words written here, in Elements or in Differences; `apps/studio/src/app/precedents.test.ts` fails on any other word. Nothing here is guessed: an element no source gives is left out._

- **Pattern:** [what the person does here, in plain words]
- **Sources:** [each source's name and address; where they differ, which one this record follows and why]
- **Date:** [the day the sources were read, as YYYY-MM-DD]

## Elements

_Every element, in the order the pattern shows it. Kind is one of: heading, text, field, button, link, menu item, toggle, other control. Words are exactly what the sources show, with the same capitals and punctuation, one text to a row; write `—` when the element has no words. A part that changes with what was typed goes in square brackets: `We sent a 6-digit code to [address].`_

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | [kind] | [the exact words] | [what pressing or typing here does] |

## Steps

_From one screen to the next: what the person does, then what the screen shows._

1. [What the person does.] [What the screen shows next.]

## Differences

_Only where the studio must differ: a word the vocabulary table reserves, a studio rule such as greyed-not-hidden, the Arabic chrome. Element is the record's `#`. Every row needs all four cells. Nothing else may differ._

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| [#] | [the words the studio shows instead] | [why the studio must differ] | [the ADR, or the owner's words and their date] |
