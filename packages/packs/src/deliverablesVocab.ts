/**
 * Hand-off packet vocabulary — the SECOND language for `DeliverablesProfile`'s own
 * words (ADR 0101 "what remains" §1; this file is the follow-up it named).
 *
 * `publishChrome.ts` (this package and `@katib/core`) already gives the packet's own
 * generic CHROME — column markers like `#`/"Anchor", the index page, standing
 * sentences — a per-language catalog. This file does the same thing for the
 * DESTINATION-SPECIFIC vocabulary that was always pack DATA but was English-only: the
 * shot-list and shorts column headers, the footage-type and delivery-mark options, the
 * screen-note (lower third / quote card) labels, and the two caption sentences that
 * reach a delivered caption file (`untimedNote`/`handoffNote`).
 *
 * SCOPE, STATED HONESTLY. Only strings that actually reach a DELIVERED file through
 * `DeliverableExportLabels` (`packages/core/src/deliverableExports.ts`) are here.
 * `DeliverablesProfile.shotListNote` and `CaptionNorms.automationCaution` are NOT —
 * `grep -rn "shotListNote\|automationCaution" apps/studio` finds both read only by
 * `helpContent.ts`, the in-app Help window, never by a serializer — so they stay
 * English-only in this pass, per the build brief's own instruction to localize what
 * ships and leave purely in-app text for later.
 *
 * SHAPE. One `DeliverablesVocabOverlay` per (profile id, language code), applied by
 * `exportLabelsFor` (`apps/studio/src/pages/editor/deliverables/exportLabels.ts`) OVER
 * the profile's own English fields when a non-English delivery language is chosen —
 * the same "English default, language overlay" posture `publishChrome.ts` uses, not a
 * second profile. Absent (no overlay for a profile/language pair) falls back to the
 * profile's own English fields unchanged, so a caller that never mentions a language
 * gets byte-identical output, exactly like `publishChromeFor`'s own fallback.
 *
 * ARABIC QUALITY — read before relying on this. `LONG_VIDEO_VOCAB_AR` below is a
 * careful FIRST PASS at professional Modern Standard Arabic — the trade vocabulary a
 * MENA video production team already uses (shot lists split into "الصورة"/"الصوت"
 * columns is a real, standard convention, not invented here) — but it has NOT been
 * checked by a native Arabic speaker. ADR 0101/0102 and `docs/studio/HANDOFF.md` say so
 * explicitly: treat every string below as needing owner verification before a real
 * delivery goes out in Arabic.
 */
import type { DeliverablesProfile, ScreenNoteKindId } from './deliverableSpecs'

/** One screen-note kind's translated words — the same shape `screenNoteLabels` returns. */
export interface ScreenNoteVocab {
  label: string
  primaryLabel: string
  secondaryLabel: string
  scriptCue: string
}

/**
 * One profile's translated vocabulary for one language — exactly the fields
 * `DeliverableExportLabels` reads from a `DeliverablesProfile`, nothing more (the
 * profile's ids, folder wiring and every other structural field are language-neutral
 * and stay as they are).
 */
export interface DeliverablesVocabOverlay {
  shotColumns: DeliverablesProfile['shotColumns']
  shortColumns: DeliverablesProfile['shortColumns']
  /** Footage-type id → translated label. An id with no entry falls back to English. */
  footageTypes: Readonly<Record<string, string>>
  /** Delivery-mark id → translated label. An id with no entry falls back to English. */
  deliveryMarks: Readonly<Record<string, string>>
  screenNotes: Readonly<Record<ScreenNoteKindId, ScreenNoteVocab>>
  captions: {
    untimedNote: string
    handoffNote: string
  }
}

/**
 * The long-video profile's Arabic vocabulary. Every column/option name is the trade's
 * own established Arabic term where one exists — "الصورة"/"الصوت" for the two sides of
 * an AV script, "تعليق صوتي" for voice-over — never a literal word-for-word gloss.
 */
export const LONG_VIDEO_VOCAB_AR: DeliverablesVocabOverlay = {
  shotColumns: {
    ordinal: '#',
    section: 'القسم',
    passage: 'المقطع',
    start: 'البداية',
    end: 'النهاية',
    // "الصورة" — the picture side of an AV script, the standard Arabic production
    // pairing with "الصوت" (audio) that this studio's own "Passage" column already is.
    visual: 'الصورة',
    footageType: 'نوع اللقطة',
    source: 'المصدر',
    notes: 'ملاحظات',
    delivery: 'الإلقاء',
  },
  shortColumns: {
    ordinal: '#',
    section: 'القسم',
    title: 'العنوان',
    hook: 'جملة الجذب',
    coverLine: 'نص الغلاف',
    caption: 'التسمية التوضيحية',
    duration: 'المدة المقدَّرة',
    position: 'يظهر عند',
    script: 'النص',
  },
  footageTypes: {
    'footage.talking-head': 'متحدث إلى الكاميرا',
    'footage.original': 'لقطات أصلية',
    'footage.stock': 'لقطات جاهزة',
    'footage.archival': 'لقطات أرشيفية',
    'footage.screen-recording': 'تسجيل شاشة',
    'footage.graphic': 'رسومات ثابتة أو متحركة',
    'footage.animation': 'رسوم متحركة',
    'footage.still': 'صورة ثابتة',
    'footage.reenactment': 'إعادة تمثيل',
    'footage.text-on-screen': 'نص على الشاشة',
  },
  deliveryMarks: {
    'delivery.to-camera': 'مباشرة إلى الكاميرا',
    'delivery.to-camera-1': 'إلى الكاميرا 1',
    'delivery.to-camera-2': 'إلى الكاميرا 2',
    'delivery.piece-to-camera': 'وقفة أمام الكاميرا',
    'delivery.voice-over': 'تعليق صوتي',
    'delivery.off-camera': 'خارج الكاميرا',
    'delivery.interview': 'إجابة مقابلة',
  },
  screenNotes: {
    'lower-third': {
      label: 'الشريط السفلي',
      primaryLabel: 'الاسم',
      secondaryLabel: 'الصفة',
      scriptCue: 'الشريط السفلي',
    },
    'quote-card': {
      label: 'بطاقة اقتباس',
      primaryLabel: 'المتحدث',
      secondaryLabel: 'المصدر',
      scriptCue: 'شاشة كاملة',
    },
  },
  captions: {
    untimedNote:
      'هذه مسودة بلا توقيت. كل سطر ترجمة أدناه هو كلمات النص نفسها، مقسَّمة إلى الطول المناسب للترجمة النصية — لكن لا توجد فيها أي رموز توقيت، لأن رموز التوقيت يجب أن تُستخرج من الصوت المسجَّل ولا يوجد صوت مسجَّل بعد. أما ملف WebVTT أو SRT المبني على تخمين لعدد الكلمات في الدقيقة فسيبدو وكأنه قياس دقيق، بينما هو في الحقيقة غير صحيح.',
    handoffNote:
      'سلِّم هذا الملف إلى خدمة تتولى توقيت النص المكتوب نيابةً عنك. خاصية رفع النص في يوتيوب نفسها تقبل نصًا عاديًا بلا توقيت وتزامنه مع الفيديو تلقائيًا، وتعامل كل سطر فارغ باعتباره بداية ترجمة جديدة — وهذا هو بالضبط الشكل الذي كُتب به هذا الملف، فالتقسيم المستخدم هنا ينتقل كما هو إلى النتيجة الموقَّتة.',
  },
}

const DELIVERABLES_VOCAB_CATALOG: Record<string, Record<string, DeliverablesVocabOverlay>> = {
  'deliverables.long-video': { ar: LONG_VIDEO_VOCAB_AR },
}

/**
 * The overlay for one profile in one language, or `null` when none is catalogued —
 * English, an uncatalogued language, or a profile with no Arabic entry all read as
 * `null`, which `exportLabelsFor` treats as "use the profile's own English fields",
 * never a guess at a translation nobody wrote.
 */
export function deliverablesVocabOverlayFor(
  profileId: string,
  languageCode: string | undefined | null,
): DeliverablesVocabOverlay | null {
  const normalized = languageCode?.trim().toLowerCase().split(/[-_]/)[0] ?? ''
  if (!normalized || normalized === 'en') return null
  return DELIVERABLES_VOCAB_CATALOG[profileId]?.[normalized] ?? null
}
