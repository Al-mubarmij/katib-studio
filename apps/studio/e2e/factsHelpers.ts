/** The acts of the walks of facts (`facts.spec.ts`, `phone-facts.spec.ts`, `tablet-facts.spec.ts`). Not a `.spec` file. */
import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { factsCampaign, SAID, type FactsSeed, type Language } from './factsSeed'
import { openLibrary, reloadInLibrary } from './library'
import { putRecord } from './libraryLoadHelpers'

export async function openFacts(page: Page, language: Language, seed: FactsSeed = {}): Promise<void> {
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = factsCampaign(language, seed)
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
  await page.getByRole('button', { name: `Open ${SAID[language].project}` }).first().click()
}

export const root = (page: Page, name: string): Locator => page.getByRole('treeitem', { name, exact: true }).or(page.getByRole('treeitem', { name: new RegExp(`^${name}( |$)`) })).first()
export const inspector = (page: Page): Locator => page.getByRole('complementary', { name: 'Properties' })
export const card = (page: Page, name: string): Locator => inspector(page).getByRole('region', { name, exact: true })
export const main = (page: Page): Locator => page.locator('.fc-view')
export const places = (page: Page, name: RegExp): Locator => main(page).getByRole('region', { name })
export const notice = (page: Page, text: string | RegExp): Locator => page.getByText(text).filter({ visible: true }).first()

/** These words of the page, or of a source, selected as a drag leaves them. */
export async function select(page: Page, within: Locator, words: string): Promise<void> {
  await expect(async () => {
    await within.getByText(words).first().click()
    await page.waitForTimeout(80)
    await within.first().evaluate((element, wanted) => {
      const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        const at = node.textContent!.indexOf(wanted)
        if (at < 0) continue
        const range = document.createRange()
        range.setStart(node, at)
        range.setEnd(node, at + wanted.length)
        getSelection()!.removeAllRanges()
        getSelection()!.addRange(range)
        return
      }
      throw new Error(`not on the page: ${wanted}`)
    }, words)
    await page.waitForTimeout(80)
    expect(await page.evaluate(() => getSelection()!.toString())).toBe(words)
  }).toPass()
}

export async function menu(page: Page, ...path: string[]): Promise<void> {
  for (const [at, name] of path.entries()) await page.getByRole('menuitem', { name, exact: at !== 0 || undefined }).first().click()
}

export async function noViolations(page: Page, within: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).include(within).analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([])
}

/** A row of the tree by its title. */
/** By its words: a number in an Arabic title has a box of its own (ADR 0243 point 3), and the name computed from it has a space at each side. */
export const tree = (page: Page, title: string): Locator =>
  page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) })
/** A fact in the list, by its name. */
export const factButton = (page: Page, name: string): Locator => page.locator('.fc-fact, .fc-view button').filter({ has: page.locator('.fc-fact__name').getByText(name, { exact: true }) }).first()

/** Words of a source, kept as a fact where they are read. */
export async function keepPassage(page: Page, material: string, words: string): Promise<void> {
  const row = tree(page, material)
  if (!(await row.isVisible())) {
    await root(page, 'Materials').focus()
    await page.keyboard.press('ArrowRight')
  }
  await row.click()
  await select(page, page.locator('[id$="-body"]').filter({ visible: true }), words)
  await page.locator('.mr-selection-acts').getByRole('button', { name: 'Keep as a fact' }).click()
}

/** The words of every page as this browser keeps them, by the page's id. */
export const storedDocuments = (page: Page): Promise<Record<string, string>> =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const opening = indexedDB.open('katib-studio')
        opening.onerror = () => reject(opening.error ?? new Error('no store'))
        opening.onsuccess = () => {
          const all = opening.result.transaction('documents').objectStore('documents').getAll()
          all.onsuccess = () => {
            opening.result.close()
            resolve(Object.fromEntries((all.result as { id: string; sections: { body: string }[] }[]).map((doc) => [doc.id, doc.sections.map(({ body }) => body).join('\n')])))
          }
        }
      }),
  )

/** Arabic that is drawn from the left: WebKit gives a list's rows the left edge, whatever stands in them. */
const fromTheLeft = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')].flatMap((one) => {
      const words = [...one.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!.trim()).join(' ')
      const { direction, textAlign } = getComputedStyle(one)
      return /[\u0620-\u064a]/.test(words) && direction === 'rtl' && textAlign.endsWith('left') && one.checkVisibility() ? [`${one.className}: ${words}`] : []
    }),
  )
/** The screen as it stands. `NO_PICTURES=1` walks with none taken: a picture sets the theme again and waits,
 *  which mends what a writer would see broken. */
export async function look(page: Page, name: string, themes: readonly string[] = ['ink', 'paper']): Promise<void> {
  expect(await fromTheLeft(page)).toEqual([])
  if (!process.env.NO_PICTURES) await shot(page, name, themes, 'C9-6')
}
/** Which edge of `box` each of these texts stands at, in the order they are in: Arabic at its right, English at its left. */
export const edgesIn = (box: Locator, texts: string): Promise<(string | null)[]> =>
  box.evaluate((element, selector) => {
    const of = element.getBoundingClientRect()
    return [...element.querySelectorAll(selector)].map((one) => {
      const range = document.createRange()
      range.selectNodeContents(one)
      const { left, right } = range.getBoundingClientRect()
      return Math.abs(left - of.left) < 2 ? 'left' : Math.abs(right - of.right) < 2 ? 'right' : null
    })
  }, texts)
