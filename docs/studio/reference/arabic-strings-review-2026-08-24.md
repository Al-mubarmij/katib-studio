# Arabic strings review — §A12, one sheet, everything in one sitting (2026-08-24)

## What this is

`docs/studio/OPEN-QUESTIONS.md` §A12 records that every writer-facing Arabic string the
hand-off localization work shipped (ADRs 0101, 0102, 0104, 0106, 0107) is a first-pass
professional-MSA translation, written for this build but **not yet checked by a native
Arabic speaker**. That flag has always been true and always been stated — each source
file's own header comment says it — but the strings themselves are scattered across four
code files, so there was no single place to sit down and read all of them at once. This
sheet is that place: every Arabic string those files ship, transcribed exactly as it
appears in code, one row per string, grouped by the file it lives in.

**Corrections are label-only data edits.** Per ADR 0039 ("one word, one thing"), fixing a
translation here means changing the STRING VALUE in place — the object key, the id, the
field name, and every place that reads it stay exactly as they are. Nothing about *where*
a string lives or *how* it is looked up should ever need to change for a wording fix.

**Two terms are already corrected — not oversights.** ADR 0107 (2026-08-23) fixed two
specific words after checking `docs/studio/research/arabic-video-production-naming-conventions.md`:
tags moved from "الوسوم" (a real but non-official general word) to **"العلامات"**, matching
YouTube's own official Arabic help string; and the script item's label moved from "النص"
to **"السكريبت"**, matching Arabic YouTube-creator usage for the artifact itself (the
longer folder label "النص — للقراءة والقراءة منه" was deliberately left as "النص", since
that longer phrase is still correct). Both show up below exactly as ADR 0107 left them —
they do not need re-flagging, only confirming.

## How to read this sheet

Five sources, covered exhaustively — every field of every exported Arabic catalog in each
file, read in full, nothing sampled. Table columns are:

- **Arabic string** — transcribed byte-for-byte from the source. A `{token}` placeholder,
  an HTML tag, or a `\n` escape is shown exactly as it is in the code, never resolved or
  reworded.
- **English string it translates (or its meaning)** — the paired English value from the
  same catalog's English side (`DEFAULT_PUBLISH_CHROME`, `LONG_VIDEO_DELIVERABLES_PROFILE`,
  or `LONG_VIDEO_PUBLISH_RECIPE`), or, for the bilingual filename terms (which have no
  English "translation" as such — they are an added Arabic segment, not a replacement), the
  English id/filename segment they decorate.
- **Where it appears** — which packet page, file, or on-screen surface a recipient or the
  writer actually sees this string on, in plain words.
- **Source location** — `file:line` for the exact string literal.

A few fields are intentionally left in English or as a bare symbol even inside the Arabic
catalog (`#` for an ordinal column, `SHA-256` as a technical name) — those are called out
in a note under the relevant table, not counted as Arabic strings, since there is no
Arabic text to review there.

---

## 1. `packages/core/src/publishChrome.ts` — the chrome catalog's shape + English default (ADR 0101)

This file defines the `PublishChrome` TypeScript interface and `DEFAULT_PUBLISH_CHROME`,
the studio's own unconditional **English** default — read in full, line by line. It
contains no Arabic text at all; the file's own header comment (lines 13–25) explains the
split on purpose: the shape and English default live here, the Arabic translation lives in
`packages/packs/src/publishChrome.ts` (§2 below), because a second language is pack DATA
(ADR 0002), not something core has an opinion about.

**Total Arabic strings in this file: 0.** (Correct and expected — nothing to review here.)

---

## 2. `packages/packs/src/publishChrome.ts` — hand-off packet chrome, Arabic catalog (`PUBLISH_CHROME_AR`, ADR 0101; RTL table fix + Arabic month wiring under ADR 0104; `runtimeTemplate` added under ADR 0105)

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| الارتباط | Anchor | On-screen text page — table column header for the script line a note is pinned to | `packages/packs/src/publishChrome.ts:51` |
| مرتبط | attached | Shot-list / on-screen-text / quote-cards tables — anchor-status word shown beside a row | `packages/packs/src/publishChrome.ts:52` |
| منفصل | detached | Same tables — anchor-status word when the pinned line is gone | `packages/packs/src/publishChrome.ts:53` |
| لم يعد هذا السطر موجودًا في النص — تحقق منه قبل الاستخدام | detached — check the line | Same tables — the parenthesised explanation shown after "منفصل" | `packages/packs/src/publishChrome.ts:54` |
| قائمة اللقطات | shot list | Shot-list page — heading/title suffix | `packages/packs/src/publishChrome.ts:56` |
| قائمة اللقطات — سطر واحد لكل مقطع محدد في النص. | Shot list — one row per marked passage of the script. | Shot-list page — note under the heading | `packages/packs/src/publishChrome.ts:57` |
| النص الظاهر على الشاشة | on-screen text | On-screen text page — heading/title suffix | `packages/packs/src/publishChrome.ts:60` |
| الكلمات التي تظهر على الشاشة بالضبط، والسطر من النص الذي ترتبط به كل واحدة منها. | The exact words that go on screen, and the script line each one sits under. | On-screen text page — note under the heading | `packages/packs/src/publishChrome.ts:61` |
| السطر المرتبط | Anchored line | On-screen text table — column header | `packages/packs/src/publishChrome.ts:62` |
| بطاقات الاقتباس | quote cards | Quote-cards page — heading/title suffix | `packages/packs/src/publishChrome.ts:65` |
| الكلمات المكتوبة على كل بطاقة، ومن قالها، والمصدر الذي يذكره النص لها. هذه إسنادات فقط — لم يُتحقق من صحة أي شيء هنا. | The words on each card, who said them, and where the script says they came from. Attribution — nothing here has been checked. | Quote-cards page — note under the heading | `packages/packs/src/publishChrome.ts:66` |
| نص البطاقة | Card text | Quote-cards table — column header | `packages/packs/src/publishChrome.ts:67` |
| السطر الذي ثُبّتت عليه هذه البطاقة لم يعد موجودًا في النص — تحقق منها قبل الاستخدام | The line this was pinned to is no longer in the script — check it before use. | Quote-cards table — shown when a card's anchor line is gone | `packages/packs/src/publishChrome.ts:68` |
| النطق | pronunciation | Pronunciation page — heading/title suffix | `packages/packs/src/publishChrome.ts:71` |
| الطريقة التي يريد بها الكاتب نطق كل اسم. إعادة التهجئة للقراءة؛ والرمز الصوتي للمرجعية. | How the writer wants each name said. The respelling is for the read; the IPA is for reference. | Pronunciation page — note under the heading | `packages/packs/src/publishChrome.ts:72` |
| المصطلح | Term | Pronunciation table — column header | `packages/packs/src/publishChrome.ts:73` |
| يُنطق هكذا | Say it like | Pronunciation table — column header | `packages/packs/src/publishChrome.ts:74` |
| الحروف اللاتينية | Transliteration | Pronunciation table — column header | `packages/packs/src/publishChrome.ts:75` |
| الرمز الصوتي الدولي | IPA | Pronunciation table — column header | `packages/packs/src/publishChrome.ts:76` |
| اللهجة | Variant | Pronunciation table — column header | `packages/packs/src/publishChrome.ts:77` |
| المقاطع القصيرة | shorts to cut | Shorts-to-cut page — heading/title suffix | `packages/packs/src/publishChrome.ts:80` |
| الأقسام المحددة لتصبح مقطعًا قصيرًا، مع الكلمات المكتوبة لكل واحد منها. المدة المقدرة لكل مقطع هي زمن قراءة النص {basis} وهي تقدير تقريبي لتسجيل لم يُنجز بعد. | The sections marked to become a short, with the words written for each. Each one's estimated duration is the script read {basis} A proxy for a recording that does not exist yet. | Shorts-to-cut page — note under the heading (`{basis}` fills with the shared pace-basis sentence) | `packages/packs/src/publishChrome.ts:81-82` |
| ‎ — مسودة الترجمة النصية (بلا توقيت) | ` — UNTIMED CAPTION DRAFT` | Captions file — suffix appended to the document title | `packages/packs/src/publishChrome.ts:85` |
| احذف قبل الرفع. | Delete before uploading. | Captions file — instruction line | `packages/packs/src/publishChrome.ts:86` |
| ‎ — تسليم لمحرر الفيديو | ` — editor handoff` | Editor-handoff page — suffix appended to the document title | `packages/packs/src/publishChrome.ts:89` |
| النص وكل ما يُشتق منه. للقراءة فقط — لا يمكن تعديل أي شيء هنا، ولم يُتحقق من صحة أي شيء فيه. | The script and everything derived from it. Read-only — nothing here can be edited, and nothing here has been fact checked. | Editor-handoff page — notice under the title | `packages/packs/src/publishChrome.ts:90` |
| النطق | Pronunciation | Editor-handoff page — section heading | `packages/packs/src/publishChrome.ts:91` |
| مقاطع قصيرة للقص | Shorts to cut | Editor-handoff page — section heading | `packages/packs/src/publishChrome.ts:92` |
| الترجمة النصية | Captions | Editor-handoff page — section heading | `packages/packs/src/publishChrome.ts:93` |
| قسم بلا عنوان | Untitled section | Editor-handoff page — placeholder heading for a section with no title | `packages/packs/src/publishChrome.ts:94` |
| ملاحظة للمترجم: | Note for the translator: | Editor-handoff page — inline label before a translator instruction | `packages/packs/src/publishChrome.ts:95` |
| لا تُترجم: | Do not translate: | Editor-handoff page — inline label before a do-not-translate term | `packages/packs/src/publishChrome.ts:96` |
| [تُبقى كما هي] | [kept as-is] | Editor-handoff page — suffix marking a term deliberately left untranslated | `packages/packs/src/publishChrome.ts:97` |
| السطر المقتبس | Quoted line | Comments table (working-notes export) — column header | `packages/packs/src/publishChrome.ts:100` |
| ملاحظة | Note | Comments table — column header | `packages/packs/src/publishChrome.ts:101` |
| الحالة | State | Comments table — column header | `packages/packs/src/publishChrome.ts:102` |
| المختار: ‎ | `CHOSEN: ` | Packaging text file — prefix before the chosen title/option | `packages/packs/src/publishChrome.ts:105` |
| بدائل أخرى: ‎ | `also considered: ` | Packaging text file — prefix before an alternative option | `packages/packs/src/publishChrome.ts:106` |
| هذه الأوقات هي زمن قراءة النص {basis} كما تشمل أي صمت أدرجه الكاتب، وهي تقدير تقريبي لتسجيل لم يُنجز بعد — تحقق منها عند المونتاج.\n | These times are the script read {basis} They also include any silence the writer wrote in, and are a proxy for a recording that does not exist yet — check them against the cut.\n | Chapters file — trailer sentence after the chapter list (`{basis}` fills in; trailing `\n` is in the source) | `packages/packs/src/publishChrome.ts:107-108` |
| ‎ — ابدأ من هنا | ` — start here` | 00-START-HERE.html — suffix appended to the page title | `packages/packs/src/publishChrome.ts:111` |
| أُعِدّ من المستند {names} بتاريخ {date}. | Made from the document {names} on {date}. | 00-START-HERE.html — the "made from" sentence, single-document case | `packages/packs/src/publishChrome.ts:112` |
| أُعِدّ من {count} مستندات: {names} بتاريخ {date}. | Made from {count} documents: {names} on {date}. | 00-START-HERE.html — the "made from" sentence, multi-document case | `packages/packs/src/publishChrome.ts:113` |
| ملاحظة حول الأسماء: يبدأ كل ملف في هذا المجلد باسم هذا المشروع نفسه، بحيث يظل الملف يدلّ على مصدره حتى لو أُرسل بمفرده. وينتهي اسم هذا المجلد بتاريخ اليوم، بحيث يمكن تمييز أي تسليم لاحق لهذا المشروع عن هذا التسليم. أما المجلدات المرقّمة فهي مرتّبة بالترتيب الذي ستستخدمها به: النص أولًا، ثم الكلمات التي يُقدَّم بها الفيديو، ثم ما يحتاجه المونتاج، ثم — فقط إن اخترت إرسالها — ملاحظاتك الخاصة بالعمل. | (see the "A note on names…" paragraph, `packages/core/src/publishChrome.ts:217-224`) | 00-START-HERE.html — the naming-rule paragraph explaining the folder/file naming convention | `packages/packs/src/publishChrome.ts:114-115` |
| ما لم يُدرج في هذا المجلد | Not in this folder | 00-START-HERE.html — heading over the "not included" list | `packages/packs/src/publishChrome.ts:116` |
| الملف | File | 00-START-HERE.html — manifest table column header | `packages/packs/src/publishChrome.ts:117` |
| ما هو | What it is | 00-START-HERE.html — manifest table column header | `packages/packs/src/publishChrome.ts:118` |
| القيمة المكتوبة بجانب كل ملف تحت SHA-256 هي بصمة التحقق الخاصة بمحتوى ذلك الملف بالضبط — نفّذ الأمر <code>shasum -a 256 &lt;file&gt;</code> (أو <code>Get-FileHash</code> على ويندوز) وستحصل على القيمة نفسها، وهذه هي الطريقة لمعرفة ما إذا كان الملف قد تغيّر منذ كتابته. لم يتم التحقق من صحة أي شيء في هذا المجلد؛ المصادر المذكورة هي إسنادات الكاتب فقط. | (see the "The SHA-256 beside each file…" paragraph, `packages/core/src/publishChrome.ts:229-230`) | 00-START-HERE.html — footer paragraph about the SHA-256 checksum (HTML tags/entities kept literal) | `packages/packs/src/publishChrome.ts:120-121` |
| يبلغ زمن تشغيل هذا النص نحو {runtime}. | This script runs about {runtime}. | 00-START-HERE.html — the spoken document's estimated runtime line (ADR 0105) | `packages/packs/src/publishChrome.ts:123` |

**Not translated, on purpose — not counted above:**
- `hash: '#'` (`packages/packs/src/publishChrome.ts:50`) — a universal ordinal symbol, per the file's own header comment.
- `index.sha256Header: 'SHA-256'` (`packages/packs/src/publishChrome.ts:119`) — the hash algorithm's own name, a technical identifier, not descriptive prose.

**Total Arabic strings in this file: 48.**

---

## 3. `packages/packs/src/deliverablesVocab.ts` — deliverables vocabulary, long-video profile (`LONG_VIDEO_VOCAB_AR`, ADR 0101/0102)

### Shot-list columns

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| القسم | Section | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:75` |
| المقطع | Passage | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:76` |
| البداية | Start | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:77` |
| النهاية | End | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:78` |
| الصورة | Visual | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:81` |
| نوع اللقطة | Footage type | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:82` |
| المصدر | Source | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:83` |
| ملاحظات | Notes | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:84` |
| الإلقاء | Delivery | Shot-list CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:85` |

*(`ordinal: '#'` at `deliverablesVocab.ts:74` is the same universal symbol as §2's `hash` — not counted.)*

### Shorts-export columns

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| القسم | Section | Shorts-export CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:89` |
| العنوان | Title | Shorts-export CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:90` |
| جملة الجذب | Hook | Shorts-export CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:91` |
| نص الغلاف | Cover line | Shorts-export CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:92` |
| التسمية التوضيحية | Caption | Shorts-export CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:93` |
| المدة المقدَّرة | Estimated duration | Shorts-export CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:94` |
| يظهر عند | Appears at | Shorts-export CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:95` |
| النص | Script | Shorts-export CSV/HTML — column header | `packages/packs/src/deliverablesVocab.ts:96` |

*(`ordinal: '#'` at `deliverablesVocab.ts:88` — same as above, not counted.)*

### Footage-type options (shot-list "Footage type" cell values)

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| متحدث إلى الكاميرا | Talking head | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:99` |
| لقطات أصلية | Original footage | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:100` |
| لقطات جاهزة | Stock | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:101` |
| لقطات أرشيفية | Archival | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:102` |
| تسجيل شاشة | Screen recording | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:103` |
| رسومات ثابتة أو متحركة | Graphic / motion graphic | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:104` |
| رسوم متحركة | Animation | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:105` |
| صورة ثابتة | Still or photo | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:106` |
| إعادة تمثيل | Re-enactment | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:107` |
| نص على الشاشة | Text on screen | Shot-list table — "Footage type" option value | `packages/packs/src/deliverablesVocab.ts:108` |

### Delivery-mark options (shot-list "Delivery" cell values)

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| مباشرة إلى الكاميرا | To camera | Shot-list table — "Delivery" option value | `packages/packs/src/deliverablesVocab.ts:111` |
| إلى الكاميرا 1 | To camera 1 | Shot-list table — "Delivery" option value | `packages/packs/src/deliverablesVocab.ts:112` |
| إلى الكاميرا 2 | To camera 2 | Shot-list table — "Delivery" option value | `packages/packs/src/deliverablesVocab.ts:113` |
| وقفة أمام الكاميرا | Piece to camera | Shot-list table — "Delivery" option value | `packages/packs/src/deliverablesVocab.ts:114` |
| تعليق صوتي | Voice-over | Shot-list table — "Delivery" option value | `packages/packs/src/deliverablesVocab.ts:115` |
| خارج الكاميرا | Off camera | Shot-list table — "Delivery" option value | `packages/packs/src/deliverablesVocab.ts:116` |
| إجابة مقابلة | Interview answer | Shot-list table — "Delivery" option value | `packages/packs/src/deliverablesVocab.ts:117` |

### Screen-note vocabulary

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| الشريط السفلي | Lower third | On-screen text page — the lower-third kind's name | `packages/packs/src/deliverablesVocab.ts:121` |
| الاسم | Name | On-screen text page — lower-third's first slot label | `packages/packs/src/deliverablesVocab.ts:122` |
| الصفة | Role | On-screen text page — lower-third's second slot label | `packages/packs/src/deliverablesVocab.ts:123` |
| الشريط السفلي | LOWER THIRD | On-screen text page — the script-cue form (`CUE: "words"`) for a lower third | `packages/packs/src/deliverablesVocab.ts:124` |
| بطاقة اقتباس | Quote card | On-screen text / quote-cards pages — the quote-card kind's name | `packages/packs/src/deliverablesVocab.ts:127` |
| المتحدث | Speaker | On-screen text / quote-cards pages — quote-card's first slot label | `packages/packs/src/deliverablesVocab.ts:128` |
| المصدر | Source | On-screen text / quote-cards pages — quote-card's second slot label | `packages/packs/src/deliverablesVocab.ts:129` |
| شاشة كاملة | FULLSCREEN | On-screen text / quote-cards pages — the script-cue form for a quote card | `packages/packs/src/deliverablesVocab.ts:130` |

### Captions

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| هذه مسودة بلا توقيت. كل سطر ترجمة أدناه هو كلمات النص نفسها، مقسَّمة إلى الطول المناسب للترجمة النصية — لكن لا توجد فيها أي رموز توقيت، لأن رموز التوقيت يجب أن تُستخرج من الصوت المسجَّل ولا يوجد صوت مسجَّل بعد. أما ملف WebVTT أو SRT المبني على تخمين لعدد الكلمات في الدقيقة فسيبدو وكأنه قياس دقيق، بينما هو في الحقيقة غير صحيح. | This is an untimed draft. Every caption line below is the script's own words, split at caption length — but there are no timecodes in it, because timecodes would have to come from the recorded audio and there is no audio yet. A WebVTT or SRT file made from a words-a-minute guess would look like a measurement and would be wrong. | Captions deliverable file — explains why there are no timecodes | `packages/packs/src/deliverablesVocab.ts:134-135` |
| سلِّم هذا الملف إلى خدمة تتولى توقيت النص المكتوب نيابةً عنك. خاصية رفع النص في يوتيوب نفسها تقبل نصًا عاديًا بلا توقيت وتزامنه مع الفيديو تلقائيًا، وتعامل كل سطر فارغ باعتباره بداية ترجمة جديدة — وهذا هو بالضبط الشكل الذي كُتب به هذا الملف، فالتقسيم المستخدم هنا ينتقل كما هو إلى النتيجة الموقَّتة. | Hand this to a service that times a transcript for you. YouTube's own transcript upload takes plain text with no timings and syncs it to the video, and it treats a blank line as the start of a new caption — which is exactly how this file is written, so the way it is split here survives into the timed result. | Captions deliverable file — hand-off instruction sentence | `packages/packs/src/deliverablesVocab.ts:136-137` |

**Total Arabic strings in this file: 44.**

---

## 4. `packages/packs/src/publishRecipeVocab.ts` — recipe labels + bilingual `filenameTerms` (`LONG_VIDEO_PUBLISH_RECIPE_VOCAB_AR`, ADR 0101/0102; `filenameTerms` under ADR 0107)

### Recipe blurb

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| كل ما يلزم لتصوير هذا الفيديو ومونتاجه ونشره. افتح أولًا ملف 00-START-HERE.html — فهو يسرد كل ملف في هذا المجلد ويشرح الغرض منه. | Everything needed to record, edit and publish this video. Open 00-START-HERE.html first — it lists every file in here and what it is for. | Hand-off checklist intro sentence, and 00-START-HERE.html's own intro | `packages/packs/src/publishRecipeVocab.ts:77` |

### Folder labels

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| النص — للقراءة والقراءة منه | The script — to read, and to read from | Hand-off checklist / 00-START-HERE.html — `01-script` folder heading | `packages/packs/src/publishRecipeVocab.ts:79` |
| الكلمات التي يُستقبَل بها الفيديو | The words the video is met by | Hand-off checklist / 00-START-HERE.html — `02-packaging` folder heading | `packages/packs/src/publishRecipeVocab.ts:80` |
| ما يحتاجه المونتاج | What the edit needs | Hand-off checklist / 00-START-HERE.html — `03-deliverables` folder heading | `packages/packs/src/publishRecipeVocab.ts:81` |
| مواد الكاتب الخاصة — لا تُدرَج هنا إلا إذا اختار إرسالها | The writer's own material — only here if they chose to send it | Hand-off checklist / 00-START-HERE.html — `04-working-notes` folder heading | `packages/packs/src/publishRecipeVocab.ts:82` |

### Item labels and notes (13 items)

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| السكريبت | Script | Hand-off checklist row label / manifest grouping — `script` item **(corrected 2026-08-23, ADR 0107 — was "النص"; deliberate, see header note above)** | `packages/packs/src/publishRecipeVocab.ts:91` |
| النص الذي يُقرأ منه يوم التصوير، والنص نفسه كمستند يُقرأ على صفحة. | The script to read from on the day, and the same script as a document to read on a page. | Hand-off checklist row note / manifest fallback note — `script` item | `packages/packs/src/publishRecipeVocab.ts:92` |
| النص مع مصادره | Script with its sources | Hand-off checklist row label — `script-sources` item | `packages/packs/src/publishRecipeVocab.ts:95` |
| النص نفسه مع ذكر مصادره أسفل كل جزء — ما هو كل مصدر ومن أين جاء. ملاحظاتك الخاصة عن هذه المصادر ليست مُدرَجة هنا. إسناد فقط، وليس ادعاءً بأن شيئًا قد جرى التحقق منه. | The same script with its sources credited underneath — what each one is and where it came from. Your notes ON those sources are not in it. Attribution, never a claim that anything was checked. | Hand-off checklist row note — `script-sources` item | `packages/packs/src/publishRecipeVocab.ts:96` |
| نصوص التغليف | Packaging text | Hand-off checklist row label — `packaging` item | `packages/packs/src/publishRecipeVocab.ts:99` |
| خيارات العنوان، وكلمات الصورة المصغّرة، والوصف، والفصول، والعلامات، والتعليق المثبَّت. | Title options, thumbnail words, the description, the chapters, the tags and the pinned comment. | Hand-off checklist row note — `packaging` item **("والعلامات" = "tags", corrected 2026-08-23, ADR 0107 — was "الوسوم")** | `packages/packs/src/publishRecipeVocab.ts:104` |
| تسليم إلى محرر الفيديو | Hand to my editor | Hand-off checklist row label — `editor-handoff` item | `packages/packs/src/publishRecipeVocab.ts:107` |
| صفحة واحدة تجمع النص وكل ما يُشتق منه، قسمًا بقسم. الصفحة التي تُرسَل إن اخترت إرسال واحدة فقط. | One page holding the script and everything derived from it, section by section. The page to send if you send only one. | Hand-off checklist row note — `editor-handoff` item | `packages/packs/src/publishRecipeVocab.ts:108` |
| قائمة اللقطات | Shot list | Hand-off checklist row label — `shot-list` item | `packages/packs/src/publishRecipeVocab.ts:111` |
| سطر واحد لكل قسم: ما يظهر على الشاشة، ونوع اللقطة، ومصدرها. | One row per section: what is on screen, what kind of footage it is, and where it comes from. | Hand-off checklist row note — `shot-list` item | `packages/packs/src/publishRecipeVocab.ts:112` |
| النص الظاهر على الشاشة | On-screen text | Hand-off checklist row label — `on-screen-text` item | `packages/packs/src/publishRecipeVocab.ts:115` |
| الكلمات التي تظهر على الشاشة بالضبط، وسطر النص الذي ترتبط به كل واحدة منها. | The exact words that go on screen, and the script line each sits under. | Hand-off checklist row note — `on-screen-text` item | `packages/packs/src/publishRecipeVocab.ts:116` |
| بطاقات الاقتباس | Quote cards | Hand-off checklist row label — `quote-cards` item | `packages/packs/src/publishRecipeVocab.ts:119` |
| الكلمات المقتبَسة، ومن قالها، والمصدر الذي يذكره النص لها. | The quoted words, who said them, and where the script says they came from. | Hand-off checklist row note — `quote-cards` item | `packages/packs/src/publishRecipeVocab.ts:120` |
| الترجمة النصية (مسودة بلا توقيت) | Captions (untimed draft) | Hand-off checklist row label — `captions` item | `packages/packs/src/publishRecipeVocab.ts:123` |
| نص الترجمة النصية بلا رموز توقيت، لأنه لا يوجد صوت مسجَّل يُقاس التوقيت عليه. الملف يوضّح ذلك في سطوره الأولى. | The caption text with no timecodes, because there is no recorded audio to time it against. The file says so in its own first lines. | Hand-off checklist row note — `captions` item | `packages/packs/src/publishRecipeVocab.ts:124` |
| النطق | Pronunciation | Hand-off checklist row label — `pronunciation` item | `packages/packs/src/publishRecipeVocab.ts:127` |
| الطريقة التي يريد بها الكاتب نطق كل اسم. | How the writer wants each name said. | Hand-off checklist row note — `pronunciation` item | `packages/packs/src/publishRecipeVocab.ts:128` |
| مقاطع قصيرة للقص | Shorts to cut | Hand-off checklist row label — `shorts` item | `packages/packs/src/publishRecipeVocab.ts:131` |
| الأقسام المحددة لتصبح مقطعًا قصيرًا، مع العنوان وجملة الجذب ونص الغلاف والتسمية التوضيحية المكتوبة لكل واحد منها، والمدة المقدَّرة لكل مقطع. | The sections marked to become a short, with the title, hook, cover line and caption written for each, and how long each is estimated to run. | Hand-off checklist row note — `shorts` item | `packages/packs/src/publishRecipeVocab.ts:132` |
| الموجز | Brief | Hand-off checklist row label — `brief` item | `packages/packs/src/publishRecipeVocab.ts:135` |
| الفكرة الواحدة، والجمهور المقصود، والفعل المطلوب منه، والزاوية التي يُعالَج بها الموضوع. خاصة بك — أرسلها فقط إن أردت أن يقرأ المستلم النص في ضوئها. | The one idea, who it is for, what they should do, and the angle. Yours — send it only if you want the recipient reading the script against it. | Hand-off checklist row note — `brief` item | `packages/packs/src/publishRecipeVocab.ts:136` |
| البحث | Research | Hand-off checklist row label — `research` item | `packages/packs/src/publishRecipeVocab.ts:139` |
| مصادرك والملاحظات التي دوّنتها عنها أثناء العمل. | Your sources and the working notes you kept about them. | Hand-off checklist row note — `research` item | `packages/packs/src/publishRecipeVocab.ts:140` |
| التعليقات | Comments | Hand-off checklist row label — `comments` item | `packages/packs/src/publishRecipeVocab.ts:143` |
| ملاحظاتك الهامشية على النص، المفتوحة منها والمغلقة. مكتوبة لنفسك، لا لقارئ. | Your margin notes on the script, open and resolved. Written to yourself, not to a reader. | Hand-off checklist row note — `comments` item | `packages/packs/src/publishRecipeVocab.ts:144` |

### Per-file notes (`fileNotes`, shown on 00-START-HERE.html's manifest table)

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| خيارات لعنوان الفيديو. | Options for the video's title. | 00-START-HERE.html manifest — note for `title-options.txt` | `packages/packs/src/publishRecipeVocab.ts:148` |
| الكلمات التي تُكتب على الصورة المصغّرة. | Words to put on the thumbnail. | 00-START-HERE.html manifest — note for `thumbnail-text.txt` | `packages/packs/src/publishRecipeVocab.ts:149` |
| وصف الفيديو. | The video's description. | 00-START-HERE.html manifest — note for `description.txt` | `packages/packs/src/publishRecipeVocab.ts:150` |
| أوقات الفصول وعناوينها، جاهزة للصق في الوصف. | Chapter timestamps and titles, ready to paste into the description. | 00-START-HERE.html manifest — note for `chapters.txt` | `packages/packs/src/publishRecipeVocab.ts:151` |
| علامات البحث الخاصة بالفيديو. | Search tags for the video. | 00-START-HERE.html manifest — note for `tags.txt` **("علامات" = "tags", corrected 2026-08-23, ADR 0107)** | `packages/packs/src/publishRecipeVocab.ts:154` |
| التعليق المراد تثبيته أسفل الفيديو. | The comment to pin under the video. | 00-START-HERE.html manifest — note for `pinned-comment.txt` | `packages/packs/src/publishRecipeVocab.ts:155` |
| قائمة اللقطات كملف جدول بيانات. | The shot list as a spreadsheet. | 00-START-HERE.html manifest — note for `shot-list.csv` | `packages/packs/src/publishRecipeVocab.ts:156` |
| قائمة اللقطات نفسها كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة. | The same shot list as a page anybody can double-click. | 00-START-HERE.html manifest — note for `shot-list.html` | `packages/packs/src/publishRecipeVocab.ts:157` |
| النص الظاهر على الشاشة كملف جدول بيانات. | The on-screen text as a spreadsheet. | 00-START-HERE.html manifest — note for `on-screen-text.csv` | `packages/packs/src/publishRecipeVocab.ts:158` |
| النص نفسه كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة. | The same on-screen text as a page anybody can double-click. | 00-START-HERE.html manifest — note for `on-screen-text.html` | `packages/packs/src/publishRecipeVocab.ts:159` |
| بطاقات الاقتباس كنص عادي، فقرة واحدة لكل بطاقة. | The quote cards as plain text, one block each. | 00-START-HERE.html manifest — note for `quote-cards.txt` | `packages/packs/src/publishRecipeVocab.ts:160` |
| بطاقات الاقتباس نفسها كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة. | The same quote cards as a page anybody can double-click. | 00-START-HERE.html manifest — note for `quote-cards.html` | `packages/packs/src/publishRecipeVocab.ts:161` |
| دليل النطق كملف جدول بيانات. | The pronunciation guide as a spreadsheet. | 00-START-HERE.html manifest — note for `pronunciation.csv` | `packages/packs/src/publishRecipeVocab.ts:162` |
| دليل النطق نفسه كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة. | The same pronunciation guide as a page anybody can double-click. | 00-START-HERE.html manifest — note for `pronunciation.html` | `packages/packs/src/publishRecipeVocab.ts:163` |
| قائمة المقاطع القصيرة كملف جدول بيانات. | The shorts list as a spreadsheet. | 00-START-HERE.html manifest — note for `shorts.csv` | `packages/packs/src/publishRecipeVocab.ts:164` |
| قائمة المقاطع القصيرة نفسها كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة. | The same shorts list as a page anybody can double-click. | 00-START-HERE.html manifest — note for `shorts.html` | `packages/packs/src/publishRecipeVocab.ts:165` |

### "Not in this folder" list (`neverIncluded`)

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| المحذوفات | Cuts | 00-START-HERE.html — "Not in this folder" list, entry label | `packages/packs/src/publishRecipeVocab.ts:169` |
| الأقسام واللقطات المحذوفة هي السجل التاريخي لعمل المستند. تُحفظ لتتمكن من استعادتها، لا لتسليمها لأحد. | Removed sections and takes are the document's working history. They are kept so you can bring them back, not so they can be handed on. | 00-START-HERE.html — "Not in this folder" list, entry reason | `packages/packs/src/publishRecipeVocab.ts:170-171` |
| الإصدارات | Versions | 00-START-HERE.html — "Not in this folder" list, entry label | `packages/packs/src/publishRecipeVocab.ts:174` |
| الإصدارات المحفوظة هي السجل التاريخي الخاص بالمستند. نسخة المشروع كاملًا (ملف ◀ نسخ هذا المشروع إلى ملف) هي ما يحمل هذه الإصدارات. | Saved versions are the document's own history. A copy of the whole project (File > Copy this project to a file) is what carries them. | 00-START-HERE.html — "Not in this folder" list, entry reason | `packages/packs/src/publishRecipeVocab.ts:175-176` |

### Bilingual filename terms — folders (`filenameTerms.folders`, ADR 0107)

These do not "translate" an English sentence — each is the Arabic half of a bilingual
delivered folder or subfolder name (e.g. the `03-deliverables` folder is delivered named
with both its English id and this Arabic term). The "English meaning" column names the
English id/segment each one decorates.

| Arabic string | English id it decorates | Where it appears | Source location |
|---|---|---|---|
| السكريبت | `01-script` (top-level folder) | Delivered ZIP — bilingual name of the `01-script` folder | `packages/packs/src/publishRecipeVocab.ts:191` |
| التغليف | `02-packaging` (top-level folder) — **flagged in code as a literal composition, no MENA trade term found** | Delivered ZIP — bilingual name of the `02-packaging` folder | `packages/packs/src/publishRecipeVocab.ts:195` |
| التسليمات | `03-deliverables` (top-level folder) — **flagged in code as literal, not a transcribed trade term** | Delivered ZIP — bilingual name of the `03-deliverables` folder | `packages/packs/src/publishRecipeVocab.ts:197` |
| مواد-الكاتب | `04-working-notes` (top-level folder) | Delivered ZIP — bilingual name of the `04-working-notes` folder | `packages/packs/src/publishRecipeVocab.ts:198` |
| قائمة-اللقطات | `shot-list` (subfolder of `03-deliverables`) | Delivered ZIP — bilingual name of the `shot-list` subfolder | `packages/packs/src/publishRecipeVocab.ts:199` |
| نص-الشاشة | `on-screen-text` (subfolder of `03-deliverables`) | Delivered ZIP — bilingual name of the `on-screen-text` subfolder | `packages/packs/src/publishRecipeVocab.ts:200` |
| بطاقات-اقتباس | `quote-cards` (subfolder of `03-deliverables`) | Delivered ZIP — bilingual name of the `quote-cards` subfolder | `packages/packs/src/publishRecipeVocab.ts:201` |
| الترجمة | `captions` (subfolder of `03-deliverables`) | Delivered ZIP — bilingual name of the `captions` subfolder | `packages/packs/src/publishRecipeVocab.ts:202` |
| النطق | `pronunciation` (subfolder of `03-deliverables`) | Delivered ZIP — bilingual name of the `pronunciation` subfolder | `packages/packs/src/publishRecipeVocab.ts:203` |

*(`shorts` has no entry here on purpose — kept as YouTube's own product name, per the code's own comment at line 204.)*

### Bilingual filename terms — files (`filenameTerms.files`, ADR 0107)

| Arabic string | English id / filename it decorates | Where it appears | Source location |
|---|---|---|---|
| برومبتر | `publish.script.teleprompter` → `teleprompter.txt` (owner's chosen creator-register term, not the formal calque "شاشة التلقين") | Delivered ZIP — bilingual name of the teleprompter file | `packages/packs/src/publishRecipeVocab.ts:209` |
| السكريبت | `publish.script.master` → `script.md` | Delivered ZIP — bilingual name of the script-document file | `packages/packs/src/publishRecipeVocab.ts:210` |
| النص-مع-المصادر | `publish.script.sources` → `script-with-sources.md` | Delivered ZIP — bilingual name of the script-with-sources file | `packages/packs/src/publishRecipeVocab.ts:211` |
| العناوين | `publish.packaging.titles` → `title-options.txt` | Delivered ZIP — bilingual name of the title-options file | `packages/packs/src/publishRecipeVocab.ts:212` |
| نص-المصغرة | `publish.packaging.thumbnail-text` → `thumbnail-text.txt` | Delivered ZIP — bilingual name of the thumbnail-text file | `packages/packs/src/publishRecipeVocab.ts:213` |
| الوصف | `publish.packaging.description` → `description.txt` | Delivered ZIP — bilingual name of the description file | `packages/packs/src/publishRecipeVocab.ts:214` |
| الفصول | `publish.packaging.chapters` → `chapters.txt` | Delivered ZIP — bilingual name of the chapters file | `packages/packs/src/publishRecipeVocab.ts:215` |
| العلامات | `publish.packaging.tags` → `tags.txt` | Delivered ZIP — bilingual name of the tags file | `packages/packs/src/publishRecipeVocab.ts:216` |
| التعليق-المثبت | `publish.packaging.pinned-comment` → `pinned-comment.txt` | Delivered ZIP — bilingual name of the pinned-comment file | `packages/packs/src/publishRecipeVocab.ts:217` |
| تسليم-المونتاج | `publish.deliverables.handoff` → `editor-handoff.html` — **flagged in code as a studio-specific term, no trade precedent, literal composition** | Delivered ZIP — bilingual name of the editor-handoff page | `packages/packs/src/publishRecipeVocab.ts:219` |
| قائمة-اللقطات | `publish.deliverables.shot-list-csv` → `shot-list.csv` | Delivered ZIP — bilingual name of the shot-list CSV | `packages/packs/src/publishRecipeVocab.ts:220` |
| قائمة-اللقطات | `publish.deliverables.shot-list-html` → `shot-list.html` | Delivered ZIP — bilingual name of the shot-list HTML page | `packages/packs/src/publishRecipeVocab.ts:221` |
| نص-الشاشة | `publish.deliverables.on-screen-text-csv` → `on-screen-text.csv` | Delivered ZIP — bilingual name of the on-screen-text CSV | `packages/packs/src/publishRecipeVocab.ts:222` |
| نص-الشاشة | `publish.deliverables.on-screen-text-html` → `on-screen-text.html` | Delivered ZIP — bilingual name of the on-screen-text HTML page | `packages/packs/src/publishRecipeVocab.ts:223` |
| بطاقات-اقتباس | `publish.deliverables.quote-cards-txt` → `quote-cards.txt` | Delivered ZIP — bilingual name of the quote-cards text file | `packages/packs/src/publishRecipeVocab.ts:224` |
| بطاقات-اقتباس | `publish.deliverables.quote-cards-html` → `quote-cards.html` | Delivered ZIP — bilingual name of the quote-cards HTML page | `packages/packs/src/publishRecipeVocab.ts:225` |
| الترجمة | `publish.deliverables.captions` → `captions-untimed.txt` | Delivered ZIP — bilingual name of the captions file | `packages/packs/src/publishRecipeVocab.ts:226` |
| النطق | `publish.deliverables.pronunciation-csv` → `pronunciation.csv` | Delivered ZIP — bilingual name of the pronunciation CSV | `packages/packs/src/publishRecipeVocab.ts:227` |
| النطق | `publish.deliverables.pronunciation-html` → `pronunciation.html` | Delivered ZIP — bilingual name of the pronunciation HTML page | `packages/packs/src/publishRecipeVocab.ts:228` |

*(`shorts-csv`/`shorts-html` have no entry here on purpose — same "kept English" reasoning as the `shorts` subfolder above, per the code's own comment at lines 229-230.)*

**Total Arabic strings in this file: 79** (1 blurb + 4 folder labels + 26 item label/note pairs + 16 file notes + 4 never-included entries + 9 filename-term folders + 19 filename-term files).

---

## 5. Arabic Gregorian month-forms fallback map (ADR 0104) — `packages/core/src/publish.ts`

`ARABIC_GREGORIAN_MONTHS` is a 12-entry fallback used only when the runtime's own `Intl`
call fails to render Arabic script for the month name in 00-START-HERE.html's "Made from
… on {date}" sentence (checked with the studio's `arabicScriptShare` detector — the
primary path, `date.toLocaleString('ar', {calendar:'gregory', month:'long'})`, already
works correctly in this repo's own Node runtime; this map is the safety net for a
thinner-ICU runtime, not the normal path).

| Arabic string | English string it translates | Where it appears | Source location |
|---|---|---|---|
| يناير | January | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1235` |
| فبراير | February | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1236` |
| مارس | March | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1237` |
| أبريل | April | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1238` |
| مايو | May | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1239` |
| يونيو | June | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1240` |
| يوليو | July | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1241` |
| أغسطس | August | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1242` |
| سبتمبر | September | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1243` |
| أكتوبر | October | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1244` |
| نوفمبر | November | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1245` |
| ديسمبر | December | 00-START-HERE.html date sentence — Arabic month fallback | `packages/core/src/publish.ts:1246` |

**Total Arabic strings in this file (this map): 12.**

---

## Totals, so completeness is checkable

| Source | Arabic strings |
|---|---|
| `packages/core/src/publishChrome.ts` | 0 |
| `packages/packs/src/publishChrome.ts` | 48 |
| `packages/packs/src/deliverablesVocab.ts` | 44 |
| `packages/packs/src/publishRecipeVocab.ts` | 79 |
| `packages/core/src/publish.ts` (`ARABIC_GREGORIAN_MONTHS`) | 12 |
| **Grand total** | **183** |

(Not counted, and not owed a translation: the four intentionally-untranslated fields —
`hash`/`sha256Header` in `publishChrome.ts`, and the two `ordinal: '#'` fields in
`deliverablesVocab.ts` — each already noted where it occurs above.)

---

## How to hand back corrections

- **A wording fix is a label-only data edit (ADR 0039).** Open the file named in "Source
  location", find the exact string, and replace it — the object key it sits under, the id
  it is keyed by, and every place that reads it all stay exactly as they are. No renames,
  no restructuring.
- **Every file's own header comment says which ADR shipped it** — `packages/packs/src/publishChrome.ts` (ADR 0101, with the RTL/month fix under ADR 0104 and the runtime line under ADR 0105), `packages/packs/src/deliverablesVocab.ts` (ADR 0101/0102), `packages/packs/src/publishRecipeVocab.ts` (ADR 0101/0102 for the vocabulary, ADR 0107 for `filenameTerms`), and `packages/core/src/publish.ts` (ADR 0104 for the month map) — so a session picking this up can go straight to the right ADR for context before touching a value.
- **Two ways to hand back corrections:** either edit the string values in place yourself,
  or mark up a copy of this sheet's tables with the corrected Arabic in a new column and
  hand it to a session to apply — either way, only the string VALUES should change.

## Added since, none of them checked

Moved here from §A12 on 2026-12-25, word for word, when the owner's queue passed its size; new ones are added here.

Added since (VD-6, ADR 0257), in `packages/packs/src/publishChrome.ts` under `quoteCards`: «الترجمة» (Translation), «الترجمة: مسودة» (Translation: Draft), «الترجمة: {name}، {date}» (Translation: name, date); and (VD-12) under `packaging`, YouTube's own words, «اختبار A/B» (A/B test). And (VD-13) in `deliverablesVocab.ts`, the shot list's column «المتحدث» (Speaker), the word the quote card already has. And (VD-14) all of `packages/packs/src/dubbingWords.ts`, the words of the dubbing script and its files, and in `publishRecipeVocab.ts` its name «نص الدبلجة» and its note. And (VD-15) the sources table: `sourcesTable` in `publishChrome.ts` and `sources-table` in `publishRecipeVocab.ts`; the kinds in `materialKinds.ts` are Zotero's own Arabic. And (VD-19) in core's `publishChrome.ts`, both calendars: «١٥ رجب ١٤٤٨ هـ الموافق ٢٤ ديسمبر ٢٠٢٦». And (VD-20) all of `packages/packs/src/prepSheetWords.ts`, the words of the prep sheet, and in `publishRecipeVocab.ts` its name «ورقة التحضير» and its note. And (VD-17) `wordingRules` in `publishChrome.ts` («كلمات لا نستخدمها», «كلمات للمراجعة», «البديل») and in `publishRecipeVocab.ts` «قواعد الكلمات» and its note.

And (2026-12-25) the words §A12 names: `briefWords.ts`, and in `publishChrome.ts` the teaser's, a comment's and a removed section's.

And (2026-12-25, ADR 0238) a podcast's. In `packages/packs/src/briefWords.ts`, the names of its brief's fields: «التعريف بالبرنامج» (What the show is), «ما يخرج به المستمع» (What a listener leaves with), «ما لا نفعله أبدًا» (What it never does), «فريق البرنامج» (Who is on it), «موعد الحلقات ومدتها» (How often and how long). In `packages/packs/src/podcast.ts`, the headings an Arabic page starts with: the template's «للضيف» (For the guest), and a guest's «التعريف بالضيف» (Who they are), «سبب الاستضافة» (Why them), «ما سنتحدث عنه» (To talk about), «ما لن نتطرق إليه» (To leave out).

And (2026-12-25, ADR 0238, P-3c) an episode's folder, in `packages/packs/src/podcast.ts` under `PODCAST_PUBLISH_RECIPE_VOCAB_AR`: «كل ما يلزم لتسجيل هذه الحلقة.», «السكريبت أولًا، ثم Run of show، ثم ما يُرسل إلى الضيف، ثم مواد الكاتب.», «سكريبت المقدّم، بفواصله وإشاراته الصوتية في مواضعها.», «كل جزء بترتيبه: متى يبدأ، وكيف يقال، وكم مدته.», «ما يعد به البودكاست، ولمن هو، وما لا يدخل فيه.», «قالب الحلقة», «ما تشترك فيه كل الحلقات: الأجزاء وما فيها من كلام.», «السكريبت كنص للبرومبتر.», «السكريبت كمستند.», «صفحة للطباعة.», «جدول بيانات.», «للضيف» (For the guest, the folder), «ورقة الضيف» (Guest’s sheet, and its file’s name), «محاور الحلقة، وما يُقال لكل ضيف.», «ملف Word.», «الضيف» (Guest), «صفحة الضيف: التعريف به، وسبب استضافته، وما سنتحدث عنه، وما لن نتطرق إليه، ومصادرها.». A run of show's name and its columns are in English, since no Arabic for them is attested (ADR 0219).

And (2026-12-27, ADR 0258) a carousel's and a film's. In `packages/packs/src/posts.ts`: «الشريحة» and «الشرائح» (Slide), «اللقطة» and «اللقطات» (Shot), «القصة» and «القصص» (Story), «الوقت» (Time). In `packages/packs/src/campaignRecipeArabic.ts`: «الأفلام للتصوير» (Films to shoot), its note and its files' names. On the page to film from, in `apps/studio/src/pages/editor/calendar/filmsFile.ts`: «لقطة واحدة، لقطتان، لقطات» and «قصة واحدة، قصتان، قصص» (the counts), «تُنشر» (goes out on), «تصوير» (filmed by), «ث» (s). On the slide sheet, in `slidesFile.ts` beside it: «المعنى» (Meaning), «ملاحظات» (Notes), «الشريحة الأولى بالعربية على اليمين» (in Arabic slide 1 is on the right).

And (2026-12-30, ADR 0243 point 7) what was still in English in what leaves, and the emails that gave a person a gender. No source was found for any of these.

- The pace, in `publishChrome.ts` under `pace`: «بسرعة {count} كلمة في الدقيقة، وهي السرعة المحددة لهذا النص.», «وهي سرعة الكاتب.», «وهي سرعة قراءة الإنجليزية؛ أما العربية فتُقرأ بنحو ١٠٤ إلى ١٤١ كلمة في الدقيقة.»; two times, «من {start} إلى {end}»; a dubbing script's «كل وقت هنا تقدير، محسوب من عدد الكلمات بسرعة …» (`dubbingWords.ts`).
- The script's files: «صمت في هذا القسم» (a held pause, `export.ts`), «ملاحظة على هذه اللغة» and «لغة أخرى» (`textExports.ts`).
- An episode's run of show (`runOfShowFile.ts`): «ترتيب الفقرات»; its heads «البداية», «الفقرة», «الصوت», «كيف تقال», «المدة», «تبدأ قبل», «الوعود», «تُحذف أولًا»; «كما هي مكتوبة», «من النقاط», «ارتجالًا», «وعد», «وفاء», «النهاية المتوقعة», «المدة المطلوبة», «تزيد عليها», «تقل عنها», «بالمدة المطلوبة», «فقرة واحدة بلا مدة». And «فقرة الرعاية» for a sponsor read (`podcast.ts`).
- The ads: «إعلان Meta» and «بحث Google».
- Files' names (`publishRecipeVocab.ts`): «منشور-تشويقي», «الموجز», «ورقة-التحضير», «قواعد-الكلمات», «البحث», «التعليقات».
- The emails (`apps/share/src/sharingEmails.ts`): «مشاركة جديدة من {name}», «طلب من {name} للوصول إلى …», «لتعديل …», «لنقل ملكية … إليك», «تعليق جديد من {name} في …», «إشارة إليك من {name}», «سؤال لك من {name}», «سؤال من {name} بانتظار ردّك», «تعديلات مقترحة من {name} في …», «استبدال: … بـ …», «إضافة: …», «حذف: …», «الرد من داخل المشروع، من «مشاركة».», «القبول أو الرفض من داخل المشروع.»
