# Deleting a material for good

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit C9-4 (ADR 0259 point 2), after a campaign in which a customer asked for her voice to be deleted._

- **Pattern:** One item that other work was made from is taken out of everything that keeps it, the earlier versions too. It is asked once and cannot be undone. What is left for a person to do is named, and so is what nobody can reach.
- **Sources:** read on the date below. GitHub's guide is the one source for the whole act: a file taken out of the latest version is still in every earlier one, so the history is rewritten, and the guide says what stays out of reach. Zotero gives the act on a research item (first Trash, then for good) and the list of deletions its sync keeps, so that a device that was away does not bring an item back. The question's sentences are Figma's, from `deleting-a-shared-item.md`.
  - GitHub Docs, "Removing sensitive data from a repository": https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository (after the history is rewritten the data can still be reached in clones and forks: "You cannot remove sensitive data from other users' clones of your repository"; it warns that one merge from an old copy brings it back)
  - Zotero Documentation, "Collections and Tags": https://www.zotero.org/support/collections_and_tags ("Move Item(s) to Trash…" on an item's menu; "Delete Permanently…" in the Trash)
  - Zotero Documentation, "Web API v3 Syncing": https://www.zotero.org/support/dev/web_api/v3/syncing (`GET …/deleted?since=…`: the ids of what was deleted, which each client takes out of its own library)
  - Figma, the permanent delete's dialog, and its Trash's menu: `deleting-a-shared-item.md` rows 8 to 11.
- **Date:** 2026-12-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Delete Permanently… | Starts it, on one item (Zotero; Figma "Permanently delete"; Drive "Delete forever"). |
| 2 | text | You're about to delete the file [name] forever. You won't be able to restore it. | Says what goes, and that it cannot be undone (Figma). |
| 3 | list | the places still to be dealt with | GitHub: the pull requests that still reference the data, listed for the person to go through. |
| 4 | text | You cannot remove sensitive data from other users' clones | Says what the act does not reach (GitHub). |
| 5 | button | Permanently delete | Does it (Figma). |
| 6 | button | Cancel | Keeps the item (Figma). |

## Steps

1. The person chooses row 1 on the item. A window asks (rows 2 to 6).
2. They may go to a place in the list first, and come back.
3. They press row 5. The item leaves the latest version and every earlier one (GitHub).
4. The list of places stays until each has been dealt with by the person.
5. The product keeps the item's id. A device that was away takes the item out when it returns, and cannot send it again (Zotero; GitHub warns that one merge brings it back).

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Delete "[title]" for good… | The studio's Trash already has "Delete forever", for a document or a project already in it. This act is on a material, which has no Trash: Remove takes it off the page and ⌘Z brings it back. The words are the design's | ADR 0259 point 2; ADR 0244 §6 |
| 1 | shown to the project's owner alone | As Move to trash and Delete forever are, in a shared project; in a project of the writer's own it is always there | ADR 0236 §2a |
| 2 | Delete for good | The window's title, the words of the row that opened it | ADR 0034 |
| 2 | This deletes “[title]”, its file and every link to it from this project and all its earlier versions, for everyone in it. It cannot be undone. | Figma's two sentences, with what goes named, since the earlier versions go too. "Its file" shows for a material that has one, and "for everyone in it" in a shared project | ADR 0259 point 2 |
| 2 | This deletes “[title]”, its file and every link to it from this project and all its earlier versions. It cannot be undone. | The same, in a project of the writer's own | ADR 0259 point 2 |
| 2 | This deletes “[title]” and every link to it from this project and all its earlier versions, for everyone in it. It cannot be undone. | The same, for a material with no file, in a shared project | ADR 0259 point 2 |
| 2 | This deletes “[title]” and every link to it from this project and all its earlier versions. It cannot be undone. | The same, for a material with no file, in a project of the writer's own | ADR 0259 point 2 |
| 3 | Its words are also on your pages, in [places]. They stay until you take them out. | The places are the pages where the material's words stand: each a row that opens the page at those words | ADR 0259 point 2 |
| 3 | Untitled | A page with no title yet, as everywhere in the studio | ADR 0034 |
| 4 | A copy somebody has already downloaded still has it. [server] [folder] Words you quoted from it stay in earlier versions of your pages. | GitHub's clones, in the studio's word for a `.ktb`. A page's earlier versions keep the writer's own page as it was, so the words quoted on it are named here before the press | ADR 0259 point 2 |
| 4 | A copy somebody has already downloaded still has it. The server keeps a copy of it for up to 30 days more. [folder] Words you quoted from it stay in earlier versions of your pages. | In a shared project. The server's recovery goes back 30 days, and what it holds goes with them | ADR 0240 point 3; ADR 0004, no claim on screen the studio does not keep |
| 4 | A copy somebody has already downloaded still has it. [server] [folder] Words you quoted from it stay in earlier versions of your pages, and in what was approved. | Where somebody has approved a page of the project: a yes keeps the words it was given for (C9-5) | ADR 0259 points 2 and 3 |
| 4 | A copy somebody has already downloaded still has it. The server keeps a copy of it for up to 30 days more. [folder] Words you quoted from it stay in earlier versions of your pages, and in what was approved. | The same, in a shared project | ADR 0259 points 2 and 3 |
| 4 | So do the copies in your folder “[folder]”. | In a project of the writer's own, when the browser no longer lets the studio write in the backup folder. While it does, those copies are rewritten and nothing is said | ADR 0115 |
| 5 | Delete for good | The row's own words | ADR 0259 point 2 |
| 5 | Deleting… | The button, while it is done | ADR 0259 point 2 |
| 5 | Sorry, it could not be deleted. / Check your connection and try again. | Under the text, when it was not done: `a-problem-with-the-service.md`'s two lines. On this device the second is "Try again." | ADR 0237 C-2 |
| Step 4 | Deleted for good | The same window's title, once it is done | ADR 0259 point 2 |
| Step 4 | Its words are still on your pages, in [places]. They stay until you take them out. | The same list, with one button | ADR 0259 point 2 |
| Step 4 | The server is still going over the earlier versions. | Over the list, while that is so | ADR 0259 point 2 |
| Step 4 | Done | The one button, as in the studio's other windows that ask nothing | ADR 0259 point 2 |
| Step 4 | Deleted for good: [title]. | A notice, below | ADR 0237 C-4 |
| Step 4 | Words of [title] are still on the pages. | A notice, below | ADR 0237 C-4 |
| Step 4 | None of the words of [title] are on the pages now. | A notice, below | ADR 0237 C-4 |

## The studio's messages

| Words | Form | Act | Where |
|---|---|---|---|
| Deleted for good: [title]. | toast | Delete for good, when none of its words are on a page | `ForGoodWindow.tsx` |
| Words of [title] are still on the pages. | stays with Show | Closing the list, or going to a place in it, while places are left | `ForGoodWindow.tsx` |
| Show | the action on the line above | Opens the list again | `ForGoodWindow.tsx` |
| None of the words of [title] are on the pages now. | toast | The last of them left the page | `ForGoodWindow.tsx` |
| Imported [number] documents. [number] materials were left out, deleted for good before. | toast | Adding a `.ktb` that holds materials this device deleted for good | `ktbArchive.ts`, `importChosenKtb` |
