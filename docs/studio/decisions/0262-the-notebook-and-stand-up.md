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
3. **The Notebook saves as it changes, everywhere,** signed in or not, at the desk as on a phone. A new note is stored with its first letter, and what follows waits for a pause. A writer's own project at the desk without an account keeps its Save (ADR 0011).
4. **Turn into changes the note in place,** and back: a post or a thread for a platform, a film, a joke, or a project. A thread's posts are the note's paragraphs, joined and parted on the page and counted by the platform's rules. Another platform's version is Also for, beside the first.
5. **The studio does not post.** Copy, Open in X, Mark as published and Choose a day. What is published leaves the list and stands under Published. There is no row of stages.
6. **Everything written is found by a word,** published or not, with Arabic folded as Find does. At the desk and on a phone the search stands beside or over the open page, whichever project it is in. Put here brings a line in as a paragraph of its own, with its marks and links and nothing else of where it was, and the page it was on is not touched. Open an old note opens one at random, never the one open, one open a moment ago or one that is out. Several notes are chosen in the list: Merge makes one new note in the order they were chosen, and the ones it was made of go to the Trash, with one Undo for all of it; Move and Trash take several as they take one.
7. **A day only when the writer gives one.** The Calendar's row comes with the first day and goes with the last, and counts what is still to go out. It is the Campaign's Calendar (ADR 0258) with nothing of a Campaign's in it, and a phone has the days that have something on them. What went out stands on the day it did and is not moved. The rest are one closed row. The day and the hour are the ones a post already has, so nothing new is stored, and where two people change one the later stands. No streak, target or gap is shown.
8. **Talking from points:** Points shows a page's lines one at a time, large, on black, with the next one faint under it, a clock and which of how many. A note's first line is its name: it is shown first and is not counted. Its screen (the clock, the way on by a tap or a key, the light kept on) is On stage's too (SU-2). It closes to the line it was on. Several notes chosen in the list run in the studio's one Teleprompter in the order chosen, each with its name in brackets before it, and a jump goes from note to note. A paragraph ends a line there and in the teleprompter's file, with a full stop or without one, in every script. Nothing of either is stored.
9. **Stand-up is a project type:** Jokes, Sets and Gigs. A joke is written as it is said, with other endings as takes on a line. A set orders the jokes themselves against its minutes. On stage shows their names. After the gig each joke takes the comic's own mark, Laugh, No laugh or Not told, and what was said new goes back into the joke. The marks are listed by night and never added up.
10. **Not taken,** with the reasons in the design's section 5: a Creator type with a series and a plan, social media as a type, the hidden Blank project shown, recording a gig in the studio, a shared Notebook.

### A take on a line (SU-1)

The line is a place in the section's words, kept on the section as a source mark is (`line:<id>`, `packages/core/src/pins.ts`), with the id of the take that is told. Each take of it is a property of its own (`take:<id>`, `lineTakes.ts`): which line it is of, its words and their formatting, and when it was kept. So both go wherever the section goes: a file, a version, a cut, a copy, a shared project. The words told are the page's own, and the told take follows them as they are typed. A step is one Undo, and it replaces the line's words and nothing round them.

| What happens | What the takes do |
|---|---|
| Words change before or after the line | The line moves with its words. |
| Words change inside it, or are typed over it, or on at its end in the same paragraph | They are the told take's. Typed before it, or in a new paragraph after it, they are not. |
| All of its words are deleted and nothing else | The place stays, empty, with the takes under it. Deleted in one go they are the told take's still, so nothing is lost without a word and a paste is known by them; what is typed there next is the take's instead. |
| It is cut with words round it | The line is off the page. Its takes stay with the joke, the writer is told once, and the joke's card lists it with Put back. Undo puts it back by itself. |
| Part of it is cut with words beside it | The line is what is left of it. |
| It is cut and pasted, in the same joke or another | The line and its takes go to where the words are now. A copy pasted elsewhere is only words. |
| The joke is parted through the line | It goes with the half that has more of it. |
| Two jokes are joined, or notes merged | Each keeps its lines. |
| Another take of the whole joke is chosen | A line whose words are not in it is off the page until that take is back. |
| The joke is cut or deleted, and restored | Its lines and takes were with it all the time. |
| A selection inside a line, or over all of it and more | It is the same line, and it grows to the selection; the words added stand in every take of it. Over parts of two lines, no take is kept. |
| A take is left as it began, a copy of another, or with no words | It is not kept. A line with one take left is ordinary words again. |
| Two people each keep a take of one line | Both are kept, in the order they were made. Typed over the line while they were apart, the page has what both typed, as any shared writing does; each take keeps its own words, and telling one leaves only it on the page. |
| Two people step the same line at once | The one that reaches the project last is told by both, and every take keeps its words. |
| One types in the line as the other steps | What was typed stays in the take it was typed in. |
| An older copy of the studio is open on the project | On one device it keeps the takes and does not show them; a line it moved is found again by its words. A shared project asks it to update first (protocol 9), and a file with takes in it says format 3, which it answers is newer: where it joined two jokes, or brought a file in, it would drop the endings. |

### A set (SU-2)

A set is a page of its own whose rows are sections, each standing for a joke by its id (`Section.standsFor`) and holding no words. So order, Undo, a file, a version and a shared project are a section's own, with nothing new for the server, and there is no copy of a joke to go stale: its words, takes, name for the stage and length are read from the joke and changed on it. A row could have been a list on the document; that is a new collection in the shared project's protocol, for nothing a writer would see.

- One joke may be in any number of sets, once in each. Two people who both put it in one set have it there once, and taking it out takes both.
- A joke deleted while it is in a set leaves its row, greyed, with no length, until it is removed; while it can be restored the row says In Cuts. Restored, it is back in its place.
- A length is the comic's own read of the joke. Changed since, it is its words now at the pace of that read, and with no read its words at the project's pace, both marked as about (≈). So another take told changes the length, and a read is asked for by nothing. A joke with no words has none.
- A joke with no name is called by its first six words, everywhere it is listed.
- A callback is a fact of the joke that calls (`calls:<id>` on its section), given in the Inspector on the desk and in Properties on a phone, beside the joke or in any set. It is not one of the document's promises (ADR 0174): those are places in the words of one page, and a comic says "this one calls the wifi" and not where. A row whose joke calls one that is later in the set, or not in it, says so. Nothing is moved or stopped.
- Time on stage is the page's own target length, in whole minutes. The set says when it ends, and the time left or over.
- On stage is the names in order, all on one screen where they fit, and not one at a time as points are: she has lost her place, and what is before and after tells her where she is. A tap says the next joke has begun, and the first starts the clock. The place and when it began are kept on the device for three hours, so a phone that was locked, closed or reloaded opens it there, with the clock still right. Its code comes with the set, since a basement may have no connection.
- Print list puts the same names on one sheet, in the largest size that leaves all of them on it.
- An older version of a set shows its jokes by the names they have now, since a set keeps none.
- An older copy of the studio does not know the type: on one device it opens a set as a page of empty sections and keeps the rows. A shared project and a file answer it as they do for a take on a line.
- Find in project finds a joke by its name, its words and the endings that are not told; those are found and not replaced, and opening one goes to its line. The materials a note names come with it when it turns into a joke.

### A gig (SU-3)

A gig is a night: a page of its own whose title is the place and whose `day` is the day. Each row is a section standing for a joke, as a set's is, and it keeps what a set does not: the name the joke had, the take told of each line that has several (`tells:<line>`, with its words), how it went (`outcome`), and in its body what came out new, a line at a time (`packages/core/src/nights.ts`). So it is a record. A mark is hers: nothing adds them up, sorts by them or colours one as better.

A set says where and when it is told next (`place`, `day`). Done, at the end of On stage, makes the gig of the set as it stood, and clears both. File › New gig makes one with no stage and no set; choosing its set brings the jokes.

| What happens | What the gig does |
|---|---|
| The joke is renamed, changed, or another take is told after | It keeps the name and the take of that night, with the words the take had. |
| The joke is cut or deleted for good, or the take told is deleted | The same. The row says In Cuts or Deleted joke, and a new line under it can only be a joke of its own. |
| The set is changed or deleted after | Nothing. The gig has the name the set had. |
| Another set is chosen for the gig | Its jokes come in its order; a row with a mark or words stays, the others go. |
| A joke was told that was not in the set, or one was dropped | Add joke, Remove from the gig, or Not told. |
| Two gigs on one night | Two pages, the later made one first. |
| The same club is written two ways | Two are one place where Find would read them as the same (letters large or small, Arabic vowel marks and forms of alef). Any other difference is another place until she says Same place as…, which changes the name on every gig and set there, with one Undo. |
| It is past midnight | The gig is of the day its first joke was told on, or of the day the set gave it, up to six in the morning. |
| The battery dies halfway | A phone keeps each mark as it is pressed, and opens at the same joke for three hours. |
| Two people mark one joke at once | The later mark stands. Rows and words of both are kept. |
| A new line is added to the joke, kept as a take or made a joke | It says which, and leads there. Undo takes it back, unless the joke's words were changed since. |
| The project is copied | The copy's gigs are of the copy's jokes. |

- **What a room has heard** is read from its gigs up to today, and stored nowhere: every joke on them but those marked Not told. A gig with no marks counts as told. A gig still to come does not.
- **Published** is a day on the joke (`publishedOn`), said on its row in every set. The film and the Notebook know a day only of a whole page, and a clip of one joke is no page here, so it is the joke's own; a note that was out brings its day when it turns into a joke.
- On a phone the page is dark between six in the evening and six in the morning while the gig is under three hours old and on the screen, whatever the theme, and the keyboard comes only with the pencil.
- Protocol 9 stands: an older copy of the studio keeps the new properties and does not show them. A file with a gig or a Published day in it says format 4, since an older reader leaves out of a section what it does not know: the marks and the words a deleted take had.
- Takes of a whole joke (ADR 0140) are not on a gig, which has the takes of its lines.

### A joke in two languages (SU-4)

Two jokes of the Jokes page are tied, by the other's id on one of them (`also:<id>`), and the tie is read from both (`packages/core/src/inTwoLanguages.ts`). Nothing else is shared: each has its words, takes, callbacks, length, Published day and gigs. Side by side was looked at first. It is a whole page beside its translation, made as a copy of it with every section paired, and it says when one has changed after the other. None of that is wanted here, so the two have only the studio's pane in common.

| What happens | What the tie does |
|---|---|
| One is rewritten, renamed, or given another take | Nothing. The other does not change, and nothing says it is behind. |
| One is cut | It is not shown. The other is one joke, free to be tied to another. |
| It is restored | The tie is back. If the other was tied meanwhile, it has two, each shown, each with Remove. |
| One is deleted for good | It stays as an id that names nothing, and says nothing. |
| One is copied, or put into another page out of Cuts | The copy has no tie. It is one more joke. |
| The page or the project is copied, or comes back from a file | The copy's two are tied to each other. |
| One is divided, or joined with the joke after it | The first part keeps its tie. Joined with its own other, there is none left. |
| Two people each tie it to another at once | Both stay, until one is removed. |
| A version is restored | The ties are as they were then. |

- Her Jokes are one page of one project, so a tie is within it. A joke has no move to another project; its words are taken there by hand, and it is a new joke.
- New joke, in the choice, makes the other after this one with the caret in it and this one beside. An empty one begun that way is not the one File › New joke reuses.
- The studio does not say which language a joke is in: many are in both.
- A set says Same joke as… on both rows while both are in it, and stops nothing: a comic may do it on purpose.
- A room that has heard one has not heard the other, since the endings differ. `told here` is of the joke that was told.
- Protocol 9 stands, and a file says what it said before: an older copy of the studio leaves the tie out of what it reads, and no words with it.

## Units

| Unit | What a writer has when it lands | State |
|---|---|---|
| NB-1 | The Notebook: opens, writes, finds, on a phone and at the desk | landed 2026-12-28 |
| NB-2 | Turn into, and Published | landed 2026-12-28 |
| NB-3 | Put here, Open an old note, Merge | landed 2026-12-28 |
| NB-4 | Days and the Calendar | landed 2026-12-28 |
| NB-5 | Points, and a batch on the teleprompter | landed 2026-12-28 |
| SU-1 | Jokes, with takes on a line | landed 2026-12-28 |
| SU-2 | Sets and On stage | landed 2026-12-28 |
| SU-3 | Gigs | landed 2026-12-29 |
| SU-4 | A joke in two languages | landed 2026-12-29 |

NB-1 and NB-2 reach writers together: a note that can become nothing is a notes app.

## Consequences

- Row 40 of the roadmap (Social thread) is absorbed: a thread is counted, copied a post at a time and opened in X here, and planned, pictured and handed over in a Campaign. Row 41 (Short as its own type) stays: a film for Instagram, TikTok or Snapchat begins as a note, and a YouTube Short still begins in a video project.
- A post here has its picture as a Campaign's has (ADR 0258 point 4), and keeps it when it becomes another kind.
- On an account a page belongs to one project for good. A note moved from there goes as a copy, and the first, with its versions, is in the Trash.
- FR-U011, the idea inbox, is NB-1. FR-U100, comedy structure as music, stays open: a curve of a set's energy is a score.
