/**
 * Words in two languages, and the way they are drawn (ADR 0243 point 6), for the desk's walk
 * (`mixedDirectionShown.spec.ts`) and the phone's (`phone-mixed-direction-shown.spec.ts`). Not a `.spec` file.
 */
import { expect, type Browser, type BrowserContextOptions, type Locator, type Page } from '@playwright/test'
import { CASE, comeIn, day, question, sharedCase, type Case } from './askHelpers'
import type { StandInPerson } from './shareStandIn'

export interface Remark {
  words: string
  /** The language it opens in, and the first word of the one it is written in: they stand on one line. */
  lead: string
  next: string
  runs: 'ltr' | 'rtl'
}
export const ENGLISH: Remark = { words: '«طازة كل يوم» is wrong twice. We roast once a week, and nobody here says it like that.', lead: 'طازة', next: 'is', runs: 'ltr' }
export const ARABIC: Remark = { words: 'Instagram ما يحتاج كل هذا الكلام، سطر واحد يكفي، والباقي نقوله في البريد.', lead: 'Instagram', next: 'ما', runs: 'rtl' }
export const REMARKS = [ENGLISH, ARABIC]

const w = CASE.en

/** Reem asks Lina two things on one page, one remark in each language. */
export const twoRemarks = (baseURL: string | undefined): Promise<Case> =>
  sharedCase(baseURL, 'en', {
    change: ({ page }, { reem, lina }) => {
      const asks = { author: { id: reem.id, name: w.reem }, for: { id: lina.id, name: w.lina } }
      page.comments = [question(page, 0, w.headline, { ...asks, body: ENGLISH.words, by: day(1) }), question(page, 1, w.price, { ...asks, body: ARABIC.words, by: day(2) })]
    },
  })

export const inTheStudio = (browser: Browser, all: Case, who: StandInPerson, use?: BrowserContextOptions): Promise<Page> => comeIn(browser, all, who, 'en', use)

/** The way a remark is drawn, read from the boxes of its words, and how far its first line begins from its side. */
export const drawn = (holder: Locator, { words, lead, next }: Remark) =>
  holder.evaluate(
    (element, { words, lead, next }) => {
      const nodes: [Node, number][] = []
      let said = ''
      const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        nodes.push([node, said.length])
        said += node.textContent
      }
      const start = said.indexOf(words.slice(0, 40))
      if (start < 0) return `not here: ${said.slice(0, 120)}`
      const box = (from: number, to: number) => {
        const at = (place: number, end: boolean): [Node, number] => {
          const [node, first] = nodes.findLast(([, first]) => (end ? first < place : first <= place))!
          return [node, place - first]
        }
        const range = document.createRange()
        range.setStart(...at(from, false))
        range.setEnd(...at(to, true))
        return range
      }
      const one = (word: string) => {
        const from = said.indexOf(word, start)
        return box(from, from + word.length).getBoundingClientRect()
      }
      const [first, second] = [one(lead), one(next)]
      if (Math.abs(first.top - second.top) > first.height / 2) return 'on two lines'
      const runs = first.left < second.left ? 'ltr' : 'rtl'
      const whole = box(start, start + words.length).commonAncestorContainer
      const block = whole instanceof Element ? whole : whole.parentElement!
      // Inside a line of the studio's own, it only has its order.
      if (getComputedStyle(block).display.startsWith('inline')) return runs
      // The first line begins at its own side of the block. (What does not fit is cut at the other end.)
      const line = [...box(start, start + words.length).getClientRects()].filter(({ width, top, bottom }) => width > 0 && top < first.bottom && bottom > first.top)
      const [inside, { paddingLeft, paddingRight }] = [block.getBoundingClientRect(), getComputedStyle(block)]
      const gap = runs === 'ltr' ? Math.min(...line.map(({ left }) => left)) - inside.left - parseFloat(paddingLeft) : inside.right - parseFloat(paddingRight) - Math.max(...line.map(({ right }) => right))
      return gap < 4 ? runs : `${runs}, ${Math.round(gap)} from its side`
    },
    { words, lead, next },
  )

/** Each remark runs the way it is mostly written, from the side that language begins on. */
export async function expectEachItsOwnWay(holder: (remark: Remark) => Locator, where: string, remarks: readonly Remark[] = REMARKS): Promise<void> {
  for (const remark of remarks) {
    const one = holder(remark)
    await expect(one).toBeVisible()
    await expect.soft.poll(() => drawn(one, remark), { message: `${where}: ${remark.words}`, timeout: 3000 }).toBe(remark.runs)
  }
}

/** A field keeps to its first letter while it is typed in, so the line does not turn over at the word that makes the other language the longer. */
export async function typeWithoutTurning(field: Locator, { words, runs }: Remark): Promise<void> {
  const way = () => field.evaluate((one) => (one.matches(':dir(rtl)') ? 'rtl' : 'ltr'))
  const begun = words.search(/ (is|ما)/) + 1
  await field.pressSequentially(words.slice(0, begun))
  const first = await way()
  expect(first).not.toBe(runs)
  await field.pressSequentially(words.slice(begun))
  expect(await way()).toBe(first)
  await expect(field).toHaveValue(words)
}
