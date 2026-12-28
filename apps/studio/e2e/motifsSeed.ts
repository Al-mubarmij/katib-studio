/**
 * The project the checks of a motif read (VD-16, ADR 0257), in English and in Arabic. Not a `.spec`
 * file.
 *
 * Two sections. The first says the phrase, says it again a few words later in another form (a capital;
 * in Arabic with no article and a letter joined to it), and repeats a word that is nobody's motif. The
 * second says it once, about a minute on. Its last word is said once.
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const LONG = {
  en: 'We walked past boats that nobody had painted since spring, counted nets on poles, asked two fishermen about winter, bought bread from an old woman who remembered every storm by name, and wrote each name down in pencil. Later my sister drew maps while I slept under coats, because rain had found its way into our tent and would not leave. By noon every road was mud. A clerk came with letters, read them aloud, folded them again and went home without a word about money.',
  ar: 'مشينا بجانب قوارب لم يطلها أحد منذ الربيع، وعددنا الشباك على الأعمدة، وسألنا صيادين اثنين عن الشتاء، واشترينا خبزا من عجوز تذكر كل عاصفة باسمها، ثم كتبنا الأسماء بالقلم. بعد ذلك رسمت أختي خرائط بينما نمت تحت المعاطف، لأن المطر دخل خيمتنا ولم يخرج. عند الظهر صارت كل طريق طينا. جاء موظف يحمل رسائل، قرأها بصوت عال، طواها ثم رجع إلى بيته ولم يقل شيئا عن النقود.',
} as const

export const MOTIF = {
  en: {
    project: 'The harbour walk',
    sections: ['Opening', 'The sea'],
    /** As it is selected, and as it stands at each of its uses. */
    phrase: 'blue door',
    uses: ['blue door', 'Blue door', 'blue door'],
    /** Words with one of its uses in them, to go to and to rewrite. */
    second: 'Blue door',
    bodies: [
      `The blue door was open when we came down. Blue door, wet step, one lantern on a hook, and another lantern across the lane.\n\n${LONG.en}`,
      `Then we stood before the blue door again. Nobody knocked, and a gull laughed.`,
    ],
    repeated: 'lantern',
    motifWord: 'blue',
    other: 'gull',
  },
  ar: {
    project: 'مشي في الميناء',
    sections: ['البداية', 'البحر'],
    phrase: 'الباب الأزرق',
    uses: ['الباب الأزرق', 'وباب أزرق', 'للباب الأزرق'],
    second: 'وباب أزرق',
    bodies: [
      `كان الباب الأزرق مفتوحا حين نزلنا. وباب أزرق، ودرجة مبللة، فانوس على خطاف، ثم فانوس في آخر الزقاق.\n\n${LONG.ar}`,
      `ثم عدنا للباب الأزرق مرة ثانية. لم يطرق أحد، وضحك نورس.`,
    ],
    repeated: 'فانوس',
    motifWord: 'أزرق',
    other: 'نورس',
  },
} as const

export type MotifLanguage = keyof typeof MOTIF

const NOW = '2026-12-20T09:00:00.000Z'

export async function writeMotifProject(page: Page, language: MotifLanguage, extra: object = {}): Promise<void> {
  const words = MOTIF[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'motif-one', projectId: 'motif-project', title: words.project, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: words.bodies.map((body, index) => ({ id: `one-s${index + 1}`, title: words.sections[index]!, body })), ...extra,
  })
  await putRecord(page, 'projects', {
    id: 'motif-project', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['motif-one'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: 'ar' } : {}) },
  })
  await reloadInLibrary(page)
}

/** "~01:05" in seconds. */
export const secondsOf = (time: string): number => {
  const parts = /(\d+):(\d\d)/.exec(time)!
  return Number(parts[1]) * 60 + Number(parts[2])
}
