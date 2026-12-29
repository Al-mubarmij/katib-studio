# What a sheet of ads has when it goes to a platform, and when it comes back

**Provenance:** Opus 5.6 · subagent · 2026-12-29

What the ad platforms call a row's name, its state, its reason and its figures. It grounds `ads.csv` and *Bring in a sheet* (ADR 0259 point 9, `packages/core/src/adSheet.ts`). What a platform takes of an ad's texts is in [ad-variant-matrix-platforms.md](ad-variant-matrix-platforms.md).

## What was found

| # | What | Source | Verdict |
|---|---|---|---|
| 1 | A sheet is brought in by choosing a file, reading its column headers, and correcting a wrong one from a list | Google Ads Editor Help, "Import a CSV file", support.google.com/google-ads/editor/answer/30564, read through a fetch tool | Confirmed; copied |
| 2 | What the sheet would change is listed first, and then kept or rejected, all of it or one by one | The same page; and answer/38666 from search text | Confirmed; the studio takes all of it, with one Undo |
| 3 | Google's sheet has a row for each ad and a column for each headline and description | answer/57747, from search text | Confirmed from search text only |
| 4 | An ad that may not run is "Disapproved" at Google, with a "Policy details" column beside "Approval status" | support.google.com/google-ads/answer/6327680 and 9338593, from search text | Search text only |
| 5 | Meta says "Rejected", and its exported table has "Amount spent (USD)" and "Results" | coinis.com/how-to/csv-export-facebook-ads, graphed.com, from search text | Second-hand |
| 6 | The exact header of the state column in a file downloaded from either screen | Not found | Open. So the studio knows a state by what its cells say, in English or Arabic, and the writer may choose the column |

## What the studio does with it

One word, Refused, for the three. A column's own name is kept for a figure, so a sheet from any platform reads as it was. Nothing is added up.
