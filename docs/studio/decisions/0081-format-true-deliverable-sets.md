# ADR 0081 — Format-true deliverable sets: text documents stop receiving shoot paperwork

- **Status:** accepted. One line is superseded: **ADR 0156** (2026-09-03) found the caption draft is format-true too, so captions leave this ADR's format-neutral list. Everything else stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- Date: 2026-08-23
- Phase: P8 item 7 (C-082), pulled forward standalone — the single biggest real defect
  the whole P8 grounding pass found. Not the rest of P8; the other items stay sequenced.
- Grounding: `docs/_archive/2026-09-11/p8-grounding-2026-08-22.md`, archived 2026-09-11 (its 2026-08-23 twin is current), item 7 ("C-082 — format-true
  deliverable sets"). Also closes item 5 of the same document as a stated side effect
  (the literal "Untitled section" residual in a derived Thread's shot list/chapters).
- Relates: ADR 0002 (formats/packs are DATA, never a hardcoded branch), ADR 0021 (the
  recipient-neutral packet engine and its revision contract), ADR 0027 (File ▸ Hand
  off), ADR 0037 §3 (one job hands off under ONE recipe — every Format in it declares
  the SAME `deliverableSetIds`), ADR 0023 (`Format.editorSurface`), CLAUDE.md's
  "Feature availability is DATA per project type" working rule, of which this is the
  worked example.

## Context

Every first-party Format — `format.long-video`, `format.short-video`, `format.newsletter`,
`format.thread`, `format.article` — declares the identical `deliverableSetIds:
['publish.long-video']` (ADR 0037 §3 requires this: a job hands off under one recipe, so
every Format a job may hold has to vouch for it). That is correct and unchanged by this
ADR. The defect was one level down: **which files inside that one recipe actually carry
content was never gated on anything but the document's own data**, and three of those
files are meaningless for a document that is never spoken aloud or shot on camera:

- `publish.script.teleprompter` runs `toAutocue(document)` over ANY document's sections.
  `toAutocue` produces one-thought-per-line cueing meant to be read off a prompter — a
  Newsletter, Thread or Article is never read aloud.
- `publish.packaging.chapters` derives chapter timestamps at a SPOKEN pace
  (`chapterClock.speakingWpm`). Newsletter/Thread/Article all declare
  `tempoSource: READING_PACE_SOURCE` (a silent-reading proxy), not a speaking rate — a
  spoken-pace chapter clock for a piece nobody reads aloud is not a real fact.
- `publish.deliverables.shot-list-csv`/`-html` ship whenever `document.sections.length >
  0` — true of every document. A shot list names camera coverage a text document has no
  camera for.

So a plain-text document's hand-off packet wrongly carried a teleprompter script, a
spoken chapter clock and a shot list — exactly the "feature availability is data per
project type" failure CLAUDE.md's working rule names, because these three artifacts were
wired to every Format rather than declared for the ones they actually describe.

By contrast, the grounding pass confirmed four artifacts were **already correctly
gated** and needed no fix: `on-screen-text`, `quote-cards`, `pronunciation` and `shorts`
are all gated on the document's own `ScreenNote`/`Term`/marked-section data, which a
Newsletter/Thread/Article document never has (those records are captured through
video-format-specific canvas controls) — so `hasScreenNotes`/`hasTerms`/`hasShorts`
already return `false` for them. `publish.script.master` (the plain-Markdown manuscript)
is format-neutral and correctly universal — every document gets its own text back,
video or not.

## The discriminator

`Format.editorSurface` — already-shipped pack data (`packages/core/src/types.ts:108`,
set on every Format in `packages/packs/src/formats.ts`) naming which core editor surface
a document of that Format mounts: `'teleprompter'` for the Video script and the Short,
`'prose'` for the Newsletter and the Article, `'post-composer'` for the Thread. This is
exactly the "spoken, teleprompter-read content" test the three defective artifacts need,
and it already exists on every Format record — so this is a **zero-new-fields** fix.

Two forks were on the table (the grounding's own §7 "Forks summary"):

- **(a) Gate directly on `context.format.editorSurface === 'teleprompter'`** inside the
  four affected serializers. Zero new pack fields.
- **(b) A new `PublishItem.formats?: readonly string[]`** field naming which Format
  families an item applies to, declared per-item in `publishRecipes.ts`.

**(a) is what shipped.** `editorSurface` already IS the "does this Format's writing get
read aloud" fact — declaring a second, parallel field that says the same thing per item
would be two data seams answering one question, and CLAUDE.md's own rule is to gate a
capability on "the real condition" once it exists, not to invent a second one beside it.
`PublishContext.format` was already threaded into these exact serializers (for
`paceBasis`, ADR 0042 §3) precisely because core needs to read Format facts here — this
is not a new core→pack coupling, it is the same one already in use.

Fork (b), a per-item Format allowlist, would in effect be re-deriving `editorSurface`
one item at a time and keeping the two in sync by hand — worse, not better, the moment
a sixth Format arrives with its own surface.

**A third option was explicitly rejected, per the grounding**: splitting `publish.long-
video` into two recipes (a full one, a lighter text-derivative one). This breaks ADR
0037 §3's invariant directly — every Format in a job must declare the identical
`deliverableSetIds`, checked by `publishPreflight`'s `registry.definition-not-declared`
refusal (`publish.ts:966`). Nothing here forks the recipe; every fix below filters
FILES inside the one recipe, exactly as `hasScreenNotes`/`hasTerms`/`hasShorts` already
do for their four artifacts.

## Decision

Add one predicate, `isSpokenSurface(format)`, beside the file's existing `hasScreenNotes`/
`hasTerms`/`hasShorts` emptiness predicates (`packages/core/src/publish.ts`):

```ts
function isSpokenSurface(format: Format | null | undefined): boolean {
  return format?.editorSurface === 'teleprompter'
}
```

Gate the three defective serializers on it:

- `publish.script.teleprompter` — returns `''` unless `isSpokenSurface(format)`.
  `publish.script.master` (the neutral manuscript, two lines below) is untouched, so the
  `script` item never goes fully empty for a text document — the SAME "a half-empty item
  costs the writer only its empty half" mechanism the packet engine already guarantees
  (`publish.test.ts`, pre-existing).
- `publish.packaging.chapters` — returns `''` unless `isSpokenSurface(format)`, before
  deriving anything. The `packaging` item's other five files (titles, thumbnail text,
  description, tags, pinned comment) are unaffected.
- `publish.deliverables.shot-list-csv`/`-html` — now `isSpokenSurface(format) &&
  document.sections.length > 0` (stacking on, not replacing, the pre-existing section
  gate — that gate's own fate is a separate, later decision, B11/item 18 of the same
  grounding document, not this one). Both files of the `shot-list` item go empty
  together for a text document, so the whole item disappears from the packet, exactly
  as `on-screen-text`/`quote-cards`/`pronunciation`/`shorts` already do when their own
  data is absent.

An absent/unresolved Format (`format` is `null`) reads as **not spoken** — the same
"when in doubt, no" posture the three pre-existing predicates already take. It is safer
for an unresolved Format to omit a video artifact than to hand a text document paperwork
for a shoot that was never established to be one.

**Nothing about the declared recipe or the declared set changes.** Every Format still
declares `deliverableSetIds: ['publish.long-video']`; `publishSetDefinition` still lists
all recipe artifact ids; `PublishItem`/`PublishRecipe`/`publishRecipes.ts` are
byte-identical. What changed is which of those already-declared files actually produce
content for a given document — precisely the mechanism `buildPublishRegistry` already
uses to drop an empty file rather than write a zero-byte one (ADR 0021).

## What this closes as a side effect

**P8 grounding item 5** (the literal `'Untitled section'` residual in `shot-list.html`
and chapter labels) was traced to a **derived Thread document's seeded-but-unrenamed
first section** — a document that, after this ADR, no longer receives a shot list or a
chapters file at all, since a Thread's `editorSurface` is `'post-composer'`, not
`'teleprompter'`. The specific sighting the QA evidence named
(`production-run-2026-08-18-package-qa.md`) cannot recur. A genuine residual for an
unrenamed section in a real Video-script/Short's own shot list is a separate, narrower
question the grounding explicitly left open (its own fork (a)/(b)) — untouched here.

## What must NOT change

- The one-recipe-per-job invariant (ADR 0037 §3) — untouched.
- `on-screen-text`, `quote-cards`, `pronunciation`, `shorts` — already correctly gated
  on their own data; not touched.
- `publish.script.master`, `publish.script.sources`, all packaging fields but chapters,
  the editor handoff page, captions, and every `publish.internal.*` item — format-
  neutral, unaffected.
- B11 (the `document.sections.length > 0` gate for an unmarked VIDEO script's own shot
  list) — a separate, later decision; this ADR only adds the surface gate on top of it.

## Honesty constraints held

- ADR 0002: the gate reads pack DATA (`Format.editorSurface`) already declared for
  every Format; no per-format list is hardcoded in core.
- ADR 0021: `PUBLISH_BUILDER_REVISION` bumped (see below) because behaviour changed.
- ADR 0008 (tolerant read): nothing on disk is rewritten. This changes what a NEW
  hand-off packet contains, never a stored document.

## `PUBLISH_BUILDER_REVISION`

**Bumped `2026-08-23` → `2026-08-23b`** (`packages/core/src/publish.ts`) — a second
same-day behaviour change, per ADR 0021 §5's letter-suffix convention (the first change
today was A4/ADR 0077's cut of the Material fields). A Newsletter/Thread/Article
document's packet no longer contains `teleprompter.txt`, no longer states chapter times
in `chapters.txt`, and no longer contains `shot-list.csv`/`.html` at all. A Video
script/Short document's packet is **byte-for-byte unchanged** — proven by
`publish.test.ts`'s pre-existing assertions (which use a teleprompter-surface Format
throughout and were left unmodified) plus a new explicit regression test.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change.** No new reserved writer-facing noun —
  `isSpokenSurface` is an internal predicate, never shown to the writer.
- **Patterns (`patterns.test.ts`): unaffected.** No new control; nothing UI-facing
  changed.
- **Precedents (`precedents.test.ts`): unaffected.** No new surface file.
- **`studio:a11y`: green**, no rule disabled.

## Feature Register

Checked; `node tools/check-studio-feature-register.mjs` passes. **No `FR-U###` row
moves.** This is a defect fix inside an already-`shipped` capability (`FR-U059`'s Hand
off / preflight report, and the Hand off feature itself from ADR 0027) — it changes
which files a packet contains for a given Format, not which capability exists or its
disposition.

## Tests

`packages/core/src/publish.test.ts` gained a `PROSE_FORMAT` fixture
(`editorSurface: 'prose'`, otherwise shaped like the pack's Newsletter) and a new
describe block, `'format-true deliverable sets: a text Format gets no shoot paperwork'`:

- Each of the three gated serializers returns `''` under `PROSE_FORMAT`, while
  `publish.script.master` still returns content.
- An absent (`null`) Format is also treated as not spoken.
- A teleprompter-surface Format (`FORMAT`, unchanged) still produces all four files —
  proving the fix is additive, not a regression for the format it exists to serve.
- An end-to-end `assembleProductionPacket` run with a Newsletter-shaped Format and
  document confirms the assembled packet's artifact list excludes
  `teleprompter.txt`/`shot-list.csv`/`shot-list.html` while still including `master.md`.
- An end-to-end run through the file's own `publish()` helper (teleprompter surface)
  confirms `teleprompter.txt`/`shot-list.csv`/`shot-list.html` are still written,
  unchanged.

No existing test needed correction: every pre-existing fixture in `publish.test.ts` used
a teleprompter-surface Format throughout, so all prior assertions about those three
files continue to hold for the Format they actually describe.

## Consequences

- A Newsletter, Thread or Article hand-off packet now contains only what a plain-text
  document can honestly claim: its manuscript, its packaging text (minus a spoken
  chapter clock), the editor handoff page, captions, and whatever screen/quote/term/
  short data the writer actually entered for it (almost always none, for these
  Formats).
- A Video script or Short hand-off packet is completely unchanged.
- The pattern (`isSpokenSurface`, reusing `Format.editorSurface`) is the one to extend
  when a future Format needs a different paperwork profile — no new field, no per-item
  allowlist, just a read of the same discriminator.
