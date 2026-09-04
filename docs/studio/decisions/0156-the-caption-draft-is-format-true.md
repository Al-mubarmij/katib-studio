# ADR 0156 — The caption draft is format-true too: ADR 0081's one exemption was wrong

- Status: accepted
- Date: 2026-09-03
- Found by: the Campaign build's exploration of the three core seams, which read
  `editorHandoffHtml` and saw a Captions block assembled from prose nobody speaks. It
  recorded the defect against the seam and did not fix it; this is the fix.
- Relates: ADR 0081 (format-true deliverable sets — this ADR supersedes ONE line of it,
  named below), ADR 0002 (formats and packs are DATA, never a hardcoded branch),
  ADR 0021 (the packet engine and its revision contract), ADR 0025 (the deliverables and
  the untimed caption draft), ADR 0027 (File ▸ Hand off), ADR 0106 (the per-language
  caption files), CLAUDE.md's "Feature availability is DATA per project type" rule.

## Context

ADR 0081 gated three hand-off files on whether a document's Format is spoken —
`isSpokenSurface(format)`, a read of `Format.editorSurface`, pack data. Under "What must
NOT change" it then listed what it judged format-neutral, and that list contains one
entry that is not:

> `publish.script.master`, `publish.script.sources`, all packaging fields but chapters,
> the editor handoff page, **captions**, and every `publish.internal.*` item — format-
> neutral, unaffected.

Captions are not format-neutral. A caption draft is the script split the way captions are
split — one caption per sentence, wrapped to a character limit, for words somebody will
say out loud (`packages/core/src/captions.ts:2`). A Newsletter, an Article and a Thread
are read silently; their Formats carry `tempoSource: READING_PACE_SOURCE`, not a speaking
band (`packages/packs/src/formats.ts:203`). A caption draft of them is a draft of words
nobody will ever speak.

The studio already said so in the only other place captions are offered. `shipPresets`
lists `export.captions-srt` for the two teleprompter Formats and for neither text one
(`packages/packs/src/formats.ts:106,169` against `:216,281,334`), and `exportMenuEntries`
reads that data to decide the File ▸ Export row (`packages/core/src/export.ts:933`). The
hand-off path said the opposite, so one studio gave two answers to the same question.

Four places carried it, all from the one ungated derivation:

- `editorHandoffHtml` built its Captions block from `derivedCaptions(doc, …)` with no
  Format in scope at all (`packages/core/src/deliverableExports.ts:906` before this
  change). This is the block the Campaign build reported, and it is the sharpest case:
  **every other block on that page appears only because the writer entered its data** — a
  shot row, a lower third, a quote card, a term, a marked Short — so a text Format simply
  has none of them and the page is already honest. The caption block is derived from the
  prose, so it appeared for every document, always.
- `publish.deliverables.captions` wrote `captions-untimed.txt` for every Format
  (`packages/core/src/publish.ts:480` before this change).
- The per-translation caption serializer (ADR 0106) wrote one file per language beside it.
- `publishItemHasContent`'s captions fallback offered the whole Captions item in the
  checklist and the preflight report whenever a translation carried text, whatever the
  Format.

Every Format in a job still declares the same `deliverableSetIds: ['publish.long-video']`
(ADR 0037 §3), so a Newsletter, Thread or Article derived from a video script inside a
YouTube-video project hands off under that one recipe — which is why this reached real
work today and is not a future-project-type concern.

## Decision

**The caption draft is format-true, on the same predicate and the same pack data ADR 0081
already established.** Its "captions are format-neutral" line is superseded; every other
line of ADR 0081 stands.

- `editorHandoffHtml` takes the document's `Format` (third parameter, the position
  `shortsHtml` already puts it in) and derives its Captions block only when
  `isSpokenSurface(format)`. Nothing else on the page changes.
- `publish.deliverables.captions` returns `''` unless `isSpokenSurface(format)`.
- The per-translation caption serializer returns `''` under the same gate — a translation
  of prose nobody speaks is still prose nobody speaks.
- `publishItemHasContent`'s per-translation fallback returns `false` under the same gate,
  so a text Format's captions item does not read as available and then assemble to
  nothing.
- `HandoffView.tsx` drops its own Captions section under the same gate. That page previews
  `editor-handoff.html`, and its own standing contract is that a preview disagreeing with
  the file it previews would be worse than none.

An absent or unresolved Format reads as **not spoken** — ADR 0081's "when in doubt, no",
unchanged: it is safer to omit a caption draft than to hand a text document a draft of
speech that does not exist.

`isSpokenSurface` **moved** from `publish.ts` to `types.ts`, beside the `EditorSurface`
enum it reads. `publish.ts` imports `deliverableExports.ts`, so the hand-off page's
serializer reading the predicate back from `publish.ts` would be an import cycle; moving
it keeps ONE implementation rather than a second copy. Same name, same behaviour, still
exported from `@katib/core` through `export * from './types'` — `PublishView.tsx`'s import
is untouched.

## What this does NOT change

- **The declared recipe and the declared set.** `publishRecipes.ts` and
  `publishRecipeVocab.ts` are byte-identical; the `captions` item is still declared. What
  changes is whether it carries content for a given document — the mechanism ADR 0021
  already uses to drop an empty file.
- **A Video script or Short packet.** Byte-for-byte unchanged, proven by every
  pre-existing assertion in `publish.test.ts` continuing to hold unmodified (its fixtures
  use a teleprompter Format throughout) plus explicit new assertions for that Format.
- **The Deliverables node list.** The in-app Captions node is still offered for a
  Newsletter document inside a video project — see §B20, answered 2026-09-04 by ADR 0169 and archived to
  `reference/open-questions-archive-2026-09.md`; it was left on
  purpose. Node availability is declared per PROJECT TYPE (`deliverableSpecs.ts`), not per
  Format; making it per-Format is a pack data-model addition the owner should rule on, and
  it is the same question for the Shot list and Shorts nodes. ADR 0081 set this boundary —
  it gated the packet and left the in-app nodes alone — and this ADR holds it.
- **The three core seams** `packaging.ts`, `checks.ts`, `craft.ts` — untouched; the
  Campaign build is rebuilding them.

## Honesty constraints held

- ADR 0002: the gate reads pack DATA (`Format.editorSurface`) already declared for every
  Format. No per-format list of ids anywhere in core.
- ADR 0004: nothing is scored or coloured; a file is present or absent.
- ADR 0008 (tolerant read): nothing on disk is rewritten. This changes what a NEW packet
  contains, never a stored document.
- ADR 0021: `PUBLISH_BUILDER_REVISION` bumped, because behaviour changed.

## `PUBLISH_BUILDER_REVISION`

**Bumped `2026-08-31` → `2026-09-03`.** A Newsletter, Thread or Article packet no longer
contains `captions-untimed.txt`, no per-language caption file beside it, and no Captions
block on `editor-handoff.html`. A Video script or Short packet is byte-for-byte unchanged.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change.** No new writer-facing noun — "Captions"
  keeps its one meaning and its one home; it simply stops appearing where it is not true.
- **Patterns (`patterns.test.ts`): unaffected.** No new control.
- **Precedents (`precedents.test.ts`): unaffected.** No new surface file; `HandoffView.tsx`
  keeps its existing `Precedent:` line.
- **`studio:a11y`: green**, no rule disabled.

## Feature Register

Checked; `pnpm run studio:feature-register` passes. **No `FR-U###` row moves** — a defect
fix inside an already-`shipped` capability (`FR-U059`'s Hand off), the same disposition
ADR 0081 recorded.

## Tests

- `packages/core/src/deliverableExports.test.ts` — the hand-off page carries a Captions
  block only for a spoken Format: `'prose'` and `'post-composer'` both get none and an
  absent Format gets none, while the script itself stays on the page in every case and a
  teleprompter Format's page is unchanged.
- `packages/core/src/publish.test.ts`, extending the ADR 0081 describe block — the
  caption serializer is empty for a prose Format and for `null`; the hand-off artifact
  carries no Captions heading for a prose Format and still carries one for a spoken
  Format; `publishItemHasContent` refuses the captions item for a prose Format that HAS a
  translation (the exact case the per-translation fallback used to admit); and an
  end-to-end assembly of a Newsletter document with a translation produces no file whose
  name contains "captions" while still producing `master.md`.
- `apps/studio/src/pages/editor/deliverables/DeliverablesView.test.tsx` — a new case that
  the handoff view drops the block for `'prose'` and `'post-composer'` and for an absent
  Format, with the shot and script content still present.

**One existing test needed correction**, and it is the honest kind: `'labels its captions
untimed as loudly as their own view does'` rendered the handoff view with `format={null}`,
because before this decision the page derived captions for whatever document it was
handed. It now passes the spoken Format the block belongs to. Its assertion is unchanged.

## Consequences

- A writer who repurposes a video script into a Newsletter, Thread or Article and hands it
  off gets a packet with no caption draft in it, in any language, and a hand-off page with
  no Captions block — matching what File ▸ Export has always told them about those
  Formats.
- The pattern to extend when a future Format needs a different paperwork profile is
  unchanged and now has four more users: `isSpokenSurface`, one read of one pack field.
- The remaining gap is named rather than left: §B20, since answered by ADR 0169 and archived
  to `reference/open-questions-archive-2026-09.md`.
