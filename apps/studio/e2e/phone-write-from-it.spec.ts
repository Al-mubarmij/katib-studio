/**
 * WRITE FROM IT ON A PHONE (ADR 0261): the sheet, its language, the piece it opens, and the sentence
 * that a tap follows to the count; and a copy of the count in another project. The desk's half, with the
 * folder and the copies, is `write-from-it.spec.ts`.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { CAME, COUNT, countedShort, LANGUAGES, shot, SHORT, storedDocuments, writeFromIt } from './countSeed'
import { expectNoSidewaysScroll, expectRows, expectTargets, makeProjectByTouch } from './phoneHelpers'
import { openLibrary } from './library'

const violations = async (page: Page, of: string) =>
  (await new AxeBuilder({ page }).include(of).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)

for (const [width, height] of [[375, 812], [320, 568]] as const)
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const s = SHORT[language]
      const at = `${language}-${width}`

      test(`${language}: a count becomes a video by the thumb`, async ({ page }) => {
        test.setTimeout(120_000)
        page.setDefaultTimeout(15_000)
        await openLibrary(page)
        await makeProjectByTouch(page, 'Count it yourself', language === 'ar' ? 'Arabic' : 'English')
        await countedShort(page, language)
        await page.getByRole('textbox', { name: s.write }).fill(s.sentence)
        await page.evaluate(() => (document.activeElement as HTMLElement).blur())
        await expectTargets(page.locator('.count-foot'))
        await expectNoSidewaysScroll(page, 'the end')
        await shot(page, `${at}-21-the-foot`)

        await writeFromIt(page, language).tap()
        const sheet = page.getByRole('dialog', { name: 'Write from it' })
        await expect(sheet.getByRole('radio')).toHaveCount(3)
        await page.waitForTimeout(500)
        await expectRows(sheet.locator('.phone-item'))
        await expectNoSidewaysScroll(page, 'the sheet')
        await shot(page, `${at}-22-write-from-it`)
        expect(await violations(page, '[role="dialog"]')).toEqual([])
        // The language is a page of the sheet, with the way back.
        await sheet.getByRole('button', { name: /^Language/ }).tap()
        const languages = page.getByRole('dialog', { name: 'Language' })
        await expect(languages.getByRole('radio', { name: language === 'ar' ? 'Arabic' : 'English', exact: true })).toBeChecked()
        await languages.getByRole('button', { name: /Back/ }).tap()
        await sheet.getByRole('button', { name: 'Create' }).tap()

        const sentence = page.locator('.ProseMirror .pc-source-passage')
        await expect(sentence).toHaveText(s.sentence)
        await expect(sheet).toHaveCount(0)
        await expectNoSidewaysScroll(page, 'the script')
        await page.waitForTimeout(400)
        await shot(page, `${at}-23-the-script`)
        // The way from a sentence to its source, on a phone: a tap in it, and the first of the bar's Insert.
        await sentence.tap()
        await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
        const source = page.getByRole('menuitem').first()
        await expect(source).toContainText(CAME[language])
        await source.tap()
        const number = page.locator('.proof--number')
        await expect(number).toContainText(CAME[language])
        await expectNoSidewaysScroll(page, 'the count beside it')
        await page.waitForTimeout(400)
        await shot(page, `${at}-24-what-it-rests-on`)
        await expect(page.locator('.proof--example')).toHaveCount(5)
        expect(await violations(page, '.mr-page')).toEqual([])
        await page.goBack()
        await expect(sentence).toBeVisible()
      })
    }
  })

test.describe('to another project', () => {
  test.use({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' })
  test('a copy of the count goes there', async ({ page }) => {
    test.setTimeout(120_000)
    page.setDefaultTimeout(15_000)
    const w = COUNT.en
    await openLibrary(page)
    await makeProjectByTouch(page, 'Campaign', 'English')
    await expect.poll(async () => (await storedDocuments(page)).length).toBeGreaterThan(0)
    await openLibrary(page)
    await expect(page.getByText('Campaign').first()).toBeVisible()
    await makeProjectByTouch(page, 'Count it yourself', 'English')
    await countedShort(page, 'en')
    await writeFromIt(page, 'en').tap()
    await page.getByRole('dialog', { name: 'Write from it' }).getByRole('button', { name: /^Add to a project/ }).tap()
    const list = page.getByRole('dialog', { name: 'Add to a project' })
    await expect(list.getByRole('radio', { name: 'Campaign' })).toBeChecked()
    await page.waitForTimeout(400)
    await shot(page, 'en-375-25-add-to-a-project')
    await list.getByRole('button', { name: 'Add', exact: true }).tap()
    await expect(page.locator('.count-end__yes')).toHaveText('4')
    // The one left behind keeps what was written in it a moment before.
    const counts = async () =>
      (await storedDocuments(page)).filter(({ formatId }) => formatId === 'format.count').map(({ title, counted }) => [title, counted?.length])
    await expect.poll(counts).toEqual([[w.question, 5], [w.question, 5]])
  })
})
