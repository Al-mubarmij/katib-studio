# What a project could know that no writing tool knows: the pinned brief for a discovery pass

Written 2026-09-25 by the main session. The owner asked: "are our projects now fully format, aware time, language aware? should they be aware of all of that, and what else should they be aware of. be imaginative believe in yourself and make this studio worth using with everything we build not only what's currently running, sky is the limit". When the main session answered by lengthening those three words, the owner said: "you just enhanced what i mentioned but didn't see the unmapped territory and untapped potential". Then, on the ideas that followed: legal matters are out ("the studio shouldn't be concerned about legalities those are handled outside of the studio, it's very distracting and not helpful at all and don't concern the writer"); nothing that needs AI; no publishing calendar ("assume the writer is clueless or has no intent of publishing date [...] you suggested a very childish thing"); and what happens after publishing belongs to Deewan, a separate later product (ADR 0009).

## The hard limits

- **No AI.** Nothing is generated, predicted or recognised by a trained model. What a project knows is worked out mechanically from the writing (counting, matching, ordering, timing, the structure the writer declared), or it is something the writer declares. Nothing is scored (ADR 0004). Every reading is pulled by the writer, never pushed (ADR 0011).
- **No legal, compliance or paperwork layer.** No releases, licences, contracts or disclosure.
- **No publishing date, no calendar, nothing after publishing.**
- **Both languages as equals** (ADR 0183). Every idea must work for a writer in Arabic, English or both.
- **A studio, not a text editor.** The ideas are production instruments a writer operates, never forms to fill (`research-2026-09-25-studio-lens.md`; the owner's "instruments, not forms").
- **Not already on record.** `reference/research-2026-09-25-studio-lens.md` §2 and §6 already hold the running order, the production board, the show, rehearsal timing, the take log, the editor's notes, approvals, the breakdown, the project bin, the written formats' packages, the cards and end screen, and the marker index with cue lines. Check `research/INDEX.md`, `roadmap.md` and `FEATURE-REGISTER.md` too. Anything already there is out, unless you find a new side of it nobody recorded.

## The candidates the main session is keeping, to test and deepen, not to defend

1. **Consequences.** Every derived output (captions, chapters, Shorts, quote cards, translations, the prompter file, the hand-off) knows which words it came from. A change shows what went stale, and which of those were already handed off. `productionFreshness` (`packages/core/src/deliverables.ts:888`) exists with no caller (the unmapped pass's U-2).
2. **One sentence, many homes.** A line used in several documents is one line, edited once, or deliberately let differ in one place (Notion's synced blocks; Roam's block references; `research-2026-09-25-platforms-K.md`).
3. **One piece at several lengths.** Cut-downs: advertising's 60, 30, 15 and 6 seconds; a long video, a shorter version and Shorts, each a chosen set of sections with its own runtime, from one script.
4. **Every viewer.** The lines a blind viewer loses (narration that leans on the picture) and slots for audio description (WCAG 1.2.5); the sound cues in captions for a deaf viewer; a translated line measured against the seconds its original takes.
5. **The people and places in the writing**, for the editor's on-screen name captions (lower thirds), from Names and terms.
6. **Private words.** A note or material marked private never leaves the machine in a hand-off, export, share or reader's link.

## The main session's new candidates, to test

7. **Order has consequences.** When sections are reordered, the project shows what now breaks: a name or term used before it is introduced, a payoff before its setup (Held Beats), "as I said earlier" pointing forward, a Short that now starts mid-thought. It shows this while the section is dragged, not after. This ties to the sections rebuild (`scratchpad/sections-journey-brief-2026-09-25.md`).
8. **The script as it will be spoken.**
   - The longest stretch without a pause, in seconds at the writer's pace, and the sentences too long for one breath.
   - The numbers, dates and abbreviations the narrator must say aloud, with their spoken form. Arabic numbers are read with gender and case agreement, a rule-based problem (the tafqit rules), not an AI one.
   - The runs of sounds that are hard to say.
   - The piece drawn over its runtime like an audio waveform (sentence lengths, pauses, section boundaries), so the writer sees its rhythm.
9. **Picture and sound as two tracks.** The documentary and advertising two-column audio/visual script: what is heard and what is shown at each moment, derived from the shot, on-screen text and B-roll marks. It shows stretches of narration with no picture planned, and on-screen text that competes with the voice.
10. **What is still to come.** The journalist's and book editor's "TK" (to come) and other placeholders: every one collected, so the project knows it is unfinished before hand-off. Find the Arabic trade's equivalent, or mark it "not found".

## What to do

1. Test each candidate against the trades and tools that practise it, with published sources: the two-column AV script (documentary and advertising templates, StudioBinder, Celtx), cut-downs (agency practice), audio description (WCAG, the Described and Captioned Media Program, Netflix's audio description style guide), broadcast narration (BBC and NPR style on numbers, breath, reading aloud), Arabic number reading (tafqit), TK (AP and Chicago practice), and transclusion (Notion, Roam, Obsidian embeds). For each one, say:
   - whether the evidence supports it;
   - what exactly the project would know and derive, and from which data it already holds (file:line);
   - what the writer does with it, as an instrument;
   - how it works in Arabic.
2. **Find what is missing.** Look beyond these ten for what a writing and production studio could know, from its own data, that no tool a writer uses knows. Look in adjacent trades that manage words through production: broadcast newsrooms (rundowns, back-timing, the "read"), dubbing and subtitling studios (spotting lists, reading speed, the spotting rules), audiobook production (pickups, pronunciation), theatre (the prompt book, cue sheets), speechwriting (the delivery copy), game writing (branching dialogue, string IDs), localisation (translation memory, string length), and film editing (EDLs, conform). Keep only what passes the hard limits. Constrain your method, not your conclusions: if something the main session keeps is weak, say so plainly.
3. **Rank** what survives by how much it changes a writer's day and how directly it follows from what the studio already holds.

## Write to `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/project-awareness/`

- `project-awareness-2026-09-25.md`: each candidate tested, the new ones found, and the ranking, each with its sources (URL and date read) and the studio's data it derives from (file:line).
- `progress.md`, kept current, each part written as it lands.

## Rules

- Read `docs/studio/research/INDEX.md` whole before any web search, and use what the corpus holds.
- Every claim about a trade or tool is quoted from a named source with its URL and the date read, or marked "not found". Nothing is invented.
- Read only. Change nothing in the repository. No browser, no dev server, no commit.
- Your report: the first line is the exact model name your system prompt gives you. Then the ranked list, each item in two plain sentences (what the project knows, and what the writer gets), what you dropped and why, and the open points.
