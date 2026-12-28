# Two instruments inside the studio: Count it yourself, and Your own answers

**Provenance:** claude-opus-5-6 · subagent · 2026-12-27

This says how the two approved pages become part of the studio. The pages are in [pains and ideas](pains-and-ideas-2026-12-27.md). The drawings are in [the folder beside this file](two-instruments-design-2026-12-27/), as two pages and sixteen pictures. Every advert, person and message in them is made up. No app code was written.

## In short

- **Count it yourself: build it, and build it first.** It works today in Arabic and English on real lists. Three things in the drawn page change.
- **Your own answers: build it second, with bigger changes.** The part that shows what somebody said only once gave mostly noise when I tried it. Finding a subject from one word missed half the answers in spoken Arabic. Both have a fix that I tried. Nobody has yet tried it on a real person's chats.
- A count is a document in a project. Answers are kept on the writer's own device and nowhere else.
- Both end with the same button, **Write from it**, which turns what they found into a video, a podcast or a campaign with the proof still attached.
- Nothing here needs a paid service or a language model.

---

# Part one: Count it yourself

## From the first press to the piece

1. The writer presses **New project**. Under the kinds of piece are two more rows: Count it yourself, and Your own answers. ([picture 1](two-instruments-design-2026-12-27/count-1-desk-new-project.png))
2. A page opens with one line for the question. Under it they paste a list or choose a file. The whole list shows at once. Lines that belong to the web page and not to the list are set aside, and one press shows them. ([picture 2](two-instruments-design-2026-12-27/count-2-phone-list.png))
3. **Start.** One example at a time, large. No, Yes, Out, and Back. The pile stands beside it and fills as they go. ([picture 3](two-instruments-design-2026-12-27/count-3-phone-counting.png), [in Arabic](two-instruments-design-2026-12-27/count-4-phone-counting-arabic.png))
4. The last press shows the number, the pile with the Yes ones pulled out, and those examples to read. Under them is an empty line for the writer's own sentence. ([picture 5](two-instruments-design-2026-12-27/count-5-phone-end.png))
5. Two Yes examples that look like the same thing are shown together. Same one, or Not the same. ([picture 6](two-instruments-design-2026-12-27/count-6-desk-two-piles.png))
6. The plus at the top adds a second pile. It is counted the same way and stands beside the first.
7. **Write from it.** They pick the kind of piece. ([picture 7](two-instruments-design-2026-12-27/count-7-phone-write-from-it.png)) The project opens at its script with their sentence in the first part. The sentence is linked to the pile, which opens beside the page. ([picture 8](two-instruments-design-2026-12-27/count-8-desk-in-the-piece.png))
8. A month later, **Count again**, in the menu at the top, asks for a new list and keeps the question. The old count stays as it was. ([picture 9](two-instruments-design-2026-12-27/count-9-desk-counted-again.png))

## Where it lives

**A count is a document, inside a project.** From the Library it makes a project of its own, so somebody can count something before they know what they are writing. Inside a project it is also in Add document.

Why: saving, going back, Trash, the account, the phone, search and the project file already work for documents. A separate shelf for counts would need all of that made again, and the count would then be away from the piece it belongs to.

**Write from it uses the count's own project.** The project becomes a video or a podcast project, and the count stays in it as one of its documents. No second project appears. To put it in a project they already have, the same window has Add to a project…, which copies the count there. The count they started from stays where it was.

## What is stored

| What | Where | Shape |
|---|---|---|
| The question | the document's title | text |
| Each pile | the document, new list `piles` | id, name, the day, the count it follows (if counted again) |
| Each example | the document, new list `counted` | id, pile, its words, who it is from, its address, its place in the list, answer (yes, no, out), the example it is the same as |
| The writer's sentence | the document's one ordinary section | the same as any writing |
| The proof in the piece | a material on the piece's document | the count written out and frozen on the day |

One press changes one small value, so two devices can count one pile without undoing each other, and a lost connection loses nothing. The two lists go through the same seam as every other list in a document (`packages/core/src/sharedProject/collections.ts`), and the project file carries them.

Never stored: the page that was pasted, the lines that were set aside once counting starts, and how long anybody took.

**What it costs.** A hundred examples take 38 to 94 kB with Google's long addresses and 7 to 13 kB without, measured on the three real lists. The proof in the piece takes the same again. A writer has 1 GB. The server bills about seven rows for each change ([the measurements](../research/sizing-to-the-studios-own-budget.md)), so a count is about 1,400 rows. A thousand counts a month is 1.4 million rows, inside the 50 million already paid for each month. Past that it would be $1.40 a month. The limit is 300 examples in a pile and three piles.

## How the list comes in

Tried on the three real lists from the approved page and on made-up files, all kept in [the trial folder](two-instruments-design-2026-12-27/trial/). `node try.mjs` there prints every number in this file.

| What they have | What it looks like | What happened |
|---|---|---|
| A list, one on each line | bullets or numbers at the start, sometimes an address at the end | Read correctly in both languages. |
| A copied page of headlines | the paper's name, "More", the headline, "3 hours ago", again and again | I set the three real lists out this way. The approved page took every line, so 100 headlines became 400 examples. With the new rule 100, 100 and 99 headlines stayed. So did 7, 2 and 1 lines of noise, all of them long names such as "International Atomic Energy Agency", which the writer presses Out on. |
| A table saved as .csv | Arabic Excel puts `;` between the columns | Read correctly. The first row, الطبق, was taken for an example. Needs the rule below. |
| A feed (.rss or .xml) | `<item><title>` | The approved page took the whole feed as one line. Now read, with the paper's name and the address. |
| Photographs | | Not now. See What I dropped. |

The rule for a copied page: a line is set aside when it has fewer than four words, says when ("قبل ٣ ساعات", "22 Dec"), or is short and appears three times or more. It runs only when many short lines stand between longer ones, so an ordinary list is never touched: none of the three real lists set it off. It lost one real headline, of three words: "مصر.. وأمن السودان". That is why the lines set aside are one press away.

For a table, the first row is taken for headings when a column under it is all figures, or much longer than its first cell. It goes with the lines set aside. A table of short names with no figures would still count its headings.

**Take out…** finds a word and shows what has it, and takes them out together. In the Arabic list it finds the five headlines about South Sudan. Lines with exactly the same words are one press and still count as separate examples.

**The hard part is getting a list at all, on a phone most of all.** Selecting a long page by thumb is slow. The studio cannot fetch the news for them: live search was ruled out for good, and it would need a server and somebody's permission. The people this suits have a group, a menu, a page of adverts or their own posts already in front of them.

## The phone

The phone is where this belongs. No and Yes are 64 points high across the bottom, with Back on one side and Out on the other. The question stays at the top in one line. The pile stands at the edge. A sideways push on the example does the same as the button on that side.

In Arabic the whole row turns round, so No is still met first and Yes second. On a computer the arrow keys follow the side the button is on, and N and Y work too.

The nearest working products are the ones researchers use to go through hundreds of papers. Covidence has Yes, Maybe and No, and works on a phone. Rayyan has an app for it ([a library's guide](https://guides.lib.unc.edu/systematic-reviews/screen), [another](https://guides.library.cornell.edu/evidence-synthesis/screening)). They end in a list of papers, and here it ends in a sentence in a piece. There is no Maybe: a writer who cannot decide goes back and makes the question smaller.

## Arabic

The words on the buttons and in the number follow the language of the question: نعم, لا, استبعاد, من. These were on the approved page. The studio's own menus stay in English, as ruled. Spellings with and without hamza, ة and ه, ى and ي, and marks over letters count as the same word when finding a word or a likely repeat.

Where it fails: finding repeats in Arabic is weak. Among 100 Arabic headlines it joined three pairs, and one was wrong. They were two different programmes that share the title «نقاش الساعة». It missed at least one plain repeat.

## Keeping the claim honest

The number carries its own limits, and nobody is told off:

- It never appears without "of 100", the pile's name and the day.
- There are no percentages anywhere.
- The pile is always in sight, in its own order, with the Yes ones pulled out. When they all come from one place in the list, it shows.
- Zero reads "0 of 100".
- Repeats show under the number: "27 without the repeats". The approved page says "11 stories", which only suits news.
- **Copy** adds one line under the sentence: "31 of 100 flats to rent, counted 26 December 2026". They can delete it.
- In the piece, the proof stays as it was that day even if the count changes later.

I left out a margin of error. It would look like proof, and it is false here: the first hundred things in a search were not drawn at random.

## What changes from the approved page, with why

1. **Repeats are joined at the end, and only among the Yes ones.** The page joins them while counting, and one press answers the whole bunch. Two headlines about one event can deserve different answers. I put three simple questions to the 22 bunches the page made: does it give a number, does it name another country, does it say war. Every list had bunches that needed both answers. Two of the seven Ukraine bunches looked to me like two different stories. Joining early saved 23, 7 and 3 presses out of 100, which is less than a minute. A wrong count is worse.
2. **A copied page is cleaned**, as above.
3. **"Without the repeats" in place of "stories".**

## What fails in real use

- The question is loose. After ten examples they see that "names anyone" could mean three things. They can change the question, and the answers stay, so they must go back themselves.
- The list was not a fair choice. Google puts its own order on it. The name of the pile and the day are all the studio can offer.
- A hundred is dull. Leaving in the middle is fine; the number reads "of 40" and it goes on from there.
- Addresses from Google are long and may stop working. The example's own words are kept, so the proof survives.
- Somebody reads other people's private posts into a pile and shares the project. The words are then in the project for everybody in it.

## The units, in order

New code loads only when a count is opened. The studio's first load has about 0.4 kB of room and gets a name in a list and nothing else. Sizes below are compressed. The reading code is 11 kB before it is made smaller, and about 2 kB for the new rules.

| Unit | What it does | Files | Stops when |
|---|---|---|---|
| **CY-1** | Paste or choose a list, clean it, Take out, count it, on desk and phone | the new format in `packages/packs`; two lists and their homes in `packages/core` (`document.ts`, `collections.ts`, `ktb.ts`); `countPage/` in the editor; a row in `NewProjectWindow.tsx` and `PhoneNewProjectWindow.tsx`; the size list. About 12 files, 14 kB on demand | 100 lines are pasted and counted by thumb on a real phone in both languages, closed half way and opened again on a computer with nothing lost |
| **CY-2** | The number, the pile, the sentence, joining repeats, a second pile, Copy | `countPage/`. About 5 files, 5 kB more | Two piles stand side by side and the sentence is kept |
| **CY-3** | Write from it, the proof as a material, its page in Hand off | `StudioProvider.tsx` (a type for a project that has none), `writeFromIt/`, `exactQuotes.ts`, the sources table. About 8 files, 4 kB, shared with the other instrument | A count becomes a video project and a podcast project; the sentence opens its pile; Hand off carries the pile as a page |
| **CY-4** | Count again | `countPage/`. About 3 files, 1 kB | January and December stand side by side and December cannot be changed |

Each unit needs its pattern record first (ADR 0237). New ones: going through examples one at a time; a number and the pile behind it. "Pile", "Count" and "Out" go in the vocabulary.

CY-1 without CY-3 is a toy. They should reach writers together.

---

# Part two: Your own answers

## From the first press to the piece

1. New project, **Your own answers**, then choose a file or paste.
2. For a chat, the names in it show with how many messages each one wrote. **Which one is you?** ([picture 1](two-instruments-design-2026-12-27/answers-1-phone-which-one.png))
3. Everybody else's messages are dropped. What was taken out of the writer's own words shows as a short row: names, numbers, addresses. A press puts one back, because a person saved in the phone as "Ali Electric" would take the word electric out of an electrician's answers. Then **Keep**. ([picture 2](two-instruments-design-2026-12-27/answers-2-phone-taken-out.png))
4. The subjects they come back to, the most frequent first. They press one or type a word.
5. Every answer on it is laid side by side. Pressing a word in the bottom row brings the line that has it level in all of them. ([picture 3](two-instruments-design-2026-12-27/answers-3-desk-laid-out.png)) On the phone the answers run down the page. ([picture 4](two-instruments-design-2026-12-27/answers-4-phone-laid-out.png))
6. **Once** leaves the lines with a figure in them that no other answer has. ([picture 5](two-instruments-design-2026-12-27/answers-5-phone-once.png))
7. A press on a sentence, or a drag, puts it on their page. They put the sentences in order. ([picture 6](two-instruments-design-2026-12-27/answers-6-phone-page.png))
8. **Write from it**, the same window as for a count.

Inside a project the same answers are one row in the Materials plus menu: **From your answers…** They open beside the page and a sentence is dragged across. ([picture 7](two-instruments-design-2026-12-27/answers-7-desk-in-the-piece.png))

## Where it lives

**A page in the Library, the way Trash is.** It has a card there once something was brought in, and until then the only way in is New project. It is not a project, because the answers feed every piece they will write.

## What is stored, and what happens to other people's words

**The answers stay on the writer's own device.** They never go to the account, into a project file, or into a shared project.

Why: the studio's server can read a project that is on an account (ADR 0248), and everybody in a shared project sees all of it. Even with names removed, a doctor's replies are full of what patients told her. They did not agree to that. The cost is real: a second device needs the file again, and a phone's browser may clear it when the studio has not been opened for a long time. Signed-out projects already live with the second one. No standing notice about it.

Other people's words, step by step, all on the device:

1. The file is opened in memory. Nothing is saved.
2. The names are listed. If they leave now, nothing stays.
3. They press their own name. Only their messages are kept. The others are used for one thing, to see where one answer stops and the next begins, and then dropped.
4. Out of the writer's own words go: the names of the other people in the chat, any number of seven figures or more, e-mail addresses, links, and handles that start with @. Speaking to somebody goes entirely ("يا منى"). Any other mention leaves […], so the gap shows. Messages that begin with منقول are dropped.
5. What was taken out is shown. They press **Keep**, and only then is anything saved.

Saved for each answer: its words, its day, the kind of place (WhatsApp, X, a list), and the public address if it was public. Never saved: the file, its name (WhatsApp puts the other person's name in it), who the answer was to, or what they asked.

In the browser's store (`apps/studio/src/shared/persistence/db.ts`) this is one new table, `answers`, with one record for each file brought in. The limit is 20,000 answers, about 10 MB. There is no server cost.

When a sentence goes into a piece, that sentence and the answer around it go with it as a material, with the day. That much is then in the project like anything else they write there.

**What this does not catch.** Tried on made-up chats:

- A forwarded message with no mark. WhatsApp's file does not say it was forwarded, so it looks like the writer's own.
- A name that is not in the chat's list: the child, the husband, a nickname.
- What somebody told them, said again in the answer: "عمرها شهرين".
- A name joined to two letters, such as «ولأمل».
- A name that is also a word. For a contact called أمل, "في أمل كبير" loses its word. A press puts it back.

For the first one there is an act on every answer: **Not mine**.

## How the messages come in

| Where from | What the file looks like | What I know |
|---|---|---|
| WhatsApp, Android | `٣‏/١‏/٢٠٢٦، ٩:٠٥ ص - د. هدى: …` or `1/4/26, 10:03 AM - Sam: …` | Read correctly in both. Order of day and month is worked out from the file. |
| WhatsApp, iPhone | `[٣‏/١‏/٢٠٢٦، ٩:٠٥:٠٧ ص] د. هدى: …`, in a zip as `_chat.txt` | Read correctly, with Arabic and Western figures. |
| X, "your archive" | a zip; `tweets.js` starts `window.YTD.tweets.part0 =` | Read correctly. Reposts and the @names at the start are dropped, and a chain of replies to oneself is joined. Private messages are in another file, which is never opened. Very long posts may be cut in this file; I could not confirm where the rest is. |
| Paste | anything | Each paragraph is an answer. |
| A table, such as Reddit's own export | .csv | Read by the same code as the count. Column names not confirmed. |
| Instagram, Telegram, e-mail | | Later, after a real file has been seen. |

The WhatsApp samples are built from the forms in [a parser's own notes](https://github.com/starkdmi/whats_json), including its Arabic date. I have not seen a real Arabic export. The day a real one is opened, something will be different.

Three facts about WhatsApp matter:

- **It gives one chat at a time.**
- Anybody in a chat can switch on [Advanced chat privacy](https://blog.whatsapp.com/introducing-advanced-chat-privacy), and then it cannot be exported.
- The file is made on the phone. On Android an installed studio can appear in the share menu and take it straight away. [On an iPhone it cannot](https://caniuse.com/mdn-manifests_webapp_share_target); they save it to Files and choose it from there.

## Spoken Arabic, tried

I wrote a made-up chat in Sudanese Arabic: a doctor and four mothers, 22 of her answers, nine of them about fever.

| She presses | Finds | Wrong ones |
|---|---|---|
| السخانة | 4 of 9 | 0 |
| and بنادول | 7 of 9 | 0 |
| and الحمى | 8 of 9 | 0 |
| and كمادات | 9 of 9 | 0 |

One word is not a subject. People say الحمى, السخانة, السخونة and سخن for one thing, and often name only the medicine. So **a subject is several words together**, shown as small labels at the top, and the studio offers the next one from words that stand in the answers already found. It offered المضاد (the antibiotic, a different subject) and بنادول. It could not offer الحمى, because no answer has both, so she types that one.

Which spellings fall together: السخانة, سخانه and سخانات do. الحرارة, الحراره and حرارتها do, and حرارتو does not. البشرة, بشرتك and للبشره do. المقاسات and مقاسك do.

What fails: السخونة and السخانة stay apart. Verbs stay apart: بيشرب, تشرب, يشرب and اشربي are four words. دوا and الدواء are two. موية, ماء and ميّه are three. The added words are the answer to all of these.

"كل ٦ ساعات" and "كل ست ساعات" were taken for two different facts, and so the studio said she had mentioned six hours once when she had said it twice. Small numbers written as words are now read as figures, in spoken Arabic too (تلاتة, تمانية).

## What changes from the approved page, with why

1. **Once shows only lines with a figure in them:** days, months, an amount, a price. As drawn, it called 295 of 750 lines "said once" for one English writer, and 20 of 28 in the made-up chat. In short messages nearly everything is said once, so the word meant nothing. With a figure required it gave 10 and 3. In the chat the three are: under three months goes to hospital, five days means come in, and no more than four times a day. The English ten, across fourteen subjects, are mostly deadlines: 30 days, 61 days, 90 days. For the Arabic Wikipedia writer it gave none, and then the button is not there. What is lost: a warning with no figure in it. The writer can still find that by pressing a word.
2. **A subject is several words**, as above.
3. **On the phone the answers run down the page.** Side by side, the drawn phone page showed one answer and a lot of empty space. Now three or four fit. The computer keeps them side by side.
4. **Taken out** is shown before anything is kept.

## Should it be built?

Yes, for people whose answers are long, or all in one place: somebody who answers in public, a teacher or a doctor with a group, anybody with an X archive.

**It does not yet suit the shop owner with three hundred customers in three hundred chats.** She was one of the voices behind the idea. She would have to export them one by one, and each holds one or two lines on the subject. The studio cannot fix that. If she tries it with one chat, she will see very little and leave.

So the first step costs no code: three real people, one of them with chats in spoken Arabic, export one file and look at what the approved page makes of it, on their own machine. If two of the three find a sentence they had forgotten and want, build it. If they do not, keep it for public answers only and drop WhatsApp.

## What fails in real use

- They bring one chat, and there are only four answers on anything. The page shows the four. There is nothing to compare.
- They answer by voice note. The file says "audio omitted". Nothing can be done without a service that costs money.
- They send the same prepared answer to everybody. Identical answers show as one with "×12", which is worth knowing.
- What they said in 2019 is no longer true. The day stands over every answer and stays on it in the piece.

## The units, in order

| Unit | What it does | Files | Stops when |
|---|---|---|---|
| **YA-0** | Three people try it by hand | none | See above |
| **YA-1** | Bring in WhatsApp, X and paste; which one is you; taken out; keep; delete all | `answers/` in the Library, `db.ts` version 5, New project rows, the zip reader that exists. About 9 files, 13 kB on demand | A test proves that no word of another person is in the store after Keep, for every sample in the trial folder, and a real export of each kind has been read |
| **YA-2** | Subjects, the answers laid out, words, Once, the page | `answers/`. About 6 files, 9 kB more | The nine fever answers are found on a phone in under a minute, in Arabic |
| **YA-3** | Write from it, and From your answers… in Materials | shared with CY-3; the Materials menu in `EditorPage.tsx` gets one row. About 5 files, 3 kB | A sentence keeps its day and its answer in a video and a podcast, at Hand off too |
| **YA-4** | The Android share menu | `webManifest.ts` and the service worker. 2 or 3 files, 1 kB | A chat goes from WhatsApp to "Which one is you?" on a real Android phone |

Pattern records needed first: choosing yourself from a chat's people; one person's answers side by side. "Thread" and "Message" already mean something in the studio, so the page says answer and sentence.

---

# Both

## One recommendation on order

CY-1, CY-2 and CY-3 first, with the three people trying YA-0 in the same weeks. The main session had put Your own answers first. The trial changed my mind: Count is proven in both languages with material anybody can get in a minute, and it brings Write from it, which the other one needs.

## What I dropped

- Fetching a list for them. It needs a server and permission from the sites.
- Photographs and counting things live in the street. Both are good, and each needs its own way in. Come back to them once people count.
- Maybe as a third answer.
- A margin of error, and warnings about words like "always".
- A public address for the pile. A reader's link in the studio lasts 90 days at most, so it cannot stand under a published piece. The pile goes out as a page in Hand off, and the writer puts it where they publish.
- Answers on the account. It could come later with the text locked so that the server cannot read it. That is a big piece of work and nobody has asked.
- Other people's questions beside the writer's answers. They would make subjects easier to find, and they are not the writer's to keep.

## What I did not check

- A real WhatsApp file in Arabic, a real X archive, or any file from Reddit, Instagram or Telegram.
- Copying a page and pasting it on a real phone. Browsers differ in what they put between the lines.
- The rules in a running studio. They were tried in small scripts, and the drawings are still pictures.
- Speed. 20,000 answers were never tried.
- Three screens are described and not drawn: the empty first page of each, the list of subjects, and the end of a count in Arabic.

## Lines for the records, if this is accepted

**An ADR, "Two instruments that begin before a project":** a count is a document with its own page, kept in the project like any other; answers are kept on the device and never on the account or in a project file; both go into a piece through Write from it, as a sentence linked to a frozen material; the server fetches nothing.

**Roadmap:**

| Id | Track | Unit | State |
|---|---|---|---|
| CY | instruments | Count it yourself: count real examples, end with a number and its pile, write from it. CY-1 to CY-4 (`reference/two-instruments-design-2026-12-27.md`) | later |
| YA | instruments | Your own answers: what the writer has already said, side by side, on their own device. YA-0 to YA-4 (same file) | later, after YA-0 |

**NOW §3:** Next, CY-1: the list and the counting, desk and phone, both languages.

**LOG:** `2026-12-27 | CY, YA | designed | How the two instruments live in the studio: a count is a document, answers stay on the device, Write from it joins both. Tried on made-up files in both languages; repeats and Once change from the drawn pages. | — | — |`

**Research index:** What WhatsApp, X and copied pages give, in Arabic and English: the line forms, one chat at a time, a chat that cannot be exported, no share menu on an iPhone. From `reference/two-instruments-design-2026-12-27.md`, checked 2026-12-27 against public notes and made-up files, no real export seen.
