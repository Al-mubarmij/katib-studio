# Arabic (MENA) video-production naming conventions, and bilingual hand-off filenames

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from `INDEX.md` 2026-09-17, ADR 0154's one-line-per-entry rule; text unchanged):** a DISCOVERY pass on what a real Arabic-speaking production team calls each hand-off artifact, checked against official YouTube/Google Arabic help strings, an Arabic equipment vendor, Arabic Wikipedia and creator sources, per-term confidence rated

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on what a real Arabic-speaking production team calls each hand-off artifact, checked against official YouTube/Google Arabic help strings, an Arabic equipment vendor, Arabic Wikipedia and creator sources, per-term confidence rated. Settled findings include thumbnail/chapters/pinned-comment/CTA (all officially confirmed), B-roll (kept English, code-switched), and teleprompter (trade keeps "أوتوكيو/برومبتر", formal register has "شاشة التلقين"). Flags: YouTube's own official "tags" string ("العلامات") diverges from the studio's current "الوسوم"; "take" and "shot" collide onto one Arabic word ("لقطة") with no settled distinct term; "الثلث السفلي" (lower third) is a real narrower term the studio's bundled on-screen-text deliverable doesn't surface. **Bilingual filenames**: no attested precedent found for one filename carrying both an Arabic and an English rendering of the same concept — the real, well-attested convention (language-code suffixes, `file.en.srt`/`file.ar.srt`) solves a different problem (which language the content is in, not script-recognition); a reasoned-but-unattested cleanest form is offered. **Zip/UTF-8 in 2025–2026**: `ZIPFoundation`'s macOS-decoding bug is fixed (issue #63, closed); Windows 11 24H2 rebuilt Explorer's zip handling on `libarchive`, but no source tests Arabic filenames through it specifically; a live `libarchive` issue (#983) shows the WRITE side still has real gaps industry-wide (this studio is unaffected, it hand-writes the flag); macOS NFD/NFC drift is confirmed still real in 2024–2025 but is a smaller practical risk for Arabic script specifically than for Korean/Latin-diacritic text (a nuance added to, not a reversal of, `zip.ts`'s own existing reasoning). Checked 2026-08-23.

A DISCOVERY pass (not implementation grounding): what a professional Arabic-speaking
video-production/YouTube team actually calls each hand-off artifact — in file names, in
their tools, and to each other — plus whether a bilingual (Arabic+English in one name)
filename is a real practice, and the current (2025–2026) cross-platform truth about
Arabic filenames inside a `.zip`. Written for the hand-off-packet localization work; the
studio's own current Arabic strings for the same items already live in
`packages/packs/src/publishRecipeVocab.ts` (folder/item labels) and
`packages/packs/src/publishRecipes.ts` (the English source labels) — this entry checks
those against real-world usage rather than inventing fresh translations. Method: corpus
first (this file did not exist; `rtl-and-localization.md`,
`handoff-packet-naming-conventions.md` and `archival-package-manifests-and-multilingual-html.md`
were read first and are cited where they bear on the bilingual/zip question), then real
Arabic sources — official Google/YouTube Arabic help pages (their live UI strings are
the strongest evidence of settled convention), an Arabic professional-equipment vendor,
Arabic Wikipedia, and Arabic creator/production blogs and freelance-marketplace usage —
over dictionary translation. Findings are transcribed exactly, in Arabic script, with
source and date, and confidence is stated per term. Checked 2026-08-23.

## Part 1 — what each artifact is actually called

### Folders / structure

| Concept | Finding | Confidence | Source |
|---|---|---|---|
| A "start here" index page | No settled single Arabic idiom found. The universal software convention "README" is conventionally rendered **"اقرأني"** (imperative "read me") in Arabic software localization generally, but this is a generic software-localization convention, not something specific to production hand-off packets — no production-specific source uses it for a hand-off index page. The studio's own existing choice keeps the filename `00-START-HERE.html` in Latin/ASCII regardless (a filesystem-safety constraint, not a translation choice — see Part 2). | Uncertain (no production-specific citation) | — |
| A "script" folder | See "the script itself" below — same word, **النص** or transliterated **سكريبت**. | Settled (mixed register) | see below |
| A "packaging" folder | No production-trade term found at all — "packaging" in this studio's specific ADR-0024 sense (title/thumbnail/description/chapters/tags/pinned comment as one bundle) is a studio-internal grouping, not trade vocabulary anyone names as a unit. The studio's own existing Arabic folder label sidesteps this correctly by describing the CONTENTS rather than naming a "packaging" concept: `'02-packaging': 'الكلمات التي يُستقبَل بها الفيديو'` (packaging.ts vocab, "the words the video is met by") — a description, not a jargon term, which is honest because no jargon term exists. | Confirmed as a gap, not a translation | `publishRecipeVocab.ts:55` (existing studio choice, corroborated by absence of any trade term in this pass) |
| A "deliverables" folder | Trade term for "what the edit needs" is genuinely mixed: some sources keep **"ديليفرابلز"** (transliteration) in project-management contexts; production-specific usage favours describing the contents (e.g., "ما يحتاجه المونتاج" — what the edit needs, the studio's own existing choice) over naming a "deliverables" category. No single settled noun. | Mixed / no settled convention | `publishRecipeVocab.ts:56` |
| A "working notes" folder | No settled trade term; "working notes" as a category (not shown to the recipient) does not appear as vocabulary in any professional workflow found — it is this studio's own internal-material concept. Plain Arabic description ("مواد الكاتب الخاصة") is the right move, not a missing translation. | Not a real trade category | `publishRecipeVocab.ts:57` |

### Script side

| Concept | Finding | Confidence | Source |
|---|---|---|---|
| The script itself | **Both** a specific Arabic word and the transliterated English are real and current: **"السكريبت"** (transliteration) is the dominant, live word across Arabic YouTube-creator blogs, freelance-marketplace job posts (Khamsat, Net3alem) and content-creation courses — "كتابة سكريبت فيديو" ("writing a video script") is the standard phrasing. The classical/formal Arabic word **"النص"** (the text) or **"السيناريو"** (scenario/screenplay, more film/drama register) also appears and is what the studio itself already uses. Genuinely **mixed by register**: creator/YouTube-culture Arabic reaches for "سكريبت" (transliteration); formal/MSA prose (which is the studio's own register, per `publishRecipeVocab.ts`'s own stated MSA choice) reaches for "النص". Not a gap — both are real, split by register. | Settled, split by register | blog.khamsat.com/video-script-writing; net3alem.net "كتابة سكربت فيديو يوتيوب"; contentwithgilan.com (all fetched/searched 2026-08-23) |
| A teleprompter / autocue file | **Three real, coexisting forms**, by register: (1) the professional-equipment/production-industry register uses the **transliterated brand-derived words "أوتوكيو" (autocue) and "برومبتر"/"تلي برومبتر" (teleprompter)** — confirmed on a real Arabic media-production equipment vendor's own site (aljawharaa.com, selling "اوتوكيو autocue ملقن الاسكربت الاحترافي") and rental listings ("تأجير برومبتر TelePrompter"); (2) the formal/encyclopedic register uses the calque **"شاشة التلقين"** (the prompting screen) — this is Arabic Wikipedia's own ARTICLE TITLE; (3) a plain-Arabic descriptive form, **"ملقن النصوص"** (text prompter), also appears. **Verdict: the trade genuinely keeps the transliterated equipment name (أوتوكيو/برومبتر) day-to-day; "شاشة التلقين" is the correct formal-register equivalent if the studio wants to stay in MSA rather than transliterate.** | Settled (equipment/trade register keeps English; formal register has a real calque) | ar.wikipedia.org/wiki/شاشة_التلقين; aljawharaa.com/اوتوكيو-autocue (fetched 2026-08-23) |
| "The script with its sources" | No trade term (this is a studio-specific artifact — a script with citations attached, not a standard production deliverable). The studio's own literal-descriptive Arabic (`'script-sources': 'النص مع مصادره'`) is the right move by construction; nothing to correct. | Not a real trade category | `publishRecipeVocab.ts:64` |

### Packaging (YouTube)

All of these are checked directly against YouTube's own official Arabic help pages —
the strongest possible evidence, since these are Google's own live UI/help strings, not
a third party's guess.

| Concept | Finding | Confidence | Source |
|---|---|---|---|
| Title / title options | **"العنوان"** (title), plural **"العناوين"**. Confirmed on YouTube's own Arabic help. The studio's existing choice already matches. | Settled | support.google.com/youtube/answer/9884579?hl=ar (fetched 2026-08-23) |
| Thumbnail (the image) | **"الصورة المصغّرة"** (the shrunk/small image) — confirmed verbatim, repeatedly, across multiple official YouTube/YouTube-Studio-help Arabic pages (`support.google.com/youtube/answer/72431?hl=ar` and its Studio-app twin). This is a settled, official term. | Settled (official) | support.google.com/youtube/answer/72431?hl=ar; support.google.com/youtubecreatorstudio/answer/72431?hl=ar (fetched 2026-08-23) |
| Thumbnail TEXT/words | No official YouTube term (YouTube's help never discusses "words on the thumbnail" as its own concept — that is creator craft, not a platform feature). The studio's own compound "الكلمات...على الصورة المصغّرة" (words on the thumbnail) is a reasonable, correctly-formed description built from the confirmed official word for thumbnail — not an invented term, a correct composition of one. | Reasonable composition, no settled single noun | derived from the confirmed "الصورة المصغّرة" above |
| The video description | **"الوصف"** — confirmed, official, e.g. "مربّع الوصف" (the description box). Matches the studio's existing choice. | Settled (official) | support.google.com/youtube/answer/9884579?hl=ar (fetched 2026-08-23) |
| Chapters (the timestamped list) | **"الفصول"** (chapters) / **"فصول الفيديو"** (video chapters) — confirmed, official, this is literally the page title. Matches the studio's existing choice. | Settled (official) | support.google.com/youtube/answer/9884579?hl=ar, page title "فصول الفيديو" (fetched 2026-08-23) |
| Tags | **MIXED even at the official level** — this is a genuine, worth-flagging finding. YouTube's own official help page for video details uses **"العلامات"** (the marks/labels, literally) for "tags." Separately, widely-used Arabic creator-education content (dolphinuz.com, marrdoud.com) calls the same YouTube field **"الكلمات الدلالية"** (semantic/keyword words) or informally "التاجز"/"الوسوم." The studio's own current choice, **"الوسوم"**, is a real and commonly seen word for "tags" in Arabic generally (it is the standard Arabic-Wikipedia/software word for a "tag" in the hashtag/label sense) but does **not** exactly match Google's own official YouTube string. **Flag for the owner:** three live candidates — "الوسوم" (studio's current choice, common general usage), "العلامات" (YouTube's own official help string), "الكلمات الدلالية" (creator-education usage, closer to "keywords" than "tags"). No single settled winner; recommend matching YouTube's own official string ("العلامات") if the goal is to mirror the platform the recipient will actually type into. | Mixed, even officially | support.google.com/youtube help page for video tags (fetched 2026-08-23, exact term "العلامات"); dolphinuz.com/blog/single/122/youtube-tag (searched 2026-08-23) |
| The pinned comment | **"التعليق المثبَّت"** (the pinned/fixed comment), verb **"تثبيت"** (to pin/fix) — confirmed, official, on YouTube's own Arabic help for comments, including the exact UI string "تمّ تثبيته من قِبل" (pinned by). Matches the studio's existing choice closely. | Settled (official) | support.google.com/youtube/answer/6000964?hl=ar (fetched 2026-08-23) |

### Deliverables

| Concept | Finding | Confidence | Source |
|---|---|---|---|
| An "editor handoff" one-pager | No settled trade noun (this is a studio-specific bundling artifact, like the packaging folder). Plain description is correct; nothing to translate as jargon. | Not a real trade category | — |
| A shot list | **Genuinely mixed, unresolved.** No strong evidence of a settled single Arabic idiom in real production use. Two candidates surfaced, neither strongly attested "in the wild" (job posts, production glossaries): (1) the plain descriptive Arabic **"قائمة اللقطات"** (list of shots) — grammatically correct, understandable, matches the studio's own existing choice, but not independently confirmed as an idiom professionals actually reach for; (2) the transliteration **"شوت ليست"**, which shows up informally in casual references to the English term but was not found used as a stable, repeated professional label in Arabic freelance-marketplace job postings (Mostaql, Khamsat) or production glossaries during this pass. **Honest verdict: no settled convention found either way.** The studio's own "قائمة اللقطات" is the cleanest defensible choice — correctly formed MSA, transparent to a reader who has never seen the English term — but should not be presented as "the" trade term, because no source confirms it is. | Mixed / unresolved, recommend current choice on grammatical-correctness grounds only | searches across studiobinder.com (English precedent), mostaql.com, khamsat.com (no confirming hits, 2026-08-23) |
| On-screen text / lower-thirds / name-and-title graphics | **Real, distinct Arabic broadcast term exists and is narrower than the studio's own bundled concept.** Arabic television industry vocabulary distinguishes: **"الثلث السفلي"** (the lower third / Chyron) — the name-and-role graphic in the lower-third safe area, confirmed by an Arabic TV-terminology glossary and Filmora's own Arabic help content — from **"الشريط الإخباري (السفلي)"** (the [lower] news ticker/crawl) — the scrolling headline strip, a DIFFERENT graphic object, confirmed on Arabic Wikipedia. **This is a "found along the way" item worth flagging**: the studio's `on-screen-text` deliverable bundles lower-thirds together with any other on-screen words; if it is ever split, "الثلث السفلي" is the exact, settled Arabic trade term for the name/title-card half specifically, distinct from generic "on-screen text." | Settled (for the specific lower-third sub-case) | ijnet.org (International Journalists' Network) Arabic TV-terminology glossary (search-indexed, direct fetch blocked by 403 — cited via its own indexed title only, lower confidence on exact wording); ar.wikipedia.org/wiki/شريط_إخباري; filmora.wondershare.ae/video-editing/add-lower-third-to-video.html (fetched/searched 2026-08-23) |
| Quote cards | No single settled idiom; **"بطاقة اقتباس"** (quote card, literal) is understandable and matches the studio's own choice. The closest real commercial-tool Arabic UI (Canva's Arabic product) uses **"ملصق اقتباس"** (quote poster/sticker) as its own category name for the same visual object, not "بطاقة." Both are reasonable, neither is "the" settled trade word — genuinely a descriptive-composition case, not a missing-jargon case, because quote cards are a social-media/creator convention with no broadcast-industry ancestor to inherit a fixed term from. | Reasonable composition, mixed with a real alternative | canva.com/create/quote-graphics (Arabic product page, fetched/searched 2026-08-23) |
| Captions / subtitles (an untimed draft) | **Settled distinction, confirmed officially, and important**: YouTube's own Arabic help uses **"الترجمة"** (translation) for the general subtitle/translation feature and menu ("أدوات YouTube لترجمة المحتوى", "إضافة الترجمة"), and specifically **"التسميات التوضيحية"** (literally "explanatory labels" = closed captions) for the captions-EDITING page ("تعديل التسميات التوضيحية أو إزالتها"). **This means "captions" and "translated subtitles" are NOT the same Arabic word in YouTube's own usage** — "الترجمة" is the broader/general word a creator would reach for, "التسميات التوضيحية" is the more literal, official term specifically for the captions object. The studio's own current choice, **"الترجمة النصية (مسودة بلا توقيت)"**, sits closer to "الترجمة" (the general, more natural word) — a defensible choice, though "التسميات التوضيحية" is the more literally-precise official YouTube term if exact platform-matching is the goal. | Settled, with a real internal split to be aware of | support.google.com/youtube/answer/4792576?hl=ar; support.google.com/youtube/answer/2734705?hl=ar (fetched/searched 2026-08-23) |
| A pronunciation guide | No settled production-trade term found (broadcasting/newsroom pronunciation guides exist in English — BBC Pronunciation Unit, AP — per `pronunciation-guides.md` in this corpus — but no Arabic-language equivalent institution or fixed term surfaced in this pass). The studio's own **"دليل النطق"** or **"النطق"** (pronunciation / guide to pronunciation) is plain, correct MSA and the honest choice in the absence of a trade term. | Not a real trade category (correct plain composition) | — |
| "Shorts" (vertical short clips) | Not separately checked in this pass — YouTube's own product name "Shorts" is used as-is (a trademark, per `platform-names-and-trademarks.md` in this corpus, which already establishes that platform/product names are kept, not translated). No new finding needed. | Out of scope (settled by existing corpus entry) | `platform-names-and-trademarks.md` |
| B-roll | **CONFIRMED, unambiguously kept in English/transliterated, code-switched inline even within otherwise-Arabic sentences.** Every real source found writes it as the Latin "B-Roll" or the transliteration **"بي رول"** directly inside Arabic prose (e.g., "مونتاج فيديو، سنمائي، B roll، والعديد من الانواع"; "اذاي تختار B-roll صح؟"), sometimes glossed once with a parenthetical Arabic description ("B-roll (لقطات داعمة)" — supporting shots) but never fully replaced by a native Arabic term as the thing creators actually call it. This is a genuine, settled "keep English" finding — one of the clearest in this pass. | Settled — keep English/transliterate | khamsat.com/video-design (fetched 2026-08-23); multiple Arabic YouTube tutorial titles using "B-Roll" verbatim (searched 2026-08-23) |

### Common production words

| Concept | Finding | Confidence | Source |
|---|---|---|---|
| Footage / footage type | **Mixed, register-dependent.** "المواد الخام" (raw material) and "اللقطات" (the shots, plural) both appear for general "footage"; B-roll footage is glossed "لقطات داعمة" (supporting shots) as noted above. No single fixed noun for "footage" as a category — Arabic tends to use the plural "لقطات" (shots) to cover what English separates into "shot" (singular unit) vs. "footage" (the raw material as a mass noun). | Mixed, no 1:1 mapping to English's shot/footage distinction | almaany.com dictionary entries + Amazon Ads Arabic video-production guide (searched 2026-08-23) |
| Take (one filming attempt of a shot) | **Genuinely no settled distinct Arabic word found** — and this is a real, useful negative result. Arabic film-glossary sources explain the ENGLISH concept of "take" (a director may film several takes of a scene) but do so in descriptive prose rather than naming a single Arabic word for it; critically, **"لقطة" — the word Arabic uses for "shot" — is the same word that would be reached for "take," creating a real collision the vocabulary-table rule (this repo's own "one word, one thing," ADR 0039) would need to know about if "take" is ever surfaced as its own studio concept.** The related but DISTINCT concept, the clapperboard/slate call ("كلاكيت أول مرة" — "clapperboard, first time," said to start filming; "كلاكيت تاني مرة" colloquially reused to mean "a second attempt/a redo" in popular culture) is well attested on Arabic Wikipedia and news sources, but is the SLATE/CALL, not the take itself. | Uncertain / no settled word; collision risk flagged | ar.wikipedia.org/wiki/كلاكيت; arageek.com/art/cinema-idioms-should-know (searched/fetched 2026-08-23) |
| Cut (an edit point, or "the cut" as a version) | Not separately confirmed in this pass beyond general "مونتاج" (editing/montage, the umbrella word for the editing craft itself) and "قص" (the literal verb "to cut"). No single specialized noun found distinct from general editing vocabulary. | Uncertain | — |
| Draft | **"مسودة"** — standard, high-confidence MSA word for "draft" in written/document contexts generally (confirmed in general usage, e.g. AI video-tool marketing copy "إنتاج مسودة كاملة"). Not specially verified against a production-trade source, but this is basic, unambiguous Arabic vocabulary outside the uncertain specialist terms above. | High (general MSA vocabulary, not production-specific jargon) | general usage confirmed via search (2026-08-23) |
| Revision | **"مراجعة"** — standard MSA word, same confidence basis as "draft" above. | High (general MSA vocabulary) | general usage |
| Final | **"نهائي"** / **"نسخة نهائية"** (final version) — standard MSA, same basis. | High (general MSA vocabulary) | general usage |
| Section | **"قسم"** — standard MSA, matches the studio's own existing document model vocabulary. | High (general MSA vocabulary, already the studio's own choice) | — |
| Hook | **Genuinely mixed, confirmed at high confidence — both forms are live, sometimes in the SAME sentence.** Arabic creator-marketing content uses **"الخطاف"** (the hook, literal calque) and the transliteration **"الهوك"** interchangeably — one source's own heading reads "أسرار الـ Hook" and its body text says "الهوك أو الخطاف" (the hook or al-khattaf) treating them as freely interchangeable synonyms, not a register split like script/teleprompter above. Both are genuinely in circulation with no dominant winner. | Settled as mixed (not a gap — both are real and interchangeable) | sarahshahid.net/كيفية-كتابة-هوك-hook; nazsurchi.com/hook-2026 (searched 2026-08-23) |
| CTA (call to action) | **CONFIRMED, settled, high confidence.** **"دعوة لاتخاذ إجراء"** (a call to take an action) is the standard Arabic marketing term, confirmed by Harvard Business Review Arabic's own glossary entry (a strong authority for settled business/marketing terminology) and independently by TikTok's own Arabic Ads-help UI ("زر الدعوة لاتِّخاذ إجراء" — the call-to-action button). This is one of the cleanest, most settled findings in this pass. | Settled (high confidence, multi-source including a platform's own official Arabic UI) | hbrarabic.com/المفاهيم-الإدارية/دعوة-لاتخاذ-إجراء; ads.tiktok.com/help/article/in-app-behavior-call-to-action-button?lang=ar (fetched/searched 2026-08-23) |

## Part 2 — bilingual (Arabic + English) file names, and the 2025–2026 zip/UTF-8 reality

### Is a bilingual filename (carrying both the Arabic term AND the English term for the
same concept) a real, attested practice?

**Honest verdict: no direct precedent was found for the OWNER'S specific pattern** — one
filename translating its own descriptive word into two scripts (e.g., a name meaning
both "script" and "النص" at once). This was searched directly and repeatedly (general
bilingual-file-naming, MENA localization-vendor deliverable naming, Arabic-English
combined filenames in Gulf/government document practice) and no documented convention
of that exact shape surfaced.

**What IS a real, extremely well-attested practice — and is a different shape** — is the
**language-code suffix**: one canonical (often English/technical) base name, with an
ISO 639-1 two-letter code identifying which language THIS FILE's *content* is in —
`filename.en.srt`, `filename.ar.srt`. This is confirmed across subtitle-file convention
guides, Facebook's own SubRip naming spec (`VideoFilename.[language]_[country].srt`),
FileBot/Kodi/MCEBuddy media-server naming docs, and general localization-key naming
guidance (e.g., `title_EN.doc`, with a `rev`/`rwd` suffix for revision/review passes).
**The load-bearing distinction: this convention answers "which language is the CONTENT
of this file," not "what should this concept be called so both an Arabic and an English
reader recognise it."** The owner's actual goal — a recipient recognising the FOLDER/FILE
NAME regardless of which script they read — is a different problem from "which language
is this caption track," and the language-code-suffix convention does not solve it; it
was built to solve a different, narrower problem.

**The cleanest defensible form, given no real precedent exists**, follows from what this
corpus and this pass DID confirm:

1. **Order and separator**: keep the numbered-folder / hyphen-ASCII convention already in
   place (`01-script`, `handoff-packet-naming-conventions.md`'s own confirmed Frame.io
   precedent: lowercase, hyphen-joined, no spaces) and treat the Arabic word as an
   ADDED, hyphen-separated segment rather than a replacement — e.g., `01-script-النص`
   or `النص-01-script` — never a literal translation glued without a neutral separator.
   A neutral ASCII character (hyphen) between the two scripts is not just cosmetic: per
   this corpus's own `rtl-and-localization.md` (UAX #9 bidi findings, cited above), an
   RTL run following a neutral/LTR-established context generally renders correctly
   without manual isolate characters, whereas gluing scripts with no neutral boundary
   risks the exact "spillover" reordering that entry documents as a real, named hazard
   class — inside a FILENAME (which the OS renders, not the studio's own `<bdi>`-aware
   HTML), there is no isolation mechanism available at all, so the safest mitigation is
   structural (a real separator character), not a markup one.
2. **Which language leads**: no source settles this either way. Given the packet's OWN
   chosen delivery language decides the packet's dominant reading direction (per
   `archival-package-manifests-and-multilingual-html.md`'s W3C `lang`/`dir` findings,
   already in this corpus), the more defensible default is: **the packet's own delivery
   language leads, the other trails** — i.e., an Arabic-delivery packet reads
   `النص-script`, an English-delivery packet (if ever bilingual) reads `script-النص` —
   rather than a fixed order regardless of context.
3. **Casing**: lowercase Latin (matching the already-confirmed Frame.io/general
   file-naming rule); Arabic script has no case distinction, so this only constrains
   the English half.

This is offered as a reasoned construction from adjacent, real conventions — **not** as
an attested industry standard, because none was found. The owner should be told plainly
that this specific pattern (bilingual concept-name-in-one-filename) is a genuinely
uncommon thing to do, not a known-and-just-unresearched one.

### The 2025–2026 cross-platform reality of Arabic filenames inside a `.zip`

The repo's own `packages/core/src/zip.ts` header comment (read before this research, per
the corpus-first rule) already states the OLD position accurately: the UTF-8 flag
(general-purpose bit 11) is set on write, but three real readers disagreed in practice —
7-Zip honours the flag, macOS's own `zip` CLI historically wrote UTF-8 names *without*
setting the flag (cited: `yauzl` issue #84, `ZIPFoundation` issue #63), and Windows
Explorer's classic (pre-24H2) zip handling predates real UTF-8 support. This pass
verified what has changed:

- **`ZIPFoundation` issue #63 is CLOSED** (resolved by PR #156): the bug was that the
  READER wasn't checking the general-purpose-bit-11 flag before choosing an encoding,
  not that macOS never sets it — once a reader correctly checks the flag, a
  correctly-flagged UTF-8 name (which is exactly what this studio's `zip.ts` writes)
  decodes correctly. This is reassuring for the READ side of the studio's own output,
  though it is not proof about every reader in the wild, only that this specific,
  once-real bug class is fixable and was fixed in a widely-used Swift zip library.
- **Windows 11 24H2 replaced File Explorer's zip handling with one built on the
  open-source `libarchive`** (confirmed via multiple Windows-enthusiast press sources,
  fetched/searched 2026-08-23; Microsoft's own Insider-build blog posts describe it the
  same way), extending native support to 7z/TAR/RAR alongside zip. This is a real,
  meaningful platform change from the classic `zipfldr.dll` shell handler. **However,
  no source found in this pass directly tested Arabic (or any non-Latin) filename
  round-tripping through Windows 11 24H2's new native extractor specifically** — general
  UTF-8 filename support in NTFS/Explorer itself was already stated (as far back as
  Windows 10 21H2, per one source) to use UTF-8 for filename handling, but that is about
  the *filesystem*, not about *whether the new zip reader correctly checks
  general-purpose bit 11 when extracting an archive someone else wrote*. This is
  reported as an **honest gap, not a confirmed fact**: bit 11 is an unambiguous,
  widely-implemented instruction (confirmed via the ZIP spec's own APPNOTE 6.3.10
  language, already cited correctly in `zip.ts`'s own comment) and `libarchive` is a
  mature, standards-conformant library used broadly (bsdtar, cmake, and others), which
  makes correct behaviour LIKELY — but "likely, from a mature standards-conformant
  library" is a different, weaker claim than "verified."
- **A separate, live `libarchive` issue (#983, fetched 2026-08-23) confirms a real
  WRITE-side gap still exists**: a user reports `archive_entry_set_pathname_utf8()` does
  not reliably produce a correctly-flagged UTF-8 zip entry when `libarchive` is used to
  CREATE an archive. **This does not affect this studio**, which does not use
  `libarchive` and already sets the flag itself in hand-written code — but it is a
  useful, concrete data point that UTF-8-in-zip remains an area with real, current
  rough edges industry-wide, not a fully solved problem as of 2025–2026, even though the
  READ side (checking a flag that is already set) is the simpler and better-supported
  half of the problem.
- **The macOS NFD/NFC normalization issue is CONFIRMED STILL REAL as of 2024–2025**
  (multiple current tool vendors — BandiNamer, Bandizip's own macOS-specific NFC-default
  behaviour, both fetched/searched 2026-08-23 — exist specifically to work around it),
  corroborating `zip.ts`'s own comment. **One nuance worth adding, not previously
  stated**: NFD/NFC decomposition problems are most severe for scripts with
  **precomposed accented forms that decompose into base+combining-mark pairs** — Latin
  accents (é → e + ´) and, most severely, Korean Hangul (whole syllable blocks decompose
  into jamo components, which is why Korean-specific tools exist for this). **Standard
  Arabic script has very few characters with a canonical NFD decomposition** (most
  Arabic letters and even most diacritics are not built from combinable base+mark pairs
  the way Latin/Hangul are), so while the studio is correct to avoid Arabic in ZIP ENTRY
  NAMES on general encoding-safety grounds (the flag-honouring inconsistency above is
  the real risk), the NFD/NFC byte-comparison hazard specifically is a smaller practical
  risk for Arabic text than it is for the Korean/Latin-diacritic cases the cited GitHub
  issues were actually filed about. This nuance does not change the studio's existing
  engineering decision (keep Arabic OUT of zip entry paths, carry it inside file
  CONTENTS instead) — it only corrects the SIZE of one specific risk within the
  reasoning, for anyone revisiting this later.

**Bottom line for "how much is the English half of a bilingual name a genuine fallback
vs. belt-and-suspenders":** given (a) the studio does not put Arabic in zip entry names
at all today (Arabic lives inside file CONTENTS, which is unambiguous UTF-8 with no
flag-detection problem), and (b) this question only becomes live if that engineering
decision changes — a genuine belt-and-suspenders framing is the honest one right now:
the underlying zip-entry-encoding risk this studio already engineered around has gotten
measurably better (a real bug fixed in a real library, a modern OS-level rewrite using a
mature cross-platform archiver) but not to the point of a confirmed, tested "safe now on
all three platforms" claim — nobody found a direct, dated 2025–2026 test of Arabic
filenames specifically through Windows 11 24H2's new extractor. If Arabic ever does move
into entry names, the English half of a bilingual name remains a real, warranted
fallback, not theatre.

## Found along the way

- **YouTube's own official Arabic term for "tags" ("العلامات") does not match this
  studio's current choice ("الوسوم")** — see the Tags row above. Worth a look before the
  vocabulary is finalized; not acted on here (discovery only).
- **"الثلث السفلي" (lower third) is a real, settled, narrower Arabic broadcast term** that
  the studio's broader "on-screen text" bundle does not currently surface — relevant if
  that deliverable is ever split (see the on-screen-text row above).
- **YouTube's own captions-vs-translation split is two different Arabic words**
  ("التسميات التوضيحية" for the captions object itself, "الترجمة" for the general
  translate/subtitle feature) — worth knowing if the studio ever needs to distinguish
  "captions" from "translated subtitles" more precisely than it does today.
- **"take" and "shot" collide onto the same Arabic word ("لقطة")** with no evidence of a
  distinct settled word for "take" — flagged as a real vocabulary-table risk (this
  repo's own ADR 0039 "one word, one thing" concern) if "take" is ever surfaced as its
  own concept in the studio.
- **The Frame.io file-naming guide** (already cited in `handoff-packet-naming-conventions.md`)
  is corroborated again here from a different angle (bilingual-naming research) as the
  strongest real-world precedent for "small crew, human recipients, no ingestion
  pipeline" naming — the same conclusion the earlier pass reached independently.
- **B-roll's code-switching pattern** (kept in Latin script mid-Arabic-sentence, glossed
  once in parens rather than translated) is a useful template for how OTHER
  no-good-Arabic-equivalent terms get handled in real usage, if the studio needs a
  general policy for "untranslatable" production jargon beyond the specific terms
  checked here.
