# ADR 0099 — Per-file notes in the hand-off packet manifest

- Status: accepted
- Date: 2026-08-23
- Phase: P8 hand-off completeness, item 14 (C-083.14).
- Grounding: `reference/p8-grounding-2026-08-23.md`, item 14 — re-verified against HEAD
  before building; every file:line cited below was re-read, not carried over.
- Relates: ADR 0002 (formats/packs are DATA), ADR 0021 (the packet engine's revision
  contract), ADR 0027 (File ▸ Hand off), ADR 0086 (the packet's naming/structure pass,
  which this ADR's `PublishFile` field sits beside).

## Context

`00-START-HERE.html` — the packet's combined index page and checksum manifest
(`publishIndexHtml`, `packages/core/src/publish.ts`) — lists every file next to a
"What it is" description. That description has always come from `PublishItem.note`,
ONE string per item. Most items hold one file, so this was never a problem. Six items
hold several:

- `packaging` — one note ("Title options, thumbnail words, the description, the
  chapters, the tags and the pinned comment") repeated identically beside all SIX of
  `title-options.txt`, `thumbnail-text.txt`, `description.txt`, `chapters.txt`,
  `tags.txt` and `pinned-comment.txt`.
- `shot-list`, `on-screen-text`, `quote-cards`, `pronunciation`, `shorts` — each one
  note repeated identically beside its own CSV/HTML (or, for quote cards, TXT/HTML)
  pair.

Beside `tags.txt`, "Title options, thumbnail words, the description, the chapters, the
tags and the pinned comment" reads correctly as a description of the group but says
nothing that distinguishes tags from the other five files on the same row's neighbours.
A recipient scanning the table cannot tell `shot-list.csv` from `shot-list.html` by
their listed descriptions — only by the filename, which is exactly what the "What it
is" column exists to make unnecessary.

## What the real precedent does

**RO-Crate and BagIt** — the same two archival/interchange package standards ADR 0086
and item 3's grounding already cite (`research/archival-package-manifests-and-
multilingual-html.md`, re-read in full for this pass, verdict unchanged and re-confirmed
current) — both describe a package at the **file** level, never the group level:

- **RO-Crate**'s `ro-crate-metadata.json` gives every `File` entity in the crate its
  own `description` property; a `Dataset` (the RO-Crate name for a directory) may carry
  its own description too, but that never stands in for a member file's.
- **BagIt** (RFC 8493)'s manifest lines are one row per file (path + checksum); a
  human-readable description of what a file IS lives in the bag's accompanying
  documentation at the same per-file granularity the manifest itself uses.

The convention's own norm is a description that answers "what is THIS one file," not
"what is this group of files" — which is the direct citation behind this fix.

## Decision

Add an **optional** `note` field to `PublishFile` (`packages/core/src/publish.ts:78-93`,
the `PublishFile` interface — sits beside the existing optional `subfolder?: string`
ADR 0086 added), read by `publishIndexHtml` as `file.note ?? item.note`
(`publish.ts`, the per-row `<td>` in the manifest table). Absent falls back to today's
behaviour exactly — a recipe that never sets a per-file note renders byte-for-byte as
it did before this ADR.

Populated as **pack DATA** (ADR 0002), never hardcoded prose in core, in
`packages/packs/src/publishRecipes.ts`'s `LONG_VIDEO_PUBLISH_RECIPE`, for the six
multi-file items:

| Item | File | Note |
| --- | --- | --- |
| `packaging` | `title-options.txt` | Options for the video's title. |
| | `thumbnail-text.txt` | Words to put on the thumbnail. |
| | `description.txt` | The video's description. |
| | `chapters.txt` | Chapter timestamps and titles, ready to paste into the description. |
| | `tags.txt` | Search tags for the video. |
| | `pinned-comment.txt` | The comment to pin under the video. |
| `shot-list` | `shot-list.csv` | The shot list as a spreadsheet. |
| | `shot-list.html` | The same shot list as a page anybody can double-click. |
| `on-screen-text` | `on-screen-text.csv` | The on-screen text as a spreadsheet. |
| | `on-screen-text.html` | The same on-screen text as a page anybody can double-click. |
| `quote-cards` | `quote-cards.txt` | The quote cards as plain text, one block each. |
| | `quote-cards.html` | The same quote cards as a page anybody can double-click. |
| `pronunciation` | `pronunciation.csv` | The pronunciation guide as a spreadsheet. |
| | `pronunciation.html` | The same pronunciation guide as a page anybody can double-click. |
| `shorts` | `shorts.csv` | The shorts list as a spreadsheet. |
| | `shorts.html` | The same shorts list as a page anybody can double-click. |

Each note transcribes what the file already IS, in the studio's own established voice
— no new capability is claimed. The "as a spreadsheet" / "as a page anybody can
double-click" phrasing is not invented for this fix: it reuses wording already shipped
in two places — `DeliverablesView.tsx`'s own download buttons ("Download CSV" /
"Download a readable page") and `deliverableExports.ts`'s own head comment above the
shared table-page shell ("as a CSV a spreadsheet opens, and as a page anybody can
double-click"). The quote-cards TXT note ("plain text, one block each") likewise
transcribes `quoteCardsText`'s own doc comment ("The quote cards as a plain text
list — quote, speaker, source, one block each").

`captions` (one file), `editor-handoff` (one file), `script` (two files, but its ONE
shared note already reads as a correct two-clause sentence naming both — "The script
to read from on the day, and the same script as a document to read on a page" — not
one file's description repeated against the other), `brief`, `research` and
`comments` (each one file) are unchanged — no per-file note needed or added.

## What was considered and set aside

**A note on every file, including single-file items.** Rejected: a single-file item's
`note` already IS that file's description; duplicating it onto the file as well would
be two copies of the same string with no reader-facing difference, and would fail the
"describes files that already exist, does not invent prose" instruction for no gain.

**Translating the shared group note into per-file text mechanically** (e.g. just
prefixing the filename). Rejected: the grounding and the "don't invent" rule both call
for the note to describe what the file plainly IS — mechanical prefixing would read as
a template artifact, not a description.

## `PUBLISH_BUILDER_REVISION`

**Bumped `2026-08-23g` → `2026-08-23h`** (`packages/core/src/publish.ts`) — an eighth
same-day behaviour change, per ADR 0021 §5's letter-suffix convention. `00-START-HERE.html`
prints a distinct description for each file of the six items above; every other file in
the packet is unaffected, and a recipe that sets no `PublishFile.note` (any future
project type's own recipe, or the local fixture recipe in `readAndRecord.test.ts`)
renders identically to before.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change.** No new reserved writer-facing
  noun — a per-file note is the same kind of descriptive prose `PublishItem.note`
  already was, just scoped to one file instead of one item.
- **Patterns (`patterns.test.ts`): unaffected.** No new interactive control; the
  manifest table is the same `<table>` it already was.
- **Precedents (`precedents.test.ts`): unaffected.** `publish.ts`/`publishRecipes.ts`
  are core/pack data files, not `.tsx` UI surfaces, and no `.tsx` surface's rendered
  form changed.
- **Standing prose (`standingProse.test.ts`): unaffected.** No new unconditional
  `.w-note` paragraph; the manifest table's cells are not `.w-note` prose.
- **`studio:a11y`: green**, no rule disabled.

## Feature Register

Checked; `node tools/check-studio-feature-register.mjs` passes. No `FR-U###` row
moves — this is a data/detail fix inside an already-`shipped` capability (Hand off,
ADR 0027), not a recovery or a disposition change.

## Tests

- `packages/core/src/publish.test.ts` — the local `RECIPE` fixture's `shot-list` item
  gains a per-file `note` on `shot-list.csv` only (`shot-list.html` is left with none),
  proving both halves of the fallback in one fixture. A new test in the
  `describe('00-START-HERE.html', ...)` block, "describes each file of a multi-file
  item on its own, when the recipe sets one," asserts the CSV's own note appears and
  the HTML row still falls back to the item's shared note.
- `apps/studio/src/shared/productionPacketFoundation.test.ts` — grepped; only checks
  `artifactId`s, unaffected by the new optional field.
- `apps/studio/src/pages/editor/publish/PublishView.test.tsx` — grepped; no assertion
  reads `item.note`/`file.note` text or counts manifest rows. No change needed.

## Consequences

- A recipient scanning `00-START-HERE.html` can now tell `tags.txt` from
  `pinned-comment.txt`, and `shot-list.csv` from `shot-list.html`, by the description
  column alone, matching RO-Crate/BagIt's own per-file norm.
- The mechanism is generic and additive: any future recipe (a second project type)
  can set as many or as few `PublishFile.note`s as it wants, or none — `publish.ts`
  makes no assumption about which items are multi-file.
