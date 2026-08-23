# ADR 0105 — the packet index states each spoken document's runtime, and an empty shot list is omitted

- Status: accepted
- Date: 2026-08-23
- Builds on: ADR 0021 (packet engine), ADR 0027 (Hand off), ADR 0042 (one honest pace basis), ADR 0058 (per-passage shot rows), ADR 0086 (packet naming), ADR 0101/0104 (packet localization). Closes P8 item 8 (C-083, owner-decided) and P8 item 18 (B11).

## Context

Two remaining Phase-8 hand-off-packet items, both verified still open at HEAD `31bc65a`
(the other P8 serializer items — 6, 9, 10, 11, 13, 14, 19 — already shipped in earlier
ADRs and were left untouched).

- **Item 8 (C-083)** was owner-decided 2026-08-21 (`OPEN-QUESTIONS.md` §A6): the package
  index page states the **runtime line only** — no roles, no keywords, no verbatim
  promise. It was decided-pending-build; `publishIndexHtml` rendered no runtime.
- **Item 18 (B11)** was a real defect: the shot-list CSV/HTML serializers gated on
  `isSpokenSurface(format) && document.sections.length > 0`. Since the shot list became
  per-marked-passage (ADR 0058), a real Video-script with sections but **zero marked shot
  rows** still shipped a headed, row-less CSV — the empty-file ambiguity every other list
  deliverable already avoids.

## Decision

### 1. The index states each SPOKEN document's own estimated runtime

`PublishPart` and `PublishIndexPart` gain an optional `runtimeSeconds?: number`. It is
computed **by the caller** (`PublishView.tsx`, which has each chosen document, its format
and the pace) from `documentPlayableRuntimeMinutes(doc, chapterClock.speakingWpm, format)`
— the **same speaking clock the chapters file uses** — so the index runtime and the
chapters times can never disagree (ADR 0042's honesty rule). It is set only for a spoken
document (`isSpokenSurface`); a silently-read Format and the job block carry none.

`publishIndexHtml` renders it as one line inside the document's own block, through a new
localizable chrome field `index.runtimeTemplate` (`{runtime}`), with the figure formatted
by the studio's own `formatSeconds` (m:ss) and its digits localized the same way the
"Made from … on {date}" count and date already are. English: *"This script runs about
{runtime}."* — an honest **"about"** estimate (ADR 0004), never false precision. The Arabic
template is a **first-pass MSA string, NOT native-speaker-verified** (same flag as all of
ADR 0101/0102's Arabic — the owner is the native speaker; `runtimeTemplate` is listed in the
same catalog needing verification).

`isSpokenSurface` is now `export`ed from `@katib/core` for the caller's use.

### 2. The shot list omits an empty file rather than shipping one headed and row-less

The two shot-list serializers now gate on
`isSpokenSurface(format) && shotListRows(document, deliverablesOf(document)).length > 0`
— real ROWS, not merely sections — the same way `hasScreenNotes`/`hasShorts`/`hasTerms`
gate their own siblings. A video script with sections but no marked passages omits the
shot-list files entirely (fork (a), the grounding's recommended and consistent choice).
`shotListRows` is now imported into `publish.ts`. B11 is closed.

## Consequences

- **`PUBLISH_BUILDER_REVISION` `2026-08-23k` → `2026-08-23l`.** Item 1 changes the ENGLISH
  index bytes (it adds a runtime line for a spoken document) — this is not an Arabic-only
  change; `publish.test.ts` was extended accordingly. Item 2 changes which files ship for a
  shot-row-less script, in both languages. The pre-existing bare-vs-explicit-English
  index equality test is unchanged and still passes (both sides gain the line identically).
- **Tests:** +5 in `publish.test.ts` — the runtime line renders from the seconds handed
  (English and localized-digit Arabic), a part with no `runtimeSeconds` renders no line,
  and an empty shot list is omitted while a real one still ships. Core 1077 → 1082.
- **No guard-table change:** packet-content HTML/CSV, not app UI — no vocabulary, pattern,
  precedent or standing-prose row applies. No `FR-U###` row moved.
- **Honesty by construction:** because the runtime uses `chapterClock.speakingWpm` — the
  same clock `derivedChapters` reads — the index runtime and the chapters times are the
  same measurement; there is no second computation that could drift (ADR 0042).

## Owner-verification flag

`index.runtimeTemplate`'s Arabic value (`packages/packs/src/publishChrome.ts`,
`'يبلغ زمن تشغيل هذا النص نحو {runtime}.'`) is a first-pass MSA translation and needs
native-speaker verification, together with the rest of the Arabic packet chrome.

## Alternatives considered

- **State the runtime with its full pace-basis sentence** (as `chapters.txt` does). Not
  taken: the basis already lives in `chapters.txt` in the same packet, and C-083's decision
  was "the runtime line only." The "about" qualifier carries the ADR-0004 honesty on its own.
- **Keep the headed-empty shot-list CSV but state "empty by design" inside it** (fork (b)).
  Not taken: omission matches every sibling list and is the less surprising outcome.
