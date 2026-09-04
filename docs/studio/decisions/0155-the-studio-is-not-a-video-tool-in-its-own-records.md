# ADR 0155 — The studio is not a video tool in its own records

- **Status:** Accepted
- **Date:** 2026-09-03
- **Authority:** owner, 2026-09-03: correct the documents and user-facing strings that
  frame the studio as a platform for YouTube video creators. The correction is structural,
  not cosmetic — the studio is a writing studio and the YouTube long video is one project
  type inside it — so the framing is rewritten rather than word-swapped, and genuinely
  video-specific passages stay but say which project type they describe.
- **Supersedes:** the "distinctive bet" paragraph of
  [`../product/CHARTER.md`](../product/CHARTER.md), per that file's own rule that it changes
  only by an ADR that supersedes a line in it.
- **Reader:** the session about to write a sentence that says what Katib Studio is, in any
  record or any writer-facing string. Read this first, then write the sentence against
  NOW.md §1.

## What was found

ADR 0154 put the destination at the top of NOW.md on 2026-09-02, and NOW.md, HANDOFF.md,
`roadmap.md`, both READMEs and every page under `apps/web` were brought in line with it.
A grep of the live tree on 2026-09-03 found five places that were not, and one of them is
the file every session reads first:

| Where | What it said |
|---|---|
| `CLAUDE.md:22` | "Katib Studio is for a BROAD audience of video creators" |
| `product/CHARTER.md:7` | the studio's "distinctive bet" named a package that is entirely a video shoot's — shot and asset lists, chapters, reel specs — with no statement that a package belongs to a project type |
| `OVERVIEW.md:9` | "a writing tool for people who make video content (currently built around YouTube), and it also supports newsletters, social threads, and articles" |
| `apps/studio/src/pages/help/helpContent.ts:107` | the first sentence a writer reads in Help: "Katib Studio is a writing studio for video scripts" |
| `the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md:122` | "not the studio's video-creator audience", used to rule a whole field out |

The Charter's line 5 has said "general, multi-format creative writing studio" since
2026-08-12. The line under it undid that, and the four other files inherited the undoing.
`CLAUDE.md` is the mechanism: a session reads it before anything else, so a sentence there
naming the audience "video creators" re-injects the framing into every session, which is
why this is a cause and the other four are instances.

## Decision

1. **A record says what the studio is by naming the writing, not the video.** The studio is
   a bilingual, multi-format writing studio; the YouTube long video is the first project
   type and the proof, never the product (NOW.md §1).
2. **A package belongs to a project type, not to the studio.** The Charter's bet is the
   bridge from the writing to whatever the writing has to become. Each type derives its
   own package in its own terms; the long video's is a video production's, and the four
   formats that borrow it today are the gap ADR 0154 measured, not the design.
3. **A genuinely video-specific passage stays and says so.** Help's five-stage pipeline,
   its Packaging and Deliverables pages and OVERVIEW's feature list all describe the one
   built type. They are not neutralised — they are labelled, once, where a reader meets
   them, so nothing reads as the studio's universal shape.
4. **The audience noun is "writers".** "Video creators" names one type's users as if they
   were the whole audience, so a feature judged against what a video creator needs is
   judged against the wrong standard.

## Consequences

- The Charter now carries two paragraphs where it carried one: the bet, and the statement
  that each project type has its own package. That second paragraph is what a road row has
  to satisfy when its type lands.
- Help gains one sentence on Getting started and one on the pipeline page saying which
  project type the concrete pages describe. No page was removed and no video detail was
  softened.
- The copy-deck work (roadmap row 0) inherits a Charter that already says a copy deck's
  package is a copy deck's, so it does not have to argue for that from scratch.
- Not covered, deliberately: `decisions/` is append-only, so earlier ADRs keep their own
  words; `reference/`, `research/` and `the-studio-tomorrow/research-raw/` are dated
  evidence and are not rewritten; `packages/packs` and `vocabulary.test.ts` carry the video
  type's own data, which is correct as data and is another unit's ground.

## Stated limit

Written, not executable. No guard detects a sentence that calls the studio a video tool —
`vocabulary.test.ts` governs reserved words, not framing. This ADR's hold is that
`CLAUDE.md` now states the audience correctly in the file every session reads first, and
that NOW.md §1 is printed by the session hook before any work starts.
