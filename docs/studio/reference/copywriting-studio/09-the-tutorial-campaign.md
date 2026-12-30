# The Campaign's tutorial: Rawa opens in Riyadh

**Provenance:** Claude Opus 5.6 · subagent · 2026-12-30

The words are written (part 1): `packages/packs/src/tutorialCampaign/`, held by `words.test.ts` beside them. Part 2 performs them at birth by the studio's own acts (ADR 0034 addendum 6): `apps/studio/src/features/session/campaignTutorial.ts`, held by `src/app/campaignTutorialPerformsAtBirth.test.tsx`, and walked by `e2e/campaignTutorial.spec.ts` and `e2e/phone-campaign-tutorial.spec.ts`. The case is `08-one-real-job.md`, and what differs from it is listed below.

## What is in it

55 pages, 9 materials, 14 facts, 65 comments. The job decided the number.

| folder | pages | why so many |
|---|---|---|
| above the folders | 2 | The message, in Arabic and in English. |
| Landing page | 2 | One in each language, with their parts in another order. |
| Emails | 10 | Five in both. |
| Phone message | 2 | One in both. |
| Ads | 10 | A search ad in each language (12 headlines, 4 descriptions), and the picture ads A-1, B-1, B-2 and C-1 in both. The case has 24 pictures. The other 16 are second versions and a second platform's sizes, with nothing new to read. B has two versions, because what a version is can be learned from one pair. |
| Instagram, TikTok, X | 17 | The case has 28 pieces. Every kind is here: photo, carousel, reel, stories, video, post, thread. The other 11 would be a second or a third of a kind that is here. |
| Dana | 3 | Dana's page, and two of the four posts. The other two are stories that Dana makes without anybody's words: they are notes on their days. |
| Accounts and answers | 2 | The bios of three accounts, before the opening and after; 14 answers. |
| Inside the site | 3 | 40 texts in three sheets: sign-up, checkout, after the order. |
| The first box | 1 | Names, the line, and the card inside. |
| Ideas not chosen | 3 | B and C, set aside with their reason, and the lines tried for the top of the page. |

No Snapchat, no Microsoft ads, no sales page: Rawa did not buy them.

**The moment.** The last week before the opening. The price has gone from 89 to 109. Email 2 told 2,300 people 89, and the first carousel says it on slide 5. The waiting list keeps 89 until 17 days after the opening.

**What is left for the reader to do:**

1. The approved Arabic page has a line that Lina changed after the yes. It is false from Tuesday noon, and has to go back (`landing-ar`, يوم التحميص).
2. One search headline still says 89 (`search-ar`, headline 7).
3. Dana's second post says «طازة كل يوم». Hala has asked for a change.
4. Three questions are open: Tareq, on what the list pays for a second box, which holds five pages; Lina, on post 5 of the thread; Omar, on a picture.
5. Sara's folder went out before the price changed, so Hand off has something that changed since.
6. Two days of the calendar are empty.

**The comments** are Noura's: why this line, where it came from, who refused the other. None explains a button.

## The days

The opening is the Sunday 1 to 7 days after the project is made (`openingFor`). Every other day is a number of days from it. A post is Published, and an email Sent, when its day is before the day of birth (`isOut`). Eight pages are out on any day of birth, and up to twelve on the last.

A day written in the words is a marker: `[[17 date ar]]` gives «31 مارس», and `[[0 day en]]` gives "Sunday 14 March". The first word is the days from the opening, then `date` or `day`, then the language. Digits are 0 to 9 in both, as the style sheet says. `filled(words, opening)` writes them. Curly brackets are left to the mailer's own fields. A weekday needs no marker.

**Moved from the case**, so that what the words call past is past on each of the seven days (eight days before the opening, or more): email 1 from 10 days before to 14, email 2 from 7 to 10, the price from 3 to 8, the first carousel from 6 to 10. Email 1 now goes before the lawyer reads, so it has no price and no claim.

**Not in the case, written here**, for the owner to know: the first coffee is from Ethiopia; the money back is 14 days; Dana's code takes 10 riyals off; the new courier costs 20 riyals more; nine reviews speak of running out; the other reviews, ads and lines of the voice note and calls beside the ones the case quotes. «مكينة» replaces the case's «مكنة» in Riyadh's copy: the second is how Amman says it.

## What is performed, in order

Each is an act the studio has. The name in brackets is where it stands in the code; the data is the export of the same folder. The acts of `StudioProvider` stamp the minute they are done, and this history is of five weeks, so what is called is the pure function under each, which takes the moment as a value.

1. **New project**, Campaign, both languages (`createProjectOfType`), with its time zone, the week's first day (`withTimeZone`, `withWeekStarts`), the Brief (`editProjectBrief`), the kinds that owe a line (`setOwing`) and Lina's yes to the read-back (`withReadBackConfirmation`). `PROJECT`, `BRIEF`, `OWED`, `READ_BACK_BY`.
2. **Names and terms** and **Words you say instead** (`editProjectTerms`, `setJobConstraint`). `TERMS`.
3. **Add material**, nine, each with its kind and sources; the two sheets as tables (`addMaterial`, `editMaterial`). `MATERIALS`.
4. **New folder**, twelve (`withFolder`). `FOLDERS`.
5. **Add document** and **Start post**, 55, with their parts, in their folders (`createDocument`, `withPagesIn`). Where `EARLIER` has a line, the page is written first with what it `was`. `PAGES`.
6. **Other language**, for every `pair` (`withOtherLanguage`).
7. **Translations** into English, for the three sheets of strings and the slides of the two carousels (`addTranslation`, `setTranslationSection`). `english`.
8. **Room**, **Meaning**, the notes that go out with a part, the seconds of a shot (`setRoom`, `setHandoffNote`). `room`, `meaning`, `note`, `seconds`.
9. The facts of a post: day, hour, made by, pinned, creator; the address of an ad (leads to); who an email or a phone message is for (goes to) (`setDay` and those beside it), and a bio's From (`setFrom`).
10. The **idea** each page carries: the title of the Message's part (`setSectionThreads`). `idea` is `idea-a`, `idea-b` or `idea-c` there.
11. **If missing** and the senders (`withFieldWords`, `withSender`); the days between the emails and why (`setSequenceStep`). `PROJECT`, `EMAIL_GAPS`.
12. **Keep as a fact**, fourteen, with condition, source, proof and who settled it (`newFact`, `sayFact`, `setFactField`, `settleFact`); **Link to a fact** (`linkToFact`). A wording is said again at its `since`. `FACTS`.
13. **Link** a passage of a material to a line (`linkMaterialPassage`), 25. `LINKS`.
14. The rest by the clock, oldest first, from `at`, `until` and `since`: **Cut** (`removeSection`); **comments**, replies and what is settled (`addRangeComment`, `addCommentReply`, `resolveRangeComment`); **Ask** (`withQuestion`); **Approve** and **Request a change** (`withAnswer`); **Sent** (`setGoneOut`) and **Published** (`setPostStage`); the refusal of B-1 (`withRefusal`); **Hand off** to Sara, with the words that went (`outGroups`, `withHandOver`, `withNamesOut`); the change of each line in `EARLIER`; the facts said again. `CUTS`, `COMMENTS`, `ANSWERS`, `REFUSALS`, `HANDED_OVER`, `EARLIER`.
15. **Keep a take**, six (`addTake`, `labelTake`). `TAKES`.
16. **Change until…**, on the price in both pages (`passageUntil`). `UNTILS`.
17. The stage or status of each page, last, so that a page approved and then changed reads as it would (`setPostStage`, `setStatus`), the two ideas set aside with their reasons (`setDocumentAside`, `setDocumentReason`), the notes on the days (`withDayNote`). `SET_ASIDE`, `DAY_NOTES`.
18. Into the library through the journal of a copied project, whole or not at all, and open on **The message**, saved, with nothing to undo.

Two things to keep in order. A page that went out keeps the words of that day, so a page in `EARLIER` that is out is sent before its line changes. The first comment of the first carousel was written after the price changed, and belongs to a post that was out already.

## The 70 jobs, and where a reader meets each

"Stands for it" is what a project of one's own holds in place of what needs a second person signed in, a link or the day itself.

| # | the job | where |
|---|---|---|
| 1 | Seven things arrive at once | Materials: nine, each with who sent it |
| 2 | Two people say who the buyer is | Brief, Audience: one settled and why. Lina's answers and minute 2:50 of the voice note |
| 3 | Nine questions, some unanswered | Lina's answers; Tareq's question on email 3; Catch up |
| 4 | What was bought, and the yes to it | Brief, the read-back, confirmed |
| 5 | Count what the reviews say | The reviews as a sheet with a column for it. 18 rows of the 214 |
| 6 | A customer's sentence, found again | Maha's call at 14:20, linked to four lines |
| 7 | Learn from last year's ads | The ads as a sheet; two lines linked from it; Brief, What happened last time |
| 8 | Finish the style sheet | Names and terms; Words you say instead, six rules |
| 9 | Choose the one message | The message, and the comment on its first line |
| 10 | The claim that is true under a condition | Facts: Roasted this week, and the Tuesday noon |
| 11 | Three ideas shown to a client | Ideas B and C, set aside. Sent pages need a link; the two pages stand for it |
| 12 | The first screen, before there is a price | The Arabic page, its takes, and Omar's comment on the break |
| 13 | A month of posts | Calendar |
| 14 | A second writer for a week | Needs a second person. The message, the terms and the facts are what Sami would be given |
| 15 | The English page | Both landing pages, Side by side |
| 16 | One idea on three platforms | The empty bag, the cold roaster, «ما عندنا قهوة» |
| 17 | Captions, first line first | Any Instagram post; the comment on the first |
| 18 | Five emails as one conversation | Emails, with the days between and why |
| 19 | Search ads in their room | The two search ads |
| 20 | A carousel | «ليش قهوتك طعمها قديم؟» |
| 21 | Picture ads, idea by version | Ads: A-1, B-1, B-2, C-1 |
| 22 | A reel and its stories | «ضايل دقيقتين» and the three stories |
| 23 | Two people in one paragraph | Can't be shown: it needs two people at once |
| 24 | A message by phone | Tuesday's message, 70 of 70 |
| 25 | The words inside the site | Three sheets, 40 texts |
| 26 | Name the box | The first box: names |
| 27 | Bios, and what is pinned | The three accounts, each with a From; three pinned posts |
| 28 | Two weeks for the queue | Posts at Approved and Queued; the posting sheet in Hand off |
| 29 | Say why C was not chosen | Set aside, with its reason; Facts, Cheaper than a café, overruled |
| 30 | Four opinions on one headline | The first comment on the Arabic headline, and two takes |
| 31 | A dead line, wanted again | Cuts of the Arabic page; the subject of email 4 |
| 32 | Answers ready | Ready answers, fourteen |
| 33 | A creator's page | Dana's page and two posts |
| 34 | Claims for the lawyer | Facts, with their conditions; the lawyer's eleven answers |
| 35 | An approved line, changed | The Arabic page: Approved by Lina, changed since |
| 36 | A yes that is late | Tareq's question, with its day and what it holds up. It is asked for the day before the opening, so it is not late on any of the seven days |
| 37 | The page to the developer | Hand off, For the developer |
| 38 | What waits, in the morning | Catch up |
| 39 | The sheet for the ads | Hand off, For whoever buys the ads |
| 40 | The thread of the opening day | «سلسلة الافتتاح» and the English one |
| 41 | The price changes | Facts, The price: 89, then 109, and where it still stands |
| 42 | The price in posts that wait and are out | The first carousel, out with 89, and its first comment |
| 43 | An email that said the old price | Email 2, Sent; The price for the waiting list |
| 44 | The laptop dies | Can't be shown: it is about an account and another device |
| 45 | The live page beside the approved one | Compare with the version Lina approved stands for it. What is live is not in the studio |
| 46 | The roast moves by a day | Not performed. Find in project on «الأربعاء» shows every place it would touch, and what is out |
| 47 | The words that turn false at noon | Two strings, before noon and after |
| 48 | A question nobody foresaw | Ready answers, «تنفع للقهوة السعودية؟» is there. The case found it later |
| 49 | What was said about cancelling | Facts, Cancelling, with its places |
| 50 | The results | Not yet: the opening is ahead. Its day has a note |
| 51 | A second round from the first | Duplicate, in the project's menu. Not performed |
| 52 | Close the round | Hand off, Everything. The end of the job is ahead |
| 53 | The roaster explains | Hala's call; five facts rest on it |
| 54 | Every place that says roasted | Find in project on محمصة: with the marks, without and joined |
| 55 | A page thrown away that somebody uses | The Arabic of B-1 is tied to its English; the warning comes when it is deleted |
| 56 | What are you waiting for from me | The question to Lina, in Catch up. Lina's own view needs an account |
| 57 | Approve a month | The Calendar in order. The yes on a phone needs a link |
| 58 | A designer who reads no Arabic | «من الأربعاء إلى الأحد»: English on every slide; Meaning on the pictures |
| 59 | The box to the printer | The first box: names, approved by Lina |
| 60 | The strings as a list | `strings.csv` from the three sheets |
| 61 | Is it what Rana wrote | The quotation linked to the review and to the written yes |
| 62 | Brackets that jump in the site | The confirmation in the third sheet has numbers and Arabic together. The jump itself is on Sara's screen |
| 63 | Colombia, not Yemen | Facts, Where the second coffee is from, with what it was |
| 64 | Texts nobody ordered | Six late ones: card, district, code, sold out, old link, building |
| 65 | An ad refused | B-1 in Arabic: refused, why, and what replaced it |
| 66 | Who took my line out | Facts, The freshest coffee in Riyadh: overruled, by whom, in the lawyer's words |
| 67 | Somebody says yes for Lina | Can't be shown: roles need people. Nothing stands for it |
| 68 | Two files called final | Hand off to Sara, and what changed since |
| 69 | Publishing with nobody to ask | The opening's three posts, with pictures by name, alt text and where the link goes |
| 70 | A quotation taken back | Rana's review is linked to each place that has it. Not performed |

## What the studio could not hold

Found while writing and while performing, and checked against the code. C9-14 built seven of them before the tutorial was performed (ADR 0259).

| # | what | now |
|---|---|---|
| 1 | Two facts with one number: 89 was everybody's price and is now the waiting list's | built, C9-14: words linked to a fact are its own |
| 2 | A sentence that says the old price on purpose, as email 3 does | built, C9-14: Ignore. Four places are ignored here |
| 3 | A condition asked for in both languages | built, C9-14: in the language the fact is said in |
| 4 | A condition asked for where it has been met, as in the confirmation of an order | built, C9-14: one Ignore, for good |
| 5 | What repeats every week. "This Wednesday" turns false every Tuesday at noon, and Change until… holds one day | left. Two strings and a note to Sara stand for it |
| 6 | The letters an ad platform counts. With its marks «قهوة محمّصة لك بـ109 ريالات فقط» is 31, without them 30, and what Google counts is not published (`research/ad-copy-published-limits.md`) | left. The headlines fit both ways |
| 7 | The page's title in a search, and what a shared link shows | built, C9-14: parts of the page. The words moved into them |
| 8 | What the pictures of a page say to somebody who cannot see them | built, C9-14: a part of the page. The words moved out of the strings |
| 9 | Two threads that are one in two languages | built, C9-14: tied, each with its own hour |
| 10 | Emails and phone messages on the Calendar. On the opening day it does not show the email that goes out at the same hour | left. It waits on the owner (ADR 0259, Open to the owner, 1) |
| 11 | Who an email goes to | it was there: Goes to, on an email. The words moved into it from the reason between two emails |
| 12 | The five emails read in a row, as somebody who never buys reads them | left |
| 13 | A permission. Rana's yes is a material linked to the line. Nothing says that the line rests on it, or lists what falls if it is taken back | left |
| 14 | What changed around a yes: a price that Tareq settled and a line that is wrong both read as changed since | left |
| 15 | Where a link goes, on a post, a message and the page itself. An ad has its address; a post has Goes to for who it is for | left. The addresses are out of the words |
| 16 | An email in two languages is two emails to Sequence. "4 days after the one before" is false of the second, so the English of each is sent 0 days after the Arabic | left |
| 17 | A price joined to a letter, as in «بـ89», has no Replace under Facts. It has Ignore, and a press that goes to it | left. It is mended by typing |

**Of a project of one's own:** a yes for somebody else (67), two people in a paragraph (23), a role (14, 56), and an answer given on a link. The names of Lina, Tareq and Hala stand on answers, with no link behind them to open.

**Seen on the screen while it was walked, of no job here:** a comment in English that opens with an Arabic quotation is laid from right to left, in Catch up and in Comments; the promise beside the project's name in the bar runs the Arabic and the English of the one line together; in What changed, the name of an Arabic part stands at the left, over words that stand at the right.
