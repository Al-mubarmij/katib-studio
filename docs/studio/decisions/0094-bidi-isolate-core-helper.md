# ADR 0094 -- The bidi-isolation core helper, and its use in the plain-text/CSV exports

- Status: accepted
- Date: 2026-08-23
- Phase: P10 item 3 (`reference/p10-grounding-2026-08-23.md`, section 3) -- a promotion +
  fix unit, not a feature phase.
- Relates: `packages/ui/src/bidi.tsx` (`<Bidi>`/`<Ltr>`, the DOM-side isolation this
  promotes from), `apps/studio/src/features/session/StudioProvider.tsx` (`isolateNoticeText`,
  the app-layer copy this replaces), `packages/core/src/deliverableExports.ts` (ADR 0025's
  handoff exports, where the fix lands), `publish.ts` (ADR 0027's packet, the revision
  bump), `docs/studio/research/rtl-and-localization.md` (UAX #9 isolates), Charter
  principle 7 (real bidi for English + Arabic).

## Context

The studio isolates mixed-direction text correctly inside the DOM: `packages/ui/src/
bidi.tsx`'s `<Bidi>`/`<bdi>` and `<Ltr>` wrap a rendered run so the browser's own bidi
algorithm cannot let an Arabic name or an English ID reorder the words around it. That
protection stops at the DOM's edge. A plain-text, CSV or HTML file the studio hands off
has no DOM at read time -- whatever wrote the isolation into the browser wrote nothing
into the exported bytes. A mixed Arabic+English run inside one of those files can still
reorder wrongly in whatever app the reader opens it in.

One place in the app already solved this the right way, just in the wrong layer.
`StudioProvider.tsx`'s `isolateNoticeText` wraps a writer-authored Section title in the
Unicode FIRST STRONG ISOLATE (FSI, U+2068) and POP DIRECTIONAL ISOLATE (PDI, U+2069)
control characters before it goes into an English plain-text notice -- exactly the
`<bdi>` idea, done with characters instead of an element, because a notice string has no
element to isolate inside. It had two callers, both inside `StudioProvider.tsx`, and
`packages/core/src/deliverableExports.ts` -- the pure, no-DOM serializer that produces
every hand-off file (ADR 0025) -- had no isolation helper to call, because the one that
existed lived in the app layer and `core` cannot import from `apps/studio`.

`reference/p10-grounding-2026-08-23.md` (section 3) re-verified this against HEAD and
named the exact fix: promote the scheme to `packages/core`, point the app's own
`isolateNoticeText` at the promoted function so the promotion changes nothing in-app (the
positive control), and apply it at the specific `deliverableExports.ts` sites that emit
free writer text which can be mixed Arabic+English.

## Decision

**1. New module: `packages/core/src/bidiIsolate.ts`.** Two pure functions, modeled on
`numerals.ts`'s "small, pure, display-time text-transform module" shape and mirroring
`packages/ui/src/bidi.tsx`'s two components exactly:

- `isolateAuto(text)` -- wraps `text` in FSI (U+2068) ... PDI (U+2069). The plain-text
  equivalent of `<Bidi>`/a bare `<bdi>`: the run's direction is inferred from its own
  first strongly-directional character. This is the exact scheme `isolateNoticeText`
  already used inline.
- `isolateLtr(text)` -- wraps `text` in LEFT-TO-RIGHT ISOLATE (LRI, U+2066) ... the same
  PDI. The plain-text equivalent of `<Ltr>`'s `dir="ltr"`: forces left-to-right
  regardless of content, for IDs/timestamps/filenames. Added for shape-completeness with
  the DOM pair; no current export site needs it, so nothing calls it yet.

Both are re-exported from `packages/core/src/index.ts`. Unit tests in
`bidiIsolate.test.ts` assert the exact control characters, that `isolateAuto` matches
`isolateNoticeText`'s pre-promotion literal byte-for-byte, and the empty-string case.

**2. `StudioProvider.tsx`'s `isolateNoticeText` now points at the core function**:
`const isolateNoticeText = isolateAuto`. Its two existing call sites
(`heldBeatSectionTitle`, and the "Locked ⟨version label⟩" notice) are untouched --
same name, same behaviour, the promotion changed nothing any caller can observe.

**3. Applied in `deliverableExports.ts`, at the sites the grounding spec named, and no
others**:

- **`sourceLookup`** (the materials lookup a quote card's derived source needs) -- wraps
  a Material's `title` and `source` independently before composing `"title -- source"`.
  This is "the shared choke point": both `quoteCardsText`'s plain-text path and the
  already-DOM-safe HTML paths (`quoteCardsHtml`, `editorHandoffHtml`) call it, so the fix
  lands once and benefits every caller.
- **`quoteCardsText`** -- the card's own `quoteText` (wrapped inside the studio's own
  curly quotes when the writer had not already typed their own marks, or wrapped whole
  when they had -- C-083.7's guard decides which), the `Speaker`/`Name`-style
  `note.primary` line, and the `Source`/`Role`-style `source.text` line.
- **`captionFile`** -- the document title in the untimed caption draft's header line
  (`"{title} — UNTIMED CAPTION DRAFT"`). The `[INSTRUCTIONS]` marker and the pack-supplied
  sentences below it are fixed English furniture, not writer content, and are untouched.

**Not applied**: the CSV table builders (`shotTable`, `onScreenTextTable`,
`pronunciationTable`, `shortsTable`) stay unwrapped, per the grounding spec's own
honest limit -- RFC-4180 already puts each value in its own delimited field, and whether
`U+2068`/`U+2069` inside a spreadsheet cell renders correctly in Excel/Sheets is
unverified by any pass so far. `PublishView.tsx`'s two composed-string sites (a
findings/reasons message prefixed with a target's title) are named in the grounding
spec's file footprint but are **out of this unit's footprint** -- this build's scope was
drawn as exactly `bidiIsolate.ts`, `core/index.ts`, `StudioProvider.tsx`,
`deliverableExports.ts` and `publish.ts` (a concurrent worktree was editing
`commands.ts`/`document.ts`/`export.ts`/`ktb.ts` and the canvas/teleprompter/preview
surfaces at the same time); `PublishView.tsx`'s two sites remain open for a follow-up
unit.

**Guarding against wrapping emptiness.** A field can be genuinely absent (no source, no
speaker, an untitled document). `isolateAuto('')` still produces two invisible control
characters -- not the empty string a caller elsewhere may test for
(`screenNoteSource`'s `linked` origin is decided by `materialSource(...).trim()` being
truthy; two invisible non-whitespace characters would survive `.trim()` and silently flip
"no source" into "a source of two invisible characters"). `deliverableExports.ts` adds a
small private `isolateIfPresent(text)` -- `text ? isolateAuto(text) : text` -- and every
wrap site that cannot already guarantee non-empty input (via an `if (x.trim())` guard
one line above it) uses it instead of calling `isolateAuto` directly.

**Nested isolates are accepted, not avoided.** `quoteCardsText`'s `Source:` line always
wraps `source.text` in `isolateAuto`, regardless of whether that text came from the
writer's own `secondary` field (unwrapped until this line) or from a linked Material via
`sourceLookup` (already wrapped once, at the choke point above). The linked case
therefore nests one isolate inside another. This is valid per UAX #9 -- each PDI closes
its nearest open isolate, so the inner boundary still controls the run's own direction,
and the outer one is inert -- and grounding both sites independently (rather than
threading an `origin` check through to skip the outer wrap for the linked case) keeps
`sourceLookup` genuinely reusable by every caller without `quoteCardsText` needing to know
which path a given `Source` value took to get there.

## `PUBLISH_BUILDER_REVISION`

The isolate characters are invisible control characters, not visible words, but they are
still bytes in the exported files -- a byte-for-byte diff of a rebuilt packet would show
them. Per ADR 0021 item 5 ("their revision must change whenever behavior changes"):

**`'2026-08-23f'` → `'2026-08-23g'`** -- the seventh same-day suffix, following the
established pattern in the comment block above the constant (`publish.ts`). Affects
`quote-cards.txt`/`.html` for any card with a Speaker, Source or quote text set; the
`Source` column wherever it is pulled from a linked Material; and the header line of
every untimed caption draft (`captions.txt` and every translation's own caption file).

## What did not change

- No new writer-facing noun, control or surface -- this is a pure serializer change.
- `PublishView.tsx`'s two composed-string sites named in the grounding spec stay open;
  they are outside this unit's footprint (see above).
- The CSV table builders stay unwrapped; spreadsheet-cell verification is still an open
  question (see `p10-grounding-2026-08-23.md` section 3's own honest limits).
- `isolateLtr` has no caller yet -- promoted for shape-completeness with the DOM pair,
  not because a current export site needs enforced-LTR isolation.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change needed.** No new writer-facing reserved
  noun -- `isolateAuto`/`isolateLtr`/`isolateIfPresent` are internal function names, never
  rendered.
- **Patterns (`patterns.test.ts`): unaffected.** No interactive control was added,
  changed or removed.
- **Precedents (`precedents.test.ts`): unaffected.** `bidiIsolate.ts` and
  `deliverableExports.ts` are `packages/core` modules, not rendered `.tsx` app surfaces
  the census/exceptions table tracks.
- **`standingProse.test.ts`: unaffected.**
- **`studio:a11y`: green**, no rule disabled.

## Tests

- `packages/core/src/bidiIsolate.test.ts` (new): `isolateAuto` opens with FSI and closes
  with PDI, matches `isolateNoticeText`'s pre-promotion literal byte-for-byte, passes
  mixed-direction text through unchanged, and handles the empty string; `isolateLtr`
  opens with LRI, and the two functions differ.
- `packages/core/src/deliverableExports.test.ts`: new/updated assertions state the
  isolate characters explicitly (not just substring-contains) for the caption header
  title, the quote-card list's quote/Speaker/Source lines in both the already-quoted and
  studio-curly-quoted cases, and a new test exercising `sourceLookup`'s "linked Material"
  path -- documenting the nested-isolate case named above.

## Consequences

- A mixed Arabic+English quote, speaker name, source citation or document title in a
  hand-off export can no longer reorder wrongly when the file is opened outside the
  studio -- the same protection the editor's own canvas already had.
- `packages/core` now owns this scheme once; a future export site that needs it imports
  `isolateAuto`/`isolateLtr` rather than re-deriving the control characters.
- This is the seam the future hand-off-packet localization build
  (`reference/handoff-packet-localization-assessment-2026-08-23.md`) is expected to
  reuse, per that assessment's own note.
- `PUBLISH_BUILDER_REVISION` moved `'2026-08-23f'` → `'2026-08-23g'`: any hand-off packet
  rebuilt after this change will differ in bytes from one built before it, for the cases
  named above.
