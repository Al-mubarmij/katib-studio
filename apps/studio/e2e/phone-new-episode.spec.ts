/**
 * STARTING AN EPISODE ON A PHONE (P-1d, ADR 0238, drawing 12): the project's create button, an
 * idea's row in Properties and its own menu, and what an episode is told when its template
 * changes. The desk's half is `new-episode.spec.ts`; the show is `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { documentBar, openDocumentMore } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, longPress, PHONE_SIZES } from './phoneHelpers'
import { LANGUAGES, SHOW, STANDING, standingDocuments, writeSeason, type ShowLanguage } from './podcastSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const project = (page: Page) => page.locator('.phone-project-screen')
const headings = (page: Page) => page.locator('.ProseMirror .pc-section h2 .pc-heading-text')
const words = (page: Page, at: number) => page.locator('.ProseMirror .pc-section').nth(at).locator('p').first()
const fact = (page: Page, name: string) => page.locator('.phone-properties .phone-item').filter({ has: page.getByText(name, { exact: true }) })
const openShow = async (page: Page, language: ShowLanguage) => {
  await writeSeason(page, language, standingDocuments(language))
  await page.getByText(SHOW[language].show, { exact: true }).first().tap()
  await expect(project(page)).toContainText('All episodes')
}
const add = async (page: Page) => {
  await project(page).getByRole('button', { name: 'Add', exact: true }).tap()
  return page.getByRole('menu', { name: 'Add' })
}
/** How many screens, sheets and menus the browser's Back has to close (`historyStack.ts`): the
 *  show's screen, and a document's over it. */
const ON_A_DOCUMENT = 2
const screensDeep = (page: Page) => page.evaluate(() => (history.state as { katibStack: number }).katibStack)
/** Back from a page just made, once the cursor is in it: that is the last of its opening. */
const backFromNew = async (page: Page) => {
  await expect(page.locator('.ProseMirror')).toBeFocused()
  await page.goBack()
}
/** A tap on the first words of a part, where its line starts. Beside a short line is
 *  `phone-tap-beside-a-line.spec.ts`'s. */
const tapWords = async (page: Page, at: number) => {
  const line = words(page, at)
  const arabic = await line.evaluate((el) => getComputedStyle(el).direction === 'rtl')
  const { width, height } = (await line.boundingBox())!
  await line.tap({ position: { x: arabic ? width - 30 : 30, y: height / 2 } })
}
const properties = async (page: Page) => {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  await expect(page.locator('.phone-properties')).toBeVisible()
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = SHOW[language]
      const s = STANDING[language]
      const [intro, , , pause, outro] = w.parts

      test(`${language}: the create button starts an episode and an idea`, async ({ page }) => {
        await openShow(page, language)
        const menu = await add(page)
        await expect(menu.getByRole('menuitem').first()).toHaveText('New episode')
        await expect(menu.getByRole('menuitem').nth(1)).toHaveText('New idea')
        await expect(menu.getByRole('menuitem', { name: /^Add an? .* episode$/ })).toHaveCount(0)
        await expectInsideWindow(page)
        await shot(page, `${language}-${size.width}-add`)
        await menu.getByRole('menuitem', { name: 'New episode' }).tap()
        await page.getByRole('menuitem', { name: 'Interview', exact: true }).tap()
        await expect(headings(page)).toHaveText([intro, '', '', pause, outro])
        await expect(words(page, 0)).toHaveText(s.intro)
        await expectNoSidewaysScroll(page, 'a new episode')
        await shot(page, `${language}-${size.width}-a-new-interview`)
        await backFromNew(page)
        await expect(project(page)).toContainText('13')
        await (await add(page)).getByRole('menuitem', { name: 'New idea' }).tap()
        await expect(headings(page)).toHaveText([...w.ideas, ''])
      })

      test(`${language}: an idea becomes an episode, and names it`, async ({ page }) => {
        await openShow(page, language)
        await project(page).getByText('Ideas', { exact: true }).first().tap()
        await expect(headings(page)).toHaveText([...w.ideas])
        await tapWords(page, 0)
        await properties(page)
        await fact(page, 'Episode').tap()
        await shot(page, `${language}-${size.width}-start-episode`)
        await page.locator('.phone-properties').getByText('Interview', { exact: true }).tap()
        await expect(headings(page)).toHaveText([intro, '', '', pause, outro])
        await expect(words(page, 1)).toHaveText(s.idea)
        // Properties was the idea's: it is gone with its place in the browser's history, and one
        // Back goes to the show.
        await expect(page.locator('.phone-properties')).toHaveCount(0)
        await expect.poll(() => screensDeep(page)).toBe(ON_A_DOCUMENT)
        await page.goBack()
        await project(page).getByText('Ideas', { exact: true }).first().tap()
        await expect(headings(page)).toHaveText([...w.ideas])
        await tapWords(page, 0)
        await properties(page)
        await expect(fact(page, 'Episode')).toContainText(`9 · ${w.ideas[0]}`)
        await shot(page, `${language}-${size.width}-an-idea-with-its-episode`)
        await fact(page, 'Episode').tap()
        await expect(words(page, 1)).toHaveText(s.idea)
      })

      test(`${language}: a part its template has changed since`, async ({ page }) => {
        const documents = standingDocuments(language)
        const from = documents.find(({ id }) => id === 'template')!
        const last = documents.at(-1)!
        // An episode that took its intro when the template still said the first half of it.
        const then = s.intro.slice(0, 20)
        documents[documents.length - 1] = {
          ...last,
          sections: [{ id: 'taken', role: 'intro', title: intro, body: then }],
          sectionLinks: { taken: { sourceSectionId: from.sections[0]!.id, sourceTitle: intro, sourceText: then, linkedAt: last.createdAt } },
          ancestry: { kind: 'derived', sourceDocumentId: from.id, sourceTitle: from.title, derivedAt: last.createdAt },
        }
        await writeSeason(page, language, documents)
        await page.getByText(w.show, { exact: true }).first().tap()
        await project(page).getByText('All episodes', { exact: true }).tap()
        await page.locator('.phone-instrument .phone-item').last().tap()
        await words(page, 0).tap()
        await properties(page)
        const row = page.locator('.phone-properties').getByText('Changed in the template', { exact: true })
        await row.scrollIntoViewIfNeeded()
        await row.tap()
        await expect(page.locator('.ep-phone__words')).toHaveText([then, s.intro])
        await shot(page, `${language}-${size.width}-a-part-the-template-changed`)
        await page.getByText('Use the template’s current text', { exact: true }).tap()
        await expect(words(page, 0)).toHaveText(s.intro)
        await expect(row).toHaveCount(0)
      })
    }

    test('an idea\'s own menu starts it, and "The episode" keeps its place', async ({ page }) => {
      await openShow(page, 'en')
      await project(page).getByText('Ideas', { exact: true }).first().tap()
      await documentBar(page).getByRole('button', { name: 'Outline' }).tap()
      await longPress(page, page.locator('.phone-outline__title').first())
      await page.getByRole('menuitem', { name: 'Start episode' }).tap()
      await page.getByRole('menuitem', { name: 'Solo', exact: true }).tap()
      await expect(headings(page)).toHaveText(['Intro', '', 'Break', 'Outro'])
      await expect.poll(() => screensDeep(page)).toBe(ON_A_DOCUMENT)
      await backFromNew(page)
      await project(page).getByText('Episode template', { exact: true }).tap()
      await expect(headings(page).nth(1)).toHaveText('The episode')
      await expect(page.locator('.ep-place')).toHaveAttribute('contenteditable', 'false')
      await shot(page, `en-${size.width}-the-template`)
    })
  })
