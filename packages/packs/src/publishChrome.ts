/**
 * Hand-off packet CHROME — the Arabic translation, and the `code → catalog` resolver
 * (ADR 0101; core's `publishChrome.ts` explains the split between core and here).
 *
 * `packages/core/src/publishChrome.ts` owns the SHAPE (`PublishChrome`) and the
 * studio's own unconditional English default (`DEFAULT_PUBLISH_CHROME`) — the exact
 * strings every packet already shipped. This file adds the SECOND language, because a
 * translation is a DATA decision (ADR 0002): the studio has no opinion about Arabic
 * wording, a translator does. `PUBLISH_CHROME_EN` below is not typed out a second time
 * — it is the core default, re-exported under this catalog's own name.
 *
 * ARABIC QUALITY — READ BEFORE RELYING ON THIS. `PUBLISH_CHROME_AR` is a careful FIRST
 * PASS at professional Modern Standard Arabic (the register a MENA video production
 * team would expect for a hand-off packet — not casual, not machine-literal), written
 * for this build. It has NOT been checked by a native Arabic speaker. ADR 0101 and
 * `docs/studio/HANDOFF.md` both say this explicitly: treat every string below as
 * needing owner verification before a real delivery goes out in Arabic.
 *
 * WHAT STAYS UNTRANSLATED, ON PURPOSE, EVEN HERE:
 *  - `hash` ('#') — a universal ordinal symbol, not an English word; every language's
 *    table in this studio already uses it, English included.
 *  - `index.sha256Header` ('SHA-256') — the hash algorithm's own name, a technical
 *    identifier, not descriptive prose.
 *  - the literal shell commands inside `index.footer` (`shasum -a 256 <file>`,
 *    `Get-FileHash`) — what a recipient must type verbatim; translating a command name
 *    would break it.
 *  - `[INSTRUCTIONS]` in the caption draft header — deliberately NOT part of this
 *    catalog at all; `deliverableExports.ts`'s `captionFile` keeps it as a bracketed,
 *    language-neutral marker in every delivery language (C-083.11's own reasoning).
 */
import {
  DEFAULT_PUBLISH_CHROME,
  DEFAULT_PUBLISH_LANGUAGE,
  type PublishChrome,
  type PublishLanguage,
} from '@katib/core'
import { MATERIAL_KINDS } from './materialKinds'

const kindNames = (code?: string) => Object.fromEntries(MATERIAL_KINDS.map(({ id, label, labels }) => [id, (code && labels[code]) || label]))
const withKinds = (chrome: PublishChrome): PublishChrome => ({ ...chrome, sourcesTable: { ...chrome.sourcesTable, kinds: kindNames() } })

/** The English catalog — core's own, not retyped, with the names of the pack's kinds of source. */
export const PUBLISH_CHROME_EN: PublishChrome = /* @__PURE__ */ withKinds(DEFAULT_PUBLISH_CHROME)

export const PUBLISH_LANGUAGE_AR: PublishLanguage = { code: 'ar', dir: 'rtl' }

/**
 * The Arabic catalog. See the file header: a careful first pass, not yet native-speaker
 * verified (ADR 0101).
 */
export const PUBLISH_CHROME_AR: PublishChrome = {
  code: 'ar',
  dir: 'rtl',
  hash: '#',
  anchorHeader: 'الارتباط',
  attached: 'مرتبط',
  detached: 'منفصل',
  detachedCheckLine: 'لم يعد هذا السطر موجودًا في النص، تحقق منه قبل الاستخدام',
  shotList: {
    pageTitle: 'قائمة اللقطات',
    note: 'قائمة اللقطات: سطر واحد لكل مقطع محدد في النص.',
  },
  onScreenText: {
    pageTitle: 'النص الظاهر على الشاشة',
    note: 'الكلمات التي تظهر على الشاشة بالضبط، والسطر من النص الذي ترتبط به كل واحدة منها.',
    anchoredLineHeader: 'السطر المرتبط',
  },
  quoteCards: {
    pageTitle: 'بطاقات الاقتباس',
    note: 'الكلمات المكتوبة على كل بطاقة، ومن قالها، والمصدر الذي يذكره النص لها. هذه إسنادات فقط، ولم يُتحقق من صحة أي شيء هنا.',
    cardTextHeader: 'نص البطاقة',
    detachedCardNote: 'السطر الذي ثُبّتت عليه هذه البطاقة لم يعد موجودًا في النص. تحقق منها قبل الاستخدام.',
    translationHeader: 'الترجمة',
    translationByTemplate: 'الترجمة: {name}، {date}',
    translationDraft: 'الترجمة: مسودة',
  },
  sourcesTable: {
    pageTitle: 'جدول المصادر',
    note: 'السطور المرتبطة بمصدر، ثم السطور التي تحتاج إلى مصدر.',
    lineHeader: 'السطر',
    sourcesHeader: 'المصادر',
    // Arabic Wikipedia's own words for the mark ("بحاجة لمصدر").
    needsHeader: 'بحاجة لمصدر',
    reasonHeader: 'السبب',
    // Marked pure, both of them: these words are the hand-off's, and stay out of the studio's start.
    kinds: /* @__PURE__ */ kindNames('ar'),
  },
  wordingRules: {
    avoidHeading: 'كلمات لا نستخدمها',
    checkHeading: 'كلمات للمراجعة',
    sayInstead: 'البديل',
  },
  pronunciation: {
    pageTitle: 'النطق',
    note: 'الطريقة التي يريد بها الكاتب نطق كل اسم.',
    termHeader: 'المصطلح',
    sayItLikeHeader: 'يُنطق هكذا',
    transliterationHeader: 'الحروف اللاتينية',
    ipaHeader: 'الرمز الصوتي الدولي',
    variantHeader: 'اللهجة',
  },
  shorts: {
    pageTitle: 'المقاطع القصيرة',
    noteTemplate:
      'الأقسام المحددة لتصبح مقطعًا قصيرًا، مع الكلمات المكتوبة لكل واحد منها. المدة المقدرة لكل مقطع هي زمن قراءة النص {basis}',
  },
  captionDraft: {
    titleSuffix: ' — مسودة الترجمة النصية (بلا توقيت)',
    deleteBeforeUploading: 'احذف قبل الرفع.',
  },
  editorHandoff: {
    titleSuffix: ' — تسليم لمحرر الفيديو',
    readOnlyNotice: 'النص وكل ما يُشتق منه، للقراءة فقط. لم يُتحقق من صحة أي شيء فيه.',
    namesAndTermsHeading: 'الأسماء والمصطلحات',
    alsoWrittenLabel: 'يُكتب أيضًا:',
    pronunciationHeading: 'النطق',
    shortsHeading: 'مقاطع قصيرة للقص',
    captionsHeading: 'الترجمة النصية',
    untitledSection: 'قسم بلا عنوان',
    removedSection: 'قسم محذوف',
    translatorNoteLabel: 'ملاحظة للمترجم:',
    doNotTranslateLabel: 'لا تُترجم:',
    keptAsIsSuffix: '[تُبقى كما هي]',
  },
  comments: {
    quotedLineHeader: 'السطر المقتبس',
    noteHeader: 'ملاحظة',
    stateHeader: 'الحالة',
    open: 'مفتوح',
    resolved: 'مغلق',
  },
  teaser: {
    picture: 'الصورة',
    caption: 'التسمية التوضيحية',
    premiere: 'موعد العرض الأول',
  },
  // The dubbing script's own words for it (`dubbingWords.ts`).
  span: 'من {start} إلى {end}',
  pace: {
    rate: { few: 'بسرعة {count} كلمات في الدقيقة', other: 'بسرعة {count} كلمة في الدقيقة' },
    target: '{rate}، وهي السرعة المحددة لهذا النص.',
    writer: '{rate}، وهي سرعة الكاتب.',
    format: '{rate}.',
    // The band is `ARABIC_SPEAKING_BAND`'s.
    english: '{rate}، وهي سرعة قراءة الإنجليزية؛ أما العربية فتُقرأ بنحو ١٠٤ إلى ١٤١ كلمة في الدقيقة.',
  },
  // ADR 0195. "المفتاح" is the ordinary Arabic word for a key/identifier; the key VALUES
  // themselves stay in Latin letters, because they are typed into code.
  sectionHeader: 'القسم',
  until: { template: 'حتى {day}: «{now}». وبعده: «{words}».', afterTemplate: 'بعد {day}: «{words}».', noteHeader: 'ملاحظة' },
  packaging: {
    chosenPrefix: 'المختار: ',
    alsoConsideredPrefix: 'بدائل أخرى: ',
    // YouTube's own Arabic name for it (support.google.com/youtube/answer/16391400?hl=ar).
    testHeading: 'اختبار A/B',
    chaptersTrailerTemplate:
      'هذه الأوقات هي زمن قراءة النص {basis} وتشمل أي صمت أدرجه الكاتب. لا يوجد تسجيل بعد؛ تحقق منها عند المونتاج.\n',
  },
  // First-pass MSA, NOT native-speaker-verified (the same flag as the rest of this
  // catalog, ADR 0101; HANDOFF.md's standing note). ADR 0198.
  version: {
    panelTemplate: '{label} — النسخة {number} من {total}، حُفظت بتاريخ {date}.',
    unnamedTemplate: 'النسخة {number} من {total}، حُفظت بتاريخ {date}.',
    sinceTemplate:
      'منذ النسخة {number} — أقسام مضافة: {added}، محذوفة: {removed}، معدّلة: {changed}؛ الكلمات: من {before} إلى {after}.',
    unsaved: 'يحتوي هذا المجلد أيضًا على كتابة جرت بعد حفظ تلك النسخة.',
  },
  index: {
    titleSuffix: ' — ابدأ من هنا',
    madeFrom: {
      one: 'أُعِدّ من المستند {names} بتاريخ {date}.',
      two: 'أُعِدّ من مستندين: {names} بتاريخ {date}.',
      few: 'أُعِدّ من {count} مستندات: {names} بتاريخ {date}.',
      many: 'أُعِدّ من {count} مستندًا: {names} بتاريخ {date}.',
      other: 'أُعِدّ من {count} مستند: {names} بتاريخ {date}.',
    },
    // The naming rationale was cut with the English one (ADR 0027 addendum, round
    // two): only the folder order remains.
    namingRule:
      'المجلدات المرقّمة مرتّبة بالترتيب الذي ستستخدمها به: النص أولًا، ثم التغليف، ثم ما يحتاجه المونتاج، ثم ملاحظاتك الخاصة بالعمل إن اخترت إرسالها.',
    // First-pass MSA, NOT native-speaker-verified (same flag as the rest of this
    // catalog, ADR 0101). Arabic digits are localized by the caller, as elsewhere.
    capTemplate: 'حتى {counted}.',
    capUnitWords: {
      graphemes: { few: '{count} أحرف', many: '{count} حرفًا', other: '{count} حرف' },
      utf16: { few: '{count} وحدات UTF-16', other: '{count} وحدة UTF-16' },
      bytes: { other: '{count} بايت UTF-8' },
    },
    notInFolderHeading: 'ما لم يُدرج في هذا المجلد',
    fileHeader: 'الملف',
    whatItIsHeader: 'ما هو',
    sha256Header: 'SHA-256',
    footer:
      'قيمة SHA-256 المكتوبة تحت اسم كل ملف هي بصمة التحقق الخاصة بمحتوى ذلك الملف بالضبط. نفّذ الأمر <code>shasum -a 256 &lt;file&gt;</code> (أو <code>Get-FileHash</code> على ويندوز) وستحصل على القيمة نفسها؛ فإن اختلفت القيمة فقد تغيّر الملف منذ كتابته. لم يتم التحقق من صحة أي شيء في هذا المجلد؛ المصادر المذكورة هي إسنادات الكاتب فقط.',
    // First-pass MSA, NOT native-speaker-verified (same flag as the rest of PUBLISH_CHROME_AR, ADR 0101).
    runtimeTemplate: 'يبلغ زمن تشغيل هذا النص نحو {runtime}.',
  },
}

const PUBLISH_CHROME_CATALOG: Record<string, PublishChrome> = {
  en: PUBLISH_CHROME_EN,
  ar: PUBLISH_CHROME_AR,
}

const PUBLISH_LANGUAGE_CATALOG: Record<string, PublishLanguage> = {
  en: DEFAULT_PUBLISH_LANGUAGE,
  ar: PUBLISH_LANGUAGE_AR,
}

/**
 * Resolve a BCP 47 code to its chrome catalog. Only `'en'`/`'ar'` are catalogued today
 * (the brief's own v1 scope, ADR 0101 §5.4) — any other code, including an unset one,
 * falls back to English rather than guessing at a translation nobody wrote.
 */
export function publishChromeFor(code: string | undefined | null): PublishChrome {
  const normalized = code?.trim().toLowerCase().split(/[-_]/)[0] ?? ''
  return PUBLISH_CHROME_CATALOG[normalized] ?? PUBLISH_CHROME_EN
}

/** The matching `{code, dir}` pair for `publishChromeFor`'s same code. */
export function publishLanguageFor(code: string | undefined | null): PublishLanguage {
  const normalized = code?.trim().toLowerCase().split(/[-_]/)[0] ?? ''
  return PUBLISH_LANGUAGE_CATALOG[normalized] ?? DEFAULT_PUBLISH_LANGUAGE
}

/** True when `code` is one this catalog has a REAL (non-English-fallback) entry for. */
export function isPublishLanguageCatalogued(code: string | undefined | null): boolean {
  const normalized = code?.trim().toLowerCase().split(/[-_]/)[0] ?? ''
  return normalized in PUBLISH_CHROME_CATALOG
}
