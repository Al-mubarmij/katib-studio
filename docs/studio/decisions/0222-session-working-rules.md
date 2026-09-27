# ADR 0222 — The session working rules: the owner's directives of August 2026 as one decision

- **Status:** Accepted (2026-09-11); §9's browser rule revised 2026-09-26 by ADR 0246. Each rule below was an owner directive recorded in CLAUDE.md as a dated paragraph between 2026-08-20 and 2026-09-11. ADR 0221 rule 10 moves them here so each has one home, a number, and a place for its history; CLAUDE.md keeps one line per rule pointing at this file.
- **Date:** 2026-09-11
- **Numbering:** 0222, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Extends:** ADR 0002 (packs and formats are data), ADR 0006 (follow the record, the stop-rule), ADR 0025 (visuals), ADR 0046 (executable rules, precedents), ADR 0154 (the destination leads), ADR 0159 (research provenance), ADR 0220 (a unit commits on `main`).

## Context

Between 2026-08-20 and 2026-09-11 the owner corrected the same session failures often enough that each correction was written into CLAUDE.md as a paragraph, with the failure that named it. By 2026-09-10 those paragraphs were 20 of CLAUDE.md's 29.6 KB, read by every session before any work, and no ADR owned them: a session could not cite one by number, and a later correction was appended below the earlier one. The audit of 2026-09-10 (ADR 0221) found this the largest single cause of the session-start load. The rules themselves stand; this file is where they live.

## Decision

Nine rules. Every agent brief that touches existing behaviour, writes research, writes UI strings or builds a phase carries the rule that applies, by this number.

### §1. Follow the roadmap row; work outside it is a logged deviation, never a silent feature

A session confirms the work in hand is the active row in NOW §3 before starting. A plausible idea that is not a row is not built; it becomes a row (planned), an owner question (A-file), or a left-open row (B-file). When a unit lands differently from its row, the row's state becomes `deviated` and `LOG.md` gets a `deviated` line in the same commit (ADR 0221 rule 6). The failure that named it: the owner's most repeated complaint through August, that sessions drifted, improvised, and granted mid-plan wishes.

### §2. The owner's live decisions outrank the written record (owner directive, 2026-08-20)

The records exist to stop sessions drifting; they have no authority over the owner. The failure: the owner changed something by hand or by direction, the record was not updated in the same breath, and a later session read the old ADR, saw the app "diverging", and reverted the owner's decision. So: when the running app or the code at HEAD disagrees with an ADR, the roadmap, NOW or any recorded convention, the first hypothesis is that the owner changed it on purpose. Check `git log` and `git blame` for where the divergence came from before touching anything. If it traces to a recorded phase's plain accident (a regression its commit clearly did not intend), fix it and say so. Otherwise it is an owner decision: update the record to match the app, with a dated owner-decision line in the owning ADR, and never "fix" the app back to a document. If the evidence is ambiguous, ask the owner once, with the evidence; never act on either hypothesis silently. Every agent brief that touches existing behaviour carries this rule. Stated limit: written, not executable; no guard can detect "reverted an owner edit".

### §3. Design for the audience and the standard, never for one user or one type (owner directive, 2026-08-20)

Katib Studio is for a broad audience of writers; the owner is one user, not the spec. The audience is not "video creators": the Charter names long video, short, newsletter, social thread, article and more, and the YouTube long video is the first project type, never the product (NOW §1, ADR 0154, ADR 0155). A feature judged against what a video creator needs, rather than against what a writer of that project type needs, is judged against the wrong standard; that error was corrected on 2026-09-05 (commit `556401d5`) and again on 2026-09-10. The owner's own product suggestions are inputs to weigh against the standard and the studio's goal, not commands: recommend what is best even when it contradicts the ask; the owner said so directly. Three things this keeps recurring on: (a) visuals are static template frames that show how content will appear in the real world, with slots, never a finished, dynamic or invented visual and never a file (refines ADR 0025); (b) the studio's place is before the work is made: every project type ends at Hand off, where that type's writing job ends, so for the video type a feature that needs the shot video is out of place and caption deliverables derive from the script; (c) verify where the studio stands and what serves the goal before designing; do not guess, improvise, or polish a request into something fancier. And: a studio is the instruments the writer operates on the work, named by the operation (cut, cull, comp, re-sequence, rehearse, accept); a unit whose only verbs are fill and see is a form, and two copywriter plans were rejected as forms on 2026-09-10. Stated limit: written; each re-grounding lands in its own ADR.

### §4. Research once, keep it, write it as it lands (owner directive, 2026-08-20)

The verified-conventions corpus is `docs/studio/research/`, indexed in its `INDEX.md`. Before any web research, read the index and reuse what is verified; search only for what the corpus lacks or the one detail a decision hinges on; write new findings back as a corpus entry, sources named, date checked, honest verdict, in the same commit as the work they informed. Keep everything citable a pass surfaces, not only the answer it came for: incidental findings go into whichever entry fits or a "Found along the way" section, because a pass that reads ten sources and keeps one throws away nine. Every entry names the model that wrote it on one provenance line (ADR 0159, guarded by `research-provenance.test.ts`). Write findings to disk as they land, never batched for the end: on 2026-08-20 the process died mid-research and everything unwritten died with it. Every research brief carries this rule. Stated limit: written; nothing detects "searched the web without checking the corpus".

### §5. Ground a whole phase in one pass before building it (owner directive, 2026-08-21)

Before a multi-feature phase, one batched grounding pass, one agent for all the phase's features, pulls each feature's real implementation from real code or standards and maps it to a control the studio already ships. One agent, because implementation research does not cross-reference and fanning out one per feature buys nothing (Phase 3 was grounded with five when one would do). Deep on the logic-bearing features, quick on the trivial ones. The result is a committed on-disk spec, `reference/<phase>-grounding-<date>.md`, naming per feature the real source, the exact shipped control it reuses (file:line), the data change and the guard obligations; the build implements from it with no per-feature re-research. Stated limits: it helps only where a real precedent exists (flag a novel feature rather than force a match), and it does not replace the human look-pass.

### §6. Discovery research finds unknowns; constrain its method, never its conclusions (owner directive, 2026-08-23)

A discovery agent, one sent to learn what options, features or conventions exist, is there to find what we do not know. A brief that lists expected findings, frames "find the high-ROI subset" or names the specific things to check gets its list echoed back and misses everything it did not name; if you already know enough to list the findings you do not need the research. The failure: a teleprompter-options grounding briefed with "size / speed / mirror" returned exactly those three and missed the reading features the real product ships; the owner caught it twice. Constrain the method and the quality bar: corpus first, real sources with dates, the real product looked at, transcribe never invent, honest about confidence, plain about scope. Give it the open question and let it go wide. This is distinct from §5, where the feature is already known and the pass maps it onto known code. Every discovery brief carries this rule and names its model (ADR 0159). Stated limit: written; a person reading the brief before launch is the only check.

### §7. Feature availability is data per project type, never hardcoded (owner concern, 2026-08-21; sharpens ADR 0002)

A capability that belongs to some project types and not others (a deliverable, a lens, a check, a menu action, a per-language setting) is declared in the pack or format data that says which types carry it, not wired to appear for every project because the studio had one type. The fear: work done for the YouTube type hardcoded into the shared studio, so a second type wrongly inherits it or wrongly lacks its own. Before adding a type-specific feature, find the seam that already gates its neighbours (deliverable profiles, `deliverableSetIds`, lens and preview lists, format method tags) and add the capability there as data. A universal feature says so and gates on the real condition (has Arabic content), not on nothing. Existing hardcoding found is recorded and fixed at the seam. Stated limit: the pack-is-data guard covers formats and packs; "would a second project type get this right?" is the human test.

### §8. Every writer-facing or public string is measured against the signs of AI writing (owner directive, 2026-08-29)

The catalogue is `reference/ai-writing-signs.md`, Wikipedia's 60-sign list kept whole after the first phone-wall copy failed the owner's read on sight. The hard gate is the tone half: AI vocabulary, em-dash chains, negative parallelisms, rule-of-three rhythm, promotional words, false-warm direct address, explanations nobody asked for. Arabic counts the same; those diseases arrive as calques. The standard: say the one thing, once, plainly. Every brief that writes UI strings, help, tutorial content, public copy, or a record the owner reads cites the catalogue. Stated limit: written; a person reading against the list is the check.

### §9. Work ends with a commit, and the model split for agents

A unit is any self-contained change that stands on its own and passes the gate, not only a roadmap row; it commits when green, unasked. Approval is not a precondition: the owner reviews landed commits and rejects by revert, and a history that shows a wrong turn is honest and cheap (ADR 0045). One change in the working tree at a time; a second concurrent change takes its own worktree. Records are written while the work happens, not after. The reasons, from 2026-08-20: `0e43d9b` carried N3, N4 and N5 together; N6 and N7 sat uncommitted until the owner asked twice; two fix-forward commits followed a botched `git add -p`. The `Stop` hook in `.claude/settings.json` exits 2 on a dirty tree so unlanded work is never unnoticed; it is not a gate. The gate's order and the commit shape are in CLAUDE.md; the commit lands on `main` (ADR 0220).

Agents, the owner's split as of 2026-09-27: Opus 5.5 agents take the hard units; Sonnet agents take the grounding, the easier units and the muscle (sorting, moving, harvesting, mechanical edits); each works from a pinned brief that carries the owner's principles. The main session orchestrates, writes the law files and the ADRs, runs the gate alone to a log and reads its exit code, lands each unit on `main` and deploys, and takes only the task the others cannot. Agents run in parallel only on disjoint files. Every implementing brief: never the Browser pane and never the dev server; the unit's own real-browser checks, run by the builder on a port of its own until they pass (ADR 0246); commit only on the agent's own branch, never on `main`; write to disk as you go, report to a file.

## Consequences

- CLAUDE.md carries one line per rule and this number; the paragraphs and their histories are here. A brief cites "ADR 0222 §2" instead of pasting a paragraph.
- A future correction to a rule rewrites the section above and appends a dated line under "History" below (ADR 0221 rule 3), so the current rule is always the one in the section.
- The memory files that restated these rules are deleted in R5 (ADR 0221 §3); memory keeps only what the repository cannot hold.

## Stated limits

Every rule here is written, not executable, and says so. The guards that back them are elsewhere: `records.test.ts` (sizes, the census), `records-reachability.test.ts` (readers), `research-provenance.test.ts` (§4), `vocabulary.test.ts`, `patterns.test.ts`, `precedents.test.ts` (ADR 0039, ADR 0046), `check-adr-numbers.mjs` (ADR 0185), and the `Stop` hook (§9).

## History

- 2026-08-20: §2, §3, §4 and §9's four commit rules recorded in CLAUDE.md.
- 2026-08-21: §5 and §7 recorded.
- 2026-08-23: §6 recorded.
- 2026-08-29: §8 recorded.
- 2026-09-10: §3's instrument test added after two copywriter plans were rejected as forms.
- 2026-09-11: moved here whole by ADR 0221 rule 10; the agent split in §9 recorded from the owner's word of the day.
- 2026-09-26: §9's "no browser, no dev server" rewritten by ADR 0246: a builder runs its unit's real-browser checks itself, and still never drives the Browser pane or starts the dev server.
- 2026-09-27: §9's agent split rewritten to the owner's line in CLAUDE.md (A26): Opus 5.5 and Sonnet, a builder commits on its own branch, the main session lands on `main`.
