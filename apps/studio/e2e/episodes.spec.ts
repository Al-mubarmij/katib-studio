/**
 * EPISODES, ON THE DESK (P-1c, ADR 0238, drawings 01 to 03): the show opens on its season; a row
 * is selected, moved, given a stage and opened, by the mouse and by the keys, and its facts are
 * in the Inspector. The phone's half is `phone-episodes.spec.ts`, a finger's on a tablet
 * `tablet-episodes.spec.ts`; the show is `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type BrowserContext, type Locator, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { expectGreyed, MAY_NOT } from './greyed'
import { LANGUAGES, manyEpisodes, SEASON, seasonDocuments, seasonProject, SHOW, showDocuments, writeSeason, type ShowLanguage } from './podcastSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const table = (page: Page) => page.getByRole('grid', { name: 'Episodes' })
const rows = (page: Page) => table(page).locator('tr[data-reorder-row]')
const rowOf = (page: Page, title: string) => rows(page).filter({ has: page.getByRole('button', { name: title, exact: true }) })
const facts = (page: Page) => page.getByRole('region', { name: 'Episode', exact: true })
const stageIn = (row: Locator) => row.getByRole('combobox')
/** The rows as a reader sees them: each number, then the title. */
const seen = async (page: Page) =>
  (await rows(page).evaluateAll((all) => all.map((row) => `${row.querySelector('.ep-cell--number > [aria-hidden]:not(.ep-handle)')?.textContent} ${row.querySelector('.ep-open')?.textContent}`)))
const openShow = async (page: Page, language: ShowLanguage) => {
  await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await expect(rows(page).first()).toBeVisible()
}
const reopen = async (page: Page, language: ShowLanguage) => {
  await openLibrary(page)
  await openShow(page, language)
}
const numbered = (titles: readonly string[], numbers: readonly (number | string)[]) => titles.map((title, at) => `${numbers[at]} ${title}`)
const AS_PLANNED = [1, 2, 3, '—', 4, 5, 6, 7, 8]
async function drag(page: Page, from: Locator, to: Locator): Promise<void> {
  const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!]
  await page.mouse.move(a.x + 20, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(a.x + 20, a.y + a.height / 2 + (b.y > a.y ? 12 : -12), { steps: 3 })
  await page.mouse.move(b.x + 20, b.y + (b.y > a.y ? b.height - 6 : 6), { steps: 8 })
  await page.mouse.up()
}
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).include('.tv-view').include('.ed-insp-card').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)

for (const language of LANGUAGES) {
  const w = SEASON[language]

  test(`${language}: a show opens on its latest season, counted and measured`, async ({ page }) => {
    await writeSeason(page, language)
    await openShow(page, language)
    expect(await seen(page)).toEqual(numbered(w.titles, AS_PLANNED))
    await expect(page.locator('.tv-counts')).toHaveText('9 episodes · 2 drafts · 1 ready to record · 1 recorded · 1 edited · 4 published')
    // Its name in the bar, with nothing else open, and Back goes to the library.
    await expect(page.getByRole('button', { name: 'Back to the Library' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Podcast' })).toContainText('12')
    // Over its target in words and not only in colour; an episode with nothing in it has no length.
    await expect(rowOf(page, w.titles[6]).locator('.ep-cell--length')).toContainText(/^48:5\d ?Over by 3:5\d$/)
    await expect(rowOf(page, w.titles[8]).locator('.ep-cell--length')).toBeEmpty()
    await expect(rowOf(page, w.titles[7]).locator('.ep-cell--reason')).toBeEmpty()
    await shot(page, `${language}-the-season`)

    // A click on a row selects it; its facts are in the Inspector.
    await rowOf(page, w.titles[6]).locator('.ep-cell--length').click()
    await expect(rowOf(page, w.titles[6])).toHaveAttribute('aria-selected', 'true')
    await expect(facts(page)).toContainText(w.titles[6])
    await expect(facts(page).getByRole('spinbutton', { name: 'Season' })).toHaveValue('2')
    await expect(facts(page).getByRole('spinbutton', { name: 'Number' })).toHaveAttribute('placeholder', '6')
    await expect(facts(page).getByRole('spinbutton', { name: 'Runtime target' })).toHaveValue('45')
    await expect(page.getByRole('textbox', { name: 'Why this one is here' })).toHaveValue(w.reasons[6])
    await shot(page, `${language}-an-episode-selected`)
    expect(await violations(page)).toEqual([])

    // The season and the stage in view.
    await page.getByRole('combobox', { name: 'Stage', exact: true }).first().selectOption('draft')
    expect(await seen(page)).toEqual([`7 ${w.titles[7]}`, `8 ${w.titles[8]}`])
    await page.getByRole('combobox', { name: 'Stage', exact: true }).first().selectOption('')
    await page.locator('.tv-head').getByRole('combobox', { name: 'Season' }).selectOption('1')
    expect(await seen(page)).toEqual(numbered(w.first, [1, 2, 3]))
    await page.locator('.tv-head').getByRole('combobox', { name: 'Season' }).selectOption('all')
    expect(await seen(page)).toEqual([...numbered(w.first, [1, 2, 3]), ...numbered(w.titles, AS_PLANNED)])
    await expect(table(page).getByRole('rowheader', { name: 'Season 1' })).toBeVisible()
    await shot(page, `${language}-all-seasons`)

    // The title is the way in.
    await page.getByRole('button', { name: w.titles[4], exact: true }).click()
    await expect(page.locator('.ProseMirror')).toBeVisible()
    await expect(page.locator('.ed-insp-card', { has: page.getByRole('heading', { name: 'Document' }) })).toContainText('Stage')
    await expect(page.getByText('Status', { exact: true })).toHaveCount(0)
    await shot(page, `${language}-an-open-episode`)
  })

  test(`${language}: the keys move through the season, move an episode in it and open one`, async ({ page }) => {
    await writeSeason(page, language)
    await openShow(page, language)
    await expect(rows(page).first()).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(rowOf(page, w.titles[2])).toBeFocused()
    await expect(facts(page)).toContainText(w.titles[2])
    await page.keyboard.press('End')
    await expect(rowOf(page, w.titles[8])).toBeFocused()
    await page.keyboard.press('Alt+ArrowUp')
    await expect.poll(() => seen(page)).toEqual(numbered([...w.titles.slice(0, 7), w.titles[8], w.titles[7]], AS_PLANNED))
    await expect(rowOf(page, w.titles[8])).toBeFocused()
    await expect(page.locator('p[aria-live="polite"]').filter({ hasText: '8 of 9' })).toHaveCount(1)
    // Tab reaches the row's own stage, and nothing of the other rows.
    await page.keyboard.press('Tab')
    await expect(stageIn(rowOf(page, w.titles[8]))).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Home')
    await page.keyboard.press('Enter')
    await expect(page.locator('.ProseMirror')).toBeVisible()
    await expect(page.getByRole('treeitem', { selected: true }).or(page.locator('[role="treeitem"][aria-current]')).first()).toContainText(w.titles[0])
    await reopen(page, language)
    expect((await seen(page))[7]).toBe(`7 ${w.titles[8]}`)
  })

  test(`${language}: a row dragged by the mouse takes its number from its place, and Undo puts it back`, async ({ page }) => {
    await writeSeason(page, language)
    await openShow(page, language)
    await drag(page, rowOf(page, w.titles[7]), rowOf(page, w.titles[4]))
    const moved = [...w.titles.slice(0, 4), w.titles[7], ...w.titles.slice(4, 7), w.titles[8]]
    await expect.poll(() => seen(page)).toEqual(numbered(moved, AS_PLANNED))
    // The drag is not also a click: nothing opened, nothing newly selected.
    await expect(table(page)).toBeVisible()
    await expect(table(page).locator('[aria-selected="true"]')).toHaveCount(0)
    // One that is published keeps its number wherever it goes.
    await drag(page, rowOf(page, w.titles[0]), rowOf(page, w.titles[2]))
    await expect.poll(async () => (await seen(page)).slice(0, 3)).toEqual([`2 ${w.titles[1]}`, `3 ${w.titles[2]}`, `1 ${w.titles[0]}`])
    await page.keyboard.press('Meta+z')
    await expect.poll(() => seen(page)).toEqual(numbered(moved, AS_PLANNED))
    await page.keyboard.press('Meta+z')
    await expect.poll(() => seen(page)).toEqual(numbered(w.titles, AS_PLANNED))
  })

  test(`${language}: a stage is chosen in the row, and the facts in the Inspector, and all of it is kept`, async ({ page }) => {
    await writeSeason(page, language)
    await openShow(page, language)
    // Published keeps the number it has: moved to the top, it is still 4.
    await stageIn(rowOf(page, w.titles[4])).selectOption('published')
    await expect(page.locator('.tv-counts')).toHaveText('9 episodes · 2 drafts · 1 ready to record · 1 recorded · 5 published')
    await rowOf(page, w.titles[4]).locator('.ep-cell--length').click()
    await expect(facts(page).getByRole('spinbutton', { name: 'Number' })).toHaveValue('4')

    // A number typed is kept, and the count goes on from it.
    await rowOf(page, w.titles[5]).locator('.ep-cell--length').click()
    await facts(page).getByRole('spinbutton', { name: 'Number' }).pressSequentially('214')
    await expect.poll(async () => (await seen(page)).slice(5)).toEqual(numbered(w.titles.slice(5), [214, 215, 216, 217]))
    // A bonus has none.
    await rowOf(page, w.titles[7]).locator('.ep-cell--length').click()
    await facts(page).getByRole('combobox', { name: 'Type' }).selectOption('bonus')
    await expect(facts(page).getByRole('spinbutton', { name: 'Number' })).toHaveCount(0)
    await expect.poll(async () => (await seen(page)).slice(7)).toEqual(numbered(w.titles.slice(7), ['—', 216]))
    const why = page.getByRole('textbox', { name: 'Why this one is here' })
    await why.pressSequentially(w.reasons[1])
    await expect(rowOf(page, w.titles[7]).locator('.ep-cell--reason')).toHaveText(w.reasons[1])
    await facts(page).getByRole('spinbutton', { name: 'Runtime target' }).pressSequentially('30')
    await expect(rowOf(page, w.titles[7]).locator('.ep-cell--length')).toContainText('Over by 7:')

    // A new season starts with the first episode put in it, and counts from 1.
    await rowOf(page, w.titles[8]).locator('.ep-cell--reason').click()
    await facts(page).getByRole('spinbutton', { name: 'Season' }).fill('3')
    await page.locator('.tv-head').getByRole('combobox', { name: 'Season' }).selectOption('3')
    await expect.poll(() => seen(page)).toEqual([`1 ${w.titles[8]}`])
    await page.waitForTimeout(400)

    await reopen(page, language)
    await expect.poll(() => seen(page)).toEqual([`1 ${w.titles[8]}`])
    await page.locator('.tv-head').getByRole('combobox', { name: 'Season' }).selectOption('2')
    await expect.poll(() => seen(page)).toEqual(numbered(w.titles.slice(0, 8), [1, 2, 3, '—', 4, 214, 215, '—']))
    await expect(rowOf(page, w.titles[7]).locator('.ep-cell--reason')).toHaveText(w.reasons[1])
  })

  for (const role of ['viewer', 'commenter'] as const)
    test(`${language}: a ${role} reads the season, and what changes it is greyed with the reason`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [ana, reader] = [server.person('ana'), server.person('basma')]
      const documents = seasonDocuments(language)
      const id = await server.createProject(ana, buildProjectSeed({ project: seasonProject(language, documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
      await server.share(id, ana, reader, role)
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      server.signIn(context, reader)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await expect(rows(page).first()).toBeVisible({ timeout: 30_000 })
      await expect.poll(() => seen(page)).toEqual(numbered(w.titles, AS_PLANNED))
      await expectGreyed(stageIn(rows(page)), role)
      await rowOf(page, w.titles[6]).locator('.ep-cell--length').click()
      await expectGreyed(facts(page).getByRole('combobox'), role)
      await expectGreyed(facts(page).getByRole('spinbutton'), role)
      await expectGreyed(page.getByRole('textbox', { name: 'Why this one is here' }), role)
      await page.keyboard.press('Alt+ArrowUp')
      await drag(page, rowOf(page, w.titles[7]), rowOf(page, w.titles[4]))
      await rowOf(page, w.titles[6]).click({ button: 'right', position: { x: 10, y: 10 } })
      await page.getByRole('menuitem', { name: 'Move up' }).hover()
      await expect(page.getByRole('menuitem', { name: 'Move up' })).toHaveAttribute('aria-disabled', 'true')
      await expect(page.getByRole('tooltip').filter({ hasText: MAY_NOT[role] })).toBeVisible()
      await page.keyboard.press('Escape')
      await expect.poll(() => seen(page)).toEqual(numbered(w.titles, AS_PLANNED))
      await shot(page, `${language}-a-${role}`)
      await context.close()
    })
}

test('two people put a shared season in order at once, one of them offline for a while', async ({ browser, baseURL }) => {
  const server = new ShareStandIn(baseURL)
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const w = SEASON.en
  const documents = seasonDocuments('en')
  const id = await server.createProject(ana, buildProjectSeed({ project: seasonProject('en', documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, 'editor')
  const devices: { context: BrowserContext; page: Page }[] = []
  for (const person of [ana, basma]) {
    const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK })
    server.signIn(context, person)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(rows(page)).toHaveCount(9, { timeout: 30_000 })
    devices.push({ context, page })
  }
  const [one, two] = devices as [(typeof devices)[0], (typeof devices)[0]]
  // Both at once: the last goes up two places, and the fifth down one.
  server.cut(two.context)
  await rowOf(one.page, w.titles[8]).locator('.ep-cell--reason').click()
  await one.page.locator('.ep-row.is-selected').focus()
  await one.page.keyboard.press('Alt+ArrowUp')
  await one.page.keyboard.press('Alt+ArrowUp')
  await rowOf(two.page, w.titles[4]).locator('.ep-cell--reason').click()
  await two.page.locator('.ep-row.is-selected').focus()
  await two.page.keyboard.press('Alt+ArrowDown')
  await stageIn(rowOf(two.page, w.titles[7])).selectOption('ready')
  await expect.poll(async () => (await seen(two.page)).slice(4, 6)).toEqual([`4 ${w.titles[5]}`, `5 ${w.titles[4]}`])
  server.restore(two.context)
  const both = numbered([...w.titles.slice(0, 4), w.titles[5], w.titles[4], w.titles[8], w.titles[6], w.titles[7]], AS_PLANNED)
  for (const { page } of devices) {
    await expect.poll(() => seen(page), { timeout: 45_000 }).toEqual(both)
    await expect(stageIn(rowOf(page, w.titles[7]))).toHaveValue('ready')
  }
  for (const { context } of devices) await context.close()
})

test('sixty episodes, one with a long title: a row goes from the end to the start, and nothing leaves the window', async ({ page }) => {
  await writeSeason(page, 'en', manyEpisodes('en', 60))
  await openShow(page, 'en')
  await expect(rows(page)).toHaveCount(60)
  await expect(page.locator('.tv-head').getByRole('combobox', { name: 'Season' })).toHaveCount(0)
  await expect(rowOf(page, SEASON.en.long).locator('.ep-title-line')).toHaveCSS('text-overflow', /./)
  expect(await page.locator('.tv-view').evaluate((view) => view.scrollWidth <= view.clientWidth)).toBe(true)
  const last = (await rows(page).last().locator('.ep-open').textContent())!
  await page.keyboard.press('End')
  await expect(rows(page).last()).toBeInViewport()
  // Held at the top edge, the season scrolls under the row until its start is there.
  const box = (await rows(page).last().boundingBox())!
  const view = (await page.locator('.tv-view').boundingBox())!
  await page.mouse.move(box.x + 20, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 20, box.y - 40, { steps: 4 })
  await page.mouse.move(box.x + 20, view.y + 8, { steps: 4 })
  await expect.poll(() => page.locator('.tv-view').evaluate((element) => element.scrollTop), { timeout: 15_000 }).toBe(0)
  await shot(page, 'en-sixty-dragging')
  await page.mouse.up()
  await expect.poll(async () => (await seen(page))[0]).toBe(`1 ${last}`)
})

test('a column\'s heading sorts by it, the other way, and then gives the season\'s order back', async ({ page }) => {
  await writeSeason(page, 'en')
  await openShow(page, 'en')
  const w = SEASON.en
  const length = table(page).getByRole('columnheader', { name: 'Length' })
  await length.getByRole('button').click()
  await expect(length).toHaveAttribute('aria-sort', 'ascending')
  expect((await seen(page))[0]).toBe(`8 ${w.titles[8]}`)
  // Sorted, the rows are a way of looking and stay where they are.
  await drag(page, rowOf(page, w.titles[7]), rowOf(page, w.titles[6]))
  await length.getByRole('button').click()
  expect((await seen(page))[0]).toBe(`6 ${w.titles[6]}`)
  await length.getByRole('button').click()
  expect(await seen(page)).toEqual(numbered(w.titles, AS_PLANNED))
})

test('the row\'s menu does what the row does', async ({ page }) => {
  await writeSeason(page, 'en')
  await openShow(page, 'en')
  const w = SEASON.en
  await rowOf(page, w.titles[7]).click({ button: 'right', position: { x: 10, y: 10 } })
  await expect(page.getByRole('menu', { name: w.titles[7] }).getByRole('menuitem')).toHaveText(['Open', 'Move up', 'Move down'])
  await shot(page, 'en-the-menu')
  await page.getByRole('menuitem', { name: 'Move up' }).click()
  await expect.poll(async () => (await seen(page))[6]).toBe(`6 ${w.titles[7]}`)
  await rowOf(page, w.titles[8]).click({ button: 'right', position: { x: 10, y: 10 } })
  await expect(page.getByRole('menuitem', { name: 'Move down' })).toHaveAttribute('aria-disabled', 'true')
  await page.getByRole('menuitem', { name: 'Open' }).click()
  await expect(page.locator('.ProseMirror')).toBeVisible()
})

test('a show with no episodes says so', async ({ page }) => {
  await writeSeason(page, 'en', showDocuments('en').filter(({ id }) => ['ideas', 'questions', 'template'].includes(id)))
  await page.getByText(SHOW.en.show, { exact: true }).first().click()
  await expect(table(page)).toContainText('No episodes yet.')
  await expect(page.getByRole('region', { name: 'Podcast' })).toContainText('Episodes0')
  await shot(page, 'en-no-episodes')
})

test('an episode\'s place in the show is in its project file', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })
  await writeSeason(page, 'ar')
  await openShow(page, 'ar')
  const download = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: /Download a copy/ }).click()
  const saved = await (await download).path()
  await openLibrary(page)
  await page.getByRole('button', { name: /Add a Project Copy/ }).click()
  await page.locator('input[type="file"][accept=".ktb"]').setInputFiles(saved)
  await expect(page.getByText(SHOW.ar.show, { exact: true })).toHaveCount(2)
  for (const at of [0, 1]) {
    await page.getByText(SHOW.ar.show, { exact: true }).nth(at).click()
    await expect(rows(page).first()).toBeVisible()
    expect(await seen(page)).toEqual(numbered(SEASON.ar.titles, AS_PLANNED))
    await openLibrary(page)
  }
})

test('the show\'s own part does not arrive: said, the writing is there, and it opens on the next try', async ({ page, browserName }) => {
  await writeSeason(page, 'en')
  await page.route(/\/assets\/podcastParts-.*\.js$/, async (route) => {
    // On its way for a moment, as over a slow network.
    await new Promise((done) => setTimeout(done, 1500))
    await route.abort()
  })
  await page.getByText(SHOW.en.show, { exact: true }).first().click()
  await expect(page.locator('.ed-project-stage')).toHaveText('Opening…')
  const notice = page.getByRole('status').filter({ hasText: 'Sorry, part of the studio could not load.' })
  await expect(notice).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.ProseMirror')).toBeVisible()
  await shot(page, 'en-its-part-did-not-arrive')
  // Pressed again it says so again, and the writing stays.
  await page.getByRole('treeitem', { name: /^Episodes/ }).click()
  await expect(page.locator('.ProseMirror')).toBeVisible()
  await page.unroute(/\/assets\/podcastParts-.*\.js$/)
  // Here WebKit goes on refusing what a test once blocked (`checksOnDemand.spec.ts`).
  if (browserName === 'webkit') return
  await notice.getByRole('button', { name: 'Reload' }).click()
  // The studio opens where it was: in the show, whose Episodes is pressed once more.
  await page.getByRole('treeitem', { name: /^Episodes/ }).click()
  await expect(rows(page)).toHaveCount(9)
})
