/**
 * THE PHONE'S PARTS IN THE STUDIO ITSELF (ADR 0247 P0; the phone design's §1.3, §1.6, §3.1,
 * §3.3, §3.6 and §3.11). The parts page measures each part alone (`phone-parts.spec.ts`); these
 * checks measure the same numbers where the studio uses them: the Library's bar and its More, the
 * create button and the notice above it, the document's More as a menu sheet, and a phone held
 * sideways, which is a phone still.
 *
 * Each check runs at 375×812 and 430×932, in the Pixel (Chromium) and iPhone (WebKit) profiles;
 * the notice with English and with Arabic project titles.
 */
import { test, expect, type Locator } from '@playwright/test'
import { CONTENT, LANGUAGES, PHONE_SIZES, boxOf, expectInsideWindow, newProjectByTouch, openStudio, projectNamed, topBarOf } from './phoneHelpers'
import { documentTitle } from './phoneDocument'

const near = (actual: number, expected: number, what: string, slack = 1) =>
  expect(Math.abs(actual - expected), `${what}: ${actual} against ${expected}`).toBeLessThanOrEqual(slack)

const styleOf = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property)

for (const size of PHONE_SIZES) {
  test.describe(`the studio at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('the Library: a bar of 48; its More a pull-down 250 wide, rows of 48 at 17, ending with Studio help (§3.1, §3.3, §1.6)', async ({ page }) => {
      await openStudio(page)
      const bar = topBarOf(page)
      near((await boxOf(bar)).height, 48, 'the Library bar')
      const more = bar.getByRole('button', { name: 'More' })
      const moreBox = await boxOf(more)
      near(moreBox.width, 48, 'More is 48 wide')
      near(moreBox.x + moreBox.width, size.width - 4, 'More ends 4 from the edge')
      await more.tap()
      const menu = page.getByRole('menu', { name: 'More' })
      await expect(menu).toBeVisible()
      const drop = await boxOf(menu)
      near(drop.width, 250, 'the pull-down is 250 wide')
      // Under its button, its trailing edge under the button's, kept 8 inside the window.
      expect(drop.y).toBeGreaterThanOrEqual(moreBox.y + moreBox.height - 0.5)
      near(drop.x + drop.width, size.width - 8, 'the pull-down ends 8 from the edge')
      const rows = menu.locator('[role^="menuitem"]')
      const count = await rows.count()
      expect(count, 'a pull-down holds eight rows at most').toBeLessThanOrEqual(8)
      for (let i = 0; i < count; i++) {
        expect((await boxOf(rows.nth(i))).height, `row ${i} is at least 48`).toBeGreaterThanOrEqual(47.5)
        near(Number.parseFloat(await styleOf(rows.nth(i), 'font-size')), 17, `row ${i} at 17`)
      }
      await expect(rows.last()).toHaveText('Studio help')
      near((await boxOf(rows.last())).height, 48, 'a one-line row')
      await expect(menu.getByText(/Ctrl|⌘/)).toHaveCount(0)
      await expectInsideWindow(page, [menu])
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
      await expect(more).toBeFocused()
    })

    for (const language of LANGUAGES) {
      test(`${language}: the create button is 56 round, 16 from the edges; a notice rises above it, 16 in, one action, no Dismiss (§3.6, §3.11)`, async ({ page }) => {
        const words = CONTENT[language]
        await openStudio(page)
        await projectNamed(page, words.title)
        const create = page.getByRole('button', { name: 'New project' })
        const button = await boxOf(create)
        near(button.width, 56, 'the create button is 56 wide')
        near(button.height, 56, 'the create button is 56 tall')
        near(size.width - (button.x + button.width), 16, 'the create button 16 from the trailing edge')
        near(size.height - (button.y + button.height), 16, 'the create button 16 above the foot')

        const row = page.locator('.phone-project').filter({ hasText: words.title }).first()
        await row.getByRole('button', { name: `More actions for ${words.title}` }).tap()
        await page.getByRole('menuitem', { name: 'Move to trash' }).tap()
        const toast = page.locator('.toast')
        await expect(toast).toBeVisible()
        // Measured once its rise has ended.
        await toast.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
        const box = await boxOf(toast)
        near(box.x, 16, 'the notice 16 from the leading edge')
        near(box.width, size.width - 32, 'the notice the width less 16 each side')
        expect([48, 64].some((height) => Math.abs(box.height - height) <= 1), `the notice is 48 or 64: ${box.height}`).toBe(true)
        near(size.height - (box.y + box.height), 16 + 56 + 16, 'the notice above the create button')
        await expect(toast.getByRole('button', { name: 'Undo' })).toBeVisible()
        await expect(toast.getByRole('button', { name: 'Dismiss' })).toBeHidden()
        near(Number.parseFloat(await styleOf(toast.locator('.toast__text'), 'font-size')), 15, 'the notice text at 15')
        await toast.getByRole('button', { name: 'Undo' }).tap()
        await expect(page.locator('.phone-project').filter({ hasText: words.title })).toBeVisible()
      })
    }

    test('the document\'s More is a menu sheet: rows of 48, View options a page inside it, Studio help, then Delete last (§3.3, §6.9)', async ({ page }) => {
      await openStudio(page)
      await newProjectByTouch(page)
      const more = topBarOf(page).getByRole('button', { name: 'More' })
      // Titled with the document's title (§6.9).
      const title = await documentTitle(page)
      await more.tap()
      const sheet = page.getByRole('dialog', { name: title })
      await expect(sheet).toBeVisible()
      const box = await boxOf(sheet)
      near(box.x, 0, 'the sheet starts at the edge')
      near(box.width, size.width, 'the sheet runs the width')
      near(box.y + box.height, size.height, 'the sheet stands on the foot')
      await expect(sheet.getByRole('button', { name: 'Close menu' })).toBeVisible()
      const menu = sheet.getByRole('menu', { name: title })
      const rows = menu.locator('[role^="menuitem"]')
      const count = await rows.count()
      expect(count, 'more than eight rows').toBeGreaterThan(8)
      for (let i = 0; i < count; i++) {
        expect((await boxOf(rows.nth(i))).height, `row ${i} is at least 48`).toBeGreaterThanOrEqual(47.5)
      }
      await expect(rows.nth(count - 2)).toHaveText('Studio help')
      await expect(rows.last()).toHaveText(/^Delete /)
      expect(await styleOf(rows.last(), 'color'), 'Delete in red').not.toBe(await styleOf(rows.nth(count - 2), 'color'))

      // A group opens as a page inside the same sheet, titled with the group, Back to More.
      await menu.getByRole('menuitem', { name: 'View options', exact: true }).tap()
      const page2 = page.getByRole('dialog', { name: 'View options' })
      await expect(page2.getByRole('menu', { name: 'View options' })).toBeVisible()
      near((await boxOf(page2)).width, size.width, 'the same sheet')
      await page2.getByRole('button', { name: `Back to ${title}` }).tap()
      await expect(menu).toBeVisible()

      await sheet.getByRole('button', { name: 'Close menu' }).tap()
      await expect(page.locator('.phone-menu-sheet')).toHaveCount(0)
      await expect(more).toBeFocused()
    })
  })
}

test.describe('a phone held sideways, 844×390', () => {
  test.use({ viewport: { width: 844, height: 390 } })

  test('is a phone still: under 480 tall, the Library keeps its bar, its More and the create button (§1.3)', async ({ page }) => {
    await openStudio(page)
    const bar = topBarOf(page)
    await expect(bar.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible()
    near((await boxOf(bar)).height, 48, 'the Library bar')
    await expect(bar.getByRole('button', { name: 'More' })).toBeVisible()
    const create = await boxOf(page.getByRole('button', { name: 'New project' }))
    near(create.width, 56, 'the create button')
    near(844 - (create.x + create.width), 16, 'the create button 16 from the trailing edge')
    await expectInsideWindow(page, [bar])
  })
})
