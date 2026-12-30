/**
 * A LINE IN TWO LANGUAGES RUNS THE WAY IT IS MOSTLY WRITTEN, ON A PHONE (ADR 0243 point 6): the project's own
 * screen, Comments and Hand off, and the field a change is asked for in. The desk's walk is `mixedDirectionShown.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { shot as picture } from './approveHelpers'
import { CASE, type Case } from './askHelpers'
import { ENGLISH, REMARKS, expectEachItsOwnWay, inTheStudio, twoRemarks, typeWithoutTurning } from './mixedDirection'
import { documentBar } from './phoneDocument'
import { expectNoSidewaysScroll, openProjectRow, runPaletteCommand, toProjectScreen } from './phoneHelpers'
import type { StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
/** `SHOTS=1` keeps the pictures. */
const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await picture(page, name, ['paper'], 'mixed-direction')
}

async function onAPhone(browser: Browser, all: Case, who: StandInPerson): Promise<Page> {
  const page = await inTheStudio(browser, all, who, { ...test.info().project.use, viewport: { width: 390, height: 844 } })
  await expect(page.locator('.phone-bar').first()).toBeVisible({ timeout: 30_000 })
  await toProjectScreen(page)
  return page
}

test('a remark in two languages, wherever it is shown', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const all = await twoRemarks(baseURL)
  const lina = await onAPhone(browser, all, all.lina)
  const forYou = lina.getByRole('list', { name: 'For you' }).getByRole('listitem')
  await expectEachItsOwnWay(({ words }) => forYou.filter({ hasText: words }), 'the project’s screen')
  await expectNoSidewaysScroll(lina, 'the project’s screen')
  await shot(lina, 'phone-project')

  for (const [at, remark] of REMARKS.entries()) {
    await forYou.nth(at).getByRole('button').first().tap()
    await expect(documentBar(lina)).toBeVisible()
    const sheet = lina.locator('.phone-comments-sheet').first()
    await expectEachItsOwnWay(() => sheet, 'Comments', [remark])
    await shot(lina, `phone-comments-${remark.runs}`)
    // The page is left with the comment still up: it goes with its page, and is not over the next one's Approve.
    await toProjectScreen(lina)
  }

  await openProjectRow(lina, CASE.en.strings)
  await expect(lina.getByRole('group', { name: 'Answers' })).toBeVisible()
  await expect(lina.locator('.phone-comments-sheet')).toHaveCount(0)
  await lina.getByRole('group', { name: 'Answers' }).getByRole('button', { name: 'Request a change' }).tap()
  await typeWithoutTurning(lina.getByRole('textbox', { name: 'Change' }), ENGLISH)
  await lina.getByRole('button', { name: 'Send' }).filter({ visible: true }).first().tap()
  await expect(lina.getByText('Change requested.', { exact: true })).toBeVisible()

  const reem = await onAPhone(browser, all, all.reem)
  await runPaletteCommand(reem, 'Hand off')
  await expectEachItsOwnWay(({ words }) => reem.getByRole('listitem').filter({ hasText: words, visible: true }).last(), 'Hand off')
  await shot(reem, 'phone-hand-off')
})
