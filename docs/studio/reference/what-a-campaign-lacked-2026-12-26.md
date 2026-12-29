# What a campaign lacked

**Provenance:** Claude Opus 5.6 · subagent · 2026-12-26

For roadmap row C9, checked against the code at `8c16d21e`. The job behind it is `copywriting-studio/08-one-real-job.md`, and the numbers in brackets are its own. Social media is ADR 0258's and is not designed again here; where that design closes a job, this file says so. Nothing here is built. "From search text" beside a link means the page was read through a search's summary and not opened.

## The answer

Most of the seventy jobs failed for one of four reasons.

1. **What the client sent is shut away.** It belongs to one page, a spreadsheet and a recording cannot be opened, and a search passes over it.
2. **Nobody's answer is kept.** A question, a yes, a no and a settled fact are all words typed somewhere, so nothing can say who, when, or whether it still holds.
3. **Nothing says what waits.** With thirty-two pages, the writer opens thirty-two pages to find out.
4. **What leaves does not know it left.** A sent email is changed like a draft, and a second hand-over looks like the first.

The writer gets six new things to do: read and play what was sent, **approve**, **keep a fact**, **ask**, **catch up**, and **give words a last day**. Before most of them, two faults are mended, because work is lost, or kept against somebody's wish: a sentence that disappears when two people meet offline, and a recording that cannot be deleted.

Twelve units follow. With ADR 0258's ten they should turn 60 of the 68 unfinished jobs to `done`. The other eight are named in part d. Only walking the job a second time proves it.

**The drawings** are in `what-a-campaign-lacked-2026-12-26/`, and a number in code type below names one: `01` reviews as a table, `02` a fact and its places, `03` Catch up, `04` a line changed after a yes, `05` Arabic and English, `06` what changed since the last hand-over, `07` what a change passes over, `08` a phone (Catch up, a yes, a recording), `09` the pages sent by link (Arabic and English), `10` the phone message and the inbox, `11` where a Must say line is owed. The words in them are the case's or made up in its manner. Not drawn, because each is a line or two added to something that stands: For and By in the comment box, Pages and Until in the Share window, Delete for good, folders by themselves, and the two rows in Version history.

## a. One idea under many of the gaps

**A yes is some words, at a moment, with a name.** The studio already keeps two of these. The Brief's read-back holds only while its words are the same, and comes back on undo (`readBackConfirmedOn`, `brief.ts`). A quote's approval keeps the words it was given for (`QuoteAttestation`). The same rule serves everything here:

| What | The words | Whose name |
|---|---|---|
| a page, one section, a picture approved (9, 35, 59) | each section as it was read | the client's |
| a post approved by link (57) | the post's sections | typed on the page |
| a fact confirmed (10, 53) | the fact's wording | whoever said it |
| a page set to Final | each section as it was | the writer's |
| what was handed over (64, 68) | each section as it went out | who received it |

A section whose words are the same is still covered. One that changed is not, and the rest of the page keeps its yes. Undo brings the yes back. The studio judges nothing; it compares letters.

**One mechanism serves both this and C10-8.** The yes on a page and the yes by link on a post are one record. Whichever unit lands first builds the record, the word and the two buttons. C10-8 then adds only the post as its platform draws it.

GitHub does this for a reader's own tick: a file marked as viewed loses the mark when the file changes ([reviewing proposed changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/reviewing-proposed-changes-in-a-pull-request)). Figma turns a finished design to Changed by itself after an edit and offers the comparison ([Dev Mode statuses](https://help.figma.com/hc/en-us/articles/26781702258583-Dev-Mode-statuses-and-notifications), from search text). Phrase asks for a reviewed text to be reviewed again once it changes ([translation management](https://support.phrase.com/hc/en-us/articles/5784094755484), from search text). Google Drive drops every approval of the file at any edit ([approvals](https://support.google.com/drive/answer/9387535)). The studio goes piece by piece, as the first three do. Drive's rule would make Lina read a whole page again for one line.

## b. The gaps, one by one

### 1. Two people, one paragraph, one offline (23)

**Nobody presses anything.** Noura comes back online. The page has the joined words, and Version history has two rows: **Before Noura's offline changes** and **Offline changes**. Both people get the notice, and Review opens on the two side by side. Sami's sentence is in the first.

**How two products keep it.** _Dropbox_ never joins two people's files: the second is saved beside the first as a conflicted copy, with the name and the day ([conflicted copy](https://help.dropbox.com/organize/conflicted-copy), from search text). _Obsidian Sync_ joins Markdown unless the writer asks for a conflict file instead ([troubleshoot Sync](https://obsidian.md/help/sync/troubleshoot), from search text). So a product either joins, and may lose something, or keeps both. Notion joins, and its guide does not say how two edits of the same words end ([working offline](https://www.notion.com/help/guides/working-offline-in-notion-everything-you-need-to-know)).

The studio joins, then keeps one side only, the returning person's (`keepUnmerged`, `sharedProjectsEngine.ts`). The missing half has to be kept by the server, which alone holds, at the moment of joining, the words about to go.

**The rule.** When a device returns with steps made on an older version of a page, and those steps remove words somebody else wrote since, the server first keeps a version of the page as it stands. Once for each return, and kept as any other version is. People typing at the same time are not touched by this: both texts stayed when that was tried.

**Whose:** every type's.

### 2. Read what the client sent (1, 5, 6, 7, 31, 54, 61)

**The writer** opens the reviews as a table, shows only those with one and two stars, reads down the comments, and links a sentence to the page. She plays Maha's call from 14:20 by pressing the time in the transcript. She does it from whichever page she is on.

**Copied from.** Scrivener's Research folder belongs to the project and holds sound and film that play inside it ([Research folder](https://www.literatureandlatte.com/blog/use-scriveners-research-folder-to-store-information-about-your-project), from search text). Numbers keeps header rows in view and filters a table ([header rows](https://support.apple.com/guide/numbers/tan504013a74/mac), from search text). MAXQDA reads a survey sheet a row to a person, and plays a recording from a time in its transcript ([survey data](https://www.maxqda.com/help/import/survey-data-and-structured-data-from-excel), [timestamps](https://www.maxqda.com/help/transcription-audio-video/timestamps-to-link-transcripts-with-sound), both from search text).

**Where it stands.** Materials stays where it is in the tree, under the project, and now means it (`01`). A table and a recording open on a material's own page. Find in project (C10-6) gains Materials, section titles, the Brief and Cuts as places to look, each named beside its result. From email 4 the writer can put back a cut that came from the page. On a phone a table is a list of rows, each opening whole, and the player stands at the foot (`08`).

**What is kept, and how two people's changes meet.** This has the most to lose, so it was grounded first.

- _Zotero_ keeps each item in the library. Belonging to a collection is a property of the item, so an item sits in several with one copy ([syncing](https://www.zotero.org/support/dev/web_api/v3/syncing), [collections](https://www.zotero.org/support/collections_and_tags)). Its marks on a PDF are items of their own that name the file they are on ([a developer's thread](https://groups.google.com/g/zotero-dev/c/1BZJIJ-Gd0o), from search text). Changes to different items never meet, and only the same field changed twice is put to a person.
- _Scrivener_ keeps research in the project, beside the draft and not inside a page of it (the Research folder page above).

In principle the source has one home, and what ties it to the writing names it from the writing's side. The studio is close to that. `Project.sharedMaterials` exists, travels in a shared project as a collection of its own, and is empty only because no screen fills it. A passage link is kept on the page and names its material by id.

The rule for the builder:

1. **Every new material is the project's**, kept in `sharedMaterials`.
2. **An older material stays where it is stored, and is read as the project's.** One list is made of the project's own and every page's, each id once. No material is moved, so no link is rewritten, and two devices cannot disagree about a move. This is ADR 0037's read-time rule without its lift on first write: a lift is a removal and an addition, and somebody else's edit to the old copy would be lost between them.
3. **A link looks for its material in the project's list,** not in its own page's.
4. **When a page is deleted for good, its materials go to the project first.** While it is in Trash they are still listed.
5. **Restoring an older version of a page restores its words and never its materials.**
6. **Duplicate a page,** and the copy's links name the same materials. Nothing is copied.

**Files made before.** A `.ktb` made before this opens as it does now. The reader today refuses a link whose material is not on the same page (`materialPassageLinkIntegrity`), and refuses any format number but its own. So a file says format 2 only when it holds such a link, and an older studio then refuses it as a newer file and not as a broken one. Every other file still says format 1. In a shared project the protocol goes up by one, so an old tab is asked to reload. Two faults are mended on the way: the `.ktb` reader drops the file and the address of a project material, and `materialFilesOf` does not look at project materials.

**A table** is read from its file. Its rows are also kept as the material's text, a line to a row, so a cell can be linked, marked and searched like any other words. An `.xlsx` is a zip of XML, and the browser reads both without a new library. The filter is the reader's own and is not kept. **A recording** plays from the file, and a time standing in the transcript is a place to press. The limits stay: 25 MB a file, 1 GB an owner. No new monthly cost.

**Whose:** every type's.

### 3. Really delete (52, 70)

**The writer** selects Maha's recording and presses **Delete for good**. The window names where Maha's words still stand on pages, each a press away. Afterwards the recording, its transcript and the passages linked to it are gone from the project, from every earlier version, and from the server. Words that stand on a page are the writer's to take out, and the list stays until she has.

**Copied from.** GitHub's guide to removing a secret from a repository: taking out the file is not enough, the history is rewritten, and other people's copies stay out of reach ([removing sensitive data](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)). Zotero's two steps: Trash, then for good.

**What is kept.** Only that it happened: the material's id, who, and the day. A device that was offline then cannot bring it back, and an old `.ktb` added to the project does not either. Zotero keeps such a list of deletions for its sync. The window says one more thing, that a copy already downloaded still has it, because GitHub warns of the same.

**Whose:** every type's.

### 4. A yes, with a name and a day (4, 9, 11, 30, 35, 57, 59)

**The client** reads, and presses **Approve** or **Request a change** on the page, on one section, or on a picture of the box. **The writer** sees "Approved by Lina, 4 March, 10:00" in Properties and on the page's row. When Lina improves a line, that section says **Changed since approved**, **Compare** shows both wordings, and the row says "6 of 7 approved" (`04`).

**Copied from.** Drive's Approve and Reject with a note, GitHub's review, which carries a verdict and comments together, and Planable's page for a client (the pattern record `patterns/an-answer-on-each-post.md`). The two buttons keep ADR 0258's words.

**Where it stands.** In the studio, Approve is in Comments and in the page's menu. Outside it, **Send a page** sends one page for comments today. It learns to send **several chosen pages**, one under another, with the two buttons under each: three ideas for Tareq and nothing else (`09`). He needs no account and sees no Brief.

**What is kept.** A yes is a comment with a verdict: who, when, by link or in the studio, the note, and the sections it covered, with their words. The words are kept, and not a code made from them, so Compare works without looking for a version. A picture is covered by its file's key. A yes is never edited: a second one is a second record, so two people's yeses cannot collide. A commenter may write comments and nothing else today, so Lina needs no new right. An older studio shows it as a plain comment that says Approved.

**Final** is the writer's own yes, by the same rule. A page set to Final whose words then change reads Revised, and Undo makes it Final again. Today it stays Final (35).

**What was bought** (4) needs nothing of its own. The list is a page, a section to a line. Lina approves it on 8 February. A line added later is a section her yes does not cover, and says who added it and when.

**Whose:** every type's.

### 5. Hold a fact (1, 2, 10, 29, 34, 41, 49, 53, 63, 66)

**The writer** selects «محمّصة هذا الأسبوع» and presses **Keep as a fact**. She adds the condition, "if ordered before Tuesday noon". Hala confirms it. The fact then shows every place it stands, in both languages. When Lina rules for one buyer, the other sentence is **Overruled**, with her name, the day and the reason, and it is what the writer shows Tareq two weeks later (29).

**The price goes to 109.** The writer changes the fact. It lists the places that still say 89 in both languages, each with **Replace** where it can be replaced (`02`). The line per cup, «أقل من 3 ريالات للفنجان», is there too if she linked it to the fact. No search for a number finds it.

**The lawyer's hour** (34). Select eleven facts, press **Send a page**. The lawyer sees each claim, its exact words in both languages, the sentence round it in each place, and its proof, with Approve or Request a change under it (`09`). What the lawyer writes lands on the fact.

**Copied from.** Veeva's claims library, used where every claim is checked before it is printed: a claim has its wording, its state, its references, and a list of the documents that use it ([claims](https://commercial.veevavault.help/en/lr/57395/), [where used](https://commercial.veevavault.help/en/lr/18372/), from search text). Veeva's stages, roles and automatic linking are left out.

**Where it stands.** **Facts** is a row in the tree above Names and terms, and a fact opens as a name does. In Properties, selected words that belong to a fact show it, with its condition.

**What is kept.** A record for each fact, in a collection of the project's: `wording:ar`, `wording:en`, `condition`, `saidBy`, `state` (open, settled, overruled), `by`, `on`, `why`, and the wordings it had before. All are flat, so one person may correct the Arabic while another settles it. The proof is a passage link to a material. A confirmation is a yes, so it covers the wording it was given for. Places are found and never stored: by the wording's words, as a name's are today (`termPlaces.ts`), and by the passages the writer linked.

**Whose:** a type declares it, as pack data. Campaign first. Nothing in it names the Campaign, since an article or a video makes claims too.

### 6. Which lines a page, an ad and a post owe

Today every document is asked for every line under Must say (`findMustSay`, `checks.ts`), so one ad of 30 characters had five false alarms. The reason given there is true, a must-say line can be missing from one piece, but a price, a delivery day and a legal line are not owed by the same pieces.

| Piece | Owes, unless the writer says otherwise |
|---|---|
| A page (web page, landing page, sales page) | every line |
| An email, an ad, a post, a phone message, a sheet of strings | none |
| The Message | none; it is what the others are written from |
| Any piece that uses a fact with a condition | that condition, there |

Two rules hold for all. **A line is asked only of pieces that have words in its language:** «ثلاثون فنجانًا» is never asked of an English page. The studio stores no language for a page, so this goes by the letters, as a line's direction does (ADR 0175). A line of digits alone is asked of both. **A line that no piece says is named once,** on the Brief, so a campaign with no page still hears of it.

**How the writer says otherwise.** Each line in the Brief ends with where it is owed, **Pages** to begin with. She presses it and ticks Emails, Ads, Posts or Phone messages (`11`). That is all, and a legal line is one press. Where a finding is wrong, its own menu has **Not in pages** or whichever kind it stands in, which unticks that kind for that line.

The default is a guess about facts, not about law. The American regulator's guide tells advertisers to put a needed disclosure in the small ad itself whenever they can, and to use the linked page only when they cannot ([.com Disclosures](https://www.ftc.gov/sites/default/files/attachments/press-releases/ftc-staff-revises-online-advertising-disclosure-guidelines/130312dotcomdisclosures.pdf), from search text). That is why the word **Pages** stands in plain sight at the end of the line, and is not a setting.

**Copied from.** Vale, a checker of written rules, gives each kind of file its own section, and one rule can be off in one kind and on in another ([.vale.ini](https://docs.vale.sh/topics/.vale.ini)). The translation checkers behind ADR 0191 have no such choice. No product was found that ends a brief's line with where it is owed, so the place of that word is the studio's own.

**What is kept.** Which kinds owe a line by default is a field on each format, as pack data. The writer's own ticks are one property for each line in the project's metadata. Rewording a line on the Brief keeps its ticks. A line with none reads the default, so every campaign written before this is right on the day it lands.

**Whose:** any type that asks Must say in its Brief.

### 7. Ask, and catch up (3, 12, 36, 38, 48, 56)

**The writer** selects «[السعر]», presses Comment, writes the question, and gives it to Lina with a day. Lina answers on her phone. The answer stands with the question for good. If Lina answered by telephone, the writer types it in and says who gave it.

On Monday at 8:30 she opens the project and reads one list from the top (`03`): **For you**, **From others**, **Changed since Thursday**. She presses a line and stands at the words. "Page, Arabic · Tareq's approval · 3 days late · holds up Strings" is one line in it. **Remind** sends Tareq one email about that one thing. If he never answers, she writes on it that it was decided without him.

**Copied from.** Procore's question to an architect carries the question, whom it is for, a due day, whose turn it is, and what it holds up, and a reply passes the turn back ([create an RFI](https://support.procore.com/products/online/user-guide/project-level/rfi/tutorials/create-an-rfi)). Its form has many fields; here the comment box gains one line, **For** and **By**. Word's Catch up is one pane with what is for you and what others changed ([Catch up](https://techcommunity.microsoft.com/blog/microsoft365insiderblog/catch-up-on-changes-and-comments-from-others/4231368), from search text). Google Docs shows what is new since you last looked ([see changes](https://support.google.com/docs/answer/190843), from search text).

**Where it stands.** Catch up is the first row of the project's tree, with the number that waits for you. On a phone it is the first thing on the project's screen, above the pages, since that is all Lina opened the studio for (`08`). A page with something in the list has a dot on its row.

**A suggestion waits too.** Hala's words, written into the page as a suggestion, are easy to miss, and Hand off writes the folder without naming them. Only the page that is open knows its suggestions today (`suggestionBoard.ts`). `pageSuggestions` (`suggestions.ts`) reads any page's document, and the server already uses it for emails (`commentNotices.ts`), so the same reading runs over every page of the project when Catch up opens and when Hand off does. In Catch up each is a line under **For you**: "Hala suggests «كولومبيا» for «اليمن» · Page, Arabic", and a press stands at it, with Accept and Reject where they are now. Under **Before you hand off** it is a line for each page that has some, "Page, Arabic · 2 suggestions waiting", beside the questions, and only for the pages chosen for this folder. Both on the phone too (`PublishView.tsx`, `PhonePublish.tsx`).

**What is kept.** A question is a comment with three more flat fields: `for`, `by`, a day, and `holds`, the pages. Replies, Resolve and emails are there already. A question about no page yet is a comment on the Brief. Two people's changes meet field by field, as a comment's do now. Catch up itself is worked out from comments, suggestions, yeses, facts and history, and stored nowhere. One thing is new on the server: the time each member last opened each page. In a project nobody else is in, it shows the writer's own questions. Hand off names what is still open and does not refuse to write.

**Whose:** every type's.

### 8. A place left alone, and words that end (41, 42, 43, 46, 47)

**The writer** marks email 2 **Sent**. It is kept as it went, and Find in project and Rename leave it alone.

**Every change says what it passed over.** After Rename in every document, and before it, the list has a second part, **Not changed**, with each place in its sentence and the reason (`07`):

| Passed over | Why it is there | What she can do |
|---|---|---|
| "89 Riyals a Month, All In" | other capitals | tick it, and it changes with the rest |
| Email 2 | sent, 7 March | open it |
| a post that is out | published (C10-6) | open it |
| a customer's exact words | an exact quote keeps its words (ADR 0257) | open it |
| slide 5, a film | in the picture, said in the film (C10-6) | open it |

Rename still matches the exact case. ADR 0225 refuses to decide that "Nimbus" and "nimbus" are one name, and that stands: the studio does not decide here either, it shows. With nothing passed over, the second part is not there. Nothing is stored.

**The roaster breaks** (46). She finds Wednesday in every page, ticks nine places, types Thursday, and sets **Until** Sunday 21 March. The usual words are kept under the new ones. On the 21st Catch up says "9 places to put back" and she presses **Put back**. If a section was rewritten in between, both wordings are shown and she chooses.

**Tuesday noon** (47) is the same with an hour, and the hand-over carries both wordings and the hour. Sara's site does the switching.

**Copied from.** Google Business keeps special hours apart from the regular ones, for the dates set, and the regular ones are never typed again ([special hours](https://support.google.com/business/answer/6303076)). The list with ticks is Find in project's own (`patterns/words-found-across-the-project.md`). Word's search ignores capitals unless Match case is on ([replace text](https://support.microsoft.com/en-US/Word/replace-text), from search text), which is why a writer expects to be told.

**What is kept.** The usual words are a take of the section (`takes.ts`) with one more field, `until`. If two people set different days, the later stands, and both wordings are kept in any case. **Sent** is a stage beside the ones posts have in C10-2, and like Published it keeps a version.

**Whose:** Not changed, and words that end, every type's. Sent is a stage a format declares, as pack data: emails, phone messages, ads.

### 9. Two languages side by side, and folders (15, 37)

**The writer** opens the English page beside the Arabic. Both can be typed in, sections with the same role stand level, and a role on one side only leaves a gap with a **+** in it, to write it here too (`05`). The refund answer that English has and Arabic keeps elsewhere is plain to see, and nothing calls it a fault. What the other language still says the old way is the fact's to show (gap 5).

Then she drags pages into folders: Page, Ads, Emails. A field at the head of the tree narrows it as she types.

**Copied from.** Polylang keeps each language as a page of its own, tied together, with a plus where one is missing ([Polylang](https://wordpress.org/plugins/polylang/), from search text). Contentful shows several languages of one entry together ([several locales](https://www.contentful.com/help/localization/add-locales-to-an-entry/), from search text). Scrivener's split shows two documents, and either can be written in ([split editor](https://www.literatureandlatte.com/blog/see-more-of-your-project-splitting-the-scrivener-editor), from search text).

**Where it stands.** Side by side opens on any page that has another language. Properties gains **Other language**, a list of the project's pages of the same format. In the tree the two are one row with **AR EN** at its end.

**What is kept.** On one page of the pair, `sameAs`, the id of the other. For folders, a list of names on the project and a `folder` on the page, so a page is in one folder and the later move stands. No words are at stake in either. One page is live at a time, as now; a press in the other makes it the live one, so there is never a second editor running.

**Whose:** every type's. A translation under Deliverables stays what it is, words that follow their original. These are two pages written on their own.

### 10. The small forms (18, 21, 24, 25)

**The writer** types a phone message and sees it on a phone, with "55 of 70 · 1 message". At 71 letters it says "2 messages" and shows where the first ends (`10`). An email is seen as the inbox shows it, with a name and without, so «أهلًا {الاسم}،» is judged before it goes. The Meta ad gains **On the picture**, and its preview draws the words there, as ADR 0258's feed does. A string has its room as a number, and says when it is over.

**Copied from.** 70 letters for one message in Arabic and 67 for each part of a longer one; 160 and 153 in plain English ([Twilio, characters](https://www.twilio.com/docs/glossary/what-sms-character-limit), from search text; [UCS-2](https://www.twilio.com/docs/glossary/what-is-ucs-2-character-encoding)). Mailchimp shows an email with a real contact's details and lets the writer set what stands when there are none ([merge tags](https://mailchimp.com/help/getting-started-with-merge-tags/), from search text). Lokalise gives each string its own limit ([character limit](https://docs.lokalise.com/en/articles/1929443-character-limit), from search text).

**What is kept.** Phone message is one new format, rows of data on the caps and preview frames there are now. An email's day, hour and who gets it are three fields on the email. A page at a phone's width (12) is C2's and is not drawn again here.

**Whose:** pack data. Phone message and On the picture are the Campaign's. The inbox belongs to every format that is an email.

### 11. What goes out, once and again (37, 39, 50, 60, 62, 63, 64, 65, 68)

**The writer** presses Hand off and picks Sara. Sara gets one folder: `start.html`, `pages.html` in the tree's own order, `strings.csv` and `strings.json` with both languages in one row, `emails.csv`, and pictures. Today it is 97 files in 32 folders. The second time, the start page says what changed since Wednesday, line by line, old words and new (`06`).

**The person who buys ads** gets `ads.csv`: a row for each ad, with its name, idea, version, language, platform, each text and its length, and the address. The name, B-2-AR, is made from what the page knows and does not change once it has gone out.

**He sends a sheet back.** The writer drops it on the project, and rows find their ads by name. A refused ad shows **Refused** and the reason, first in the list. In April the same way brings what each ad cost and sold, and the numbers stand beside the words that earned them. She can type them instead.

**Copied from.** Figma shows a developer what changed since a design was marked ready (part a). Google Ads Editor's sheet has a row for each ad and a column for each headline ([CSV](https://support.google.com/google-ads/editor/answer/57747), from search text), and Google Ads shows Disapproved with its reason on the ad ([fix a disapproved ad](https://support.google.com/google-ads/answer/9338593), from search text).

**What is kept.** Each hand-over keeps the words that went, as a yes does, with whom it was for and the day. That is also how a corrected fact names who already holds the old words (63). A section's key is fixed the first time it goes out, and does not move with the section. On an ad: `adName`, `refused` with its reason, and `numbers`, each a label and what was typed. The studio adds none of them up, ranks nothing and colours nothing (ADR 0004). "Too few to say" is the writer's own sentence.

**Whose:** the folder and what changed, every type's. The sheets are each type's own, as `strings` is now (`campaign.ts`).

### 12. Some pages, until a day (11, 14, 33)

**The writer** invites Sami to four pages until Thursday. He sees four pages, the facts and the words to use. On Thursday the project closes to him, and what he wrote stays.

**Copied from.** Google Drive's access that ends on a date, and one file of a folder shared without the rest ([expiry and limited access](https://support.google.com/drive/answer/2494893), from search text). Notion's guest on single pages ([sharing](https://www.notion.com/help/sharing-and-permissions), from search text).

**Where it stands.** In the Share window, under a person's role: **Pages** and **Until**.

**What is kept.** Two fields on the membership, on the server. The server has to hold back every record of the other pages, with their comments, versions and materials; hiding them on the screen would still send them. Today it sends a project whole to every member, so this is the heaviest unit and comes last. Showing three ideas (11) and briefing the creator (33) do not wait for it: a sent page does both.

**Whose:** every type's.

## c. The twelve units

One commit each, with its log line, its pattern record, and its walk in both languages at the desk, on a tablet and on a phone. "Every type" means it is in the core and asks no type's name. "Pack data" means a format or a type declares it (ADR 0002).

| Unit | What the writer can do that day | Whose | Jobs it turns to `done` |
|---|---|---|---|
| **C9-1** Nobody's sentence is lost | two people meet offline and both wordings are kept | every type | 23 |
| **C9-2** Materials are the project's | one list from any page; Find in project looks in Materials, titles, the Brief and Cuts (after C10-6) | every type | 31 |
| **C9-3** Tables and recordings open | the 214 reviews are read and filtered, Maha's call plays from 14:20 | every type | 5, 6, 7, 61 |
| **C9-4** Delete for good | the customer's voice is gone, from earlier versions too | every type | 52, 70 |
| **C9-5** Approve | a yes on a page, a section, a picture, in the studio or by link on several chosen pages; Final by the same rule | every type | 4, 9, 11, 30, 35, 59 |
| **C9-6** Facts, and what each piece owes | keep, settle, overrule, see every place; the lawyer's list; Must say asked only where it is owed | declared as pack data, Campaign first | 1, 2, 10, 29, 34, 49, 53, 66 |
| **C9-7** Ask, and Catch up | a question with a day; one list of what waits and what moved; suggestions of every page, there and before Hand off | every type | 3, 36, 38, 48, 56 |
| **C9-8** Left alone, and until | Sent; every change names what it passed over; words with a last day | every type; Sent is pack data | 43, 46, 47 |
| **C9-9** Two languages, and folders | Arabic and English beside each other, both live to a press; folders and a filter in the tree | every type | 15 |
| **C9-10** The small forms | phone message, inbox, words on an ad's picture, room for a string | pack data | 18, 21, 24 |
| **C9-11** What goes out, once and again | one folder, what changed since; the ad sheet out and back | the folder every type; sheets are pack data | 37, 39, 41, 50, 60, 62, 63, 64, 65, 68 |
| **C9-12** Some pages, until a day | Sami sees four pages until Thursday | every type | 14 |

That is 45. ADR 0258 closes 15 more: 13, 16, 17, 20, 22, 27, 28, 32, 33, 40, 42, 54, 57, 58, 69. Of those, 33, 40 and 57 use C9-5's record.

**The server is deployed** with C9-1, C9-2 (the protocol goes up by one), C9-4, C9-5 (answers by link), C9-6 (facts are a new collection), C9-7 (when each member last opened a page) and C9-12.

**Why this order.** C9-1 and C9-4 mend harm. C9-5 comes before C9-6 and C9-7, because a fact's confirmation and most of what waits are yeses. C9-8 needs Catch up to say that a day has come. C9-11 needs the words kept as a yes keeps them. If one thing had to come alone, C9-5 does the most for the client, and C9-7 for the writer.

**What can go in sooner.** The first half of Must say, a format's own default, is one row of data for each format and one line in the check. It ends the five false alarms and needs nothing of C9-6. The pick at the end of the line comes with C9-6. The list of what a rename passed over for its capitals needs nothing of Sent.

**What each unit is checked on**, beyond the usual:

- C9-1: job 23 as written, twice; the returning person first and second; a phone that slept for a day.
- C9-2: a `.ktb` from before, opened, linked across pages, saved, and opened again; the same project shared, with an old tab open; a page with materials deleted for good; a restored version.
- C9-3: the 214 rows of the case, in Arabic and English in one cell, from `.csv` and `.xlsx`, scrolled on a phone. Whether Safari plays a voice note as WhatsApp saves it was not checked, and has to be.
- C9-4: the downloaded copy opened as text and searched for one sentence of the transcript; a device that was offline comes back; the server's own backup.
- C9-5: Undo brings a yes back; two people approve in the same second; a section moved keeps its yes; a page with ninety sections.
- C9-6: «89 ريالًا» and "89 riyals" as one fact; an ad has no finding for a line owed by pages; a legal line ticked for Ads has one in each ad.
- C9-7: a suggestion on a page nobody has open is named in both places; thirty-two pages on a phone.
- C9-8: "89 Riyals a Month, All In" is under Not changed, and changes when ticked.
- C9-11: `strings.json` loaded by a script; a section moved between two hand-overs keeps its key.
- C9-12: the records of a hidden page are not in what the server sends, read from the network and not from the screen.

**Cost a month.** C9-1 adds one version for each clash. C9-5 keeps the approved words, about 10 kB a page. C9-7 keeps a time for each member and page. Nothing here changes a limit or needs a new service.

## d. Jobs that stay as they are

| Job | Why |
|---|---|
| 8, the style sheet | It works. The rules are hard to find under Craft, and a rule on «ر.س» was not found on the page, which is a fault to mend and not a design |
| 12, the first screen on a narrow phone | The missing price is C9-7's; the line that breaks badly is C2's responsive page |
| 25, the words of a checkout | Room is checked in C9-10. Reading one path, a refused card from start to end, stays a matter of the order she puts them in |
| 26, the name of the box | Renaming works. Mending the grammar round a feminine name stays the writer's |
| 45, the launch | The approved words are on the phone to compare with (C9-5). The studio does not read the live page |
| 51, the second round | Duplicate, with facts, yeses and folders coming along. A yes still holds only where the words are the same |
| 55, a page thrown away | It comes back whole. Trash can name who holds it once C9-11 knows |
| 67, a yes for somebody else | Part e |

## e. What should not be built

1. **A right to approve, lent for some hours** (67). Making roles for facts only, price only and until 15:00 is an approvals product. Hala approves with her own name and writes "for Lina" in the note. That is the record the job asks for.
2. **Pages that rewrite themselves at noon.** The studio does not publish, so changed words in the studio change nothing for a reader. Doing it unasked also breaks ADR 0011's promise that the writer's words move only when she moves them.
3. **Adding up results, a winner, a chart** (50). ADR 0004. The numbers stand where they were typed.
4. **Reading the live site to compare it** (45). It needs a crawler, breaks at the first sign-in, and the ads and the bio are out of its reach.
5. **A list of the client's customers with their consent.** One line on a quote says that Maha agreed and when. A register of people is another product and a duty to protect.
6. **A bill, hours, fees** (52). The agreed list with its yes, and what came later, is what the bill rests on.
7. **Reminders the studio sends by itself.** One press, one email, to a member. A person outside is written to by the writer.
8. **A warning that the other language changed, on every edit.** These are two pages written on their own. Only a fact has to agree, and the fact says so.
9. **Two editors running at once** in the side by side view. Two live pages on a phone or an 8 GB laptop cost memory for something no one types into at the same moment.
10. **A search inside every old version** (66). The fact keeps its earlier wordings, and that is what the question was about.
11. **A Must say for each platform, each ad, each audience.** Five kinds of piece and a tick. More would be a table to fill in.

## f. What only the owner can decide

1. **May an email carry its day, its hour and who gets it, and be marked Sent?** Noura's second email went to 2,300 people, and the studio then changed the price in it. ADR 0205 says a Campaign has no date, and ADR 0258 left emails off the Calendar. _Suggested: yes on the email's own page, and still not on the Calendar._ Sent is what protects it, and Sara needs the day and the hour.
2. **When a customer asks to be deleted, does the studio also rewrite her out of versions a teammate named?** Named versions were promised to be kept. _Suggested: yes._ Only her material and its links go; every other word of the version stays.
3. **Is the word Facts right for the tree?** It holds things that are settled, things that were overruled, and things still open. _Suggested: Facts,_ in Arabic «الحقائق». «Claims» is the lawyer's word, and half of these are not claims.

A client's yes by link, with a typed name and no account, was decided in ADR 0258 point 3 and is used here unchanged.

## g. Records that disagree with this, or that a unit has to rewrite

- ADR 0239 I-7 says the bin holds stills and clips as entries and stores no image (ADR 0179). Materials have stored files since, with the limits above. The unit rewrites I-7 to what is there.
- `docs/studio/research/INDEX.md` and `checks.ts` give "a must-say phrase missing from one asset" as the reason for asking every document. Part b, gap 6 narrows it. ADR 0191 is the record to rewrite, with the comment on `findMustSay`.
- ADR 0205 says a Campaign has no date (part f, 1).
- ADR 0225 says a rename matches the exact case. It stands, and gains the list of what was passed over.
- ADR 0258's C10-8 builds the answer itself. It uses C9-5's record if that lands first, and gives it if it does not.
- ADR 0232 said Side by side is for reading and only for the Message. C9-9 widened it (2026-12-29).

## h. Words with no source

These are the studio's own, since no page read shows a word for them: **Keep as a fact**, **Changed since approved**, **Not changed** as the heading for what a rename passed over, **holds up**, **Put back** at the end of a day, **Before Noura's offline changes**, **Room**, the word at the end of a Must say line, and **Not in pages** on its finding.

## i. Not read, or not found

- A page that shows a spreadsheet file inside a writing tool. The table follows Numbers, which is a spreadsheet.
- Veeva's, Polylang's, Contentful's, MAXQDA's, Mailchimp's, Lokalise's and Google Ads' own screens. They were read through search text.
- Whether a pasted result sheet from Meta names its ads as Google's does. The builder tries one of each.
- An independent page for the letters an Arabic phone message is charged by. Twilio's limits are for that alphabet's encoding, and its page does not name Arabic.
- Anybody who ends a brief's line with where it is owed. One brief template has a section for each channel's own requirements, seen in search text only.
