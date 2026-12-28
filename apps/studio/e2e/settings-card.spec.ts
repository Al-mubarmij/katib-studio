/**
 * THE SETTINGS CARD under a view's gear: the Teleprompter's, Preview's and Read Aloud's are one
 * card (`shared/useSettingsCard.ts`). Whole on the screen at every width a desk's window takes,
 * and put away by Escape, from inside it too, and by a press anywhere else.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

const VIEWS = {
  Teleprompter: { gear: 'Settings', card: 'Teleprompter settings', open: (page: Page) => page.getByRole('button', { name: 'Teleprompter' }).click() },
  Preview: { gear: 'Settings', card: 'Preview settings', open: (page: Page) => page.locator('.ed-statusbar').getByRole('button', { name: 'Preview', exact: true }).click() },
  'Read Aloud': {
    gear: 'Read Aloud settings',
    card: 'Read Aloud settings',
    open: async (page: Page) => {
      await page.getByRole('menuitem', { name: 'View', exact: true }).click()
      await page.getByRole('menu', { name: 'View' }).getByRole('menuitemcheckbox', { name: 'Read Aloud', exact: true }).click()
    },
  },
} as const

/** The corners of the card nothing covers and nothing cuts: all four, where it is whole. */
const seen = (card: Locator) =>
  card.evaluate((el) => {
    const { left, right, top, bottom } = el.getBoundingClientRect()
    return [[left + 6, top + 6], [right - 6, top + 6], [left + 6, bottom - 6], [right - 6, bottom - 6]].filter(([x, y]) =>
      el.contains(document.elementFromPoint(x!, y!)),
    ).length
  })

for (const [name, view] of Object.entries(VIEWS)) {
  test(`${name}: its settings are whole at every width, and Escape and a press outside put them away`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await newProject(page)
    await typeInCanvas(page, 'The reactor was already unstable. Nobody in the room said so out loud.')
    await view.open(page)
    const gear = page.getByRole('button', { name: view.gear, exact: true })
    const card = page.getByRole('group', { name: view.card, exact: true })
    for (const width of [1440, 1280, 1100, 1024, 900, 820]) {
      await page.setViewportSize({ width, height: 800 })
      await gear.click()
      await expect(card).toBeVisible()
      await expect.poll(() => seen(card), { message: `at ${width}` }).toBe(4)
      if (process.env.CARD_SHOTS && width < 1000) await page.screenshot({ path: `${process.env.CARD_SHOTS}/${test.info().project.name}-${name.replace(' ', '-')}-${width}.png` })
      // From inside the card, on a control in it.
      await card.locator('button, input, select').last().focus()
      await page.keyboard.press('Escape')
      await expect(card).toHaveCount(0)
      await expect(gear).toBeFocused()
    }
    await page.setViewportSize({ width: 1280, height: 800 })
    // The pointer stays where the last width had it, over what may now be another control and its tip.
    await page.mouse.move(640, 300)
    await gear.click()
    await expect(card).toBeVisible()
    await page.getByText('Navigator', { exact: true }).click()
    await expect(card).toHaveCount(0)
  })
}
