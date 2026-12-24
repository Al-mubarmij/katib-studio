/**
 * One script in both languages, for the prompter's type (VD-10, ADR 0257): Arabic sections with
 * full diacritics, English sections, a line of each that holds a word of the other, and a line
 * with no letters. And what a line on the prompter really wears.
 */
import type { Locator, Page } from '@playwright/test'

export const NASKH = 'Noto Naskh Arabic'
export const NEWSREADER = 'Newsreader'
export const PLEX = 'IBM Plex Sans Arabic'

export const ARABIC_WITH_LATIN = 'عادت وكالة NASA إلى القمر سنة 2024 مع شركة Blue Origin.'
export const ENGLISH_WITH_ARABIC = 'People here call it سوقُ الخُضار, and they mean it.'
export const VOCALISED = 'إِنَّ اللُّغَةَ العَرَبِيَّةَ لُغَةٌ غَنِيَّةٌ، وَتَشْكِيلُهَا يُعِينُ القَارِئَ عَلَى نُطْقِهَا نُطْقًا صَحِيحًا.'

export const SECTIONS = [
  { title: 'الباب', body: `${VOCALISED}\n\n${ARABIC_WITH_LATIN}\n\n1986.` },
  { title: 'The gate', body: `The market opens before dawn.\n\n${ENGLISH_WITH_ARABIC}` },
  { title: 'الطريق', body: 'عند الظهر يخلو الطريق.' },
] as const

const AR = 'يفتح السوق قبل الفجر ولا أحد هنا مستعجل بعد.'
const EN = 'The old market opens before dawn with no hurry.'
/** Equal words in each language (nine to a sentence), long enough to scroll and to time. */
export const LONG = [
  { title: 'الأول', body: Array.from({ length: 24 }, () => AR).join(' ') },
  { title: 'Second', body: Array.from({ length: 24 }, () => EN).join(' ') },
] as const

/** The same, half as long: every frame of it is run. */
export const PACED = LONG.map(({ title, body }) => ({ title, body: body.slice(0, (body.length + 1) / 2).trim() }))

export interface Worn {
  size: number
  lineHeight: number
  /** The first family asked for, with the variable resolved. */
  family: string
}

export const worn = (locator: Locator): Promise<Worn> =>
  locator.evaluate((el) => {
    const style = getComputedStyle(el)
    return {
      size: Math.round(parseFloat(style.fontSize)),
      lineHeight: parseFloat(style.lineHeight) / parseFloat(style.fontSize),
      family: style.fontFamily.split(',')[0]!.replace(/["']/g, ''),
    }
  })

export const lineWith = (page: Page, words: string): Locator => page.locator('.tp-line').filter({ hasText: words })

/** The innermost element that holds exactly these words. */
export const runOf = (line: Locator, words: string): Locator => line.locator('span').filter({ hasText: new RegExp(`^${words}$`) }).last()

/** The line the reading line falls on, and how far through it. */
export const placeOf = (page: Page): Promise<{ text: string; index: number; part: number; scrollTop: number }> =>
  page.locator('.tp-scroll').evaluate((scroller) => {
    const box = scroller.getBoundingClientRect()
    const y = box.top + box.height * 0.4
    const lines = [...scroller.querySelectorAll('.tp-line')]
    const index = Math.max(0, lines.findLastIndex((line) => line.getBoundingClientRect().top <= y))
    const at = lines[index]!.getBoundingClientRect()
    return { text: lines[index]!.textContent ?? '', index, part: (y - at.top) / at.height, scrollTop: scroller.scrollTop }
  })

/** Seconds shown by "~00:12 elapsed · ~01:20 left". */
export const clockOf = async (clock: Locator): Promise<{ elapsed: number; left: number }> => {
  const [elapsed, left] = [...(await clock.innerText()).matchAll(/(\d+):(\d\d)/g)].map(([, m, s]) => Number(m) * 60 + Number(s))
  return { elapsed: elapsed!, left: left! }
}
