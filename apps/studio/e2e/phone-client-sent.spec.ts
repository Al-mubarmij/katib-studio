/**
 * WHAT THE CLIENT SENT, ON A PHONE (C9-3, ADR 0259 point 4; jobs 5, 6 and 61): the reviews are a list of
 * rows, narrowed and sorted from a sheet, each opening whole; a call plays at the screen's foot while its
 * words are read. Both were kept before the studio read either. The desk's walk is `clientSent.spec.ts`.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { picture, putCampaign, putKeptBefore, SENT, SENT_LANGUAGES, workbook } from './clientSent'
import { linksOf, materialsOf, stored } from './oldMaterialsHelpers'
import { openDocumentMore } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, expectTargets, openProjectByTouch, openProjectRow, PHONE_SIZES, toProjectScreen } from './phoneHelpers'

const violations = async (page: Page) => {
  await page.waitForTimeout(350)
  return (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html} ${nodes[0]?.failureSummary}`)
}
const whole = async (page: Page, what: string) => {
  await expectInsideWindow(page)
  await expectNoSidewaysScroll(page, what)
  expect(await violations(page), what).toEqual([])
}
const writing = (page: Page) => page.locator('.ProseMirror').first()
const material = (page: Page) => page.locator('.phone-material')
const listed = (page: Page, name: string) => page.locator('.phone-items .phone-item', { hasText: name })

/** From a material's page, over the list it was opened from, to the project's screen. */
async function leave(page: Page): Promise<void> {
  await material(page).getByRole('button', { name: 'Back to Materials' }).tap()
  await page.getByRole('button', { name: /^Back to “/ }).last().tap()
  await expect(page.getByRole('button', { name: 'Back to the Library' }).first()).toBeVisible()
}

/** These words of the page selected, as a held finger and its handles leave them. */
async function select(page: Page, scope: string, words: string): Promise<void> {
  const take = ([scope, words]: readonly [string, string]) => {
    if (getSelection()?.toString() === words) return words
    const root = document.querySelector(scope)!
    const from = root.textContent.indexOf(words)
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    let before = 0
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent!.length
      if (from >= before && from < before + length) range.setStart(node, from - before)
      if (from + words.length > before && from + words.length <= before + length) range.setEnd(node, from + words.length - before)
      before += length
    }
    getSelection()!.setBaseAndExtent(range.startContainer, range.startOffset, range.endContainer, range.endOffset)
    return ''
  }
  await expect.poll(() => page.evaluate(take, [scope, words] as const), { intervals: [100, 250, 500] }).toBe(words)
  await page.waitForTimeout(250)
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of SENT_LANGUAGES) {
      const w = SENT[language]
      const shot = (page: Page, name: string) => (size.width === 375 ? picture(page, `${language}-${name}`) : Promise.resolve())
      test(`${language}: the reviews, a row at a time`, async ({ page }) => {
        test.setTimeout(120_000)
        await putKeptBefore(page, language)
        await openProjectByTouch(page, w.project)
        await toProjectScreen(page)
        await openProjectRow(page, 'Materials')
        await listed(page, w.reviews).locator('.phone-item__main').tap()
        const count = material(page).locator('.phone-table__count')
        await expect(count).toHaveText('214 rows')
        const rows = material(page).locator('.phone-table__row')
        await expect(rows.first()).toContainText(w.fresh)
        await shot(page, '1-the-reviews')
        await whole(page, 'the rows')

        await material(page).getByRole('button', { name: 'Filter and sort' }).tap()
        const sheet = page.getByRole('dialog', { name: 'Filter and sort' })
        await expect(sheet).toBeVisible()
        await shot(page, '2-filter-and-sort')
        await sheet.locator('.phone-item__main, .phone-row', { hasText: w.columns[2] }).first().tap()
        const values = page.getByRole('dialog', { name: w.columns[2] })
        for (const star of w.stars.slice(0, 2)) await values.getByRole('listitem').filter({ hasText: new RegExp(`^${star}`) }).tap()
        await expect(values.getByRole('listitem').filter({ hasText: new RegExp(`^${w.stars[0]}`) })).toContainText('19')
        await shot(page, '3-one-and-two-stars')
        await expectTargets(values)
        await whole(page, 'the values')
        await values.getByRole('button', { name: 'Back to Filter and sort' }).tap()
        await expect(sheet).toContainText(w.stars.slice(0, 2).join(', '))
        await sheet.getByRole('button', { name: 'Close' }).tap()
        await expect(count).toHaveText('31 of 214 rows')
        await shot(page, '4-31-of-214')

        // A row whole, the next one, and back to the list where it was left.
        await rows.nth(1).locator('.phone-item__main').tap()
        await expect(material(page).locator('.phone-table__fields dt')).toHaveText([...w.columns])
        await expect(count).toHaveText('2 of 31')
        await shot(page, '5-a-review-whole')
        await whole(page, 'a row')
        await material(page).getByRole('button', { name: 'Next row' }).tap()
        await expect(count).toHaveText('3 of 31')
        await page.goBack()
        await expect(count).toHaveText('31 of 214 rows')

        // Rana's, found from the project: her row opens at the word.
        await leave(page)
        await openProjectRow(page, w.page)
        await expect(writing(page)).toContainText(w.hero)
        await toProjectScreen(page)
        await page.locator('.phone-bar').first().getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menuitem', { name: 'Find in project', exact: true }).tap()
        const field = page.getByRole('searchbox', { name: 'Find' }).or(page.getByRole('textbox', { name: 'Find' })).first()
        await field.fill(w.find)
        await field.press('Enter')
        await page.getByRole('region', { name: 'Materials', exact: true }).locator('.phone-item__main').first().tap()
        await expect(material(page).locator('.mr-page__found')).toHaveText(w.find)
        await expect(material(page).locator('.phone-table__fields')).toContainText(w.ranaName)
        await expect(count).toHaveText(/ of 214$/)
        await select(page, '.phone-material .phone-table__fields', w.ranaSaid)
        await shot(page, '6-her-words')
        await page.locator('.phone-docked:visible').last().getByRole('button', { name: 'Insert into the writing' }).tap()
        await expect(writing(page).locator('.pc-source-passage')).toHaveText(w.ranaSaid)
        const save = page.getByRole('button', { name: 'Save', exact: true })
        if (await save.count()) await save.first().tap()
        await expect.poll(async () => { const now = await stored(page); return linksOf(now.documents, materialsOf(now)) }).toEqual([expect.stringContaining(`“${w.ranaSaid}” in “${w.ranaSaid}” · attached attached`)])
        // What the file holds is kept with the material now, and no filter with it.
        const kept = materialsOf(await stored(page)).find(({ id }) => id === 'reviews')!
        expect([kept.file!.table, kept.body.split('\n').length]).toEqual([0, 215])
      })

      test(`${language}: the call, at the foot`, async ({ page }) => {
        test.setTimeout(120_000)
        await putKeptBefore(page, language)
        await openProjectByTouch(page, w.project)
        await toProjectScreen(page)
        await openProjectRow(page, w.page)
        await expect(writing(page)).toContainText(w.hero)
        await toProjectScreen(page)
        await openProjectRow(page, 'Materials')
        await listed(page, w.call).locator('.phone-item__main').tap()
        const player = page.getByRole('group', { name: 'Recording' })
        await expect(player).toBeVisible()
        await expect(player.locator('.mr-player__time').last()).toHaveText(/25:0[67]/)
        await material(page).locator('.mr-time').nth(1).tap()
        await expect(player.getByRole('button', { name: 'Pause' })).toBeVisible()
        await expect(player.locator('.mr-player__time').first()).toHaveText(/14:2\d/)
        await expect(material(page).locator('.mr-spoken')).toContainText(w.said)
        await shot(page, '7-the-call')
        await expectTargets(player)
        await whole(page, 'the call')
        // Her words go to the page, and are heard from their row in Properties.
        await select(page, '.phone-material .mr-page', w.said)
        await shot(page, '8-her-sentence-in-hand')
        await page.locator('.phone-docked:visible').last().getByRole('button', { name: 'Insert into the writing' }).tap()
        await expect(writing(page).locator('.pc-source-passage')).toHaveText(w.said)
        // On its list, its length; and the sound ends when its page is left.
        await material(page).getByRole('button', { name: 'Back to Materials' }).tap()
        await expect(listed(page, w.call).locator('.phone-item__line2')).toContainText(/25:0[67]/)
        await shot(page, '9-its-length')
        await expect.poll(async () => materialsOf(await stored(page)).find(({ id }) => id === 'call')!.file!.seconds).toBeCloseTo(1507, 0)
        await page.getByRole('button', { name: /^Back to “/ }).last().tap()
        await openProjectRow(page, w.page)
        await writing(page).locator('.pc-source-passage').tap()
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
        const sheet = page.locator('.phone-properties')
        await sheet.getByRole('button', { name: 'Drag handle' }).tap()
        await sheet.locator('.phone-item', { hasText: w.said }).first().locator('.phone-item__main').tap()
        await expect(sheet.getByRole('button', { name: 'Play from 14:20' })).toBeVisible()
        await shot(page, '10-heard-from-the-writing')
        await sheet.getByRole('button', { name: 'Play from 14:20' }).tap()
        await expect(player.getByRole('button', { name: 'Pause' })).toBeVisible()
        await expect(player.locator('.mr-player__time').first()).toHaveText(/14:2\d/)
        await shot(page, '11-played-beside-the-writing')
        await whole(page, 'played beside the writing')
      })
    }
  })

test('a thousand rows, and an Arabic digit where one stands', async ({ page, browserName }) => {
  await putCampaign(page, 'en')
  await openProjectByTouch(page, SENT.en.project)
  await toProjectScreen(page)
  await openProjectRow(page, 'Materials')
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Add a material' }).tap()
  await page.getByRole('menuitem', { name: 'From a file…' }).tap()
  await (await chooser).setFiles({ name: 'many.xlsx', mimeType: '', buffer: workbook([['Date', 'Stars', 'Review'], ...Array.from({ length: 1000 }, (_, at) => [`day ${at % 90}`, (at % 5) + 1, `The coffee was good and it came on the day they said it would come. ${at}`])]) })
  await expect(page.locator('.phone-table__count')).toHaveText('1,000 rows')
  const longest = await page.evaluate(async () => {
    let last = performance.now()
    let most = 0
    for (let at = 0; at < 60; at += 1) {
      document.scrollingElement!.scrollTop += 700
      await new Promise(requestAnimationFrame)
      most = Math.max(most, performance.now() - last)
      last = performance.now()
    }
    return Math.round(most)
  })
  console.log(`${browserName} phone 1000: longest frame ${longest} ms`)
})
