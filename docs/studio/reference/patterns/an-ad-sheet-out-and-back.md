# An ad sheet, out and back

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit C9-11 (ADR 0259 point 9). Provenance: Opus 5.6 · subagent · 2026-12-29. A list whose chosen row is read in the Inspector is [a-fact-and-its-places.md](a-fact-and-its-places.md)'s; a sheet read in Materials, [a-table-read-and-filtered.md](a-table-read-and-filtered.md)'s._

- **Pattern:** the ads go out as a sheet, a row for each by its name. The sheet comes back with what the platform said of each; it is read, shown as changes that are proposed, and kept or left.
- **Sources:**
  - Google Ads Editor Help, "Import a CSV file in Google Ads Editor", https://support.google.com/google-ads/editor/answer/30564 (read through a fetch tool 2026-12-29): a file is chosen, its column headers are reviewed and a wrong one corrected from a drop-down menu, the changes are listed, and then kept or rejected.
  - Google Ads Editor Help, "Accept or reject proposed changes", https://support.google.com/google-ads/editor/answer/38666 (from search text, 2026-12-29).
  - Google Ads Editor Help, "Prepare a CSV file", https://support.google.com/google-ads/editor/answer/57747 (from search text, 2026-12-26): a row for each ad, a column for each headline.
  - Google Ads Help, "Fix a disapproved ad", https://support.google.com/google-ads/answer/9338593 (from search text, 2026-12-26), and "About ad approval status", https://support.google.com/google-ads/answer/6327680 (from search text, 2026-12-29): the status stands on the ad, with its reason.
  - Meta Ads Manager's exported table, as described at https://coinis.com/how-to/csv-export-facebook-ads (from search text, 2026-12-29): what an ad cost and brought, a column for each.
  - **Where they differ:** the platforms' sheets change an ad's words. Here a sheet never does; one that has other words says so. Their columns have fixed names, and a sheet that comes back from a person does not, so what a status column says is recognised by what is in it and the writer may choose another.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Ads | Every ad, with its words. |
| 2 | menu item | Import | Opens the choice of a file. |
| 3 | menu item | From file ... | Chooses the sheet. |
| 4 | other control | — (a column's header, a drop-down) | What the column is taken for. |
| 5 | text | — (a row: the ad, and what would change of it) | One change that is proposed. |
| 6 | button | Keep proposed changes | Takes all of them. |
| 7 | button | Reject proposed changes | Takes none. |
| 8 | text | Disapproved | On the ad, with why. |
| 9 | text | Approved | On the ad. |
| 10 | text | — (a figure under its column's name) | What the ad cost, or brought. |

## Steps

1. The writer hands over the folder. `ads.csv` has a row for each ad, by a name that is given once and never changes.
2. The sheet comes back. She drops it on the project, or chooses it from Ads.
3. She sees it over the list of ads: what would change of each, which names are not in the project, which ads are not in the sheet, and the columns it was read by, any of which she may change.
4. She keeps the changes, or cancels and nothing was taken.
5. The refused ads stand first in Ads, each with its reason. What the others cost and brought stands beside their words.
6. She writes a refused ad again. The words that were refused stay in Properties, with why.

On a phone an ad is a screen of its own, and Keep is in the bar.

## Sizes, states and gestures

- Nothing is added up, put in order by a figure, or coloured (ADR 0004).
- An ad in two languages is two ads, as whoever buys them has two.
- A sheet in which no ad of the project is found, dropped on the project, becomes a material as any file does. Chosen from Ads, it says so.
- A figure keeps the name its column had, and may be typed by hand.
- Who may only comment reads all of it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Ad | The Inspector's card, of the ad that is pressed. | ADR 0259 point 9 |
| 1 | No ads yet. | The list with nothing in it. | ADR 0259 point 9 |
| 1 | No ad selected. | The Inspector beside the list. | `an-inspector-with-nothing-chosen.md` |
| 1 | Untitled | An ad with no name of its own. | ADR 0039 |
| 1 | Name | What it went out by. | ADR 0259 point 9 |
| 1 | Leads to | The address a press goes to. | ADR 0259 point 9 |
| 1 | Open | Goes to the ad's page. | ADR 0039 |
| 1 | Back to Ads | The way back, on a phone. | `the-instruments-on-a-phone.md` |
| 2 | Bring in a sheet… | Import is what the studio calls making a project of a file. | ADR 0039 |
| 2 | Bring in a sheet | The same, on a phone's own button. | ADR 0039 |
| 2 | Bring in an ad sheet… | The same in the File menu, where nothing else says of what. | ADR 0039 |
| 3 | Choose another… | The sheet had none of these ads. | ADR 0259 point 9 |
| 3 | None of this project’s ads is in this sheet. | Why nothing is shown. | ADR 0259 point 9 |
| 4 | Columns | The group's name, for a screen reader, and a phone's heading. | ADR 0259 point 9 |
| 4 | Status | Which column says refused or accepted. | ADR 0259 point 9 |
| 4 | Reason | Which column says why. | ADR 0259 point 9 |
| 4 | None | No column of the sheet. | ADR 0039 |
| 5 | Changes | The list's name. | ADR 0259 point 9 |
| 5 | Nothing in this sheet is new. | Every row says what is known. | ADR 0259 point 9 |
| 5 | The sheet has other words | Its words are not the ad's; they are not taken. | ADR 0259 point 9 |
| 5 | [which]: [names] | Names that are not in this project, not in this sheet, in more than one row, or with no change. | ADR 0259 point 9 |
| 6 | Keep changes | Nothing here is called proposed; the list says what they are. | ADR 0259 point 9 |
| 6 | Keep | The same, in a phone's bar. | `the-instruments-on-a-phone.md` |
| 7 | Cancel | Leaves the sheet. | ADR 0039 |
| 8 | Refused | Three platforms have three words, Disapproved, Rejected and Refused; one of them says it everywhere. | ADR 0259 point 9 |
| 8 | Refused: [why] | The same with its reason. | ADR 0259 point 9 |
| 8 | Refused words | Each time it was, with the words that were. No source has it. | ADR 0259 point 9 |
| 9 | Accepted | An ad that was refused and is not now. | ADR 0259 point 9 |
| 10 | Cost | What a new figure may be called, before it has a name. | ADR 0259 point 9 |
| 10 | New figure | The field for a figure's name, for a screen reader. | ADR 0259 point 9 |
| 10 | Its figure | The field beside it. | ADR 0259 point 9 |
| 10 | Add a figure | The same, on a phone. | ADR 0259 point 9 |
| 10 | Figure | The same, in its sheet. | ADR 0259 point 9 |
