# Two versions beside each other

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what a real campaign lacked (ADR 0259 point 11, `../what-a-campaign-lacked-2026-12-26.md`). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** the writer has two pages that should differ in one thing, puts the second beside the first, and sees which words are not the same.
- **Sources:**
  - Microsoft, View and compare documents side by side, https://support.microsoft.com/en-us/office/view-and-compare-documents-side-by-side-52445547-7c07-475b-bb1d-22a98175ef04 (read 2026-12-29): View Side by Side, in the View tab, puts two open documents next to each other.
  - Google, Compare Google Docs, https://workspaceupdates.googleblog.com/2019/06/compare-docs.html (through a search's summary, 2026-12-29; its help page did not open): Tools, Compare documents, choose the other one; what differs is marked in the words.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | View Side by Side | In View. The other page stands next to this one. |
| 2 | menu item | Compare documents | The same, with what differs marked. |
| 3 | other control | [the name of the other page] | Chooses another to compare with. |
| 4 | text | [the other page's words, what differs marked] | A press goes to them on their own page. |

## Steps

1. The writer is on B-1 and presses View, Compare with another page. B-2, the next page of the same kind, stands beside it, part by part.
2. The words B-1 does not have are marked.
3. The menu of the pane's title has the project's other pages of the kind.

## Sizes, states and gestures

- It reads the other page and changes nothing in either. No third page is made of the two, as Google's Compare makes.
- It follows the writing: words changed on the open page are compared again as they are typed.
- On a phone it is a sheet over the page being written.
- With no other page of the kind the row is grey.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Compare with another page | Both products' act in one row: beside, and marked. | ADR 0259 point 11 |
| 1 | This project has no other page of this kind. | Why the row is grey. | ADR 0259 point 11 |
| 3 | Close comparison · Resize comparison | The pane's own two controls, for a screen reader. | ADR 0259 point 11 |
