# A whole project in Arabic, end to end — the grounding record (2026-09-25)

Model: Fable 5.1 (`claude-fable-5-1`). Read-only pass; nothing in the repository changed.
Brief: `scratchpad/arabic-project-journey-brief-2026-09-25.md`. Tree: worktree
`.claude/worktrees/agent-a2c1ab51e7aaed192` at HEAD `70733db2`.

Method. The corpus first (`docs/studio/research/INDEX.md` whole, then every Arabic and RTL
entry named below), then the record (CHARTER p7; ADRs 0183, 0125, 0101, 0104, 0164, 0175,
0203, 0219, 0237, 0240 §5), then every surface's code and stylesheet with `file:line`. No
web search was run; every fact below is quoted from a corpus entry with the date that entry
gives for its own fetch, or from a file in the tree, or from the main session's first-hand
walk (`scratchpad/first-hand-arabic-walk-2026-09-25.md`, ids S1–S9, A1–A3, P1–P3, H1, T1–T2,
L1–L2). Where the corpus has nothing, the line says **not found**. No Arabic word below is
mine: each comes from a named source or from the tree, and the ones no source settles are
marked for the owner's native check.

Corpus entries read whole: `arabic-writing-software.md`, `arabic-script-standards-and-typography.md`,
`arabic-read-aloud-and-handoff.md`, `arabic-editorial-style-and-language-technology.md`,
`arabic-invocable-operations.md`, `arabic-section-role-words.md`,
`arabic-video-production-naming-conventions.md`, `rtl-and-localization.md`,
`rtl-chrome-hardening-and-logical-css.md`, `rtl-path-separator-conventions.md`,
`register-and-language-variety.md`, `mobile-text-editing-and-rtl.md`,
`copywriting-discovery-arabic-and-mena-market.md`, `transcripts-captions-and-translation.md`,
`seeded-section-templates-and-roles.md`, `archival-package-manifests-and-multilingual-html.md`.

The four outputs: this record; `journeys/writing-a-project-in-arabic.md` and
`journeys/a-project-in-both-languages.md`; `patterns/a-documents-language-and-direction.md`
and `patterns/find-in-arabic-text.md`; `arabic-audit-2026-09-25.md` (every surface, every
break, with its fix). `progress.md` holds the log.

---

## 1. A project's language (Q1)

### 1.1 How the precedents decide a document's language

| Product | What decides direction and language | Scope | The words | Source (as the corpus fetched it) |
|---|---|---|---|---|
| Google Docs | Nothing is declared. An account checkbox **"Always show right-to-left controls"** pins the controls on; otherwise they "surface automatically when a document contains RTL text or the user types in an RTL language". A **"Paragraph direction"** toolbar button sets one paragraph. **Column order** at Format ▸ Table ▸ Table properties. In Sheets, typing switches the cell "automatically… It will switch back if you start to type in a left-to-right language." Google ships "direction and nothing Arabic-typographic at all". | account (controls) · paragraph · table column · sheet/cell | "Always show right-to-left controls"; "Paragraph direction"; "Column order" | `arabic-writing-software.md:204-226`; https://support.google.com/docs/answer/65166?hl=en&co=GENIE.Platform%3DDesktop, fetched 2026-09-03 |
| Google Docs File ▸ Language (the spelling language) | **Not found** in the corpus. | — | — | — |
| Microsoft Word | File ▸ Options ▸ Language: an **"Add a Language"** button and a **"Choose Editing Languages"** table; "Microsoft's own word for what you add is *dialect*": Arabic (Egypt), Arabic (Saudi Arabia), "never one undifferentiated Arabic". Two ribbon buttons **"Left-to-right"** and **"Right-to-left"** in Home ▸ Paragraph beside alignment. Access and Excel expose a **"Context"** direction value "that resolves from the first character's language" (HTML `dir="auto"` as a named option). Find can search "characters with or without kashidas, Alef Hamzas, and diacritics". Proofing has three Arabic checkboxes (strict initial alef hamza; strict final yaa; strict taa marboota). UI mirroring follows the **display language**, never the content: a user "can keep an English UI while typing Arabic content without the UI mirroring". | application (editing languages, per dialect) · paragraph · search · proofing | "Add a Language"; "Choose Editing Languages"; "Left-to-right"; "Right-to-left"; "Context" | `arabic-writing-software.md:70-96, 146-170`; https://support.microsoft.com/en-us/office/languages/using-right-to-left-languages-in-office and https://learn.microsoft.com/en-us/office/vba/api/word.options.strictinitialalefhamza, fetched 2026-09-03; mirroring: `rtl-and-localization.md:11` |
| Word "Detect language automatically" / Set Proofing Language | **Not found** in the corpus. | — | — | — |
| Apple Pages | A **"Paragraph Direction"** button in the Format sidebar under Text ▸ Style, inside **Alignment** ("Apple treats direction as a kind of alignment"); it "appears only if an RTL language is in the device's preferred-language list". "The default direction of text in table cells is based on the current keyboard." Direction carries to the next paragraph on Return; a mixed selection takes the first paragraph's. **"Table Direction"** button; Format ▸ Table ▸ Reverse Table Direction. No shortcut for either. | device (preferred languages) · paragraph · keyboard (cells) · table | "Paragraph Direction"; "Table Direction"; "Reverse Table Direction" | `arabic-writing-software.md:228-252`; https://support.apple.com/guide/pages/use-bidirectional-text-tan297cf5754/mac, fetched 2026-09-03 |
| LibreOffice Writer | One master switch, Complex Text Layout; Ctrl+Shift+D or Ctrl+Right Shift sets a right-to-left paragraph; Ctrl+Shift+A or Ctrl+Left Shift sets left-to-right. Arrow keys reverse with direction. | application · paragraph | — | `arabic-writing-software.md:254-296`; https://help.libreoffice.org/latest/he/text/shared/guide/ctl.html, fetched 2026-09-03 |
| Scrivener | No direction button, no RTL UI mirroring; a user asked (2020-07-19) for "The option to flip the direction of the program menus and views" and "The option to show the direction format short cut on the format bar, like in MS Word and Google Docs"; no developer reply. | — | — | `arabic-writing-software.md:642-652`; https://forum.literatureandlatte.com/t/as-an-rtl-language-writer-i-wish/50790, fetched 2026-09-03 |
| Final Draft | **Not found** in the corpus for RTL or language. | — | — | — |
| Notion | **Not found** in the corpus for RTL pages. | — | — | — |
| Obsidian (rtl plugin) | Core "does per-line automatic direction detection". The plugin adds **"Default Text Direction"** (Auto, LTR, RTL), **"Remember Text Direction Per File"**, front matter `direction: rtl` / `ltr` / `auto` "which overrides everything else and survives reloads", a **"Switch Text Direction"** command, and "a status-bar direction indicator that is clickable to toggle". Its stated limitation: the Properties section of an RTL note "is right-aligned inappropriately, which is app chrome wrongly following content direction". | app default · per file (remembered; front matter) · line (auto) | "Default Text Direction"; "Remember Text Direction Per File"; "Switch Text Direction"; `direction: rtl` | `arabic-writing-software.md:671-693`; https://github.com/esm7/obsidian-rtl, fetched 2026-09-03 |
| Subtitle and translation tools | A translation language is added through a picker over a curated BCP 47 list (YouTube Studio's "ADD LANGUAGE"; Amara; the CAT tools); Modern Standard is `ar`, the varieties `arz` Egyptian, `apc` Levantine, `afb` Gulf, `ary` Moroccan. | per translation | "ADD LANGUAGE" | `register-and-language-variety.md:5, 21-49`; https://www.iana.org/assignments/language-subtag-registry |
| The Arabic trade's brief | The creative brief is "البريف", glossed "الملخّص الإبداعي", a nine-field shape (first two fields: نبذة عن الجهة, اسم ونوع المشروع); "Arabic-first" briefing puts the Arabic writer in the briefing itself rather than after an English concept; register is chosen "per MEDIUM and per AUDIENCE": MSA for pan-Arab and institutional, a named dialect for consumer and emotional content; "White Arabic" is a named anti-pattern. | the job, before writing | "البريف" | `copywriting-discovery-arabic-and-mena-market.md` F2, F3, F6, F9 |

What the table says, in one line: **no precedent asks for a document's language when it is
created.** Every one reads direction from the text (per paragraph, per line, per cell, per
first character) and gives the writer one control to override it; the two that remember a
declaration do it at the application (Word's editing languages, per dialect) or the file
(Obsidian's remembered direction, its front matter). Chrome follows the display language,
never the content (Microsoft, Google, Material; the same on mobile,
`mobile-text-editing-and-rtl.md:97-107`).

### 1.2 The studio's path today (before)

"No language is stored anywhere" (`packages/core/src/document.ts:3452`). Everything is
read from the letters, at three grains:

- **The passage.** `languageOfText(text, inherited)` (`packages/core/src/passageLanguage.ts`):
  more than half the letters Arabic → `ar`; otherwise `en` only when the page inherits
  Arabic; no letters → nothing. The canvas draws it as a `lang` decoration on the title, each
  paragraph, and each heading's text (`apps/studio/src/pages/editor/canvas/passageLanguage.ts:58-66`);
  every other surface draws it through `autoDir()` / `<Bidi>` / `translationDir()`
  (`packages/ui/src/bidi.tsx:40-75`). Direction is `dir="auto"` on the title (`canvasSchema.ts:80`),
  on each paragraph unless the writer set one with the ADR 0175 pair (`canvasSchema.ts:159`),
  and on each heading's text span, never on the heading itself (`canvasSchema.ts:123-141`).
- **The document.** `documentIsPredominantlyArabic` (`document.ts:3480-3488`, threshold
  `PREDOMINANTLY_ARABIC_SHARE = 0.5` at :3455) gates two things: the speaking-clock caution
  (`document.ts:2994`) and the hand-off's default delivery language
  (`apps/studio/src/pages/editor/publish/PublishView.tsx:252-253`, confirmed first-hand, H1).
  In the exported page every block carries its own `dir` from its own letters, falling back to
  the document's (`export.ts:562-577, 601-607`).
- **The page.** `<html lang="en" dir="ltr">` (`apps/studio/index.html:11`); nothing ever
  writes `document.documentElement.lang` (only `sectionTools.ts:25` and the two
  `pageLanguage()` helpers read it). Chrome is English (D11, FR-U216).

The steps a writer takes, video type, from the first-hand walk and the code:

| # | Step | Arabic writer | English writer | Where |
|---|---|---|---|---|
| 1 | Library ▸ New project ▸ "YouTube video" (A1). No language asked; the project is named after the type ("YouTube video"). | same | same | `StudioProvider.tsx:3608-3618`, `:3561-3568` |
| 2 | The Script opens, titled "Script"; four sections seeded "Hook", "Context", "Payoff beat", "CTA" from `slot.label`. | retitles the document (1 field) and the four headings (4 fields) | keeps them | `projectTypes.ts` seed `title: 'Script'`; `document.ts:857-863`; `formats.ts:57-84` |
| 3 | First save asks for the project's name (the field opens with the type's name selected). | 1 field | 1 field | `ProjectBar.tsx:190-197` |
| 4 | Writes. Each paragraph resolves its own direction; the toolbar's direction pair overrides one paragraph. | same | same | `canvasSchema.ts:159`; `ProseCanvas.tsx:1069` (ADR 0175) |
| 5 | Reads the role beside each heading, in the tree and in the Inspector's Role select: English (S6, S7, A3). | reads English inside Arabic | reads English | `ProseCanvas.tsx:443-450`; `projectTreeModel.ts:635-642`; `InspectorTab.tsx:1696-1718` |
| 6 | Brief: English labels, help and placeholders; fields take either script. | same typing | same | `briefProfiles.ts`; `BriefView.tsx:160-193` |
| 7 | Packaging: fields right-align (P1); the Arabic hygiene and bidi-hazard checks read them. | same, plus two checks that help | same | `PackagingView.tsx:203`; `checks.ts:724, 930` |
| 8 | Runtime: 150 wpm cited from English; an Arabic script gets the caution and the link "Measured Arabic reads slower — set your own pace" (T1). | 1 extra step, 1 typed number, to get an honest runtime | none | `document.ts:2984-2999`; `pace.ts:104-119`; `TeleprompterLens.tsx:1070` |
| 9 | Deliverables: shot-list column heads English on screen; the Arabic heads exist but reach only the files. | reads English | reads English | `DeliverablesView.tsx:379-484`; `exportLabels.ts:31-36`; `deliverablesVocab.ts:72-100` |
| 10 | Hand off: "Delivery language Arabic" set from the writing (H1); the packet's chrome, folder names and tables in Arabic; file names from `slugify` → `untitled` for an Arabic title. | files named `untitled.*` | files carry the title | `PublishView.tsx:252-256, 323`; `export.ts:1093-1101`; ADR 0219 |
| 11 | Library: the card shows the project's title, which is still the type's name unless renamed (L1); "3 min ago" in English. | same | same | `ProjectRow.tsx:277, 315-323`; `library-format.ts:18-45` |

**Counts, Arabic writer over English writer: 6 extra steps, 6 extra typed fields** (five
renames and one pace), plus English words standing inside the Arabic at steps 5, 6, 9 and 11.
Every extra step is a place where the studio seeded an English word or an English number
into an Arabic project. The direction itself costs nothing: paragraph, heading text, title,
every field and every export resolve on their own, which is the precedents' bar.

### 1.3 What follows from a project's language — where each seeded word lives today

| Seeded word | Where the English is | Arabic the studio already holds | Arabic a source settles | Not settled |
|---|---|---|---|---|
| Section roles (video) | `formats.ts:57-84` `label` | `labels.ar` on `section` 'القسم' (:68) and `cta` 'دعوة لاتخاذ إجراء' (:84) only; short `turn` 'نقطة التحول' (:221); newsletter `subject` 'سطر الموضوع' (:282). `labels` is read only by the delivery (`deliverySectionTitle`, ADR 0219). | Hook: "الخطاف" / "الهوك", "both live, used interchangeably" (`arabic-section-role-words.md:51`); Section "قسم" (:52); CTA "دعوة لاتخاذ إجراء" (:53, HBR Arabic glossary and TikTok's Arabic ads help). | Context: "السياق" or "المشكلة", "No settled idiom" (:54). Payoff beat: "الحل" "names the content, not a craft term" (:55). Sponsor read: "No term for the SCRIPT SEGMENT itself" (:56). Cold open: "None found" (:57). |
| "Untitled section", "Untitled project", "Untitled Script" | `projectTreeModel.ts:642`; `InspectorTab.tsx:245, 2147`; `StudioProvider.tsx:3568`; `document.ts:880` | none | **not found** | owner's native check |
| Document title seed "Script" | `projectTypes.ts` | none | "النص" (MSA) / "السكريبت" (creator register), "split by register" (`arabic-video-production-naming-conventions.md`, Script side, 2026-08-23); the recipe already uses both (`publishRecipeVocab.ts:91, 217`) | which register the studio's seed takes |
| Placeholder "Write…" | `canvas.css:280` (`data-placeholder`) | none | **not found** | owner's native check |
| Brief prompts | `briefProfiles.ts` labels, help, placeholders | import aliases only: 'الرسالة الرئيسية', 'الرسالة الأساسية', 'الجمهور', 'الجمهور المستهدف', 'الشريحة المستهدفة', 'الفئة المستهدفة', 'الدعوة لاتخاذ إجراء', 'الهدف', 'الأهداف', 'نبرة الصوت' (`briefProfiles.ts`, provenance not recorded in the file) | "البريف" and the nine-field shape (F2) | the studio's own field words; native check of the aliases |
| Deliverables' default names and column heads | `deliverableSpecs.ts` shot columns; `DeliverablesView.tsx:475-484` | `LONG_VIDEO_VOCAB_AR` (`deliverablesVocab.ts:72-100`): القسم, المقطع, البداية, النهاية, الصورة, نوع اللقطة, المصدر, ملاحظات, الإلقاء; short columns جملة الجذب…; "NOT been checked by a native Arabic speaker" (:29-33) | "قائمة اللقطات" (`publishChrome.ts:56`); "الثلث السفلي" is the real narrower term for a lower third (production-naming entry, Deliverables) | A12 (owner queue): the native read of all three catalogs |
| Packaging fields | `PackagingView.tsx:231-240, 273, 443, 519` | none on screen; the packet folder 'التغليف' (`publishRecipeVocab.ts:92`) | Title "العنوان", thumbnail "الصورة المصغّرة", description "الوصف", chapters "الفصول" / "فصول الفيديو" (YouTube's own Arabic help, support.google.com/youtube/answer/9884579?hl=ar and /72431?hl=ar, fetched 2026-08-23) | Tags: "MIXED even at the official level" — YouTube's help says "العلامات", the studio's packet says "الوسوم", creator sources "الكلمات الدلالية" (production-naming entry, Packaging) |
| Hand-off labels | `publishChrome.ts` (packs) `PUBLISH_CHROME_AR`; `publishRecipeVocab.ts` | full catalog, first pass (`publishChrome.ts:12`) | teleprompter: "شاشة التلقين" (Arabic Wikipedia's title) beside the trade's "أوتوكيو" / "برومبتر" | A12 |
| Sequence step noun "email(s)" | `sequenceProfiles.ts` `stepNoun` | none | **not found** | owner's native check |
| Reading time and runtime | `formats.ts:46-49` `tempoWpm: 150`, `tempoSource: ENGLISH_SPEAKING_SOURCE`; `runtime.ts` `DEFAULT_WPM 240`; units "words", "min", "wpm" in `runtime.ts:166-179, 277`, `TeleprompterLens.tsx:781`, `InspectorTab.tsx:1910-1921` | the caution and the band "between about 104 and 141 words a minute" (`pace.ts:104`), from two measurements: Syrian 103.8 (Marie et al. 2026, JLTR 17(1)), Jordanian 141.36 speaking / 161.83 articulation (`pace.ts:19-26, 105-119`; `arabic-read-aloud-and-handoff.md:5`) | "the studio stores no Arabic default" (`pace.ts:106`), on purpose | a silent-reading pace for Arabic: **not found** |
| Page direction | `<html dir="ltr">`; per block `dir="auto"` | the delivery page `dir="rtl"` when the language is Arabic (`deliverableExports.ts:406, 1245`) | the precedents: chrome follows the display language | — |

### 1.4 A project in both languages

Today (ADR 0203): a Translation per language, aligned by section and paragraph
(`DeliverablesView.tsx:932-1127`), a picker over the pack's list ('ar' Arabic, 'en' English,
and eight more, `deliverableSpecs.ts:459-474`), a variety per Arabic translation (arz, apc,
afb, ary, `:495-498`) and a Numerals choice ('arab' sample '٠١٢٣٤٥٦٧٨٩', `:507`); both
languages leave in the packet; a mechanical pair check ("Both languages" to a writer,
ADR 0203 §2). Direction and `lang` per field come from `translationDir` (`bidi.tsx:67`).

What the corpus says the trade does and the studio does not: every CAT tool "pairs source
and target per segment, always in the same view" (Trados, memoQ, OmegaT;
`transcripts-captions-and-translation.md:304-341`), and the studio's Translations view
"never renders the original section text" — the source is not in the DOM while the writer
translates (`:431-486`, code re-read this pass: `DeliverablesView.tsx:824-909` shows the
target field and the section's title only). This is the same for a project written first in
Arabic and translated to English as for the reverse. For a bilingual deck page, the
convention is "Arabic on the right (or on top)" and "getting it backwards is a visible tell"
(`copywriting-discovery-arabic-and-mena-market.md` F15); ADR 0203 records that page as not
built.

### 1.5 A project whose language changes

Nothing is stored, so nothing has to be changed: the passage `lang`, the block `dir`, the
document share, the delivery default and the caution all follow the letters as they are now
(`passageLanguage.ts` rebuilds only the touched blocks per transaction; `document.ts:3480`).
What does NOT follow is anything typed once in the other language: the seeded headings, the
document title, the project name, a Translation's text. That is the precedents' behaviour
too: a Word document keeps its editing languages, an Obsidian note keeps its remembered
direction until switched. A project that starts in English and is rewritten in Arabic ends
with English headings unless the writer renames them, which is step 2 of §1.2 again.

### 1.6 What the evidence allows (after)

The precedents constrain the method: **read, never ask at creation; remember a declaration
when the writer makes one; let the chrome follow the display language.** Applied to the
studio:

1. **Reading stays as it is.** Per passage, per document, per block: the three grains above
   are the Docs/Pages/Obsidian bar already met.
2. **A declared project language the writer can set once, shown where it acts, and
   remembered** — the Obsidian shape (a visible indicator that is the control; remembered per
   file) and Word's shape (a language chosen from a per-dialect list, BCP 47 in the studio's
   own vocabulary: `ar` and the four varieties the register entry settles). Its home, by the
   record's own rule that a fact has one home, is the hand-off's existing "Delivery language"
   control (`PublishView.tsx:764-777`) moved up to the project, since that control already IS
   the declared language, computed today and forgotten on reload (`useState`, `:252`). The
   owner decides whether it is asked at all; the evidence says no precedent asks.
3. **What the declaration drives is data at the pack seam, not code**: `SectionSlot.labels`
   keyed by BCP 47 already exists (`types.ts:203-219`) and is read by the delivery
   (ADR 0219); `createDocument` reads `slot.label` (`document.ts:861`) and would read
   `labels[lang] ?? label`; the role marker, the tree note and the Role select read
   `roleLabel()` (`InspectorTab.tsx:204-205`) and would read the same. The vocabulary
   overlays for the shot list, the packet and the recipe exist and are language-keyed. The
   default pace would come from the format's `tempoWpm` for English and from the Arabic
   band's measured pair for Arabic, both cited as `tempoSource` already is (ADR 0042 §1),
   with the studio still storing no Arabic default until the owner picks one.
4. **The Arabic words themselves are the gap, not the mechanism.** Hook, Section and CTA are
   settled; Context, Payoff beat, Sponsor read, "Untitled section", "Write…", the Brief's own
   field words, the step noun and the tags word are not, and the hand-off catalogs await A12.
   None is written here.

---

## 2. Every surface where the writer's words appear in Arabic (Q2)

The full list, element by element, with `file:line` and the fix, is
`arabic-audit-2026-09-25.md`. The shape of it:

| Surface | Reads correctly | Breaks in RTL | English inside the Arabic |
|---|---|---|---|
| Page: title | `<h1 dir="auto">` | none | — |
| Page: section heading | the text span | **4**: the heading's own direction (S1); the rule mark (S2); the hover tools over the title's start (S3); the role marker at the far end (S6); plus the empty heading after a split (S4, meets the sections pass) | role marker, promise badge, Held Beat badge, "Short", "N takes", "N sources", delivery marks, "Write…" |
| Page: paragraphs, marks, comments | per-paragraph `dir`, `lang`; comments `autoDir` | none | delivery marker labels; comment timestamps follow the browser locale |
| Tree | `<Bidi>` label | **2**: truncation clips the START of an Arabic title (S7); the hover pair covers it (S7) | the role note "Hook", "Untitled section" |
| Inspector | `<Bidi>` name, `autoDir` fields | none | Role values, "Words", "Runtime", 'en-US' digits |
| Promise strip | `<Bidi>` each half | none | "PROMISE" |
| Brief | `autoDir` fields | none | labels, help, placeholders |
| Materials, names/terms, keywords | `autoDir`, `<Bidi>` | **1** probable: `.w-label` on an Arabic keyword/title carries no tracking, so none; `.w-stamp` does (see search) | placeholders |
| Packaging | `autoDir` fields (P1) | **2** probable: the preview title and snippet clamp (`-webkit-line-clamp`) in a block with no `dir`; safe zones are physical by design (correct) | headings, help, "Chosen / Choose 2" |
| Deliverables: shot list, screen notes, quote cards, captions, translations, pronunciation, shorts | `autoDir`/`<Bidi>`/`translationDir`, `lang` on cues | none in code; Translations never shows the source (a translations finding, not RTL) | column heads (Arabic exists, files only), delivery marks, "Original (the script)", "Say it like — chur-NOH-bil" |
| Preview | per line `dir` + `lang` | **1**: the cue kicker's `letter-spacing: 0.04em` on an Arabic section title | "Frame", layer names |
| Teleprompter | per line `dir`, `text-align: start`, `[title]` mirrors (T1) | **1**: the same tracking on `.tp-cue` | "Section 1 of 4", "25 words · 150 wpm" |
| Hand off page and files | language read from the writing (H1); files `dir="rtl"`, reversed columns, localized digits | **1**: file names `untitled` for an Arabic title | "Delivery language"; the packet is Arabic |
| Library cards, search, find/replace | `<Bidi>`, `autoDir(query)`, folded search | **2**: the search result's section stamp (`.w-stamp`, tracking + uppercase); the Trash row's title truncation | "No documents", "3 min ago", "Match case", "N of M" |
| Cuts tray, version history | `autoDir` | none | "Cut 3 min ago", "N words" |
| Campaign: sequence, side by side, ad cards | `<Bidi>`, `autoDir`, `dir="auto"` per ad line | none | "email(s)", frame chrome (destination's own) |

Counted: **14 breaks** (9 seen first-hand or certain from the code; 5 probable, marked
"verify"), across 8 surfaces. Two classes account for eleven of them: **a container with no
`dir` around a bidi-isolated child** (heading, tree label, card title, preview title, search
stamp: the text reads right but sits, clips or clamps at the wrong edge) and **Latin type
treatment on Arabic letters** (tracking and uppercase on `.w-stamp`, `.pc-marker`, `.tp-cue`,
`.pv-cue`, `.pc-title`'s -0.01em). The logical-CSS law holds: one physical property in the
whole app (`tension.css:170`, ADR 0125's recorded exception) and the safe zones
(`PackagingPreview.tsx:66-75`, by design).

---

## 3. Arabic's own needs beyond direction (Q3)

| Need | What the sources say | What the studio does today | Gap |
|---|---|---|---|
| Body face | Naskh for body; Material adds +0.1em line height for "Tall scripts" (and +1px size for Title–Caption), UAE and Dubai design systems make no size adjustment: "the line-height half is well supported… the font-size half is contested" (`arabic-script-standards-and-typography.md:1111-1168`) | Noto Naskh Arabic self-hosted (`fonts.css`), reached through `--w-font-reading: 'Newsreader', 'Noto Naskh Arabic'…` (`base.css:378`) at 18px / 1.6 (`:397`); headings and title fall from Fraunces to Naskh (`:389`); UI IBM Plex Sans Arabic (`warraq.css:29`) | no `:lang(ar)` rule anywhere in the app; Arabic gets the Latin leading. The paragraphs already carry `lang="ar"`, so a `.pc-para:lang(ar)` rule is one line away — owner decision, since the figure is contested |
| Justification, kashida | "Do not justify Arabic; use `text-align: start`" (gap #225, `:858-861, 1479`); Word ships three kashida levels, InDesign five | no `text-align: justify` in the app; the prompter uses `text-align: var(--tp-align, start)` (`teleprompter.css:177`); a writer's tatweel run is a hygiene finding, one per paragraph (`checks.ts` (ii); `arabicText.ts`) | none |
| Letter-spacing, case | letter-spacing on Arabic "breaks the joins"; Arabic has no case, so `text-transform` is meaningless (`arabic-script-standards-and-typography.md` §4.5, §7.3) | 17 non-zero `letter-spacing` rules; four sit on elements that hold the writer's words (audit §B2) | those four |
| Italic | Arabic has no true italic; the BBC "keeps the element and drops the slant" for Arabic (`arabic-writing-software.md:1007+`) | `.w-mark-italic { font-style: italic }` with the reasoning recorded (`marks.css:330-338`, ADR 0035 §3) | a ruling exists; report only |
| Highlights and strokes | translucent highlights and `-webkit-text-stroke` cut Arabic at the joins (gaps #221, #220) | no `text-stroke` in the app; highlight marks are the writer's own (`marks.css` rung 6); not measured this pass | verify the highlight marks on Arabic in a browser |
| Numerals | regional: "Morocco/Algeria European; Egypt/Saudi/Iraq Arabic-Indic" (ALReq, `:29`) | writer's digits kept as typed (`numerals.ts`); the hand-off localizes digits per language (`deliverableExports.ts:993`); a Numerals picker per translation (`DeliverablesView.tsx:1097-1108`) | chrome counts are `toLocaleString('en-US')` in the Inspector and status bar, `toLocaleString()` (browser locale) in the teleprompter and version history: two rules for one thing |
| Punctuation | Arabic comma "،", semicolon "؛", question mark "؟" (Aramco, Unbabel, `arabic-editorial-style…md:220-232`); quotes «» primary; "punctuation errors constitute ∼40% of errors" in Arabic GEC (`:587`) | `ARABIC_PUNCTUATION_SWAPS` `,`→`،` `;`→`؛` `?`→`؟` with a replacement offered, space-before-mark, detached waw (`arabicText.ts:134-207`; `checks.ts:795`) | quotes «» are not in the swaps table (a finding, not a bug) |
| Search and find | Word's Find matches "with or without kashidas, Alef Hamzas, and diacritics" as options (`arabic-writing-software.md:92-96`); the folds ى/ي and ة/ه are "a search convenience and an error in storage" (`arabic-script-standards…md:736-766`) | `normalizeSearchText` folds alef variants (U+0622/0623/0625/0671 → 0627), marks, tatweel, three digit families, bidi controls and case, always; "Deliberately NOT folded: alef maqsura vs yaa (ى/ي) and taa marbuta vs haa (ة/ه)" (`searchNormalization.ts:4, 71-73`); library search and find/replace both use it (`search.ts:29`, `findReplace.ts`) | the Find bar's "Match case" does nothing for Arabic; no option to match kashida or hamza strictly (Word's choice, not a defect) |
| Spelling | Word's three strict rules (initial alef hamza, final yaa, taa marboota) | `findArabicSpelling` observes ة/ه and ى/ي from a stem list, "only when the studio has loaded the stem list" (`checks.ts:1832-1840`) | initial alef hamza: not observed |
| Counts | Arabic "composes a descriptive multi-word phrase where English has one compact word" and "does not use abbreviations" (F23); whether Arabic characters count as one or two against platform caps "is genuinely disputed" (F14); BAREC: word count stops discriminating above level 11 | `countWords` splits on whitespace (`runtime.ts:71`); graphemes for characters (`textRange.ts:100`, `captions.ts:41-44`); the description cap stated in characters and bytes, "An Arabic letter is two bytes" (`packagingProfiles.ts:216-227`) | a silent-reading pace for Arabic: not found; F14 needs a first-party re-check before any feature relies on it |
| Captions | Netflix Arabic: 42 characters a line, bottom-heavy pyramid, no Latin inside Arabic subtitles, diacritics only where meaning changes; WebVTT has no `dir`, the author inserts U+200F (`arabic-read-aloud-and-handoff.md:87, 191-207`) | 42 / 2 from the profile (`PreviewLens.tsx:242-243`); "prefer the longer line at the bottom" (`captions.ts:30-31`); the part-of-speech rules refused because "no published source gives that list for Arabic" (`:33-40`) | untimed, so no CPS; no U+200F guard on a Latin-led Arabic cue (the export's own `dir="auto"` handles the HTML, not a `.vtt`) |
| Read aloud | Autocue QMaster "does not support Complex Languages, such as Arabic" (`:250-257`); Arabic reads slower, two measured rates | the prompter reads RTL per line at 48pt (T1); the caution link | none beyond the chrome |
| Export's words | YouTube's own Arabic strings for title, thumbnail, description, chapters; tags mixed | `PUBLISH_CHROME_AR`, the recipe vocab, `LONG_VIDEO_VOCAB_AR`: "first-pass professional-MSA… needs a native speaker's read" (A12) | A12 |

---

## 4. What an Arabic interface would need, by the evidence (D11 stands; not designed here)

- Mirroring follows the display language, never the content (Microsoft, Google, Material;
  `rtl-and-localization.md:11-12`, `mobile-text-editing-and-rtl.md:97-107`).
- Icons that "show a sequence or the passage of time" mirror (back, forward, undo, redo);
  media controls do not (Material, `rtl-and-localization.md:105-111`). The studio's `←` is
  U+2190, not Bidi_Mirrored, and its rule is written for "the day the UI chrome goes RTL"
  (`shared/BackControl.tsx:15-23`); `>` mirrors on its own.
- The app already has: logical CSS everywhere but one line (ADR 0125; stylelint
  `property-layout-mappings: flow-relative`); `text-align: start` throughout; `<Bidi>` on
  every writer string; the Arabic UI face loaded (IBM Plex Sans Arabic, `fonts.css:18-24`);
  the site's `:lang(ar)` approach named as the precedent for the Arabic wordmark
  (`studioWindow.css:181`, `AboutWindow.tsx:46`).
- What it lacks for the day: `box-shadow: inset 2px 0 0` bars (`projectTree.css:169-194`),
  which are physical because shadows have no logical form; the twisty's `rotate(90deg)`
  reads "along the reading direction" only if the base icon is flipped; the `.w-stamp` and
  `.w-card-title` tracking and uppercase, which cannot apply to Arabic chrome; a Numerals
  choice for chrome counts; and every English word listed in §2's last column.

---

## 5. Invented elements and dead ends

Invented: none. No Arabic word, no step, no number is mine.

Dead ends, each marked in place:
- Google Docs' File ▸ Language, Word's "Detect language automatically", Pages' Language & Region
  as a document setting, Final Draft's and Notion's RTL: not in the corpus; not fetched.
- The Arabic for "Untitled section", "Write…", "PROMISE", "Words", "Runtime", the step noun
  "email": not found in the corpus.
- Pinned comment's Arabic: the production-naming entry confirms it as official; the word
  itself was not copied into this record — read the entry's Packaging table row before use.
- A silent-reading pace for Arabic: not found.
- Whether Arabic counts one or two characters against Google Ads' caps: disputed (F14).
- The "teaser post" the brief names: no deliverable of that name exists; the nearest is the
  short's `caption` field (`DeliverablesView.tsx:1636`), taken as the match.
- First-hand only where the main session walked; the five "probable" breaks in the audit are
  from code and need one look in a browser.

---

## 6. Open points for the main session

1. The heading fix is one mechanism for four first-hand breaks (S1, S2, S3, S6) and the
   tree's two: give the `<h2>` (and the section box) its own `dir` from the title's letters,
   the way the paragraph already has one. Audit §A1 says where.
2. The type-treatment class: four rules on writer text (`.w-stamp` on search results,
   `.pc-marker` if it ever speaks Arabic, `.tp-cue`, `.pv-cue`, and `.pc-title`'s negative
   tracking). One `:lang(ar)` reset each, or the rules moved off the writer's words.
3. The hand-off's `slugify`: an Arabic writer's every file is `untitled.*`. The corpus has no
   bilingual-filename precedent and a language-suffix convention that solves a different
   problem (production-naming entry, Part 2); the zip already writes the UTF-8 flag.
4. Two rules for chrome digits (`'en-US'` vs the browser locale).
5. Translations show no source beside the target; a CAT-tool finding already on record.
6. The sections pass owns S4/S5/S8/S9; their Arabic layout facts (empty heading with an
   English marker and no placeholder; join keeping the second title and the first role) are
   handed over in the audit §A1.

**The owner decides:** (a) whether a project language is ever asked, or only read and shown
(no precedent asks); (b) where the declared language lives if it lives anywhere (the
hand-off's control moved up, or nothing); (c) the Arabic words the sources leave open —
Context, Payoff beat, Sponsor read, "Untitled section", "Write…", the Brief's field words,
"email(s)", and tags ("العلامات" per YouTube, "الوسوم" per the studio); (d) the native read of the
three catalogs (A12); (e) Arabic leading (+0.1em per Material, or none per UAE/Dubai);
(f) the file-name rule for Arabic titles; (g) the register of the seeded document title
("النص" or "السكريبت").
