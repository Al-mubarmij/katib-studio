# ADR 0259 — A yes, a fact, a question and a last day: what a real campaign lacked

- **Status:** Accepted (2026-12-26), on the recommended answers. The owner asked for a real campaign that "shows if the studio have everything needed or not", and on 2026-12-23 said what to do when a decision stands in the way: "do what you recommed and what you think i'll probably decide". The three points under Open to the owner are built so that another answer changes a line and not a unit.
- **Date:** 2026-12-26
- **Numbering:** 0259, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Builds on:** ADR 0258 (social media, the same job), ADR 0236 (shared projects), ADR 0011 (nothing saves itself in a writer's own project), ADR 0004 (no scores), ADR 0002 (packs are data), ADR 0237 (every surface copies a pattern record), ADR 0225 (rename in every document).
- **Amends, each in its unit's commit:** ADR 0239 I-7 (materials are the project's; files are stored since) · ADR 0191 (which pieces a Must say line is asked of) · ADR 0205 (an email carries its day and may be marked Sent) · ADR 0225 (the list of what a rename passed over) · ADR 0232 (Side by side is no longer only the Message's, nor only for reading).
- **Not built of point 7, and why:** the drawing's number in the status bar, since the tree has it; “Changed since approved” on a changed page's line, which that page's own row says. *Holds up* and *Ask somebody* are the studio's words, with no product's behind them.
- **Not built of points 5 and 6, and why:** the drawings' “Holds the old words” card on a page and their count of places in the status bar, which need what C9-8 builds; the words “in the picture” beside a place, since the words on an ad's picture are a part of it (C9-10) and the place is named by its part; “Not in pages” in a finding's menu, since the line's own ticks say it for every page at once; and a mark on a line no piece says, which its card in Properties already shows page by page. *Keep as a fact*, *Still right*, *Only if*, *Asked of* and the ticks at the end of a line are the studio's own, with no product's behind them.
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
   - **A `.ktb`** says format 2 only when a link in it crosses pages, which an older studio would let go of: it says the file is newer and opens nothing. One with another take of a line, a callback or a set says 3 and one with a gig 4 (ADR 0262); one with a fact says 5. Every other file says 1. A page's own file carries the materials it names.
   - **A spreadsheet's rows are the material's own text,** a line to a row and a tab between two cells, so everything that works on a source's words works on a cell's: a link, a keyword, a quotation, Find. A line break or a tab inside a cell is one space in it; the file has the break. Empty cells at a row's end and rows with nothing in them are left out, and a workbook's sheets are parted by an empty line, each named when there are two or more. Figures stay in the digits they were written in. `file.table` says where in the text the rows begin, so words somebody typed or pasted first stay over them, untouched. Rows are read from `.csv`, `.tsv` and `.xlsx`, by the studio's own code and no library; `.xls` and `.numbers` are kept and downloaded as before.
   - **As far as 10,000 rows, 100 columns and 1 MB of text.** That is what a material may weigh (ADR 0236) and, measured, what still answers at once: with 10,000 rows, a filter takes 49 to 71 ms in Chromium and WebKit and the longest frame while scrolling 19 ms. A file past it, a damaged one and one with a password say so in a line and stay a material that downloads. A part of a workbook that opens to more than 40 MB is not opened.
   - **The filter and the order are the reader's own,** kept while the studio is open and stored nowhere. Somebody who may only comment has them. A place looked for that a filter hides lets go of it.
   - **A recording plays where its words are.** What a browser plays itself is played, `.m4a`, `.mp3`, `.wav` and WhatsApp's `.opus`, and nothing is converted; a browser that cannot says so. Safari guesses at the length and the places of an `.opus` in an Ogg file (measured in WebKit: a note of 240 s was 185 s, second 100 played second 115), so where its length is not the file's own the same packets are given to it in an MP4, which has an index. A film is kept and downloaded as before. A time written in the words is a place to press, and is worked out each time from the words, never stored. Hours of the clock («الساعة ٤:٣٠», "4:30 pm") and times past the recording's end are not places in it. One recording plays at a time.
   - **A recording is fetched as it plays.** The server answers `Range` on a material's file, at most 1 MB at a time and by the same right as the whole file; a browser that will not play it so is given the whole file. A recording that is deleted for good stops at once.
   - **`file.seconds`** is a recording's length, beside its name in the tree. Both facts are of the file and go with it. They are read as the file comes in, or for one from before when somebody who may edit first opens it, or has Find look; of two people who do so at once the last to reach the server stands, and both have read the same file. A page sent by link carries neither rows nor sound.
   - **The Notebook** (ADR 0262) is one project in this, so what any note was given is in Materials from every note, and Find in project looks in it. Its sidebar stays the list of notes: Materials stands under it on a note that names one, and at the desk is one press away on the others. A note moved to a project takes the materials it names, with their files, and those its Cuts and versions name where they go with it; the Notebook keeps its own.
   - **Shared projects** speak protocol 8 for this, and no older one (it is 10 since point 5). A copy on 7 would show a whole link as one whose material is gone and offer to take it off for everyone; told to update, it keeps what it has not sent and sends it after. Of two people who change one part of one material, offline or not, the last to reach the server stands; two parts, or two new materials, both stand; one that was removed stays removed.
5. **A fact is kept once,** with its wording in both languages, its condition, its proof, who settled it, and every place it stands.
   - **What is kept.** `Project.facts`, flat: a name, a condition with a line to each language, who said it, a state (absent while it is open, *settled*, *overruled*) with who, the day and why, and one passage of one material that proves it. Each way it was said is a property of its own (`wording:<id>`) with its language and its moment: the last in a language is how it is said now, the ones before it are how it was. An earlier one goes only when the writer takes it off. A fact said in one language only is whole.
   - **Its places are found when they are looked at,** and stored nowhere: in every page, the Brief and the translations, never on a key. With 40 pages of long text and 60 facts, typing is as smooth as with none (the longest frame 18 ms in Chromium and 25 in WebKit at the desk, 22 and 20 on a phone), and the list opens with every place counted in 0.8 s at the desk and 1.3 s on a phone.
   - **Places to change** stand first and in the warning colour: those that say the words as they were, “Still 89”, and, of a fact somebody ruled against, every place that says it, “Still said”. The list's row says the same words, and Properties says Overruled first where such words stand.
   - **What is one fact.** One that begins with a number is that number of that thing in any writing: «89 ريالًا», «٨٩ ريالا», "89 riyals", "SAR 89", «تسعة وثمانين ريالًا», and the number alone where the thing is money («بـ٨٩»). Any other fact is its words, with their diacritics or without, after the letters Arabic joins to a word (و ف ب ل ك ال لل), and in any case of Latin letters.
   - **What is never taken for it:** a number inside a longer one (890, 1,089, 89.5), a date, a range or a ratio, a number of something else (89 cups), a numbered page or slide, and words inside a longer word. A number of anything but money with more words after it ("30 days to change your mind") is looked for whole. The studio does not say that a sentence is false, and a sentence that says it another way is not found: the writer links it.
   - **Two facts at one place:** the one that says more of the words there has it; where both say the same, both do. How a fact is said now goes before how one was, so a wording that was one fact's and is another's now is never offered for replacing.
   - **A linked passage** is a pin on its section (`fact:<id>`), moved with its words by every change as a link to a material is. It is shown with the fact and never rewritten. When the fact changes it is among the places still to see to, until the writer presses Still right or lets go of the link.
   - **Replace** writes the new words in the digits, with the currency's place and the joined letters that stand there. Replace all is one Undo. The page that is open waits for Save, as typing does; the others are kept.
   - **Who may change what** is the page's rule: somebody who may edit changes a fact, somebody who may comment answers it and may ask about it, somebody who may read reads it. For and By of a question are changed by whoever may change that question. Every control stays and is greyed with its reason, which the walks of the two roles press.
   - **A yes is the one record of point 3** (`RangeComment.verdict`), kept with the fact and covering its words in both languages and its condition. A question about a fact is a question of point 7. Settling a fact or overruling it closes the questions about it.
   - **The lawyer's list** is Send a page with facts chosen in place of pages: each fact in both languages, its condition, the words of its proof, and the sentence in every place that says it as it is now, with Approve and Request a change under it. What the studio calls the fact, its earlier words, who settled it and why, its questions and the name of the source stay off the page. An overruled fact is not offered. The answer lands on the fact, dated and *by link*.
   - **Shared projects** keep a fact as one record, a property to each thing above, so two people who change different parts both keep them. Of two who change the words at once, or one who was offline, the later stands and the other is among the earlier ones. It is **protocol 10, and no older one**: a copy on 9 would not move a linked passage with its words, and would drop it when two sections are joined. No table changes and nothing is migrated.
   - **Which types have it** is data (`rootNodes`, ADR 0002): the Campaign, whose pages say one thing many times over, in two languages, and are answered for by somebody else. No other type shows a word of it. A video has Ask for a source on the sentence itself, a podcast its guest's sheet, and a set of jokes claims nothing.

   | Where | What it does with facts |
   |---|---|
   | Duplicate a project | Facts, links and ticks go with it. Its members' yeses do as ADR 0236 says of a page's. |
   | `.ktb` | All of it, read back whole. A file with a fact in it says format 5, and an older studio answers that it is newer: it would leave out what was settled, its proof and the answers. |
   | A version, and going back to it | A version is a page's: it holds that page's links, and says nothing of the facts. |
   | A page moved to another project | Keeps its words. Its links name nothing there, and are links again when it returns. |
   | Trash | A page there is not among the places until it is restored. |
   | A page marked Final | Replaced by the press on its own row and not by Replace all. One that is published is listed with no press. |
   | A page a yes covers | Replaced like any other, and then says Changed since approved. |
   | A fact deleted | The words stay as they are, and its links name nothing. Undo brings it back with them. |
   | A material deleted for good | Goes from the facts it proved, with its passage. |
   | Find in project | A group of its own, by its words as they are now, its condition and the reason. Never replaced there. |
   | Catch up, Remind | A question about a fact, or a change asked for, like a page's. |
   | Hand off | Names each question still open about a fact. The facts are not in the folder. |
   | A phone, a tablet | The list and the fact as screens of a phone; the desk's page by touch on a tablet. |
   | A page sent by link | Carries nothing of a fact but the page's own words. |

6. **Must say is asked where it is owed.** A page owes every line; an email, an ad, a post or a phone message owes one only when it is ticked at the end of the line in the Brief. A line is asked only of pieces with words in its language.
   - **The kinds are the type's data** (`BriefProfile.mustSayKinds`), and which kind a page is, its Format's (`Format.piece`). A type that names no kinds asks every page for every line, as before: a video, a podcast and an article project are unchanged.
   - **A tick is the line's** (`metadata.owed`) and is kept only where it differs from the usual. It follows a line that is reworded, goes with one taken out, and in a shared project is a property to each line, so two people who tick two lines both keep theirs.
   - **By letters** (ADR 0175): a language is a page's when at least a quarter of its letters are in it, so a name in the other script does not make it one. A line with no letters is asked of both, and a page with no words of nothing.
   - **A page that says a fact with a condition owes the condition too,** whatever its kind. The finding stands at the fact, and is dismissed like any other.
   - **The five false alarms** of the walk are gone. One ad of 30 characters was asked for the price, the delivery day, the legal line, the phone number and the hours; it is now asked for none of them until one is ticked for ads. The Message and a sheet of strings owe no line at all: the one is what the others are written from, and the other is parts of a page.
7. **A question has a person and a day, and Catch up is one list** of what waits for you, what waits for others and what moved since you last looked. It is worked out and stored nowhere.
   - **A question is a comment** with *For*, *By* and *Holds up*, in the box Ask somebody opens. A comment without them is what it was. For is a member who may answer, or the name of anybody else. Each of the three is a property of the comment's record, so of two people changing one question, offline or not, the last to reach the server stands part by part, and every reply stays. Whoever may change the comment may change them. They go with the page into a file, a copy, a version and a shared project; a page held up that did not come with it is dropped from the question.
   - **Whose turn it is follows from the replies.** Asked, it is the person's it is for. Once they reply it is the asker's, and any editor's when the asker has left. Resolved, it is over. An answer by phone, or a decision made without somebody, is the writer's own reply.
   - **The list** has three groups: *For you*, *From others* and *Changed since* the day of the last visit. It holds questions, mentions, changes asked for, suggestions on pages the reader may edit, open or not, and what others wrote or approved. A line goes to its words. A question about a fact goes to the fact. In a shared project it is the tree's first row for every type, and stands over a phone's project screen while something waits; somebody writing alone has it while a question of theirs is open; somebody with no account never has it. A dot marks its pages. The number is what is for you.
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

12. **Two pages are one in two languages, and pages stand in folders** (C9-9).
   - **Where it is kept.** On the project, beside the order of its pages, and on no page: `metadata.folders` (a name to a folder), `folderOrder`, `inFolder` (a folder to a page) and `otherLanguage` (the page it is tied to, and its own language). A version put back would otherwise take a page out of its folder or untie it, and forty pages put in a folder would be forty pages saved. Each line is a property of its own in a shared project. Nothing is a new collection and the server checks none of it. `core/pageOrder.ts` reads it, `core/pageFolders.ts` changes it.
   - **Two people.** Two different lines both stand, whoever was offline. Of the same page moved twice, or tied twice, the last to reach the server stands. A tie is one when both pages say so, so the third page of a double tie stands alone, whole. A page moved into a folder that somebody else took away stands with the pages in none, and is in it again when Undo brings the folder back. A folder renamed by one and filled by the other has both.
   - **A folder** holds pages and no folders: one level is what forty-five pages need. It stands in the type's first list, over the pages that are in none, in the writer's own order, as Google Drive, Apple Notes and Visual Studio Code have it. A page is in one folder or none. What stands by its day or is one of its kind stays where it is: a campaign's posts, a gig, a show's own pages. A podcast's episodes have folders. *Remove folder* keeps its pages; its notice has Undo.
   - **Made, filled and moved** from the File menu, a row's own menu, by dragging, with the keyboard, and on a phone from a held row. A page made while one in a folder is open stands in that folder. *Add document…* in a folder's menu makes one in it.
   - **One order** is read everywhere (`pageOrder`): the folders' pages, folder after folder, then those in none, the two of a pair one after the other. The tree, Cmd-K, Hand off, Send a page, Catch up, Compare, Find in project, the Trash's way back and the page that opens next all have it, and so have a fact's places and what Before you hand off asks. An episode's number stays by the project's own order.
   - **The filter** stands over the tree from 20 pages on, and on a phone over the project's screen. It looks in names, a pair's two among them, with or without Arabic's marks and hamzas (`foldedText`). What it finds in a closed folder is shown under the folder, which stays closed after. Escape clears it.
   - **The Notebook** has the same folders, by the same code, over its days. Notes in one leave the list of days.
   - **A page's other language** is a page of its own, of the same kind, that the writer ties in Properties or makes from there with the parts of its own language. The languages are read from the words, and the row's menu corrects them. Each names its parts in its own language, whatever the project's is. The two are one row in the tree under the name of the open one, with AR and EN at its end; each opens its own, and each has its own menu there. A pair moves, and goes into a folder, together. It counts as one. One of them in the Trash leaves the other an ordinary row, and they are two again when it is back. *Remove* unties and deletes neither. A page a type draws by itself, a post and a note have no such row. A translation under Deliverables is what it was (ADR 0169).
   - **Side by side** (ADR 0232) opens on any page that has another language. English stands at the left and Arabic at the right, whichever is written in. The parts of one role stand level, the first with the first and the second with the second; five against three leaves two places. A part the writer tied by hand, in Properties under *In English* or *In Arabic*, or wrote from the other with **+**, is that one whatever its role (`also:<section>` on the part, as with a joke's two tellings, ADR 0262). Where the two have another order, as many as can stand level do, and the rest say where the other one is. A part only one of them has leaves a place in the other, whose **+** writes it there with its role and its name in that language.
   - **One is written in at a time.** A press in the other opens it there with the caret at the word that was pressed, and the page does not move. There is no second editor. The two scroll as one. In a shared project the other page changes as somebody types in it.
   - **What differs is seen.** Nothing is coloured, counted or called missing.
   - **A phone** has the other page as a sheet over the one being written, at the part that is being read. A page that is a table has it in the pane beside.
   - **Limits.** A page has one other, Arabic or English. The Navigator gives way at 1440, as with every pane beside the writing (ADR 0244 §3), and the writer may bring it back. Not built of the drawing: each page's own standing (Draft, Approved) over its column, which Properties and the tree have. A fact said in both is under Facts (point 5): changed there, the page that still says the old one is listed, whichever its language; a figure typed over on one page alone changes no fact and tells nobody.

### What each does with folders and a page's other language (C9-9)

| Where | Folders | Two pages in two languages |
|---|---|---|
| Duplicate a project, and Add a Project Copy | go along, with every page in its own | go along, tied to each other and not to the first two |
| A page made from another (a Short, a newsletter) | in the folder of the page it was made from, where its kind has one | tied to none; the first stays tied |
| A note moved to a project | leaves the Notebook's folder, and stands with the pages in none | a note has none |
| `.ktb` | carried, a page's line under its new id, and the file says the format it said before; an older studio opens one list | carried the same way; an older studio shows two pages |
| A version, and restoring one | the page stays where it is now | stays as it is now; which part is which comes back with the parts |
| Trash | the folder stays; the page is in it again when restored | the other stands alone until it is back |
| A page deleted for good | its line names nothing | the other stands alone |
| A shared project | a name, a place and a page's folder are a property each | each page's tie is a property |
| Who may only comment or read | sees them and opens them; the acts are grey | goes from one to the other, sees the two side by side; **+** and the rows are grey |
| Hand off, Send a page | the pages in the one order; no folder in what goes out | two pages, one after the other |
| An older studio in the same shared project | shows one list, and leaves the lines as they are | shows two pages |

The server and the protocol are as they were, so the app is released alone. Nothing is migrated: a project with neither has no line of it.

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
