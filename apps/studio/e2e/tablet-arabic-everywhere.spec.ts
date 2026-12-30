/**
 * THE TABLET'S SCREENS WITH ARABIC IN EVERY FIELD, MEASURED (ADR 0243, "What holds it"). The desk's walk is
 * `arabicEverywhere.spec.ts`, which says how the walk is read; what is measured is `arabicMeasure.ts`. A
 * tablet draws the desk's screens in a narrower room, so it goes to those where the room is what changes.
 */
import { buildProjectSeed } from '@katib/core/sharedProject'
import { test, type BrowserContextOptions, type Page } from '@playwright/test'
import { ArabicWalk } from './arabicMeasure'
import { ARABIC } from './arabicSeed'
import { openProject, OWNER, pageOf, treeRow } from './arabicWalk'
import { openLibrary } from './library'
import { movedAndOwed } from './movedDaySeed'
import { PRICE } from './priceSaidTwiceSeed'
import { campaignSeed, manuscript, videoSeed } from './rolesSeed'
import { duplicateWindow, landingOf, liveOnItsPage, secondRound } from './secondRoundSeed'
import { ShareStandIn } from './shareStandIn'
import { TABLET } from './tabletHelpers'

test.describe.configure({ mode: 'parallel' })

const row = async (page: Page, label: string) => {
  if (!(await treeRow(page, label).isVisible().catch(() => false))) await page.getByRole('button', { name: /^Show navigator$/ }).first().tap()
  await treeRow(page, label).locator('.pt-label').tap()
}

for (const [size, called] of [['portrait11', 'tablet, upright'], ['landscape11', 'tablet, on its side']] as const)
  test(`a ${called}`, async ({ browser, baseURL }, info) => {
    test.setTimeout(240_000)
    const { defaultBrowserType: _engine, ...device } = info.project.use as BrowserContextOptions & { defaultBrowserType?: string }
    const walk = new ArabicWalk(called, info)
    const server = new ShareStandIn(baseURL)
    const owner = server.person(...OWNER)
    const page = await pageOf(browser, server, owner, { ...device, viewport: TABLET[size], deviceScaleFactor: 1 })
    for (const [kind, seed, rows] of [
      ['A video', videoSeed('ar', ARABIC), [ARABIC.script, 'Brief', 'Packaging', 'Shorts to cut', 'Names and terms', 'Keywords', 'Cuts', 'Versions']],
      ['A campaign', campaignSeed('ar', ARABIC), [ARABIC.message, ARABIC.ad, 'Facts', 'Ads', 'Calendar', 'Sequence', 'Catch up', 'Names and terms']],
    ] as const) {
      const id = await server.createProject(owner, seed)
      await walk.to(page, `${kind}, as it opens`, () => openProject(page, id))
      for (const label of rows) await walk.to(page, `${kind} › ${label}`, () => row(page, label))
    }
    const { project, documents } = secondRound('ar')
    const round = await server.createProject(owner, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] } as never, manuscript))
    await walk.to(page, 'What went live, compared', async () => {
      await openProject(page, round)
      await row(page, landingOf('ar').title)
      await liveOnItsPage(page, 'ar')
    })
    await walk.to(page, 'Duplicate project', async () => {
      await openLibrary(page)
      await page.getByRole('button', { name: `More actions for ${PRICE.project.ar}` }).tap()
      await page.getByRole('menuitem', { name: 'Duplicate', exact: true }).tap()
      await duplicateWindow(page).waitFor()
    })
    server.close()
    const two = await movedAndOwed(browser, baseURL, { ...device, viewport: TABLET[size], deviceScaleFactor: 1 })
    await walk.to(two.reem, 'Catch up, a post that moved', async () => (await row(two.reem, 'Catch up'), await two.reem.getByText('Moved from').first().waitFor()))
    await walk.to(two.noura, 'Catch up, all one person owes', async () => (await row(two.noura, 'Catch up'), await two.noura.getByRole('button', { name: 'Remind of all' }).waitFor()))
    two.close()
    walk.end()
  })
