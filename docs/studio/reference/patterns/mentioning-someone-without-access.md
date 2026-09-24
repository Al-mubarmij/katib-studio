# Mentioning someone without access

_A pattern record (ADR 0237), written from `TEMPLATE.md` for ADR 0236's unit S-15._

- **Pattern:** Typing @ in a comment for a person who cannot open the file, and what happens when the comment is posted.
- **Sources:** four products' help pages, read on the date below, Google's in five copies from 2016 to now. The four products do four different things. Google's help said from 2016 to at least February 2024 that the person commenting "will be asked to share the file"; by January 2025 it said instead that the person mentioned "can ask you to share the file". Microsoft asks the person commenting to give access. Figma offers only people who can already open the file, or have commented on it, and says to invite anyone else first. Notion lets the mention stand and tells no one. The record follows the ask at posting, Google's longest-standing line and Microsoft's today, the form ADR 0236's row S-15 names; Google's present line is kept in the Steps. No source read gives the words of the ask, whether it offers a role, or what happens when the person declines, so the record writes none of them.
  - Google Docs Editors Help, "Use comments, action items & emoji reactions", as it is now: https://support.google.com/docs/answer/65129 ('Anywhere in your comment, enter "@" and their name or email address. When the correct person is suggested, click their name.'; "Click Comment."; "They will receive an email notification with your comment."; "Tip: If you add someone who doesn't have permission to access the file, they can ask you to share the file.")
  - The same page as the Internet Archive kept it on 2016-02-07, 2020-07-08 and 2024-02-10: http://web.archive.org/web/20160207130018/https://support.google.com/docs/answer/65129, http://web.archive.org/web/20200708043657/https://support.google.com/docs/answer/65129?hl=en and http://web.archive.org/web/20240210211300/https://support.google.com/docs/answer/65129 ("Note: If you add someone who doesn't have permission to see the file, you will be asked to share the file."); the copy of 2025-01-14 already carries the new line: http://web.archive.org/web/20250114193807/https://support.google.com/docs/answer/65129
  - Microsoft Support, "Use @mention in comments to tag someone for feedback": https://support.microsoft.com/en-us/word/use-mention-in-comments-to-tag-someone-for-feedback ("(If they don't already have permission to open the document, you'll be asked to provide that)."), and its screen of a comment: https://support.microsoft.com/en-us/word/media/mention-comments.png (the mention "@John Smith" in blue; the reply box "@mention or reply...")
  - Figma Learn, "Comment on files", its part "Mention a collaborator": https://help.figma.com/hc/en-us/articles/360041068574 (who can be mentioned, by plan; "Figma will show mentions in blue text."; "Note: If you'd like to mention someone who is missing from your list, then you will need to invite them to the file first.")
  - Notion Help, "Comments, mentions & reactions": https://www.notion.com/help/comments-mentions-and-reminders ("Note: If you @-mention someone on a page that they don't have access to (like one of your private pages), they will not be notified.")
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | field | @mention or reply... | The box under a comment, for a reply that may mention someone (Microsoft's screen). Google: "Insert and type a comment." |
| 2 | other control | [name] | A person suggested as their name or email address is typed after @; clicking the name puts them in the comment (Google; Figma "Figma will suggest collaborators based on your history"). |
| 3 | text | @[name] | The person, in the comment, in blue (Figma; Microsoft's screen). |
| 4 | button | Comment | Posts the comment, and sends the person mentioned an email with it (Google). Figma's is "Submit". |

## Steps

1. The person types @ in a comment, then a name or an email address (Google, Microsoft, Figma, Notion). Row 2 lists the matches. Figma lists only people who can open the file or have commented on it, and, by plan, team members and people the person has recently worked with; someone else "you will need to invite ... to the file first".
2. The person clicks a name. It shows in the comment as row 3.
3. The person presses row 4 and the person mentioned cannot open the file. Google's help up to February 2024: "you will be asked to share the file". Microsoft: "you'll be asked to provide that". The record follows this: the ask comes when the comment is posted. Its words, whether it offers a role, and what happens on a no are in no source read.
4. Google's help by January 2025 describes the other side instead: the person mentioned gets the email and "can ask you to share the file", an access request (`a-waiting-access-request.md`). Notion sends nothing: "they will not be notified."

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
