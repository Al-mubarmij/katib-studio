/**
 * A PHONE ROW'S FACTS KEEP THEIR ORDER beside an Arabic name (`shared/FactsDot.tsx`): the facts run the
 * screen's way and each reads its own, so a name first in the line does not turn the ones after it round.
 */
import { expect, test } from '@playwright/test'
import { PHONE_SIZES, bar, openDeliverable, openTutorial, rows } from './phoneHelpers'

test.use({ viewport: PHONE_SIZES[0] })

test('the languages of the Translations row, an Arabic name first', async ({ page }) => {
  await openTutorial(page)
  await openDeliverable(page, 'Translations')
  await rows(page).filter({ hasText: 'Add a language' }).locator('.phone-item__main').tap()
  await page.getByRole('searchbox', { name: 'Search languages' }).fill('Fre')
  await rows(page).first().locator('.phone-item__main').tap()
  await expect(rows(page).locator('.phone-item__line1')).toHaveText(['العربية', 'French', 'Add a language'])
  await bar(page).getByRole('button', { name: /^Back to/ }).tap()

  const line = rows(page).filter({ hasText: 'Translations' }).locator('.phone-item__line2')
  await expect(line).toHaveText('العربية · French')
  // The words themselves are measured, wherever they stand in the line.
  const [arabic, french] = await line.evaluate((element) =>
    ['العربية', 'French'].map((word) => {
      const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      while (texts.nextNode()) {
        const at = texts.currentNode.textContent!.indexOf(word)
        if (at < 0) continue
        const range = document.createRange()
        range.setStart(texts.currentNode, at)
        range.setEnd(texts.currentNode, at + word.length)
        return range.getBoundingClientRect().left - element.getBoundingClientRect().left
      }
      return NaN
    }),
  )
  expect(arabic, 'the line starts at the screen’s side').toBeLessThan(8)
  expect(french, 'the second fact stands after the first').toBeGreaterThan(arabic!)
})
