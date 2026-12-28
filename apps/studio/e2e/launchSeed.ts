/**
 * Rawa's month in Riyadh, of `reference/copywriting-studio/08-one-real-job.md`, with the words of its jobs
 * 16, 27, 32 and 33: the Message and its ideas, the posts that tell one of them on three platforms, the
 * pages that carry it, and what the small pages need. The words are written by the job in both languages;
 * `language` is the project's own. For the walks of C10-9 (ADR 0258). Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'

const NOW = '2026-12-01T09:00:00.000Z'
export type LaunchLanguage = 'en' | 'ar'
export const PROJECT = { en: 'Rawa in Riyadh', ar: 'روى في الرياض' } as const
export const IDEAS = {
  en: ['Roasted to order', 'How it works', 'What it costs'],
  ar: ['ما نحمّصها إلا إذا طلبتها', 'كيف تعمل', 'كم تكلف'],
} as const

type Part = readonly [role: string, body: string, title?: string, more?: Record<string, unknown>]
export interface Page_ {
  id: string
  title: string
  format: string
  parts: readonly Part[]
  idea?: 0 | 1 | 2
  rest?: Partial<StudioDocument> & Record<string, unknown>
}

const BAG = 'هذا الكيس فاضي لأنك ما طلبت بعد.\nنحمّص يوم الأربعاء، بعد ما نعرف كم كيس نحتاج.\n\nThis bag is empty on purpose. We roast on Wednesday, once we know who is drinking. Order by Tuesday noon and it is at your door in Riyadh on Sunday.'

export const pagesIn = (language: LaunchLanguage): Page_[] => {
  const ar = language === 'ar'
  return [
    { id: 'landing', title: ar ? 'صفحة الهبوط' : 'Landing page', format: 'landing-page', idea: 0, parts: [['headline', 'ما نحمّصها إلا إذا طلبتها']] },
    { id: 'mail', title: ar ? 'الرسالة 2' : 'Email 2', format: 'newsletter', idea: 0, parts: [['hook', 'نحمّصها كل أربعاء، لك.']] },
    { id: 'other', title: ar ? 'السطور' : 'Lines', format: 'lines', parts: [['tagline', 'قهوة تنتظر طلبك']] },
    { id: 'bag', title: ar ? 'الكيس الفارغ' : 'This bag is empty', format: 'instagram-post', idea: 0, parts: [['caption', BAG], ['on-picture', 'الأربعاء'], ['picture', 'كيس قهوة فاضي على طاولة خشب، وبجانبه ورقة بخط اليد.']], rest: { day: '2027-03-04', hour: '20:00', episodeStage: 'approved', makes: ar ? 'عمر' : 'Omar' } },
    { id: 'silent', title: ar ? 'أربع ثوانٍ صامتة' : 'Four silent seconds', format: 'tiktok-video', idea: 0, parts: [['caption', 'المحمصة باردة. هالة جاهزة. ناقصنا طلبك.\n\nThe roaster is cold. Hala is ready. Your turn.'], ['seen', 'هالة بجانب محمصة باردة.'], ['on-screen', 'ننتظر طلبك'], ['said', '']], rest: { day: '2027-03-02', hour: '19:00', episodeStage: 'approved' } },
    { id: 'waiting', title: 'ننتظر طلبك', format: 'x-post', idea: 0, parts: [['words', 'عندنا محمصة، وعندنا بن، وما عندنا قهوة جاهزة. ننتظر طلبك.']], rest: { day: '2027-03-01', hour: '09:00', episodeStage: 'approved' } },
    { id: 'shelf', title: 'ليش قهوتك طعمها قديم؟', format: 'instagram-carousel', idea: 0, parts: [['slide', 'ليش قهوتك طعمها قديم؟'], ['slide', 'لأنها تنتظر على الرف أسابيع.'], ['slide', 'نحمّصها يوم تطلبها.'], ['caption', 'اطلب قبل ظهر الثلاثاء، ويوصلك الأحد.']], rest: { day: '2027-03-08', hour: '20:00', episodeStage: 'review' } },
    { id: 'who', title: 'من نحن', format: 'instagram-post', parts: [['caption', 'محمصة صغيرة تنتقل من عمّان إلى الرياض.'], ['on-picture', 'من نحن']], rest: { day: '2027-02-28', hour: '20:00', pinned: true, episodeStage: 'approved' } },
    { id: 'works', title: ar ? 'كيف تعمل' : 'How it works', format: 'instagram-post', idea: 1, parts: [['caption', 'تطلب قبل الثلاثاء، نحمّص الأربعاء، وتوصلك الأحد.'], ['on-picture', 'كيف تعمل']], rest: { day: '2027-03-03', hour: '20:00', pinned: true } },
    { id: 'costs', title: ar ? 'كم تكلف' : 'What it costs', format: 'instagram-post', idea: 2, parts: [['caption', '89 ريالًا في الشهر، والتوصيل علينا.'], ['on-picture', '89 ريالًا']], rest: { day: '2027-03-09', hour: '20:00', pinned: true } },
    { id: 'thread', title: 'ليش جينا؟', format: 'x-thread', idea: 1, parts: [['hook', 'ليش جينا الرياض؟'], ['point', 'لأن 214 واحد منكم طلبوا ونحن في عمّان.'], ['cta', 'نفتح اليوم.']], rest: { day: '2027-03-14', hour: '09:00' } },
    { id: 'idle', title: ar ? 'وجبة الفريق' : 'Staff meal', format: 'tiktok-video', idea: 0, parts: [['caption', 'غداء قبل التحميص.'], ['seen', ''], ['on-screen', ''], ['said', '']] },
  ]
}

/** The accounts' bios, with the wording from the opening on X and TikTok; Instagram's is the walk's to write. */
export const BIOS = { now: 'قهوة محمّصة بعد طلبك.\nنفتح في الرياض 14 مارس.', opened: 'قهوة محمّصة بعد طلبك.\nالرياض، حي الملقا. اطلب من الرابط.' } as const
export const PROFILE: Page_ = {
  id: 'profile', title: 'Profile', format: 'profile',
  parts: [
    ['bio-instagram', BIOS.now, 'Instagram'],
    ['bio-x', BIOS.now, 'X'],
    ['bio-x', 'محمصة قهوة في الرياض، حي الملقا.', 'X', { from: '2027-03-14' }],
    ['bio-tiktok', 'قهوة محمّصة بعد طلبك. نفتح 14 مارس.', 'TikTok'],
    ['bio-tiktok', 'قهوة محمّصة بعد طلبك. الرياض، حي الملقا.', 'TikTok', { from: '2027-03-14' }],
    ['bio-snapchat', 'قهوة من الرياض.', 'Snapchat'],
  ],
}

/** Job 32: what people will write under the posts, fourteen of them, and who is called for the hard ones. */
export const REPLIES: Page_ = {
  id: 'replies', title: 'الردود', format: 'replies',
  parts: (
    [
      ['بكم؟', '89 ريالًا في الشهر، كيس وزن 250 جرامًا، والتوصيل علينا.', 'الاشتراك 89 ريالًا شهريًا، شامل التوصيل.'],
      ['غالي على قهوة بيت', 'أقل من 3 ريالات للفنجان، والتوصيل علينا. وإذا ما عجبتك، توقفها متى ما تبي.', 'احسبها بالفنجان: أقل من 3 ريالات، وتوصلك محمّصة لك.'],
      ['متى توصل؟', 'نحمّصها الأربعاء وتوصلك الأحد.', 'كل أحد، إذا طلبت قبل الأربعاء.'],
      ['كيف ألغي؟', 'من حسابك بضغطة، متى ما تبي.', 'تلغي من الرابط في رسالة الطلب، وما نسألك ليش.'],
      ['مطحونة ولا حب؟', 'اللي تبيه: حب، أو مطحونة على طريقتك.', 'تختار وأنت تطلب، وتقدر تغيّر كل شهر.'],
      ['وين محلكم؟', 'ما عندنا محل، عندنا محمصة. القهوة تجيك للباب.', 'نحمّص في الرياض، حي الملقا، ونوصل.'],
      ['أنتم سعوديين؟', 'إيه، من الرياض، والمحمصة في حي الملقا.', 'محمصة سعودية، بدأنا في الرياض.'],
      ['توصلون جدة؟', 'إيه، وتوصل جدة يوم الاثنين.', 'نوصل كل مدن المملكة.'],
      ['وش الفرق عن السوبرماركت؟', 'تاريخ التحميص مكتوب على الكيس، وعمره عندك أيام.', 'ما نحمّص إلا بعد ما تطلب.'],
      ['ما عجبتني', 'قل لنا وش طريقتك ونغيّر لك الحبة في الشهر الجاي.', 'حقك علينا. أرسل رقم طلبك في الخاص ونبدّلها.'],
      ['How much?', '89 riyals a month, delivery included.', 'It is 89 a month for a 250 g bag, delivered.'],
      ['مرضت من القهوة', 'سلامتك. أرسل لنا رقمك في الخاص، ونتصل بك الآن.', '', 'لينا، خلال ساعة'],
      ['معك محامي', '', '', 'لينا، في اليوم نفسه. لا ترد ريم وحدها.'],
      ['أنا صحفية وعندي سؤال', 'أهلًا بك. أرسلي سؤالك وبريدك في الخاص.', '', 'نورة، خلال ساعتين'],
    ] as const
  ).map(([title, one, two, note = '']) => ['', [one, two].filter(Boolean).join('\n\n'), title, note ? { handoffNote: note } : {}] as const),
}

/** Dana, who posts four times in her own voice (job 33): her page, and three of her posts; the fourth is made hers
 *  in the walk. Her words for the 13th say what is not so. */
export const DANA: readonly Page_[] = [
  {
    id: 'dana', title: 'دانة', format: 'creator',
    parts: [
      ['message', 'ما نحمّصها إلا إذا طلبتها.', 'الرسالة'],
      ['facts', 'نحمّصها كل أربعاء.\n\nتصل الرياض يوم الأحد.\n\n89 ريالًا في الشهر، والتوصيل علينا.\n\nالمحمصة في حي الملقا.\n\nتوقف الاشتراك متى ما تبي.', 'الحقائق'],
      ['not-to-say', '«طازة كل يوم».\n\nأسماء محامص أخرى.\n\nأنها أرخص من غيرها.', 'ما لا يُقال'],
      ['disclosure', '«إعلان»، في أول سطر من الكابشن وعلى الشاشة في أول ثانيتين.', 'التنويه'],
      ['code', 'DANA10', 'الكود'],
    ],
  },
  ...([
    ['first', 'أول كيس', '2027-03-09', 'وصلني أول كيس من روى. كودكم DANA10.', 'approved'],
    ['daily', 'يوم واحد', '2027-03-13', 'تجيك طازة كل يوم، تجنن.', 'draft'],
    ['home', 'في البيت', '2027-03-20', 'قهوتي في البيت صارت غير.', 'draft'],
  ] as const).map(([id, title, day, caption, stage]): Page_ => ({ id, title, format: 'tiktok-video', parts: [['seen', 'دانة في مطبخها.'], ['on-screen', 'إعلان'], ['said', ''], ['caption', `إعلان\n\n${caption}`]], rest: { day, hour: '20:00', creator: 'dana', ...(stage === 'draft' ? {} : { episodeStage: stage }) } })),
  { id: 'opening', title: 'الافتتاح', format: 'instagram-stories', parts: [['seen', 'الباب يُفتح.'], ['on-screen', 'إعلان. نفتح اليوم'], ['said', ''], ['to-tap', 'رابط الطلب']], rest: { day: '2027-03-14', hour: '12:00' } },
]

export function launchRecords(language: LaunchLanguage, more: readonly Page_[] = [], metadata: Record<string, unknown> = {}): { project: Project; documents: StudioDocument[] } {
  const ideas = IDEAS[language]
  const message: Page_ = {
    id: 'message', title: language === 'ar' ? 'الرسالة' : 'Message', format: 'message',
    parts: [['proposition', 'قهوة محمّصة بعد طلبك، في بيتك يوم الأحد.'], ...ideas.map((title, at): Part => ['pillar', ['نحمّص يوم الأربعاء، بعد إغلاق الطلبات.', 'تطلب قبل الثلاثاء، وتوصلك الأحد.', '89 ريالًا في الشهر.'][at]!, title])],
  }
  const documents = [message, ...pagesIn(language), ...more].map(({ id, title, format, parts, idea, rest }) => ({
    id, projectId: 'rawa', title, formatId: `format.${format}`, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: parts.map(([role, body, name = '', more = {}], at) => ({ id: `${id}-${at}`, role, title: name, body, ...more, ...(idea === undefined ? {} : { threads: [ideas[idea]] }) })),
    ...rest,
  })) as unknown as StudioDocument[]
  const project = {
    id: 'rawa', title: PROJECT[language], createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, dayNotes: { '2027-03-14': language === 'ar' ? 'نفتح' : 'We open' }, weekStarts: 0, ...(language === 'ar' ? { language: ['ar'] } : {}), ...metadata },
  } as unknown as Project
  return { project, documents }
}

/** Writes the launch and opens the Library. */
export async function writeLaunch(page: Page, language: LaunchLanguage, more?: readonly Page_[], metadata?: Record<string, unknown>): Promise<void> {
  await page.goto('/')
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = launchRecords(language, more, metadata)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await page.reload()
}

export const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()

/** The launch open on its Calendar, at the desk. */
export async function openLaunch(page: Page, language: LaunchLanguage, more?: readonly Page_[], metadata?: Record<string, unknown>): Promise<void> {
  page.setDefaultTimeout(15_000)
  await writeLaunch(page, language, more, metadata)
  await page.locator('.project-card', { hasText: PROJECT[language] }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
