# ADR 0104 — Hand-off packet localization tail: RTL manifest table + Arabic month names

- Status: accepted
- Date: 2026-08-23
- Builds on: ADR 0101 (the foundation — `PublishLanguage`/`PublishChrome`, `dir="rtl"`,
  `tablePage()`'s own reversed table columns, Arabic-Indic digits), ADR 0102 (pack
  vocabulary + the language picker). This ADR closes ADR 0101's own "what remains" §3
  (`publishIndexHtml`'s own manifest table not reversed) and §5 (the month name inside
  `publishGeneratedAtDisplay` not localized) — and ONLY those two.
- Relates: ADR 0002 (formats/packs are DATA), ADR 0021 (the packet engine's revision
  contract), ADR 0027 (File ▸ Hand off), ADR 0094 (the bidi-isolate core helper), LEX-015
  (the numeral-family display mechanism `localizeDigits` already implements).
- Grounding: `docs/studio/research/rtl-and-localization.md` (the existing corpus entry
  ADR 0101 itself wrote, extended here — see "Research" below); no new web research was
  needed for Piece A (the technique already exists in `tablePage()`), and Piece B was
  verified directly against this repo's own Node runtime rather than by web search.

## Context

ADR 0101 built the packet's delivery-language foundation and named two gaps explicitly
rather than leaving them silently inconsistent:

- **§3 — `publishIndexHtml`'s own manifest table.** `deliverableExports.ts`'s
  `tablePage()` already reverses its header/row cell arrays in code for an RTL
  language, because a live W3C issue (`w3c/html#820`) documents that `dir="rtl"` alone
  is honoured for a table's COLUMN order by Blink/WebKit but not by Gecko/legacy Edge,
  which apply it only per cell. `publishIndexHtml` builds its own small three-column
  manifest table (File / What it is / SHA-256) by hand, separately from `tablePage()`,
  and was never brought under the same reversal — it still relied on `dir="rtl"` alone.
- **§5 — the month name in the index page's date sentence.** `publishGeneratedAtDisplay`
  calls `toLocaleString([], { month: 'short', … })` and then `localizeDigits` on the
  result — digits localize to Arabic-Indic, but the MONTH NAME stays whatever the
  default locale renders (English "Aug"), because `Intl`'s locale-driven month name and
  `toNumerals`'s digit-only map are two separate mechanisms and only one was wired up.

Both are scoped narrowly here, exactly as the build brief for this unit required.
Everything else ADR 0101 named as remaining — §4 (chapter times/`paceBasis`, shared
with in-app surfaces, a real cross-surface decision for the owner), §1/§2 (pack
vocabulary and the picker, already closed by ADR 0102), §6/§7, and the ASCII-vs-Arabic
filename question — is untouched by this ADR.

## Decision

### Piece A — reverse the manifest table's own column order for RTL, mirroring `tablePage()`

`publishIndexHtml` (`packages/core/src/publish.ts`) now computes `rtl = language.dir
=== 'rtl'` and a local `reorder` helper — the exact same shape `tablePage()` already
uses (`const reorder = <T,>(cells) => (rtl ? [...cells].reverse() : cells)`, same name,
same behaviour: returns the SAME array reference when not RTL, no allocation on the
default path). The header row and every body row were restructured from one long
template-literal string into an array of per-cell HTML strings, then joined through
`reorder(...).join('')` — so the reversed bytes are IDENTICAL, cell for cell, to what
the old hand-concatenated string produced, just in a different order for RTL. Nothing
else about the table changed: no new `dir` attribute was added to individual `<td>`s
(unlike `tablePage()`'s own `ltrColumns` feature) — that is a separate, un-asked-for
enhancement; this table's own column order was the one thing ADR 0101 named as a gap,
and column order is the one thing this pass fixes.

### Piece B — localize the month name to Arabic Gregorian, never Hijri, never Latin

`publishGeneratedAtDisplay` (`packages/core/src/publish.ts`) now branches on
`language.code === 'ar'` (the same gate `localizeDigits` already uses — only `'en'` and
`'ar'` are catalogued delivery languages today, confirmed by
`PUBLISH_LANGUAGE_CATALOG` in `packages/packs/src/publishChrome.ts`). For Arabic, it
renders the WHOLE date sentence with `date.toLocaleString('ar', { calendar: 'gregory',
month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })` in one `Intl`
call, rather than hand-splicing an Arabic month into an English-locale string — this
also means `hour`/`minute` read in Arabic (e.g. "م" instead of "PM"), a natural
consequence of using the correct locale for the whole sentence, not a separate fix.

**`calendar: 'gregory'` is pinned explicitly, on purpose.** Verified directly (not
assumed) against this repo's own Node build: an Arabic `Intl.DateTimeFormat` locale can
resolve to the Hijri (Islamic) calendar depending on the exact locale tag (`ar-SA-u-ca-
islamic` produces `"٤ ربيع الأول ١٤٤٨ هـ"` for the same instant that Gregorian renders
as `"16 أغسطس"`) — a video production team expects Gregorian dates on a hand-off
packet, and a SILENT Hijri date would be a far worse and more confusing surprise for
the recipient than an unlocalized month name ever was. Pinning `calendar: 'gregory'`
removes the risk regardless of what a given platform's own `ar`/`ar-SA` default happens
to resolve to.

**The `Intl` result is checked, not trusted blindly.** The whole rendered sentence is
passed through the studio's own already-shipped Arabic-script detector,
`arabicScriptShare` (`packages/core/src/searchNormalization.ts` — the same function
COMIC-010's bidi-hygiene check already reuses, "one detector, not two"). If it contains
no Arabic-script letters at all — the signature of a thin-ICU runtime silently falling
back to a Latin locale — the code falls back to a small, explicit 12-entry Arabic
Gregorian month-name map (`ARABIC_GREGORIAN_MONTHS`, index 0 = January) for the month,
composed with an English-locale day/hour/minute (`arabicMonthName`, used only in this
degraded path). This guarantees the packet never ships a half-Latin month name, even on
a runtime whose `Intl` data cannot render Arabic.

**Verified locally that the primary `Intl` path already works in this repo's own
runtime** (Node v22.23.1, full ICU): `new Date('2026-08-16T09:30:00.000Z')
.toLocaleString('ar', { calendar: 'gregory', month: 'long', day: 'numeric', hour:
'numeric', minute: '2-digit' })` → `"16 أغسطس في 1:30 م"` — Arabic Gregorian month
("أغسطس" = August), a genuinely Arabic connective ("في" = "at/on") appearing for free,
Arabic PM marker, no Latin word, not Hijri. The fallback map exists for a thinner-ICU
runtime, not because this environment needs it — its own test (below) exercises it
directly rather than trying to break `Intl` to reach it.

## Research

Extended the existing `docs/studio/research/rtl-and-localization.md` corpus entry
rather than opening a new one — see the entry's own "Found along the way" addendum
dated 2026-08-23 for the Hijri-calendar-default finding and the exact verification
commands used, so a future session does not have to re-derive them.

## `PUBLISH_BUILDER_REVISION`

**Bumped `2026-08-23j` → `2026-08-23k`** (`packages/core/src/publish.ts`), an eleventh
same-day behaviour change (ADR 0021 §5's letter-suffix convention). **English packets
are unchanged, byte for byte**: Piece A's `reorder` returns the identical array
reference (and therefore identical joined bytes) when `language.dir !== 'rtl'`; Piece
B's branch is gated on `language.code === 'ar'` and the `else` path is the exact,
untouched original code. Evidence: the full pre-existing `publish.test.ts` suite —
including the ADR 0101 describe block's own "a caller that mentions no language gets
the exact same index page as explicit English" test, which asserts `bare === explicit`
byte-for-byte — passes with **zero modified assertions**. The revision still bumps per
ADR 0021 §5: it changes the bytes for a writer who picks Arabic, a behaviour change
even though the CURRENT English default's bytes do not move.

## Arabic quality — read before relying on this

`ARABIC_GREGORIAN_MONTHS` (the 12-entry fallback map, `packages/core/src/publish.ts`)
is standard Modern Standard Arabic Gregorian month names (يناير…ديسمبر) — the same
register `PUBLISH_CHROME_AR`/`PUBLISH_CHROME_AR`'s siblings already commit to.
**Neither this map nor the `Intl`-rendered month name has been checked by a native
Arabic speaker.** Same flag as the rest of ADR 0101/0102: every Arabic string in this
packet needs owner verification before a real delivery goes out in Arabic. Stated here
and in the code's own header comments.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): unaffected.** No new reserved writer-facing
  noun — `arabicMonthName`/`ARABIC_GREGORIAN_MONTHS`/`reorder` are internal plumbing,
  never shown to the writer as a word to choose from.
- **Patterns (`patterns.test.ts`): unaffected.** No new interactive control; this is
  packet-content HTML/ZIP text, not app UI.
- **Precedents (`precedents.test.ts`): unaffected.** No new `.tsx` surface — both
  pieces are pure `packages/core` string-building changes with no rendered app UI.
- **Standing prose (`standingProse.test.ts`): unaffected.** No app-layer `.w-note`
  touched.
- **`studio:a11y`: green**, no rule disabled.

## Feature Register

Checked; `node tools/check-studio-feature-register.mjs` passes. No `FR-U###` row
moves — this closes named remaining work inside an already-`shipped` capability (Hand
off, ADR 0027; the localization foundation, ADR 0101), not a recovery or a disposition
change.

## Tests

`packages/core/src/publish.test.ts`, extending the existing `describe('00-START-HERE.html
speaks the chosen delivery language', …)` block (ADR 0101) with two new cases:

- **Manifest table column reversal.** Builds one real item + manifest entry so the
  table actually renders a row, then asserts (a) the LTR/default header order is
  `['File', 'What it is', 'SHA-256']` and its body row places `class="file"` before
  `class="sha"`; (b) the RTL header order is the exact reverse, `['SHA-256', 'What it
  is', 'File']`, and its body row places `class="sha"` before `class="file"` — proving
  the reversal fires for RTL and leaves LTR untouched, the same assertion shape
  `deliverableExports.test.ts`'s own `tablePage()` reversal test already uses.
- **Month localization.** Asserts, on the fixture's `NOW = '2026-08-16T09:30:00.000Z'`
  (August): (a) the rendered page contains `"أغسطس"` (Arabic Gregorian August); (b) it
  does NOT contain any of a representative spread of Hijri month names, including
  `"ربيع الأول"` — the actual Hijri month for this exact date, confirmed via
  `date.toLocaleString('ar-u-ca-islamic', {month:'long'})` during development, so this
  is a precise negative check, not a guess; (c) it does NOT contain the Latin `"Aug"`.

Byte-identity for English: the pre-existing "a caller that mentions no language gets
the exact same index page as explicit English" test in the same describe block was NOT
modified and still passes, which is the strongest evidence — every byte that test was
already pinning down still matches.

## Consequences

- A predominantly-Arabic (or writer-chosen-Arabic) hand-off packet's index page now has
  its manifest table's columns in the correct visual RTL order regardless of rendering
  engine, and its "Made from … on {date}" sentence carries an Arabic month name (and,
  as a side effect of the whole-sentence `Intl` call, Arabic AM/PM) rather than a
  Latin one — closing the two narrowest remaining gaps ADR 0101 named.
- Every English packet — every packet made before this commit, and every packet made
  after it by a writer who leaves the language on English — is byte-for-byte
  unchanged.
- ADR 0101 §4 (chapter times/`paceBasis`, shared with in-app surfaces) and the
  ASCII-vs-Arabic filename question remain open, unaffected by this ADR — both are
  named, cross-surface or owner-level decisions, not scoped to this unit.
