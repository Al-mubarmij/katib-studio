# People with no fixed way of working, and comedians

_Provenance: Claude Opus 5.6 · subagent · 2026-12-27. Research and drawings, no code. The evidence is in
[research/people-with-no-fixed-way.md](../research/people-with-no-fixed-way.md); the ten drawings are in
[people-with-no-fixed-way-2026-12-27/](people-with-no-fixed-way-2026-12-27/). Nothing here is built._

## The answer

**One place for everybody, the Notebook, and one new project type, Stand-up.**

The Notebook stands above the projects in the Library. It opens on an empty page with the caret in it. The
writer types; nothing is asked. A note stays a note until the writer turns it into a post, a thread, a film
or a joke, or moves it to a project. Everything ever written there is found by a word, published or not.

Stand-up is for the person who tells the jokes: it holds the jokes with their other endings, puts them in
order against the minutes, goes on stage as a list of names, and takes the comic's own mark for each joke
after the gig.

Sketch writers get no type. A sketch is a film of seen, on screen and said, which posts already have.

The studio half has the Notebook already. Its code keeps a project called Writing for "writing with no
project of its own". It cannot be deleted, and it is hidden because nothing on screen can put a page in it
(`packages/core/src/project.ts`, `projectsView.ts`).

## 1. The jobs, written before the design

**Today**: yes, part or no, from the code and Help on `c9-4`.

| # | The person and the moment | Done when | Today |
|---|---|---|---|
| 1 | On a bus with one sentence in her head, she opens the studio on her phone | The sentence is written and kept, and nothing was asked first | No. A project and its type come first |
| 2 | At midnight a line turns into five paragraphs | He keeps typing on the same page | Part, inside a project |
| 3 | She writes one line in Arabic and the next in English | Each reads from its own side | Yes |
| 4 | He sees that the note is a thread | It stands as posts, each counted, with no copying out | Part. A Campaign has threads, started empty |
| 5 | She wants to post it now | The words are in X's own box, and the note is out of her way | Part. Copy post, in a Campaign only |
| 6 | He half remembers a line about keys from last spring | He finds it by the word and puts it in today's page | Part. The Library searches all writing; nothing brings the line back |
| 7 | She has an hour and no idea | An old note is open in front of her | No |
| 8 | He finds four notes about the same thing | They are one page, in his order | No |
| 9 | One idea goes on X and Instagram | Each has its own words, beside the other | Part. In a Campaign |
| 10 | She promised one post for Sunday | It stands on Sunday; her other notes have no day | Part. In a Campaign |
| 11 | He never plans | He never sees a calendar | Yes, outside a Campaign |
| 12 | A note has grown into a film | It is a video project, with the note in it | No |
| 13 | He talks to the camera from five points | One point is on the screen at a time, large, and he moves on with a tap | Part. The teleprompter scrolls whole text |
| 14 | She films four in one morning | The four run in the teleprompter one after another | No |
| 15 | A sketch with two characters he plays himself | What is seen and what each one says stand apart, with a length | Yes, as a Reel or a TikTok in a Campaign |
| 16 | A comic thinks of a second ending | Both are kept, and she knows which one she tells | Part. Takes are for a whole section |
| 17 | She has ten minutes on Thursday | The set is in order and she knows it ends inside ten | Part. The podcast's run of show does this sum |
| 18 | The joke that calls back is moved above the joke it calls | She is told where it stands | Part. A promise and its payoff do this in one page |
| 19 | On stage she loses her place | One look at the phone gives the next name | No |
| 20 | In the taxi home he goes down the list | Each joke has his mark and the new line is written down | No |
| 21 | He is booked again at the same club | He sees which jokes that room has heard | No |
| 22 | An Arabic joke goes to an English room | The English one is written beside it and has its own endings | Part. Side by side, for whole pages |
| 23 | A clip of a joke went out last week | The joke says so when he builds the next set | No |

**Since then:** 16 can be done with SU-1 (`apps/studio/e2e/*stand-up.spec.ts`, `standUp.spec.ts`), and 17, 18 and 19 with SU-2 (`apps/studio/e2e/*a-set.spec.ts`), 28 December 2026. 20, 21 and 23 can be done with SU-3 (`apps/studio/e2e/*gigs*.spec.ts`), and 22 with SU-4 (`apps/studio/e2e/twoLanguages.spec.ts`, `*two-languages.spec.ts`), 29 December 2026. 1 to 14 can be done, as each was walked in a browser on 28 December 2026 with NB-1 to NB-5 (`apps/studio/e2e/notebook*.spec.ts`, `phone-notebook*.spec.ts`).

Three are done today, eleven in part, nine not at all.

## 2. Writing with nothing chosen

### How it begins

On a phone the Notebook is the first row of the Library, and the round button starts a note. The page opens
empty with the keyboard up ([01](people-with-no-fixed-way-2026-12-27/01-writing-starts-at-once-on-a-phone.png)).
The first line names the note, as in Apple Notes. The desk has the Notebook at the top of the Library and
New note in its list. On the phone, New project and the imports, which the round button opens today, move to
the Library's More, and New project also stands on the Projects heading.

The studio opens where the writer left it. Somebody who only writes notes lands in the Notebook and never
meets a project. The home-screen icon's long press gives New note where the phone allows it.

Each line takes its side from its own first letter, as it does now.

### How it grows

**Turn into** is one button at the top right
([02](people-with-no-fixed-way-2026-12-27/02-a-note-becomes-what-it-wants-to-be.png)). It lists what posts
already are (Instagram, X, TikTok, Snapchat, each with its kinds), then Joke, then Project. The note itself
changes, in place, as a block does under Notion's Turn into. It can be turned back to a note.

- **X · Thread** makes each paragraph a post. The writer joins two or parts one with Return. The count under
  each is X's own ([03](people-with-no-fixed-way-2026-12-27/03-a-thread-in-arabic.png)).
- **A film** gets seen, on screen and said, with the note's words under said.
- **Joke** goes to Jokes in Stand-up.
- **Project** starts a video, a podcast or a Campaign with the note as its first page. With a project that
  exists, it is Move to a project.

A second version for another platform is **Also for**, in the same menu once a note is a post. It stands
beside the first, as the three platforms do in the Campaign's design.

### How it goes out

The studio does not post. The button beside Turn into copies. Its menu has Open in X, which opens X's own
box with the words in it; Mark as published; and Choose a day. Published notes leave the list and stand
under Published ([05](people-with-no-fixed-way-2026-12-27/05-out-and-kept-on-a-phone.png)). That one act
replaces a row of stages: the person who had set up four stages wrote that she used none and only put away
what was posted.

X takes one post at a time in its box, so a thread is copied post by post.

### How it is found again

- **Search all your writing** stands over the list, on the desk and the phone. Beside an open page each
  match says where it is from and whether it is out, and **Put here** brings its line in
  ([04](people-with-no-fixed-way-2026-12-27/04-finding-what-you-wrote-before.png)). It ignores Arabic vowel
  marks and the forms of alef, as Find does.
- **Open an old note** opens one at random, as Obsidian does. It is in the View menu and on the list's menu.
- **Merge** puts chosen notes on one page, as Ulysses does.
- Nothing asks for a folder, a label or a status.

### Where planning went

A note has no day until the writer chooses one. With the first day, a Calendar row appears in the Notebook;
with the last one gone, it goes. The Calendar is the Campaign's. Notes with no day are one closed row at its
foot. No streak, target or gap is shown.

Somebody planning a series writes it as one note of points, then parts it into notes and gives them days. A
batch is chosen in the list and sent to the teleprompter
([10](people-with-no-fixed-way-2026-12-27/10-talking-from-points-on-a-phone.png)).

## 3. The comedian

A Stand-up project has **Jokes**, **Sets** and **Gigs**. One project can last a whole career. "Gig" and not
"show", because a show is the podcast in this studio.

**Jokes** is one page with a section for each joke
([06](people-with-no-fixed-way-2026-12-27/06-a-joke-and-its-other-endings.png)). A joke is written as it is
said. There are no boxes for set-up and punchline; one comedy app had them and took them out. The comic
selects an ending and adds a take. The page shows the one she tells; the arrows under it step through the
others. A tag is the next line.

**A set** is made by dragging jokes into order
([07](people-with-no-fixed-way-2026-12-27/07-putting-an-arabic-set-in-order.png)). A joke in a set is the
joke itself: change it once and every set has the change. Each has its start and its length from the
comic's own read, or from its words until she reads it. The time on stage is typed once and the set says
what is left. If a callback stands before the joke it calls, its row says so. If the set has a place, jokes
told there before carry the date.

**On stage** shows the names on black, the next one largest, with the time
([08](people-with-no-fixed-way-2026-12-27/08-on-stage-and-after-on-a-phone.png), the middle phone). The comic
writes the short name she wants to see. A tap anywhere moves on. The screen stays on. The same list prints on one sheet, which many
would sooner have beside the glass.

**After the gig** the same list asks for one mark a joke: Laugh, No laugh or Not told. Under any of them she
can write what came out new. In the morning, at the desk, that line is added to the joke, filed as a take or
made a new joke ([09](people-with-no-fixed-way-2026-12-27/09-the-morning-after-a-gig.png)). The joke then
lists the nights it was told, where, which take, and her mark.

The marks are never added up. There is no rate, no star, no best joke.

**A joke in both languages** is two jokes tied together, each with its own takes and marks, read side by
side. Two comics in Cairo said that a joke that works in one may not in the other, so nothing is carried across for her.

## 4. The instruments

| Instrument | What the writer does | Whose pattern | What the studio adds |
|---|---|---|---|
| Notebook | Writes before choosing anything | Drafts opens on an empty page; Apple Notes names by the first line; Scrivener's Scratchpad stands outside projects | Both scripts in one note; it leads to nine kinds of post and three kinds of project |
| Turn into | Changes what the note is, and changes it back | Notion, Turn into | A thread cut at the paragraphs, counted by X's rules, in Arabic too |
| Part and Join | Cuts a thread and closes the cut | Drafts and Typefully part a thread at a typed line | The parts are the page's own, beside the feed |
| Put here | Brings back an old line | Scrivener's reference pane beside the page; X's search of one's own posts | It covers published posts, films and jokes at once, with Arabic folded |
| Open an old note | Goes back with nothing in mind | Obsidian, Random note | |
| Merge | Makes one page of several | Ulysses, Merge Sheets | |
| Published | Puts a piece away when it is out | Typefully's Published; archive in Drafts and Keep | A joke that went out says so in a set |
| Takes on a line | Keeps other endings and picks the one told | Final Draft, Alternate Dialogue; Final Cut's pick and alternates | Each take knows the nights it was told |
| The set | Orders jokes against a time | A cork board of cards; Bits; the podcast's run of show here | Callbacks in the wrong order; told in this room before |
| On stage | Reads one name in the dark | A list by the glass; Bits' stage view | Arabic names; the clock against the set |
| The night's marks | Goes down the list once | Lightroom's one key and on to the next; Bits' swipe; the table read's check marks | What was said new goes back into the joke |
| Points | Talks from one line at a time | A speaker's cue cards; "From notes" in the podcast here | The same view as On stage |

## 5. One place, one type, and what was not taken

**The Notebook is a place, not a project type.** A type is a choice made before writing, which is what these
people will not do. In the code it is a project all the same, the one that is already there, so search,
Trash, the account and version history work with no second path.

**Stand-up is a type** because a set, a stage and a gig belong to no other work here.

Not taken:

- **A Creator type** with a series, a plan and a shoot day. It is the fixed way the owner said leaves people
  out. Those who plan get days and a batch from the same notes.
- **Social media as its own project type.** Every post would need a project first. The Campaign keeps its
  posts for a client's work; the Notebook uses the same kinds.
- **Showing the hidden Blank project.** It is still a thing to name and fill.
- **Recording the gig in the studio.** Several reports say a web page on an iPhone loses the microphone when
  the screen locks, and an hour of speech is about 29 MB at 64 kbit/s. The phone's own recorder does this
  well. The comic listens there and writes here.
- **Sharing the Notebook.** Notes are private. A note is shared by moving it to a project.

## 6. The build, in order

| Step | What a writer has when it lands | Reuses | New |
|---|---|---|---|
| 1. The Notebook | Opens, writes, finds. Phone and desk | The Writing project, phone screens, search, Trash | The list; an empty page at one tap; the first line as the name |
| 2. Turn into and Published | A post or thread from a note, copied, put away | Post kinds, counts, feeds, Copy post from the Campaign | Turning in place; cutting at paragraphs; Open in X |
| 3. Put here, Open an old note, Merge | Old writing goes back to work | The Library's search, its folding of Arabic | Search beside the page; merging |
| 4. Days | A day on a note, the Calendar when there is one | The Campaign's Calendar | The row that comes and goes |
| 5. Points and a batch | Talking from points; several in a row | Teleprompter, screen kept on, "From notes" | One line at a time |
| 6. Jokes and takes on a line | A comic's jokes with their endings | The podcast's Ideas page, Takes, search | A take on a line in place of a whole section |
| 7. Sets and On stage | A set in order, timed, told from the phone, printed | Run of show, Your read, promise and payoff, step 5's view | A set that points at jokes in another page |
| 8. Gigs | Marks, new lines, where a joke was told | Step 7's list | The gig and its marks |
| 9. A joke in two languages | Two versions tied | Side by side | The tie between two sections |

Steps 1 and 2 answer the owner's own case. 6 to 8 are the comedian. The hardest pieces are takes on a line,
because Takes find their place again by a whole section's text, and the set, because no page today shows
another page's sections live.

Cost: a note is about half a kilobyte. A thousand people with a thousand notes each is half a gigabyte before
history, a few cents of storage a month. No step adds a service.

## 7. What only the owner can decide

1. **Somebody new opens the studio.** Do they see the Library with the Notebook first, or an empty page
   already open? _I suggest the Library, the Notebook first, one tap from writing. The phone's round
   button then starts a note, and New project moves to More. After that the studio opens where they left it._
2. **Somebody not signed in writes a note at the desk and closes the tab.** In a project of their own they
   must press Save (ADR 0011). In every notes app the words are simply there. _I suggest the Notebook saves
   as it changes everywhere, as phones and signed-in projects already do. It would change ADR 0011 for this
   one place._
3. **The name.** Notebook, or دفتر in Arabic text about the studio. _I suggest it over Inbox, which people
   read as messages, and over Ideas, which the podcast has. The hidden project's present name, Writing, goes._
4. **A comic has told a joke eleven times and marked it nine times as a laugh.** Do we ever write "9 of 11"?
   _I suggest no: the list of nights, and she reads it. Other comedy apps show the count, so some will ask._
5. **Which first after step 2:** finding and merging old notes for everybody, or the comedian? _I suggest
   steps 3 to 5 first. They serve every type, and the comedian uses 3 and 5._

## 8. What this would change in the records

- ADR 0011 and ADR 0248: decision 2 above.
- Roadmap row 101 (`L7`, the idea inbox, FR-U011) is step 1. Rows 40 (Social thread) and 41 (Short as its
  own type) are mostly answered by Turn into and could close.
- FR-U100, "Comedy structure as music", is still open. Nothing here uses a curve of a set's energy; it is a
  score.
- Takes (ADR 0008, ADR 0140) are for a section; step 6 adds a line.

## 9. Not found, and not checked

- No Arabic account of keeping tweets, writing sketches or speaking to a camera from points. The Arabic half
  rests on two writers and a dozen comics.
- No comic said they keep a list of what a room has heard. Job 21 comes from one app's log of venues and from
  a Saudi comic who gives a show four times at most.
- Final Draft's step between alternates, and Scrivener's and X's behaviours in table 4, are from our earlier
  records or general knowledge, not read again now.
- Whether an installed web app on an iPhone can offer New note on its icon. Android can.
- The drawings show no Also for, no Open an old note and no New project on the phone's Projects heading. In 06
  the joke's gigs stop at two for room. They are pictures. The phone's keyboard is a stand-in, the people and places are made up, and the
  gigs' names are not real bookings.
