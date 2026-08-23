# ADR 0093 — Chapters cross-referenced into the description; a shorts position column

- Status: accepted
- Date: 2026-08-23
- Phase: Phase 8 (hand-off completeness) — two more items from
  `reference/p8-grounding-2026-08-23.md`: item 9 (C-083.5, chapters/description
  cross-reference) and item 19 (ADR 0051's deferred shorts position column, folded into
  Batch B). Re-verified against HEAD before building, per the grounding spec's own
  instruction — several file:line citations had moved since the spec was written
  (ADR 0092 landed between the spec and this build) and are re-cited fresh below.
- Relates: ADR 0024 (Packaging, the description and the chapter list), ADR 0025
  (Deliverables, the shorts list), ADR 0027 (File ▸ Hand off, the packet this ships
  into), ADR 0021 §5 (a builder's revision must track behaviour), ADR 0051 (front-time
  arithmetic — one formula, one place, and its honest `~` estimate mark), ADR 0089
  (the shot list's Start/End columns — item 19's own direct precedent), ADR 0004 (no
  fabricated precision).

## In plain terms

Two small, separate fixes to the Hand-off packet, built together because both were
grounded and cleared in the same pass and both touch the same `PUBLISH_BUILDER_REVISION`.

1. **Chapters now travel with the description.** YouTube reads a chapter list only when
   it is pasted into the video's own description — a separate `chapters.txt` file does
   nothing on its own. The studio already lets a writer click "Add the chapters" to copy
   them in by hand; this fix makes the packet's own `description.txt` carry them
   automatically at hand-off time, so a writer who forgot to click the button still
   ships a description YouTube can read as chapters.
2. **The shorts list now says when each short happens.** The shot list already gained
   this (ADR 0089); the shorts table did not. Each marked short's exported row now
   states its own estimated position on the video's running clock, the same "Appears
   at" fact the Inspector already shows the moment a writer marks it.

## Item 9 — chapters/description cross-reference (C-083.5)

**The seam, re-verified at HEAD.** `appendToDescription(description, block)`
(`packages/core/src/packaging.ts`) is the studio's one idempotent "add this block to
the description, unless it's already there" function — it already backs the "Add the
chapters" button in Packaging (`PackagingView.tsx`, calling
`appendToDescription(current.description, chapterLines(chapters))`). `chapterLines`
already produces the real YouTube chapters format: `{stamp} {label}` lines, ascending,
first line `00:00` — the exact shape `packagingProfiles.ts`'s own chapter rules already
validate (`firstStamp: '00:00'`). Nothing about the format needed inventing; it already
existed and was already tested.

**What changed.** `PUBLISH_SERIALIZERS['publish.packaging.description']`
(`packages/core/src/publish.ts`) used to return `packagingOf(document).description`
verbatim. It now reads:

```ts
'publish.packaging.description': ({ document, chapterClock, format }) => {
  const packaging = packagingOf(document)
  if (!isSpokenSurface(format)) return packaging.description
  const chapters = derivedChapters(document, chapterClock, packaging.chapterLabels)
  return appendToDescription(packaging.description, chapterLines(chapters))
},
```

**Idempotent, and the writer's own field is never touched.** `appendToDescription`'s own
`.includes()` check means a writer who already clicked "Add the chapters" sees the
packet's `description.txt` byte-identical to what they wrote — the block is already
there, so nothing is appended twice. A writer who never clicked it gets the block for
free at hand-off. Either way, the document's own live `packaging.description` field is
untouched — only the exported packet FILE gains the derived block, the same posture
`publish.packaging.chapters` already takes when it appends its own derived basis
sentence (ADR 0042) without writing back to any field the writer owns. This keeps
`packaging.ts`'s own file-header rule intact: "the writer writes all of it... offered as
text to drop in, never silently written into the writer's field" — the field stays
untouched; the packet's copy of it gains a clearly-derived, reproducible block.

**Gated on `isSpokenSurface`, exactly like the chapters file itself (C-082, ADR 0081).**
A chapter list counted at a spoken pace is meaningless for a silently-read
Newsletter/Thread/Article — such a document's `chapters.txt` is already empty
(`publish.packaging.chapters` gates on the same predicate), so its `description.txt`
now ships completely unchanged, exactly as written. Feature availability stays a
property of the FORMAT (`Format.editorSurface === 'teleprompter'`), not a hardcoded
list — the same seam ADR 0081 already established.

## Item 19 — shorts position column (ADR 0051's deferred column)

**The precedent, transcribed exactly, not reinvented.** ADR 0089 added `start`/`end`
columns to the shot list using `sectionFrontTimeSeconds`/`formatFrontTime`'s `~`
estimate stamp. A marked Short is section-level, not passage-level, so its position is
even simpler: `sectionFrontTimeSeconds(doc, section, wpm, format)` (`document.ts`) is
exactly the number the Inspector's own "Appears at" row already computes for a just-
marked Short (`InspectorTab.tsx`'s `ReelRow`) — no app-layer coverage map is needed the
way the shot list's passage-level Start/End required, because a Short's position is the
front time of the whole section it lives in, computable directly in core.

**Data: `shortColumns` gains a `position` field**, mirroring `shotColumns.start`/`.end`:

- `DeliverablesProfile.shortColumns` (`packages/packs/src/deliverableSpecs.ts`) and
  `DeliverableExportLabels.shortColumns` (`packages/core/src/deliverableExports.ts`)
  both gain `position: string`.
- `LONG_VIDEO_DELIVERABLES_PROFILE.shortColumns.position = 'Appears at'` — the studio's
  own already-shipped precedent for this exact fact (the Inspector's row), plain
  English, not the broadcast rundown's "Front time" jargon — the same reasoning
  `shotColumns.start`/`.end`'s own comment already states.
- `exportLabelsFor` (`apps/studio/.../exportLabels.ts`) needed **no code change**: it
  already passes `profile.shortColumns` straight through.

**A new `shortPosition` function, beside `shortDuration`.** Same shape, same fallback
(a section not found in the document returns the honest zero, `formatFrontTime(0)`,
rather than throwing):

```ts
export function shortPosition(
  doc: StudioDocument,
  sectionId: string,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): string {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  if (!section) return formatFrontTime(0)
  const seconds = sectionFrontTimeSeconds(doc, section, spokenWpm(doc, format, pace), format)
  return formatFrontTime(seconds)
}
```

**Where it sits: right beside Duration.** `shortsTable` (`deliverableExports.ts`) now
prints `..., duration, position, script` — the two derived-clock facts about a short
sit next to each other, one after the other, the same order the Inspector's own card
already states them in (Runtime, then "Appears at"). `shortsHtml`'s `ltrColumns` grew
from `[0, 6]` to `[0, 6, 7]` — the new `~mm:ss` stamp is a number and reads
left-to-right even inside an Arabic table, the same reason the ordinal and the duration
clock already do.

**Per-project-type gating — already correct, nothing added.** `deliverable.shorts` is
declared only where `LONG_VIDEO_DELIVERABLES_PROFILE` is, and a project type that
declares no shorts deliverable carries no `shortColumns` and therefore no position
column either — automatically, the same way ADR 0089 found the shot list already gated.

## `PUBLISH_BUILDER_REVISION`

**Bumped:** `2026-08-23e` → `2026-08-23f` (`packages/core/src/publish.ts`) — the sixth
same-day behaviour change (ADR 0021 §5: a revision must change whenever behaviour does,
even where not every writer sees the difference; one string covers both items in this
phase, per the same section's "do the packet once" rule). Two bytes changes:
`description.txt` gains the chapter block for any spoken-surface (Video script/Short)
packet whose writer had not already added it by hand (unchanged where they had, and
unchanged for a Newsletter/Thread/Article); `shorts.csv`/`.html` gain an "Appears at"
column for every packet with at least one marked Short.

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** No row needed. "Appears at" is
  already the studio's own established plain-English phrase for this fact (the
  Inspector's row); this ADR reuses it verbatim rather than claiming a second name for
  the same thing. Neither "chapters" nor "description" is newly claimed as a reserved
  UI noun — both already exist as plain, established words.
- **`patterns.test.ts` (one pattern, one implementation).** Unaffected. No interactive
  control was added, changed or removed — item 9 is a pure string-serializer change,
  item 19 is one more CSV/HTML column, the same `<th>`/`<td>` shape every existing
  column already uses.
- **`precedents.test.ts` (one surface, one named precedent).** Unaffected. Neither
  `publish.ts` nor `deliverableExports.ts` is a rendered app `.tsx` surface the
  census/exceptions table tracks; no UI file was touched.
- **`standingProse.test.ts`.** Unaffected — no new unconditional `.w-note` paragraph in
  any `.tsx` file; both changes are packet-file/export text, not app UI.
- **`studio:a11y` (jsx-a11y strict + patterns).** Green, no new exception; no UI touched.

## Feature Register

No `FR-U###` row moves. Both items complete already-shipped capabilities (Packaging's
description/chapters, ADR 0024; the shorts deliverable, ADR 0025/0030) rather than
recovering or re-dispositioning anything the register tracks.

## What was NOT built here

- **Item 1–4, 6 (already shipped by ADR 0092), 8 (already shipped), 10–18** of the
  grounding spec's remaining P8 items — out of this unit's scope, unaffected, still
  sequenced per `roadmap.md`.
- **No change to `PublishView.tsx` or `publishRecipes.ts`** — this unit's footprint is
  exactly `packaging.ts` (unchanged; the seam it already offered was sufficient),
  `deliverableSpecs.ts`, `deliverableExports.ts`, `publish.ts` (the description
  serializer plus the revision bump/comment), and their tests.
