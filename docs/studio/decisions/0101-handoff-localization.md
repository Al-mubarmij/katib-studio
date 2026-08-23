# ADR 0101 — Hand-off packet localization: the delivery-language foundation

- Status: accepted (foundation — a coherent subset; remaining work named below)
- Date: 2026-08-23
- Grounding: `docs/studio/reference/handoff-packet-localization-assessment-2026-08-23.md`
  (discovery + assessment, no code) — this ADR builds to that assessment's §4 design.
- Relates: ADR 0002 (formats/packs are DATA), ADR 0021 (the packet engine's revision
  contract), ADR 0027 (File ▸ Hand off), ADR 0086 (the packet's naming/structure pass),
  ADR 0094 (the bidi-isolate core helper, the FSI/PDI mechanism this pass builds beside),
  ADR 0099 (per-file notes, the most recent `PUBLISH_BUILDER_REVISION` bump before this
  one).

## Context

The owner's own test for this feature: *"if my project is fully arabic and in handoff
make folder i choose arabic language then i don't see a single english word in all of
the files delivered and tables have to be right to left."*

The assessment (linked above) found that the hand-off packet has always mixed two kinds
of text: the WRITER's own words (already in whatever language they wrote), and the
packet's own CHROME — every word the studio itself writes: column headers, section
headings, the index page's prose, "attached"/"detached", the naming-rule paragraph.
Every chrome string was an English literal typed directly into
`packages/core/src/publish.ts`/`deliverableExports.ts`, with **no `dir` attribute on
any generated page at all** (every `<html>` tag was hardcoded `lang="en"`), and no
mechanism to swap the chrome's language.

## Decision

Build the foundation the assessment's §4 named, in the scope the top-level build brief
set: **the packet's own generic infrastructure chrome** (the index page, section
headings, standing sentences, generic table markers like `#`/`Anchor`/`attached`) is
now a per-language catalog, threaded through a new `language` field, with `dir="rtl"`
and reversed table columns for Arabic. The **destination-specific vocabulary already
living in pack data** (shot-list column names, footage types, delivery marks, screen-
note labels) is **not** touched by this pass — see "What remains" below.

### 1. A `PublishLanguage { code, dir }` field, threaded through `PublishContext`

`packages/core/src/publish.ts`'s `PublishContext` gains `language?: PublishLanguage`
and `chrome?: PublishChrome` — the same seam that already threads `labels`/`format`/
`pace` to every serializer. Both are optional; absent means English, exactly as every
packet shipped before this ADR. `PublishArchiveOptions`/`PublishIndexOptions` gained the
same two fields, for `publishIndexHtml`'s own use.

### 2. A per-language packet-chrome catalog — split across core and packs

`packages/core/src/publishChrome.ts` (new) defines the **shape** (`PublishChrome`) and
the studio's own unconditional **English default** (`DEFAULT_PUBLISH_CHROME`) — the
exact strings that were previously hardcoded, kept in core so every existing caller
(the Deliverables node's own download buttons, every pre-existing test) keeps working
with **byte-identical** output when it mentions no language at all. `packages/packs/
src/publishChrome.ts` (new) adds the **Arabic translation** (`PUBLISH_CHROME_AR`) and
the `code → catalog` resolvers (`publishChromeFor`, `publishLanguageFor`) — a second
language is a DATA decision (ADR 0002): the studio has no opinion about Arabic wording,
a translator does. `PUBLISH_CHROME_EN` in the packs file is not retyped; it re-exports
core's own default, so there is one English source of truth.

**Owner-flagged design choice, stated plainly for override:** the assessment's own §4
point 1 suggested the WHOLE catalog (including the English default) could live in
`packages/packs/src`. This build instead put the English default and the `PublishChrome`
SHAPE in core, and only the Arabic translation + resolvers in packs, for two reasons:
(a) core cannot import packs (a standing rule stated at the top of `publish.ts`), and
many existing callers (`DeliverablesView.tsx`, `ScreenNotesView.tsx`, several test
files) call `deliverableExports.ts`'s functions directly without going through
`PublishContext` at all — giving every one of those a REQUIRED pack-resolved `chrome`
parameter (the `labels: DeliverableExportLabels` pattern) would have meant updating ~20
call sites under a same-day deadline; (b) these particular strings are not
project-type-specific the way `DeliverablesProfile` is — they are universal packet
infrastructure text, closer in kind to `numerals.ts`/`bidiIsolate.ts` (core mechanisms
with embedded constant data) than to a pack's per-destination vocabulary. If the owner
disagrees, moving the English catalog into packs is a mechanical follow-up: change every
touched function's default parameter from `DEFAULT_PUBLISH_CHROME` (core) to
`PUBLISH_CHROME_EN` (packs) and delete the core copy.

**What the catalog covers (§1c's bare-literal inventory):** the index page's title
suffix, "Made from…" sentence templates, the naming-rule paragraph, "Not in this
folder", the SHA-256 footer sentence, the "File"/"What it is"/"SHA-256" headers; the
bare table headers in `deliverableExports.ts` (`#`/"Anchored line"/"Anchor"/"Card
text", the pronunciation header row, the comments CSV header); the editor-handoff
page's section headings ("Pronunciation"/"Shorts to cut"/"Captions"), its read-only
notice, "Note for the translator:"/"Do not translate:"/"[kept as-is]"/"(detached — check
the line)"; the "CHOSEN:"/"also considered:" prefixes; the `attached`/`detached` status
words (previously three separate literals, now one place); the untimed-caption draft's
title suffix and "Delete before uploading." line.

**What stays untranslated, by design, even in the Arabic catalog:**

- `#` (the ordinal symbol) — a universal ordinal marker, not an English word; kept the
  same in both languages, matching how the studio already used it for English.
- `SHA-256` — the hash algorithm's own name, a technical identifier.
- The literal shell commands inside the SHA-256 footer (`shasum -a 256 <file>`,
  `Get-FileHash`) — what a recipient must type verbatim.
- `[INSTRUCTIONS]` in the caption draft header — the assessment's own §1c reasoning
  (already in the code as a comment, C-083.11) says this bracketed marker is
  deliberately language-neutral, legible before a word of the surrounding prose is;
  translating it would defeat the point, so it is not in the catalog at all.

**Arabic quality — read before relying on it.** `PUBLISH_CHROME_AR`
(`packages/packs/src/publishChrome.ts`) is a careful first pass at professional Modern
Standard Arabic — the register a MENA video production team would expect for a
hand-off packet, not casual or machine-literal. **It has not been checked by a native
Arabic speaker.** Every string in it needs owner verification before a real delivery
goes out in Arabic. Stated here, in the file's own header comment, and in
`HANDOFF.md`.

### 3. `dir` on every generated page, and reversed table columns for RTL (assessment §3f)

`tablePage()`, `publishIndexHtml()` and `editorHandoffHtml()` each set
`lang="${code}"` and, for `dir==='rtl'`, add `dir="rtl"` to the `<html>` tag — omitted
entirely for `ltr` (matching the exact bytes every page already had for English; no
page grows a `dir="ltr"` attribute it never had). `tablePage()` additionally **reverses
its header/row arrays in code** when the language is RTL, rather than relying on the
`dir` attribute alone: a live W3C issue ([w3c/html#820](https://github.com/w3c/html/issues/820),
new corpus entry in `research/rtl-and-localization.md`) documents that Blink/WebKit
honour `dir="rtl"` for a table's own column order but Gecko/legacy Edge apply it only
per-cell — and a packet's static HTML pages are opened by an unknown recipient in an
unknown renderer. `ltrColumns` indices stay in the caller's original semantic order
(e.g. "column 0 is the ordinal") and `tablePage` remaps them to their post-reversal
display position, so no call site needed to know about direction.

**Known remaining gap, named rather than left silent:** `publishIndexHtml`'s own small
manifest table (File / What it is / SHA-256) is built by hand, not through
`tablePage()`, and was not brought under the same reversal logic in this pass — it
still relies on `dir="rtl"` alone. Flagged in the new corpus entry and here.

### 4. Arabic-Indic numerals, partially (LEX-015)

`localizeDigits(text, language)` (`publishChrome.ts`) wraps the shipped `toNumerals`
and is called at a targeted set of sites: the ordinal column in the shot list,
on-screen-text, quote-cards, comments and shorts tables; the shot list's Start/End
timecodes; the shorts CSV/HTML duration and position columns; the index page's
document-count and "Made from … on {date}" date. **Not localized, and named as
remaining:** the chapter times inside `chapters.txt` and the shared `paceBasis`
sentence — both are explicitly SHARED with in-app surfaces (the status bar, the
Packaging view) that this pass does not touch (assessment §1d); localizing them for
the packet alone would let the same measurement read two different ways depending on
where it is read, which is a real decision the owner should make, not a silent side
effect of this pass. Also not localized: the month name inside
`publishGeneratedAtDisplay`'s `toLocaleString` call (a separate, `Intl`-driven
mechanism from the digit-only `toNumerals` map — mixing one in without the other risks
a half-translated date sentence); `comment.state` (`open`/`resolved`, the comment's own
internal workflow value, not in the assessment's own inventory, and this item is
`nature: 'internal'`, off by default).

### The language default — no picker, exercised end to end

Per the build brief's own fallback instruction, **no language-picker control was
built** on the Hand-off surface (`PublishView.tsx`) — that is named as a separate
follow-up. Instead, `PublishView.tsx` computes the language once, reusing
`documentIsPredominantlyArabic` (already shipped, `packages/core/src/document.ts`, the
same gate the bidi caution elsewhere already reads): the open document's manuscript
predominantly Arabic script → Arabic chrome and RTL; anything else → English,
unchanged. This is a real, working default that exercises the whole mechanism — a
predominantly-Arabic script hands off an Arabic-chrome, RTL packet with no extra step
— not a stub.

**Owner decision to make, named rather than defaulted silently (assessment §5.2):**
whether Arabic should be offered/chosen this way (content-based, on the open
document), always available regardless of content (a display-language choice,
independent of content — the way the studio's own future UI language would work), or
gated on the project's `Translation` list containing an Arabic entry
(`isArabicCode`, also already shipped). This build picked the content-based gate
because it needed ONE default to exercise without a picker; a real picker (the
follow-up) should let the writer override it regardless.

## What was already settled and reused unchanged (not re-litigated here)

- **Filenames stay ASCII slugs.** `zip.ts`'s own research (macOS/Windows/7-Zip
  disagreeing on the UTF-8 ZIP-entry flag, corroborated independently by this
  assessment's own web check) already settled this; only file CONTENTS and the index
  page localize. Flagged again for owner override if the "not a single English word"
  test is meant to reach on-disk filenames too (assessment §5.1) — this build's own
  position, unchanged from the assessment, is that it is not.
- **Logical CSS properties.** Every packet page already uses `text-align:start`,
  `padding-inline-start`, `border-inline-start` — none of it needed to change; it
  flips automatically once `dir="rtl"` is set on the page, which was the actual gap
  this ADR closes.
- **`dir="auto"`/`<bdi>` on writer content.** Already correct for the writer's own
  free text (section titles, quotes, project titles) whose direction varies per
  document — untouched by this pass; it was always the CHROME beside these spans that
  was the gap, not the mechanism.

## What remains (explicitly out of scope for this pass)

1. **§1a — translating `DeliverablesProfile`/`PublishRecipe` pack data.** Shot-list/
   shorts column headers, footage-type labels, delivery-mark labels, screen-note
   primary/secondary labels, `PublishItem.label`/`.note`, `PublishFolder.label`,
   `PublishRecipe.blurb`, `neverIncluded[].reason`, and the captions norms sentences
   (`untimedNote`/`handoffNote`/`automationCaution`) are all still English-only pack
   data. **This means a real Arabic hand-off today still shows some English words** —
   e.g. the shot list's own column names (Section/Passage/Start/End/Visual/Footage
   type/Source/Notes/Delivery) — even with this ADR's chrome, `dir="rtl"` and column
   reversal all in place. Closing this is its own follow-up: giving each of these pack
   fields a second, Arabic value (either `Record<LanguageCode, string>` or a parallel
   catalog overlay, a judgment call the assessment left open, §4 point 1).
2. **A language picker on the Hand-off surface.** The default (predominantly-Arabic →
   Arabic) exercises the machinery but gives the writer no override.
3. **`publishIndexHtml`'s own manifest table** — not reversed for RTL (see §3 above).
   _Closed by ADR 0104 (2026-08-23)._
4. **Chapter times / `paceBasis`** — not localized (see §4 above; a real cross-surface
   decision, not a build detail).
5. **Month names in the index page's date sentence** — digits localize, the month name
   does not. _Closed by ADR 0104 (2026-08-23)._
6. **The near-duplicate shot-list note** (`DeliverablesProfile.shotListNote` vs.
   `shotListHtml`'s own separately-worded note, assessment §1b/§5.5) — left as found;
   not part of this pass, and now needs the Arabic version of both if merged later.
7. **Scope of the language catalog beyond English/Arabic** (assessment §5.4) — the
   catalog's shape (`Record<string, PublishChrome>` in the resolver) is open, but only
   `'en'`/`'ar'` are populated; any other language's project falls back to English.

## `PUBLISH_BUILDER_REVISION`

**Bumped `2026-08-23h` → `2026-08-23i`** (`packages/core/src/publish.ts`), a ninth
same-day behaviour change (ADR 0021 §5's letter-suffix convention). **English packets
are unchanged, byte for byte** — verified by the FULL pre-existing `publish.test.ts`/
`deliverableExports.test.ts` suites passing with zero modified assertions (the
strongest evidence: every string those tests were already pinning down still matches),
plus a new explicit test in each file asserting the default (no-language) path and the
explicit `DEFAULT_PUBLISH_LANGUAGE`/`DEFAULT_PUBLISH_CHROME` path produce identical
bytes. The revision still bumps, per ADR 0021 §5, because it changes the bytes for a
writer who picks (or, via the default, is given) a non-English delivery language —
that is a behaviour change even though the CURRENT English default's bytes do not move.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): unaffected.** No new reserved writer-facing
  noun; `language`/`chrome` are internal plumbing, never shown to the writer as words
  to choose from (no picker shipped in this pass).
- **Patterns (`patterns.test.ts`): unaffected.** No new interactive control.
- **Precedents (`precedents.test.ts`): unaffected.** No new `.tsx` surface; the one
  `.tsx` file touched (`PublishView.tsx`) already carries its own precedent citation
  and its rendered form (checkboxes, buttons) is unchanged — only the `PublishContext`
  it builds gained two new, invisible fields.
- **Standing prose (`standingProse.test.ts`): line numbers only.** Adding the
  `language`/`chrome` memo block above `PublishView`'s JSX shifted six already-declared
  `.w-note` rows by +25 lines; the table's `line:` values were updated to match — no
  new standing prose, no reworded reason.
- **`studio:a11y`: green**, no rule disabled.

## Feature Register

Checked; `node tools/check-studio-feature-register.mjs` passes. No `FR-U###` row
moves — this is a foundation inside an already-`shipped` capability (Hand off,
ADR 0027), not a recovery or a disposition change.

## Tests

- `packages/core/src/deliverableExports.test.ts` — new `describe('the packet chrome
  catalog and RTL tables (ADR 0101)', …)`: default-vs-explicit-English byte equality;
  `lang`/`dir` set from a synthetic RTL language; the shot list's own header/row
  columns reversed in code (asserted by extracting the `<thead>` row and comparing the
  exact reversed order); ordinal/timecode digits mapped to Arabic-Indic; on-screen
  text's `#`/"Anchored line"/"Anchor" headers and `attached` word sourced from chrome,
  not a literal.
- `packages/core/src/publish.test.ts` — new `describe('00-START-HERE.html speaks the
  chosen delivery language', …)`: same default-vs-explicit-English equality for
  `publishIndexHtml`; `lang`/`dir` and the chrome-sourced title suffix; the
  multi-document count localized to Arabic-Indic.
- `apps/studio/src/pages/editor/publish/PublishView.test.tsx` — new `describe('the
  packet's own delivery language, chosen with no picker (ADR 0101)', …)`: end-to-end
  through the REAL `@katib/packs` Arabic catalog — an English/mixed-script document
  hands off an unchanged packet; a predominantly-Arabic document hands off `dir="rtl"`,
  `lang="ar"`, real Arabic chrome strings (the index title suffix, the naming-rule
  paragraph), the ENGLISH equivalents entirely absent, and the writer's own Arabic
  script surviving untouched — with no language control visible anywhere on the
  surface.

## Consequences

- A predominantly-Arabic project's Hand off now produces a packet whose generic
  infrastructure chrome (the index page, section headings, standing sentences, generic
  table markers) is Arabic and right-to-left, automatically, with no extra writer
  action — closing the largest share of the owner's own test, though not all of it
  (see "What remains" §1).
- Every English packet — which is every packet made before this commit, and every
  packet made after it by a writer whose script is not predominantly Arabic — is
  byte-for-byte unchanged.
- The mechanism (`PublishLanguage`/`PublishChrome`, the `tablePage()` reversal, the
  digit map) is generic: adding a third language is a pack-data addition
  (`publishChromeFor`'s catalog + a `LanguageOption`), not a new mechanism, matching
  the assessment's own framing.
