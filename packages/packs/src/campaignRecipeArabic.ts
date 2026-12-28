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
  folderOrder: 'النصوص أولًا، ثم النصوص بمفاتيحها، ثم المنشورات، ثم مواد الكاتب الخاصة.',
  folders: {
    // ⚠ no settled MENA trade term found for the copy deck as an artifact — a literal
    // composition ("the project's texts file"), not a transcribed idiom.
    '01-copy-deck': 'ملف النصوص',
    // ⚠ a literal composition again: "the texts with their keys", for the developer.
    '02-for-the-developer': 'النصوص بمفاتيحها',
    // «منشور» is the word every platform's own Arabic screens use for a post.
    '03-social': 'المنشورات',
    // The same words the video recipe's own working-notes folder uses.
    '04-working-notes': 'مواد الكاتب الخاصة',
  },
  items: {
    copy: {
      label: 'النصوص',
      note: 'الرسالة وكل عنصر مشتق منها، كل واحد كمستند للقراءة.',
    },
    strings: {
      label: 'النصوص بمفاتيحها',
      note: 'النصوص نفسها ومع كل نص مفتاحه، لمن سيضعها في الصفحة. في ورقة النصوص تكون المفاتيح هي التي كتبتها بنفسك، وفي غيرها تُبنى من عناوين المستندات والأقسام. ولكل لغة تُرجمت إليها ورقةُ النصوص ملف.',
    },
    calendar: {
      label: 'جدول المنشورات',
      note: 'كل منشور وكل نبذة جديدة في يومها، كجدول بيانات: أين يُنشر، ومرحلته، ونصه.',
    },
    slides: {
      label: 'الشرائح للمصمّم',
      note: 'الشرائح بترتيبها: نصها، ومعناه، والشريحة بلغاتك الأخرى، وملاحظاتك.',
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
      note: 'ما يجب أن تحققه النصوص، والفكرة الواحدة، والجمهور المقصود، والفعل المطلوب منه، ونبرة الصوت، وما يجب قوله وما لا يجوز قوله. هذا الملف خاص بك. أرسله فقط إن أردت أن يقرأ المستلم النصوص في ضوئه.',
    },
    research: {
      label: 'البحث',
      // Word for word the video recipe's own — the same fact, the same sentence.
      note: 'مصادرك والملاحظات التي دوّنتها عنها أثناء العمل.',
    },
    comments: {
      label: 'التعليقات',
      note: 'ملاحظاتك الهامشية على الملف، المفتوحة منها والمغلقة.',
    },
  },
  // Only the slides' and the films': every other item holds one file, so its own note already describes it and a
  // per-file note would repeat the same sentence twice (the duplication ADR 0099 exists to remove).
  fileNotes: {
    'publish.campaign.slides-html': 'صفحة للطباعة.',
    'publish.campaign.slides-docx': 'ملف Word.',
    'publish.campaign.films-html': 'صفحة تُقرأ من الهاتف.',
    'publish.campaign.films-docx': 'ملف Word.',
    'publish.campaign.replies-html': 'صفحة للبحث.',
    'publish.campaign.replies-csv': 'جدول بيانات.',
    'publish.campaign.creator-html': 'صفحة تُقرأ من الهاتف.',
    'publish.campaign.creator-docx': 'ملف Word.',
  },
  // Same order and length as the English recipe's own two — applied positionally.
  neverIncluded: [
    {
      label: 'المحذوفات',
      reason:
        'الأقسام واللقطات المحذوفة هي السجل التاريخي لعمل المستند. تُحفظ لتتمكن من استعادتها.',
    },
    {
      label: 'الإصدارات',
      reason:
        'الإصدارات المحفوظة هي السجل التاريخي الخاص بالمستند. نسخة المشروع كاملًا (ملف > نسخ هذا المشروع إلى ملف) هي ما يحمل هذه الإصدارات.',
    },
  ],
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
  },
  // Only what a plain term really covers. The `04-working-notes` folder and its three
  // internal files stay English in an Arabic packet too — exactly as they do in the video
  // recipe above, where the corpus found no settled trade term for any of them.
  filenameTerms: {
    folders: {
      '01-copy-deck': 'ملف-النصوص',
      '03-social': 'المنشورات',
    },
    files: {
      'publish.script.master': 'النصوص',
      'publish.campaign.calendar': 'جدول-المنشورات',
      'publish.campaign.slides-html': 'الشرائح-للمصمم',
      'publish.campaign.slides-docx': 'الشرائح-للمصمم',
      'publish.campaign.films-html': 'الأفلام-للتصوير',
      'publish.campaign.films-docx': 'الأفلام-للتصوير',
      'publish.campaign.posts-html': 'المنشورات-للنشر',
      'publish.campaign.replies-html': 'الردود',
      'publish.campaign.replies-csv': 'الردود',
      'publish.campaign.creator-html': 'صانع-المحتوى',
      'publish.campaign.creator-docx': 'صانع-المحتوى',
    },
  },
}
