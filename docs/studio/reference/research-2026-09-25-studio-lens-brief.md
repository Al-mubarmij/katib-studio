# What makes it a studio: a discovery pass over the studio's own instruments

Written 2026-09-25 by the main session, after the owner rejected the ranked feature plan in these words: "i asked you for features and things and you totally treated it like a text editor and went to bring text editors features and this is a studio the moment we only focus on text editing it lost its meaning immediately".

This is discovery research (ADR 0222 §6). The brief sets your method and your quality bar. It never sets your conclusions.

## What went wrong, so you do not repeat it

`docs/studio/reference/improvement-plan-2026-09-25.md` §4 ranked features by how many formats and languages each one helps. On that measure only text-editing basics win: lists and links, a termbase, exports, Find options, consistency checks, length goals, word counts. The studio's own instruments sank to the bottom or were left out. That is everything a production studio does around the words: structure, timing, the visual and audio plan, the recording, the other versions of the piece, the people who take it on, and the hand-off. The order had said "not only text editors", and the ranking still came back as a text editor's list.

Text editing is the floor. Cut, Copy, Paste, lists, Find and word counts are table stakes. Fix them as defects. They are never the feature plan.

## The question

For each kind of writer the studio serves, what does a studio for that work give them, which of those instruments does Katib Studio have today, which are half-built or not reachable, and which are missing? And what makes the whole place feel like a studio rather than a document with extras?

"Studio" is meant the way the trade uses it. YouTube Studio for a channel. A podcast studio (Riverside, Descript, Hindenburg, Adobe Podcast). A film pre-production office (StudioBinder, Final Draft's production side, Movie Magic, Celtx). A music studio (a DAW's arrangement view, markers, takes, comping). An editing suite (a non-linear editor's bins, timeline, markers and review, Frame.io). A newsroom's planning desk. A design studio (Figma's pages, frames, components and hand-off). Each one is instruments the maker operates on the work.

## How to look

1. **Where the studio stands, first (ADR 0222 §3).** Read `docs/studio/product/CHARTER.md`, `docs/studio/NOW.md` (§1 the destination, §2 where it stands), `docs/studio/roadmap.md` and `docs/studio/FEATURE-REGISTER.md`. Then read the code for what each project type actually has. The packs are in `packages/packs/src/` (registry, formats, per-type data). The instruments are in `apps/studio/src/pages/editor/` (Shelf, Inspector, Brief, Materials, Packaging, Deliverables, teleprompter, findings, outline, timing), and derived values are in `packages/core/src/`. List, per project type, the instruments it has. Say "not found" where you cannot find one. Never guess.
2. **The research already on disk (ADR 0159: research once).** Read `docs/studio/research/INDEX.md`. Then read the eight reports named in the improvement plan: `docs/studio/reference/research-2026-09-25-features.md` and `-platforms-V.md`, `-platforms-D.md`, `-platforms-K.md`, `-platforms-C.md`, plus the podcast groundings (`podcast-grounding-*-2026-09-25.md`, `podcast-type-design-2026-09-25.md`) and `research-2026-09-25-unmapped-untapped.md`. Much of what a studio does may already be written there and was ranked down. Harvest it, and cite the file and section.
3. **Each type, as a studio for that work.** Cover every format the Charter names (long video, short, newsletter, social thread, article) plus the podcast (ADR 0238, proposed), and any "and more" the Charter or the roadmap names. Go through the whole life of one piece: the idea and the brief; research and sources; structure (beats, segments, a rundown, a board); timing; the visual and audio plan (b-roll, shot list, storyboard, graphics, lower thirds, music and sound cues); recording (teleprompter, takes, pickups); review (time-coded notes from the editor, approvals); versions (other formats, languages, lengths, cut-downs); the people who take it on (editor, designer, voice, translator, sponsor, guest); the series (episodes, a show, a season, a calendar of pieces); the hand-off package. At each step, ask what the established studio products do there.
4. **The whole studio.** Ask what makes a place feel like a studio across every type. Mature studio software has a bin of the project's assets, a timeline or running order beside the page, markers, a transport bar, docked panels and inspectors, a view of every piece in a series, and a production board with each piece's stage. The owner's recorded UI principles are docked panels, progressive disclosure through menus, drag and drop, and context-sensitive inspectors (see `docs/studio/decisions/` for the panel and Inspector ADRs). Say which of these the studio has and which it lacks.
5. **Re-sort the old plan.** Take every item in the improvement plan's §4 and §5 ("left out"). Mark each one "studio instrument" or "text-editing floor", with one line of reason. §5 left out "kanban boards and block outliners". Check whether a production board, meaning a series' pieces by stage the way StudioBinder and YouTube Studio's content list show them, was wrongly dropped with them. Say which principle, if any, it really breaks.
6. **Check the podcast design against this lens.** Does ADR 0238 (`docs/studio/decisions/0238-the-podcast-project-type.md`) give the podcast a studio, or a document with podcast words? Name any studio instrument its seven units miss.

## The limits the owner has set (never propose against them)

- No AI features now ("leave ai things now"): no generation, rewriting, dubbing, captions or show notes made by a model. No auto-punctuation. No scores, grades or pass/fail.
- Nothing invented. Every instrument names the established product or published standard it follows, with the address and the date you read it, or the file on disk.
- Non-modal, one continuous page (ADR 0003, ADR 0014). An instrument sits beside or over the page, never instead of it. If a studio precedent needs a separate mode, say so and name the conflict. Do not drop it quietly.
- No autosave in a writer's own project; a shared project saves as it changes (ADR 0011, ADR 0236).
- Feature availability is data per project type, declared at the pack seam (ADR 0002).
- The YouTube video is the first project type, never the product (ADR 0154). Each type gets its own instruments, not the video's skeleton renamed.
- Never propose a gate, a hidden flag, a waitlist, a lawyer or a third-party review.
- An instrument is an operation the writer performs on the work, never a form to fill in. Name each one by that operation.

## What to return

Write as you go to `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/studio-lens-2026-09-25.md`, headed `**Provenance:** <your exact model name> · subagent · 2026-09-25`.

1. **Per type:** a table of the studio instruments for that work. Columns: the operation (named as the writer's act), the step of the piece's life, has / half / missing / not reachable (with the file that shows it), the products that do it (with source), and what it gives the writer.
2. **The whole studio:** the same table for what crosses every type.
3. **The old plan, re-sorted:** each §4 and §5 item marked studio instrument or text-editing floor.
4. **The podcast check.**
5. **The ranking.** Rank the missing and half-built instruments by what makes this a studio: how far each one takes the writer past typing words toward the finished piece and its hand-off, and how many writers of that type meet it. Do not rank by how many formats it touches. Keep the text-editing floor out of the ranking and list it separately, short.
6. **The first twelve,** each in one plain sentence, with its type and its source.

Say "not found" rather than guess. Plain English, short sentences, no filler (`docs/studio/reference/ai-writing-signs.md`).

## Working rules

- Read-only on the repository: no edits, no commits, no browser, no dev server, no install. Read only the main checkout at `/Users/monzirbashir/Downloads/deewan-local`. Other builders are working in `.claude/worktrees/`; do not read or touch them.
- If WebSearch fails, fetch pages directly by their known addresses with WebFetch. Keep every page you use, with its address and date, in the file.
- Your final message: the first line is the exact model name your system prompt gives you. Then the first twelve. Then the path of the file.
