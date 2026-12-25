# ADR 0238 — The podcast project type: a show, its episodes, and its own instruments

- **Status:** Accepted (2026-09-25). The type is the owner's call of that day: "a podcast project type is of course needed, but i don't want generic things, i want the project type to have it's studio capabilities not only the capabilities made for youtube type and then you disable the inapplicable, you should add all the features that suits that project type and that augment the user", and "leave ai things now". The owner saw the plan and gave the go the same day, "continue do all of what you said", on P-1 and the six calls as recommended. The same day the owner ruled that the studio is not a text editor; before P-1 builds, a discovery pass on what a studio for each type's work does checks these units for any instrument they miss.
- **Date:** 2026-09-25, amended 2026-12-25 (points 1, 7 and 10, and the break as a part) and 2026-12-26 (point 11)
- **Numbering:** 0238, claimed on the `adr-numbers` ledger from the branch `unit/podcast-type` before this ADR was written (ADR 0185).
- **Builds on:** ADR 0002 and ADR 0222 §3 and §7 (a type's features are its own, declared as data), ADR 0154 (the video is the first type, never the product), ADR 0237 (every surface copies a pattern record), ADR 0205 (the Sequence), ADR 0149 and ADR 0167 (derived documents), ADR 0017 (Held Beats), ADR 0053 (translations), ADR 0073 and ADR 0186 (pronunciation, terms), ADR 0208 (length caps), ADR 0219 (Arabic labels only where attested).
- **Answers:** roadmap row L8.
- **Evidence:** three discovery passes, `reference/podcast-grounding-work-2026-09-25.md` (W, what podcast writers do), `-tools-` (T, what their tools offer on the writing side) and `-hand-off-` (H, what leaves the writer's hands, the platforms' limits, six Arabic shows' feeds); and the design built from them, `reference/podcast-type-design-2026-09-25.md`, whose Q3 table is the full list of instruments with a source for each.

## Context

The copywriting type was first written on the video type's skeleton and rejected three times until its own studio was found. This type starts from the other end: what podcast writers, hosts and producers write and plan, and what their tools and platforms take, for each kind of show. The passes found that half the work lives above one episode. Every tool that plans keeps the show's backlog, guests, question bank and standing parts above any single episode (T: Captivate, Transistor, Coda, InterviewCue, Alitu, Rundown Studio). Only the recording tools work per session.

## Decision

1. **A podcast project is one show.** Its episodes are documents inside it, in season order. The show-level work sits where the studio already keeps a job's shared things. The show's one-pager is the Brief. The standing parts are a document every episode is born from, called Episode template on screen. Ideas, the question bank and each guest are documents of the show too, so each has the page, comments, versions, sharing, Arabic and the phone; a guest's sources are that document's materials (amended 2026-12-25: they were to be shared materials, which no screen has ever shown). People, names and their pronunciation are Terms. The season is the Episodes view, which keeps the Sequence's order and reasons and not its screen, and is where a podcast opens. Nothing is shared across projects, so ADR 0202 §3.3 stays undecided, and a network's second show is a second project.
2. **Seven Formats of the one type:** the frame; interview; conversation (co-hosted and panel); solo; story (narrative and documentary); briefing; drama. A show can mix them. Two change the page. Story and briefing add tape, sound and music blocks and mixing notes, laid out as NPR's radio script lays them out. Drama is its own page, in the BBC's radio-drama layout.
3. **The instruments are things the writer does**, each built from its pattern record first (ADR 0237). The design's Q3 lists 32, grouped here.
   - **The show:** write the show's one-pager; frame each episode and say why it is here; keep the backlog and start an episode from an idea; lay out the season; set the frame once, with its recurring segments, and start every episode from it.
   - **The episode:** write it in parts, each part with its role; say how much of each part is written (read word for word, from notes, or free), with a planned length where nothing is scripted; build the question plan (topics, questions, follow-ups); keep the question bank and draw from it; keep a guest's file; send the guest the topics, never the questions; write tape into the script; log the tape and mark the best moments; lay out the run of show and time it; mark the ad breaks and write each sponsor read with what it must say; tease across a break and pay it off; write pronunciations; tie each claim to its source; collect pickups; rehearse against the clock in the prompter; mark the music and sound cues.
   - **What leaves:** chapters from the writer's own headings; the episode page with each platform's count; credits with roles; season, number, type and explicit flag; soundbites; the trailer; the editor's edit script.
4. **Timing.** A read part is timed by its words at the writer's own pace. A part spoken from notes is timed by its planned length. Tape, and sound or music heard on its own, are timed by their declared seconds. Breaks and reads are fixed rows that hold their place when the show runs long, and the writer's own cut list says what goes first. Backtime is read from the target end. Every time stays marked "planned" until the edit.
5. **The hand-off** is `publish.podcast`, one episode at a time, with the show's standing files riding along. It holds:
   - the episode script;
   - the episode page (HTML in the tags Apple and Spotify accept, plain text for YouTube);
   - the feed files: chapters three ways, people, soundbites;
   - the editor's pack: the edit script, ad positions, pickups, the cue sheet, pronunciations;
   - one pack per sponsor, with the spoken disclosure;
   - the promotion pack;
   - the guest's sheet;
   - the writer's own material.
   It ends at files. Hosting the audio and publishing the feed are past the hand-off.
6. **Arabic.** Direction comes from the text itself; no file carries a `dir` attribute, since neither Apple's nor Spotify's accepted tags include it (H). Chapter titles are the writer's own headings, so an editor's unnamed markers never reach listeners (Thmanyah's feed shipped "Marker 01", H). Timestamps use Western digits, as every chapter format does. A role or block carries an Arabic label only where the trade's own Arabic word is attested (محور، فاصل، ضيف، حلقة، مُعِدّ, from Thmanyah's teams); where none is attested, none ships (ADR 0219).
7. **The words:** tape, soundbite, topic, segment, break, Sponsor read (the video's own role word, the same thing), chapter, Run of show, pickup, episode, Episode template, season, guest. Each is checked against `vocabulary.test.ts` in the unit that ships it.
8. **Nothing of the video's is switched off to make this type.** The podcast declares its own brief, packaging, deliverables and hand-off. It reuses the studio's shared machinery by declaration: the page, the clock, Terms, materials, Setup and Payoff, Held Beats, Takes, Cuts, comments, translations, sharing and the prompter.
9. **Out:** every AI feature the passes list (the owner's word); scores, predicted drop-off and any computed curve; the studio ruling a claim true or false; dashboards and booking; the studio emailing guests or sponsors; audio editing, hosting and feeds.

10. **The first release's rules (2026-12-25),** from its screen-by-screen design:
   - A stage (Draft, Ready to record, Recorded, Edited, Published) is a field of its own and stops nothing. A document's status is not widened, because an older copy refuses such a file whole.
   - Episode numbers are counted in season order. A typed number is kept and counting goes on from it, and a published episode keeps its number. A trailer or a bonus has none.
   - A part stores how it is said only where that differs from its Format, and a length where the writer typed one. A read part with no typed length takes its words' time.
   - In an interview's topic a paragraph is a question and a line under it is its follow-up. The numbers are drawn and never stored. A question taken from the bank leaves a record on the episode's section, which is how the bank says where it was asked.
   - An empty paragraph has no number. All numbers stand on the side the script starts from, in the project's numerals, Western when none are chosen. The show's questions open in the pane where a material is read, and take turns with it. Insert puts one after the question the caret is in, else at the end of the nearest topic. A question in the bank's own words counts as asked without a record. Keeping one written in the episode is not a step of its Undo.
   - A break is a part of the episode with a length, not a mark. A sponsor read is a part with its own must-say lines, checked by ADR 0191's engine.
   - A must-say line is ticked by the read's words, not its title, with or without their Arabic marks. Add break and Add sponsor read stand under Add section in Insert. A break's length is called Ads, and words written in it add their own time. A promise may be paid in a later episode (`promisesCross`). Two parts joined keep both lists of lines and the first cue.
   - The run of show is the page read as a table: a drag moves the part, Cut sends it to Cuts, breaks and reads are locked, and the writer orders what goes first.
   - The starts, the end and "Must start by" are worked out and never stored; a part keeps only its place in Cut first (`cutRank`). There, "Then ends at" counts a part with those above it; on a part's own phone screen it counts that part alone, which is what Cut takes there. The show's own pages have no run of show, and the control says so.
   - The guest's sheet holds the show, the episode, the topics' titles and the template's words for a guest, and never a question. What goes on it is named field by field, so a new field stays off until it is named; it is made each time and only its ticks are kept (`offSheet`). An untitled topic is left off, and the list of ticks says so.
   - An episode names its guests (`guestIds`), one or more, and stores nothing else of them; the episodes a guest is in are read from the episodes. A guest in the Trash keeps the place, so Restore brings them back. A line of a guest's To talk about goes in as a topic's title: into an empty topic at the caret, else after the caret's topic or the last there is, or where it is dropped. A caret in a part's title is in that part, for this and for a question. New guest saves the episode first, because another page opens, and stands in File in place of Add document's Guest. The first name typed for a page just made is saved with it.
   - The first hand-off holds the script, the run of show, the guest's sheet and the working notes; the rest comes with P-4 to P-7, and Hand off lists only what it makes.
   - What building the first three units settled. A type names its own parts of the page by `partsId`, so the app names no type, and a podcast names no craft profile. One function in the core gives a part's time wherever one is read. A break's words add to its length; splitting a part leaves the length with the first half, and joining two adds them. An episode shows no Reading clock. The episodes' order is the project's order of documents, a season starts its count at 1, and a copy of an episode keeps its season and type and starts at the first stage with no number. "Sponsor read" has no Arabic word, because none was found attested.
   - What starting an episode settled. A new episode holds its idea (`fromIdea`), and the idea holds nothing, so moving the episode to the Trash frees the idea; a copy of the episode does not carry it. Undo takes back no new document anywhere in the studio, and the Trash is the way back here too. A part taken from the template keeps the words it took, by ADR 0149's model: when the template's words change, the part says so and offers them, and nothing changes by itself. A part added to the template later is the next episode's. "The episode" in the template moves but cannot be written in, joined or removed. "For the guest" stays in the template. A show with no template starts an episode with the Format's own parts. The Formats of an episode are not in Add document, since New episode starts them.
   - Every new field is optional and sits on a record that exists, so the shared-project protocol and the server do not change. A type's data loads with a project of that type, never at the start (ADR 0129).

11. **After the recording (2026-12-26),** from its own design, `reference/podcast-episode-page-2026-12-26.md`:
   - An episode has three more pages under Deliverables: Chapters, Episode page and Soundbites. Nothing reads the audio, uploads or publishes.
   - A chapter is a titled part, and its title is the part's own heading, changed there. Breaks and sponsor reads start unticked. Its time is the one in the finished audio file and is kept on the part; until it is known it is an estimate marked ≈, the planned lengths added up.
   - The times come from a list read in, a time typed, a shift of one chapter and all after it, or the writer keeping the estimates. A typed time moves the estimates around it by their planned lengths. A break's ads are never counted in, since a host adds them later and hosts differ on whether the times then move. A marker that fits no chapter is not used and never reaches a listener.
   - No file for a host or a player carries an estimate. Until the times are in, the page lists titles without times.
   - The episode page is a document of its own Format, belonging to its episode, made when an editor first opens it. Its filled parts are read from the episode, the guest, the sources, the reads and the template. "Turn into text" makes one ordinary writing, and Undo brings it back.
   - The Episode template gains For the listener and Credits. An episode keeps its own credits only where they differ, and once it is Published. Credits stay on documents, because an older copy drops a field it does not know from a term. A role the credit standard does not have is on the page and left out of the feed's tags, where a person with no role reads as a host.
   - A soundbite is a property of the part, as an asked question is; its words are marked in the script or pasted.
   - An episode gains Explicit and its finished length, and the show its seasons' names. A title carries no number.
   - The hand-off gains `04-episode-page` and `05-promotion`, and the working notes move to `06`. The packs are host platform, promotion and translator.
   - A platform's rules are stated as counts and stop nothing.
   - Out: playing the audio, reading markers inside a sound file, and AI titles, summaries and clips. For later: the second-language episode, timed links, chapter pictures and the transcript.

## Units

| # | Unit | Size | State |
|---|---|---|---|
| P-1 | The show and its episodes: start a podcast; the show's one-pager; the frame; an episode born from it (interview or conversation); parts that are read, from notes or free, with a planned length; the question plan; each part's time and the total; the season with a reason per episode, and its counts; every episode with its stage (ADR 0239 I-2) | L | landed 2026-12-25, P-1a to P-1d |
| P-2 | The question bank, the guest's file, the backlog to an episode, and the guest's sheet | M | landed 2026-12-26, P-2a and P-2b |
| P-3 | The run of show, the breaks and the reads, teases across a break (the running order, ADR 0239 I-1); a music and sound cue line in every Format, as NPR's script form carries them (ADR 0239 I-10) | L | planned |
| P-4 | The episode page and the feed files: chapters, credits, soundbites, numbers; the host-platform, promotion and translator packs. Five commits: P-4a Chapters, P-4b the page, P-4c credits and numbers, P-4d soundbites, P-4e the feed tags and the packs | L | designed 2026-12-26 |
| P-5 | Tape on the page (story and briefing), the tape log, pickups, sources for claims, and the editor's pack; the editor's time-coded notes coming back against the run of show (ADR 0239 I-5) | L | planned |
| P-6 | The table read in the prompter: timed slots for tape and from-notes parts, a copy for each speaker; the guest's own view of the prompter and the questions on the reader's link, as Riverside shares its teleprompter with guests | M | planned |
| P-7 | Fiction: the radio-drama page, actors' sides and the cue list | L | planned |

P-1 to P-3 arrive together: P-1 alone is a document with podcast words (the studio check, `reference/research-2026-09-25-studio-lens.md` §4). They are designed screen by screen in `reference/podcast-first-release-2026-12-25.md` and built as nine commits, P-1a to P-1d, P-2a, P-2b and P-3a to P-3c; the type is hidden until the ninth, and Solo joins Interview and Conversation in it. Later and small: timed links, the listener question, the pair of episodes in two languages, the transcript, a fact-check tick, a live logging clock. Each unit begins with its pattern records (the design's Q9 names them and their sources), is built in its own worktree, is checked in the browser, and lands as one commit with its log line.

## The owner's calls (2026-09-25)

All seven were settled as recommended, by the owner's go.

1. **P-1 goes ahead,** after the studio check named in the Status.
2. **A transcript from the script** (T20): yes, as "the script, as a transcript draft": speaker by speaker, untimed, read parts only, with a gap line where the talk was from notes. It goes to the show's own site (Apple makes no Arabic transcripts, H) and to the editor. It reopens ADR 0053's cut of the transcript for this type.
3. **Marking moments during a recording** (T19): not now; the log the writer brings afterwards is a material.
4. **"Original" and "dubbed":** the studio names a pair by language only and never writes either word (Charter principle 7).
5. **The run of show** (roadmap W-P7): a full-width read lens beside Reels and Skim.
6. **The sponsor read:** a section of the episode where it is read, plus standing reads on the frame, not a document of its own.
7. **A show is one project** (point 1); roadmap L2 (series across projects) is not needed for the podcast.

## Consequences

- Three seams change: a section can carry a planned length and how much of it is written; the page gains the podcast's block kinds (tape, sound, music, mixing note); a packaging field can carry several platforms' caps at once.
- The first unit is already a podcast studio. It opens on a show with its season, not on the video type with parts hidden.
- Facts the passes could not find stay open in the design's last section, each with what would settle it. That includes whether Apple counts 4,000 bytes or characters, Spotify's description limit, and whether chapter parsers accept Arabic-Indic digits. None blocks P-1.
