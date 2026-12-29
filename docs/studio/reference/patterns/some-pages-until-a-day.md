# Some pages, until a day

_A pattern record (ADR 0237), written from `TEMPLATE.md` for what a campaign lacked (roadmap row C9, unit C9-12). Provenance: Opus 5.6 · subagent · 2026-12-29._

- **Pattern:** somebody is let into part of a shared project, or until a day, or both. It is set while they are invited and changed after from their own row.
- **Sources:** read on 2026-12-29; what each says and does not say is in `docs/studio/research/some-pages-until-a-day.md`.
  - Google Drive Help, https://support.google.com/drive/answer/7166529: the menu beside a person's name in the Share window, **Add expiration**, a date, **Save**.
  - Google Workspace Updates, October 2022, https://workspaceupdates.googleblog.com/2022/10/expiring-access-controls-google-drive.html: the same while sharing, for every role.
  - Slack Help, https://slack.com/help/articles/202518103-Understand-guest-roles-in-Slack: a guest has the channels chosen for them and a time limit, and may not add or remove anybody.
  - Notion Help, https://www.notion.com/help/sharing-and-permissions: a guest is on a page and what is under it, a page put there later too; of two ways in, the broadest is the one they have.
  - Google Drive Help, https://support.google.com/drive/answer/2565956: an edited copy that may no longer be sent stays with the person who edited it.
- **Date:** 2026-12-29

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Add expiration | In the menu beside a person's name, or while they are added: asks for their last day (Drive). |
| 2 | field | [date] | The day their access ends (Drive). |
| 3 | button | Save | Keeps it (Drive). |
| 4 | other control | [channels] | What the guest is in, chosen one by one (Slack). |
| 5 | text | [date] | On the person's row: the day they have it until (Drive, Slack). |

## Steps

1. The writer types an address in Share. Under the role are the pages, All pages until they say otherwise, and Until….
2. With Some pages, the project's list opens under it with a box to each: Facts, Names and terms and Materials where the project has them, then the folders with their pages, then the rest. Nothing is ticked. Send waits for a page or a folder.
3. The person's row says how much they have and until when.
4. In the same menu as their role, Some pages… and Until… open the two again, with Cancel and Save.
5. When the day is over the row stays and says so. The person gets "You need access" with Request access ([access-ended.md](access-ended.md)).

## Sizes, states and gestures

- The day is the whole of that day in the project's time zone, by the server's clock.
- A folder is ticked as a folder. Its pages are ticked with it and cannot be unticked one by one; a page put in later is seen.
- Whoever has some pages or a last day shares nothing and is not offered the project's ownership.
- A source or a picture brought in by somebody with some pages is kept on the page they are on, and they change and remove it there. One the project keeps for all its pages opens and is greyed.
- The list scrolls in itself past 40% of the window's height. On a phone the two stand in the Share sheet, whose bar has Cancel and Save.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Until… | The studio's word for a last day already, on new words ([words-with-a-last-day.md](words-with-a-last-day.md)) | ADR 0259 point 10, ADR 0039 |
| 1 | until [day] | The same, on the person's row before the day | ADR 0259 point 10 |
| 5 | [pages] · [day] | Both, on one line under the name | ADR 0259 point 10 |
| 5 | Ended [day] | On the row once the day is over; no source shows a word for it | ADR 0259 point 10 |
| 4 | Pages | What a project is made of here, where Slack has channels; named for a screen reader | ADR 0259 point 10 |
| 4 | All pages | The whole project, which is what everybody had before | ADR 0259 point 10 |
| 4 | Some pages | The other choice | ADR 0259 point 10 |
| 4 | Some pages… | The same from the menu of somebody already in the project | ADR 0259 point 10 |
| 4 | Facts | The project's list has it by this name | ADR 0259 point 10 |
| 4 | Names and terms | The same | ADR 0259 point 10 |
| 4 | Materials | The same | ADR 0259 point 10 |
| 4 | [n] settled | How many facts they will see: an open one is not given | ADR 0259 point 10 |
| 4 | Untitled | A page with no title, as everywhere | ADR 0259 point 10 |
| 4 | Anyone who has the link sees every page. | The General access line where somebody has some pages: of two ways in the broadest is what they have (Notion), so the link goes past what was chosen | ADR 0259 point 10 |
| 3 | Access could not be changed. Try again. | Nothing was changed, said under the fields | ADR 0237 C-4 |
| 2 | That day has passed. | The server's clock says the day is over in the project's time zone | ADR 0237 C-4 |
| 4 | “[title]” is no longer shared with you. | A page taken from somebody who has it open: it closes | ADR 0259 point 10 |
| 4 | Your offline changes to [project] are in your Notebook. | What they wrote and can no longer send, with Open. Drive leaves the edited copy with its person | ADR 0259 point 10 |
| 4 | You can change only the pages you see. | Why what is the project's is greyed for somebody with some pages, in the form a role's limit has ("You can comment, but not edit") | ADR 0259 point 10 |
