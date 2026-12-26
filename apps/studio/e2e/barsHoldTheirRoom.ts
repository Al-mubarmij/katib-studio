/**
 * THE BARS HOLD THEIR ROOM while their code is still coming (ADR 0247): what stands under them is
 * where it will stay from the moment it shows, so a tap in that moment lands on the row it was
 * meant for. The bars are held back here on purpose, as a slow device holds them.
 */
import { expect, type Page } from '@playwright/test'

/** The chunks the bars come in, a second late each. */
export async function slowBars(page: Page): Promise<void> {
  await page.route(/\/assets\/(editorScreens|documentScreen)-[^/]*\.js$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await route.continue()
  })
}

/** From now on, every height at which `selector` is seen to stand. */
export const watchTop = (page: Page, selector: string) =>
  page.evaluate((one) => {
    const tops: number[] = []
    ;(window as unknown as { seenTops: number[] }).seenTops = tops
    const look = () => {
      const box = document.querySelector(one)?.getBoundingClientRect()
      if (box && box.height > 0) {
        const top = Math.round(box.top)
        if (tops.at(-1) !== top) tops.push(top)
      }
      requestAnimationFrame(look)
    }
    look()
  }, selector)

/** It has stood at one height, and the bar it waited for is there. */
export async function expectNeverMoved(page: Page, bars: readonly string[]): Promise<void> {
  for (const bar of bars) await expect(page.locator(bar).first()).toBeVisible()
  await expect(page.locator('[data-bar-room]')).toHaveCount(0)
  await page.waitForTimeout(200)
  const tops = await page.evaluate(() => (window as unknown as { seenTops: number[] }).seenTops)
  expect(tops, 'every height it stood at').toHaveLength(1)
}
