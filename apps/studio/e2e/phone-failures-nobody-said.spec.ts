/** `failuresNobodySaid.spec.ts` on a phone (ADR 0237 C-4). */
import { expect, test } from '@playwright/test'
import { refuseClipboard, whatIsThrown } from './failingStorage'
import { MOTIF, writeMotifProject } from './motifsSeed'
import { documentBar, writing } from './phoneDocument'
import { openProjectByTouch, openTheDocument, selectWordsIn } from './phoneHelpers'
import { videoSeed } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

test.use({ serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  test(`marking says its part could not load, ${language}`, async ({ page }) => {
    const thrown = whatIsThrown(page)
    await writeMotifProject(page, language)
    await openProjectByTouch(page, MOTIF[language].project)
    await expect(writing(page)).toContainText(MOTIF[language].second)
    await page.route(/\/assets\/(motifUses|sourceNeeds)-[^/]*\.js/, (route) => route.abort())
    await writing(page).focus()
    const insert = page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' })
    await expect(insert).toBeVisible()
    await selectWordsIn(page, '.ProseMirror', MOTIF[language].phrase)
    await insert.tap()
    await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Mark as motif' }).tap()
    await expect(page.locator('.toast__text')).toHaveText('Sorry, part of the studio could not load.')
    await expect(page.locator('.toast').getByRole('button', { name: 'Reload' })).toBeVisible()
    expect(thrown).toEqual([])
  })

  test(`Link to comment says the link could not be copied, on the comment, ${language}`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const owner = server.person('maya')
    const id = await server.createProject(owner, videoSeed(language))
    const context = await browser.newContext({ ...test.info().project.use, ...STAND_IN_BROWSER })
    server.signIn(context, owner)
    await server.attach(context)
    const page = await context.newPage()
    const thrown = whatIsThrown(page)
    await page.goto(`/?project=${id}`)
    await openTheDocument(page)
    await documentBar(page).getByRole('button', { name: /^Comments, / }).tap()
    const sheet = page.locator('.phone-comments-sheet')
    await sheet.locator('.phone-comments-row__main').first().tap()
    const card = sheet.locator('.phone-comment-card')
    await expect(card).toBeVisible()
    await page.waitForTimeout(400)
    await refuseClipboard(page)
    await sheet.getByRole('button', { name: 'More' }).first().tap()
    await page.getByRole('menuitem', { name: 'Link to comment' }).tap()
    await expect(sheet.locator('[role="alert"]')).toHaveText('The link could not be copied.')
    await expect(sheet.locator('[role="alert"]')).toBeVisible()
    await expect(page.locator('.toast')).toHaveCount(0)
    expect(thrown).toEqual([])
    server.close()
    await context.close()
  })
}
