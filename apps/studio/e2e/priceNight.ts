/**
 * The night the price changes (job 42 of `reference/copywriting-studio/08-one-real-job.md`), for the
 * checks of Find in project (ADR 0258 point 13): 89 in six posts, one of them already out, in a slide
 * and in the three columns of a film, in a thread, a newsletter, an ad, the Message, the Brief, a
 * material and a comment; written in digits and in words, in Arabic and in English; once inside a longer
 * number, and once not written at all, in a line that rests on it. Not a
 * `.spec` file, and it opens nothing, so that a unit test can read it too.
 */
import { withStatus, type Project, type StudioDocument } from '@katib/core'

const NOW = '2027-03-01T09:00:00.000Z'

export const PRICE = {
  ar: {
    project: 'روى في الرياض', to: '109', message: 'الرسالة', email: 'رسالة الثلاثاء', ad: 'إعلان البحث', script: 'فكرة',
    titles: { tomorrow: 'بكرا', why: 'ليش جينا؟', film: '11:58 مرة أخرى', week: 'من الأربعاء إلى الأحد', boxes: 'أول الصناديق', old: 'ليش قهوتك طعمها قديم؟', cup: 'حساب الفنجان' },
    caption: '89 ريالًا في الشهر حتى نهاية مارس.', thread: '89 ريالًا في الشهر، والتوصيل علينا. ثلاثون فنجانًا، وتوقفها متى ما تبي.', box: 'الصندوق بـ89 ريالًا.', slide: 'اطلب قبل ظهر الثلاثاء. 89 ريالًا في الشهر.',
    seen: 'بطاقة عليها 89 فوق العلبة.', screen: '89 ريالًا', said: 'كلها بـ89 ريالًا.', spelled: 'تسعة وثمانون ريالًا في الشهر، لا أكثر.', rests: 'أقل من 3 ريالات للفنجان.', restsOn: 'الصندوق 89 ريالًا في الشهر',
    ask: 'هل 89 نهائي؟', now: '109 ريالات في الشهر حتى نهاية مارس.', nowScreen: '109 ريالات', nowSpelled: 'مئة وتسعة ريالات في الشهر، لا أكثر.',
  },
  en: {
    project: 'Rawa in Riyadh', to: '109', message: 'Message', email: 'Tuesday’s letter', ad: 'Search ad', script: 'Idea',
    titles: { tomorrow: 'Tomorrow', why: 'Why we came', film: '11:58, again', week: 'Wednesday to Sunday', boxes: 'The first boxes', old: 'Why your coffee tastes old', cup: 'What a cup costs' },
    caption: '89 riyals a month until the end of March.', thread: '89 riyals a month, and delivery is on us. Thirty cups, and you stop it when you like.', box: 'The box is 89 riyals.', slide: 'Order before Tuesday noon. 89 riyals a month.',
    seen: 'A card with 89 on it, over the box.', screen: '89 riyals', said: 'All of it for 89 riyals.', spelled: 'Eighty-nine riyals a month, no more.', rests: 'Less than 3 riyals a cup.', restsOn: 'The box is 89 riyals a month',
    ask: 'Is 89 final?', now: '109 riyals a month until the end of March.', nowScreen: '109 riyals', nowSpelled: 'One hundred and nine riyals a month, no more.',
  },
} as const

const range = (id: string, text: string, part: string, owner: object) => {
  const start = text.indexOf(part)
  return { id, start, end: start + part.length, quote: part, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(start + part.length, start + part.length + 32), state: 'attached', ...owner }
}

export interface PriceSeed {
  /** Pages beside the case's, and a long script among them. */
  more?: number
  metadata?: Record<string, unknown>
  /** The page set to Final. */
  final?: string
}

export function priceRecords(language: 'ar' | 'en', { more = 0, metadata = {}, final }: PriceSeed = {}): { project: Project; documents: StudioDocument[] } {
  const w = PRICE[language]
  const other = PRICE[language === 'ar' ? 'en' : 'ar']
  const page = (id: string, title: string, kind: string, sections: unknown[], rest: object = {}) =>
    ({ id, projectId: 'rawa', title, formatId: `format.${kind}`, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections, ...rest }) as unknown as StudioDocument
  const part = (id: string, role: string, title: string, body: string, rest: object = {}) => ({ id, role, title, body, ...rest })
  const on = (day: number, stage: string, hour = '20:00') => ({ day: `2027-03-${String(day).padStart(2, '0')}`, hour, ...(stage && { episodeStage: stage }) })
  const caption = language === 'ar' ? 'الكابشن' : 'Caption'
  const slide = language === 'ar' ? 'الشريحة' : 'Slide'
  const documents = [
    page('message', w.message, 'message', [part('m0', 'proposition', language === 'ar' ? 'عرض البيع' : 'Proposition', w.box), part('m1', 'proof', language === 'ar' ? 'الدليل' : 'Proof', language === 'ar' ? 'طلبها 1890 شخصًا.' : '1890 people ordered it.')]),
    page('email', w.email, 'newsletter', [part('e0', 'intro', language === 'ar' ? 'المقدمة' : 'Opening', `${w.spelled}\n\n${other.caption}`)]),
    page('ad', w.ad, 'google-search-ad', [part('g0', 'headline', 'Headline', w.screen), part('g1', 'description', 'Description', other.box)]),
    page('tomorrow', w.titles.tomorrow, 'instagram-post', [part('t0', 'caption', caption, `${w.caption}\n\n${other.caption}`)], {
      ...on(13, 'approved'),
      comments: [{ id: 'ask', anchor: range('ask-at', w.caption, '89', { sectionId: 't0' }), body: w.ask, state: 'open', createdAt: NOW, updatedAt: NOW, author: { id: 'reem', name: 'Reem' } }],
    }),
    page('why', w.titles.why, 'x-thread', ['hook', 'point', 'point', 'point', 'point'].map((role, at) => part(`w${at}`, role, '', at === 4 ? w.thread : w.titles.why)), on(14, 'queued', '09:00')),
    page('film', w.titles.film, 'tiktok-video', [
      part('a1', 'seen', 'Seen', w.titles.film), part('b1', 'on-screen', 'On screen', ''), part('c1', 'said', 'Said', ''),
      part('a2', 'seen', 'Seen', w.seen), part('b2', 'on-screen', 'On screen', w.screen), part('c2', 'said', 'Said', w.said), part('f0', 'caption', caption, w.titles.film),
    ], { ...on(16, 'approved'), makes: 'Tareq' }),
    page('week', w.titles.week, 'instagram-carousel', [...[1, 2, 3, 4, 5, 6].map((at) => part(`s${at}`, 'slide', slide, at === 6 ? w.slide : w.titles.week)), part('s0', 'caption', caption, w.titles.week)], { ...on(17, 'review'), makes: 'Dana' }),
    page('boxes', w.titles.boxes, 'instagram-post', [part('o0', 'caption', caption, w.box)], on(21, '')),
    page('cup', w.titles.cup, 'x-post', [part('c0', 'words', 'Words', w.rests)], {
      ...on(22, ''),
      materials: [{ id: 'prices', title: language === 'ar' ? 'قائمة الأسعار' : 'The price list', sources: [], body: `${w.restsOn}.` }],
      passageLinks: [{ id: 'rests', material: range('rests-m', `${w.restsOn}.`, w.restsOn, { materialId: 'prices' }), manuscript: range('rests-s', w.rests, w.rests.slice(0, -1), { sectionId: 'c0' }), createdAt: NOW }],
    }),
    page('old', w.titles.old, 'instagram-carousel', [...[1, 2, 3, 4, 5].map((at) => part(`p${at}`, 'slide', slide, at === 5 ? w.slide : w.titles.old)), part('p0', 'caption', caption, w.titles.old)], on(8, 'published')),
    ...Array.from({ length: more }, (_, at) => page(`more-${at}`, `Page ${at + 1}`, at === 0 ? 'article' : 'instagram-post', [part(`x${at}`, 'caption', caption, Array.from({ length: at === 0 ? 4000 : 40 }, (__, line) => (line % 20 === 0 ? w.caption : w.thread.slice(3))).join('\n'))], on((at % 28) + 1, ''))),
  ]
  const project = {
    id: 'rawa', title: w.project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, weekStarts: 0, brief: { fields: { mandatories: w.box } }, ...(language === 'ar' ? { language: ['ar'] } : {}), ...metadata },
  } as unknown as Project
  return { project, documents: documents.map((doc) => (doc.id === final ? withStatus(doc, 'final') : doc)) }
}

/** The same price in a video: its script, its title and its words on the screen. Nothing of it has a stage. */
export function videoRecords(): { project: Project; documents: StudioDocument[] } {
  const video = {
    id: 'video', projectId: 'rawa', title: 'What 89 riyals buys', formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: [{ id: 'v1', role: 'hook', title: 'Hook', body: 'A month of coffee for 89 riyals.' }, { id: 'v2', role: 'body', title: 'The box', body: 'Thirty cups in it.' }],
    packaging: { titles: [{ id: 'one', text: 'A month of coffee, 89 riyals' }], thumbnailTexts: [], description: 'The box is 89 riyals a month.' },
    deliverables: { screenNotes: [{ id: 'note', kind: 'lower-third', anchor: range('note-at', 'A month of coffee for 89 riyals.', '89 riyals', { sectionId: 'v1' }), primary: '89 riyals' }] },
  } as unknown as StudioDocument
  const project = { id: 'rawa', title: PRICE.en.project, createdAt: NOW, updatedAt: NOW, documentIds: ['video'], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video', nameChosen: true } } as unknown as Project
  return { project, documents: [video] }
}
