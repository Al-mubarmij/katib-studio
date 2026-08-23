# ADR 0092 — Hand-off packet defect fixes: quote doubling, lower-third/CSV header, caption header, human date

- Status: accepted
- Date: 2026-08-23
- Phase: Phase 8 (hand-off completeness) — a defect-fix unit, not a feature phase, drawn
  from `reference/p8-grounding-2026-08-23.md` items 6, 10, 11 and 13. The larger P8
  features (per-recipient packages, per-file notes, per-language captions, chapters
  cross-reference, the shorts position column) are **not** touched here — they stay
  sequenced, unbuilt, per the grounding spec's own build-order notes.
- Relates: `deliverableExports.ts` (ADR 0025's handoff exports), `publish.ts` (ADR 0027's
  packet), C-081 and C-083.7/.11/.13 (`FIX-PHASES.md`), ADR 0021 §5 (revision tracking).

## Context

`reference/p8-grounding-2026-08-23.md` re-verified 17 open P8 items against HEAD. Four of
them were confirmed as plain, root-fixable defects in already-shipped serializers, with
no new UI surface and no fork left for the owner to decide (item 11 had a fork, but the
spec named a clear recommendation):

1. **Item 10 (C-083.7).** `quoteCardsText` (`deliverableExports.ts`) unconditionally
   wrapped a quote card's text in curly quotes, even when the writer had already typed
   their own quote marks around it — producing a doubled result
   (`“"like this"”`).
2. **Item 6 (C-081), two of its three sub-defects.** `handoffSectionHtml`'s lower-third
   loop printed a cue line for every lower third regardless of content, so a lower third
   with no Name and no Role typed yet came out as an empty
   `LOWER THIRD —  — ` line. Separately, `onScreenTextTable`'s CSV/HTML header called the
   anchored passage column "Script line" — read as a claim about the whole script, not
   the one line this row is pinned to. (The third sub-defect, the anchor-state column,
   was re-verified CORRECT — it already varies row by row — and is untouched.)
3. **Item 11 (C-083.11).** `captionFile`'s four-line header (title, two pack-supplied
   notes, "Delete these first lines before uploading.") is always English, even for a
   translation's own per-language caption file, with nothing marking the block as
   instructions rather than caption content to a reader who does not read English.
4. **Item 13 (C-083.13).** `publishIndexHtml`'s "Made from… on {date}." sentence printed
   `options.generatedAt` — a raw `new Date().toISOString()` string
   (`2026-08-23T14:07:00.000Z`) — straight into a page a human reads. C-067 already
   named this defect class elsewhere in the app; the studio has its own in-house
   `toLocaleString()` pattern (`InspectorTab.tsx`'s `formatDate`) that nowhere else in
   the packet had been reused.

## Decision

Fix each at the root, inside the already-shipped serializer that produces it — no new
data model, no new UI control, no new writer-facing noun.

**1. Quote doubling (item 10).** Added `isAlreadyQuoted(text)` beside `quoteCardsText`:
true when the trimmed text starts AND ends with a recognized quote character (straight
`"`/`'` or curly `"`/`"`/`'`/`'`). `quoteCardsText` now wraps in curly quotes only when
`isAlreadyQuoted` is false; otherwise it prints the writer's own trimmed text unchanged.
`quoteCardsHtml` was already unaffected — it never wraps the cell text in literal quote
marks, so it had no defect to fix.

**2a. Unconditional lower third (item 6, sub-defect 1).** `handoffSectionHtml`'s
lower-third loop now skips a note whose `primary` and `secondary` are both blank
(`if (!(note.primary.trim() || note.secondary.trim())) continue`) — the same gate the
shot-facts table two lines above it already uses for the same reason.

**2b. CSV/HTML header wording (item 6, sub-defect 2).** `onScreenTextTable`'s header
changed `'Script line'` → `'Anchored line'`. This is a code-level literal, not pack data
(`words.primaryLabel`/`secondaryLabel` are pack data; the column's own header strings are
not), so the fix is a plain string edit with no data-shape change.

**3. Caption header language (item 11).** The grounding spec presented a fork — translate
the four header strings per language, or keep English and sharpen the "this is
instructions, not content" framing — and recommended the second, since the studio has no
per-language UI locale today (`OPEN-QUESTIONS.md` §B8) and translating four strings per
pack language is its own, separate, unbuilt feature. Implemented the recommendation:
`captionFile`'s header gains a `[INSTRUCTIONS]` line, a bracketed, language-neutral
marker in the same family as a bracketed cue like `[MUSIC]` in captioning convention —
legible as "this is meta, not content" before a single English word is read. The two
pack-supplied sentences (`labels.captions.untimedNote`/`.handoffNote`) are untouched, in
either wording or language, because they are pack data and this fix does not touch pack
data; the one remaining code-owned literal line was shortened from "Delete these first
lines before uploading." to "Delete before uploading."

**4. Raw ISO timestamp (item 13).** Added `publishGeneratedAtDisplay(generatedAt)` in
`publish.ts`, right beside `PublishIndexOptions`: parses the ISO string and formats it
with the exact same `toLocaleString([], { month: 'short', day: 'numeric', hour:
'numeric', minute: '2-digit' })` call `InspectorTab.tsx`'s `formatDate` already uses,
falling back to the raw string only if the date fails to parse (never possible in
practice — the studio only ever produces `generatedAt` via
`new Date().toISOString()`). `publishIndexHtml`'s "Made from…" sentence now reads
`escapeHtml(publishGeneratedAtDisplay(options.generatedAt))` instead of
`escapeHtml(options.generatedAt)`. **Display only** — `publishArchive`'s own
`zipArchive(entries, options.generatedAt)` call, the ZIP's internal timestamp, is
untouched and keeps receiving the raw ISO string; it is a different, unrelated clock
from the one sentence a human reads on the index page.

## `PUBLISH_BUILDER_REVISION`

All four fixes change packet bytes for some inputs (a quote already carrying its own
marks; a lower third with no Name/Role typed; every on-screen-text export; every caption
file; every index page). One revision bump covers the whole unit, per ADR 0021 §5's "one
new revision string covers the whole change, do not bump per item":

**`'2026-08-23d'` → `'2026-08-23e'`** — the fifth same-day suffix, following the
established pattern in the comment block above the constant (`publish.ts`).

## What did not change

- Item 6's third sub-defect (the anchor-state column) — re-verified correct, no fix
  needed.
- Fork for item 11 was resolved as recommended (marker, not translation) — nothing left
  open for the owner here.
- No pack data changed. `deliverableSpecs.ts`, `publishRecipes.ts` and `PublishView.tsx`
  were not touched — this unit's footprint is exactly `deliverableExports.ts`,
  `publish.ts` (only the item-13 display line and the revision bump/comment), and their
  tests.
- The larger P8 items (2–4, 7 already shipped, 8–9, 12, 14–19) are unaffected and remain
  sequenced per `roadmap.md`.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change needed.** No new writer-facing reserved
  noun. `[INSTRUCTIONS]` and "Anchored line" are plain packet-file text, not a Format,
  lens or UI concept name.
- **Patterns (`patterns.test.ts`): unaffected.** No interactive control was added,
  changed or removed — every fix is inside a pure string/HTML serializer.
- **Precedents (`precedents.test.ts`): unaffected.** Neither `deliverableExports.ts` nor
  `publish.ts` is a rendered app surface the census/exceptions table tracks (it tracks
  `.tsx` UI files); no change needed.
- **`standingProse.test.ts`: unaffected** — it scans `pages/**/*.tsx` for unconditional
  `.w-note` paragraphs; nothing here touches that surface.
- **`studio:a11y`: green**, no rule disabled.

## Tests

- `deliverableExports.test.ts`: a new test confirms `quoteCardsText` does not double
  straight OR curly quote marks the writer already typed, and that ordinary unquoted text
  still gets the studio's own curly wrap; the on-screen-text CSV header test updated to
  expect `"Anchored line"`; a new test confirms `editorHandoffHtml` renders no `.cue`
  element and no `LOWER THIRD` text for a lower third with a blank Name and Role, and does
  render one once either is set; a new test confirms the caption header carries
  `[INSTRUCTIONS]` as its own line, immediately after the title line.
- `publish.test.ts`: a new test confirms the index page's "Made from…" sentence does not
  contain the raw ISO `generatedAt` string, and does contain the same
  `toLocaleString([], {...})` output computed independently in the test (so the assertion
  does not hard-code one timezone's answer).

## Consequences

- A quote card whose writer-typed text already carried quote marks now hands off cleanly,
  without a doubled, mixed straight/curly result.
- An unmarked lower third no longer produces a hollow cue line in the editor handoff page.
- The on-screen-text export's header reads as what the column actually is: the one
  anchored line each row is pinned to.
- A non-English-reading recipient of a translation's caption file can now tell the header
  block is instructions before reading a word of it.
- The hand-off packet's front page states when it was made in a date a human reads, not a
  machine timestamp — consistent with how every other date in the app is already shown.
- `PUBLISH_BUILDER_REVISION` moved `2026-08-23d` → `2026-08-23e`: any hand-off packet
  rebuilt after this change will differ in bytes from one built before it, for the cases
  named above.
