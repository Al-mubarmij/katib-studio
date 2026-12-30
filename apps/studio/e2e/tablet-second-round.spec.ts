/** THE SECOND ROUND ON A TABLET (ADR 0259): the desk's own window and pane, by touch. The desk's walk is `secondRound.spec.ts`. */
import { expect, test } from '@playwright/test'
import { noViolations, root, tree } from './factsHelpers'
import { expectTargets } from './phoneHelpers'
import { LANGUAGES, PRICE } from './priceSaidTwiceSeed'
import { duplicateWindow, landingOf, look, ROUND, writeRound } from './secondRoundSeed'
import { TABLET } from './tabletHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: what comes along, and what went live`, async ({ page }) => {
    await page.setViewportSize(TABLET.landscape11)
    const title = PRICE.project[language]
    await writeRound(page, language)
    await page.getByRole('button', { name: `More actions for ${title}` }).tap()
    await page.getByRole('menuitem', { name: 'Duplicate', exact: true }).tap()
    const window = duplicateWindow(page)
    await expect(window.getByRole('checkbox', { name: new RegExp(ROUND.offer) })).not.toBeChecked()
    // A tick is pressed by its whole row.
    for (const label of await window.locator('label.share-check').all()) expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(43.5)
    await look(page, `${language}-duplicate`)
    await noViolations(page, '[role="dialog"]')
    await window.getByRole('button', { name: 'Cancel' }).tap()

    await page.getByRole('button', { name: `Open ${title}` }).first().tap()
    await tree(page, landingOf(language).title).tap()
    await root(page, 'Materials').locator('.pt-twisty, button, svg').first().tap()
    await tree(page, ROUND.live[language]).tap()
    const pane = page.locator('.mr-view')
    await pane.getByRole('button', { name: /More actions/ }).tap()
    await page.getByRole('menuitemcheckbox', { name: /^Compare with the/ }).tap()
    const live = pane.locator('.lw-page')
    const put = live.getByRole('button', { name: `Put in the page: ${ROUND.changed[language]}` })
    await expect(put).toBeVisible()
    await expectTargets(live)
    await look(page, `${language}-live`)
    await put.tap()
    await expect(put).toHaveCount(0)
    await tree(page, landingOf(language).title).tap()
    await expect(page.locator('.ProseMirror').first()).toContainText(ROUND.changed[language])
  })
