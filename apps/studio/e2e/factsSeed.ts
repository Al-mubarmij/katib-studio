/**
 * A CAMPAIGN AND WHAT IS TRUE IN IT (C9-6, ADR 0259 points 5 and 6): jobs 1, 2, 10, 29, 34, 49, 53 and 66 of
 * `reference/copywriting-studio/08-one-real-job.md`. One coffee box, written in two languages: how it is
 * roasted, what it costs, how it is stopped, and the line the lawyer took out. For the walks at the desk
 * (`facts.spec.ts`), on a phone and on a tablet. Not a `.spec` file. Every name in it is made up.
 */
import { captureDurableTextRange, type MaterialItem, type StudioDocument } from '@katib/core'
import type { Fact } from '@katib/core/projectFacts'

export const LANGUAGES = ['ar', 'en'] as const
export type Language = (typeof LANGUAGES)[number]
const NOW = '2026-02-07T09:00:00.000Z'

/** What the two languages' walks share: the pages are the same campaign's, whichever the writer works in. */
export const TOLD = {
  roasted: { ar: 'محمّصة هذا الأسبوع', en: 'Roasted this week' },
  always: { ar: 'نحمّصها بعد طلبك', en: 'We roast it after you order' },
  price: { ar: '89 ريالًا', en: '89 riyals' },
  priceNow: { ar: '109 ريالات', en: '109 riyals' },
  stop: { ar: 'ألغِ الاشتراك متى شئت', en: 'Cancel any time' },
  stopNow: { ar: 'ألغِ قبل يوم الأحد', en: 'Cancel by Sunday' },
  best: { ar: 'أفضل قهوة في الرياض', en: 'The best coffee in Riyadh' },
} as const

export const SAID = {
  ar: {
    project: 'روى في الرياض', noura: 'نورة', lina: 'لينا', hala: 'هالة', tareq: 'طارق', lawyer: 'المحامي سعود',
    letter: 'رسالة لينا', voice: 'رسالة طارق الصوتية', reviews: 'المراجعات',
    buyers: ['نساء بين 25 و40، جديدات على القهوة الجيدة', 'زبوننا اللي عنده مكنة بالبيت وزهق من قهوة السوبرماركت'],
    why: 'المكنة عنده أصلًا.', price: 'السعر', condition: 'إذا وصل الطلب قبل ظهر الثلاثاء', angle: 'الزاوية', angleSaid: 'الزاوية هي الطزاجة، لا السعر',
    angleWhy: '3 مراجعات من 214 تذكر المقاهي، و48 تذكر الطزاجة. الزاوية الثالثة تُجرَّب في الإعلانات من يوم الإطلاق.',
    no: 'لا. لا دليل على كلمة «أفضل».', tax: 'نعم، إذا قيل إن الضريبة فيه.', fixed: 'التحميص يوم الأربعاء، لا الثلاثاء.', must: 'تطبّق الشروط والأحكام',
  },
  en: {
    project: 'Rawa in Riyadh', noura: 'Noura', lina: 'Lina', hala: 'Hala', tareq: 'Tareq', lawyer: 'Saud, the lawyer',
    letter: 'Lina’s email', voice: 'Tareq’s voice note', reviews: 'The reviews',
    buyers: ['Women 25 to 40, new to good coffee', 'Our buyer has a machine at home and is tired of supermarket coffee'],
    why: 'They own the machine already.', price: 'The price', condition: 'the order comes before Tuesday noon', angle: 'The angle', angleSaid: 'The angle is freshness, not price',
    angleWhy: '3 reviews of 214 speak of cafés, 48 of freshness. The third angle is tested in the ads from launch day.',
    no: 'No. Nothing proves “best”.', tax: 'Yes, if it says that tax is in it.', fixed: 'We roast on Wednesday, not on Tuesday.', must: 'Terms and conditions apply',
  },
} as const

/** Where the words stand, by page: what each walk counts on. */
export const PAGES = {
  pageAr: { title: 'الصفحة', formatId: 'format.landing-page', parts: [['العنوان', `${TOLD.roasted.ar}، وعلى بابك يوم الأحد.`], ['السعر', 'الصندوق بـ٨٩ ريالًا في الشهر، شامل التوصيل.'], ['الأسئلة', `${TOLD.stop.ar}. ${TOLD.always.ar}.`]] },
  pageEn: { title: 'Page, English', formatId: 'format.landing-page', parts: [['Headline', `${TOLD.roasted.en}, at your door on Sunday.`], ['Price', 'The box is SAR 89 a month, delivery included.'], ['Questions', `${TOLD.stop.en}. ${TOLD.always.en}.`]] },
  email: { title: 'رسالة الثلاثاء', formatId: 'format.newsletter', parts: [['المقدمة', `قهوة ${TOLD.roasted.ar}. وتوقفها من جوالك وقت ما تبي.`]] },
  adAr: { title: 'إعلان أ', formatId: 'format.google-search-ad', parts: [['العنوان', TOLD.best.ar], ['الوصف', `${TOLD.price.ar} في الشهر. ${TOLD.stop.ar}.`]] },
  adEn: { title: 'Ad A', formatId: 'format.google-search-ad', parts: [['Headline', TOLD.best.en], ['Description', `${TOLD.price.en} a month. ${TOLD.stop.en}.`]] },
  cup: { title: 'حساب الفنجان', formatId: 'format.instagram-post', parts: [['الكابشن', `أقل من 3 ريالات للفنجان. ${TOLD.roasted.ar}.`]] },
} as const
export type PageKey = keyof typeof PAGES

export interface FactsSeed {
  facts?: readonly Fact[]
  metadata?: Record<string, unknown>
  /** Changes the pages before they are kept. */
  change?: (pages: Record<PageKey, StudioDocument>) => void
  /** Pages beside the case's. */
  more?: number
}

const range = (text: string, words: string, id: string) => captureDurableTextRange(text, text.indexOf(words), text.indexOf(words) + words.length, id)!

export function factsCampaign(language: Language, { facts = [], metadata = {}, change, more = 0 }: FactsSeed = {}) {
  const w = SAID[language]
  const doc = (id: string, { title, formatId, parts }: { title: string; formatId: string; parts: readonly (readonly [string, string])[] }): StudioDocument =>
    ({ id, projectId: 'rawa', title, formatId, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections: parts.map(([name, body], at) => ({ id: `${id}-${at + 1}`, title: name, body })), ...(formatId === 'format.instagram-post' && { day: '2027-03-22', hour: '20:00' }) }) as unknown as StudioDocument
  const pages = Object.fromEntries(Object.entries(PAGES).map(([id, page]) => [id, doc(id, page)])) as Record<PageKey, StudioDocument>
  change?.(pages)
  const documents = [
    ...Object.values(pages),
    ...Array.from({ length: more }, (_, at) => doc(`more-${at}`, { title: `Page ${at + 1}`, formatId: 'format.landing-page', parts: Array.from({ length: 8 }, (__, part) => [`Part ${part + 1}`, `${`${TOLD.always.en}. The box is 89 riyals a month. ${TOLD.stop.ar}. `.repeat(6)}`] as const) })),
  ]
  const material = (id: string, title: string, body: string): MaterialItem => ({ id, title, sources: [], body })
  const sharedMaterials = [
    material('letter', w.letter, `${w.buyers[0]}.\n${language === 'ar' ? 'السعر لم يُحسم بعد.' : 'The price is still open.'}`),
    material('voice', w.voice, `${w.buyers[1]}.`),
    material('reviews', w.reviews, language === 'ar' ? 'ريحتها بتقول إنها محمصة هالأسبوع. 48 من 214 تذكر الطزاجة.' : 'You can smell that it was roasted this week. 48 of 214 speak of freshness.'),
  ]
  const project = {
    id: 'rawa', title: w.project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials,
    ...(facts.length > 0 && { facts }),
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, language: [language], timeZone: 'Asia/Riyadh', ...metadata },
  }
  return { project, documents }
}

const at = (day: string) => `2026-0${day}T16:30:00.000Z`
/** A fact as the studio keeps it. */
export const fact = (id: string, says: Partial<Record<Language, string>>, more: Partial<Fact> = {}, day = '2-08'): Fact =>
  ({ id, createdAt: at(day), ...Object.fromEntries(Object.entries(says).map(([language, words]) => [`wording:${id}-${language}`, { language, words, at: at(day) }])), ...more })

/** The price as it was, then as it is since the 11th of March. */
export const priceWas = (language: Language): Fact =>
  ({
    ...fact('price', TOLD.price, { name: SAID[language].price, state: 'settled', settledBy: SAID[language].lina, on: '2026-03-11' }),
    'wording:price-ar-2': { language: 'ar', words: TOLD.priceNow.ar, at: at('3-11') },
    'wording:price-en-2': { language: 'en', words: TOLD.priceNow.en, at: at('3-11') },
  }) as unknown as Fact

/** The writer's own link from a passage to a fact. */
export function linkedTo(page: StudioDocument, section: number, words: string, factId: string, day = '2-09'): void {
  const part = page.sections[section]!
  page.sections[section] = { ...part, [`fact:${page.id}-${factId}`]: { ...range(part.body, words, `${page.id}-${factId}`), fact: factId, at: at(day) } }
}
