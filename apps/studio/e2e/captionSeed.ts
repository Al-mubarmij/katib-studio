/**
 * The café's posts with their words in them, for the checks of captions (ADR 0258): `captions.spec.ts`
 * at the desk, `phone-captions.spec.ts`, `tablet-captions.spec.ts` and `captionsShared.spec.ts`. In them
 * are what a real month had and what went wrong in it: emoji, a link, hashtags in both scripts,
 * diacritics, an Arabic line that opens with a Latin name or a number, an English one that opens with an
 * Arabic quotation, and a short English under the Arabic. Not a `.spec` file.
 */
import { expect, type Locator, type Page } from '@playwright/test'
import type { Project, StudioDocument } from '@katib/core'
import { CAFE, type CalendarLanguage } from './calendarSeed'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const RLM = '\u200F'
const LRM = '\u200E'

/** Each caption as it is typed, as it must be pasted, and what its platform counts in it. */
export const CAPTIONS = {
  en: {
    instagram: {
      title: 'What 9 riyals buys',
      sides: ['left', 'left', 'left', 'left', 'left'],
      typed: 'Nine riyals ☕️ The beans, the milk, the baker and the rent, one line each. We wrote them on the wall by the door.\n\n«قهوة الصباح» is what our first customer called it, and it stuck.\n9 to 11, every day.\n\nMenu: rawa.sa/menu\n\n#RawaRiyadh #قهوة_الرياض with @hala_roasts',
      held: [['«قهوة الصباح» is', `${LRM}«قهوة الصباح» is`]],
      counts: [['Caption', '264 of 2,200 characters'], ['Hashtags', '2 of 30'], ['Mentions', '1 of 20'], ['Alt text', '54 of 1,000 characters']],
    },
    x: { title: 'Three streets, one oven', typed: 'We are open 🎉 Three streets, one oven.\nhttps://rawa.sa/open?from=x\n\n#RawaRiyadh', held: [], count: '76 of 280 characters' },
    thread: ['Nine riyals. Here is where they go 🧾', '«قهوة» comes from two farms: rawa.sa/farms', 'Come on Sunday.'],
    threadTitle: 'What it costs, line by line',
    room: ['243 characters left of 280.', '226 characters left of 280.', '265 characters left of 280.'],
    tiktok: { title: 'The first tray', typed: 'Four in the morning 🥐🥐 and the oven is already loud. The first tray goes to whoever is outside when it comes out, and somebody always is.\n\n#bakery', counts: '148 of 2,200 characters' },
    spotlight: { title: 'The first cup', typed: 'The first cup, at eight ☕️', counts: '25 of 160 characters' },
    picture: 'A paper bag on the counter, the price written on it by hand.',
    onPicture: 'Nine riyals',
    alt: 'A paper bag on a wooden counter. On it: “Nine riyals”.',
  },
  ar: {
    instagram: {
      title: 'ماذا تشتري 9 ريالات',
      sides: ['right', 'right', 'right', 'left', 'right'],
      typed: 'هَذا الكيس فاضي لأنك ما طلبت بعد ☕️ نحمّص يوم الأربعاء، بعد ما نعرف كم كيس نحتاج. اطلب قبل ظهر الثلاثاء، ويوصلك الأحد.\n\nRawa تفتح أبوابها في حي الملقا صباح الأحد.\n9 ريالات للكوب، كل يوم.\n\nThis bag is empty on purpose. We roast on Wednesday, once we know who is drinking.\n\n#قهوة_الرياض #RawaRiyadh مع @hala_roasts',
      held: [['Rawa تفتح', `${RLM}Rawa تفتح`], ['9 ريالات للكوب', `${RLM}٩ ريالات للكوب`]],
      counts: [['Caption', '311 of 2,200 characters'], ['Hashtags', '2 of 30'], ['Mentions', '1 of 20'], ['Alt text', '59 of 1,000 characters']],
    },
    x: { title: 'ثلاثة شوارع وفرن واحد', typed: 'افتتحنا 🎉 ثلاثة شوارع وفرن واحد.\nhttps://rawa.sa/open?from=x\n\n#قهوة_الرياض', held: [], count: '71 of 280 characters' },
    thread: ['تسعة ريالات. هذا مكانها 🧾', 'Rawa تشتري من مزرعتين: rawa.sa/farms', 'نراكم الأحد.'],
    threadTitle: 'الثمن سطرًا سطرًا',
    room: ['254 characters left of 280.', '232 characters left of 280.', '268 characters left of 280.'],
    tiktok: { title: 'أول صينية', typed: 'الرابعة فجرًا 🥐🥐 والفرن بدأ صوته من زمان. أول صينية تطلع من نصيب اللي واقف برّا، ودايمًا فيه واحد واقف ينتظر، شتا وصيف.\n\n#مخبز', counts: '128 of 2,200 characters' },
    spotlight: { title: 'أول فنجان', typed: 'أول فنجان، الساعة ثمانية ☕️', counts: '26 of 160 characters' },
    picture: 'كيس ورق على طاولة خشب، والسعر مكتوب عليه بخط اليد.',
    onPicture: 'تسعة ريالات',
    alt: 'كيس ورق على طاولة خشب، ومكتوب عليه بخط اليد: «تسعة ريالات».',
  },
} as const

/** The caption as it must reach the clipboard. */
export const pasted = ({ typed, held }: { typed: string; held: readonly (readonly string[])[] }): string => held.reduce((text, [from, to]) => text.replace(from!, to!), typed)

const NOW = '2026-12-01T09:00:00.000Z'

export function captionRecords(language: CalendarLanguage): { project: Project; documents: StudioDocument[] } {
  const w = CAPTIONS[language]
  const NAMES = language === 'ar' ? { caption: 'الكابشن', 'on-picture': 'النص على الصورة', picture: 'الصورة', 'alt-text': 'النص البديل', words: 'النص', seen: 'المشهد', 'on-screen': 'النص الظاهر على الشاشة', said: 'ما يُقال' } : { caption: 'Caption', 'on-picture': 'On the picture', picture: 'Picture', 'alt-text': 'Alt text', words: 'Words', seen: 'Seen', 'on-screen': 'On screen', said: 'Said' }
  const post = (id: string, title: string, kind: string, day: number, parts: readonly (readonly [string, string, string?])[]) =>
    ({ id, projectId: 'cafe', title, formatId: `format.${kind}`, status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, day: `2027-03-${String(day).padStart(2, '0')}`, sections: parts.map(([role, body, name], at) => ({ id: `${id}-${at}`, role, title: name ?? (NAMES as Record<string, string>)[role] ?? '', body })) }) as unknown as StudioDocument
  const message = { id: 'message', projectId: 'cafe', title: CAFE[language].message, formatId: 'format.message', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections: [{ id: 'm0', role: 'proposition', title: language === 'ar' ? 'الرسالة الرئيسية' : 'Proposition', body: CAFE[language].words }] } as unknown as StudioDocument
  const documents = [
    message,
    post('ig', w.instagram.title, 'instagram-post', 8, [['caption', w.instagram.typed], ['on-picture', w.onPicture], ['picture', w.picture], ['alt-text', w.alt]]),
    post('x', w.x.title, 'x-post', 3, [['words', w.x.typed]]),
    post('thread', w.threadTitle, 'x-thread', 11, [['hook', w.thread[0], ''], ['point', w.thread[1], ''], ['cta', w.thread[2], '']]),
    post('tiktok', w.tiktok.title, 'tiktok-video', 9, [['seen', w.picture], ['on-screen', w.onPicture], ['said', ''], ['caption', w.tiktok.typed]]),
    post('spot', w.spotlight.title, 'snapchat-spotlight', 14, [['seen', w.picture], ['on-screen', w.onPicture], ['said', ''], ['caption', w.spotlight.typed]]),
    post('bare', language === 'ar' ? 'اللوحة عند الباب' : 'The poster by the door', 'instagram-post', 15, [['caption', w.onPicture], ['picture', w.picture]]),
    post('stories', language === 'ar' ? 'تعرّفوا على سارة' : 'Meet Sara', 'instagram-stories', 9, [['seen', ''], ['on-screen', '']]),
  ]
  const project = {
    id: 'cafe', title: CAFE[language].project, createdAt: NOW, updatedAt: NOW, documentIds: documents.map(({ id }) => id), sharedMaterials: [],
    metadata: { projectTypeId: 'project.campaign', nameChosen: true, weekStarts: 0, ...(language === 'ar' ? { language: ['ar'], numerals: 'arab' } : {}) },
  } as unknown as Project
  return { project, documents }
}

/** Writes the campaign and opens the Library. */
export async function writeCaptions(page: Page, language: CalendarLanguage): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = captionRecords(language)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
}

/** What Copy puts on the clipboard, kept in the page: a check never writes over the Mac's own. */
export const holdClipboard = (page: Page) =>
  page.addInitScript(() => {
    const held = { text: null as string | null, refused: false }
    Object.assign(window, { heldClipboard: held })
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (text: string) => (held.refused ? Promise.reject(new Error('refused')) : Promise.resolve(void (held.text = text))) } })
  })
export const copied = (page: Page) => page.evaluate(() => (window as unknown as { heldClipboard: { text: string | null } }).heldClipboard.text)

/** The side each line of a text stands against on the screen: its words begin there, on every row. */
export const sidesOf = (words: Locator): Promise<('left' | 'right' | 'neither')[]> =>
  words.evaluate((element) => {
    const box = element.getBoundingClientRect()
    return [...element.children].flatMap((line) => {
      if (!line.textContent.trim()) return []
      const range = document.createRange()
      range.selectNodeContents(line)
      const rects = [...range.getClientRects()].filter(({ width }) => width > 1)
      const [left, right] = [Math.min(...rects.map((rect) => rect.left)) - box.left, box.right - Math.max(...rects.map((rect) => rect.right))]
      const rows = [...new Set(rects.map(({ top }) => Math.round(top / 8)))]
      const flush = (side: 'left' | 'right') => rows.every((row) => rects.filter(({ top }) => Math.round(top / 8) === row).some((rect) => Math.abs(side === 'left' ? rect.left - box.left : box.right - rect.right) < 2))
      return [left < 2 && flush('left') ? ('left' as const) : right < 2 && flush('right') ? ('right' as const) : ('neither' as const)]
    })
  })
