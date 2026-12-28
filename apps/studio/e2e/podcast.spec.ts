/**
 * A PODCAST OPENS AS ONE, ON THE DESK (P-1a, ADR 0238): its tree, its Brief, its Formats' parts in
 * the project's language, and nothing of it fetched by anyone else. The phone's half is
 * `phone-podcast.spec.ts`; the show is `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'
import { putRecord } from './libraryLoadHelpers'
import { LANGUAGES, SHOW, showDocuments, showProject, writeShow, type ShowLanguage } from './podcastSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { manuscript } from './rolesSeed'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}

/** The type's records and its own parts of the page, by their files' names. */
const OF_THE_PODCAST = /\/assets\/(podcast|podcastParts)-.*\.js$/

const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const row = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const topRows = (page: Page) => page.locator('[role="treeitem"][aria-level="1"] .pt-label').allTextContents()
const headings = (page: Page) => page.locator('.ProseMirror .pc-section h2')
const openShow = async (page: Page, language: ShowLanguage) => {
  await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await expect(page.getByRole('treeitem').first()).toBeVisible()
}

for (const language of LANGUAGES) {
  const w = SHOW[language]

  test(`${language}: a show opens with its own rows, and is never called anything else on the way`, async ({ page }) => {
    // Every word the page has held since it opened, so a name shown for one frame is caught.
    await page.addInitScript(() => {
      const seen: string[] = ((window as unknown as { seen: string[] }).seen = [])
      new MutationObserver(() => seen.push(document.body?.innerText ?? '')).observe(document, { childList: true, subtree: true, characterData: true })
    })
    await writeShow(page, language)
    await expect(page.getByRole('listitem').filter({ hasText: w.show }).or(page.locator('.project-card', { hasText: w.show })).first()).toContainText('Podcast')
    await openShow(page, language)
    expect(await topRows(page)).toEqual(['Brief', 'Episodes', 'Ideas', 'Guests', 'Questions', 'Episode template', 'Materials', 'Names and terms', 'Keywords'])
    await expect(row(page, 'Episodes')).toContainText('2')
    await expect(row(page, 'Questions')).toContainText('2')
    await expect(row(page, 'Guests')).toContainText('1')
    const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen.join('\n'))
    expect(seen).not.toMatch(/Blank project|Video script|YouTube video/)

    // Each page of the show's is its own document, and its parts are under it.
    await row(page, 'Ideas').click()
    await expect(headings(page)).toHaveText([...w.ideas])
    await row(page, 'Questions').click()
    await expect(headings(page)).toHaveText([...w.questions])
    await row(page, 'Episode template').click()
    await expect(headings(page)).toHaveText([...w.template])
    await shot(page, `${language}-episode-template`)

    await row(page, 'Brief').click()
    await expect(page.getByRole('textbox', { name: 'What the show is' })).toHaveValue(w.promise)
    for (const label of ['Who it’s for', 'What a listener leaves with', 'What it never does', 'Who is on it', 'How often and how long']) await expect(page.getByRole('textbox', { name: label })).toBeVisible()
    await shot(page, `${language}-brief`)
  })

  test(`${language}: an episode names its parts as the trade does, and a new one starts with them`, async ({ page }) => {
    await writeShow(page, language)
    await openShow(page, language)
    // The row itself opens the season's table; its arrow opens the group.
    await row(page, 'Episodes').locator('.pt-twisty-hit').click()
    await row(page, w.interview).click()
    // A topic is named by what it says, so its heading says beside it that it is one.
    await expect(headings(page)).toHaveText(w.parts.map((title, at) => (at === 1 || at === 2 ? `${w.topic}${title}` : title)))
    // What the show is stays over the page while an episode is written, under its own name and alone.
    await expect(page.locator('.promise-strip')).toHaveText(`The show${w.promise}`)
    await headings(page).nth(1).click()
    const role = page.getByRole('combobox', { name: 'Role' })
    await expect(role.locator('option:checked')).toHaveText(w.topic)
    await shot(page, `${language}-interview`)

    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    // The pages a show has one of, where this one has not, and a Count (ADR 0261). A guest is New guest's (`guest.spec.ts`).
    await page.getByRole('menuitem', { name: /^Add document/ }).first().click()
    await expect(page.getByRole('menuitem', { name: /^Add / }).filter({ hasNotText: /Add document|Project Copy/ })).toHaveText(['Add an Episode template', 'Add an Ideas page', 'Add a Questions page', 'Add a Count'])
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    // A new one has the template's parts round its own (`new-episode.spec.ts`).
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menuitem', { name: 'New episode' }).click()
    await page.getByRole('menuitem', { name: 'Conversation' }).click()
    await expect(headings(page)).toHaveCount(5)
    await expect(headings(page).first()).toHaveText(w.parts[0])
    await expect(headings(page).last()).toHaveText(w.parts[4])
    await expect(row(page, 'Episodes')).toContainText('3')
  })

  test(`${language}: a shared show opens from its link for someone who may only read it`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [ana, reader] = [server.person('ana'), server.person('basma')]
    const id = await server.createProject(ana, buildProjectSeed({ project: showProject(language), documents: showDocuments(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
    await server.share(id, ana, reader, 'viewer')
    const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
    server.signIn(context, reader)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(page.getByRole('treeitem').first()).toBeVisible({ timeout: 30_000 })
    // Catch up stands first in a project somebody else is in (ADR 0259).
    expect(await topRows(page)).toEqual(['Catch up', 'Brief', 'Episodes', 'Ideas', 'Guests', 'Questions', 'Episode template', 'Materials', 'Names and terms', 'Keywords'])
    await shot(page, `${language}-a-reader`)
    await context.close()
  })
}

test('a project file of a show comes back as one', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })
  await writeShow(page, 'ar')
  await openShow(page, 'ar')
  const download = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: /Download a copy/ }).click()
  const saved = await (await download).path()
  await openLibrary(page)
  await page.getByRole('button', { name: /Add a Project Copy/ }).click()
  await page.locator('input[type="file"][accept=".ktb"]').setInputFiles(saved)
  await expect(page.getByText(SHOW.ar.show, { exact: true })).toHaveCount(2)
  await page.getByText(SHOW.ar.show, { exact: true }).first().click()
  await expect(row(page, 'Episodes')).toBeVisible()
})

test('nobody else fetches it: not the start, not a video, not a blank project or one of a kind nobody knows', async ({ page }) => {
  const fetched: string[] = []
  page.on('request', (request) => void (OF_THE_PODCAST.test(new URL(request.url()).pathname) && fetched.push(request.url())))
  await newProject(page)
  await page.waitForTimeout(500)
  await openLibrary(page)
  const now = '2026-12-20T09:00:00.000Z'
  await putRecord(page, 'documents', { id: 'later', projectId: 'later', title: 'A map', formatId: 'format.map', status: 'draft', notes: '', materials: [], createdAt: now, updatedAt: now, sections: [{ id: 's', title: 'North', body: 'Hills.' }] })
  await putRecord(page, 'projects', { id: 'later', title: 'From a later studio', createdAt: now, updatedAt: now, documentIds: ['later'], sharedMaterials: [], metadata: { projectTypeId: 'project.atlas' } })
  await reloadInLibrary(page)
  await page.getByText('From a later studio', { exact: true }).click()
  await expect(headings(page)).toHaveText(['North'])
  expect(fetched).toEqual([])
})

test.describe('with the studio on this device', () => {
  test.use({ serviceWorkers: 'allow' })
  test('a show opens with no connection, once the studio is on this device', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Playwright sets a service worker offline in Chromium alone')
    await writeShow(page, 'en')
    // As an installed studio is: its worker answers for the page before the connection goes.
    await page.evaluate(async () => {
      const { active } = await navigator.serviceWorker.ready
      if (active && active.state !== 'activated') await new Promise((done) => active.addEventListener('statechange', done, { once: true }))
    })
    await reloadInLibrary(page)
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
    await page.context().setOffline(true)
    await reloadInLibrary(page)
    await expect(page.getByText(SHOW.en.show, { exact: true }).first()).toBeVisible()
    await openShow(page, 'en')
    await expect(row(page, 'Episodes')).toContainText('2')
  })
})

test('a show whose own part does not arrive says so and opens on the next try', async ({ page, browserName }) => {
  await writeShow(page, 'en')
  // The library asked for it already, to name the card.
  await page.route(OF_THE_PODCAST, (route) => route.abort())
  await reloadInLibrary(page)
  await page.getByText(SHOW.en.show, { exact: true }).first().click()
  await expect(page.getByText(/could not load/i).first()).toBeVisible()
  await expect(page.getByRole('treeitem')).toHaveCount(0)
  await page.unroute(OF_THE_PODCAST)
  // Here WebKit goes on refusing what a test once blocked (`checksOnDemand.spec.ts`).
  if (browserName === 'webkit') return
  await reloadInLibrary(page)
  await openShow(page, 'en')
  await expect(row(page, 'Episodes')).toBeVisible()
})
