/**
 * EPISODES, ON A PHONE (P-1c, ADR 0238, drawings 12 and 13): the next three on the show's screen,
 * the season under All episodes, a row put in order by its handle and by its menu, and an
 * episode's facts in Properties. The desk's half is `episodes.spec.ts`; the show is
 * `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore } from './phoneDocument'
import { boxOf, dragDown, expectInsideWindow, expectNoSidewaysScroll, expectRows, expectTargets, longPress, MIN_TARGET, PHONE_SIZES } from './phoneHelpers'
import { LANGUAGES, manyEpisodes, SEASON, SHOW, writeSeason, type ShowLanguage } from './podcastSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}

const project = (page: Page) => page.locator('.phone-project-screen')
const season = (page: Page) => page.locator('.phone-instrument .phone-item')
const lines = (page: Page) => season(page).evaluateAll((all) => all.map((row) => `${row.querySelector('.phone-item__line2')?.textContent?.split(' · ')[0]} ${row.querySelector('.phone-item__line1')?.textContent}`))
const openShow = async (page: Page, language: ShowLanguage) => {
  await page.getByText(SHOW[language].show, { exact: true }).first().tap()
  await expect(project(page)).toContainText('All episodes')
}
const openSeason = async (page: Page) => {
  await project(page).getByText('All episodes', { exact: true }).tap()
  await expect(season(page).first()).toBeVisible()
}
const rowOf = (page: Page, title: string) => season(page).filter({ has: page.getByText(title, { exact: true }) })
const act = (page: Page, name: string) => page.getByRole('menuitem', { name }).or(page.getByRole('menuitemradio', { name })).or(page.getByRole('menuitemcheckbox', { name })).first().tap()

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = SEASON[language]

      test(`${language}: the next three on the show's screen, and the season under All episodes`, async ({ page }) => {
        await writeSeason(page, language)
        await openShow(page, language)
        const first = project(page).locator('.phone-group').first().locator('.phone-item')
        await expect(first).toHaveCount(4)
        await expect(first.nth(0)).toContainText(w.titles[4])
        await expect(first.nth(0)).toContainText(/4 · Edited · 4\d:\d\d/)
        await expect(first.nth(2)).toContainText(/6 · Ready to record · Over by 3:5\d/)
        await expect(first.nth(3)).toContainText('12')
        await expectRows(first)
        await shot(page, `${language}-${size.width}-the-show`)

        await openSeason(page)
        expect(await lines(page)).toEqual(w.titles.map((title, at) => `${[1, 2, 3, 'Trailer', 4, 5, 6, 7, 8][at]} ${title}`))
        await expectRows(season(page))
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'All episodes')
        await expectTargets(page.locator('.tv-phone__pickers'))
        await shot(page, `${language}-${size.width}-all-episodes`)

        // Another season, and one stage.
        await page.getByRole('button', { name: 'Season 2' }).tap()
        await act(page, 'Season 1')
        expect(await lines(page)).toEqual(w.first.map((title, at) => `${at + 1} ${title}`))
        await page.getByRole('button', { name: 'Season 1' }).tap()
        await act(page, 'Season 2')
        await page.getByRole('button', { name: 'All stages' }).tap()
        await act(page, 'Draft')
        expect(await lines(page)).toEqual([`7 ${w.titles[7]}`, `8 ${w.titles[8]}`])

        // A tap opens it, and the browser's Back goes to the show's screen.
        await rowOf(page, w.titles[8]).tap()
        await expect(page.locator('.ProseMirror')).toBeVisible()
        await page.goBack()
        await expect(project(page)).toBeVisible()
      })

      test(`${language}: a row goes where its handle is dragged, and where its menu moves it`, async ({ page }) => {
        await writeSeason(page, language)
        await openShow(page, language)
        await openSeason(page)
        await page.getByRole('button', { name: 'Edit', exact: true }).tap()
        const handles = page.getByRole('button', { name: /^Reorder “/ })
        await expect(handles).toHaveCount(9)
        const handle = await boxOf(handles.first())
        expect(Math.min(handle.width, handle.height)).toBeGreaterThanOrEqual(MIN_TARGET)
        await shot(page, `${language}-${size.width}-edit`)
        const from = await boxOf(rowOf(page, w.titles[5]))
        const to = await boxOf(rowOf(page, w.titles[4]))
        await dragDown(page, handles.nth(5), to.y + 6 - (from.y + from.height / 2))
        await expect.poll(async () => (await lines(page)).slice(4, 6)).toEqual([`4 ${w.titles[5]}`, `5 ${w.titles[4]}`])
        await page.getByRole('button', { name: 'Done', exact: true }).tap()
        await expect(handles).toHaveCount(0)

        await longPress(page, rowOf(page, w.titles[8]))
        await shot(page, `${language}-${size.width}-the-menu`)
        await act(page, 'Move up')
        await expect.poll(async () => (await lines(page)).slice(7)).toEqual([`7 ${w.titles[8]}`, `8 ${w.titles[7]}`])
        await longPress(page, rowOf(page, w.titles[8]))
        await act(page, 'Stage')
        await act(page, 'Recorded')
        await expect(rowOf(page, w.titles[8])).toContainText('Recorded')
      })

      test(`${language}: an episode's facts are in its Properties`, async ({ page }) => {
        await writeSeason(page, language)
        await openShow(page, language)
        await project(page).getByText(w.titles[6], { exact: true }).tap()
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
        const properties = page.locator('.phone-properties')
        const fact = (name: string) => properties.locator('.phone-item').filter({ has: page.getByText(name, { exact: true }) })
        await fact('Stage').scrollIntoViewIfNeeded()
        await expect(fact('Stage')).toContainText('Ready to record')
        await expect(fact('Status')).toHaveCount(0)
        await expect(properties.getByRole('spinbutton', { name: 'Season' })).toHaveValue('2')
        await expect(properties.getByRole('spinbutton', { name: 'Number' })).toHaveAttribute('placeholder', '6')
        await shot(page, `${language}-${size.width}-properties`)
        await fact('Stage').tap()
        await page.getByRole('radio', { name: 'Recorded' }).locator('xpath=ancestor::label').tap()
        await expect(fact('Stage')).toContainText('Recorded')
        await properties.getByRole('spinbutton', { name: 'Number' }).fill('12')
        await fact('Why this one is here').tap()
        await expect(page.getByRole('textbox', { name: 'Why this one is here' })).toHaveValue(w.reasons[6])
        await expectNoSidewaysScroll(page, 'Properties')
      })
    }

    test('sixty episodes: the season scrolls under a row held at the edge', async ({ page }) => {
      test.setTimeout(120_000)
      await writeSeason(page, 'en', manyEpisodes('en', 60))
      await openShow(page, 'en')
      await openSeason(page)
      await expect(season(page)).toHaveCount(60)
      await expectNoSidewaysScroll(page, 'sixty episodes')
      await page.getByRole('button', { name: 'Edit', exact: true }).tap()
      const first = page.getByRole('button', { name: /^Reorder “/ }).first()
      const name = (await season(page).first().locator('.phone-item__line1').textContent())!
      const at = await boxOf(first)
      const x = at.x + at.width / 2
      // The finger goes to the bottom edge and stays there.
      await first.evaluate((element, [px, py, to]) => {
        const send = (type: string, y: number) => element.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', clientX: px, clientY: y, isPrimary: true, button: 0, buttons: 1 }))
        send('pointerdown', py!)
        setTimeout(() => send('pointermove', py! + 40), 60)
        setTimeout(() => send('pointermove', to!), 120)
      }, [x, at.y + at.height / 2, size.height - 6])
      await expect.poll(() => page.evaluate(() => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2), { timeout: 45_000 }).toBe(true)
      await first.evaluate((element, [px, py]) => void element.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: px, clientY: py, isPrimary: true })), [x, size.height - 6])
      await expect.poll(async () => (await lines(page)).findIndex((line) => line.endsWith(` ${name}`))).toBeGreaterThan(50)
    })

    test('the show\'s own part does not arrive: said, and every document is there by its title', async ({ page }) => {
      await writeSeason(page, 'en')
      await page.route(/\/assets\/podcastParts-.*\.js$/, (route) => route.abort())
      await page.getByText(SHOW.en.show, { exact: true }).first().tap()
      const notice = page.getByRole('status').filter({ hasText: 'Sorry, part of the studio could not load.' })
      await expect(notice).toBeVisible()
      await expect(notice.getByRole('button', { name: 'Reload' })).toBeVisible()
      const first = project(page).locator('.phone-group').first().locator('.phone-item')
      await expect(first).toHaveCount(12)
      await shot(page, `en-${size.width}-its-part-did-not-arrive`)
      await first.nth(0).tap()
      await expect(page.locator('.ProseMirror')).toBeVisible()
    })
  })
