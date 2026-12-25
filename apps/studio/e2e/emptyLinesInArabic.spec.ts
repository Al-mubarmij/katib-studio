/**
 * A line with no letters of its own starts where the document's lines start (ADR 0242 §1): an empty
 * title with its badges, an empty paragraph, a number alone, and "Add section" at the foot. In an
 * Arabic document that is the right, whether the project says Arabic or only its writing does.
 */
import { expect, test } from '@playwright/test'
import { DOCUMENTS, linesOf, writeEmptyLines } from './emptyLinesSeed'

for (const [name, seed] of Object.entries(DOCUMENTS)) {
  test(`${name}: every line with no letters stands at the writing's start`, async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('body')).not.toBeEmpty()
    await writeEmptyLines(page, seed)
    await page.reload()
    await page.locator('.project-card', { hasText: seed.project }).locator('.project-open').click()
    await expect(page.locator('.pc-section')).toHaveCount(3)
    await expect(page.locator('.pc-section .pc-held-beat')).toBeVisible()

    // A new line under the last one starts where it does, before a letter is typed.
    await page.locator('.pc-section').nth(2).locator('.pc-para').last().click()
    await page.keyboard.press('Meta+ArrowDown')
    await page.waitForTimeout(80)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(80)

    const lines = await linesOf(page)
    await page.screenshot({ path: `${process.env.SHOTS ?? 'test-results'}/empty-lines-${seed.id}-${test.info().project.name}.png` })
    const right = seed.starts === 'right'
    expect(lines.map(({ what, starts }) => `${what}: ${starts}`)).toEqual(lines.map(({ what }) => `${what}: ${seed.starts}`))
    expect(lines.map(({ what }) => what)).toEqual(['title', 'number', 'empty title', 'badge', 'badge', 'empty paragraph', 'new paragraph', 'Add section'])
    const caret = await page.evaluate(() => {
      const node = getSelection()!.focusNode!
      return getComputedStyle(node instanceof Element ? node : node.parentElement!).direction
    })
    expect(caret).toBe(right ? 'rtl' : 'ltr')

    // The words a writer then types take their own direction, as everywhere.
    await page.keyboard.insertText(right ? 'English' : 'عربي')
    await page.waitForTimeout(80)
    expect(await page.locator('.pc-section').nth(2).locator('.pc-para').last().evaluate((el) => getComputedStyle(el).direction)).toBe(right ? 'ltr' : 'rtl')
  })
}
