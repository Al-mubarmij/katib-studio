# ADR 0258 — Social media in the Campaign: the month, and the words of every post

- **Status:** Accepted (2026-12-26), on the recommended answers. The owner asked for social media in the Campaign that day ("what doesn't it have social media? captions and these things?"), and on 2026-12-23 said what to do when a decision stands in the way: "do what you recommed and what you think i'll probably decide". Points 3 and 4 below are built last, so a different answer costs nothing built before them.
- **Date:** 2026-12-26
- **Numbering:** 0258, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Builds on:** ADR 0158 (the Campaign), ADR 0002 and ADR 0222 §7 (a type's instruments are its own, declared as data), ADR 0011 (nothing saves itself in a writer's own project), ADR 0224 (the pillars), ADR 0232 (Side by side), ADR 0233 (the preview frames), ADR 0236 (shared projects), ADR 0237 (every surface copies a pattern record), ADR 0238 (an episode's stage, the run of show).
- **Amends:** ADR 0166 §8 (Return on an empty line starts the next numbered row, and Backspace takes an empty one away) · ADR 0208 (X's count is X's own) · ADR 0233 (a frame may be a post's, travels with its type, and needs no note) · ADR 0205 (a Campaign now holds dates, on its posts; the Sequence still holds none) · ADR 0030 (Reel is Instagram's name for one kind of post; the video's own word stays Short) · ADR 0214 (Caption and Bio leave the Line sheet's Add section menu; a sheet that has them keeps them).
- **Evidence:** `reference/social-media-in-the-campaign-2026-12-26.md`, the design with its ten drawings, its journeys and its sources; `reference/copywriting-studio/08-one-real-job.md`, the job it serves; `research/social-caption-published-limits.md`.

## Context

A Campaign could write a thread and a caption's lines, and nothing knew that a caption goes with a picture, on a platform, on a day, after somebody said yes. In the job of seventy steps a month of posts touches the writer, the client, the designer, the person who films, a creator and the person who publishes. Each of them needs a different part of the same words.

## Decision

1. **A post is a page of the project.** It has a place (platform and kind), a day, an hour and a stage, all optional, and everything a page already has: comments, versions, Takes, Translations. Its shape follows its kind: a caption with its picture's words, slides, or a film in three columns, seen, on screen, said. A film's row is three sections in a line.
2. **The Calendar holds the month.** Posts stand on their days and are moved by dragging; posts with no day wait in a tray at the foot. It is a plan. It sends nothing, publishes nothing, and measures nothing.
3. **A client answers on each post from a link,** with a typed name and no account, as the comment page works today. The studio shows the answer as given by link. When the words of an approved post change, it goes back to In review and keeps the words that were approved.
4. **The real picture is shown when there is one,** chosen from Materials, small, in the feed and on the client's page, and the studio never needs it.
5. **Four platforms first:** Instagram, TikTok, X and Snapchat. Another is a row of data once its own published limits have been read. Where a platform publishes no limit the studio shows a count and no limit.
6. **Every page made from the Message starts empty,** with the pillar it was started from, and the Message readable beside it.
7. **A page left with unsaved words keeps them open.** The tree and the Calendar mark it, going back shows it as it was left, and Save saves every page that has changes. Nothing saves itself (ADR 0011).
8. **Find in project** finds words in every page of the project, waiting apart from published, and says when they stand in a picture or a film. Point 13 says how.
9. **Each person gets their own page:** the slide sheet, the filming page, the posting sheet, the replies, the creator's page, the page to approve.

10. **A caption is read where it will be read.** The feed stands beside the post in the pane a material is read in (ADR 0244), at the desk and on a tablet on its side, until the writer closes it; upright and on a phone it is Preview, full screen. It draws the words, the words on the picture and what the picture shows, folds a caption at two lines, which is the studio's own number, and opens it with more. A grey bar stands for the account.
    - **Counts** set each part against the limit its platform publishes, in the platform's own unit. X's is X's own: 280 weighted, an emoji two, a link 23, by the library X publishes, whose published cases are the tests (`packages/core/src/xCount.ts`).
    - **Copy caption** gives the caption in one piece, with its line breaks. What is copied, drawn and counted is one text (`postText.ts`): the project's numerals, and one direction mark in front of a line that would open on the wrong side. A thread has Copy post for each.
    - **Hand off** names a post with a picture and no alt text.
    - Nothing new is stored. The words are sections, the limits are the pack's, and whether the feed is closed is the device's.

11. **A carousel is written slide by slide on the page.** A slide is a section, as a thread's post is, so everything a section has it has. The Format says that a part is a numbered row (`SectionSlot.rows`, `packs/src/posts.ts`) and the page draws it as a line: its number at the side the slides are read from, its words counted at the other. The number is drawn and never written, so nothing keeps it and nothing has to change it.
    - **Return on an empty line starts the next slide,** and Backspace in an empty one takes it away. These are the two keys ADR 0166 §8 refuses; a row is the exception it names. Shift and Return break a line.
    - **A slide is moved by one act** by its number on the page, in the strip under the picture, by ⌃⌘↑ and ⌃⌘↓, and by touch, held in the strip or by its handle in a phone's Outline. The desk's tree lists no posts (point 2), so it is not one of the ways. One Undo takes it back, in a shared project too, where until now a moved section of any kind could not be undone: the server is asked for the way back as it was for the way there.
    - **The slides run from the side of the language they are written in,** and the strip, the dots and the arrow keys with them; the caption's language has no say. How Instagram orders slides for an Arabic reader was not found, and nothing on screen claims it.
    - **Bold is the word to make big.** The feed and the sheet draw it so. No second mark was made for it.
    - **Stored:** one field, `Section.meaning`, what the words mean for a person who cannot read them. It is written under For the designer with the studio's own Notes, on every part the pack marks: a slide, the words on a picture. It travels as the notes do, stays with the first of a slide divided, and both are kept, one after the other, where two are joined. In a shared project it is one value of the section, so the last to write it is kept; a slide moved by two people at once stands in one place for both, and none is doubled.
    - **The slide sheet** is two files in Hand off for each carousel and each picture with words, `slides-for-the-designer.html` and `.docx`, in the project's language: every slide in order with its lines and its big word, what it means, the same slide in the other language where Translations holds one, and the notes. The caption is not on it.

12. **A film is a table on the page, a shot to a row.** A shot is three parts of the page, a section each: what is seen, the words on screen, what is said. So everything a section has, comments, Find, versions, Names and terms, Translations, it has in every column, and there is still one page (ADR 0014). The Format says that a part is a row's first column and which parts are the others (`SectionSlot.rows.across`); nothing else is written about the row, and a part with no first column before it makes a row by itself, with a gap in the others, so no words can fall out of the table. Stories are the same table, a story to a row, with **To tap** last and no seconds.
    - **Tab goes across, Return makes the next shot,** and Backspace in an empty shot takes it away. Several cells are copied, cut, cleared and typed over as in a table, and rows copied go in as rows. The rows are the carousel's own (point 11), with columns.
    - **A shot moves, goes and comes back whole,** by its time on the page, by ⌃⌘↑ and ⌃⌘↓, from Insert, and by its handle in a phone's Outline; removed, it is one line in Cuts. One Undo takes any of it back.
    - **Seconds are typed** for a shot, by pressing its time, in the Inspector or in Properties on a phone. They are the planned length a part of an episode has, kept on the words said, and the shots after it start later. **Said aloud** is the words at the writer's own pace, with ≈; it is set beside the seconds and nothing is said about the two. The film's card in the Inspector goes by its kind, Reel, and has both added up over what Counts has for any other post.
    - **Said by** is one new field, `Section.speaker`, on the words said, offered from the Said by of the project's other shots and changed for all of them where it was misspelt.
    - **The frame shows the words on screen alone,** upright, and is stepped through shot by shot, the caption at its foot. The teleprompter runs the words said and nothing else.
    - **In an Arabic film the columns run from the right,** by the language its shots are written in, and each cell keeps its own direction.
    - **Where the page is too narrow for four columns a shot is a block:** its time, what is seen, On screen, Said. That is a phone, and the page between two docks on a tablet. It is a table for a screen reader in both.
    - **Films to shoot** is two files in Hand off, `films.html` and `.docx`, in the project's language: a film to a page with its day, its length, a shot to a row, and the words to say large enough to read at arm's length.
    - **Two people.** Each cell is a section, so two people in one row, or in two, never meet. A row is moved as its parts, last to first, in one change, and the server places each before the one that follows. Whoever adds a shot beside one being moved keeps it where they put it: a place between two parts goes with the part before it. Of two moves of one shot, the later stands.
13. **Find in project is for the words that have to change everywhere,** Edit ▸ Find in project, in every type.
    - **Every place, and which can still change.** Every page is searched with its title, headings, notes, meanings, translations and deliverables, and the Brief, comments and Materials. A page whose stage is out (`Format.stages[].out`) stands under that stage's name with no box. Another page with a stage is under Waiting, by day; one with no stage is under its own title. Pages are held before they are rewritten: **Put 5 on hold** moves every page with a ticked place to the stage its Format says holds it (`held`), and a type with no such stage has no such button.
    - **A line that rests on the words is a place too.** «أقل من 3 ريالات للفنجان» has no 89 in it and is false when 89 changes. Linked in Materials to a passage that has 89, it is listed, held with the rest, and has nothing to replace.
    - **A number takes its noun with it.** «89 ريالًا» becomes «109 ريالات», in digits or in words, by the rule of counted nouns (`core/countedNouns.ts`). Each way the number is written is shown once with what it becomes, and the writer can type over it. 1 and 2, and a noun the studio does not know, are the writer's to say. 89 inside 1890 is found and starts without a tick.
    - **What somebody makes again.** A part whose words go into a picture or a film says so in its Format (`SectionSlot.madeInto`). After a replacing those lines are listed first, as they are now, with who makes each, and Copy takes the list.
    - **Never replaced:** a comment, which is what somebody said, a material, which is what a source says, and an exact quote (ADR 0257). Not searched: the words an answer was given for (ADR 0259), Takes, Cuts, versions, Names and terms, and the days' notes.
    - **One act, one Undo** (`pagesAct.ts`). The open page changes as for any edit and waits for Save where the project does; every other page is saved, with a version of it before and one after. The step of Undo on the open page carries the rest, and the notice's Undo takes it back from any page. Each change is made on the page as it is at that moment: a place somebody changed since the list was made is left and its page is named, and Undo takes back this act's words and nothing written since. Nothing new is stored.

14. **The sheet to post from is one page, two ways.** The posts that have a day, by the hour, for a person with a phone, no account and nobody to ask. In Hand off it is a file, `posts-to-publish.html`, that works with no internet and keeps Published on that phone. In Send a page… it is **To post from**: a link for the accounts ticked, where Published comes back. Both are made by one builder (`core/postingSheet.ts`) and run by one script (`core/postingSheetPage.ts`).
    - **Each text has its own Copy,** and it is the text Copy caption gives (point 10), a thread's posts one by one in order. A browser that refuses to copy has the words selected instead, and the button says Selected. A post that may not go out (`MAY_GO_OUT`, `packs/postingSheet.ts`) is named with its stage, and its words are not in the page at all. Nothing else of the project is: no Brief, comment or note, and no post of an account that was not ticked.
    - **Published is said as an answer is** (ADR 0259 point 3), in the same table and routes, with no name: who has the link is who posts. The last press of a post stands, so Undo is a press too. A press made with no connection waits on the phone and goes by itself. A page holds 1,000 presses.
    - **It comes back as the stage,** once, with a version of the post as it went out, when the project opens, when the writer returns to the window and when Send a page opens. It stands over any stage the writer set meanwhile, and says so where that was On hold or the words have changed since. Undo gives back the stage the post had, and only where the sheet had made it Published. In a project of the writer's own the post that is open waits for Save (ADR 0011) and comes again until it is saved; the others are saved. In a shared project each editor's studio may bring it, and the second finds it done.
    - **Update sends the words again to the same address,** pressed by whoever made the link, on the device that made it. The page says which post and which text changed, and when, and says first of a post that is out that it changed since. A page that is open takes the new words in by itself within a minute, never while a finger is down or Copied is showing, and stays where she was.
    - **Stored:** nothing new in a project. What was sent, and which presses came home, stand with the link on the device (`sentPages.ts`). When a page was last written is its object's own time on the server, so no migration was needed.

## Units

One commit each, with its log line and its walk in both languages at the desk, on a tablet and on a phone. The design's part f says what each one is checked on.

| Unit | What it is |
|---|---|
| C10-1 | Points 6 and 7, for every page of every type and of the Campaign. **Landed 2026-12-26** |
| C10-2 | The month: kinds, day, hour, stage, the Calendar, Start post, `calendar.csv`. **Landed 2026-12-26** |
| C10-3 | Point 10. **Landed 2026-12-26** for Instagram's Post and Reel, X's Post and Thread, TikTok's Video and Snapchat's Spotlight |
| C10-4 | Point 11. **Landed 2026-12-26** for Instagram's Carousel, and the sheet for the words on a Post's picture too |
| C10-5 | Point 12. **Landed 2026-12-27** for Instagram's Reel and Stories, TikTok's Video and Snapchat's Spotlight and Stories, their feeds, and the page to film from. A film written since C10-2 opens as its rows |
| C10-6 | Point 13. **Landed 2026-12-27** |
| C10-7 | Point 14. **Landed 2026-12-28.** The pages server is deployed before the app, with no migration |
| C10-8 | The client's answer |
| C10-9 | Profile, Replies, the creator's page, Same idea, Feed |
| C10-10 | The real picture |

Find in project comes before the posting sheet, unlike the design's order: it serves every project and depends on nothing after the month.

## Left out

The profile grid, the best time to post, follower counts and results, Hijri dates, the emails and ads on the Calendar, a finished film's subtitles. The design's part g gives each reason.
