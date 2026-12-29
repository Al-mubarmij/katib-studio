# What changed since somebody last had it

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit C9-11 (ADR 0259 point 9). Provenance: Opus 5.6 · subagent · 2026-12-29. Two readings of one passage, with what differs marked, are [an-approval.md](an-approval.md)'s and [version-history-in-a-document.md](version-history-in-a-document.md)'s._

- **Pattern:** whoever builds from the work is given it again, and sees only what is another since the version they built from: what was edited, what was added, what is gone, the old beside the new.
- **Sources:**
  - Figma Help, "Compare changes in Dev Mode", https://help.figma.com/hc/en-us/articles/15023193382935-Compare-changes-in-Dev-Mode (read through a fetch tool 2026-12-29): a developer picks an earlier version from a timeline, and has it beside the current one; each layer that differs is listed as Edited, Added or Deleted, and each property with its value from both.
  - Figma Help, "Dev Mode statuses and notifications", https://help.figma.com/hc/en-us/articles/26781702258583-Dev-Mode-statuses-and-notifications (from search text, 2026-12-26): the version that was marked ready is what the next one is compared with.
  - Keep a Changelog, https://keepachangelog.com (known from use, not read for this record): what changed is said by kind, for people.
  - **Where they differ:** Figma's reader has the file and compares by themselves. Here the reader has a folder and no account, so the comparison is in the folder's first page, and the writer sees the same before sending it.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Compare changes | Opens the comparison. |
| 2 | heading | Version history | The earlier versions, by their moment; one is chosen to compare with. |
| 3 | heading | Layers | What differs, by name. |
| 4 | text | Edited | The part has another content. |
| 5 | text | Added | The part was not in the earlier version. |
| 6 | text | Deleted | The part is no longer there. |
| 7 | heading | Compare properties | Each fact of a part, as it was and as it is. |

## Steps

1. The writer says whom the folder is for: a name that had one before, somebody in the project, or a new one. It opens with what they were last given ticked, in their language.
2. Before the folder is made she sees what is another since the last one, page by page and part by part: the old words over the new, what is marked being what differs. An earlier one may be chosen instead.
3. The folder is made. Its first page says the same, with a link from each page's name to the page.
4. The project keeps what went, for whom and when, and says so. Undo lets go of it, for a folder that never went.

On a phone whom it is for, and what changed, are a screen each.

## Sizes, states and gestures

- The first folder for somebody says nothing of changes.
- What is said of the page itself (its status, its day, who gets it) stands under no language's name.
- A page that went out since says so, and so do words given a last day, or whose day moved.
- A part that only moved says so once, and its words are not repeated.
- Pages that are as they were are named in one line.
- Where the words from then are no longer kept, the page says so.
- Who may only comment makes a folder, and nothing is kept of it.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | What changed | It stands on the page and is not opened by a press. | ADR 0259 point 9 |
| 1 | For | Whom the folder is for; Figma compares for whoever looks. | ADR 0259 point 9 |
| 1 | Name | The same, on a phone's own screen for it. | ADR 0039 |
| 2 | Since | The earlier folders for the same person, by day and hour. | ADR 0259 point 9 |
| 3 | Untitled | A page with no name of its own. | ADR 0039 |
| 3 | [what became of them]: [pages] | Pages new, gone or as they were, named in one line. | ADR 0259 point 9 |
| 3 | , | Between two pages. | ADR 0259 point 9 |
| 4 | [number] changed | How many parts, beside the page's name. | ADR 0259 point 9 |
| 5 | New | A part that was not there. | ADR 0259 point 9 |
| 6 | Gone | A part that is no longer there. | ADR 0259 point 9 |
| 6 | Moved | The same words in another place, which Figma does not tell apart. | ADR 0259 point 9 |
| 7 | Title | The page's own name, as it was and is. | ADR 0039 |
| 7 | Undo | The folder never went: what was kept of it goes. | ADR 0259 point 9 |
| 7 | Kept as given to [name] | What the project keeps of it. | ADR 0259 point 9 |
| 7 | Kept as given today | The same, where nobody was named. | ADR 0259 point 9 |
