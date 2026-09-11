# ADR 0154 — The destination leads every session, and no file is written without a reader

- **Status:** Accepted. **Amended by ADR 0221 (2026-09-11):** NOW.md is §1 to §3, printed whole by the hook with `LOG.md`'s last ten lines; the former §4 to §6 (the owner queue pointer, the standing prohibitions, how to find anything) moved to the hook, HANDOFF's constraints and CLAUDE.md's table. Rule 5's single budget row for `OPEN-QUESTIONS.md` is separately superseded by **ADR 0168 (2026-09-04)**, which gives the owner queue a ceiling of its own. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- **Date:** 2026-09-02
- **Authority:** owner, in conversation 2026-09-02: sessions only know the one shipped
  project type and do not know the destination; the studio is stuck in one area, breaking
  and fixing; sessions read different files and write files other sessions never see; and
  the main files are filled with text that costs every new session its context. The owner
  asked what a manager would do, then asked for the solution rather than a request for
  instructions. This record is that solution's first unit.

## What was measured

- `docs/studio` held 476 files and 10 MB of Markdown against 5.9 MB of source. Of 418
  commits since 2026-08-19, 153 were documents only.
- A session following the written start ritual read about 49,000 tokens before working:
  CLAUDE.md, HANDOFF.md, NOW.md, three launcher files, roadmap.md, OPEN-QUESTIONS.md.
- 80 of the 120 files in `reference/` and 45 of 153 ADRs were reachable from none of the
  files a session starts with. Nine dated launcher files formed a chain, each superseding
  the last, with HANDOFF telling a session to read three of them.
- The Charter names five formats. Five exist as data. One is a project type a writer can
  start. The other four borrow the video's deliverable set (`deliverableSetIds:
  ['publish.long-video']` on every format). On 2026-08-12 the studio offered three equal
  New tiles; the project-first shell later made the video the only real start.
- 144 feature commits since 2026-08-19 added zero project types. The churn was not
  regressions (one fix within three days of its own feature) but build, owner rejects on
  sight, re-ground, rebuild: 31 discard, revert or re-ground commits.
- Two sessions in a row, including the one writing this, read the start files and
  proposed a finish line with the other types in "v2". The status files carry the video
  type's state; the Charter, which carries the destination, was filed under "on demand".

## Decision

1. **NOW.md is the one entry file and it leads with the destination.** §1 is the
   destination in the owner's own words, assembled from the Charter, the live site's
   approved opening line and the recorded directives; the owner corrects it and no
   session edits it. §2 is the gap against it, as a table of the Charter's formats. §3 is
   the one next unit. §4 to §6 are the owner queue, the standing prohibitions, and how to
   find anything else. The "recent units" window is retired: it moved verbatim to
   `reference/now-archive-2026-08.md` and `git log` holds the sequence from here on.
2. **The session hook prints §1 to §3 verbatim** before HEAD, tree state and the owner
   queue, so a session sees what the product is before it sees what shipped.
3. **The launcher chain is retired.** No entry file points at a `next-session-launcher-*`
   file. They stay on disk as history for now; the one live pointer left is CLAUDE.md's
   deploy keep-list, which names a specific section and moves in its own unit.
4. **The road is the type sequence.** The roadmap carries one project type per Charter
   format, Newsletter first, each with its own deliverable set and hand off, each grounded
   by one spec page the owner approves before code. "Other project types once the video
   wedge is smooth" is struck: smooth had no test, so it never arrived.
5. **No file is written without a named reader and the moment they open it.** Before a
   session writes any document it can complete: "a ___ opens this when ___ and afterwards
   does ___ differently." If it cannot, the file is not written. A grounding file's reader
   is the agent building that unit; when the unit ships, the file leaves every entry path.
   An ADR's reader is the session about to change what it governs, found from a code
   comment; an ADR gains an addendum only when the decision changes, never as a log.

## Consequences

- Session start drops from about 49,000 tokens to NOW.md plus HANDOFF.md, and the first
  thing a session reads is the destination.
- The next units this record names but does not do, each its own commit: HANDOFF's
  10 KB harness-blindness list moves to the place the browser gets driven; CLAUDE.md
  keeps its rules and loses their incident stories to one case-law file; `research/INDEX.md`
  becomes an index (one line per entry); OPEN-QUESTIONS §C leaves the file every session
  loads; a reachability test fails any `decisions/` or `reference/` file no entry file can
  reach within two hops, and any new launcher-pattern filename; the 32 open rows of the
  2026-08-27 register and the 11 §A items go to the owner as one ballot.
- Rule 5 became executable on 2026-09-03: `apps/studio/src/app/records-reachability.test.ts`
  fails the gate for any `docs/studio` markdown file no entry file, index or code comment
  reaches within two hops, for a research entry missing from `research/INDEX.md`, for an ADR
  missing from `decisions/README.md`, and for any new launcher-pattern filename. The same
  day: answered questions left OPEN-QUESTIONS for an archive under a byte budget, the research
  index became one line per entry, the harness-blindness list left HANDOFF, and the keep-list's
  one home became CLAUDE.md's own block. Six launcher files remain, cited only by the NOW
  archive; they leave with it.

## Stated limits

The destination text is assembled, not authored by the owner; it is correct only once the
owner has read it and left it or changed it. The Newsletter-first order is this record's
recommendation on the owner's direction to move; the owner may reorder the road.
