/**
 * Hand-off packet vocabulary — the SECOND language for `PublishRecipe`'s own words
 * (ADR 0101 "what remains" §1, the same follow-up `deliverablesVocab.ts` is for
 * `DeliverablesProfile`).
 *
 * `PublishRecipe`'s folder labels, item labels/notes, per-file notes, its own `blurb`
 * and its `neverIncluded` entries are pack DATA (`publishRecipes.ts`) that reaches TWO
 * places: the Hand-off view's own on-screen checklist (`PublishView.tsx`, which stays
 * English-only in this pass — no new `.tsx` chrome, per ADR 0101) and, word for word,
 * `00-START-HERE.html`'s manifest table (`publishIndexHtml`, `packages/core/src/
 * publish.ts`) — the folder heading's own `<p class="note">`, the "File"/"What it is"
 * row for every file, and the "Not in this folder" list. That second place is a
 * DELIVERED file, so it is in scope for "no single English word" the same way the
 * shot-list columns are.
 *
 * SHAPE. `publishRecipeFor` returns the SAME `recipe` object (by reference) when no
 * overlay applies — English, an uncatalogued language, or a recipe with no Arabic
 * entry — so a caller that never mentions a language keeps producing byte-identical
 * output. When an overlay does apply, it returns a NEW `PublishRecipe` with only the
 * writer-facing STRINGS replaced; every id, `artifactId`, `filename`, `folder` name,
 * `nature` and `scope` is untouched, because those are what `selectedPublishItems`,
 * `buildPublishRegistry` and the archive's own path-building key off of — translating
 * them would silently break the very machinery that assembles the packet.
 *
 * ARABIC QUALITY — read before relying on this. Translated from the English recipe's
 * own words, in the same professional Modern Standard Arabic register as
 * `deliverablesVocab.ts` and `packages/packs/src/publishChrome.ts` — but, like both of
 * those, it has NOT been checked by a native Arabic speaker. Needs owner verification
 * before a real delivery goes out in Arabic (ADR 0101/0102, `docs/studio/HANDOFF.md`).
 *
 * BILINGUAL ENTRY NAMES (ADR 0107, owner directive, 2026-08-23) — a THIRD thing this
 * overlay now carries, alongside the writer-facing strings above: `filenameTerms`, read
 * only by `publishRecipeFor`'s new `arabicName`/`subfolderArabicName` assignments below,
 * which `publish.ts`'s `localizedFolderSegment`/`localizedLeaf` then use to build the
 * DELIVERED file/folder names — a different question from `folders`/`items` above (what
 * the writer reads) and answered from `docs/studio/research/arabic-video-production-
 * naming-conventions.md`, not invented here.
 */
import type { PublishItem, PublishRecipe } from '@katib/core'
import { arrivedTypes } from './lateTypes'

/** One recipe's translated vocabulary for one language. */
export interface PublishRecipeVocabOverlay {
  blurb: string
  folderOrder?: string
  /** `PublishFolder.name` → translated `label`. */
  folders: Readonly<Record<string, string>>
  /** `PublishItem.id` → translated `{label, note}`. */
  items: Readonly<Record<string, { label: string; note: string }>>
  /** `PublishFile.artifactId` → translated `note`, for the files that carry their own. */
  fileNotes: Readonly<Record<string, string>>
  /** Same order and length as `recipe.neverIncluded` — applied positionally. */
  neverIncluded: readonly { label: string; reason: string }[]
  /**
   * The per-section note's own words (ADR 0195). Absent when the recipe declares no
   * note, and absent for a language nobody has written it in — in which case the note
   * keeps the recipe's English, exactly as an uncatalogued item label does.
   */
  sectionNote?: { label: string; blurb: string; hint: string }
  /** `PublishRecipe.turnoverPresets` id → translated `label`. */
  turnoverPresets?: Readonly<Record<string, string>>
  /**
   * The BILINGUAL entry-name terms (ADR 0107, owner directive) — separate from
   * `folders`/`items`/`fileNotes` above, which translate what a WRITER reads on the
   * Hand-off checklist. This is what a RECIPIENT reads in the ZIP's own folder and file
   * names, so it is keyed differently: `folders` here covers BOTH a top-level
   * `PublishFolder.name` (`03-deliverables`) AND a `PublishFile.subfolder` string
   * (`shot-list`) — both are folder-like path SEGMENTS `publish.ts`'s
   * `localizedFolderSegment` decorates the same way — and `files` covers a
   * `PublishFile.artifactId`. Absent for a key means that segment stays English in an
   * Arabic delivery too (e.g. `shorts`, a kept product name, and the writer's own
   * `04-working-notes` internal files, which the corpus found no settled trade term
   * for) — never a silently-invented term.
   */
  filenameTerms: {
    folders: Readonly<Record<string, string>>
    files: Readonly<Record<string, string>>
  }
}

/**
 * The long-video recipe's Arabic vocabulary — the same 01–04 folder shape and the same
 * 14 items as `LONG_VIDEO_PUBLISH_RECIPE` (`publishRecipes.ts`), translated.
 */
export const LONG_VIDEO_PUBLISH_RECIPE_VOCAB_AR: PublishRecipeVocabOverlay = {
  // One sentence, mirroring the English recipe's own blurb (owner order, 2026-08-31;
  // ADR 0027 addendum): the second sentence told the reader of 00-START-HERE.html to
  // open 00-START-HERE.html.
  blurb: 'كل ما يلزم لتصوير هذا الفيديو ومونتاجه ونشره.',
  // Plain folder labels, mirroring the English recipe's own round-two cut (ADR 0027
  // addendum): "التغليف" is the packaging term this file's `filenameTerms` already uses.
  folders: {
    '01-script': 'النص',
    '02-packaging': 'التغليف',
    '03-deliverables': 'ما يحتاجه المونتاج',
    '04-working-notes': 'مواد الكاتب الخاصة',
  },
  items: {
    script: {
      // "السكريبت" (creator register), not "النص" — corrected 2026-08-23 (ADR 0107)
      // against the corpus's own finding (`research/arabic-video-production-naming-
      // conventions.md`): Arabic YouTube-creator usage settles on the transliteration
      // for the artifact itself, while "النص" stays correct as the FOLDER's own label
      // just above.
      label: 'السكريبت',
      note: 'السكريبت كنص للبرومبتر وكمستند.',
    },
    'script-sources': {
      label: 'النص مع مصادره',
      note: 'النص نفسه مع ذكر مصادره أسفل كل جزء: ما هو كل مصدر ومن أين جاء. ملاحظاتك الخاصة عن هذه المصادر ليست مُدرَجة هنا. المصادر إسنادات فقط، ولم يُتحقق من صحة أي شيء.',
    },
    'sources-table': {
      label: 'جدول المصادر',
      note: 'كل سطر مرتبط بمصدر، مع مصادره وأنواعها، ثم السطور التي تحتاج إلى مصدر.',
    },
    packaging: {
      label: 'نصوص التغليف',
      // "العلامات" — YouTube's own official Arabic help string for "tags" — corrected
      // 2026-08-23 (ADR 0107) from "الوسوم" (a real but non-official Arabic word for
      // "tags" generally); the corpus's clearest label correction
      // (`research/arabic-video-production-naming-conventions.md`, Tags row).
      note: 'خيارات العنوان، وكلمات الصورة المصغّرة، والوصف، والفصول، والعلامات، والتعليق المثبَّت.',
    },
    // ADR 0144 addendum (§A19, register row 58, 2026-08-28) — the teaser joins the
    // packet. "منشور تشويقي" is the trade's own Arabic term for a teaser post.
    teaser: {
      label: 'منشور تشويقي',
      note: 'وصف الصورة والتسمية التوضيحية للمنشور الذي يُعلن عن هذه الحلقة قبل بثها.',
    },
    'editor-handoff': {
      label: 'تسليم إلى محرر الفيديو',
      note: 'صفحة واحدة تجمع النص وكل ما يُشتق منه، قسمًا بقسم.',
    },
    'shot-list': {
      label: 'قائمة اللقطات',
      // Mirrors the English note's own correction: rows are per marked passage, not
      // per section (B11, ADR 0105) — the same wording the Arabic shot-list page note
      // (`publishChrome.ts`) already uses.
      note: 'سطر واحد لكل مقطع محدد في النص: ما يظهر على الشاشة، ونوع اللقطة، ومصدرها.',
    },
    'on-screen-text': {
      label: 'النص الظاهر على الشاشة',
      note: 'الكلمات التي تظهر على الشاشة بالضبط، وسطر النص الذي ترتبط به كل واحدة منها.',
    },
    'quote-cards': {
      label: 'بطاقات الاقتباس',
      note: 'الكلمات المقتبَسة، ومن قالها، والمصدر الذي يذكره النص لها.',
    },
    captions: {
      label: 'الترجمة النصية (مسودة بلا توقيت)',
      note: 'نص الترجمة النصية بلا رموز توقيت، لأنه لا يوجد صوت مسجَّل يُقاس التوقيت عليه.',
    },
    'dubbing-script': {
      label: 'نص الدبلجة',
      note: 'من يقول ماذا بكل لغة.',
    },
    pronunciation: {
      label: 'النطق',
      note: 'الطريقة التي يريد بها الكاتب نطق كل اسم.',
    },
    shorts: {
      label: 'مقاطع قصيرة للقص',
      note: 'الأقسام المحددة لتصبح مقطعًا قصيرًا، مع العنوان وجملة الجذب ونص الغلاف والتسمية التوضيحية المكتوبة لكل واحد منها، والمدة المقدَّرة لكل مقطع.',
    },
    brief: {
      label: 'الموجز',
      note: 'الفكرة الواحدة، والجمهور المقصود، والفعل المطلوب منه، والزاوية التي يُعالَج بها الموضوع. هذا الملف خاص بك. أرسله فقط إن أردت أن يقرأ المستلم النص في ضوئه.',
    },
    'prep-sheet': {
      label: 'ورقة التحضير',
      note: 'الموجز وموادك والمقاطع التي حددتها فيها، والأسماء والكلمات المفتاحية، في صفحة واحدة.',
    },
    'wording-rules': {
      label: 'قواعد الكلمات',
      note: 'قواعدك للكلمات، مع أسبابها.',
    },
    research: {
      label: 'البحث',
      note: 'مصادرك والملاحظات التي دوّنتها عنها أثناء العمل.',
    },
    comments: {
      label: 'التعليقات',
      note: 'ملاحظاتك الهامشية على النص، المفتوحة منها والمغلقة.',
    },
  },
  fileNotes: {
    // The two script files carry their own one-line notes since the round-two pass
    // (ADR 0027 addendum) — without these, the Arabic index page would fall back to
    // the item's note beside both files, the duplication the pass removed.
    'publish.script.teleprompter': 'السكريبت كنص للبرومبتر.',
    'publish.script.master': 'السكريبت كمستند.',
    'publish.script.sources-table-csv': 'جدول المصادر كملف جدول بيانات.',
    'publish.script.sources-table-html': 'الجدول نفسه كصفحة.',
    'publish.packaging.titles': 'خيارات لعنوان الفيديو.',
    'publish.packaging.thumbnail-text': 'الكلمات التي تُكتب على الصورة المصغّرة.',
    'publish.packaging.description': 'وصف الفيديو.',
    'publish.packaging.chapters': 'أوقات الفصول وعناوينها، جاهزة للصق في الوصف.',
    // "علامات" — corrected 2026-08-23 (ADR 0107), matching YouTube's own official
    // Arabic term (see `items.packaging.note` above for the full citation).
    'publish.packaging.tags': 'علامات البحث الخاصة بالفيديو.',
    'publish.packaging.pinned-comment': 'التعليق المراد تثبيته أسفل الفيديو.',
    'publish.deliverables.shot-list-csv': 'قائمة اللقطات كملف جدول بيانات.',
    'publish.deliverables.shot-list-html': 'قائمة اللقطات نفسها كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة.',
    'publish.deliverables.on-screen-text-csv': 'النص الظاهر على الشاشة كملف جدول بيانات.',
    'publish.deliverables.on-screen-text-html': 'النص نفسه كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة.',
    'publish.deliverables.quote-cards-txt': 'بطاقات الاقتباس كنص عادي، فقرة واحدة لكل بطاقة.',
    'publish.deliverables.quote-cards-html': 'بطاقات الاقتباس نفسها كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة.',
    'publish.deliverables.pronunciation-csv': 'دليل النطق كملف جدول بيانات.',
    'publish.deliverables.pronunciation-html': 'دليل النطق نفسه كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة.',
    'publish.deliverables.shorts-csv': 'قائمة المقاطع القصيرة كملف جدول بيانات.',
    'publish.deliverables.shorts-html': 'قائمة المقاطع القصيرة نفسها كصفحة يمكن لأي شخص فتحها بنقرة مزدوجة.',
  },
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
  // ---- bilingual entry-name terms (ADR 0107, owner directive) ---------------------
  //
  // Transcribed from `docs/studio/research/arabic-video-production-naming-conventions.md`
  // (checked 2026-08-23), the owner's chosen register (creator-familiar, e.g. "برومبتر"
  // over the more formal calque "شاشة التلقين"). ALL OWNER-VERIFY, the same flag as
  // every other Arabic string in this file — read the corpus entry's own per-term
  // confidence column before relying on any one of these for a real delivery. Not
  // exhaustive on purpose: a key with NO entry here (the internal `04-working-notes`
  // files — no settled trade term was found for them at all — and `shorts`, a kept
  // product name) stays English even inside an Arabic packet, rather than guessing.
  filenameTerms: {
    folders: {
      '01-script': 'السكريبت',
      // ⚠ no MENA trade term found for this studio-internal grouping concept — the
      // corpus's own honest verdict (`filenameTerms.folders` doc comment above);
      // "التغليف" is a plain, literal composition, not a transcribed idiom.
      '02-packaging': 'التغليف',
      // ⚠ same as above — literal, not a transcribed trade term.
      '03-deliverables': 'التسليمات',
      '04-working-notes': 'مواد-الكاتب',
      'shot-list': 'قائمة-اللقطات',
      'on-screen-text': 'نص-الشاشة',
      'quote-cards': 'بطاقات-اقتباس',
      captions: 'الترجمة',
      'dubbing-script': 'نص-الدبلجة',
      pronunciation: 'النطق',
      // `shorts` deliberately absent: YouTube's own product name, kept as-is
      // (`research/platform-names-and-trademarks.md`) — decorating it here would
      // produce the nonsensical `shorts-shorts`.
    },
    files: {
      'publish.script.teleprompter': 'برومبتر',
      'publish.script.master': 'السكريبت',
      'publish.script.sources': 'النص-مع-المصادر',
      'publish.script.sources-table-csv': 'جدول-المصادر',
      'publish.script.sources-table-html': 'جدول-المصادر',
      'publish.packaging.titles': 'العناوين',
      'publish.packaging.thumbnail-text': 'نص-المصغرة',
      'publish.packaging.description': 'الوصف',
      'publish.packaging.chapters': 'الفصول',
      'publish.packaging.tags': 'العلامات',
      'publish.packaging.pinned-comment': 'التعليق-المثبت',
      // ⚠ studio-specific bundling artifact, no trade term — literal composition.
      'publish.deliverables.handoff': 'تسليم-المونتاج',
      'publish.deliverables.shot-list-csv': 'قائمة-اللقطات',
      'publish.deliverables.shot-list-html': 'قائمة-اللقطات',
      'publish.deliverables.on-screen-text-csv': 'نص-الشاشة',
      'publish.deliverables.on-screen-text-html': 'نص-الشاشة',
      'publish.deliverables.quote-cards-txt': 'بطاقات-اقتباس',
      'publish.deliverables.quote-cards-html': 'بطاقات-اقتباس',
      'publish.deliverables.captions': 'الترجمة',
      'publish.deliverables.dubbing-script': 'نص-الدبلجة',
      'publish.deliverables.pronunciation-csv': 'النطق',
      'publish.deliverables.pronunciation-html': 'النطق',
      // `shorts-csv`/`shorts-html` deliberately absent — same "kept" reasoning as the
      // `shorts` subfolder above.
    },
  },
}

/**
 * The campaign recipe's Arabic vocabulary — the same two folders and the same four items
 * as `CAMPAIGN_PUBLISH_RECIPE` (`campaign.ts`), translated (roadmap row 0, ADR 0158).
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
  folderOrder: 'النصوص أولًا، ثم النصوص بمفاتيحها، ثم مواد الكاتب الخاصة.',
  folders: {
    // ⚠ no settled MENA trade term found for the copy deck as an artifact — a literal
    // composition ("the project's texts file"), not a transcribed idiom.
    '01-copy-deck': 'ملف النصوص',
    // ⚠ a literal composition again: "the texts with their keys", for the developer.
    '02-for-the-developer': 'النصوص بمفاتيحها',
    // The same words the video recipe's own working-notes folder uses.
    '03-working-notes': 'مواد الكاتب الخاصة',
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
  // Empty, and correctly so: every item in this recipe holds ONE file, so the item's own
  // note already describes it and a per-file note would repeat the same sentence twice
  // (the duplication ADR 0099 exists to remove, read from the other end).
  fileNotes: {},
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
  // Only what a plain term really covers. The `03-working-notes` folder and its three
  // internal files stay English in an Arabic packet too — exactly as they do in the video
  // recipe above, where the corpus found no settled trade term for any of them.
  filenameTerms: {
    folders: {
      '01-copy-deck': 'ملف-النصوص',
    },
    files: {
      'publish.script.master': 'النصوص',
    },
  },
}

const PUBLISH_RECIPE_VOCAB_CATALOG: Record<string, Record<string, PublishRecipeVocabOverlay>> = {
  'publish.long-video': { ar: LONG_VIDEO_PUBLISH_RECIPE_VOCAB_AR },
  'publish.campaign': { ar: CAMPAIGN_PUBLISH_RECIPE_VOCAB_AR },
}

/** The overlay for one recipe in one language, or `null` when none is catalogued. */
export function publishRecipeVocabFor(
  recipeId: string,
  languageCode: string | undefined | null,
): PublishRecipeVocabOverlay | null {
  const normalized = languageCode?.trim().toLowerCase().split(/[-_]/)[0] ?? ''
  if (!normalized || normalized === 'en') return null
  return (
    PUBLISH_RECIPE_VOCAB_CATALOG[recipeId]?.[normalized] ??
    arrivedTypes().find(({ recipe }) => recipe?.id === recipeId)?.recipeIn?.[normalized] ??
    null
  )
}

/**
 * Apply one file's translated note, item note as the fallback — the same `file.note ??
 * item.note` precedence `publishIndexHtml` itself reads (ADR 0099), kept in step here
 * so an overlay never disagrees with the fallback rule the index page applies.
 */
function translatedFileNote(
  file: PublishItem['files'][number],
  translatedItemNote: string,
  overlay: PublishRecipeVocabOverlay,
): string | undefined {
  if (file.note === undefined) return undefined
  return overlay.fileNotes[file.artifactId] ?? translatedItemNote
}

/**
 * The recipe with its writer-facing strings replaced for `language`, or the SAME
 * `recipe` reference when no overlay applies (English, an uncatalogued language, or a
 * recipe this catalog has no entry for) — so a caller that never mentions a language
 * gets back the exact object it passed in, not a needless clone.
 */
export function publishRecipeFor(
  recipe: PublishRecipe,
  languageCode: string | undefined | null,
): PublishRecipe {
  const overlay = publishRecipeVocabFor(recipe.id, languageCode)
  if (!overlay) return recipe
  return {
    ...recipe,
    blurb: overlay.blurb,
    ...(recipe.folderOrder && { folderOrder: overlay.folderOrder ?? recipe.folderOrder }),
    folders: recipe.folders.map((folder) => ({
      ...folder,
      label: overlay.folders[folder.name] ?? folder.label,
      // The BILINGUAL entry-name term (ADR 0107) — a SEPARATE lookup from `label`
      // above: `label` is what the writer reads on the on-screen checklist,
      // `arabicName` is what `publish.ts`'s `localizedFolderSegment` reads to build the
      // delivered folder's own bilingual name. `undefined` when `filenameTerms.folders`
      // has no entry for this folder, which leaves that folder's name English even in
      // an Arabic delivery, exactly as the doc comment on `filenameTerms` states.
      arabicName: overlay.filenameTerms.folders[folder.name],
    })),
    items: recipe.items.map((item) => {
      const translated = overlay.items[item.id]
      const label = translated?.label ?? item.label
      const note = translated?.note ?? item.note
      return {
        ...item,
        label,
        note,
        files: item.files.map((file) => ({
          ...file,
          note: translatedFileNote(file, note, overlay),
          // Same reasoning as `folders` above, keyed by `artifactId` for the file's own
          // leaf term, and by `subfolder` (through the SAME `filenameTerms.folders` map
          // folders use — a subfolder is a folder-like path segment too) for the term
          // its subfolder decorates to. Both `undefined` when the recipe file has no
          // entry, or no `subfolder` at all.
          arabicName: overlay.filenameTerms.files[file.artifactId],
          subfolderArabicName: file.subfolder ? overlay.filenameTerms.folders[file.subfolder] : undefined,
        })),
      }
    }),
    neverIncluded:
      overlay.neverIncluded.length === recipe.neverIncluded.length
        ? overlay.neverIncluded
        : recipe.neverIncluded,
    // The per-section note and the preset names (ADR 0195). Same posture as every
    // string above: an overlay that does not carry them leaves the recipe's own English
    // in place rather than dropping the field, and a recipe that declares no note keeps
    // declaring none however much an overlay says.
    sectionNote: recipe.sectionNote
      ? overlay.sectionNote ?? recipe.sectionNote
      : recipe.sectionNote,
    turnoverPresets: recipe.turnoverPresets?.map((preset) => ({
      ...preset,
      label: overlay.turnoverPresets?.[preset.id] ?? preset.label,
    })),
  }
}
