/**
 * Nobody's sentence is lost when somebody returns from offline (C9-1; ADR 0259 point 1), on a
 * tablet in both postures: both people are told, and Review shows the two pages, beside each other
 * where there is room for two columns and one over the other where there is not. The desk's walk is
 * `offlineReturn.spec.ts`, the phone's `phone-offline-return.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { beforeName, CASE, meet, nouraReturns, shot, toast, toldSami, TOLD_NOURA, writeApart } from './offlineReturnHelpers'
import { expectNoSidewaysScroll } from './phoneHelpers'
import { ShareStandIn } from './shareStandIn'
import { TABLET, TABLET_NAMES } from './tabletHelpers'

for (const name of TABLET_NAMES) {
  for (const language of ['en', 'ar'] as const) {
    test(`on a tablet, ${name}, both people are told and Review shows the two pages (${language})`, async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      try {
        const words = CASE[language]
        const at = await meet(browser, server, language, { ...test.info().project.use, viewport: TABLET[name] })
        await writeApart(at, language)
        await nouraReturns(at, language)
        await expect(toast(at.noura.page)).toContainText(TOLD_NOURA)
        const { page } = at.sami
        await expect(toast(page)).toContainText(toldSami(language))
        await shot(page, `${name}-${language}-told`)
        await toast(page).getByRole('button', { name: 'Review' }).tap()
        const sides = page.locator('.vh-side')
        await expect(sides).toHaveCount(2)
        await expect(sides.nth(0).locator('.vh-lens-title h2')).toHaveText(beforeName(language))
        await expect(sides.nth(0).locator('.vh-page')).toContainText(words.sami)
        await expect(sides.nth(1).locator('.vh-page')).toContainText(words.noura)
        await expect(toast(page)).toHaveCount(0)
        await expectNoSidewaysScroll(page, 'the two pages')
        await shot(page, `${name}-${language}-review`)
      } finally {
        server.close()
      }
    })
  }
}
