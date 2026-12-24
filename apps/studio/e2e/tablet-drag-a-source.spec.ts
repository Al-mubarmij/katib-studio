/**
 * A source dragged onto the page on a tablet with a mouse (VD-21, ADR 0257): the pane beside the
 * writing is the desk's there, and so is the drag. The desk's checks are `dragASource.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { LINES, PAGE, SOURCES, carry, liftWords, line, openBranch, openDragProject, paragraphs, pointAt, row } from './sourceDragSeed'
import { TABLET } from './tabletHelpers'

test.use({ viewport: TABLET.landscape11 })

for (const language of ['en', 'ar'] as const) {
  test(`words are dragged from the source beside the writing with a mouse, ${language}`, async ({ page }) => {
    await openDragProject(page, language)
    await openBranch(page)
    // Chosen and in view first: a menu closes when the tree scrolls.
    await row(page, language).scrollIntoViewIfNeeded()
    const beside = page.getByRole('menuitemcheckbox', { name: /^Read .*beside the/ })
    await expect(async () => {
      await row(page, language).click({ button: 'right' })
      await beside.click({ timeout: 1000 })
    }).toPass()
    const { quote } = SOURCES[language]
    await expect(page.locator('#mr-pane .mr-page')).toContainText(quote)
    await liftWords(page, quote)
    await carry(page, await pointAt(page, PAGE, 'على جدار'))
    await expect(line(page)).toBeVisible()
    await page.mouse.up()
    await expect.poll(async () => (await paragraphs(page, 's1'))[1]).toBe(LINES.ar.replace('على جدار', `${quote} على جدار`))
    await expect(page.locator('.ProseMirror .pc-source-passage')).toHaveText(quote)
  })
}
