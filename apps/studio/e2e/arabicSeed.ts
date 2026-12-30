/**
 * ARABIC IN EVERY FIELD, for the walk that measures each screen (ADR 0243, "What holds it"): lines too long
 * for their room, marks above and below the letters, a Latin name and a price among them, figures in both
 * forms and a line that opens with the other language. Not a `.spec` file.
 */
import { buildProjectSeed } from '@katib/core/sharedProject'
import { addTypeData, LATE_TYPES, listProjectTypes } from '@katib/packs'
import { projectOf } from '../src/app/everyFileInArabic.seed'
import { manuscript, type SeedWords } from './rolesSeed'

export const ARABIC: SeedWords = {
  project: 'مقياس النهر: كيف أغرق الفيضان مدينةً كاملةً في ليلة واحدة من صيف 1946',
  script: 'النص الكامل للحلقة الأولى عن فيضان النيل وما تركه وراءه في المدينة',
  short: 'مقطع قصير عن الباب الأزرق (Short)',
  deleted: 'مسودة قديمة من يوم 12/5، لا تُستعمل',
  campaign: 'إطلاق الربيع 2027 في Riyadh',
  sections: ['الفيضان في Wad Madani سنة 1946', 'بعد الماء: ماذا بقي؟', 'شكر خاص!'],
  bodies: [
    'لم يخبر أحدٌ أهل البلدة. في 1946 خسرت ود مدني نحو 3,200 بيت (أي 45% من بيوتها).\n\nكتب المهندس: «ارتفع النهر مقدار الثلث.» ثم رحل وترك الباب الأزرق مفتوحًا.',
    'عادوا في مايو. لم يسألهم أحد عن السبب، وكان الباب الأزرق مغلقًا.\n\nKatib Studio هو الذي حفظ الرسائل، ولم نسمع شيئًا قبل الصباح.',
    'هذا الجزء برعاية صديق؛ الباب الأزرق مرة أخرى!',
  ],
  quote: 'ارتفع النهر مقدار الثلث',
  source: 'ارتفع النهر مقدار الثلث. ولم يكتب ذلك أحد في The Times ولا في غيرها، إلا رسالة واحدة بتاريخ 12/5/1946.',
  name: 'ود مدني',
  claim: 'نحو 3,200 بيت',
  phrase: 'الباب الأزرق',
  said: 'عادوا في مايو',
  line: 'لم نسمع شيئًا قبل الصباح',
  keyword: 'الماء',
  comment: 'من قال هذا؟ أهو Ahmed أم سارة؟',
  reply: 'قاله المهندس في رسالة 12/5/1946، وثمنها 50 ريالًا.',
  translated: 'Nobody told the town of ود مدني.\n\nHe wrote, then he left.',
  into: { language: 'English', code: 'en', quote: 'The river rose by a third' },
  kept: 'جملةٌ تستحقُّ أن تبقى: «البيت قبل النهر»، بسعر 50 ريالًا!',
  message: 'الرسالة الواحدة',
  emails: ['الرسالة الأولى: Welcome', 'الرسالة الثانية بعد 3 أيام'],
  ad: 'إعلان Google للإطلاق',
  people: { writer: 'مها الطيّب', attested: 'سارة عادل', speaker: 'منى عزيز', asked: 'لينا' },
  alias: 'مدني',
  cover: { line: 'الباب الأزرق', caption: 'جملةٌ تستحقُّ أن تبقى: «البيت قبل النهر»، بسعر 50 ريالًا!' },
}

/**
 * A project of each type, with a page of each Format it can hold, every part of it written and every record
 * filled: the project `everyFileInArabic.test.ts` makes its files from. A type or a Format added to the
 * packs is walked by being there.
 */
export async function everyKind(): Promise<{ type: string; seed: unknown; pages: { title: string; format: string }[] }[]> {
  addTypeData((await Promise.all(LATE_TYPES.map((late) => late.fetch()))).map(({ TYPE_DATA }) => TYPE_DATA))
  return listProjectTypes().flatMap((type) => {
    const made = projectOf(type, 'ar')
    const id = `kind-${type.id}`
    if (made.documents.length === 0) return []
    return [
      {
        type: type.id,
        seed: buildProjectSeed({ project: { ...made.project, id }, documents: made.documents.map((page) => ({ ...page, projectId: id })), takes: {}, cuts: {}, savedLines: [] }, manuscript),
        pages: made.documents.map(({ title, formatId }) => ({ title, format: formatId })),
      },
    ]
  })
}
