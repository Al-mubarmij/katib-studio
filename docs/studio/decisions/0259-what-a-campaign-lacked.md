# ADR 0259 — A yes, a fact, a question and a last day: what a real campaign lacked

- **Status:** Accepted (2026-12-26), on the recommended answers. The owner asked for a real campaign that "shows if the studio have everything needed or not", and on 2026-12-23 said what to do when a decision stands in the way: "do what you recommed and what you think i'll probably decide". The three points under Open to the owner are built so that another answer changes a line and not a unit.
- **Date:** 2026-12-26
- **Numbering:** 0259, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Builds on:** ADR 0258 (social media, the same job), ADR 0236 (shared projects), ADR 0011 (nothing saves itself in a writer's own project), ADR 0004 (no scores), ADR 0002 (packs are data), ADR 0237 (every surface copies a pattern record), ADR 0225 (rename in every document).
- **Amends, each in its unit's commit:** ADR 0239 I-7 (materials are the project's; files are stored since) · ADR 0191 (which pieces a Must say line is asked of) · ADR 0205 (an email carries its day and may be marked Sent) · ADR 0225 (the list of what a rename passed over) · ADR 0232 (Side by side is no longer only the Message's, nor only for reading).
- **Not built of point 7, and why:** the drawing's number in the status bar, since the tree has it; “Changed since approved” on a changed page's line, which that page's own row says; and facts, which come with C9-6. *Holds up* and *Ask somebody* are the studio's words, with no product's behind them.
- **Evidence:** `reference/what-a-campaign-lacked-2026-12-26.md`, the design with its eleven drawings and its sources; `reference/copywriting-studio/08-one-real-job.md`, the seventy jobs with what two testers saw.

## Context

Two people tried seventy jobs of one real campaign in the studio. Two could be done, 38 only with trouble, 30 not at all. Social media is ADR 0258's. Most of the rest failed for one of four reasons: what the client sent is shut away; nobody's answer is kept; nothing says what waits; and what leaves does not know that it left.

## Decision

1. **Nobody's words are lost.** When somebody returns from offline and their edits would remove words written since by somebody else, the server first keeps a version of the page as it stands.
2. **Delete for good means everywhere:** the material, its file and its links go from the pages, from every earlier version and from the server. What stays is that it happened, who did it and when. In a project on an account only its owner may. Words of it on a page are the writer's to take out: the window lists them, and the list stays until she has. A copy somebody downloaded is out of reach, and the server's own recovery holds it for up to 30 days more; the window says both.
3. **A yes covers the words it was given for.** It has a name and a moment, and a section whose words changed is no longer covered while the others are; undo brings it back. One record serves an approved page, section, picture and post, a confirmed fact, Final, and what was handed over. ADR 0258's C10-8 uses the same record. It is a comment with a verdict, *approved* or *change*, and the sections it was given for with their words as they stood; a picture is covered by its file. A second answer is a second record. A section that moved is covered still, one added later is not, and one that is gone is named. A yes to a shot of a film is to the whole shot, every column of it (ADR 0258). Undo of a change is the same letters again, so nothing is restored. Any member who may comment may answer, and somebody with no account answers on a page sent as a link (ADR 0235, C9-5). Nobody answers for somebody else: in a shared project an answer comes in from the account it names, whatever that person's role, and stands under the name that account has. An editor may take one out, and Undo brings back that one and no other. An answer that came by link says so wherever the name is read, since the name was typed. The server vouches for this much: an answer in an account's name was sent by that account, or the project held the same one before. It does not vouch for the moment, which is the clock of the device; for a name typed on a link; or for the answers a project already had when it was put on an account or duplicated, which are as that project had them. A page brought into a shared project from another comes without the yeses its members gave there; what they asked for, and what they wrote beside a yes, comes as comments, and the answers by link come whole (ADR 0236). The studio reminds nobody by itself (point 7).
4. **Materials belong to the project,** and a spreadsheet and a recording open in the studio.
   - **Where they are kept.** A new material is in the project's own list (`Project.sharedMaterials`), whichever page it came in from. One from before stays on the page that stores it and is read as the project's: one list of both, each once. Nothing is moved and no link rewritten. The list is in the project's record, written as it changes and undone with the rest (ADR 0037 §1); a page is read for it only where it stores materials (`DocumentSummary.keepsMaterials`), so a project of a thousand pages opens as one of three.
   - **A link looks in the project's list** wherever it is read: the page, the proof, Hand off, the files, a count's examples, the calendar, the phone. A page sent by link carries the materials it names and no others.
   - **An act goes home.** A change to an older material goes to the page that stores it; where that page is in Trash, the changed material is kept in the project's list, which is read first.
   - **A page deleted for good** gives its materials to the project first; in Trash they are listed as before. A mark made on that page goes with it. Restoring a version restores a page's words, its links and its marks, never a material. A duplicated page names the same materials; none is copied.
   - **Find in project** looks in every material, in section titles, in the Brief and in what was cut. A cut found from another page is put into the open one, and its own page keeps it. A page sent by link never holds a cut.
   - **A `.ktb`** says format 2 only when a link in it crosses pages, which an older studio would let go of: it says the file is newer and opens nothing. One with another take of a line, a callback or a set says 3 (ADR 0262). Every other file says 1. A page's own file carries the materials it names.
   - **A spreadsheet's rows are the material's own text,** a line to a row and a tab between two cells, so everything that works on a source's words works on a cell's: a link, a keyword, a quotation, Find. A line break or a tab inside a cell is one space in it; the file has the break. Empty cells at a row's end and rows with nothing in them are left out, and a workbook's sheets are parted by an empty line, each named when there are two or more. Figures stay in the digits they were written in. `file.table` says where in the text the rows begin, so words somebody typed or pasted first stay over them, untouched. Rows are read from `.csv`, `.tsv` and `.xlsx`, by the studio's own code and no library; `.xls` and `.numbers` are kept and downloaded as before.
   - **As far as 10,000 rows, 100 columns and 1 MB of text.** That is what a material may weigh (ADR 0236) and, measured, what still answers at once: with 10,000 rows, a filter takes 49 to 71 ms in Chromium and WebKit and the longest frame while scrolling 19 ms. A file past it, a damaged one and one with a password say so in a line and stay a material that downloads. A part of a workbook that opens to more than 40 MB is not opened.
   - **The filter and the order are the reader's own,** kept while the studio is open and stored nowhere. Somebody who may only comment has them. A place looked for that a filter hides lets go of it.
   - **A recording plays where its words are.** What a browser plays itself is played, `.m4a`, `.mp3`, `.wav` and WhatsApp's `.opus`, and nothing is converted; a browser that cannot says so. Safari guesses at the length and the places of an `.opus` in an Ogg file (measured in WebKit: a note of 240 s was 185 s, second 100 played second 115), so where its length is not the file's own the same packets are given to it in an MP4, which has an index. A film is kept and downloaded as before. A time written in the words is a place to press, and is worked out each time from the words, never stored. Hours of the clock («الساعة ٤:٣٠», "4:30 pm") and times past the recording's end are not places in it. One recording plays at a time.
   - **A recording is fetched as it plays.** The server answers `Range` on a material's file, at most 1 MB at a time and by the same right as the whole file; a browser that will not play it so is given the whole file. A recording that is deleted for good stops at once.
   - **`file.seconds`** is a recording's length, beside its name in the tree. Both facts are of the file and go with it. They are read as the file comes in, or for one from before when somebody who may edit first opens it, or has Find look; of two people who do so at once the last to reach the server stands, and both have read the same file. A page sent by link carries neither rows nor sound.
   - **The Notebook** (ADR 0262) is one project in this, so what any note was given is in Materials from every note, and Find in project looks in it. Its sidebar stays the list of notes: Materials stands under it on a note that names one, and at the desk is one press away on the others. A note moved to a project takes the materials it names, with their files, and those its Cuts and versions name where they go with it; the Notebook keeps its own.
   - **Shared projects** speak protocol 8 for this, and no older one (it is 9 since ADR 0262). A copy on 7 would show a whole link as one whose material is gone and offer to take it off for everyone; told to update, it keeps what it has not sent and sends it after. Of two people who change one part of one material, offline or not, the last to reach the server stands; two parts, or two new materials, both stand; one that was removed stays removed.
5. **A fact is kept once,** with its wording in both languages, its condition, its proof, who settled it, and every place it stands.
6. **Must say is asked where it is owed.** A page owes every line; an email, an ad, a post or a phone message owes one only when it is ticked at the end of the line in the Brief. A line is asked only of pieces with words in its language.
7. **A question has a person and a day, and Catch up is one list** of what waits for you, what waits for others and what moved since you last looked. It is worked out and stored nowhere.
   - **A question is a comment** with *For*, *By* and *Holds up*, in the box Ask somebody opens. A comment without them is what it was. For is a member who may answer, or the name of anybody else. Each of the three is a property of the comment's record, so of two people changing one question, offline or not, the last to reach the server stands part by part, and every reply stays. Whoever may change the comment may change them. They go with the page into a file, a copy, a version and a shared project; a page held up that did not come with it is dropped from the question.
   - **Whose turn it is follows from the replies.** Asked, it is the person's it is for. Once they reply it is the asker's, and any editor's when the asker has left. Resolved, it is over. An answer by phone, or a decision made without somebody, is the writer's own reply.
   - **The list** has three groups: *For you*, *From others* and *Changed since* the day of the last visit. It holds questions, mentions, changes asked for, suggestions on pages the reader may edit, open or not, and what others wrote or approved. A line goes to its words. In a shared project it is the tree's first row for every type, and stands over a phone's project screen while something waits; somebody writing alone has it while a question of theirs is open; somebody with no account never has it. A dot marks its pages. The number is what is for you.
   - **The server keeps one thing for it:** when each member last opened each page (`page_opened`: project, member, page, time). A member is only ever told their own. It is told as a page is opened and as it is left, holds the last 1,000 pages a member opened in a project, about 120 bytes each, and goes with the member, the project or the account. A thousand people opening forty pages a day write some 2.4 million rows a month, inside the 50 million the paid plan includes, so it adds nothing to the bill. Who wrote where comes from the change log and the versions already kept.
   - **Remind** is one press and one email, about one question, to the member it waits for, once in a day, and counts as one of the invitations its sender may send in a day. Only whoever asked, or somebody who may edit, presses it. It is refused once they have answered, or where they chose no emails about comments. The mail a mention sends now says who asked and by when. Nothing else is sent.
   - **Compare** shows the page as it stands against the version the reader last had.
   - **Before a hand-off** the open questions and the pages with suggestions are named first. Nothing is refused for them.
   - **A due day** is the project's, in its time zone and words; when something happened is the device's. Late is said in words, never by colour alone.
8. **Every change across the project names what it passed over,** and why. A piece marked Sent is left alone. Words may have a last day, after which the usual ones are put back by one press.
9. **What goes out is one folder,** and the second time it says what changed since the first.
10. **Somebody may be invited to some pages, until a day.** The server holds back the rest; hiding it on the screen is not enough.

11. **What is sent is seen as its reader meets it.** A phone message, an email in its inbox, the words on an ad's picture, and a string in the room it has (C9-10).
   - **A page says that it is sent** by data: `Format.sentAs` is `email` on the Newsletter and `sms` on the Campaign's Phone message, and `Format.givesRoom` is on the Line sheet and the Strings sheet. The studio names no type for any of it.
   - **A message is counted as a network charges it** (`core/phoneMessage.ts`; `research/how-a-phone-message-is-charged.md`): 160 characters, or 153 to a part, while every letter is in the phones' own alphabet; 70, or 67 to a part, from the first that is not. Ten signs count two, an emoji two, a flag four, a haraka and a line break one. A link is as long as it is typed. Nothing is added: the words for stopping are hers to type.
   - **A field in it** counts as its example. With none it is left out and named in the line: "48 of 70, and {name} · 1 message".
   - **An English message made a 70 one** by a curly quote, a long dash or another such sign says which sign, and *Use plain letters* puts the plain one there. Nothing is replaced by itself, and it is not offered where a letter has no plain one.
   - **The count stands under each wording**, on the page. Past the room the words of the second message are marked, there and on the phone. The phone stands beside the page and shows one bubble to a wording, as phones join the parts.
   - **What stands for a field is the project's:** an example, for looking only, and what a reader with nothing in the field gets. Six emails have it once. The email keeps its {field}, also in the folder, since the mail program fills it.
   - **An inbox** is a phone's row and a computer's, with a name and without. What it shows is cut by the browser at the width it is drawn at; the computer's width is the studio's own number, since Gmail publishes none.
   - **Day, hour and who gets it** are facts of an email and of a message. The Sequence shows them where they are given, and the days between where they are not. Neither is on the Calendar, which holds posts (Open to the owner, 1).
   - **Room** is one number on a string, held against its words in every language. A page speaks only of a string that is over.
   - **Two versions of one idea** are compared by *Compare with another page*, in View: the next page of the same kind beside the open one, part by part, with the words marked that the open one does not have. Every kind of page of a Campaign has it.

The design's part e says what is not built, and why. Of C9-10 it is the path of a refused card, read in order: no part of the studio reads strings as a path yet.

### What each does with the small forms (C9-10)

| Where | A phone message | An email's day, hour, who gets it; what stands for a field | Words on an ad's picture | A string's room |
|---|---|---|---|---|
| Duplicate, Add a copy | whole | who gets it goes along; the day and the hour do not, as with a post; the fields are the project's | a part like another | goes along |
| `.ktb` | carried, format 1; a studio from before this opens its words as a Video script, as it opens every kind it does not know | carried; an older studio lets go of who gets it and of what stands for a field, and keeps the rest | carried | carried; an older studio lets go of it |
| A version, and restoring one | its words come back | the facts come back with the page; the fields are the project's and stay as they are now | its words come back | comes back with the string |
| A shared project | words merge letter by letter; each fact is one property, and the last to reach the server stands | the same; each field's example, each field's other word and each sender is a property of its own | letter by letter | one property to a string |
| Hand off | the copy deck, the words as they are; named before the folder is made while it is empty | the deck, with {fields} whole | the deck, and the designer's sheet for an ad | two columns in the strings' CSV, once a string has room: the room, and by how much each language is over. The JSON holds words alone. Named before the folder is made |
| Find in project | found | the words, not the facts | found | the words, not the number |
| Calendar | not on it | not on it | — | — |
| Send a page, and an approval | the words; the count is in the studio only | the words, with {fields} as typed | the words, under their part | the words |
| A phone, and a tablet held upright | the count under the words; the phone is Preview; the facts are in Properties | Preview; Properties | Preview; Compare opens over the page | Properties, under the string, and under Translations |
| A tablet on its side | as at the desk | as at the desk | as at the desk | as at the desk |
| Who may only comment or read | sees all of it, and compares; changes none | the same | the same | the same |

## Units

One commit each, in this order, with its log line, its pattern record and its walk in both languages at the desk, on a tablet and on a phone. The design's part c gives each unit's jobs and what it is checked on.

| Unit | What it is |
|---|---|
| C9-1 | Nobody's sentence is lost |
| C9-4 | Delete for good, from earlier versions too |
| C9-5 | Approve, in the studio and by link on several chosen pages; Final by the same rule |
| C9-7 | Ask, and Catch up |
| C9-2 | Materials are the project's, and searched (with C10-6) |
| C9-3 | Tables and recordings open |
| C9-6 | Facts, the lawyer's list, and what each piece owes |
| C9-8 | Sent, what a change passed over, and words with a last day |
| C9-10 | Phone message, inbox, words on an ad's picture, room for a string |
| C9-9 | Two languages beside each other, and folders |
| C9-11 | One folder, what changed since, and the ad sheet out and back |
| C9-12 | Some pages, until a day |
| C9-13 | A campaign's documents start in Arabic's own parts (ADR 0243 §2) |

The two that mend harm come first. Approve comes before the rest because most of what waits is a yes. The numbers are the design's.

## Limits

Building all twelve with ADR 0258's ten should turn 60 of the 68 unfinished jobs to done. That is a forecast. The eight that stay are in the design's part d. Many of the products it copies were read through a search's summary and not on their own page; each is marked there.

## Open to the owner

1. An email carries its day, its hour and who gets it, and may be marked Sent, on its own page and not on the Calendar.
2. When a customer asks to be deleted, versions a teammate named are rewritten too; only that material and its links go.
3. The word in the tree is Facts («الحقائق»).
