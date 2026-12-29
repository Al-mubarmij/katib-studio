import { PAGES_ITEM_ARABIC } from './folderItems'
import type { PublishRecipeVocabOverlay } from './publishRecipeVocab'

/**
 * The campaign recipe's Arabic vocabulary — the folders and items of
 * `CAMPAIGN_PUBLISH_RECIPE` above, translated (roadmap row 0, ADR 0158).
 *
 * SAME QUALITY FLAG as everything above it: a careful first pass at professional Modern
 * Standard Arabic, NOT checked by a native speaker, owner-verify before a real delivery
 * (ADR 0101/0102, `docs/studio/HANDOFF.md`).
 *
 * AND ONE HONEST GAP THIS RECIPE HAS THAT THE VIDEO'S DOES NOT. The video's terms were
 * transcribed from a corpus entry written for exactly that purpose
 * (`research/arabic-video-production-naming-conventions.md`). No equivalent entry exists
 * for copywriting: the copywriting research pass looked at Arabic practice and found
 * something more important than terminology — that Arabic marketing copy is written as its
 * own piece against the same brief rather than translated from approved English
 * ("transcreation", `research/copywriting-deliverables-and-tools.md` §3) — and found no
 * settled MENA trade term for "copy deck" at all. So the strings below are plain literal
 * compositions, marked ⚠ where that is what they are, and `filenameTerms` carries only the
 * segments a plain term really covers. Nothing here is a transcribed idiom pretending to be
 * one.
 */
export const CAMPAIGN_PUBLISH_RECIPE_VOCAB_AR: PublishRecipeVocabOverlay = {
  blurb: 'نصوص هذا المشروع، جاهزة للاعتماد وللتنفيذ.',
  folders: {
    pictures: 'الصور',
    designer: 'للمصمّم',
    creators: 'صفحات صنّاع المحتوى',
    // The same words the video recipe's own working-notes folder uses.
    'working-notes': 'مواد الكاتب الخاصة',
  },
  items: {
    pages: PAGES_ITEM_ARABIC,
    options: {
      label: 'الخيارات المطروحة',
      note: 'النصوص الأخرى التي كُتبت لموضع واحد، إلى جانب النص الموجود في الصفحات، مع سبب كل منها.',
    },
    strings: {
      label: 'النصوص بمفاتيحها',
      note: 'كل جزء من الصفحات باسم يخصه، بكل اللغات، لمن سيضعه في الموقع. ولا يتغيّر الاسم بعد خروجه.',
    },
    emails: {
      label: 'الرسائل البريدية',
      note: 'سطر لكل رسالة: عنوانها، وسطرها الثاني، ونصها، ويومها وساعتها، ومن تصله.',
    },
    messages: {
      label: 'رسائل الجوال',
      note: 'سطر لكل رسالة: نصها، ويومها وساعتها، ومن تصله.',
    },
    ads: {
      label: 'الإعلانات',
      note: 'سطر لكل إعلان: اسمه، وكل نص فيه وطوله، والعنوان الذي يؤدي إليه. ولا يتغيّر الاسم بعد خروجه.',
    },
    pictures: {
      label: 'الصور',
      note: 'صورة كل جزء بحجمها الأصلي.',
    },
    calendar: {
      label: 'جدول المنشورات',
      note: 'كل منشور وكل نبذة جديدة في يومها، كجدول بيانات: أين يُنشر، ومرحلته، ونصه.',
    },
    slides: {
      label: 'نصوص الصور',
      note: 'ما يُكتب على كل صورة أو شريحة، بالترتيب: نصها، ومعناه، والنص نفسه باللغات الأخرى، والملاحظات.',
    },
    films: {
      label: 'الأفلام للتصوير',
      note: 'كل فيلم وكل يوم قصص في صفحة: متى تبدأ كل لقطة، وما يُرى فيها، والنص الظاهر على الشاشة، وما يُقال بخط كبير.',
    },
    posting: {
      label: 'المنشورات للنشر',
      note: 'المنشورات بيومها وساعتها، والنبذات التي تتغيّر، لمن ينشر من هاتفه: لكل نص زر نسخ.',
    },
    replies: {
      label: 'الردود',
      note: 'ما يكتبه الناس، والردود الجاهزة للإرسال. يُبحث فيها من الهاتف وتُنسخ.',
    },
    creator: {
      label: 'صفحة صانع المحتوى',
      note: 'الرسالة، والحقائق، وما لا يُقال، والتنويه، والكود، والمنشورات التي تُنشر في حسابه.',
    },
    brief: {
      label: 'الموجز',
      // The campaign brief's own six lines, in the same shape the video brief's note takes.
      note: 'ما يجب أن تحققه النصوص، والفكرة الواحدة، والجمهور المقصود، والفعل المطلوب منه، ونبرة الصوت، وما يجب قوله وما لا يجوز قوله.',
    },
    research: {
      label: 'البحث',
      // Word for word the video recipe's own — the same fact, the same sentence.
      note: 'المصادر، والملاحظات المدوّنة عنها.',
    },
    comments: {
      label: 'التعليقات',
      note: 'التعليقات على النصوص، المفتوحة منها والمغلقة.',
    },
  },
  // Only the slides' and the films': every other item holds one file, so its own note already describes it and a
  // per-file note would repeat the same sentence twice (the duplication ADR 0099 exists to remove).
  fileNotes: {
    'publish.strings-csv': 'النصوص كجدول بيانات، سطر لكل نص.',
    'publish.strings-json': 'النصوص ليقرأها الموقع.',
    'publish.campaign.slides-html': 'صفحة للطباعة.',
    'publish.campaign.slides-docx': 'ملف Word.',
    'publish.campaign.films-html': 'صفحة تُقرأ من الهاتف.',
    'publish.campaign.films-docx': 'ملف Word.',
    'publish.campaign.replies-html': 'صفحة للبحث.',
    'publish.campaign.replies-csv': 'جدول بيانات.',
    'publish.campaign.creator-html': 'صفحة تُقرأ من الهاتف.',
    'publish.campaign.creator-docx': 'ملف Word.',
  },
  // ⚠ literal compositions again, in the same register as the rest of this overlay; the
  // corpus found no settled MENA trade term for any of them (ADR 0195).
  sectionNote: {
    label: 'ملاحظات',
    blurb: 'ما يحتاجه من سيبني هذا العنصر. يخرج مع ملف النصوص.',
    hint: 'موضع النص، ووجهة الرابط، وما تعرضه الصورة',
  },
  turnoverPresets: {
    client: 'للعميل',
    designer: 'للمصمّم',
    developer: 'للمطوّر',
    ads: 'لمن يشتري الإعلانات',
    emails: 'لمن يرسل الرسائل',
  },
  // One folder of plain names (ADR 0259 point 9): a site reads `strings.json` by its name, and whoever is sent
  // the folder is told of `ads.csv` by it, so no file here is named in two languages.
  filenameTerms: { folders: {}, files: {} },
}
