/**
 * Two dead ends on a phone (ADR 0247). Review writing, opened again after the last finding of a kind is
 * ignored, stands at the list of kinds and not on that kind's empty page (§6.13). A notice stands over the
 * bar at the page's foot and never covers it (§3.11): the bar here is the keyboard's, and the notice
 * the one for takes whose section has gone, seeded as a deleted section leaves them.
 */
import { expect, test, type Page } from '@playwright/test'
import { MOTIF, writeMotifProject } from './motifsSeed'
import { withKeyboard } from './onScreenKeyboard'
import { openDocumentMore, writing } from './phoneDocument'
import { boxOf, openProjectByTouch } from './phoneHelpers'
import { reloadInLibrary } from './library'

test.use({ serviceWorkers: 'block' })

const NOW = '2026-12-20T09:00:00.000Z'
const planted = (language: 'en' | 'ar') => ({ motifs: [{ id: 'm1', phrase: MOTIF[language].phrase, restSeconds: 20, createdAt: NOW }] })
const start = async (page: Page, language: 'en' | 'ar') => {
  await writeMotifProject(page, language, planted(language))
  await page.evaluate((text) => {
    const filed = { anchors: [{ id: 'gone', sectionId: 'no-such-section', text, currentId: null }], takes: [{ id: 'take', anchorId: 'gone', text, preview: text, name: '', note: '', createdAt: '2026-12-20T09:00:00.000Z', state: 'kept' }] }
    localStorage.setItem('katib.takes.v1', JSON.stringify({ 'motif-one': filed }))
  }, language === 'ar' ? 'قطار لا يصل أبدا' : 'A train that never comes')
  await reloadInLibrary(page)
  await openProjectByTouch(page, MOTIF[language].project)
  await expect(writing(page)).toContainText(MOTIF[language].second)
}
const review = async (page: Page) => {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Review writing', exact: true }).tap()
  const sheet = page.locator('.phone-review')
  await expect(sheet).toBeVisible()
  await page.waitForTimeout(500)
  return sheet
}
const kind = (page: Page) => page.locator('.phone-review .phone-item').filter({ has: page.locator('.phone-item__line1', { hasText: /^Motifs?$/ }) })

for (const language of ['en', 'ar'] as const) {
  test(`the last finding of a kind ignored: Review writing opens at the kinds, ${language}`, async ({ page }) => {
    await start(page, language)
    let sheet = await review(page)
    await kind(page).getByRole('button').tap()
    await page.waitForTimeout(400)
    await sheet.locator('.phone-sheet__body .phone-item').first().getByRole('button').tap()
    const bar = page.locator('.phone-finding-bar')
    const ignore = bar.getByRole('button', { name: 'Ignore this finding' })
    for (let left = 5; left > 0 && (await ignore.count()) > 0; left--) {
      await ignore.tap()
      await page.waitForTimeout(400)
    }
    await expect(bar).toHaveCount(0)
    sheet = page.locator('.phone-review')
    if ((await sheet.count()) === 0) sheet = await review(page)
    await page.waitForTimeout(500)
    // Never a page with nothing on it: the kinds, with what is left to look at.
    await expect(sheet.locator('.phone-item').first()).toBeVisible()
    await expect(sheet.getByRole('tablist', { name: 'Shelf' })).toBeVisible()
    await expect(kind(page)).toHaveCount(0)
  })

  for (const keyboard of ['the screen’s', 'its own'])
    test(`the notice about takes stands over the bar, with ${keyboard} keyboard, ${language}`, async ({ page }) => {
      if (keyboard === 'the screen’s') await withKeyboard(page)
      await start(page, language)
      const notice = page.locator('.toast')
      await expect(notice).toContainText('1 take lost its place')
      await writing(page).focus()
      const formatting = page.getByRole('toolbar', { name: 'Formatting' })
      await expect(formatting).toBeVisible()
      await page.waitForTimeout(300)
      const box = await boxOf(notice)
      expect((await boxOf(formatting)).y - (box.y + box.height)).toBeCloseTo(8, 0)
    })
}
