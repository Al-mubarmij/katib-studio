/**
 * A PODCAST'S JOURNEY, WALKED WHOLE ON THE DESK (P-3c, ADR 0238): every row of
 * `reference/patterns/journeys/a-podcast-episode.md`, from a show with nothing in it to an episode
 * published, each a named step here; then the same show after a reload, and from its project file
 * on a second device. English and Arabic. The phone's walk is `phone-a-podcast-episode.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { readFolder } from './podcastFolder'
import { LANGUAGES, SHOW } from './podcastSeed'
import { newShow, step, waits, WALK, wrongIn } from './podcastWalk'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-walk-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block', screenshot: 'only-on-failure' })

const row = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const part = (page: Page, at: number) => page.locator('.ProseMirror .pc-section').nth(at)
const titles = (page: Page) => page.locator('.ProseMirror .pc-section .pc-heading-text')
/** A title's whole line, which a writer presses where nothing is written on it yet. */
const title = (page: Page, at: number) => part(page, at).locator('.pc-heading-line')
const words = (page: Page, at: number) => part(page, at).locator('p').first()
const line = (page: Page, at: number) => part(page, at).locator('.pc-heading-note')
const status = (page: Page) => page.locator('.ed-statusbar')
const menuitem = (page: Page, name: string | RegExp) => page.getByRole('menuitem', { name, exact: typeof name === 'string' })
const episodes = (page: Page) => page.getByRole('grid', { name: 'Episodes' })
const run = (page: Page) => page.getByRole('grid', { name: 'Run of show' })

/** The caret where a writer presses, then what they type; keys at a machine's speed act where it was. */
async function type(page: Page, where: ReturnType<Page['locator']>, text: string): Promise<void> {
  await where.click()
  await page.waitForTimeout(150)
  await page.keyboard.type(text)
}
const save = async (page: Page) => {
  await page.keyboard.press('ControlOrMeta+s')
  await expect(status(page)).toContainText(/Saved/)
}
const menu = async (page: Page, name: string, item: string | RegExp) => {
  await menuitem(page, name).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}

for (const language of LANGUAGES) {
  const w = WALK[language]
  const { show } = SHOW[language]

  test(`${language}: a podcast's journey, from the show to a published episode`, async ({ page, browser }) => {
    test.setTimeout(150_000)
    page.setDefaultTimeout(10_000)
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).showSaveFilePicker
      delete (window as unknown as Record<string, unknown>).showOpenFilePicker
    })

    await step(1, async () => {
      await newShow(page, language)
      await page.getByText(show, { exact: true }).first().click()
      await expect(page.getByRole('main', { name: 'Episodes' }).or(page.getByRole('heading', { name: 'Episodes', level: 1 })).first()).toBeVisible()
      await expect(page.getByRole('button', { name: 'New episode' }).first()).toBeVisible()
      await expect(page.getByRole('button', { name: 'Hand off', exact: true })).toHaveAttribute('aria-disabled', 'true')
      await shot(page, `${language}-01-the-show`)
    })

    await step(2, async () => {
      await row(page, 'Episode template').click()
      await expect(titles(page)).toHaveText([...SHOW[language].template])
      await type(page, words(page, 0), w.intro)
      await type(page, words(page, 2), w.outro)
      await words(page, 0).click()
      // The Inspector follows the caret; keys at a machine's speed act on the part it left.
      await page.waitForTimeout(300)
      await page.getByRole('textbox', { name: 'Sound cue' }).fill(w.cue)
      await page.getByRole('spinbutton', { name: 'Runtime target' }).fill('20')
      await page.keyboard.press('Enter')
      await save(page)
      await shot(page, `${language}-02-the-template`)
    })

    await step(3, async () => {
      await row(page, 'Ideas').click()
      await type(page, title(page, 0), w.idea[0])
      await page.keyboard.press('Enter')
      await page.waitForTimeout(80)
      await page.keyboard.type(w.idea[1])
      await expect(words(page, 0)).toHaveText(w.idea[1])
      await save(page)
      await shot(page, `${language}-03-an-idea`)
    })

    await step(4, async () => {
      await page.locator('.ed-insp-row').filter({ hasText: 'Episode' }).getByRole('button', { name: 'Start episode' }).click()
      await menuitem(page, 'Interview').click()
      await expect(titles(page)).toHaveCount(4)
      await expect(words(page, 0)).toHaveText(w.intro)
      await expect(words(page, 1)).toHaveText(w.idea[1])
      await expect(words(page, 3)).toHaveText(w.outro)
      await expect(page.getByRole('treeitem').filter({ hasText: w.idea[0] }).filter({ hasText: 'Episode 1' })).toHaveCount(1)
      await type(page, title(page, 1), w.topics[0])
      await type(page, title(page, 2), w.topics[1])
      await save(page)
      await shot(page, `${language}-04-the-episode`)
    })

    await waits(5, 'the guest’s page')

    await step(6, async () => {
      await row(page, 'Questions').click()
      await type(page, title(page, 0), w.theme[0])
      await page.keyboard.press('Enter')
      await page.waitForTimeout(80)
      await page.keyboard.type(w.theme[1])
      await save(page)
      if (!(await row(page, w.idea[0]).isVisible())) await row(page, 'Episodes').locator('.pt-twisty-hit').click()
      await page.getByRole('treeitem', { level: 2 }).filter({ hasText: w.idea[0] }).first().click()
      await expect(titles(page).nth(1)).toHaveText(w.topics[0])
      await type(page, words(page, 2), w.question)
      await menuitem(page, 'View').click()
      await page.getByRole('menuitemcheckbox', { name: 'Questions beside the episode' }).click()
      const pane = page.getByRole('complementary', { name: 'Questions' })
      await pane.getByRole('button', { name: `Insert “${w.theme[1]}”` }).click()
      await expect(page.locator('.ProseMirror .ep-question')).toHaveText([w.idea[1], w.question, w.theme[1]])
      await shot(page, `${language}-06-the-questions`)
      await pane.getByRole('button', { name: 'Close the questions pane' }).click()
      await save(page)
    })

    await step(7, async () => {
      for (const [at, minutes] of [[1, '9'], [2, '12:30']] as const) {
        await line(page, at).click()
        await expect(page.getByRole('textbox', { name: 'Length' })).toBeFocused()
        await page.keyboard.type(minutes)
        await page.keyboard.press('Enter')
      }
      await expect(line(page, 1)).toHaveText('From notes · 9:00')
      await expect(line(page, 2)).toHaveText('From notes · 12:30')
      await expect(status(page)).toContainText(/2[12] min planned/)
      await save(page)
      await shot(page, `${language}-07-the-lengths`)
    })

    await step(8, async () => {
      await title(page, 1).click()
      await menu(page, 'Insert', /^Add break after "/)
      await expect(titles(page)).toHaveCount(5)
      // The break has no title of its own: its words are the tease, and it is still in the folder.
      await type(page, words(page, 2), w.tease)
      await page.getByRole('textbox', { name: 'Ads', exact: true }).fill('1:30')
      await page.getByRole('textbox', { name: 'Ads', exact: true }).press('Enter')
      await title(page, 2).click()
      await menu(page, 'Insert', /^Add sponsor read after "/)
      await expect(titles(page)).toHaveCount(6)
      await page.waitForTimeout(200)
      await page.keyboard.type(w.sponsor[0])
      const card = page.getByRole('region', { name: 'Must say' })
      await card.getByRole('textbox', { name: 'Must say' }).fill(w.sponsor[2])
      await type(page, words(page, 3), w.sponsor[1])
      await expect(card.getByRole('img', { name: 'In the read', exact: true })).toBeVisible()
      await save(page)
      await shot(page, `${language}-08-the-break-and-the-read`)
    })

    await step(9, async () => {
      await status(page).getByRole('button', { name: 'Run of show' }).click()
      await expect(run(page).locator('tbody tr')).toHaveCount(6)
      await expect(page.locator('.rs-facts')).toContainText('Over by')
      await shot(page, `${language}-09-over`)
      await run(page).locator('tbody tr').filter({ hasText: w.topics[1] }).click({ position: { x: 20, y: 20 } })
      await page.getByRole('combobox', { name: 'If it runs long' }).selectOption('Cut 1st')
      await page.getByRole('grid', { name: 'Cut first' }).getByRole('button', { name: `Cut “${w.topics[1]}”` }).click()
      await expect(page.locator('.rs-facts')).toContainText('Under by')
      await expect(run(page).locator('tbody tr')).toHaveCount(5)
      await save(page)
      await shot(page, `${language}-09-under`)
    })

    await waits(10, 'the guest’s sheet')

    const cut = w.topics[1]
    await step(11, async () => {
      await status(page).getByRole('button', { name: 'Run of show' }).click()
      await page.getByRole('button', { name: 'Hand off', exact: true }).click()
      await expect(page.locator('.pb-head')).toContainText(`${show} · ${w.idea[0]}`)
      await shot(page, `${language}-11-hand-off`)
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Make the folder' }).click()])
      const folder = await readFolder(download)
      // The second topic went to Cuts with the two questions in it.
      const left = wrongIn(folder, language, cut).filter((each) => !each.includes(w.question) && !each.includes(w.theme[1]))
      expect(left).toEqual([])
    })

    await step(12, async () => {
      await row(page, 'Episodes').click()
      const stage = episodes(page).locator('tr[data-reorder-row]').first().getByRole('combobox')
      await stage.selectOption({ label: 'Recorded' })
      await stage.selectOption({ label: 'Published' })
      await expect(page.locator('.ep-view')).toContainText('1 published')
      await save(page)
      await shot(page, `${language}-12-published`)
    })

    /** The show as it was left: its facts, its page, its lengths and what was cut. */
    const asItWas = async (on: Page) => {
      await expect(episodes(on).locator('tr[data-reorder-row]')).toHaveCount(1)
      await expect(episodes(on).getByRole('combobox')).toHaveValue('published')
      await episodes(on).getByRole('button', { name: w.idea[0] }).click()
      await expect(titles(on)).toHaveCount(5)
      await expect(words(on, 0)).toHaveText(w.intro)
      await expect(line(on, 1)).toHaveText('From notes · 9:00')
      await expect(words(on, 2)).toHaveText(w.tease)
      await expect(titles(on).nth(3)).toHaveText(w.sponsor[0])
      await expect(part(on, 0).getByRole('button', { name: /^Sound cue: / })).toHaveText(w.cue)
      await titles(on).nth(3).click()
      await expect(on.getByRole('region', { name: 'Must say' })).toContainText(w.sponsor[2])
      await row(on, 'Cuts').click()
      await expect(on.locator('.ed-cuts-item').filter({ hasText: w.topics[1] })).toContainText(w.question)
    }
    await test.step('after a reload, it is as it was left', async () => {
      await page.goto('/')
      await page.getByText(show, { exact: true }).first().click()
      await asItWas(page)
    })
    await test.step('from its project file on a second device, the same', async () => {
      const download = page.waitForEvent('download')
      await menu(page, 'File', /Download a copy/)
      const saved = await (await download).path()
      const context = await browser.newContext({ viewport: DESK, serviceWorkers: 'block' })
      const second = await context.newPage()
      second.setDefaultTimeout(10_000)
      await second.addInitScript(() => void delete (window as unknown as Record<string, unknown>).showOpenFilePicker)
      await second.goto(new URL('/', page.url()).href)
      await second.getByRole('button', { name: /Add a Project Copy/ }).click()
      await second.locator('input[type="file"][accept=".ktb"]').setInputFiles(saved)
      await second.getByText(show, { exact: true }).first().click()
      await asItWas(second)
      await context.close()
    })
  })
}
