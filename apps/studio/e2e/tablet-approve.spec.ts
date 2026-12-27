/**
 * APPROVE, ON A TABLET (C9-5, ADR 0259 point 3): the acts are in the Inspector, as at the desk, and
 * both wordings stand under the section. The desk's walk is `approve.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { addTo, BOX, card, comeIn, LANGUAGES, note, shot, team, TIME, writing } from './approveHelpers'
import { expectNoSidewaysScroll, expectTargets } from './phoneHelpers'
import { TABLET, topBar } from './tabletHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: Lina approves in Properties, and Noura compares`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const w = BOX[language]
    const all = await team(baseURL, language, 'commenter')
    const use = { ...test.info().project.use, viewport: TABLET.landscape11 }
    const [lina, noura] = [await comeIn(browser, all, all.lina, language, use), await comeIn(browser, all, all.noura, language, use)]
    for (const page of [lina, noura]) {
      await expect(writing(page)).toBeVisible({ timeout: 30_000 })
      // Both sides are docked beside the page at this size from the start.
      await expect(card(page)).toBeVisible()
    }
    await expectTargets(card(lina))
    await card(lina).getByRole('button', { name: 'Approve' }).tap()
    await expect(card(noura).getByRole('listitem')).toContainText(TIME)
    await addTo(noura, 1, w.better)
    await expect(card(noura).getByRole('listitem')).toContainText('6 of 7 approved')
    await note(noura).getByRole('button', { name: 'Compare' }).tap()
    await expect(note(noura).locator('.an-note__words')).toHaveText(w.sections[1][1])
    await expectNoSidewaysScroll(noura, 'both wordings')
    await expectTargets(note(noura))
    await shot(noura, `${language}-changed`)
    await topBar(noura).getByRole('button', { name: 'More', exact: true }).tap()
    await noura.getByRole('menuitem', { name: 'Send a page…' }).tap()
    await expect(noura.getByRole('dialog', { name: 'Send a page' }).getByRole('group', { name: 'Pages' })).toBeVisible()
    await shot(noura, `${language}-send`, ['ink'])
  })
