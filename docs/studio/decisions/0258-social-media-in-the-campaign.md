# ADR 0258 — Social media in the Campaign: the month, and the words of every post

- **Status:** Accepted (2026-12-26), on the recommended answers. The owner asked for social media in the Campaign that day ("what doesn't it have social media? captions and these things?"), and on 2026-12-23 said what to do when a decision stands in the way: "do what you recommed and what you think i'll probably decide". Points 3 and 4 below are built last, so a different answer costs nothing built before them.
- **Date:** 2026-12-26
- **Numbering:** 0258, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185).
- **Builds on:** ADR 0158 (the Campaign), ADR 0002 and ADR 0222 §7 (a type's instruments are its own, declared as data), ADR 0011 (nothing saves itself in a writer's own project), ADR 0224 (the pillars), ADR 0232 (Side by side), ADR 0233 (the preview frames), ADR 0236 (shared projects), ADR 0237 (every surface copies a pattern record), ADR 0238 (an episode's stage, the run of show).
- **Amends:** ADR 0208 (X's count is X's own) · ADR 0233 (a frame may be a post's, travels with its type, and needs no note) · ADR 0205 (a Campaign now holds dates, on its posts; the Sequence still holds none) · ADR 0030 (Reel is Instagram's name for one kind of post; the video's own word stays Short) · ADR 0214 (Caption and Bio leave the Line sheet's Add section menu; a sheet that has them keeps them).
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
8. **Find in project** finds words in every page of the project, waiting apart from published, and says when they stand in a picture or a film.
9. **Each person gets their own page:** the slide sheet, the filming page, the posting sheet, the replies, the creator's page, the page to approve.

10. **A caption is read where it will be read.** The feed stands beside the post in the pane a material is read in (ADR 0244), at the desk and on a tablet on its side, until the writer closes it; upright and on a phone it is Preview, full screen. It draws the words, the words on the picture and what the picture shows, folds a caption at two lines, which is the studio's own number, and opens it with more. A grey bar stands for the account.
    - **Counts** set each part against the limit its platform publishes, in the platform's own unit. X's is X's own: 280 weighted, an emoji two, a link 23, by the library X publishes, whose published cases are the tests (`packages/core/src/xCount.ts`).
    - **Copy caption** gives the caption in one piece, with its line breaks. What is copied, drawn and counted is one text (`postText.ts`): the project's numerals, and one direction mark in front of a line that would open on the wrong side. A thread has Copy post for each.
    - **Hand off** names a post with a picture and no alt text.
    - Nothing new is stored. The words are sections, the limits are the pack's, and whether the feed is closed is the device's.

## Units

One commit each, with its log line and its walk in both languages at the desk, on a tablet and on a phone. The design's part f says what each one is checked on.

| Unit | What it is |
|---|---|
| C10-1 | Points 6 and 7, for every page of every type and of the Campaign. **Landed 2026-12-26** |
| C10-2 | The month: kinds, day, hour, stage, the Calendar, Start post, `calendar.csv`. **Landed 2026-12-26;** a Carousel and a film are written with their parts as sections until C10-4 and C10-5 |
| C10-3 | Point 10. **Landed 2026-12-26** for Instagram's Post and Reel, X's Post and Thread, TikTok's Video and Snapchat's Spotlight; Stories have no feed |
| C10-4 | Carousels, and the slide sheet |
| C10-5 | Films and stories, and the filming page |
| C10-6 | Find in project, Put on hold |
| C10-7 | The posting sheet, and Published coming back (the pages server is deployed) |
| C10-8 | The client's answer |
| C10-9 | Profile, Replies, the creator's page, Same idea, Feed |
| C10-10 | The real picture |

Find in project comes before the posting sheet, unlike the design's order: it serves every project and depends on nothing after the month.

## Left out

The profile grid, the best time to post, follower counts and results, Hijri dates, the emails and ads on the Calendar, a finished film's subtitles. The design's part g gives each reason.
