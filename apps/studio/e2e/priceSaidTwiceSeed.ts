/**
 * THE TUTORIAL CAMPAIGN ON THE NIGHT THE PRICE CHANGED (C9-14, ADR 0259): the pages of `campaign-tutorial` that a
 * box costs 89 riyals on, in its own words, and the third email, which tells the readers of the second that it was
 * 89 and is 109 now. For the walks at the desk (`priceSaidTwice.spec.ts`), on a phone, on a tablet, and of two
 * people. Not a `.spec` file. Every name in it is made up.
 */
import type { StudioDocument } from '@katib/core'
import type { Fact } from '@katib/core/projectFacts'
import { expect, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { openLibrary, reloadInLibrary } from './library'
import { putRecord } from './libraryLoadHelpers'

export const LANGUAGES = ['ar', 'en'] as const
export type Language = (typeof LANGUAGES)[number]
const NOW = '2027-02-14T07:00:00.000Z'

export const PRICE = {
  project: { ar: 'روا في الرياض', en: 'Rawa in Riyadh' },
  was: { ar: '89 ريالًا', en: '89 riyals' },
  now: { ar: '109 ريالات', en: '109 riyals' },
  /** What stays 89, for those who were told so. */
  list: { ar: '89 ريالًا حتى 31 مارس', en: '89 riyals until 31 March' },
  name: 'The price', listName: 'The price for the waiting list',
  condition: 'شامل التوصيل والضريبة\ndelivery and tax included',
  /** What the third email says of it on purpose. */
  told: { ar: 'كتبنا لك أنه 89', en: 'We told you 89' },
  goesTo: { ar: 'من طلب الصندوق', en: 'Everybody who ordered' },
  search: { ar: 'روا | قهوة نحمّصها بعد طلبك، في الرياض', en: 'Rawa | Coffee we roast after you order it, in Riyadh' },
  under: {
    ar: 'اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد. 109 ريالات في الشهر، شامل التوصيل والضريبة.',
    en: 'Order before Tuesday noon, we roast it on Wednesday, and it reaches you on Sunday. 109 riyals a month, delivery and tax included.',
  },
  alt: { ar: 'كيس فارغ من الورق على طاولة من الخشب، وعليه: محمّصة يوم', en: 'An empty paper bag on a wooden table. On it: roasted on' },
} as const

type Part = readonly [role: string, title: string, body: string]
interface Kept { id: string; title: string; format: string; parts: readonly Part[]; more?: Record<string, unknown> }

export const PAGES: Readonly<Record<string, Kept>> = {
  landingAr: { id: 'landing-ar', title: 'صفحة الافتتاح', format: 'landing-page', parts: [
    ['headline', 'العنوان الرئيسي', 'ما نحمّصها إلا إذا طلبتها'],
    ['subhead', 'العنوان الفرعي', 'اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.'],
    ['cta', 'الدعوة لاتخاذ إجراء', 'طلب الصندوق'],
    ['section', 'السعر', '89 ريالًا في الشهر، شامل التوصيل والضريبة. توقفه أو تؤجّله من صفحتك بخطوة واحدة.'],
    ['closing-cta', 'دعوة ختامية لاتخاذ الإجراء', 'المحمصة باردة الآن.\nطلب الصندوق'],
  ] },
  landingEn: { id: 'landing-en', title: 'Opening page', format: 'landing-page', parts: [
    ['headline', 'Headline', 'Your coffee hasn’t been roasted yet.'],
    ['subhead', 'Subhead', 'Order before Tuesday noon and we roast it on Wednesday. It reaches you on Sunday, anywhere we deliver in Riyadh.'],
    ['cta', 'Call to action', 'Order a box'],
    ['section', 'What it costs', '89 riyals a month, delivery and tax included. That is 500 g, about 30 cups, whole or ground for your machine.'],
    ['closing-cta', 'Closing call to action', 'The roaster is cold. Whenever you’re ready.\nOrder a box'],
  ] },
  searchAr: { id: 'search-ar', title: 'إعلان البحث', format: 'google-search-ad', parts: [
    ['headline', 'العنوان 1', 'قهوة محمّصة لك بـ89 ريالًا فقط'],
    ['description', 'الوصف 1', '89 ريالًا في الشهر، شامل التوصيل والضريبة. حبًّا أو مطحونة لمكينتك.'],
  ] },
  searchEn: { id: 'search-en', title: 'Search ad', format: 'google-search-ad', parts: [
    ['headline', 'Headline 1', '89 Riyals, Delivery Included'],
    ['description', 'Description 1', '89 riyals a month, delivery and tax included. Whole beans, or ground for your machine.'],
  ] },
  adAr: { id: 'ad-ar', title: 'إعلان الكيس', format: 'meta-ad', parts: [
    ['primary-text', 'النص الأساسي', 'في روا ما نحمّص قهوتك إلا إذا طلبتها. شامل التوصيل والضريبة.'],
    ['headline', 'العنوان', '89 ريالًا في الشهر'],
  ] },
  adEn: { id: 'ad-en', title: 'The bag, ad', format: 'meta-ad', parts: [
    ['primary-text', 'Primary text', 'We roast it after you order it. Delivery and tax included.'],
    ['headline', 'Headline', '89 riyals a month'],
  ] },
  // Two weeks before the price changed, and out: it is what 2,300 people were promised.
  told: { id: 'email-2-ar', title: 'البريد 2: السعر والموعد', format: 'newsletter', more: { day: '2027-03-04', hour: '09:00', episodeStage: 'sent' }, parts: [
    ['hook', 'المقدمة', 'السعر 89 ريالًا في الشهر، شامل التوصيل والضريبة.'],
  ] },
  emailAr: { id: 'email-3-ar', title: 'البريد 3: فتحنا', format: 'newsletter', more: { day: '2027-03-14', hour: '09:00' }, parts: [
    ['subject', 'عنوان الرسالة', 'فتحنا، والمحمصة باردة'],
    ['section', 'النص', 'اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.\n\nوشيء عن السعر. كتبنا لك أنه 89، وبعدها ارتفعت علينا كلفة الشحن فصار 109 ريالات في الشهر، شامل التوصيل والضريبة.'],
  ] },
  emailEn: { id: 'email-3-en', title: 'Email 3: we are open', format: 'newsletter', more: { day: '2027-03-14', hour: '09:00' }, parts: [
    ['subject', 'Subject line', 'We’re open. The roaster is cold.'],
    ['section', 'Body', 'Order before Tuesday noon and we roast it on Wednesday. It reaches you on Sunday, in Riyadh.\n\nAbout the price. We told you 89. Since then shipping has cost us more, and a box is now 109 riyals a month, delivery and tax included.'],
  ] },
  strings: { id: 'strings', title: 'Checkout strings', format: 'microcopy', parts: [
    ['hint', 'price_line', '89 ريالًا في الشهر، شامل التوصيل والضريبة'],
    ['hint', 'price_line_en', '89 riyals a month, delivery and tax included'],
  ] },
  // Two threads for two readers: neither is a translation of the other.
  threadAr: { id: 'thread-ar', title: 'سلسلة الافتتاح', format: 'x-thread', more: { day: '2027-03-14', hour: '09:30' }, parts: [
    ['hook', 'الخطاف', 'الرياض ما ينقصها قهوة. ليش جينا إذن؟'],
    ['point', '', 'في روا ما نحمّص قهوتك إلا إذا طلبتها.\n\nاطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.'],
    ['point', '', 'صندوق روا 89 ريالًا في الشهر، شامل التوصيل والضريبة.\n\nفيه 500 غرام، حبًّا أو مطحونة، على حسب مكينتك.'],
    ['cta', 'الخاتمة', 'محمصة روا باردة اليوم، والقائمة فاضية. وأحد لازم يكون أول اسم فيها:\n\nrawa.example/x'],
  ] },
  threadEn: { id: 'thread-en', title: 'Opening thread', format: 'x-thread', more: { day: '2027-03-14', hour: '17:00' }, parts: [
    ['hook', 'Hook', 'We opened a coffee company in Riyadh today and we have no coffee.'],
    ['point', '', 'It’s for the person with a very good machine and a very ordinary bag of coffee next to it.\n\n89 riyals a month, delivery and tax included. Stop in one step, no phone call.'],
    ['cta', 'Closing post', 'The list at Rawa is empty this evening. Somebody gets to be first:\n\nrawa.example/x'],
  ] },
  // An Arabic post with one line of English at its end, which says no price.
  opening: { id: 'ig-open', title: 'فتحنا', format: 'instagram-post', more: { day: '2027-03-14', hour: '20:00' }, parts: [
    ['caption', 'الكابشن', 'فتحنا في الرياض، وما عندنا ولا كيس جاهز.\n\n89 ريالًا في الشهر، شامل التوصيل والضريبة.\n\nWe’re open, and there isn’t a roasted bag in the place. Order before Tuesday noon and we roast it on Wednesday.'],
  ] },
}

const at = (moment: string) => `2027-${moment}:00.000Z`
const wording = (id: string, language: Language, words: string, moment: string) => ({ [`wording:${id}`]: { language, words, at: at(moment) } })
/** The price as everybody's, which it was from the start. */
export const price = (changed = false): Fact =>
  ({
    id: 'price', createdAt: NOW, name: PRICE.name, state: 'settled', settledBy: 'Tareq', condition: PRICE.condition,
    ...wording('p-ar', 'ar', PRICE.was.ar, '02-14T07:00'), ...wording('p-en', 'en', PRICE.was.en, '02-14T07:00'),
    ...(changed && { ...wording('p-ar-2', 'ar', PRICE.now.ar, '03-06T16:45'), ...wording('p-en-2', 'en', PRICE.now.en, '03-06T16:45') }),
  }) as unknown as Fact
/** What 89 is since that evening: the waiting list's, and nobody else's. */
export const listPrice = (): Fact =>
  ({ id: 'list-price', createdAt: at('03-06T18:10'), name: PRICE.listName, state: 'settled', settledBy: 'Tareq', condition: 'قائمة الانتظار\nwaiting list', ...wording('l-ar', 'ar', PRICE.list.ar, '03-06T18:10'), ...wording('l-en', 'en', PRICE.list.en, '03-06T18:10') }) as unknown as Fact

export interface Night {
  facts?: readonly Fact[]
  change?: (pages: Record<string, StudioDocument>) => void
  metadata?: Record<string, unknown>
}
export function priceNight(language: Language, { facts = [price()], change, metadata = {} }: Night = {}) {
  const pages = Object.fromEntries(
    Object.entries(PAGES).map(([key, { id, title, format, parts, more }]) => [
      key,
      { id, projectId: 'rawa', title, formatId: `format.${format}`, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections: parts.map(([role, name, body], n) => ({ id: `${id}-${n + 1}`, role, title: name, body })), ...more } as unknown as StudioDocument,
    ]),
  )
  change?.(pages)
  const documents = Object.values(pages)
  const project = {
    id: 'rawa', title: PRICE.project[language], createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [], facts,
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, language: [language], timeZone: 'Asia/Riyadh', ...metadata },
  }
  return { project, documents }
}

export async function openNight(page: Page, language: Language, night?: Night): Promise<void> {
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  const { project, documents } = priceNight(language, night)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
  await page.getByRole('button', { name: `Open ${PRICE.project[language]}` }).first().click()
}

/** Arabic that is drawn from the left: WebKit gives a list's rows the left edge, whatever stands in them. */
const fromTheLeft = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')].flatMap((one) => {
      const words = [...one.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!.trim()).join(' ')
      const { direction, textAlign, display } = getComputedStyle(one)
      return display !== 'inline' && /[\u0620-\u064a]/.test(words) && direction === 'rtl' && textAlign.endsWith('left') && one.checkVisibility() ? [`${one.className}: ${words}`] : []
    }),
  )
/** The screen as it stands. `NO_PICTURES=1` walks with none taken: a picture sets the theme again and waits, which
 *  mends what a writer would see broken. */
export async function look(page: Page, name: string, themes: readonly string[] = ['ink', 'paper']): Promise<void> {
  expect(await fromTheLeft(page)).toEqual([])
  if (!process.env.NO_PICTURES) await shot(page, name, themes, 'C9-14')
}
