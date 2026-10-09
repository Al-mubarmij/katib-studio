# Arabic abbreviations that carry a full stop, and how a splitter refuses to break at one

**Provenance:** Claude Opus 5.5 · subagent · 2026-10-09

Grounds roadmap row AR3 and ADR 0251. The question: which Arabic abbreviations are written
with a full stop, so that a rule of "a sentence ends at a full stop followed by a space"
breaks at them, and which published source prescribes each. And how the engines that
split sentences hold such a list.

**Verdict: CONFIRMED for six forms, from two Arabic editing guides. Arabic abbreviates
little, the standards body that publishes such lists has none for Arabic, and most forms
a writer might expect are prescribed by no guide read.**

## What the corpus already held

- [`arabic-editorial-style-and-language-technology.md`](arabic-editorial-style-and-language-technology.md):
  Unbabel's Arabic guidelines, "As a rule, Arabic does not use acronyms and
  abbreviations", with the Arabicised names of famous bodies as the exception; Aramco's
  guide gives «ر. س.» for the riyal and a table of units without full stops.
- [`arabic-script-standards-and-typography.md`](arabic-script-standards-and-typography.md):
  the W3C Arabic layout requirements list "Abbreviation, ellipsis" as an open gap, with no
  text written.

## The mechanism: how engines hold the list

- **Unicode CLDR, `common/segments`** (github.com/unicode-org/cldr, directory listed
  2026-10-09; the standards body's own data, primary). Files: `de`, `el`, `en`, `en_US`,
  `en_US_POSIX`, `es`, `fr`, `it`, `ja`, `pt`, `root`, `ru`, `zh`, `zh_Hant`. **There is no
  `ar.xml`.** Each file holds `<suppression>` strings, each an abbreviation with its full
  stop. ICU's filtered break iterator reads them and refuses a sentence break right after
  one, and inside one written with inner full stops. Confidence in the absence of Arabic:
  high, read from the directory. The description of ICU's two rules is from knowledge of
  the library, not re-read in this pass.
- **pragmatic_segmenter, `languages/arabic.rb`** (github.com/diasks2/pragmatic_segmenter,
  MIT, read 2026-10-09; a rule-based segmenter, secondary). Its Arabic set, verbatim, with
  its own repeats: `ا`, `ا. د`, `ا.د`, `ا.ش.ا`, `ا.ش.ا`, `إلخ`, `ت.ب`, `ت.ب`, `ج.ب`, `جم`,
  `ج.ب`, `ج.م.ع`, `ج.م.ع`, `س.ت`, `س.ت`, `سم`, `ص.ب.`, `ص.ب`, `كج.`, `كلم.`, `م`, `م.ب`,
  `م.ب`, `ه`, `د`. Prepositive and number lists are empty. It turns the full stop after a
  listed form into a placeholder before splitting. It also treats `:` and `،` as sentence
  punctuation for Arabic. **The file names no source for the list.** It confirms the
  mechanism and is not a source for any entry.

## The guides read for the list

- **Saudi Aramco, دليل التحرير العربي لأرامكو السعودية, 2019**
  (aramco.com/-/media/publications/books/arabic_style-guide-v-3.pdf, the whole PDF read
  as text 2026-10-09; first-party, primary).
  - Titles, under «ألقاب المخاطبة»: «ويمكن اختصار لقب «دكتور» بـ «د.» ولقب «أستاذ دكتور»
    بـ «أ. د.»». The same passage names مهندس and أستاذ as titles and gives **no**
    abbreviation for either.
  - Currency, under «ضوابط عامة: العُملة»: the riyal may be shortened to «ر. س.».
  - Units, under «وحدات القياس»: a table, all **without** a full stop: كلم، م، سم، ملم،
    هكل، ل، دسل and others; بوصة، قدم، ميل، غالون are written out.
  - Time and dates: ص and م for the halves of the day, هـ after a Hijri year, none with a
    full stop.
  - It tells an interviewer not to use «س» and «ج» for question and answer.
  - Its own prose uses «إلخ» throughout, almost always as «..إلخ.» closing a
    sentence, or before «؛».
- **Arab Center for Research and Policy Studies, دليل التحرير**
  (dohainstitute.org/ar/Lists/ACRPS-PDFDocumentLibrary/ACRPS-Editing-Guide.pdf, the whole
  PDF read as text 2026-10-09; first-party, primary).
  - Publication data, under «بيانات النشر»: when a field is missing, «تكتب الاختصارات
    التالية: [د.م.] لعبارة: من دون مكان، [د.ن.] لعبارة: من دون اسم الناشر، [د.ت.] لعبارة:
    من دون تاريخ نشر», and elsewhere «يوضع فراغ بين الرموز التالية [د. م.] [د. ن.]
    [د. ت.]». Both spellings, spaced and unspaced, are the guide's own.
  - Page and edition: «ص رقم» with a space and no full stop (ص 119, ص 116-119), and
    «ط رقم». Volume is «مج». None carries a full stop.
  - It uses «إلخ» as «... إلخ.» throughout.
- **Microsoft, Arabic Style Guide** (download.microsoft.com, `ara-sau-StyleGuide.pdf`,
  read as text 2026-10-09; first-party, primary). §4.1.1: "Although abbreviation is not
  applicable in Arabic, you may need to abbreviate words in UI (mainly buttons or option
  names) to save space." Its list: معلومات → «م.», خيارات → «خ.», تسجيل الدخول → «ت. د.»,
  إعادة المحاولة → «إ. م.». Units: كم، سم، جم, no full stop. These are for interface
  labels, by the guide's own sentence.

## Read and found to hold nothing

- **ITU, دليل الترجمة والتحرير بالعربية**
  (itu.int/en/language-tools/Documents/ArabicStyleGuide.pdf, read whole 2026-10-09): no
  section on abbreviations. It covers what is mirrored in Arabic documents (numbers,
  dates, units kept in Latin).
- **Arabic Wikipedia, ويكيبيديا:دليل الأسلوب** (read 2026-10-09): no abbreviations
  section; one rule, write a currency in full.
- **Ahmad Zaki Pasha, الترقيم في اللغة العربية, 1913** (ar.wikisource.org, read
  2026-10-09): ten punctuation marks, nothing on abbreviations.
- **Arabic Wikipedia, «اختصار»** (read 2026-10-09): a discussion of the concept with
  English examples; no Arabic list. The page «قائمة الاختصارات العربية» does not exist.

## Surfaced by search and not read

- un-ilibrary.org, «المختصرات والرموز» (a UN publication's own list of symbols).
- FAO, النمط المرجعي الموحد للغة العربية (fao.org/3/cb8081ar/cb8081ar.pdf).
- موسوعة العلوم العربية, دليل الكتابة العلمية: write a term in full at first use, then its
  short form in parentheses (search summary only).

## What no source read holds

- «م.» for مهندس and «أ.» for أستاذ on its own.
- «ص. ب.» for a post-office box, «ق. م.» for before Christ, «ج. م. ع.»: only in
  pragmatic_segmenter's unsourced list.
- A rule for whether «إلخ» takes a full stop.

## Adjacent, kept

- CLDR's `en.xml` is a published English suppression list from the same standards body.
  The studio's English still breaks at "Dr. Ali"; that list is the source if a row adopts
  it.
- pragmatic_segmenter treats the Arabic comma and the colon as sentence punctuation. The
  studio does not, and no guide read says a sentence ends at either.
