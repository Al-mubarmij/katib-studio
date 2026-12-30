/**
 * A LINE IN TWO LANGUAGES RUNS THE WAY IT IS MOSTLY WRITTEN, AT A DESK (ADR 0243 point 6): an English remark
 * that opens with the Arabic it is about, and an Arabic one that opens with a Latin name, in Catch up,
 * Comments, Properties and Hand off, read from where their words are drawn. The field they are typed into
 * does not turn over. The phone's walk is `phone-mixed-direction-shown.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { shot as picture, writing } from './approveHelpers'
import { catchUpRow, group, tree } from './askHelpers'
import { REMARKS, expectEachItsOwnWay, inTheStudio, twoRemarks, typeWithoutTurning } from './mixedDirection'

test.use({ serviceWorkers: 'block' })
/** `SHOTS=1` keeps the pictures. */
const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await picture(page, name, ['paper'], 'mixed-direction')
}

test('a remark in two languages, wherever it is shown', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const all = await twoRemarks(baseURL)
  const lina = await inTheStudio(browser, all, all.lina)
  await expect(tree(lina)).toBeVisible({ timeout: 30_000 })

  await catchUpRow(lina).click()
  await expectEachItsOwnWay(({ words }) => group(lina, 'For you').getByRole('listitem').filter({ hasText: words }), 'Catch up')
  await shot(lina, 'catch-up')
  // Properties says the one that is chosen.
  for (const remark of REMARKS) {
    await group(lina, 'For you').getByRole('listitem').filter({ hasText: remark.words }).getByRole('button').first().focus()
    await expectEachItsOwnWay(() => lina.getByRole('complementary', { name: 'Properties' }).getByRole('region', { name: 'Question' }), 'Properties', [remark])
    await shot(lina, `properties-${remark.runs}`)
  }

  await group(lina, 'For you').getByRole('listitem').getByRole('button').first().click()
  await expect(writing(lina)).toBeVisible()
  await lina.getByRole('tab', { name: 'Comments' }).click()
  await expectEachItsOwnWay(({ words }) => lina.locator('.ed-comment').filter({ hasText: words }).first(), 'Comments')
  await shot(lina, 'comments')

  // Typed, it stays on the side its first letter gave it.
  await lina.getByRole('tab', { name: 'Inspector' }).click()
  const answers = lina.getByRole('region', { name: 'Answers' })
  for (const remark of REMARKS) {
    await answers.getByRole('button', { name: 'Request a change…' }).click()
    const window = lina.getByRole('dialog', { name: 'Request a change' })
    await typeWithoutTurning(window.getByRole('textbox', { name: 'Change' }), remark)
    await shot(lina, `typed-${remark.runs}`)
    await window.getByRole('button', { name: 'Send' }).click()
    await expect(window).toHaveCount(0)
  }

  const reem = await inTheStudio(browser, all, all.reem)
  await expect(tree(reem)).toBeVisible({ timeout: 30_000 })
  await reem.getByRole('button', { name: 'Hand off', exact: true }).click()
  const before = reem.getByRole('region', { name: 'Before you hand off' })
  await expectEachItsOwnWay(({ words }) => before.getByRole('listitem').filter({ hasText: words }).first(), 'Hand off')
  await shot(reem, 'hand-off')
})
