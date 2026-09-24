# Access ended

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-12._

- **Pattern:** What a person sees when they open a shared item after their access to it has ended, or after it was deleted.
- **Sources:** six, read on the date below; two of them only in the S-1 grounding's search summaries of 2026-09-23. No source documents a notice shown inside an item that is already open at the moment access ends; all describe what opening the item shows afterwards. Google Docs shows "You need access" with a way to ask for it; Notion shows a "No access" state with a request control, and its own help page speaks of being "prompted to request access"; Figma shows its 404 page, "Something went wrong" or "You don't have permissions", and tells the person to ask the owner. For a deleted item, Figma shows the same 404 page; Google Drive keeps an item the owner put in the Trash open to the others until it is deleted forever (`deleting-a-shared-item.md`), and no Google or Notion source gives the words shown after that. The record follows Google Docs, the shape two of the three share (a page that says the person has no access and lets them ask for it) and the one whose words were read, though only in a search summary; Docs' own help gives the request's words first-hand.
  - The S-1 grounding, `reference/shared-projects-grounding-2026-09-23.md` part A §3 and §9, search summaries of 2026-09-23: Google Docs, support.google.com/docs/answer/6239515 ("Opening a link without access shows a 'You need access' message with a 'Request access' (or 'Request edit access') control"); Notion, notion.com/help/sharing-and-permissions ("Opening a page with no access at all shows a 'No access' state with a request control")
  - Google Docs Editors Help, "Can't edit a file": https://support.google.com/docs/answer/6239515 ("Someone else with edit access removed your permission to edit."; "Click Request edit access. If you want, add a note to the owner of the file. Click Send request. The owner will get an email notification and can open the file to give you edit access."; "To request access, you need to be online.")
  - Figma Help, "Error 404 when loading Figma files": https://help.figma.com/hc/en-us/articles/23431834395671-Error-404-when-loading-Figma-files ("If you receive a Something went wrong message or Error 404, it's typically caused by an issue with file permissions and your level of access to that file."; "Your access to the file has been removed"; "The file may have been deleted"; "Reach out to the file owner to request access.")
  - Figma Help, "My files are not opening": https://help.figma.com/hc/en-us/articles/360040528973-My-files-are-not-opening ("404 page or 'You don't have permissions'"; "If you open a file link and get a 404 page, the two most common explanations for this are: You don't have access to the file. The file has been deleted")
  - Figma Help, "Remove or adjust access": https://help.figma.com/hc/en-us/articles/360040530793-Remove-or-adjust-access ("They can't open or edit the file or folder unless they still have inherited access")
  - Notion Help, "I can't access my own page": https://www.notion.com/help/cant-access-my-own-page ("If you can't access your own Notion page and you're prompted to request access to it"; "It's possible your page has been moved or your page's permissions have been changed by a workspace admin.")
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | You need access | Says the person cannot open the item (Docs, search summary; Notion "No access"; Figma "You don't have permissions" or "Something went wrong"). |
| 2 | button | Request access | Opens the request (Docs, search summary; "Request edit access" for someone who can only view, Docs' help). |
| 3 | field | — | An optional note to the owner (Docs: "If you want, add a note to the owner of the file."). |
| 4 | button | Send request | Sends the request; the owner gets an email and can give access from the item (Docs). |

## Steps

1. The person's access ends, or the item is deleted. None of the sources says what an open item shows at that moment.
2. The person opens the item, from their list or its link. It does not open (Figma: "They can't open or edit the file"). The page shows row 1 and row 2 (Docs); Notion shows its No access state with a request control; Figma shows its 404 page and its help tells the person to ask the owner.
3. The person presses Request access, adds a note if they wish (row 3) and presses Send request (row 4). The owner is emailed and can give access from the item (Docs). A request needs a connection (Docs).
4. If the item was deleted, Figma shows the same 404 page. In Drive, an item the owner put in the Trash still opens for the others until it is deleted forever.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
