# ADR 0107 — bilingual Arabic hand-off filenames, and two corrected labels

- Status: accepted. Amended 2026-12-30: the working notes' files have an Arabic name too, and a long name is cut (ADR 0243 §5).
- Date: 2026-08-23
- Owner directive, overriding the ASCII-only entry-name rule ADR 0030 Part 5 ("R8, GAP
  17") first decided and ADR 0086 restated and extended (dated folders, the `master.md`
  rename, subfolders, the naming-rule paragraph). Builds on ADR 0021 (the packet
  engine's revision contract), ADR 0027 (File ▸ Hand off), ADR 0101/ADR 0102 (the
  packet's own delivery language and its picker), ADR 0104 (the localization tail),
  ADR 0105/ADR 0106 (the two most recent `PUBLISH_BUILDER_REVISION` bumps).
- Grounding: `docs/studio/research/arabic-video-production-naming-conventions.md`
  (checked 2026-08-23) — real MENA production/YouTube-creator usage, official
  Google/YouTube Arabic help strings, and the current (2025–2026) cross-platform truth
  about Arabic filenames inside a `.zip`.

## Context

When a writer runs File ▸ Hand off in Arabic (ADR 0101/0102), every WORD inside the
packet is Arabic — the index page, the packaging text, the script — but the FILE and
FOLDER names the ZIP actually writes stayed English: `03-deliverables/shot-list/
{slug}-shot-list.csv`, unchanged regardless of the chosen delivery language. The owner's
complaint was direct: a fully-Arabic packet whose own names are the one thing that
never speaks Arabic reads as unfinished.

The reason the names were English was a real, considered decision, not an oversight —
ADR 0030/ADR 0086 both state it: ZIP readers disagree about non-ASCII entry names, and
macOS normalises them differently from everyone else, so the studio's rule was "keep
Arabic OUT of zip entry paths, carry it inside file CONTENTS instead," with the
project's real (Arabic-including) title still reaching the recipient through the ZIP's
OWN filename (`publishArchiveFilename`, which the operating system already handles in
UTF-8) and printed at the top of the index page.

## Decision

**The owner's live decision outranks the written record (CLAUDE.md's own standing
rule).** For an ARABIC delivery only, entry names inside the ZIP — and the matching
folder headings / file paths on `00-START-HERE.html` — are **BILINGUAL**: the Arabic
term first (the packet's own reading direction leads), a hyphen, then the English word
— `قائمة-اللقطات-shot-list.csv`, `03-التسليمات-deliverables/`. **An English delivery is
unchanged, but for a title with Arabic in it (§4).** This does not reverse the ASCII-safety
reasoning ADR 0030/0086 gave; it answers it differently: the English half of every
bilingual name stays the ASCII fallback the old rule existed to guarantee, so if a
recipient's unzip tool garbles the Arabic half, the English half still reads. The
research corpus (Part 2) found no direct precedent for this exact pattern (one filename
carrying both scripts for the same concept — the well-attested adjacent convention,
language-code suffixes like `file.ar.srt`, solves a different problem: which language a
file's *content* is in, not how a recipient recognises its name) and said so plainly;
this is a reasoned construction from adjacent real conventions, not a transcribed
standard, and the ADR states that rather than dressing it up as one.

### 1. `arabicName`, carried ALONGSIDE the machinery key, never replacing it

`packages/core/src/publish.ts` gains two new optional fields:

- `PublishFolder.arabicName?: string` — for a top-level folder (`01-script`,
  `03-deliverables`, …).
- `PublishFile.arabicName?: string` — for one file's own leaf name.
- `PublishFile.subfolderArabicName?: string` — for that file's `subfolder`, which is a
  plain string (not a `PublishFolder` object), so it cannot carry an `arabicName` of its
  own and needs this sibling field instead. Two files sharing one subfolder
  (`shot-list.csv`/`shot-list.html`, both `subfolder: 'shot-list'`) both carry the SAME
  term, so both land in the one decorated folder rather than two differently-named ones.

`name`/`filename`/`subfolder` stay exactly what they always were — the ASCII machinery
keys `selectedPublishItems`, `buildPublishRegistry`, `folderOf`/`subfolderOf` and the
engine's own `safeLeafFilename` guard (`deliverables.ts:715`) all read. Nothing about
assembly, digesting, or the engine's validation changed.

### 2. Populated by the overlay, from a new `filenameTerms` map

`packages/packs/src/publishRecipeVocab.ts`'s `PublishRecipeVocabOverlay` gains
`filenameTerms: { folders: Record<string, string>; files: Record<string, string> }`.
`folders` covers BOTH a top-level `PublishFolder.name` and a `PublishFile.subfolder`
string — both are folder-like path SEGMENTS the same decoration helper handles — keyed
by that ASCII name; `files` covers a `PublishFile.artifactId`. `publishRecipeFor`
(unchanged in every other respect) now also sets `folder.arabicName`,
`file.arabicName` and `file.subfolderArabicName` from these maps when it builds the
translated recipe. A key with no entry leaves that segment English even inside an
Arabic delivery — never a guessed term. English/uncatalogued input still returns the
exact SAME `recipe` object by reference, so this changes nothing about the byte-identical
English path.

### 3. One shared decoration helper, used by BOTH consumers — the load-bearing invariant

Two small functions, exported from `publish.ts`:

- **`localizedFolderSegment(name, arabicName, rtl)`** — a numbered folder (`^(\d+)-
  (.+)$`) decorates as `NN-{arabicName}-word` (the number leads, for sort order); a
  non-numbered segment (a subfolder) decorates as `{arabicName}-{name}`. Returns `name`
  unchanged when `!rtl` or `arabicName` is `undefined`.
- **`localizedLeaf(filename, arabicName, rtl)`** — `{arabicName}-{filename}`, same
  double guard.

**Both `publishArchive` (the ZIP paths) and `publishIndexHtml` (the index page's own
folder headings and each file row's subfolder-in-path cell) call these exact two
functions, fed by the SAME `arabicName`/`subfolderArabicName` fields off the SAME
(already-overlay-translated) `PublishRecipe`.** This is the invariant the brief named as
load-bearing: an index that described a different path than the ZIP actually holds would
be worse than no localization at all. A file's LEAF name needs no separate decoration
inside `publishIndexHtml` at all — it reads `entry.filename` off the manifest, which
`publishArchive` already wrote as the fully-decorated, prefixed name, so the two
mechanically cannot disagree there; only the folder/subfolder SEGMENTS (which the index
renders as a heading and a per-row cell, not from the manifest) needed their own call to
the shared helper.

One dynamic case needed the same treatment explicitly: `publishItemsForArchive`
(ADR 0106, B10) mints one extra `PublishFile` per document translation for the captions
item, at archive-build time — outside the overlay, since a translation's file has no
recipe entry to read one from. Left alone, an Arabic delivery would land the STATIC
caption draft in a decorated `الترجمة-captions/` folder and every PER-TRANSLATION file
beside it in an undecorated `captions/` — two different folders for one logical group.
Fixed by copying `arabicName`/`subfolderArabicName` from the base captions file onto
each per-translation file as it is minted, so all of them agree.

### 4. The project prefix + root folder, Arabic-preserved for Arabic delivery

`publishFolderName` gains a fourth, optional `rtl = false` parameter (every existing
caller is unaffected — none passes it). When true, the project title runs through a new
`arabicPreservingSlug` instead of the ASCII slug: it mirrors `publishArchiveFilename`'s
own cleaning regex (the same characters Windows/macOS/Linux all refuse, plus control
characters — Arabic is kept, nothing else is) but joins the surviving words on HYPHENS
rather than spaces, because this name goes into a ZIP entry path, not an OS download
filename. Falls back to the existing `'project'`/`document-N` behaviour when the result
is empty, exactly as before. Only `publishArchive` passes `rtl` (derived from
`options.language?.dir === 'rtl'`); `publishDocumentFolderNames` (the per-DOCUMENT
folder a multi-document job uses) takes no `rtl`.

**A title with Arabic in it keeps it in an English delivery too** (2026-12-26), in the root
folder, in the files' names and in a document's own folder. The rest of an English delivery's
names stay ASCII. Without this «روا افتتاح الرياض 2027» was handed off as `2027`, and an Arabic
document as `document-3`.

### 5. `00-START-HERE.html` keeps its own name

Unchanged, on purpose — it is the one file meant to be found BY its own name (the front
door), and its CONTENT was already fully Arabic since ADR 0101.

### 6. Two existing Arabic LABELS corrected to the researched convention

In the same overlay, not a new file:

- **Tags: "الوسوم" → "العلامات".** YouTube's own official Arabic help string for "tags"
  (`support.google.com/youtube` help page, fetched 2026-08-23) is "العلامات"; the
  studio's prior choice, "الوسوم", is a real and common Arabic word for "tag" generally
  but does not match the platform the recipient actually types into. Corrected in
  `items.packaging.note` and `fileNotes['publish.packaging.tags']`.
- **Script register: "النص" → "السكريبت"** for the `script` ITEM's own label (owner
  decision, creator register) — the corpus found Arabic YouTube-creator usage settles on
  the transliteration "سكريبت" for the artifact itself, day to day, while "النص" (the
  formal/MSA word) remains correct and is left UNCHANGED as the FOLDER's own longer
  label ("النص — للقراءة والقراءة منه") a few lines above it in the same file. Both
  words are real; this is a register choice for one specific string, not a wholesale
  rewrite.

These are the two HIGH-CONFIDENCE corrections the corpus flagged. A fuller pass over the
rest of the catalog (and `deliverablesVocab.ts`'s own labels) is explicitly NOT done here
— named under "What's left" below.

## The term map (owner-verify, like every other Arabic string in this catalog)

Transcribed from `research/arabic-video-production-naming-conventions.md`; **every term
below needs the same native-speaker verification ADR 0101/0102 already flag for the rest
of this catalog** before a real delivery relies on it.

**Folders / subfolders** (`filenameTerms.folders`):

| Key | Arabic term | Confidence |
|---|---|---|
| `01-script` | السكريبت | settled, split by register (creator usage) |
| `02-packaging` | التغليف | ⚠ no MENA trade term found — literal composition |
| `03-deliverables` | التسليمات | ⚠ no MENA trade term found — literal composition |
| `04-working-notes` | مواد-الكاتب | ⚠ studio-internal concept — literal composition |
| `shot-list` | قائمة-اللقطات | mixed/unresolved — grammatically correct, not confirmed as a professional idiom |
| `on-screen-text` | نص-الشاشة | reasonable composition |
| `quote-cards` | بطاقات-اقتباس | reasonable composition, a real alternative exists (Canva: ملصق اقتباس) |
| `captions` | الترجمة | settled (official), narrower than "التسميات التوضيحية" — see flag below |
| `pronunciation` | النطق | plain correct MSA, no trade term to check against |
| `shorts` | *(kept, undecorated — a product name; deliberately no entry)* | settled |

**Files** (`filenameTerms.files`, by `artifactId`):

| artifactId | Arabic term | Confidence |
|---|---|---|
| `publish.script.teleprompter` | برومبتر | settled (equipment/trade register keeps the transliteration) |
| `publish.script.master` | السكريبت | same register choice as the folder above |
| `publish.script.sources` | النص-مع-المصادر | studio-specific artifact, literal composition |
| `publish.packaging.titles` | العناوين | settled (official) |
| `publish.packaging.thumbnail-text` | نص-المصغرة | reasonable composition off the confirmed official "الصورة المصغّرة" |
| `publish.packaging.description` | الوصف | settled (official) |
| `publish.packaging.chapters` | الفصول | settled (official) |
| `publish.packaging.tags` | العلامات | settled (official) — see §6 correction above |
| `publish.packaging.pinned-comment` | التعليق-المثبت | settled (official) |
| `publish.deliverables.handoff` | تسليم-المونتاج | ⚠ studio-specific bundling artifact, literal composition |
| `publish.deliverables.shot-list-csv`/`-html` | قائمة-اللقطات | mixed/unresolved, as above |
| `publish.deliverables.on-screen-text-csv`/`-html` | نص-الشاشة | reasonable composition |
| `publish.deliverables.quote-cards-txt`/`-html` | بطاقات-اقتباس | reasonable composition |
| `publish.deliverables.captions` | الترجمة | settled (official), see flag below |
| `publish.deliverables.pronunciation-csv`/`-html` | النطق | plain correct MSA |
| `publish.deliverables.shorts-csv`/`-html` | *(kept, undecorated — same reasoning as the `shorts` subfolder)* | settled |

**Every `artifactId` above was matched against a real entry in `publishRecipes.ts`** — none
was guessed. The two internal/working-notes artifacts (`publish.internal.research`,
`publish.internal.comments`) and the JOB-scoped `publish.internal.brief` are
absent from the corpus, which found no settled trade term for any of them. They stayed
in English until 2026-12-30, and have since had the plain Arabic word beside the English
one, as every other file does. These words wait for a native reading (A12).

**Flags worth carrying forward, not acted on here** (from the corpus's "Found along the
way" section): YouTube's own captions-vs-translation split is genuinely two different
Arabic words ("التسميات التوضيحية" for the captions object itself, "الترجمة" for the
general translate/subtitle feature) — this catalog uses the broader, more natural
"الترجمة" for both the `captions` subfolder and the `publish.deliverables.captions`
file, which is a defensible but not the most literally-precise choice; "الثلث السفلي"
(lower third) is a real, narrower broadcast term the studio's bundled `on-screen-text`
deliverable does not currently surface, relevant only if that deliverable is ever split.

## Byte-identity

**English packets are unchanged, byte for byte.** Mechanism: `rtl` is computed once, as
`(options.language ?? DEFAULT_PUBLISH_LANGUAGE).dir === 'rtl'`, and both
`localizedFolderSegment`/`localizedLeaf` return their ASCII input completely unmodified
whenever `!rtl` — independent of whether an `arabicName` was even supplied. Evidence:

- The full pre-existing `publish.test.ts` suite (66 tests before this pass) passes with
  **zero modified assertions** — including the test that already exercises an
  Arabic-TITLED project handed off with NO language specified
  ('publishes an Arabic project into a valid archive whose files are still ASCII'),
  which still produces the exact `project-2026-08-16/...` ASCII fallback it always did,
  because `rtl` defaults false when no language is passed at all.
- A new explicit test in this pass builds a recipe fixture that DOES carry
  `arabicName`/`subfolderArabicName` data throughout (`RECIPE_AR`), then asserts that
  building the archive with no `language` and with an EXPLICIT `DEFAULT_PUBLISH_LANGUAGE`
  produce identical `paths` and `bytes` — and that both equal the exact plain-ASCII path
  list the un-decorated `RECIPE` fixture has always produced. This proves the bilingual
  DATA is inert, not merely unexercised, whenever the delivery language is English.

## Sample Arabic archive paths (from the new test fixture)

```
why-chernobyl-exploded-2026-08-16/01-script/why-chernobyl-exploded-teleprompter.txt
why-chernobyl-exploded-2026-08-16/02-packaging/why-chernobyl-exploded-title-options.txt
why-chernobyl-exploded-2026-08-16/03-التسليمات-deliverables/قائمة-اللقطات-shot-list/why-chernobyl-exploded-قائمة-اللقطات-shot-list.csv
why-chernobyl-exploded-2026-08-16/03-التسليمات-deliverables/قائمة-اللقطات-shot-list/why-chernobyl-exploded-قائمة-اللقطات-shot-list.html
why-chernobyl-exploded-2026-08-16/00-START-HERE.html
لماذا-انفجرت-تشيرنوبل-2026-08-16/01-script/لماذا-انفجرت-تشيرنوبل-teleprompter.txt
```
(The last line: an Arabic-titled project, root and leaf prefix Arabic-preserved rather
than falling back to `project`.)

## Consequences

- **`PUBLISH_BUILDER_REVISION` `2026-08-23m` → `2026-08-23n`**, with one dated paragraph
  (ADR 0021 §5).
- **Tests:** `publish.test.ts` 66 → 78 (+12: 7 archive/index-level behavioural tests, 1
  Arabic-title-preservation test, 1 English-stays-inert equality test, 4 direct unit
  tests of the two shared helpers' branches). Core 1088 → 1100; studio 1556 unaffected
  by count (no `apps/studio` file touched — `PublishView.tsx`'s own on-screen checklist
  stays English-only, unchanged, per ADR 0101's own explicit prior decision, restated
  below).
- **No vocabulary/pattern/precedent/standingProse row.** This is packet-content and ZIP
  filenames, not app UI — no new writer-facing control, string, or interactive surface.
  Confirmed: all three guards (`vocabulary.test.ts`, `patterns.test.ts`,
  `precedents.test.ts`) pass unchanged, and the studio test COUNT is identical
  before/after (1556), which it would not be if any of those tables had gained a row.
- **No `FR-U###` row moved.** `node tools/check-studio-feature-register.mjs` reports the
  same 60 Bucket B + 40 Bucket D rows as before this pass.
- **`OPEN-QUESTIONS.md`'s "localization filename call (ASCII vs Arabic)" item is now
  DECIDED** (bilingual, owner directive, this ADR) — see the dated top entry in
  `NOW.md` and the ★ block in `HANDOFF.md`.

## Explicitly out of scope (named, not silently dropped)

- **`PublishView.tsx`'s on-screen checklist stays English-only.** This was ADR 0101's own
  explicit decision (its file-header doc comment states it directly), not something this
  pass revisits — the on-screen preview (including the per-file name list at
  `PublishView.tsx:774-778`) will keep showing plain ASCII names even when Arabic is
  selected, which is a pre-existing, named mismatch between the preview and the
  delivered packet, not a new one this pass introduces.
- **Per-DOCUMENT folder names** (`publishDocumentFolderNames`, used only when a job hands
  off more than one document) stay ASCII-only. The brief's architecture named only the
  project-level root/prefix as Arabic-preserving; extending the same treatment to
  per-document folders is a small, separate follow-up if the owner wants it.
- **A fuller Arabic label/`deliverablesVocab.ts` convention pass** remains open — only
  the two highest-confidence corrections (tags, script register) were made here, per the
  brief's own instruction not to rewrite the whole catalog in passing.
- **The "الترجمة" vs "التسميات التوضيحية" captions/translation split**, and **"الثلث
  السفلي"** as a narrower on-screen-text term, are recorded as flags (above) for a future
  pass, not acted on now.
- **Verifying the Arabic strings with a native speaker** — still open, same standing flag
  as every other Arabic string in this project since ADR 0101.
