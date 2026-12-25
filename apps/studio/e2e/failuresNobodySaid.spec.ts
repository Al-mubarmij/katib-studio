/**
 * An act that failed and said nothing now says so (ADR 0237 C-4; `reference/patterns/notices-that-pass.md`):
 * Link to comment when the browser refuses the clipboard, on the comment; and Mark as motif and Needs
 * a source when their part of the studio cannot be fetched, in the notice the checks already have,
 * with Reload. Nothing is thrown past them. The phone's twin is `phone-failures-nobody-said.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { refuseClipboard, whatIsThrown } from './failingStorage'
import { MOTIF, writeMotifProject } from './motifsSeed'
import { caretBefore } from './readAloudEngine'
import { ROLES, videoSeed } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const toast = (page: Page) => page.locator('.toast')
const marker = async (page: Page, item: RegExp) => {
  await page.getByRole('menuitem', { name: 'Markers', exact: true }).click()
  await page.getByRole('menu', { name: 'Markers' }).getByRole('menuitem', { name: item }).click()
}

for (const language of ['en', 'ar'] as const) {
  test(`marking says its part could not load, ${language}`, async ({ page }) => {
    const thrown = whatIsThrown(page)
    await writeMotifProject(page, language)
    await page.locator('.project-card', { hasText: MOTIF[language].project }).locator('.project-open').click()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await page.waitForTimeout(600)
    await page.route(/\/assets\/(motifUses|sourceNeeds)-[^/]*\.js/, (route) => route.abort())
    for (const item of [/^Mark as motif/, /^Needs a source/]) {
      await caretBefore(page, MOTIF[language].phrase, true)
      await marker(page, item)
      await expect(toast(page), String(item)).toHaveText(/^Sorry, part of the studio could not load\.\s*Reload$/)
      await toast(page).getByRole('button', { name: 'Dismiss' }).click()
      await expect(toast(page)).toHaveCount(0)
    }
    expect(thrown).toEqual([])
  })

  test(`Link to comment says the link could not be copied, on the comment, ${language}`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const owner = server.person('maya')
    const id = await server.createProject(owner, videoSeed(language))
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, ...STAND_IN_BROWSER })
    server.signIn(context, owner)
    await server.attach(context)
    const page = await context.newPage()
    const thrown = whatIsThrown(page)
    await page.goto(`/?project=${id}`)
    await expect(page.locator('.ProseMirror').first()).toContainText(ROLES[language].sections[1])
    await page.getByRole('tab', { name: 'Comments' }).click()
    const comment = page.locator('.ed-comments-rows .ed-comment[data-comment-id="comment"]')
    const copy = async () => {
      await comment.getByRole('button', { name: 'More' }).first().click()
      await page.getByRole('menuitem', { name: 'Link to comment' }).click()
    }
    await refuseClipboard(page)
    await copy()
    await expect(comment.locator('[role="alert"]')).toHaveText('The link could not be copied.')
    await expect(toast(page)).toHaveCount(0)
    // Allowed again, it copies, says so, and the line goes.
    await page.evaluate(() => Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: () => Promise.resolve() }))
    await copy()
    await expect(page.locator('.toast__text')).toHaveText('Link copied.')
    await expect(comment.locator('[role="alert"]')).toHaveCount(0)
    expect(thrown).toEqual([])
    server.close()
    await context.close()
  })
}
