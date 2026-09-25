# The Arabic audit — every surface, every element, every break (2026-09-25)

Model: Fable 5.1. Read-only. Paths are from the worktree root at `70733db2`. "Kept" means
the element is right for an Arabic writer as it stands; "changed" means it needs the fix
named in §B; "gone" means the element should not stand in an Arabic project at all (none
qualifies: every English word in an Arabic project is chrome under D11 / FR-U216, reported
in the last column, never removed here). First-hand ids (S, A, P, H, T, L) are the main
session's walk; "verify" marks a break read from the code and not yet seen in a browser.

## A. Surface by surface

### A1. The page (canvas)

| Element | Where | Direction and language today | State | English inside the Arabic |
|---|---|---|---|---|
| Document title `<h1 class="pc-title">` | `packages/core/src/canvasSchema.ts:80`; `canvas.css:46-58` | `dir="auto"`; `lang` decoration (`passageLanguage.ts:58-66`); Fraunces → Newsreader → Noto Naskh | kept; **changed** for `letter-spacing: -0.01em` (`canvas.css:56`) on Arabic letters (B2.5) | — |
| Section box `<section class="pc-section">` | `canvasSchema.ts:96`; `canvas.css:61-65` `position: relative` | no `dir` | **changed** (B1.1): the hover tools are positioned against it | — |
| Heading `<h2 class="pc-heading">` | `canvasSchema.ts:123-141`; `canvas.css:69-81` flex, `padding-inline-end: 10rem` | no `dir`; only the inner span is `dir="auto"` | **changed** (B1.1): S1, the title stands ~160px in from the right and wraps at half the column | — |
| Rule mark `.pc-heading::before` | `canvas.css:98-103` | first flex item of an LTR line | **changed** (B1.1): S2, stays left of an Arabic title | — |
| Role marker `<button class="pc-marker">` | `canvasSchema.ts:130-139`; `canvas.css:123-135`; label from `roleLabel()` `InspectorTab.tsx:204-205`; suppressed when title equals label `ProseCanvas.tsx:443-450` | `lang` = page's (`sectionTools.ts:20-27`); `text-transform: uppercase`, `letter-spacing: 0.14em` | **changed** (B1.1): S6, at the far end from an Arabic title; B2.2 in waiting if it ever carries `labels.ar` | HOOK, CONTEXT, PAYOFF BEAT, CTA |
| Heading text `<span class="pc-heading-text" dir="auto">` | `canvasSchema.ts:123`; `canvas.css:249-256` `flex: 1; min-inline-size: 0` | `dir="auto"`, inline `lang` decoration | kept | — |
| Empty heading after a split | S4; no `data-placeholder` on headings (`canvas.css:280` is `.pc-para` only); marker shows because `''` differs from the label | — | meets the sections pass: the caret sits in an empty span beside an English marker | HOOK |
| Hover tools `.ed-section-tools` (+ ×, "Short", "N takes", "N sources") | `sectionTools.ts:385-430`; `editor.css:1300-1303` `position: absolute; inset-inline-end: 0`; `marks.css:303-306` | positioned against `.pc-section`, which has no `dir` | **changed** (B1.1): S3, the pill sits over the Arabic title's start | Short, 3 takes, 2 sources |
| Paragraph `<p class="pc-para">` | `canvasSchema.ts:159`; `canvas.css:263-277` | `dir` = the writer's (ADR 0175) or `auto`; `lang` decoration; `text-align` unset → start | kept | — |
| Paragraph placeholder | `canvas.css:280-292` `inset-inline-start: 0` | an empty paragraph resolves `ltr`, so the English word sits at the left | kept (chrome) | Write… |
| Direction pair in the toolbar | `ProseCanvas.tsx:1069-1075`; `paragraphDirection.ts` | per paragraph, stored | kept (the Docs/Word/Pages control) | — |
| Promise badge, Held Beat badge | `sectionTools.ts:262-357` `dir="ltr"`, page `lang`; `canvas.css:176, 227` tracking | own `dir`, so the heading's first-strong scan is not flipped | kept; English chrome | Setup, Payoff, Held Beat, Held Beats · 2 |
| Delivery marker | `sectionTools.ts:139-162` `dir="auto"`; `marks.css:498-516` `letter-spacing: 0.04em` (:509) | own `dir` (measured 2026-09-03 in the file's comment); label = the mark's on-screen English (`DeliverablesView.tsx:545-547`) | kept for direction; B2.2 if the label is ever Arabic | To camera 2 |
| Pronunciation guide, breath mark | `sectionTools.ts:172-249`; `.ed-pronunciation-marker { white-space: nowrap }` | `dir="auto"` / none needed | kept | (chur-NOH-bil) |
| Comments | `comments/CommentCard.tsx:107, 148, 203, 260, 331` `autoDir`/`<Bidi>`; `:44` `toLocaleString(undefined, …)` | per field | kept; the timestamp follows the browser locale | Reply, Resolve (chrome) |
| Takes | `InspectorTab.tsx:747 dir="ltr"` (of), `:821, 904 autoDir` | per field | kept | 3 takes |
| Held Beats card | `InspectorTab.tsx:1350 dir="ltr"` (seconds), `:1361 autoDir`, `:1530-1531` | per field | kept | No intention entered. |
| Find highlights, source underlines, screen-note anchors | `marks.css` rungs 1–5 | drawn on the text, no direction of their own | kept; verify translucent highlights on Arabic joins (gap #221) | — |
| Writer's italic | `marks.css:330-338` | synthetic oblique on Arabic, recorded (ADR 0035 §3) | kept by ruling | — |

### A2. The tree

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Row `.pt-row` | `ProjectTree.tsx:298-340`; `projectTree.css:132-146` flex, `white-space: nowrap` | LTR row (chrome) | kept | — |
| Label `.pt-label` | `ProjectTree.tsx:416-418` `<Bidi>`; `projectTree.css:242-246` `overflow: hidden; text-overflow: ellipsis` | the `<span>` has no `dir`; the `<bdi>` inside is RTL | **changed** (B1.2): S7, a long Arabic title is clipped at its START ("المصب عبر سبع قرى …" is the title's tail) and there is no way to read it whole (the CSS comment at `:151-152` promises a `title` attribute; the row carries none: no `title=` in `ProjectTree.tsx`) | Untitled section |
| Role note `.pt-note` | `ProjectTree.tsx:421`; `projectTreeModel.ts:635-642` | after the label, LTR order: "المقدمة Hook" | kept (chrome word) | Hook |
| Hover pair `.pt-move`, `.pt-add` | `projectTree.css:335-356` `position: absolute; inset-inline-end` | overlays the row's end; a long Arabic label fills to that end | **changed** (B1.3): S7, the chevrons are drawn over the title | — |
| Current/location bars | `projectTree.css:169, 174, 190, 194` `box-shadow: inset 2px 0 0` | physical left | kept today; would not mirror with RTL chrome (§C) | — |
| Twisty | `projectTree.css:249-262` `rotate(90deg)` | "closed points along the reading direction" | kept today; §C | — |
| Highlight staleness (T2) | `ProjectTree.tsx`, the `is-current` model | not a direction fact | out of scope here; noted for the main session | — |
| Drag (S8) | `ProjectTree.tsx:302-319` HTML5 drag | not a direction fact | sections pass | — |

### A3. The Inspector

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Section name | `InspectorTab.tsx:2146-2147` `<Bidi>` in `.ed-insp-section-name` | RTL text in an LTR block, aligned to the chrome's edge | kept | Untitled section |
| Role select | `:1696-1718`; `titleCase()` `:185` for an unknown role | `<option>` = `slot.label` | kept (chrome data) | Hook ▾, No role |
| Words / Runtime / Plays / Time | `:2150`, `:1910-1921`, `:1651-1656`; `runtime.ts:166-179` | `toLocaleString('en-US')`; "min", "words a minute" | kept; B3.1 (digits rule) | Words, Runtime |
| Keywords, Sources, Promises, Carried in, Imported | `:274, 448-449, 1141-1274, 2090, 2104` | `autoDir` / `<Bidi>` | kept | Untitled setup |
| The dock not following the open surface (P2) | `EditorPage.tsx` | not a direction fact | out of scope; noted | — |

### A4. Promise strip

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Label | `PromiseStrip.tsx:81`; `editor.css:186-196` uppercase, 0.06em | English only | kept (chrome); A2/P3 | PROMISE |
| Idea · aim · title · hook | `PromiseStrip.tsx:88-113` each in `<Bidi>`; `editor.css:200-261` each `text-overflow: ellipsis` | RTL text in an LTR strip, LTR order, clipped at the block's end | **changed** (B1.4, verify): a long Arabic half clips at its start | — |
| Empty sentence | `PromiseStrip.tsx:115-118` | English | kept (chrome) | Write the one idea in the Brief… |

### A5. Brief

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Field labels, help, placeholders | `briefProfiles.ts`; `BriefView.tsx:160-166, 177, 193` | English pack data; fields `autoDir(value)` | kept; the placeholder is LTR until the writer types | The one idea; Who it's for; What they should do; The angle |
| Choice rows (campaign) | `BriefView.tsx:290-312` | English choices | kept | — |
| Import from a file | `BriefView.tsx:358-397` `<Bidi>` heading, `autoDir` text; aliases in `briefProfiles.ts` | Arabic headings recognised on import | kept | — |
| Read-back mark | `BriefView.tsx:206-207` | English | kept | — |

### A6. Materials, names/terms, keywords (layout only; the pass owns the acts)

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Material body, title, sources, links | `MaterialReader.tsx:368, 411, 618, 624, 708-712, 833-834, 1035-1036, 1249-1252, 1354-1364, 1588` | `autoDir` / `<Bidi>` | kept | e.g. a report or interview; Link or citation |
| Keyword heading `.w-label.mr-marks__keyword` | `MaterialReader.tsx:618`; `type.css:109-115` (no tracking) | `autoDir(keyword)` | kept | — |
| Terms, keyword board | `TermsView.tsx:180-206, 244, 265`; `KeywordBoardView.tsx:178-182, 207, 242` | `autoDir` per field, "never a language select" | kept | Word or name; What it is (optional) |

### A7. Packaging

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Title options, thumbnail texts, description, tags, sponsor fields, chapter labels | `PackagingView.tsx:280, 321, 485, 524` `autoDir` | right-align correctly (P1) | kept | Title; Thumbnail text; Description; Chapters; Tags; Chosen / Choose 2 |
| Arabic hygiene and bidi hazards on these fields | `PackagingView.tsx:203`; `checks.ts:724, 930` | findings with replacements | kept (help) | — |
| Description cap in characters and bytes | `packagingProfiles.ts:216-227` | "An Arabic letter is two bytes" | kept | — |
| Chapter lines appended to the description | `PackagingView.tsx:340-351`; `derivedChapters` | "0:00 title" per line inside one `dir="auto"` textarea (first strong character rules the whole box); the bidi-hazard check reports it | kept | Add the chapters |
| Preview title `.pk-frame__title`, snippet `.pk-frame__snippet` | `PackagingPreview.tsx:166-172` `<p>` with `<Bidi>` inside; `packaging.css:355, 363` `-webkit-line-clamp: 2` | the `<p>` has no `dir`; the clamp's ellipsis is placed at the LTR line end | **changed** (B1.5, verify) | — |
| Thumbnail text `.pk-thumb__text` | `PackagingPreview.tsx:115-117` `<Bidi>`; `packaging.css:404-411` `text-align: center` | centred, isolated | kept | No thumbnail text yet |
| Safe zones | `PackagingPreview.tsx:66-75` `top/left/width/height`; `packagingProfiles.ts:93-110, 275-317` | physical by design: "the destination's own UI chrome sits at a fixed screen position regardless of the writer's interface language" | kept (a recorded exception, correct) | zone labels |
| Duration badge `.pk-thumb__badge` | `packaging.css:430-432` `inset-block-end; inset-inline-end` | logical | kept; would mirror with the chrome, which the badge must NOT (YouTube's badge is bottom-right); §C | — |

### A8. Deliverables

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Shot list column heads | `DeliverablesView.tsx:379-380, 475-484`; `exportLabels.ts:31-36` (no language on screen) | English `profile.shotColumns`; `LONG_VIDEO_VOCAB_AR` reaches files only (`PublishView.tsx:323`) | kept (chrome); the Arabic exists | #, Passage, Start, End, Delivery, Visual, Footage type, Source, Notes, Remove |
| Shot rows: section group head, passage, visual, source, notes | `:499, 506-514, 555, 577, 586` `<Bidi>` / `autoDir` | per cell | kept | (empty passage) |
| Delivery mark, footage type selects | `:542-570` | English `<option>` labels | kept (chrome data) | To camera 2, B-roll |
| On-screen text and quote cards | `ScreenNotesView.tsx:208-214, 239-250, 279 dir="ltr" (seconds), 325, 364-373, 386-426` | `autoDir` / `<Bidi>`; the hold seconds `dir="ltr"` | kept | The words shown on the card |
| Captions | `:631-760`; cue `lang` from `passageLang`/`translationDir` (`:751`); 42 chars / 2 lines from the profile; graphemes (`captions.ts:41-44`) | per cue | kept; the "N captions · longest line N characters" line is chrome | Original (the script); caption(s) |
| Translations | `:932-1127`; `translationDir` on each field (`:824, 907`); languages `deliverableSpecs.ts:459-474`, varieties `:495-498`, numerals `:507`; Numerals preview `dir="ltr"` (`:1105`), `.dl-tr-numerals__preview` tracking 0.04em (`deliverables.css:862`, digits only) | per translation | kept; the source is never shown beside the target (`transcripts-captions-and-translation.md:431-486`) | Add a language…; Unspecified |
| Pronunciation | `:1310-1374` `autoDir` each | per field | kept | Say it like — chur-NOH-bil; Transliteration (optional); IPA; Variant |
| Shorts (hook, caption, picture) | `:1455-1636` `autoDir`; `.dl-sframe__title/__caption` ellipsis (`deliverables.css:495, 503`) | per field | kept; B1.4 class (verify) on the frame's title | Nothing written in this section yet. |
| Hand-off view (read only) | `HandoffView.tsx:128-282` `autoDir`/`<Bidi>` on every line | per line | kept | Read only |

### A9. Preview and teleprompter

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Preview lines | `PreviewLens.tsx:414` `dir={line.dir ?? 'auto'} lang={passageLang(line.text)}` | per line | kept | — |
| Preview cue kicker `.pv-cue` | `PreviewLens.tsx:399` `autoDir(block.header)`; `preview.css:90-97` uppercase, `letter-spacing: 0.04em` | the Arabic section title, tracked | **changed** (B2.3) | — |
| Overlays: lower third, quote card (`line-clamp: 3`, `preview.css:343`), camera, captions | `:435-460` | the caption text follows the language pick; overlays are frame chrome | kept; B1.5 class on the quote clamp (verify) | Captions, On-screen text, Frame |
| Prompter lines `.tp-line` | `TeleprompterLens.tsx:1156`; `teleprompter.css:171-177` `text-align: var(--tp-align, start)`, `overflow-wrap` | per line `dir`; T1: reads RTL at 48pt | kept | — |
| Prompter cue `[title]` `.tp-cue` | `TeleprompterLens.tsx:1121` `autoDir(block.header)`; `teleprompter.css:143-149` uppercase, `letter-spacing: 0.04em` | brackets mirror (T1); the letters are tracked | **changed** (B2.3) | — |
| Pronouncer `.tp-guide`, breath `.tp-breath` | `teleprompter.css:217-240` `unicode-bidi: isolate; white-space: nowrap` | isolated | kept | — |
| Readout, section count, pace link | `TeleprompterLens.tsx:781, 896-898, 1070`; `.tp-readout` is `.w-stamp` | `toLocaleString()`; English | kept (chrome); B3.1 | 25 words · 150 wpm; Section 1 of 4; Measured Arabic reads slower — set your own pace |
| Mirror | `teleprompter.css:130-133` `scaleX(-1)` | the beam-splitter flip, not direction | kept | — |

### A10. Hand off (page and files)

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Delivery language | `PublishView.tsx:244-256, 764-777`; default `documentIsPredominantlyArabic` | read from the writing (H1); `useState`, forgotten on reload; options only `ar`/`en` (`isPublishLanguageCatalogued`) | kept | Delivery language |
| Packet chrome, folders, notes | `publishChrome.ts` `PUBLISH_CHROME_AR`; `publishRecipeVocab.ts` `*_AR` | Arabic first pass (A12) | kept | — |
| Files: page `dir`, tables, digits, dates | `deliverableExports.ts:335, 373-406, 993, 1245`; `publish.ts` | `<html lang dir="rtl">`, columns reversed in code, `dir="auto"` per cell, `dir="ltr"` on timecodes, digits localized | kept | — |
| File names | `export.ts:1093-1101` `slugify` strips `[^a-z0-9-]` → `untitled` | every Arabic-titled file is `untitled.*`; ADR 0219 notes `untitled.untitled` keys | **changed** (B3.2) | — |
| Unsaved-edits sentence (H1) | `PublishView.tsx` | English | kept (chrome) | — |

### A11. Library, search, find/replace, cuts, versions

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Project card title | `ProjectRow.tsx:266-278` `<Bidi>`; rename field `autoDir` (`:249`) | RTL in an LTR heading | kept; L1 is a naming fact (the title is the type's label until the first-save ask, `ProjectBar.tsx:190-197`) | YouTube video (as title and as tag) |
| Card meta | `ProjectRow.tsx:315-323`; `library-format.ts:18-45` | English | kept (chrome) | No documents; 3 min ago |
| Trash row title `.doc-title` | `library.css:368-375` ellipsis | verify the element's `dir` | **changed** (B1.4 class, verify) | — |
| Library search | `LibraryPage.tsx:604-612`; `search.ts:29` `normalizeSearchText` | folded search; results `<Bidi>` | kept | — |
| Search result section stamp | `SearchResults.tsx:65` `<Bidi className="w-stamp w-stamp--accent …">`; `type.css:165-171` `letter-spacing: 0.06em; text-transform: uppercase` | an Arabic section title tracked at 0.06em | **changed** (B2.1) | — |
| Find and replace bar | `FindReplaceBar.tsx:116-118, 182-184` `autoDir`; `:77-80` "N of M" / "No results"; `:132` Match case | folded matching (`findReplace.ts`) | kept; "Match case" is inert for Arabic (chrome) | Find in document; Replace with; Match case |
| Cuts tray | `CutsTab.tsx:95-97, 115-119, 145` `autoDir` | per field | kept | Search cuts; Cut 3 min ago |
| Version history | `VersionHistoryPanel.tsx:104-107, 160, 224, 232, 253` `autoDir`; `:250` `toLocaleString()` + "words" | per field | kept; B3.1 | Name this draft; N words |

### A12. Campaign's documents

| Element | Where | Today | State | English |
|---|---|---|---|---|
| Sequence steps | `SequenceView.tsx:77, 113` `<Bidi>`, `autoDir` | per row | kept | email(s) (`sequenceProfiles.ts` `stepNoun`) |
| Side by side | `SideBySideLens.tsx:212-213, 232, 263-270, 287` `autoDir` + `<Bidi>`; `.w-label` heads (no tracking) | per column, per paragraph | kept | Untitled; Set aside |
| Ad cards | `AdCardLens.tsx:169, 174, 186 dir="auto"; :224-243 autoDir`; `adCards.css:185` clamp on `.ad-card__slot--clamped` | per line, the frame is the destination's own (`previewFrames.ts`) | kept; the clamp is on a `dir="auto"` element, so its ellipsis is right | the frame's grey bars |
| Timeline lanes | `TimelineLanes.tsx:146-147, 263, 292, 367-371 (dir="ltr" seconds)` | per card | kept | Nothing written yet. |

## B. Every RTL break, with its fix

Fixes are stated in logical CSS or `dir`, as the brief asks; none is applied.

### B1. A container with no `dir` around a bidi-isolated child (6, of which 4 first-hand)

| # | Break | Seen | Where | Fix |
|---|---|---|---|---|
| B1.1 | The heading line is LTR around an RTL title: the title sits 10rem in from the right edge and wraps early (S1); the rule mark stays left (S2); the tools pill covers the title's start (S3); the role marker stands at the far end (S6) | S1, S2, S3, S6 | `canvasSchema.ts:123-141` (no `dir` on the `<h2>`); `canvas.css:69-81` (`padding-inline-end: 10rem`), `:98-103` (`::before`); `editor.css:1300-1303` (`.ed-section-tools` against `.pc-section`) | Give the `<h2>` and its `<section>` a `dir` resolved from the title's letters — the paragraph already carries one (`canvasSchema.ts:159`), and `passageLanguage.ts` already decides the heading's `lang` per transaction and could set `dir` on the node the same way. With the heading `rtl`, every rule stays as written: `padding-inline-end` becomes the left gutter, `::before` leads from the right, `inset-inline-end` puts the pill at the left, the marker stands before the title in reading order. No physical property is needed. |
| B1.2 | A long Arabic tree label is clipped at its start; nothing shows it whole | S7 | `projectTree.css:242-246`; `ProjectTree.tsx:416-418` | `dir` on `.pt-label` from its text (`autoDir(row.label)` on the `<span>`, keeping `<Bidi>` inside for the LTR row), so `overflow` clips the logical end and the ellipsis stands at the left. Add the `title` attribute the stylesheet already promises (`:151-152`). |
| B1.3 | The hover pair is drawn over the end of a long label | S7 | `projectTree.css:335-356` | Reserve the pair's width on hover (`padding-inline-end` on `.pt-row:hover`) instead of overlaying, or keep the overlay and let B1.2 clip the label before it; same fix for English. |
| B1.4 | A long Arabic promise half, short-frame title or Trash title clips at its start (the same class as B1.2) | verify | `editor.css:200-261` (`.promise-strip__*`); `deliverables.css:495, 503`; `library.css:368-375` | `dir` on the truncating element from its text (`autoDir`), not only a `<Bidi>` inside it. |
| B1.5 | The packaging preview's title and snippet, and the preview lens's quote, are line-clamped in a block with no `dir`; the ellipsis falls at the LTR line end, the RTL line's start | verify | `PackagingPreview.tsx:166-172`; `packaging.css:355, 363`; `preview.css:343` | `autoDir(title)` on the `<p>` that clamps. |
| B1.6 | The empty heading a split leaves: the caret in an empty span beside an English marker, no placeholder (the paragraph has one) | S4 | `canvas.css:280` covers `.pc-para` only; `ProseCanvas.tsx:443-450` | Sections pass: a heading placeholder (`data-placeholder` on `.pc-heading-text`) and the marker's rule for an empty title; B1.1 gives the line its direction. |

### B2. Latin type treatment on Arabic letters (5, of which 1 first-hand adjacent)

| # | Break | Seen | Where | Fix |
|---|---|---|---|---|
| B2.1 | The library search result's section title is set in `.w-stamp`: `letter-spacing: 0.06em; text-transform: uppercase` on Arabic letters, which "breaks the joins" (`arabic-script-standards-and-typography.md` §7.3) | verify | `SearchResults.tsx:65`; `type.css:165-171` | `.w-stamp:lang(ar), .w-stamp[dir="rtl"] { letter-spacing: normal }` — or the writer's title in `.w-row-title` instead of a stamp. |
| B2.2 | `.pc-marker` (0.14em, uppercase) and `.ed-delivery-marker` (0.04em) — English today; the moment either shows `labels.ar` or the Arabic delivery catalogue the joins break | in waiting | `canvas.css:123-135`; `marks.css:498-516` | The same `:lang(ar)` reset, ready before the words change. |
| B2.3 | The teleprompter cue `[title]` and the preview cue: `letter-spacing: 0.04em` on the Arabic section title | T1 reads fine at a glance; the tracking is in the rule | `teleprompter.css:143-149`; `preview.css:90-97` | `.tp-cue:lang(ar), .pv-cue:lang(ar) { letter-spacing: normal }` — both elements already carry `lang` from `autoDir(block.header)`. |
| B2.4 | `.ed-ms-kicker` (0.1em), `.promise-strip__label` (0.06em), `.w-card-title` (0.12em): English chrome only today | none | `editor.css:1286-1294, 186-196`; `type.css:56-62` | Nothing now; the Arabic-chrome day (§C). |
| B2.5 | `.pc-title { letter-spacing: -0.01em }` tightens an Arabic document title's joins | verify | `canvas.css:56` | `.pc-title:lang(ar) { letter-spacing: normal }` (the `<h1>` carries `lang`). |

### B3. Not direction, but a break for the Arabic writer (3)

| # | Break | Seen | Where | Fix |
|---|---|---|---|---|
| B3.1 | Chrome digits follow two rules: `'en-US'` in the Inspector and status bar, the browser locale in the prompter and version history | code | `InspectorTab.tsx:1912-1916, 2150`; `runtime.ts:179, 277`; `TeleprompterLens.tsx:781`; `VersionHistoryPanel.tsx:250` | One rule (owner: which). The hand-off's Numerals choice is the studio's own precedent for a writer-set family. |
| B3.2 | Every file of an Arabic-titled document is `untitled.*` | code; ADR 0219 | `export.ts:1093-1101` | Owner decision: keep the Arabic title in the name (the zip writes the UTF-8 flag, production-naming entry Part 2) or a language-suffixed ASCII stem; no bilingual-filename precedent exists. |
| B3.3 | No `:lang(ar)` leading: Arabic body runs at the Latin 1.6 | code | `base.css:397`; no `:lang(` rule in the app | `.pc-para:lang(ar) { line-height: calc(var(--w-reading-leading) + 0.1) }` if the owner takes Material's figure; UAE/Dubai take none. |

**Totals: 14 breaks** — B1 six, B2 five, B3 three; first-hand or certain 9 (B1.1×4 counted as one line, B1.2, B1.3, B1.6, B2.3, B3.1, B3.2, B3.3), verify 5 (B1.4, B1.5, B2.1, B2.2, B2.5). By surface: page 4 (B1.1, B1.6, B2.2, B2.5) + leading (B3.3); tree 2; promise strip and frames 1 (B1.4); packaging/preview 1 (B1.5); teleprompter/preview cue 1 (B2.3); hand-off 1 (B3.2); library search 1 (B2.1); chrome digits 1 (B3.1).

## C. The chrome's own list, for the Arabic-interface day (D11; not designed)

Physical by nature and unmirrorable as written: `box-shadow: inset 2px 0 0` bars
(`projectTree.css:169-194`); `letter-spacing` + `text-transform` on `.w-stamp`, `.w-card-title`,
`.ed-ms-kicker`, `.promise-strip__label`, `.pc-marker`; `←` U+2190 in `BackControl.tsx`
(rule recorded at `:15-23`); the twisty's `rotate(90deg)`; the thumbnail duration badge and
the safe zones, which must stay physical because the destination's chrome does. Everything
else is logical already (one exception, `tension.css:170`, ADR 0125), and every writer
string is isolated.
