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
 */
import type { PublishItem, PublishRecipe } from '@katib/core'

/** One recipe's translated vocabulary for one language. */
export interface PublishRecipeVocabOverlay {
  blurb: string
  /** `PublishFolder.name` → translated `label`. */
  folders: Readonly<Record<string, string>>
  /** `PublishItem.id` → translated `{label, note}`. */
  items: Readonly<Record<string, { label: string; note: string }>>
  /** `PublishFile.artifactId` → translated `note`, for the files that carry their own. */
  fileNotes: Readonly<Record<string, string>>
  /** Same order and length as `recipe.neverIncluded` — applied positionally. */
  neverIncluded: readonly { label: string; reason: string }[]
}

/**
 * The long-video recipe's Arabic vocabulary — the same 01–04 folder shape and the same
 * 13 items as `LONG_VIDEO_PUBLISH_RECIPE` (`publishRecipes.ts`), translated.
 */
export const LONG_VIDEO_PUBLISH_RECIPE_VOCAB_AR: PublishRecipeVocabOverlay = {
  blurb:
    'كل ما يلزم لتصوير هذا الفيديو ومونتاجه ونشره. افتح أولًا ملف 00-START-HERE.html — فهو يسرد كل ملف في هذا المجلد ويشرح الغرض منه.',
  folders: {
    '01-script': 'النص — للقراءة والقراءة منه',
    '02-packaging': 'الكلمات التي يُستقبَل بها الفيديو',
    '03-deliverables': 'ما يحتاجه المونتاج',
    '04-working-notes': 'مواد الكاتب الخاصة — لا تُدرَج هنا إلا إذا اختار إرسالها',
  },
  items: {
    script: {
      label: 'النص',
      note: 'النص الذي يُقرأ منه يوم التصوير، والنص نفسه كمستند يُقرأ على صفحة.',
    },
    'script-sources': {
      label: 'النص مع مصادره',
      note: 'النص نفسه مع ذكر مصادره أسفل كل جزء — ما هو كل مصدر ومن أين جاء. ملاحظاتك الخاصة عن هذه المصادر ليست مُدرَجة هنا. إسناد فقط، وليس ادعاءً بأن شيئًا قد جرى التحقق منه.',
    },
    packaging: {
      label: 'نصوص التغليف',
      note: 'خيارات العنوان، وكلمات الصورة المصغّرة، والوصف، والفصول، والوسوم، والتعليق المثبَّت.',
    },
    'editor-handoff': {
      label: 'تسليم إلى محرر الفيديو',
      note: 'صفحة واحدة تجمع النص وكل ما يُشتق منه، قسمًا بقسم. الصفحة التي تُرسَل إن اخترت إرسال واحدة فقط.',
    },
    'shot-list': {
      label: 'قائمة اللقطات',
      note: 'سطر واحد لكل قسم: ما يظهر على الشاشة، ونوع اللقطة، ومصدرها.',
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
      note: 'نص الترجمة النصية بلا رموز توقيت، لأنه لا يوجد صوت مسجَّل يُقاس التوقيت عليه. الملف يوضّح ذلك في سطوره الأولى.',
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
      note: 'الفكرة الواحدة، والجمهور المقصود، والفعل المطلوب منه، والزاوية التي يُعالَج بها الموضوع. خاصة بك — أرسلها فقط إن أردت أن يقرأ المستلم النص في ضوئها.',
    },
    research: {
      label: 'البحث',
      note: 'مصادرك والملاحظات التي دوّنتها عنها أثناء العمل.',
    },
    comments: {
      label: 'التعليقات',
      note: 'ملاحظاتك الهامشية على النص، المفتوحة منها والمغلقة. مكتوبة لنفسك، لا لقارئ.',
    },
  },
  fileNotes: {
    'publish.packaging.titles': 'خيارات لعنوان الفيديو.',
    'publish.packaging.thumbnail-text': 'الكلمات التي تُكتب على الصورة المصغّرة.',
    'publish.packaging.description': 'وصف الفيديو.',
    'publish.packaging.chapters': 'أوقات الفصول وعناوينها، جاهزة للصق في الوصف.',
    'publish.packaging.tags': 'وسوم البحث الخاصة بالفيديو.',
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
        'الأقسام واللقطات المحذوفة هي السجل التاريخي لعمل المستند. تُحفظ لتتمكن من استعادتها، لا لتسليمها لأحد.',
    },
    {
      label: 'الإصدارات',
      reason:
        'الإصدارات المحفوظة هي السجل التاريخي الخاص بالمستند. نسخة المشروع كاملًا (ملف ◀ نسخ هذا المشروع إلى ملف) هي ما يحمل هذه الإصدارات.',
    },
  ],
}

const PUBLISH_RECIPE_VOCAB_CATALOG: Record<string, Record<string, PublishRecipeVocabOverlay>> = {
  'publish.long-video': { ar: LONG_VIDEO_PUBLISH_RECIPE_VOCAB_AR },
}

/** The overlay for one recipe in one language, or `null` when none is catalogued. */
export function publishRecipeVocabFor(
  recipeId: string,
  languageCode: string | undefined | null,
): PublishRecipeVocabOverlay | null {
  const normalized = languageCode?.trim().toLowerCase().split(/[-_]/)[0] ?? ''
  if (!normalized || normalized === 'en') return null
  return PUBLISH_RECIPE_VOCAB_CATALOG[recipeId]?.[normalized] ?? null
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
    folders: recipe.folders.map((folder) => ({
      ...folder,
      label: overlay.folders[folder.name] ?? folder.label,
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
        })),
      }
    }),
    neverIncluded:
      overlay.neverIncluded.length === recipe.neverIncluded.length
        ? overlay.neverIncluded
        : recipe.neverIncluded,
  }
}
