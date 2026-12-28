# ADR 0262 — The Notebook, for writing with nothing chosen, and Stand-up

- **Status:** Accepted (2026-12-28). The owner was asked "Shall I build the Notebook next, as drawn?" and answered "yes finish social media as well".
- **Date:** 2026-12-28
- **Numbering:** 0262, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0002 and ADR 0222 §7 (what a type offers is data), ADR 0003 and ADR 0014 (one page), ADR 0004 (no scores), ADR 0247 (the phone), ADR 0248 (a writer's work on their account), ADR 0258 (posts, their counts, feeds and Calendar).
- **Amends:** ADR 0011 (the Notebook saves as it changes, everywhere) · ADR 0247 (the phone's round button starts a note) · ADR 0023 (the hidden project Writing becomes the Notebook) · ADR 0008 and ADR 0140, with step SU-1 (a take on a line).
- **Evidence:** the design and its ten drawings, `reference/people-with-no-fixed-way-2026-12-27.md`; what it rests on, `research/people-with-no-fixed-way.md`.

## Context

The owner, 2026-12-26: "i like for example, write tweets and make sm without a fixed way of typical cc some influencer don't do this fixed setup also what did you do regarding comedians". The studio asks for a project and its type before the first word. Posts exist in a Campaign, which is a client's work. Of twenty-three jobs of people who write, post and perform with no fixed way, three could be done in the studio, eleven in part and nine not at all.

## Decision

1. **The Notebook is a place above the projects, not a type.** It is the first thing in the Library, on the desk and on a phone. In the code it is the project that was kept hidden as Writing, so search, Trash, the account and versions hold it with no second path. It cannot be deleted or shared; a note is shared by moving it to a project. Catch up (ADR 0259 point 7) is for a project with other people in it, so the Notebook has none, and its notes are not read for one.
2. **A note opens empty with the caret in it, and nothing is asked.** Its first line is its name. Somebody new sees the Library with the Notebook first; after that the studio opens where they left it. On a phone the round button starts a note, and New project stands in the Library's More and on the Projects heading.
3. **The Notebook saves as it changes, everywhere,** signed in or not, at the desk as on a phone. A writer's own project at the desk without an account keeps its Save (ADR 0011).
4. **Turn into changes the note in place,** and back: a post or a thread for a platform, a film, a joke, or a project. A thread's posts are the note's paragraphs, joined and parted on the page and counted by the platform's rules. Another platform's version is Also for, beside the first.
5. **The studio does not post.** Copy, Open in X, Mark as published and Choose a day. What is published leaves the list and stands under Published. There is no row of stages.
6. **Everything written is found by a word,** published or not, with Arabic folded as Find does. At the desk and on a phone the search stands beside or over the open page, whichever project it is in. Put here brings a line in as a paragraph of its own, with its marks and links and nothing else of where it was, and the page it was on is not touched. Open an old note opens one at random, never the one open, one open a moment ago or one that is out. Several notes are chosen in the list: Merge makes one new note in the order they were chosen, and the ones it was made of go to the Trash, with one Undo for all of it; Move and Trash take several as they take one.
7. **A day only when the writer gives one.** The Calendar's row comes with the first day and goes with the last, and counts what is still to go out. It is the Campaign's Calendar (ADR 0258) with nothing of a Campaign's in it, and a phone has the days that have something on them. What went out stands on the day it did and is not moved. The rest are one closed row. The day and the hour are the ones a post already has, so nothing new is stored, and where two people change one the later stands. No streak, target or gap is shown.
8. **Talking from points:** Points shows a page's lines one at a time, large, on black, with the next one faint under it, a clock and which of how many. A note's first line is its name: it is shown first and is not counted. The view takes a list of lines and knows nothing of what they are, so On stage (SU-2) is the same one. It closes to the line it was on. Several notes chosen in the list run in the studio's one Teleprompter in the order chosen, each with its name in brackets before it, and a jump goes from note to note. A paragraph ends a line there and in the teleprompter's file, with a full stop or without one, in every script. Nothing of either is stored.
9. **Stand-up is a project type:** Jokes, Sets and Gigs. A joke is written as it is said, with other endings as takes on a line. A set orders the jokes themselves against its minutes. On stage shows their names. After the gig each joke takes the comic's own mark, Laugh, No laugh or Not told, and what was said new goes back into the joke. The marks are listed by night and never added up.
10. **Not taken,** with the reasons in the design's section 5: a Creator type with a series and a plan, social media as a type, the hidden Blank project shown, recording a gig in the studio, a shared Notebook.

## Units

| Unit | What a writer has when it lands | State |
|---|---|---|
| NB-1 | The Notebook: opens, writes, finds, on a phone and at the desk | landed 2026-12-28 |
| NB-2 | Turn into, and Published | landed 2026-12-28 |
| NB-3 | Put here, Open an old note, Merge | landed 2026-12-28 |
| NB-4 | Days and the Calendar | landed 2026-12-28 |
| NB-5 | Points, and a batch on the teleprompter | landed 2026-12-28 |
| SU-1 | Jokes, with takes on a line | planned |
| SU-2 | Sets and On stage | planned |
| SU-3 | Gigs | planned |
| SU-4 | A joke in two languages | planned |

NB-1 and NB-2 reach writers together: a note that can become nothing is a notes app.

## Consequences

- Row 40 of the roadmap (Social thread) is absorbed: a thread is counted, copied a post at a time and opened in X here, and planned, pictured and handed over in a Campaign. Row 41 (Short as its own type) stays: a film for Instagram, TikTok or Snapchat begins as a note, and a YouTube Short still begins in a video project.
- A post here has its picture as a Campaign's has (ADR 0258 point 4), and keeps it when it becomes another kind.
- On an account a page belongs to one project for good. A note moved from there goes as a copy, and the first, with its versions, is in the Trash.
- FR-U011, the idea inbox, is NB-1. FR-U100, comedy structure as music, stays open: a curve of a set's energy is a score.
