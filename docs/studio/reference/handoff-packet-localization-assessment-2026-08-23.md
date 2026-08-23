# Hand-off packet localization — assessment for a delivery-language choice

Discovery + assessment only. No code changed. Written for the owner's ask: when a
writer generates the Hand-off packet (File ▸ Hand off), they should be able to choose
the packet's own delivery LANGUAGE — English or Arabic — and the choice should fully
localize the packet's own chrome (folder names, file names, `00-START-HERE.html`, every
table header, every instruction, every helper sentence) and its layout (RTL, right-to-
left tables), not just carry the writer's already-written content. The owner's own test:
*"if my project is fully arabic and in handoff make folder i choose arabic language
then i don't see a single english word in all of the files delivered and tables have to
be right to left."*

Built for a next session. Written 2026-08-23.

## 0. The one thing to hold in mind throughout

The packet has always had two kinds of text mixed together, and the codebase's own
comments already name the distinction without ever separating it structurally:

- **the writer's own words** — the script, the packaging text, the translations — which
  are already in whatever language the writer wrote them in, and need no work;
- **the packet's own CHROME** — every word the studio itself writes: column headers,
  section headings, instructional sentences, the index page's prose, "attached" /
  "detached" status words, the naming-rule paragraph. Every one of these is an English
  string literal today, and none of it changes with the document's content language.

This assessment is entirely about the second kind. Nothing here proposes translating a
word the writer wrote.

## 1. The English-chrome inventory — where it lives

The chrome is scattered across three layers with three different levels of
data-vs-hardcoded discipline. This is the real finding underneath the owner's
complaint: **some of the chrome is already pack DATA (English-only, but in the right
place), and a large share of it is bare string literals inside `packages/core/src/
publish.ts` and `packages/core/src/deliverableExports.ts` that never went through the
labels seam at all.** A language switch cannot work until every one of these is a
lookup instead of a literal.

### 1a. Already pack DATA (right seam, wrong reach — English only)

`packages/packs/src/deliverableSpecs.ts`'s `LONG_VIDEO_DELIVERABLES_PROFILE` (from
line 305) and `packages/packs/src/publishRecipes.ts`'s `LONG_VIDEO_PUBLISH_RECIPE`
(from line 51) already carry, as pack data, exactly the words a second language would
need to replace:

- `shotColumns` / `shortColumns` (`deliverableSpecs.ts:438-465`) — every shot-list and
  shorts-table column header.
- `screenNotes[].label/primaryLabel/secondaryLabel/scriptCue/note`
  (`deliverableSpecs.ts:514-522` and on) — the on-screen-text and quote-card words.
- `captions.untimedNote/handoffNote/automationCaution` (`deliverableSpecs.ts:503-508`).
- `shotListNote`, `shortDocument.action/note` (`deliverableSpecs.ts:466-479`).
- Every `PublishFolder.label`, `PublishItem.label/note`, `PublishRecipe.blurb`, and
  `neverIncluded[].label/reason` in `publishRecipes.ts` — the folder descriptions, the
  per-item notes shown on the Hand-off checklist AND printed into
  `00-START-HERE.html`'s table, and the "Cuts" / "Versions" held-back reasons.

These are the right SHAPE (ADR 0002's rule already being followed — data, not code) but
there is only ONE `DeliverablesProfile` and ONE `PublishRecipe` today, both English.
Making this bilingual is additive: no restructuring, just a second value for each of
these fields, indexed by language.

### 1b. Pack data that exists but is never wired to the file that needs it

`DeliverablesProfile.shotListNote` (`deliverableSpecs.ts:479`, a full sentence
explaining the AV-script row shape) is never passed to `shotListHtml()` — that function
writes its OWN, shorter, independently-worded note instead
(`deliverableExports.ts:243`, `'Shot list — one row per marked passage of the
script.'`). Two English sentences describe the same fact today; neither is unified.
Worth fixing in the same pass, not because it blocks Arabic, but because a localization
pass is the moment two near-duplicate strings either get merged into one data field or
permanently fork into two.

### 1c. Bare string literals with NO seam at all — the real gap

These never reach a `labels`/profile parameter. They are typed directly into the
serializer functions in `packages/core/src/deliverableExports.ts` and
`packages/core/src/publish.ts`, in English, with no lookup:

**`deliverableExports.ts`:**

- `<html lang="en">` — hardcoded on every generated page: `tablePage()` (line 208),
  `editorHandoffHtml()` (line 732). No `dir` attribute anywhere on any page — it
  defaults to `ltr`, which is the whole reason Arabic tables render left-to-right today.
- `onScreenTextTable()` (line 259): `['#', 'Script line', words.primaryLabel,
  words.secondaryLabel, 'Anchor']` — `'#'`, `'Script line'`, `'Anchor'` are bare
  literals; only the middle two columns come from `labels`.
- `quoteCardsHtml()` (line 369): the same pattern — `'#'`, `'Card text'`, `'Anchor'`
  bare; note at line 368 fully hardcoded.
- `pronunciationTable()` (line 467): `['Term', 'Say it like', 'Transliteration', 'IPA',
  'Variant']` — **the entire header row**, none of it sourced from `labels` or the
  profile at all. `pronunciationHtml()`'s note (line 490) is also bare.
- `captionFile()` (lines 397, 400): `'UNTIMED CAPTION DRAFT'` and `'Delete these first
  lines before uploading.'` bare (the two adjoining sentences, `untimedNote`/
  `handoffNote`, DO come from `labels.captions` — this function is half-wired).
- `quoteCardsText()` (line 330): `'(The line this was pinned to is no longer in the
  script — check it before use.)'` bare.
- `shotListHtml()` (line 243) and `shortsHtml()` (line 807): bare notes, the second one
  also splicing in `paceBasis(...).sentence` (see 1d below).
- `editorHandoffHtml()`: three section headings — `'Pronunciation'` (693), `'Shorts to
  cut'` (706), `'Captions'` (724) — bare; the page's own standing sentence, `'Read-only
  — nothing here can be edited, and nothing here has been fact checked.'` (782), bare;
  the title suffix `'— editor handoff'` (736), bare.
- `handoffSectionHtml()`: `'Note for the translator:'` (616), `'Do not translate:'`
  (631), the bracketed `'[kept as-is]'` (629), and `'(detached — check the line)'`
  repeated verbatim at two separate call sites (646, 661-662) — all bare, all English.
  `'Untitled section'` (598) fallback, bare.
- The raw status words **`'attached'` / `'detached'`** appear as literal table-cell
  values in `onScreenTextTable()` (268), `quoteCardsHtml()`'s row builder (359), and
  again in `publish.ts`'s `publish.internal.comments` serializer (381) — three separate
  places writing the same two English words with no shared source.

**`publish.ts`:**

- `publishIndexHtml()` is almost entirely bare English: `<html lang="en">` (799); the
  `— start here` title suffix (803); the "Made from {N} documents: … on {date}."
  sentence (821-825); the whole naming-rule paragraph explaining the file-naming
  convention (830-836, ADR 0086); the `'Not in this folder'` heading (838); the table
  headers `'File'` / `'What it is'` / `'SHA-256'` (769); and the footer's SHA-256
  verification sentence, which also names OS-specific commands (`shasum -a 256`,
  `Get-FileHash` — 844).
- `candidateLines()` (220-221): `'CHOSEN: '` / `'also considered: '` bare, prefixing
  every packaging-titles/thumbnail-text line.
- The chapters serializer (298): `"These times are the script read {basis} They also
  include any silence the writer wrote in, and are a proxy for a recording that does
  not exist yet — check them against the cut.\n"` bare, wrapping the (also-English,
  see 1d) `paceBasis` sentence.
- `publish.internal.comments` (374): the CSV header row `['#', 'Quoted line', 'Note',
  'State', 'Anchor']` fully bare.
- The ASCII-slug fallback words `'project'` and `` `document-${index + 1}` `` (lines
  600, 610, 653, 687) are English words that can leak into a folder/file name when a
  title slugs to nothing (an Arabic-only title with no Latin letters, or an emoji
  title). Low-frequency but a real edge case for a "fully Arabic project."

### 1d. Shared with in-app UI — a real scope boundary, not just packet chrome

`paceBasis()` (`packages/core/src/targets.ts:179-194`) builds sentences like `` `at
${target.wpm} words a minute — this script's target.` `` and `speakingClockBasis`'s
sibling sentences. This is **not** packet-only code — it is the same sentence the
status bar and the Packaging view render on screen (ADR 0042 §1/§3), and the Hand-off
chapters file and the shorts HTML/CSV note both splice it in verbatim
(`publish.ts:296`, `deliverableExports.ts:807`). Localizing it for the packet alone,
without touching the in-app surfaces that share it, would let the same sentence read in
two different languages depending on where it's read — a real inconsistency the next
session should decide about rather than silently create. This is flagged, not solved,
in §4.

## 2. Reusable vs. missing machinery

### Reusable, already shipped, needs no new invention

- **Logical CSS properties are already the house style in every packet page.** Every
  table rule already uses `text-align:start` (not `left`), every indent uses
  `padding-inline-start`/`margin-inline-end`, the blockquote border is
  `border-inline-start` (`deliverableExports.ts:166`, `810` in `publish.ts`, `776` in
  `deliverableExports.ts`). None of this needs to change for RTL — logical properties
  already flip automatically once `dir="rtl"` is set on an ancestor. **The CSS is
  RTL-ready today; only the `dir` attribute is missing.**
- **`dir="auto"` and `<bdi>` isolation are already used throughout both files** for
  writer-authored content (section titles, quotes, project titles — e.g.
  `deliverableExports.ts:216`, `605`, `660`, `670`; `publish.ts:781`, `824`). This is
  exactly right for content whose language varies per document and needs no change —
  it is the CHROME strings sitting beside these `dir="auto"` spans that are the gap,
  not the mechanism.
- **`toNumerals()`** (`packages/core/src/numerals.ts`) already maps ASCII digits to
  Arabic-Indic (`arab`) or Extended Arabic-Indic (`arabext`) at display time, built on
  CLDR's contiguous-codepoint-block fact, with the correct honest limit already stated
  in its own header (it is a display transform, never touches stored text). This is
  exactly the mechanism a localized packet's dates/counts/durations would call — it
  simply is never called from `publish.ts` or `deliverableExports.ts` today.
- **`isArabicCode()`** (`packages/core/src/translations.ts:109`) and
  **`documentIsPredominantlyArabic()`** / **`PREDOMINANTLY_ARABIC_SHARE`**
  (`packages/core/src/document.ts:2236-2245`) already answer "is this Arabic" at two
  different grains (a BCP 47 code; a document's own script share) — both are the exact
  gate the owner-decision in §4 turns on (offer the choice always, or only when the
  project actually has Arabic content).
- **`DeliverablesProfile.languages: readonly LanguageOption[]`**
  (`deliverableSpecs.ts:204`, shape `{ code, label, dir }`) is an already-shipped,
  already-curated BCP 47 + direction list, built for the Translations "Add a language"
  picker. It is the exact shape a packet delivery-language picker needs, and — per
  ADR 0046's addendum (one surface, one named precedent) — the existing "Add a
  language" `<select>` in `DeliverablesView.tsx` (~line 913) is the shipped control
  to transcribe from, not invent anew.
- **`isolateNoticeText`** (`apps/studio/src/features/session/StudioProvider.tsx:807`,
  `` `⁨${text}⁩` `` — FSI…PDI) is a working, already-shipped plain-text
  bidi-isolation helper. It lives in the app layer today; the P10 grounding pass
  (`rtl-and-localization.md`, "Extended 2026-08-22") already named
  `packages/core/src/deliverableExports.ts` as the exact surface that needs its own
  core-level copy, for composed strings like `` `${sectionTitle} (detached — check the
  line)` `` where a chrome suffix in one direction sits against writer content in the
  other. That work is scoped and waiting; this assessment reconfirms it applies
  directly to the localization pass.
- **Format's `deliverableSetIds?: string[]`** (`packages/core/src/types.ts:116`) is the
  live precedent for "a capability is DATA a Format opts into" (ADR 0002) — the same
  shape a "this project type offers a delivery-language choice" flag should reuse.

### Genuinely missing

- **A per-language packet-chrome string catalog.** Nothing today associates a chrome
  string with a language other than "whatever is typed into the English literal." This
  is the core gap (§1) and the main build item (§4).
- **`dir="rtl"` on any generated HTML page.** Every `<html>` tag is hardcoded
  `lang="en"` with no `dir`. Trivial once the language is known at serialize time —
  the `PublishContext`/labels-passing pattern already threads a value this deep.
- **RTL-safe table COLUMN ORDER, verified across renderers.** `dir="rtl"` on a
  `<table>` reverses column order correctly in Chromium/WebKit, but a live W3C issue
  (`w3c/html#820`, cited §3) documents that Gecko/older Edge apply `dir` only at the
  cell/`thead`/`tbody` level, not to the table's own column layout. A packet page may
  be opened by a recipient in an email client's preview pane, an old WebView, or a
  non-Chromium browser — the studio should not assume `dir="rtl"` on `<table>` alone is
  enough; see §4 for the safer construction (reverse the actual `<th>`/`<td>` array
  order for RTL rather than relying purely on the attribute).
- **A "which delivery languages does this project offer" resolver.** There is no field
  today connecting "this project has an Arabic translation" to "therefore Hand off may
  offer Arabic packet chrome." §4 proposes reusing `Translation`/`isArabicCode`.
- **The Hand-off surface control itself.** `PublishView.tsx` has no language picker; it
  would sit near the existing header (`w-page-title pb-head__title`, line 433).

## 3. Researched conventions, with citations

Corpus-first, per the "research once, keep it" rule. The corpus already carries
almost everything this needed — the gaps closed here are the ZIP-filename question
(already answered inside the codebase's own comments, corroborated below) and the
table-column-order browser-consistency question (new, small, web-checked).

### 3a. `lang`/`dir` for mixed-language and single-language HTML — already in corpus

`archival-package-manifests-and-multilingual-html.md` (checked 2026-08-22, citing W3C
Internationalization's "Declaring language in HTML" and "Structural markup and
right-to-left text in HTML") already confirms the exact rule needed here: the `lang`/
`dir` pair should reflect the actual primary language of the enclosing element's text,
and where an element's content differs from its surroundings, the INNER element (not
necessarily the page root) carries its own `lang`/`dir`. Direct consequence for this
build: when the writer chooses Arabic as the packet's delivery language, the page ROOT
becomes `lang="ar" dir="rtl"` (the packet's own chrome is now the primary, enclosing
language of the page), and the existing `dir="auto"`/`<bdi>` spans around writer
content stay exactly as they are — they were always correct for "content of unknown
per-instance direction inside a page of some other primary direction," and that
description does not change.

### 3b. Bidi hazard classes and the isolate mechanism — already in corpus, directly reusable

`rtl-and-localization.md`'s COMIC-010 and P10 passes (2026-08-21, 2026-08-22) already
establish, from UAX #9 and W3C's bidi-controls guidance, the two hazard classes
(invisible Bidi_Control characters; an un-isolated LTR/digit run inside RTL-dominant
text) and the plain-text isolate mechanism (FSI…PDI / LRI…PDI) needed for composed
CSV/plain-text strings that mix a chrome label with writer content. Directly reusable
for this build — see §2 (`isolateNoticeText`) and §4.

### 3c. Numeral display — already in corpus, directly reusable

`rtl-and-localization.md`'s LEX-015 pass (2026-08-21) already confirms CLDR's three
numbering-system families and the display-only, non-mutating map — implemented and
shipped as `toNumerals()`. No new research needed; §4 names exactly where the packet
should call it.

### 3d. Archival/interchange package conventions — already in corpus, and it already validated the studio's shape

`archival-package-manifests-and-multilingual-html.md` (2026-08-22) already checked
BagIt (RFC 8493) and RO-Crate and confirmed the studio's `00-START-HERE.html` — a
human-readable preview page beside a checksum manifest, stating what was held back — is
a real, named convention, not invented. Neither standard says anything about
LANGUAGE choice for that page, so this is a genuine gap those standards are silent on;
nothing to cite beyond W3C's general `lang`/`dir` guidance already covered in 3a.

### 3e. Arabic/non-ASCII filenames inside a ZIP archive — the "hard question," already answered in-code, corroborated here

This is the one question the brief specifically flagged as needing an honest
recommendation. **It turns out to already be answered, with unusual rigor, in the
shipped code itself** — `packages/core/src/zip.ts:14-25` and `packages/core/src/
publish.ts:583-596` (both pre-dating this assessment, written for ADR 0086/0027) state
the finding and cite it precisely:

> "the caller ASCII-slugs entry names before they reach this file: the three readers
> that matter disagree in practice — 7-Zip honours the [UTF-8] flag, macOS's own zip
> writes UTF-8 names *without* setting it (yauzl #84, ZIPFoundation #63), and Windows
> Explorer only began writing UTF-8 names in Windows 11 24H2. macOS also normalises
> names to NFD where everyone else uses NFC, so an Arabic name can round-trip
> byte-for-byte and still compare unequal."

A web check (2026-08-23) corroborates this from the outside, independent of the
studio's own citations: the original ZIP spec encodes filenames as IBM437; PKWARE's
2007 APPNOTE 6.3.10 extension added an optional UTF-8 flag; **tool support for that
flag is inconsistent** — macOS's built-in "Compress" does not set it, which is the
exact asymmetry the in-code comment names — and portability guidance converges on the
same practical answer the studio already reached: keep entry names ASCII, carry real
Unicode content INSIDE the files (where UTF-8 is unambiguous) and in the outer
ZIP-file name (which the OS, not the ZIP spec, handles).
[filename encoding in Mac vs Windows — Apple Community](https://discussions.apple.com/thread/3771617);
[ZipArchive — Unicode Support](https://www.artpol-software.com/ZipArchive/KB/0610051525.aspx);
[zip.js #131 — Unicode character support in filenames from an OSX-created zip](https://github.com/gildas-lormeau/zip.js/issues/131);
[rubyzip wiki — Files with non-ASCII filenames](https://github.com/rubyzip/rubyzip/wiki/Files-with-non-ascii-filenames).

**Recommendation, stated plainly: keep ZIP entry names (folder and leaf) ASCII,
regardless of the chosen delivery language.** This is not a compromise the Arabic
choice should try to lift — it is a structural fact about the ZIP format's own tooling
ecosystem, already correctly decided for the project's own title (`publishFolderName`,
`publishArchiveFilename`) and it extends cleanly: an Arabic delivery language changes
the WORDS INSIDE the files and on the index page, never the physical folder/file
names on disk. The numbered top-level folders (`01-script`, `02-packaging`, …) already
read as language-neutral (a digit prefix, not an English word) and need no change
either way. The genuinely open sub-question — whether the ENGLISH-WORD leaf names
(`shot-list.csv`, `teleprompter.txt`, `captions-untimed.txt`) should become
transliterated Arabic-in-Latin-letters slugs (`qaimat-al-lqtat.csv`) when Arabic is
chosen, or stay the same English-word ASCII slugs with the Arabic content living
inside — is an owner decision, not a research question; see §5. This assessment's own
recommendation is to leave them as-is: they are filesystem-level identifiers a
recipient's OS and any script/automation reads, transliteration adds a second
unfamiliar vocabulary without solving anything the ASCII constraint didn't already
require, and the owner's own test sentence ("not a single English word in all of the
files DELIVERED") most naturally reads as being about what is written and displayed
inside/about each file, which the recipient actually reads — not the OS-level
filename, which behaves identically to how every other cross-language professional
tool (Netflix, Frame.io, MASV — already cited in `handoff-packet-naming-
conventions.md`) treats it.

### 3f. RTL table column order across renderers — new, web-checked 2026-08-23

**Verdict: MIXED — correct behavior is real but not universal across renderers, so
`dir="rtl"` on `<table>` alone should not be trusted as the only mechanism.**
A live W3C html spec issue, [w3c/html#820 — "How should RTL tables be
processed?"](https://github.com/w3c/html/issues/820), documents the actual browser
split: Blink and WebKit (Chrome, Safari, and modern Chromium Edge) apply `dir="rtl"`
to the table's own column ordering as expected — the first logical column renders on
the visual right — but Gecko (Firefox) and legacy IE/pre-Chromium Edge apply the
attribute only at the `<thead>`/`<tbody>`/individual-cell level, not to the table's
column layout itself, an inconsistency also visible in a long-standing Mozilla bug
report ([Bugzilla #47841](https://bugzilla.mozilla.org/show_bug.cgi?id=47841)).
**For this studio:** the packet's HTML pages are static files opened by an unknown
recipient in an unknown renderer (a browser, an email client's HTML preview, a
lightweight WebView) — the studio cannot assume Chromium/WebKit. The safer
construction (named for §4, not yet built) is to make the table's own row-building
code put the header/cell array in the CORRECT VISUAL ORDER for the chosen direction —
i.e., reverse the column array when the language is RTL, in the same `tablePage()`
function that already builds it from an ordered array — rather than emitting one
fixed English-left column order and relying on every renderer to flip it via `dir`
alone. This also sidesteps needing every recipient's renderer to agree, which the
citation above shows they do not.

## 4. Concrete build design for next session

### The seams, named

1. **A new pack-data shape: per-language packet chrome.** The cleanest extension of
   the existing pattern (§1a) is NOT a parallel translation of `DeliverablesProfile`/
   `PublishRecipe` wholesale — most of their fields (ids, artifact wiring, folder
   structure) are language-neutral. Instead, add one new small catalog type in
   `packages/packs/src`, e.g. `PublishChromeCatalog`, keyed by BCP 47 code
   (`'en' | 'ar'` to start, extensible), holding exactly the strings enumerated in
   §1c that have no home today: the index-page prose (title suffix, "Made from…"
   sentence template, the naming-rule paragraph, "Not in this folder", the SHA-256
   footer sentence, the "File"/"What it is"/"SHA-256" table headers), the bare table
   headers (`'#'`/`'Script line'`/`'Anchor'`/`'Card text'`, the pronunciation header
   row, the comments CSV header), the section headings in the editor handoff page
   (`'Pronunciation'`/`'Shorts to cut'`/`'Captions'`), the standing sentences
   (read-only notice, translator-note/do-not-translate/detached labels, the untimed-
   caption-draft header lines, `'CHOSEN:'`/`'also considered:'`), and the `'attached'`/
   `'detached'` status words (unified to ONE place instead of the three separate
   literals found in §1c). The EXISTING English-only fields already living in
   `DeliverablesProfile`/`PublishRecipe` (§1a) get a second language value the same
   way — either by making those fields themselves `Record<LanguageCode, string>`
   where a second language is needed, or by keeping English as the default and
   overlaying the chrome catalog's language-specific strings at serialize time. Either
   shape keeps the pack-is-data rule (ADR 0002); the next session should pick whichever
   reads more like the rest of the pack files it sits beside, a judgment call best made
   with the actual data in hand.
2. **Thread the chosen language through `PublishContext`.** `PublishContext`
   (`publish.ts:146-175`) already threads `labels`, `chapterClock`, `briefFields`,
   `format`, `pace` from the caller through to every serializer — this is the exact,
   proven seam. Add `language: { code: string; dir: 'ltr' | 'rtl' }` (or similar) to
   it, resolved once by the Hand-off view, and every serializer in `publish.ts` and
   every function in `deliverableExports.ts` (which already takes `labels` as a
   parameter — the same pattern extends without restructuring) reads the right chrome
   string and the right `dir` from it. No new plumbing pattern, just a new field on an
   already-threaded object.
3. **`dir` on every generated page and — per §3f — reversed column order for RTL, not
   just the attribute.** `tablePage()`, `publishIndexHtml()`, and `editorHandoffHtml()`
   each build their own `<html>` tag and header/row arrays; each needs `lang`/`dir`
   from the new context field, and `tablePage()`'s header/row construction needs to
   respect the chosen direction when assembling the column array (§3f), not rely on
   the browser to flip it.
4. **Numerals — call `toNumerals()`.** Any date, count, or duration rendered inside a
   packet page when Arabic is chosen (the "Made from … on {date}" sentence, the
   `m:ss` shorts duration, the chapter times) should run through `toNumerals()`
   (already shipped, §2) with the family the Arabic delivery-language choice implies —
   most naturally `arab` (Arabic-Indic), matching the numeral picker's own default
   ordering in `deliverableSpecs.ts:433-437`. This is a pure, already-tested function;
   the only new work is calling it from the right handful of sites.
5. **Bidi isolation for composed strings — promote `isolateNoticeText`.** Per the P10
   grounding entry (§2, §3b), promote the FSI…PDI helper from
   `StudioProvider.tsx:807` into a small, pure `packages/core` module (the entry
   itself names this as the exact next step, modelled on `numerals.ts`'s shape), and
   use it wherever a chrome label of one direction is glued to writer content of
   unknown direction — e.g. `` `${sectionTitle} (detached — check the line)` `` once
   `'(detached — check the line)'` becomes Arabic and `sectionTitle` may still be
   Latin-script, or vice versa.
6. **The language-choice control — Hand-off view, reusing the shipped picker
   pattern.** `PublishView.tsx` (~line 433, beside the existing `w-page-title
   pb-head__title` header) is the natural home. Per ADR 0046's addendum, the control
   should transcribe the ALREADY-SHIPPED "Add a language" `<select>` pattern in
   `DeliverablesView.tsx` (~line 913) rather than invent a new picker shape — a native
   `<select>` over a curated `LanguageOption[]` list (§2), not a new custom control.
7. **Which languages to offer.** The brief says "built extensibly, since the project
   may carry translations." The natural source is: English always (the default
   packet-chrome language, matching the studio's own UI language today per
   `rtl-and-localization.md`'s F5 finding that UI mirroring follows DISPLAY language,
   not content — the packet's chrome language is analogous to a display-language
   choice, not a content-language one); plus Arabic, either always offered or offered
   only when the project's `Translation` list contains an Arabic-coded entry
   (`isArabicCode`, already shipped) or the manuscript itself is predominantly Arabic
   (`documentIsPredominantlyArabic`, already shipped) — this exact gate is an owner
   decision, §5. Extending past English/Arabic later is then a pure data addition to
   the chrome catalog (§4.1) plus a `LanguageOption` entry, no new mechanism.
8. **Filenames — no change** to the ASCII-slug functions (`publishFolderName`,
   `publishEntryFilename`, `publishArchiveFilename`, `publishDocumentFolderNames`,
   `zip.ts`'s ASCII-caller contract). Per §3e, the recommendation is that these stay
   exactly as they are for every delivery language; only the WORDS inside the files
   and on the index page change. Flagged as an owner decision if the owner disagrees
   after reading §3e's reasoning (a transliterated-Arabic-slug option is not
   researched further here because it is a naming-taste question, not a compatibility
   one — the compatibility question is already closed).
9. **`PUBLISH_BUILDER_REVISION` will bump.** Per ADR 0021's own rule (a revision
   string tracks BEHAVIOUR, not just bytes for the current default), adding a language
   choice changes the packet's own bytes the moment Arabic is chosen, and — more
   subtly — every EXISTING English packet becomes byte-identical only if English stays
   the literal, unconditional default with the exact same strings it has today. The
   safest framing for the revision-history comment (following the existing pattern at
   `publish.ts:430-481`) is: "English-language packets are unchanged; a new
   `language` context field and per-language chrome catalog are added, changing bytes
   only for a writer who picks a non-English delivery language" — worth stating
   explicitly in the same style as the other dated revision notes, so a later reader
   can tell at a glance which writers' packets actually changed.

### What this build does NOT need to touch

- `PUBLISH_SERIALIZERS`' underlying DATA logic (which artifact reads which document
  field) — untouched; only the STRINGS each one interpolates change.
- The ZIP writer, the SHA-256 manifest, the packet engine (`deliverables.ts`) — none of
  this is language-aware today and none of it needs to become so; they operate on
  already-serialized bytes and filenames, both unaffected by the language choice
  (§4.8).
- `toAutocue`/`toMarkdown` (`export.ts`) — confirmed to inject no chrome text of their
  own; the teleprompter and manuscript files are already 100% the writer's own words in
  the writer's own language, and need no localization work at all.

## 5. Owner decisions to make before (or during) the build

1. **Filenames: ASCII-word slugs (current, e.g. `shot-list.csv`) vs. transliterated
   Arabic-in-Latin-letters slugs (e.g. `qaimat-al-lqtat.csv`) when Arabic is chosen.**
   This assessment recommends leaving them exactly as-is (§3e, §4.8) — the ZIP-safety
   reasoning is settled either way, so this is purely a naming-taste call. State
   plainly if the owner's "not a single English word" test is meant to reach the
   on-disk filenames themselves, not just what is written inside and about each file.
2. **Offer Arabic always, or only when the project has Arabic content?** (§4.7) Reuse
   `isArabicCode` against the project's `Translation` list, `documentIsPredominantlyArabic`
   against the manuscript, both — or offer it unconditionally as a display-language
   choice independent of content (the way the studio's own UI language would work, per
   the F5 corpus finding that display language and content language are properly
   separate concerns). This is exactly the "feature availability is data per project
   type" question CLAUDE.md's working rules already name, and the real gate should be
   named explicitly rather than defaulted silently.
3. **Should `paceBasis()`'s shared sentence (§1d) gain a language-aware form, and if
   so, does that ripple into the in-app status bar / Packaging view that already
   render it in English?** Localizing it for the packet alone while the in-app UI
   stays English is a real, visible inconsistency (the same measurement described two
   ways depending on where it is read) — worth a decision rather than an accident.
4. **Scope of language catalog v1: English + Arabic only, or build the
   `Record<LanguageCode, …>` shape open for the project's other added translations
   from day one?** The brief's own framing ("built extensibly") suggests the shape
   should be open, but WHICH of the project's translations actually gets a full
   chrome-catalog entry in the first build (just Arabic, or every added `Translation`)
   is a scope call the next session needs before starting, not one it should infer.
5. **Do the two near-duplicate shot-list notes (§1b — the pack's `shotListNote` vs.
   `shotListHtml()`'s own hardcoded note) get merged into one data field as part of
   this pass, or left as a separately-flagged small cleanup?** Not required for the
   language feature to work, but a localization pass is naturally when a maintainer
   notices and fixes this kind of drift, and doing it separately later means writing
   the Arabic version of BOTH sentences instead of one.

## Sources

Corpus entries reused (see `docs/studio/research/INDEX.md` for full context):
[`rtl-and-localization.md`](../research/rtl-and-localization.md) (display-vs-content
direction, bidi hazard classes, numeral display, the FSI/PDI isolate mechanism),
[`archival-package-manifests-and-multilingual-html.md`](../research/archival-package-manifests-and-multilingual-html.md)
(BagIt/RO-Crate package-preview precedent; W3C `lang`/`dir` guidance for mixed-language
HTML), [`register-and-language-variety.md`](../research/register-and-language-variety.md)
(BCP 47 language picker precedent, Arabic variety subtags),
[`handoff-packet-naming-conventions.md`](../research/handoff-packet-naming-conventions.md)
(Netflix/Frame.io/MASV filename conventions, corroborating the "filenames stay ASCII,
project-name-first" rule this assessment extends to the language question).

Codebase, read directly for this assessment (2026-08-23):
`packages/core/src/publish.ts`, `packages/core/src/deliverableExports.ts`,
`packages/core/src/zip.ts`, `packages/core/src/numerals.ts`,
`packages/core/src/translations.ts`, `packages/core/src/targets.ts` (`paceBasis`),
`packages/core/src/document.ts` (`documentIsPredominantlyArabic`),
`packages/core/src/types.ts` (`Format.deliverableSetIds`),
`packages/packs/src/deliverableSpecs.ts`, `packages/packs/src/publishRecipes.ts`,
`apps/studio/src/pages/editor/deliverables/exportLabels.ts`,
`apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx` (the "Add a language"
picker), `apps/studio/src/pages/editor/publish/PublishView.tsx`,
`apps/studio/src/features/session/StudioProvider.tsx` (`isolateNoticeText`).

Web, checked 2026-08-23 (network available; both searches corroborate rather than
overturn existing findings):

- [w3c/html#820 — "How should RTL tables be processed?"](https://github.com/w3c/html/issues/820)
- [Mozilla Bugzilla #47841 — Problem displaying table with attribute dir="rtl"](https://bugzilla.mozilla.org/show_bug.cgi?id=47841)
- [Apple Community — filename encoding in Mac vs Windows](https://discussions.apple.com/thread/3771617)
- [ZipArchive — Unicode Support: Using Non-English Characters in Filenames](https://www.artpol-software.com/ZipArchive/KB/0610051525.aspx)
- [zip.js #131 — Unicode character support in filenames when reading a zip created in OSX](https://github.com/gildas-lormeau/zip.js/issues/131)
- [rubyzip wiki — Files with non-ASCII filenames](https://github.com/rubyzip/rubyzip/wiki/Files-with-non-ascii-filenames)

Not written back to `research/INDEX.md` or committed, per the brief's explicit
instruction for this pass (discovery/assessment only). If a next session builds from
this, the corpus-write-back rule (CLAUDE.md, Working rules) applies to THAT session's
commit, not this one.
