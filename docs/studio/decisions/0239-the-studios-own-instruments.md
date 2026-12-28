# ADR 0239 — The studio's own instruments: what the work needs past the words

- **Status:** Proposed (2026-09-25). The owner's ruling of that day, on the ranked feature plan: "i asked you for features and things and you totally treated it like a text editor and went to bring text editors features and this is a studio the moment we only focus on text editing it lost its meaning immediately". The units wait on the owner's go, under the rule of 2026-09-23: the owner sees the plan before a surface they have not seen is built.
- **Date:** 2026-09-25
- **Numbering:** 0239, claimed on the `adr-numbers` ledger from the branch `unit/studio-instruments` before this ADR was written (ADR 0185).
- **Builds on:** the Charter (the studio derives what the work needs from the writing), ADR 0002 and ADR 0222 §3 and §7 (a type's instruments are its own, declared as data), ADR 0003 (one continuous page, non-modal), ADR 0004 (no scores), ADR 0013 (the five containers), ADR 0137 (the view rail), ADR 0237 (every surface copies a pattern record), ADR 0238 (the podcast type).
- **Answers:** the owner's ruling above; roadmap rows W-P7, L2, L4, M15 (review states), road-2 and road-3 (their packages).
- **Evidence:** `reference/research-2026-09-25-studio-lens.md`, a discovery pass that listed each type's instruments against the studio products that have them (YouTube Studio, Riverside, Descript, StudioBinder, Final Draft, Final Cut, Premiere, Frame.io, ENPS, Rundown Studio, Flow Production Tracking), with the file that shows each one in the code; its brief beside it. `reference/improvement-plan-2026-09-25.md` §4, the ranking it replaces.

## Context

The improvement plan of 2026-09-25 ranked features by how many formats and languages each one helps. On that measure only text editing wins: lists and links, a termbase, exports, Find options, consistency checks, word counts. The studio's own instruments sank or were left out. The owner rejected the ranking on sight.

The studio-lens pass looked the other way: what a studio for each kind of work gives its writer, from the idea to the hand-off, and what Katib Studio has of it. The studio has its frame: docked panels, a context-sensitive inspector, menus that reach everything and say why a control is greyed, the view rail, the Trash, seven read lenses, a transport bar in two of them, and marks made while writing. What it lacks is most of what a production studio does around the words. It has no running order, no board of pieces by stage, no series, no recording step and no review round. It has no breakdown, no bin for the whole project, no package for the written formats, no marker index and no drag between surfaces.

The pass also found that the production board was left out by name, as "kanban boards", and that this was wrong. As a stage per piece that gates nothing, read as a list, it breaks no principle.

## Decision

1. **Text editing is the floor, never the feature plan.** That covers lists, links and block quotes; Find options; consistency checks; changes since a named draft; linked mentions; a count for the selection; a draft stamp; a writing typeface; pasted text kept as reference; duplicate materials flagged; editing every occurrence at once; Word and PDF for the written formats; the termbase's flag; and splitting a passage into posts. Each is fixed as a defect where the studio lacks it. None is ranked as one of the studio's features. Lists and links still wait on a version for the shared-project wire (the service unit's D-1).
2. **The studio's features are its instruments.** An instrument is an operation the writer performs on the piece past typing it, toward the finished piece and its hand-off. Instruments are ranked by how far each takes the writer and by how many writers of that type meet it, never by how many formats it touches.
3. **The instruments, in order.** Each is a unit, begins with its pattern records (ADR 0237), and declares where it applies as pack data per type (ADR 0002). None puts a mode in place of the page (ADR 0003): each is a lens, a panel, a dock tab or a project view.
   - **I-1 The running order.** A rundown beside the page: each item with its front time, its length and its back time, as ENPS, iNews, Rundown Creator and Rundown Studio show it. It serves the video, and the podcast's run of show (ADR 0238 P-3) is the same instrument. It is a full-width read lens, the placement ADR 0238 point 5 chose, which answers W-P7. It is ADR 0095's deferred Feature A.
   - **I-2 The production board.** A stage per piece, from each type's own words as pack data (a field of its own: a widened status would make an older copy refuse the file, ADR 0238 point 10), read as one list across a project or a show and sortable by stage. That is how YouTube Studio's content list, Airtable's status field and Flow Production Tracking's statuses show it. It is a list with a stage column, not a card kanban. A stage gates nothing (the Charter's "forced stages"). A count of pieces per stage is a fact; no velocity, no burndown (ADR 0004). The review states of M15, approved by the client, the host or the sponsor, are stages in the same list.
   - **I-3 The series.** A project that holds its pieces in order, with seasons, where the type declares it: ADR 0238's show (P-1) first, then the video's channel and the newsletter's publication as data. It answers L2.
   - **I-4 The recording step.** A rehearsal that times the writer's own read of each section against the estimate, as PowerPoint's Rehearse Timings and Keynote do. The next section shows beside the current one in the prompter. A typed log of recorded takes and pickups is kept against the sections, as Riverside's markers and Descript's are (FR-U125, FR-U050). The studio holds no audio, so the prompter that pauses when the reader stops speaking stays out (ADR 0074).
   - **I-5 The review round.** The editor's time-coded notes come back against the script, each mapped to its line by front time, as Frame.io's comments on a timecode are. They arrive on the reader's link (road-0b) and in a shared project.
   - **I-6 The breakdown and the filming day.** Cast, props, locations, wardrobe and sound are marked in the script and rolled up at hand-off, as in StudioBinder and Movie Magic. The filming-day checklist is derived from the shot list. It answers L4.
   - **I-7 The project's bin.** Materials belong to the whole project, not to one document, as in Scrivener's Research folder and Premiere's project panel (built as C9-2, ADR 0259 point 4). A picture, a recording or another file is kept with its material (ADR 0244 §1, ADR 0249).
   - **I-8 The written formats' packages.** The article gets its search result, slug and excerpt (road-2). The newsletter gets its inbox frame and its web and email versions. The thread gets its version per platform, its caps and its media slots with alt text (road-3). Each sits on the packaging-profile and preview-frame seams that exist as data. The paginated preview the Newsletter, Article and Web page declare is drawn (unmapped U-1).
   - **I-9 The video's last screen and its second language.** A plan for the cards and the end screen beside Packaging, and a translated title and description per language, as YouTube Studio holds them.
   - **I-10 The marker index and the cue lines.** One list of every mark in the piece, each a jump to its place, as Final Cut's Timeline Index shows them. The Clips panel exists and no surface mounts it. A music and sound cue line per section follows NPR's script form, for the video and every podcast Format.
   - **I-11 Drag between surfaces.** A passage goes from the bin onto the page, a mark onto a lane, a piece onto a stage, as Premiere's bin drags to its timeline and Scrivener's binder drags to its page. The studio's first drag across surfaces. The passage's half landed 2026-12-24 as VD-21 (ADR 0257), with a material's row onto a section; the mark and the piece wait here.
4. **Named for later, not units yet:** the Short as its own type (road-4); reusable blocks across projects (improvement plan item 16); sponsor-version diffs (L3); what changed since the editor's zip (L5); the corkboard as a lens over the section order (B23); the idea inbox (L7).
5. **The podcast gains from these.** The pass checked ADR 0238's units and found what they miss; ADR 0238 carries each one in its own units (amended 2026-09-25). Its run of show is I-1, its episode board is I-2, and its cue lines are I-10.

## Order

After T1 and the service unit: I-1 and I-2 first, since the podcast's P-3 and its episode board are the same instruments. Then P-1 to P-3 together. Then I-3 to I-11 in their order. Builders run in parallel only on disjoint files. Each unit is browser-checked beside its records before it lands.

## Waits on the owner

1. **Go on the plan,** and on the order above.

## Consequences

The improvement plan's §4 and step 4 of its order are replaced by this ADR. Its §1 to §3 stand. The text-editing floor stays on the list of defects, where it is fixed without being ranked. Every new instrument begins with pattern records, so each unit costs a records pass before its build.
