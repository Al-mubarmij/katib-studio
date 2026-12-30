# Two versions beside each other

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what a real campaign lacked (ADR 0259 point 11, `../what-a-campaign-lacked-2026-12-26.md`), and for what went live (point 3, job 45 of `../copywriting-studio/08-one-real-job.md`; Opus 5.6 · subagent · 2026-12-30). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** the writer has two pages that should differ in one thing, puts the second beside the first, and sees which words are not the same.
- **Sources:**
  - Microsoft, View and compare documents side by side, https://support.microsoft.com/en-us/office/view-and-compare-documents-side-by-side-52445547-7c07-475b-bb1d-22a98175ef04 (read 2026-12-29): View Side by Side, in the View tab, puts two open documents next to each other.
  - Google, Compare Google Docs, https://workspaceupdates.googleblog.com/2019/06/compare-docs.html (through a search's summary, 2026-12-29; its help page did not open): Tools, Compare documents, choose the other one; what differs is marked in the words.
  - Microsoft, Compare document differences using the legal blackline option, https://support.microsoft.com/en-us/office/compare-document-differences-using-the-legal-blackline-option-bfc3bd44-9d79-4b01-9ebd-3b1f2fc4dc26 (through a search's summary, 2026-12-30; the page does not open to a reader of this kind): an original and a revised document, what differs marked, and each difference accepted or rejected. What is live follows it.
- **Date:** 2026-12-29, 2026-12-30

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | View Side by Side | In View. The other page stands next to this one. |
| 2 | menu item | Compare documents | The same, with what differs marked. |
| 3 | other control | [the name of the other page] | Chooses another to compare with. |
| 4 | text | [the other page's words, what differs marked] | A press goes to them on their own page. |
| 5 | menu item | Compare | On a material, in its ⋮: its words are the revised document and the open page is the original. |
| 6 | button | Accept | The revised words take the place of the original's. Leaving them alone is rejecting them. |

## Steps

1. The writer is on B-1 and presses View, Compare with another page. B-2, the next page of the same kind, stands beside it, part by part.
2. The words B-1 does not have are marked.
3. The menu of the pane's title has the project's other pages of the kind.
4. On the morning of the launch she pastes the live page into a material, opens it beside the approved page, and chooses Compare with the page in its ⋮. The words that differ are marked, with the approved ones under them, by whom and when.
5. She presses Put in the page. The page has the live words, as her own change, and says Changed since approved. What she leaves alone is a fault for the developer.

## Sizes, states and gestures

- It reads the other page and changes nothing in either. No third page is made of the two, as Google's Compare makes.
- It follows the writing: words changed on the open page are compared again as they are typed.
- On a phone it is a sheet over the page being written.
- With no other page of the kind the row is grey.
- What is live is read against the words the yes was given for. A part with no yes is read against the page.
- The same words written another way are the same: digits of either family, the two kinds of quotation mark, a line in capitals, spaces and direction marks.
- The site's menu and foot are marked and have no button. A line between two that were found can be put in.
- The marks are the same as Compare's on an approved page ([an-approval.md](an-approval.md)). Nothing is fetched, and nothing is counted.
- On a phone it stands in the material's own screen and in its sheet over the page.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Compare with another page | Both products' act in one row: beside, and marked. | ADR 0259 point 11 |
| 1 | This project has no other page of this kind. | Why the row is grey. | ADR 0259 point 11 |
| 3 | Close comparison · Resize comparison | The pane's own two controls, for a screen reader. | ADR 0259 point 11 |
| 5 | Compare with the [document] | The row beside *Read beside the [document]*. | ADR 0259 point 3 |
| 6 | Put in the page | *Accept* does not say where the words go. | ADR 0259 point 3 |
| 6 | [the button]: [words] | The button's name for a screen reader. | ADR 0259 point 3 |
| 6 | Take out of the page | For words the site does not have. | ADR 0259 point 3 |
| 4 | Approved, | Whose words stand under the live ones: the name, and when. | ADR 0259 point 3 |
| 4 | , [when] | After the name. | ADR 0259 point 3 |
| 4 | On the page | Whose words stand under the live ones. | ADR 0259 point 3 |
| 4 | Missing here | What the page has and the site does not. | ADR 0259 point 3 |
| 4 | No differences | The two say the same. | ADR 0259 point 3 |
