/**
 * Nobody's sentence is lost when somebody returns from offline (C9-1; ADR 0259 point 1; record
 * `version-history-on-a-phone.md`), on a phone: both people are told, and Review opens the page
 * before the offline changes, from which Older and Newer go to the page as the returning person
 * had it and back. And a phone that wrote with no connection, slept for a day with its tab closed,
 * and is opened again. The desk's walk is `offlineReturn.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { copyHolds, hideThePage } from './accountHelpers'
import { beforeName, CASE, meet, nouraReturns, offlineName, openIn, shot, textOnServer, toast, toldSami, TOLD_NOURA, writeApart } from './offlineReturnHelpers'
import { expectNoSidewaysScroll } from './phoneHelpers'
import { ShareStandIn } from './shareStandIn'

for (const language of ['en', 'ar'] as const) {
  const words = CASE[language]
  test.describe(`on a phone, somebody returns from offline (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test.setTimeout(150_000)
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('both people are told, and Review reads the two pages one at a time', async ({ browser }) => {
      const at = await meet(browser, server, language, test.info().project.use)
      await writeApart(at, language)
      await nouraReturns(at, language)
      await expect(toast(at.noura.page)).toContainText(TOLD_NOURA)
      const { page } = at.sami
      await expect(toast(page)).toContainText(toldSami(language))
      await shot(page, `${language}-told`)
      await toast(page).getByRole('button', { name: 'Review' }).tap()
      const version = page.locator('.phone-version')
      await expect(version.locator('.vh-page')).toContainText(words.sami)
      await expect(version).toContainText(`Compared with ${offlineName(language)}`)
      await expectNoSidewaysScroll(page, 'the page before')
      await shot(page, `${language}-review-before`)
      await page.getByRole('button', { name: 'Older', exact: true }).tap()
      await expect(version.locator('.vh-page')).toContainText(words.noura)
      await expect(version).toContainText(`Compared with ${beforeName(language)}.`)
      await shot(page, `${language}-review-offline`)
      await page.getByRole('button', { name: 'Newer', exact: true }).tap()
      await expect(version.locator('.vh-page')).toContainText(words.sami)
      await at.noura.context.close()
      await at.sami.context.close()
    })

    test('a phone that slept for a day with its tab closed loses nobody\'s words when it is opened', async ({ browser }) => {
      const at = await meet(browser, server, language, test.info().project.use)
      await writeApart(at, language)
      // The words she typed, less the full stop the page had already.
      await hideThePage(at.noura.page)
      await expect.poll(() => copyHolds(at.noura.page, words.noura.slice(0, -1))).toBe(true)
      await at.noura.page.close()
      expect(textOnServer(at)).toContain(words.sami)

      await at.server.timePasses(24 * 60 * 60_000)
      at.server.restore(at.noura.context)
      await at.noura.context.clock.setSystemTime(Date.now() + 24 * 60 * 60_000)
      const page = await openIn(at.noura.context, at.id)
      await expect.poll(() => textOnServer(at), { timeout: 40_000 }).toContain(words.noura)
      expect(textOnServer(at)).not.toContain(words.sami)
      await expect(toast(page)).toContainText(TOLD_NOURA)
      await expect(toast(at.sami.page)).toContainText(toldSami(language))
      await toast(page).getByRole('button', { name: 'Review' }).tap()
      await expect(page.locator('.phone-version .vh-page')).toContainText(words.sami)
      await shot(page, `${language}-after-a-day`)
      await at.noura.context.close()
      await at.sami.context.close()
    })
  })
}
