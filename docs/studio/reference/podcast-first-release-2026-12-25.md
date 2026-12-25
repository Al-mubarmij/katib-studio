# The podcast's first release, as a writer meets it

_Provenance: Opus 5.6 · subagent · 2026-12-25. For ADR 0238, units P-1 to P-3 (roadmap row L8). It turns the approved design (`podcast-type-design-2026-09-25.md`) into screens, checked against the code at `11457950` and the shipped video and Campaign projects in a real build. W, T and H are the three grounding passes of 2026-09-25. Its pattern records are in `patterns/`: [template](patterns/an-episode-template.md), [episodes](patterns/episodes-in-a-table.md), [length](patterns/a-planned-length.md), [questions](patterns/a-question-bank.md), [guest](patterns/a-guests-sheet.md), [idea](patterns/an-episode-idea.md), [run of show](patterns/a-run-of-show.md), [read](patterns/a-sponsor-read.md), [journey](patterns/journeys/a-podcast-episode.md). The pictures are in `podcast-first-release-2026-12-25/`._

## The answer

A podcast project is one show, and it opens on its episodes. The writer keeps ideas and makes one an episode. The episode arrives with the show's intro and outro already on its page and the idea's notes as its first topic. They plan questions under topics with the show's own questions beside them, give each part a time, place the breaks and write the reads. The run of show says when the episode ends, by how much it is over, and what to cut first. They send the guest the topics and hand the episode over as files.

One thing in ADR 0238 has to change before it is built. It says that ideas, questions and guests are "shared materials". No screen of the studio has ever read a project's shared materials. They become documents of the show instead, which costs less and gives the writer more (part d, 1).

## a. The show's week, in order

| The job | Who | Where |
|---|---|---|
| Note an episode worth making | anyone on the show | Ideas |
| Choose the next one and start it | host, producer | Ideas, then the episode |
| Read up on the guest | producer (المُعِدّ) | the guest's page and its materials |
| Say what the episode is for | producer | Why this one is here, in the episode's facts |
| Plan the topics and the questions | host, producer | the episode, with Questions beside it |
| Send the guest the topics | producer | the guest's sheet |
| Write the intro, the breaks and the reads | host | the episode |
| Time it and cut it to length | producer | the run of show |
| Read it through aloud | host | the Teleprompter, with Rehearse timings (it exists) |
| Record | host, guest | outside the studio, from the Teleprompter or the printed script |
| Hand it to whoever edits | producer | Hand off |
| Mark it recorded, edited, published | producer | Episodes |

## b. The journeys

**Starting a show.** File ▸ New project… ▸ Podcast, a language, Create. The project opens on Episodes (`01`): the table's header, "No episodes yet." and New episode. The Navigator holds Brief, Episodes, Ideas, Guests, Questions and Episode template. The name is waiting to be typed over, as in every new project.

**The show's one-pager.** The Brief, with the show's own fields: what the show is, who it is for, what a listener leaves with, what it never does, who is on it, how often and how long. The first is the promise that stays above the page while an episode is written, as a video's key message does.

**What every episode has.** Episode template opens on the ordinary page with four parts: Intro, The episode, Outro, and For the guest (`04`). "The episode" is where the episode's own parts go. The writer adds a recurring segment, a break or a standing sponsor read before or after it, sets the runtime target once, and writes in For the guest what every guest is told: how long it takes, what to set up, what happens after. That part is never spoken.

**An episode from the template.** New episode ▸ Interview, Conversation or Solo, from the Episodes view, the File menu or the phone's create button. The page opens with the template's parts and, in the middle, the Format's own: Interview has two empty Topics, Conversation has three, Solo has one Section. It takes the template's target, the latest season and the next number. When the template changes later, a part taken from it says so in the Inspector with the same line and the same act a newsletter cut from a script has. Nothing changes by itself.

**An episode from an idea.** In Ideas each idea is a section: a title, and whatever the writer has under it. The Inspector's row Episode has Start episode (`05`), in the place where a script's section has Mark as a Short. The new episode takes the idea's title, and its notes become the first topic with their links to sources. The idea stays, and its row now names the episode.

**The question plan.** In an interview's topic every paragraph is a question, numbered in the margin through the episode (`06`, `07`). Return starts the next. Shift and Return starts a line under it, set in: the follow-up, or what to listen for. Moving a question renumbers the rest, since the number is drawn and never typed. View ▸ Questions beside the episode opens the show's questions, under their themes, in the pane where a material is read; the menu in that pane's title goes between Questions, the guest's page and the materials. As with a material, the Navigator gives way when the window is narrow. Insert puts one after the question the caret is in, and a drag puts it where it is dropped. Its row then says "In this episode", and every other row says where it has been asked, "Asked in 3, 11", each number a way there. A question written here goes back by Edit ▸ Add to Questions and a theme.

**The guest.** The episode's row Guest names one or more, or makes a new one. A guest's page has Who they are, Why them, To talk about and To leave out, on the ordinary page. Its materials are what was read about them, and its Inspector lists the episodes they are in. It opens beside the episode, and a line from To talk about can be dragged in as a topic.

**The topics sheet.** Under the episode's Deliverables, Guest's sheet is made from the episode each time (`10`): the show's name, the episode's title, the topics' titles in order and the template's For the guest. It never holds a question. Each topic has a tick, On the sheet, for the one the producer would rather not announce. Print, Download Word, or Send a page…, where the guest can comment on a topic without an account.

**How much is written and how long it runs.** With a part selected, the Inspector's Section card has Said (Word for word, From notes, Unscripted) and Length. The Format answers both for a new part, so an intro is word for word and a topic is from notes. The heading carries both after its title. A part read word for word takes the time of its words at the writer's pace until a length is typed. A part from notes has no time until one is typed, and the status bar says "38 min planned, 2 with no length". After Rehearse timings the writer's own time stands beside it.

**The season.** Episodes is a table (`02`, `03`): number, title, guest, stage, length against the target, and why the episode is there. Selecting a row puts its facts in the Inspector. The stage is chosen in the row: Draft, Ready to record, Recorded, Edited, Published. The line above counts them. A stage stops nothing. Rows are dragged into order and the numbers follow. An episode marked Published keeps its number wherever it is dragged. A show that is already at 214 types that number once and the rest count on. A trailer or a bonus takes no number.

**The run of show.** View ▸ Run of show, beside the Outline (`08`, `09`): each part, when it starts, how it is said, its length, and when it must start for the episode to end on its target. The line above says "Planned end 49:03 · Target 45:00 · Over by 4:03". Breaks and reads are locked. Cut first lists the parts that can go, in the writer's order by drag, each with where the episode would then end. Cut takes the part out into Cuts, as everywhere in the studio, and the end falls at once; Restore brings it back to its place. Lengths can be typed and rows dragged here, and the page follows.

**A break and a sponsor read.** Insert ▸ Section gives Break and Sponsor read, as it gives every role of the Format. A break's length is the ads'. Any words in it are said going in, and add their own time. A sponsor read is titled with the sponsor (`11`). Its card, Must say, takes what the sponsor sent, one to a line, and ticks each line as its words appear in the read. Review writing lists what is missing.

**A tease.** The words going into the break are marked as a setup and the later part as its payoff, with the marks a script has (`08`). The run of show carries both, so a tease with no payoff, or with its payoff cut, is seen where the cut is made. For the next episode, the setup is left open here and paid there. An open promise already crosses documents of a project (ADR 0193).

**A sound cue.** One line on a part, for what is heard as it starts: "Theme, ten seconds, then under". It is typed in the Inspector, stands over the part's words on the page, and goes to the run of show and the script.

**Handing it over.** Hand off makes the folder for the episode that is open:

- `01-script`: the host's script, for the prompter and as a clean copy, with the breaks, the reads and the cues in place.
- `02-run-of-show`: the table as a page to print and as a CSV.
- `03-for-the-guest`: the guest's sheet, where there is a guest.
- `04-working-notes`: the brief, the template, the guest's page, the research, the comments.

Send a page… sends the guest's sheet. The first release has no episode page, feed files, sponsor packs or editor's edit script; those are P-4 and P-5. Hand off lists only what it makes.

## c. The instruments

| Instrument | Copied from | What the studio adds, because it holds the show | Desk | Phone |
|---|---|---|---|---|
| Episode template | Alitu, Transistor, Coda (T) | the parts keep their birth, so a later change is offered part by part; the target and the sheet's standing words come with it | a document in the tree | the same document |
| Ideas | Captivate's convert, Coda's fresh topics | the idea's sources go with it; the idea names its episode | a document; the act in the Inspector and the section's menu | the act in the section's menu and Properties |
| Episodes | Baserow's episode table, HubSpot's, ADR 0239 I-2 | numbers that follow a drag and stay once published; length against target, read from the page | a project view, facts in the Inspector | a screen of rows from the project; facts in Properties |
| Question plan | *Fresh Air*, محاور | numbers and follow-ups on the page itself | the page | the page |
| Question bank | InterviewCue, StoryCorps | where each question was asked, and the words it was asked in | the pane beside the page | a sheet over the lower half (`14`) |
| Guest | Transistor, Baserow | their episodes, their sources, their name's pronunciation from Names and terms | a document, and the pane | the same, in the sheet |
| Guest's sheet | Lower Street's rule, Rundown Studio's columns | made from the topics; comments come back on the topic | under Deliverables | the same row |
| Said and Length | Rundown Creator, W2 | the words' own time beside the time given | the Inspector's Section card | Properties |
| Run of show | Runsheet, Rundown Creator, Rundown Studio | it is the page: a cut is a cut and a drag is a drag | a read lens, full width | a sheet of rows, as the Outline is (`15`); a part's screen inside it (`16`) |
| Must say | the brief's must-say check | it ticks while the read is written | the Inspector | Properties |

**On a phone** the project's screen lists the next three episodes to publish, then All episodes, then Ideas, Guests, Questions and Episode template (`12`, `13`). The create button offers New episode, New idea and New guest. An episode's More has Run of show and Questions.

**In Arabic** the studio's controls stay in English, as today, and the writing, the parts' names, the sheets and the files are in Arabic. An interview starts with «المقدمة», two untitled parts and «الخاتمة», and a break is «فاصل». A topic's role is «محور». Those are attested (X1 to X5; ADR 0243). No attested Arabic word was found for sponsor read, segment, season, run of show or the stages, so none ships; in an Arabic delivery those columns read in English, as ADR 0219 rules. A table on screen runs from the left, as the Outline does today, with each title in its own direction (`03`, `09`). A sheet or a file runs from the right (`10`).

**In a shared show** a viewer reads every surface, and each control is greyed with the reason the studio gives everywhere since 2026-12-24. A commenter can also comment on words in an episode, an idea, a guest's page or a question. Neither can change a stage, a length, an order or a tick, or press Insert or Cut. A guest's page is part of the project, so everyone in the project can read it. The guest is sent the sheet and is never invited.

## d. What three months changed

**Wrong now, or always was**

1. **Shared materials have no screen.** `Project.sharedMaterials` (`packages/core/src/project.ts:31`) is saved and sent, and no file under `apps/studio/src/pages` reads it. The tree's Materials are the open document's. Building the project's bin is ADR 0239 I-7, a unit of its own that waits. As documents, all three get the page, comments, versions, sharing, Arabic and the phone at once.
2. **Widening the status breaks files.** ADR 0239 I-2 says "the document's status, widened". A project file whose version has a status other than draft, revised or final is refused whole (`packages/core/src/ktb.ts:1105`). The stage is a field of its own.
3. **The episode number cannot only be derived.** Row 4 says it is never stored. A show at episode 214 could not use it, and a published episode's number would change when a draft is dragged above it.
4. **The Sequence as built is a column of fields** (`apps/studio/src/pages/editor/sequence/SequenceView.tsx`), which is a form. Episodes keeps its data (order and reason) and not its screen.
5. **Deriving orders parts by the new document's Format** (`packages/core/src/derivedDocument.ts:207`), so a template with a break between two segments would lose its order. Birth from the template needs its own small placement and keeps the birth record.
6. **"Floating" means the opposite to some of the trade.** In Avid's newsroom system a floated story is out of the timing. The studio says neither word: a fixed row has a lock.
7. **A break is a part, not a point.** ADR 0238's Consequences ask for a break mark on the breath mark's shape. A point cannot carry a length, words or a row. As a part it needs no new kind of mark, which an older copy would refuse.
8. **Skim is gone** (ADR 0250), so the lens stands beside the Outline and Reels, and the page's schema now lives in `packages/core/src/canvasSchema.ts`.

**Already there, so the podcast takes it by declaration:** Rehearse timings and a kept read for each part (VD-8), Record the read (VD-9), Read Aloud (VD-7), a pronunciation in the prompter (VD-11), a name's page (VD-2), a line that needs a source (VD-15), a phrase planted on purpose (VD-16), how digits go out (VD-19), words to check (VD-17), Send a page and its comments (L-2, L-3), the phone and tablet studio (ADR 0247), and projects on the account (ADR 0248).

**Newly possible:** the prep sheet (VD-20) can carry a guest's sources and what the show said of them before. P-2b decides from its code whether that is only data. The drag of VD-21 carries a question or a guest's line onto the page.

## e. The data

| Field | Type | Why it is stored |
|---|---|---|
| `Section.spoken` | `'read' \| 'notes' \| 'free'` | only where the writer chose other than the Format's default for the role |
| `Section.plannedSeconds` | whole number | the writer's decision |
| `Section.cutRank` | number | the writer's order of what goes first |
| `Section.mustSay` | text, one to a line | the sponsor's words |
| `Section.soundCue` | text | the writer's words |
| `Section.offSheet` | `true` | the producer's choice |
| `` Section[`asked:${id}`] `` | the words' place in the episode, and the bank's question as it read | a question reworded for a guest cannot be matched by its words |
| `StudioDocument.episodeStage` | one of the type's stage ids | the writer's fact |
| `StudioDocument.season` | whole number | the same |
| `StudioDocument.episodeNumber` | number | typed, or kept when Published is chosen; otherwise counted |
| `StudioDocument.episodeType` | `'trailer' \| 'bonus'` | absent is a full episode |
| `StudioDocument.guestIds` | document ids | who is on it |
| `StudioDocument.fromIdea` | the idea's section id | the idea names its episode after that part is cut or rewritten |

Everything is absent until used. Reused as they are: `target`, `sequenceStep.reason`, `sectionLinks`, `ancestry`, `promises`, `keptPromises`, `heldBeats`. An episode's ancestry is the existing `derived` kind with the template as its source. A new kind is not possible: an older copy refuses a project file with a version that has one (`ktb.ts:1340`). Not stored: starts, ends, must-start times, question numbers, counts, a guest's episodes, where a question was asked, ticks.

**An older copy of the studio** does not know the type or its Formats. It shows the project as a blank one and its documents as video scripts (`packages/packs/src/registry.ts:96,237`). In a shared project it leaves every unknown field on the server as it was, because a section's extra properties travel whole (`packages/core/src/sharedProject/seed.ts:167`). In a project file it keeps the documents' fields and drops a section's unknown fields from versions and cuts (`ktb.ts:768`), so the new build must read them there from the first unit.

**The shared-project protocol does not change, and the server is not deployed.** Every field is a property of a record that exists. No collection, frame or page node is added. A new collection would need a deploy first.

**Size.** The first file the studio loads is full: 196.3 kB in the last build against a limit of 196, counted a little differently. The type's data must therefore arrive with a podcast project and never at the start. The start gains the word Podcast, its id and an import, about 0.15 kB, and the unit that adds them takes at least as much out: the Campaign's records can move behind the same door. On demand, estimated from units of the same shape: the type's data 4 kB, desk surfaces 11 kB, phone 4.5 kB, files 3 kB, styles 1.2 kB. A writer with no podcast loads none of it. The totals of everything rise by that much, as with each on-demand unit before. The monthly cost does not change: an episode is a document like any other.

## f. The build

Nine commits. The type carries `hidden: true` (`packages/packs/src/projectTypes.ts`) until the last, so nothing half-made is offered. `EditorPage.tsx`, `StudioProvider.tsx` and `InspectorTab.tsx` are the files every unit would want, so P-1a gives them one opening each, filled from `apps/studio/src/pages/editor/podcast/`, and later units write only their own files there.

| Unit | What the writer can do when it lands (in a podcast project made by the checks) | Files of its own | Records and checks |
|---|---|---|---|
| **P-1a** The type loads when a project needs it | Open a podcast: its tree, its Brief, its Formats | `packs/src/podcast.ts`, `registry.ts`, the openings | start size no larger; a video project fetches nothing of it; an unknown type still opens |
| **P-1b** Said and Length | Say how a part is said, give it a time, see the episode's | `document.ts`, `ktb.ts`, `runtime.ts`, `podcast/PartCard.tsx`, the heading's time | [length](patterns/a-planned-length.md); a video's times unchanged; file, version and cut round trip |
| **P-1c** Episodes | See the season, order it, number it, set a stage; the project opens there | `podcast/EpisodesView.tsx`, its phone screen, `projectTreeModel.ts`, `episodes.ts` in core | [episodes](patterns/episodes-in-a-table.md); numbers through a drag, a typed start, Published, a trailer |
| **P-1d** The template and New episode, and Ideas | Write what every episode has and start one, from nothing or from an idea | `core/src/episodeBirth.ts`, `podcast/startEpisode.ts` | [template](patterns/an-episode-template.md), [idea](patterns/an-episode-idea.md); order kept; the line when the template changes |
| **P-2a** The question plan and the bank | Plan numbered questions, draw from the show's, see where each was asked | `core/src/askedQuestions.ts`, `podcast/QuestionsBeside.tsx`, a canvas decoration | [questions](patterns/a-question-bank.md); typing speed on a long episode; two people in one topic; Arabic numbers |
| **P-3a** The break, the read and the cue | Mark a break, write a read and see it holds what the sponsor asked | `podcast/MustSayCard.tsx`, `checks.ts`, the cue's line on the page | [read](patterns/a-sponsor-read.md); a tick in Arabic with and without diacritics |
| **P-2b** The guest and the sheet | Keep a guest, read them beside the page, send the topics | `podcast/GuestRow.tsx`, `podcast/GuestSheet.tsx`, its serializer, `pagesToSend.ts` | [guest](patterns/a-guests-sheet.md); a check that no question, note or read is ever in the file |
| **P-3b** The run of show | Time it, reorder it, cut it to length | `podcast/RunOfShow.tsx`, its phone screen, `core/src/runOfShow.ts` | [run of show](patterns/a-run-of-show.md); the sum equals the status bar's; Cut and Restore; a viewer's copy |
| **P-3c** Hand off, and the type is offered | Make the folder; choose Podcast in New project | `publishRecipes.ts` data, the run of show's files, Help | the [journey](patterns/journeys/a-podcast-episode.md) walked whole, English and Arabic, desk, phone and tablet, owner, commenter and viewer |

Order: P-1a. Then P-1b and P-1c together. Then P-1d. Then P-2a and P-3a together, then P-2b and P-3b together. Then P-3c. The pairs share no file of their own; both add a line to the type's data, so the second to land takes the first's.

**Moved from the approved design.** The frame is called Episode template on screen, the word four of the tools use (T). The ADR's word Rundown gives way to Run of show, the name of its own unit. Solo joins the first release: it needs only a list of parts, and a show that records one between two interviews would otherwise have nowhere to write it. The ideas move from P-2 to P-1d because they are the same act as New episode.

**Left out, and where it goes.** The sound cue is a line for each part; a cue inside a paragraph, and tape, are P-5. A chapter list, credits, explicit flags and a season's name are P-4. A prompter that counts down a part from notes, and one copy for each speaker, are P-6. A release date is not kept, because the host platform holds it; the length of a gap between episodes is not asked. A question's private note is a line under it. A question reworded in the bank stops listing the uses of its old words.

## g. What waits on the owner

Nothing stops the build. ADR 0239's own go is not needed for it: the run of show and Episodes are built as the podcast's, and nothing here touches the video or the Campaign.

Three corrections to ADR 0238's own lines belong to the main session: ideas, questions and guests as documents (d 1), a number that can be typed (d 3) and the break as a part (d 7). I recommend all three. Without the first, the project's bin (ADR 0239 I-7) has to be built before anything here.
