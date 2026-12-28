/** THE STAND-UP CHECKS (ADR 0262 SU-1, SU-2): three comics' jokes, one in Arabic, one in English, one in both. */
import { expect, type Locator, type Page } from '@playwright/test'
import { storedDocuments, type Kept } from './countSeed'
import { caretAfter, pageOf } from './notebookSeed'

/** `told` is the ending as first written, `kept` the one thought of after, `third` one more. */
export const JOKE = {
  en: {
    name: 'The wifi',
    lines: ['My mother calls me whenever the wifi stops. I drive an hour to fix it.', 'She says: you see? It works when you visit.', 'So now I ask the router how she is.'],
    told: 'It works when you visit.',
    kept: 'Even the wifi wants to see you.',
    third: 'I unplugged it an hour ago.',
  },
  ar: {
    name: 'النت',
    lines: ['أمي كل ما يقطع النت تتصل علي، وأمشي ليها ساعة كاملة.', 'قالت لي: شفت؟ لما تجي بيشتغل.', 'هسه أنا بسأل الراوتر عن حالها.'],
    told: 'لما تجي بيشتغل.',
    kept: 'حتى النت مشتاق ليك.',
    third: 'أنا الفصلته قبل ساعة.',
  },
  mixed: {
    name: 'The visa',
    lines: ['الموظف سألني: Purpose of visit?', 'قلت ليه: عرس ود خالتي.', 'He wrote down: conference.'],
    told: 'He wrote down: conference.',
    kept: 'كتب قدامي: مؤتمر.',
    third: 'He stamped it. He is coming too.',
  },
} as const
export type Comic = keyof typeof JOKE
export const COMICS: readonly Comic[] = ['en', 'ar', 'mixed']

export const jokesKept = async (page: Page): Promise<Kept | undefined> => (await storedDocuments(page)).find(({ formatId }) => formatId === 'format.jokes')
export const lineOnPage = (page: Page) => pageOf(page).locator('.lt-line')
export const stepsOf = (page: Page) => pageOf(page).locator('.lt-steps')
export const save = (page: Page) => page.keyboard.press('ControlOrMeta+s')

/** Selects these words where they first stand on the page, as a drag over them does. */
export async function select(page: Page, words: string): Promise<void> {
  const paragraph = pageOf(page).locator('p').filter({ hasText: words }).first()
  await caretAfter(paragraph)
  await paragraph.evaluate((element, asked) => {
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    const all: Text[] = []
    while (texts.nextNode()) all.push(texts.currentNode as Text)
    const start = all.map(({ data }) => data).join('').indexOf(asked)
    const at = (offset: number, last: boolean): [Text, number] => {
      for (const text of all) {
        if (offset < text.length || (last && offset === text.length)) return [text, offset]
        offset -= text.length
      }
      throw new Error('Not in this paragraph')
    }
    const range = document.createRange()
    range.setStart(...at(start, false))
    range.setEnd(...at(start + asked.length, true))
    getSelection()!.removeAllRanges()
    getSelection()!.addRange(range)
  }, words)
  await page.waitForTimeout(150)
}

/** Types over what is selected. Arabic goes in as an input method puts it in. */
export async function typeWords(page: Page, words: string): Promise<void> {
  if (/[\u0600-\u06ff]/.test(words)) await page.keyboard.insertText(words)
  else await page.keyboard.type(words, { delay: 12 })
}

export async function expectTold(page: Page, words: string, place: string): Promise<void> {
  await expect(lineOnPage(page)).toHaveText(words)
  await expect(stepsOf(page)).toHaveText(place)
}

/** What is on the page, less what stands under its lines. */
export const linesOnPage = (paragraphs: Locator) => paragraphs.evaluateAll((all) => all.map((one) => (one as HTMLElement).innerText))
