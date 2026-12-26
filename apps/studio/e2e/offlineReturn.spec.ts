/**
 * Nobody's sentence is lost when somebody returns from offline (C9-1; ADR 0259 point 1; record
 * `working-offline-on-a-shared-item.md` rows 39 to 41 and `version-history-in-a-document.md`
 * row 21), on the desk: both people are told, and Review opens the two pages beside each other.
 * The phone's walk is `phone-offline-return.spec.ts`, the tablet's `tablet-offline-return.spec.ts`.
 *
 * Each check runs with a project in English and one in Arabic, at 1440×900.
 */
import { expect, test } from '@playwright/test'
import { beforeName, CASE, meet, nouraReturns, offlineName, shot, textOnServer, toast, toldSami, TOLD_NOURA, writeApart, writeOver } from './offlineReturnHelpers'
import { ShareStandIn } from './shareStandIn'

const DESK = { viewport: { width: 1440, height: 900 } }

for (const language of ['en', 'ar'] as const) {
  const words = CASE[language]
  test.describe(`somebody returns from offline (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test.setTimeout(150_000)
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('both sentences are in Version history, both people are told, and Review shows the two pages', async ({ browser }) => {
      const at = await meet(browser, server, language, DESK)
      await writeApart(at, language)
      await nouraReturns(at, language)
      await expect(toast(at.noura.page)).toContainText(TOLD_NOURA)
      await expect(toast(at.sami.page)).toContainText(toldSami(language))
      await shot(at.sami.page, `${language}-told-sami`)

      for (const [who, { page }] of [['noura', at.noura], ['sami', at.sami]] as const) {
        await toast(page).getByRole('button', { name: 'Review' }).click()
        const sides = page.locator('.vh-side')
        await expect(sides).toHaveCount(2)
        await expect(sides.nth(0).locator('.vh-lens-title h2')).toHaveText(beforeName(language))
        await expect(sides.nth(0).locator('.vh-page')).toContainText(words.sami)
        await expect(sides.nth(1).locator('.vh-lens-title h2')).toContainText(offlineName(language))
        await expect(sides.nth(1).locator('.vh-page')).toContainText(words.noura)
        await expect(page.locator('.vh-pick[aria-pressed="true"]')).toHaveCount(2)
        await expect(page.locator('.vh-editors').first().locator('li')).toHaveText([at.sami.person.name])
        await expect(toast(page)).toHaveCount(0)
        await shot(page, `${language}-review-${who}`)
        // Beside each other: the same line, neither over the other.
        const [first, second] = [(await sides.nth(0).boundingBox())!, (await sides.nth(1).boundingBox())!]
        expect(Math.abs(first.y - second.y)).toBeLessThanOrEqual(1)
        expect(Math.min(first.x + first.width, second.x + second.width)).toBeLessThanOrEqual(Math.max(first.x, second.x))
      }

      // Sami's sentence comes back from its own side, and the page as it was stays in the history.
      const before = at.sami.page.locator('.vh-side').first()
      await before.getByRole('button', { name: 'Restore this version' }).click()
      await shot(at.sami.page, `${language}-restore-asks`)
      await before.getByRole('button', { name: 'Restore', exact: true }).click()
      await expect.poll(() => textOnServer(at)).toContain(words.sami)
      await expect(at.noura.page.locator('.pc-mount .ProseMirror')).toContainText(words.sami)
      await at.noura.context.close()
      await at.sami.context.close()
    })

    test('the job done twice keeps a page each time; typing at the same time keeps none and says nothing', async ({ browser }) => {
      const at = await meet(browser, server, language, DESK)
      // Together: each writes over the other's words, and nothing is said.
      await writeOver(at.sami.page, words.sami)
      await expect(at.noura.page.locator('.ProseMirror').first()).toContainText(words.sami)
      await writeOver(at.noura.page, words.words.body)
      await expect(at.sami.page.locator('.ProseMirror').first()).toContainText(words.words.body)
      await at.sami.page.waitForTimeout(1_500)
      await expect(toast(at.sami.page)).toHaveCount(0)
      await expect(toast(at.noura.page)).toHaveCount(0)

      for (let round = 0; round < 2; round += 1) {
        await writeApart(at, language, round)
        await nouraReturns(at, language, round)
        await expect(toast(at.sami.page)).toContainText(toldSami(language))
        await toast(at.sami.page).getByRole('button', { name: 'Dismiss' }).click()
        await expect(toast(at.noura.page)).toContainText(TOLD_NOURA)
        if (round === 0) await toast(at.noura.page).getByRole('button', { name: 'Dismiss' }).click()
      }
      await toast(at.noura.page).getByRole('button', { name: 'Review' }).click()
      await expect(at.noura.page.locator('.vh-pick-name', { hasText: beforeName(language) })).toHaveCount(2)
      await expect(at.noura.page.locator('.vh-pick-name', { hasText: offlineName(language) })).toHaveCount(2)
      await shot(at.noura.page, `${language}-twice`)
      await at.noura.context.close()
      await at.sami.context.close()
    })

    test('someone who was away is told when they next open the project', async ({ browser }) => {
      const at = await meet(browser, server, language, DESK)
      await writeApart(at, language)
      await at.sami.context.close()
      await nouraReturns(at, language)
      const sami = await at.open(at.sami.person)
      await expect(toast(sami.page)).toContainText(toldSami(language))
      await toast(sami.page).getByRole('button', { name: 'Review' }).click()
      await expect(sami.page.locator('.vh-side').first().locator('.vh-page')).toContainText(words.sami)
      await sami.context.close()
      await at.noura.context.close()
    })
  })
}
