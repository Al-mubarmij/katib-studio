# Ask, and catch up

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit C9-7 (ADR 0259 point 7). Provenance: Opus 5.6 · subagent · 2026-12-28. The box and the card a question is written in are [comments-in-a-document.md](comments-in-a-document.md) and [a-comment-on-a-phone.md](a-comment-on-a-phone.md); its email is [comment-notification-emails.md](comment-notification-emails.md)._

- **Pattern:** somebody asks one person one thing, with a day; and whoever comes back to shared work reads one list of what waits for them, what they wait for, and what moved while they were away.
- **Sources:**
  - Procore, "Create an RFI", https://support.procore.com/products/online/user-guide/project-level/rfi/tutorials/create-an-rfi (read through a fetch tool 2026-12-28): a question with Assignees, a Due Date and what it does to the schedule. "Ball In Court" is whose turn it is: the question's making gives it to the assignees.
  - Microsoft, "Catch up on changes and comments from others", https://techcommunity.microsoft.com/blog/microsoft365insiderblog/catch-up-on-changes-and-comments-from-others/4231368 (read through a fetch tool 2026-12-28): Word's Catch Up. One list with two groups, what is for you (comment tasks, mentions, replies) and what others changed in the file since you last viewed it. A press on a line goes to that comment or that edit.
  - Google Docs Editors Help, "Use comments, action items & emoji reactions", https://support.google.com/docs/answer/65129 (read through a fetch tool 2026-12-28): a comment is assigned to one person from the comment box itself, and they get an email; "For you" is the list of what waits for this person; the files with open items carry a number in Drive.
  - Google Docs Editors Help, "See what's changed in a file", https://support.google.com/docs/answer/190843 (from a search summary, not opened): what is new since you last looked, opened in the version history.
  - A date that moved (2026-12-30, each from a search summary, not opened): Asana tells the person a task is assigned to when its due date changes, https://help.asana.com/s/article/inbox and https://help.asana.com/s/article/email-notifications; it does not tell the others on the task, and they ask for it, https://forum.asana.com/t/how-do-we-get-notifications-as-a-collaborator-if-a-due-date-is-changed-on-a-task/1087816. Trello tells whoever watches a card, its members among them, when somebody else changes its due date, https://support.atlassian.com/trello/docs/watching-cards-lists-and-boards/. Outlook sends a changed time to everybody at the meeting, https://learn.microsoft.com/en-us/outlook/troubleshoot/calendaring/send-updates-prompt-not-displayed.
  - One reminder of everything (2026-12-30, each from a search summary, not opened): Accounter lists what each client still owes with when they were last reminded, and sends one reminder an address a day, https://accounter.co.za/help/statement-hub-firm/firm-reminders. Armanino's sends one email with every request outstanding and a link to each, https://intercom.help/armanino-tms-help-center/en/articles/14177434-how-to-generate-a-client-email-reminder.
  - **Where they differ:** Procore's question is a form of twenty fields and Docs' is one box ticked in a comment. The record follows Docs for the place, since a question here is about words on the page, and Procore for the day, the turn and what is held up. Word lists one file and Docs one person's comments; a project here has many pages, so the list is the project's. Of a date that moved, Trello tells its watchers and Asana the one it is assigned to. Here whoever has the post to make or to answer is told, as in Asana, and the rest read it among what changed, which is where Asana's others miss it.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | button | Catch Up | Opens the list (Word). |
| 2 | heading | For you | What waits for this person (Docs). |
| 3 | heading | Changes in [file] | What others did since this person last had the file open (Word). |
| 4 | text | [name] | Who asked, or who wrote. |
| 5 | field | Assignees | Whom the question is for (Procore). |
| 6 | field | Due Date | The day the answer is wanted by (Procore). |
| 7 | text | Ball In Court | Whose turn it is (Procore). |
| 8 | field | Schedule Impact | What is late if the answer is (Procore). |
| 9 | button | Assign | Gives the comment to a person (Docs). |
| 10 | button | Done | The question is over (Docs). |
| 11 | text | [date and time] | When. |

## Steps

1. The writer selects words, presses Comment and writes the question. "Ask somebody" opens one line under it: whom it is for, and by when. A comment already posted has the same act in its More menu.
2. The person asked is sent the email a mention sends, once, with the day in it.
3. Anybody in the project opens Catch up, or a phone's project screen, and reads three groups from the top: what waits for them, what they wait for, and what others changed since they were last here.
4. A press on a line goes to the words it is about.
5. The person asked replies, and the question is the asker's again: it stands under For you with the answer. A question given to somebody else by hand, or resolved, leaves by itself.
6. A page others moved to another day is a line for whoever is named as making it, or still owes an answer on it: from the day this person knew to the day it has, and who moved it. Everybody else reads the same words under Changed since. Moved back, it is on no list, and nobody is told of a move of their own. No email is sent for it.
7. Remind sends one email about one question to the member it waits for. Where somebody owes more than one, From others lists what they owe under their name, and Remind of all sends one email with every question still open, the earliest day first. Compare opens the page's version history on the page as it stands, against the version this person last had, or the oldest one kept.
8. Before a hand-off, a question nobody has resolved and a suggestion nobody has taken or refused are named beside the page that goes out. They stand above what else is worth knowing, and nothing is refused for them.

## Sizes, states and gestures

- On the desk Catch up is a row at the head of the project tree, with the number of lines that are for this person. A page with a line in the list has a dot beside its name, and so has a list of pages that is shut over one. The dot has words for a screen reader.
- A person who writes alone has the row only while a question of theirs is open.
- On a phone the first three lines of each group stand over the project's own lists, and Show all opens the whole list, with Remind and Compare. It is not there when the lines shown are all there is, and all of them are for this person.
- A line's title goes to its place. A press beside it, or an arrow, chooses the line, and the Inspector shows its facts, where the person, the day and what it holds up are changed.
- A day that has passed is said in words, "3 days late". Its colour says no more than the words do.
- The day is the project's, in its time zone and its numerals. The time something happened is this device's.
- For offers the project's members who can answer, by name, and takes the name of anybody else. Two members of one name are told apart by their addresses.
- What somebody who comments writes is a suggestion, and stands as one and not under Changed since. Somebody with no account has no list.
- A press on a suggestion opens its page with its card, where it is accepted or rejected.
- Somebody who has left the project keeps their name on a question they were asked, with no Remind.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Catch up | The studio's capitals. | ADR 0039 |
| 1 | In Catch up | The dot's words, for a screen reader. | ADR 0259 point 7 |
| 1 | Show all | On a phone, after the first lines. | `rows-and-lists-on-a-phone.md` |
| 1 | Nothing waits for you. | The list with no line in it. | ADR 0259 point 7 |
| 2 | From others | What this person asked and nobody has answered: Procore's turn, seen from the asker. | ADR 0259 point 7 |
| 3 | Changed since [time] | The project's pages, and since when. | ADR 0259 point 7 |
| 4 | [name] mentioned you | What the line is, in the words of the mention's email. | `comment-notification-emails.md` |
| 4 | [name] asks | On the line of a question somebody else asked. | ADR 0259 point 7 |
| 4 | [name] asks for a change | A request for a change nobody has resolved. | ADR 0259 point 3 |
| 4 | [name] answered “[words]” | The question came back. | ADR 0259 point 7 |
| 4 | [name] approved it | The answer was a yes, or a request. | ADR 0259 point 3 |
| 4 | [name] asked for a change | The answer was a yes, or a request. | ADR 0259 point 3 |
| 4 | [name] suggests “[words]” for “[words]” | A suggestion by its words, since its page may not be open. | ADR 0259 point 7 |
| 4 | [name] suggests adding “[words]” | A suggestion by its words, since its page may not be open. | ADR 0259 point 7 |
| 4 | [name] suggests taking out “[words]” | A suggestion by its words, since its page may not be open. | ADR 0259 point 7 |
| 4 | Changed by [name] | What others did on one page, on one line. | ADR 0259 point 7 |
| 4 | Approved by [name] | What others did on one page, on one line. | ADR 0259 point 7 |
| 4 | Change asked for by [name] | What others did on one page, on one line. | ADR 0259 point 7 |
| 4 | [n] comments by [name] | What others did on one page, on one line. | ADR 0259 point 7 |
| 4 | A deleted account | As in Version history. | `version-history-in-a-document.md` |
| 4 | Moved from [day] to [day] by [name] | The first day and the last, however many between. | ADR 0259 point 7 |
| 4 | Moved from [hour] to [hour] on [day] by [name] | The same, where the day stands. | ADR 0259 point 7 |
| 4 | no day | A page that had none, or has none now. | ADR 0259 point 7 |
| 4 | no hour | The same, of an hour. | ADR 0259 point 7 |
| 5 | For | The brief's word: one short line in a comment, not a form. | ADR 0259 point 7 |
| 6 | By | The same. | ADR 0259 point 7 |
| 5 | For [name] | The same, on the card. | ADR 0259 point 7 |
| 6 | by [day] | The day as a person says it. | ADR 0259 point 7 |
| 6 | by today | The day as a person says it. | ADR 0259 point 7 |
| 6 | by tomorrow | The day as a person says it. | ADR 0259 point 7 |
| 6 | [n] days late | The day as a person says it. | ADR 0259 point 7 |
| 7 | not shown | The group a line is in says whose turn it is. | ADR 0259 point 7 |
| 8 | Holds up | The pages that cannot be finished without the answer. No source has the words; Procore's are a building's schedule. | ADR 0259 point 7 |
| 8 | holds up [pages] | The same, on a line and in the field. | ADR 0259 point 7 |
| 8 | [n] pages | The same, on a line and in the field. | ADR 0259 point 7 |
| 8 | None | The same, on a line and in the field. | ADR 0259 point 7 |
| 8 | Fact | What the question is about, on a line about a fact and in its facts. How a fact is kept is `a-fact-and-its-places.md`. | ADR 0259 point 5 |
| 9 | Ask somebody | Docs' Assign gives a member a task. This asks a question, of somebody outside the project too. No source has the words. | ADR 0259 point 7 |
| 10 | Resolve | The studio's word for the end of a comment. | `comments-in-a-document.md` row 16 |
| 11 | [n] suggestions waiting | Under Before you hand off. | ADR 0259 point 7 |
| — | Remind | One email about one question; the second word while a day has not gone by. | ADR 0259 point 7 |
| — | Reminded | One email about one question; the second word while a day has not gone by. | ADR 0259 point 7 |
| — | Remind of all | One email about everything one person still owes, beside their name. | ADR 0259 point 7 |
| — | Compare | Opens the version history between two of the page's versions. | `an-approval.md` |
| — | Question | The Inspector's heading: what the line chosen is. | ADR 0259 point 7 |
| — | Mention | The Inspector's heading: what the line chosen is. | ADR 0259 point 7 |
| — | Change asked for | The Inspector's heading: what the line chosen is. | ADR 0259 point 7 |
| — | Suggestion | The Inspector's heading: what the line chosen is. | ADR 0259 point 7 |
| — | Changed | The Inspector's heading: what the line chosen is. | ADR 0259 point 7 |
| — | Moved | The Inspector's heading: what the line chosen is. | ADR 0259 point 7 |
| — | From | The Inspector's facts of a page that moved. | ADR 0259 point 7 |
| — | To | The Inspector's facts of a page that moved. | ADR 0259 point 7 |
| — | Asked | The Inspector's facts, and the act that goes to the words. | ADR 0259 point 7 |
| — | Page | The Inspector's facts, and the act that goes to the words. | ADR 0259 point 7 |
| — | Open | The Inspector's facts, and the act that goes to the words. | ADR 0259 point 7 |
| — | Sorry, that could not be changed. | In a notice; the words are the studio's for a change that failed. | `notices-that-pass.md` |

## The studio's messages

| Words | Form | Act | Where |
|---|---|---|---|
| “[name]” was sent an email. | toast | Remind | `catchUp/catchUpActs.ts` |
| “[name]” gets no emails about comments. | toast | Remind, to somebody who chose none | `catchUp/catchUpActs.ts` |
| This question has been answered. | toast | Remind, after an answer this list has not read yet | `catchUp/catchUpActs.ts` |
| These questions have been answered. | toast | Remind of all, the same | `catchUp/catchUpActs.ts` |
| The email could not be sent. Try again. | toast | Remind | `catchUp/catchUpActs.ts` |
| The version history could not be loaded. Try again. | toast | Compare | `catchUp/catchUpActs.ts` |
| This page has no earlier version. | toast | Compare, on a page nobody has kept a version of | `catchUp/catchUpActs.ts` |
