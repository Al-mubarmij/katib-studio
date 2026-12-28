/** The pages a Campaign holds, as its two Arabic specs add and read them (C9-13, ADR 0243 §2). */
import { expect, type Locator, type Page } from '@playwright/test'
import { seedStructure } from '@katib/core'
import { formatFor, fetchTypeData } from '@katib/packs'

/** What the Message is made into, and what a Campaign starts from scratch, by their menu names. */
export const CUT_FROM_IT = [
  ['format.newsletter', 'Newsletter'],
  ['format.article', 'Article'],
  ['format.google-search-ad', 'Google search ad'],
  ['format.microsoft-search-ad', 'Microsoft search ad'],
  ['format.meta-ad', 'Meta ad'],
  ['format.lines', 'Line sheet'],
  ['format.landing-page', 'Landing page'],
  ['format.web-page', 'Web page'],
  ['format.sales-page', 'Sales page'],
  // Last: a post opens beside its Calendar, and the desk's tree of documents makes way for it.
  ['format.x-thread', 'X · Thread'],
] as const
export const FROM_SCRATCH = [
  ['format.naming', 'Naming sheet'],
  ['format.microcopy', 'Strings sheet'],
] as const

/** The Campaign's own Formats load with a Campaign. */
export const loadCampaign = () => fetchTypeData(['project.campaign'])

export const partsOf = (formatId: string, language: string | null) => seedStructure(formatFor(formatId), language).map(({ title }) => title)

/** The page shows exactly these headings, each running its own way, and nothing leaves the window. */
export async function expectParts(page: Page, titles: readonly string[], language: 'ar' | 'en'): Promise<void> {
  await expect(page.locator('.ProseMirror .pc-heading-text')).toHaveText([...titles])
  const read = await page.evaluate(() => ({
    words: [...document.querySelectorAll('.ProseMirror .pc-heading-line')].map((line) => ({
      text: line.querySelector('.pc-heading-text')?.textContent ?? '',
      direction: getComputedStyle(line).direction,
      marker: [...line.querySelectorAll('.pc-marker')].filter((word) => word.getClientRects().length > 0).map((word) => word.textContent).join(),
    })),
    sideways: document.documentElement.scrollWidth - window.innerWidth,
  }))
  for (const { text, direction, marker } of read.words) {
    if (!text) continue
    // The studio's own name for a part is said once, by its heading.
    expect(marker, `a word beside “${text}”`).toBe('')
    expect(direction, text).toBe(language === 'ar' ? 'rtl' : 'ltr')
    if (language === 'ar') expect(text).not.toMatch(/\p{Script=Latin}/u)
  }
  expect(read.sideways).toBeLessThanOrEqual(0)
}

/** The heading that says `title`, given other words by the writer. */
export async function retitle(page: Page, heading: Locator, words: string): Promise<void> {
  await heading.click()
  await page.waitForTimeout(150)
  await page.keyboard.press('End')
  for (let left = (await heading.textContent())!.length; left > 0; left--) await page.keyboard.press('Backspace')
  await page.keyboard.insertText(words)
  await expect(heading).toHaveText(words)
}
