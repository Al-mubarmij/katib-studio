---
name: checklist
description: Walk one of HANDOFF.md's four checklists (build, feature, handoff, record) line by line and report each line as holding or not, with evidence, before the work goes on.
---

The argument names the moment: `build` is "Before a build", `feature` is "Before touching a recovered feature", `handoff` is "Before hand-off", `record` is "Before writing a record". With no argument, pick the moment the session is at and say which one you picked.

Read that section of `docs/studio/HANDOFF.md` (ADR 0221). Do not paraphrase it and do not keep a copy anywhere; the file is the authority and this skill only walks it.

Walk the lines in order. For each line, write one line back: the number, whether it holds, and the evidence (a file and line, a row id, a command and its exit code). A line that does not hold stops the work until it does, or becomes a written deviation: a `deviated` state on the roadmap row and a line in `docs/studio/LOG.md` (ADR 0222 §1). Never mark a line as holding without the evidence beside it.

End with one sentence: the moment, how many lines hold, and what is still open.
