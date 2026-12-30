/** The Campaign's tutorial, opened where a writer opens it, for its three walks. Not a `.spec` file. */
import { expect, type Locator, type Page } from '@playwright/test'
import { shot as inBothThemes } from './approveHelpers'

/** A Wednesday whose opening is Sunday 14 March, so what the walks read stands still. */
export const BORN = new Date('2027-03-10T09:00:00.000Z')
export const OPEN = 'Open the Campaign tutorial project'
export const PROJECT = 'Rawa opens in Riyadh'
/** What Lina said yes to, and what stands there since. */
export const ROAST_DAY = { was: 'نحمّصها الأربعاء، وعلى الكيس تاريخ تحميصه بخط اليد.', now: 'قهوتك محمّصة هذا الأسبوع دائمًا، وعلى الكيس تاريخ تحميصه بخط اليد.' }
export const CHANGED = ['صفحة الافتتاح', 'Opening page', 'نصوص الدفع']
export const ASKED = ['what does the second box cost', 'This one needs your yes again', 'A cupboard seen from the inside']

export const writing = (page: Page): Locator => page.locator('.ProseMirror').first()

/** Words of the page written over, as a writer does: selected, through any mark in them, and typed. */
export async function writeOver(page: Page, was: string, now: string): Promise<void> {
  const line = writing(page).locator('p').filter({ hasText: was }).first()
  await line.scrollIntoViewIfNeeded()
  await line.click({ position: { x: 12, y: 12 } })
  await expect(async () => {
    await line.evaluate((element, words) => {
      const nodes: [Node, number][] = []
      let said = ''
      const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        nodes.push([node, said.length])
        said += node.textContent
      }
      const at = (place: number): [Node, number] => {
        const [node, from] = nodes.findLast(([, start]) => start <= place)!
        return [node, place - from]
      }
      const start = said.indexOf(words)
      getSelection()!.setBaseAndExtent(...at(start), ...at(start + words.length))
    }, was)
    await page.waitForTimeout(150)
    expect(await page.evaluate(() => getSelection()!.toString())).toBe(was)
  }).toPass()
  await page.keyboard.insertText(now)
  await expect(writing(page)).toContainText(now)
}

/** What this browser keeps of the project's pages: how many, and the words of all of them. */
export const kept = (page: Page): Promise<{ pages: number; words: string }> =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const opening = indexedDB.open('katib-studio')
        opening.onerror = () => reject(opening.error ?? new Error('no store'))
        opening.onsuccess = () => {
          const all = opening.result.transaction('documents').objectStore('documents').getAll()
          all.onsuccess = () => {
            opening.result.close()
            resolve({ pages: all.result.length, words: JSON.stringify((all.result as { sections: unknown }[]).map(({ sections }) => sections)) })
          }
        }
      }),
  )

export const shot = async (page: Page, name: string): Promise<void> => {
  if (process.env.SHOTS) await inBothThemes(page, name, ['ink', 'paper'], 'C9-tutorial')
}
