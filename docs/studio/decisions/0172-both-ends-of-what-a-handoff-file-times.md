# ADR 0172 — Both ends of what a hand-off file times

- **Status:** Accepted
- **Date:** 2026-09-03
- **Authority:** owner report, 2026-09-03: "not all the hand-off files where things need
  a start and end time have it; only the Shorts have that." Verified below and found
  literally true of the packet. Decisions from the corpus and from the code at HEAD, open
  to owner override.
- **Grounding:** [`research/editorial-time-models-and-markers.md`](../research/editorial-time-models-and-markers.md)
  (checked 2026-08-23) — the instant/interval distinction and its rule, already bought and
  reused here rather than re-searched. Also
  [`research/timing-runtime-and-position.md`](../research/timing-runtime-and-position.md),
  [`research/on-screen-text-and-quote-graphics.md`](../research/on-screen-text-and-quote-graphics.md)
  (the 3–7 second on-screen window), and
  [`reference/time-model-grounding-2026-08-23.md`](../reference/time-model-grounding-2026-08-23.md).
  Supersedes nothing; it finishes ADR 0078 and ADR 0089 in the files the writer sends.

## What the writer actually got, per deliverable

Read off the code at `990970d`, not from the records.

| File | Before |
|---|---|
| `shot-list.csv` / `.html` | Start and End **columns present and empty in every packet** |
| `on-screen-text.csv` / `.html` | no time at all |
| `quote-cards.txt` / `.html` | no time at all |
| `editor-handoff.html` | no time at all, anywhere on the page |
| `shorts.csv` / `.html` | "Appears at" and "Estimated duration" — the only stamps in the packet |
| `chapters.txt`, `description.txt` | chapter starts |
| `captions-untimed.txt` | none, stated in its own body |
| `teleprompter.txt`, `script.md`, `script-with-sources.md`, `pronunciation.*`, `title-options.txt`, `thumbnail-text.txt`, `tags.txt`, `pinned-comment.txt`, `teaser-post.txt`, `brief.txt`, `research.txt`, `comments.*` | none, and none is expected |

The owner's report was exact. Only the Shorts file carried a time an editor could act on.

## Why — one cause, not three

`shotListCsv`/`shotListHtml` take a coverage map and print blank cells without one
(`packages/core/src/deliverableExports.ts`). The Deliverables node's own download buttons
passed one. **The packet passed `undefined`** — `publish.ts`'s two shot-list serializers,
literally `shotListCsv(document, labels, undefined, language)`.

Not an oversight. The deriver — `shotCoverage`, `graphicOverlays`, `sectionWindows`,
`spanWithinSection`, `previewChapters` — lived in
`apps/studio/src/pages/editor/preview.ts`, a lens module. The packet is assembled in
`packages/core/src/publish.ts`, and core cannot import upward from the app. So the one
caller that could reach the arithmetic (a React view) filled the columns, and the one that
could not (the packet) shipped them empty. The other four files were never given the
columns at all, even though `graphicOverlays` had been computing an honest window for a
lower third and a quote card since ADR 0078.

The fix is the seam, not the call sites: **the deriver moves to core**
(`packages/core/src/derivedSpans.ts`), unchanged, and `preview.ts` re-exports it. One
formula, one place (ADR 0051) — the place is now reachable from both ends.

## The ruling, per deliverable

The rule is the corpus entry's, not this ADR's invention: a **point** is a bare second; an
**interval** is `{ start, duration }` with a **derived** end, and the end's source is either
DERIVED from the thing's own extent or AUTHORED where the standard expects a human out.
"Runs until the next one" is legitimate only where the domain partitions the whole clock.

**Carries a start and an end, wired to the same clock:**

- **The shot list.** An interval, end DERIVED: a shot covers exactly the spoken time of the
  words it is anchored to (ADR 0078 §4c). The columns were already there; they are now
  filled in the packet.
- **On-screen text (lower thirds).** An interval, start DERIVED from the anchor's front
  time, end AUTHORED — the writer's own `holdSeconds` or the pack's
  `defaultGraphicHoldSeconds`, clamped to the section. Never a words-based duration: how
  long a name card stays up is a design choice, and the trade's bounded CG window is 3–7
  seconds. **New columns.**
- **Quote cards.** The same shape, in the text list as two labelled lines and in the page as
  two columns. **New.**
- **Marked Shorts.** An interval whose extent is a whole section. It already stated its
  start and its duration, which is the standard `{start, duration}` shape — but a person
  reading a spreadsheet should not add them up by hand, so the derived out is printed.
  **New "Ends at" column.**
- **`editor-handoff.html`.** The page an editor actually opens carries the same stamps
  beside each shot's facts table, each lower-third cue, each quote card, and each Short.
  **New.**

**Carries a start only, and that is correct:**

- **Chapters** (`chapters.txt`, and the chapter lines appended to `description.txt`).
  Chapters partition the whole runtime with no gaps, which is the one domain where a
  succession model is right — and it is what YouTube and every podcast player consume.
  Unchanged.

**Carries no time, and says so:**

- **The caption draft.** Every professional subtitle format carries an end, and this one
  cannot: there is no recorded audio to time it against, so a stamp here would be a
  fabrication (ADR 0004). It states that in its own body, and keeps doing so.

**Carries no time, and needs no sentence about it:** the script files, the packaging text,
the pronunciation guide, the teaser, the brief and the working notes. None of them is a
timed artifact in any precedent, and writing "this file has no timecodes" on a glossary is
the kind of unrequested explanation
[`reference/ai-writing-signs.md`](../reference/ai-writing-signs.md) rules out. The one file
a reader genuinely expects timecodes in is the caption draft, and that one speaks.

## Two rules the files now follow

**No clock, no columns.** A silently-read Format has no running time to place a graphic on,
so `spansFor` (`publish.ts`) hands the serializers nothing for a Newsletter, a Thread or an
Article, and the Start/End columns are absent rather than empty — the same gate ADR 0081
already put on the chapter list and the teleprompter file. It is also what makes the
default path byte-identical for any caller that never had a clock.

**A clock but no position says so.** A row whose anchor no longer matches the writing prints
`detached` in both cells, the same word the anchor column beside it already prints, rather
than going blank. An empty cell in a timed table reads as "zero" or as a bug; that shape is
exactly the defect this ADR closes, and it is not worth reintroducing one row at a time.

## What is honest about the numbers

Every stamp carries `formatFrontTime`'s leading `~`. These are estimates over an estimated
speaking pace, and they get rougher the further into a script they sit (ADR 0004, ADR 0051
§3). Nothing here is a measurement of a recording that does not exist yet, and the packet
never claims otherwise.

## Honest limits

- **The Shorts file says "Appears at" and "Ends at" where the other four say "Start" and
  "End".** One meaning, two labels. "Appears at" is the studio's own shipped phrase for a
  Short's position (`InspectorTab.tsx`, `ReelsLens.tsx`, and `deliverableSpecs.ts`'s own
  reasoning), and pairing it with a bare "End" reads as two grammars in one row. Renaming it
  to "Start" is a writer-facing rename, which needs broader-than-one-user evidence
  (ADR 0039 D8); this unit does not have it. Queued in OPEN-QUESTIONS §A.
- **The shorts list is still not gated on a spoken surface.** `hasShorts` is its only gate,
  so a marked section in a silently-read Format would print a position and an end at a
  reading pace. That is ADR 0093's shape, inherited here rather than introduced; the new
  column sits beside the old one and does not widen the exposure. It belongs to the same
  sweep as the Runtime-target leak already recorded in ADR 0158's limits.
- **The in-app Hand off VIEW still shows no times**, only the file does
  (`HandoffView.tsx`). The view has always been the shorter read; this ADR did not widen to
  it, and it is the obvious next unit if the owner wants the two identical.
- **`contextFor` builds one `chapterClock` from the ACTIVE document and applies it to every
  document in a multi-document hand-off** (`PublishView.tsx`). Held silence therefore reads
  off the wrong document for the others. Pre-existing, unrelated to this change, recorded
  here because this pass is the first to read that clock for four more files.
- **The Word export renders none of this** — it writes the manuscript only, by decision
  (ADR 0143). Nothing to wire.
