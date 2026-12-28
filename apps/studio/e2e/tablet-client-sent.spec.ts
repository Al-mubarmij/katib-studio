/** WHAT THE CLIENT SENT, ON A TABLET (C9-3, ADR 0259 point 4; jobs 5 and 6), upright and on its side, by touch.
 *  The desk's walk is `clientSent.spec.ts`. */
import { expect, test } from '@playwright/test'
import { picture, putKeptBefore, SENT, SENT_LANGUAGES } from './clientSent'
import { expectNoSidewaysScroll, TABLET_SIZES } from './phoneHelpers'

for (const { width, height } of TABLET_SIZES)
  for (const [w, h] of [[width, height], [height, width]] as const)
    test.describe(`${w}×${h}`, () => {
      test.use({ viewport: { width: w, height: h }, serviceWorkers: 'block' })
      for (const language of SENT_LANGUAGES)
        test(`${language}: the reviews, and the call`, async ({ page }) => {
          test.setTimeout(90_000)
          const words = SENT[language]
          await putKeptBefore(page, language)
          await page.locator('.project-card', { hasText: words.project }).locator('.project-open').tap()
          await expect(page.locator('.ProseMirror').first()).toBeVisible()
          const open = async (name: string) => {
            const branch = page.locator('[data-materials-branch]')
            if (!(await branch.isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
            if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.tap()
            await page.locator('[data-tree-material-id]', { hasText: name }).tap()
          }
          await open(words.reviews.slice(0, 6))
          const count = page.locator('.mr-table__count')
          await expect(count).toHaveText('214 rows')
          await page.getByRole('button', { name: new RegExp(`^${words.columns[2]}`) }).first().tap()
          for (const star of words.stars.slice(0, 2)) await page.getByRole('checkbox', { name: new RegExp(`^${star}`) }).check()
          await expect(count).toHaveText('31 of 214 rows')
          await picture(page, `${language}-${w}-1-which-stars`)
          await page.locator('.mr-view__head').tap({ position: { x: 5, y: 5 } })
          await expect(page.getByRole('dialog', { name: words.columns[2] })).toHaveCount(0)
          await expectNoSidewaysScroll(page, 'the reviews', '.mr-view, .mr-table__columns, .mr-table, .pt-note, .pt-label')
          await open(words.call)
          const player = page.getByRole('group', { name: 'Recording' })
          await page.locator('.mr-time').nth(1).tap()
          await expect(player.getByRole('button', { name: 'Pause' })).toBeVisible()
          await expect(player.locator('.mr-player__time').first()).toHaveText(/14:2\d/)
          await expect(page.locator('.mr-spoken')).toContainText(words.said)
          await picture(page, `${language}-${w}-2-the-call`)
        })
    })
