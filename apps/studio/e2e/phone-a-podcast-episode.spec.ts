/**
 * A PODCAST'S JOURNEY, WALKED WHOLE ON A PHONE (P-3c, ADR 0238): every row of
 * `reference/patterns/journeys/a-podcast-episode.md` by a finger at 375 wide, from a show with
 * nothing in it to an episode published, each a named step; then the same show after a reload.
 * English and Arabic. The desk's walk is `aPodcastEpisode.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { documentBar, openDocumentMore, writing } from './phoneDocument'
import { bar, chooseAnswer, expectNoSidewaysScroll } from './phoneHelpers'
import { readFolder } from './podcastFolder'
import { LANGUAGES, SHOW } from './podcastSeed'
import { newShow, step, waits, WALK, wrongIn } from './podcastWalk'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  await expectNoSidewaysScroll(page, name)
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-walk-${name}.png` })
}
test.use({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block', screenshot: 'only-on-failure' })

const project = (page: Page) => page.locator('.phone-project-screen')
const item = (page: Page, text: string) => project(page).locator('.phone-item', { hasText: text }).first()
const part = (page: Page, at: number) => writing(page).locator('.pc-section').nth(at)
const titles = (page: Page) => writing(page).locator('.pc-section .pc-heading-text')
const title = (page: Page, at: number) => part(page, at).locator('.pc-heading-line')
const words = (page: Page, at: number) => part(page, at).locator('p').first()
const sheet = (page: Page) => page.locator('.phone-properties')
const row = (page: Page, text: string) => sheet(page).locator('.phone-item').filter({ has: page.getByText(text, { exact: true }) }).first()

/** One of the show's documents, from its screen, once its page has come. */
async function open(page: Page, name: string): Promise<void> {
  await item(page, name).tap()
  await expect(documentBar(page)).toContainText(name)
  await page.waitForTimeout(600)
}
/** The caret where a finger taps, on the side the line starts from and on its first line, or on its
 *  last: a title's box has the small line of its facts over the title. */
async function tapIn(page: Page, where: Locator, low = false): Promise<void> {
  await where.scrollIntoViewIfNeeded()
  const rtl = await where.evaluate((element) => getComputedStyle(element).direction === 'rtl')
  const { width, height } = (await where.boundingBox())!
  await where.tap({ position: { x: rtl ? width - 12 : 12, y: low ? height - 14 : Math.min(12, height / 2) } })
  await page.waitForTimeout(250)
}
async function type(page: Page, where: Locator, text: string, low = false): Promise<void> {
  await tapIn(page, where, low)
  await page.keyboard.type(text)
}
/** Enter in a title, and the caret under it: ProseMirror answers the key on a phone up to 200 ms later. */
async function goUnder(page: Page): Promise<void> {
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
}
const keyboardAway = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
/** Properties, on the part whose words were tapped. */
async function propertiesOf(page: Page, at: number): Promise<void> {
  await tapIn(page, words(page, at))
  await keyboardAway(page)
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  await expect(sheet(page)).toBeVisible()
}
async function insert(page: Page, name: RegExp): Promise<void> {
  await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
  const act = page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name })
  await act.scrollIntoViewIfNeeded()
  await act.tap()
}
/** Back to the show's screen, from whatever is over it; the writing saves as it stops. */
async function toShow(page: Page): Promise<void> {
  await keyboardAway(page)
  await page.waitForTimeout(1200)
  for (let at = 0; at < 4 && !(await project(page).isVisible()); at += 1) await page.goBack()
  await expect(project(page)).toBeVisible()
}

for (const language of LANGUAGES) {
  const w = WALK[language]
  const { show } = SHOW[language]

  test(`${language}: a podcast's journey on a phone, from the show to a published episode`, async ({ page }) => {
    test.setTimeout(150_000)
    page.setDefaultTimeout(10_000)

    await step(1, async () => {
      await newShow(page, language)
      await page.getByText(show, { exact: true }).first().tap()
      await expect(project(page)).toContainText('Episode template')
      await expect(page.getByRole('button', { name: 'Hand off', exact: true })).toHaveAttribute('aria-disabled', 'true')
      await shot(page, `${language}-01-the-show`)
    })

    await step(2, async () => {
      await open(page, 'Episode template')
      await expect(titles(page)).toHaveText([...SHOW[language].template])
      await type(page, words(page, 0), w.intro)
      await type(page, words(page, 2), w.outro)
      await propertiesOf(page, 0)
      await row(page, 'Sound cue').tap()
      await sheet(page).getByRole('textbox', { name: 'Sound cue' }).fill(w.cue)
      await page.keyboard.press('Enter')
      const target = sheet(page).locator('#ed-insp-target-minutes')
      await target.scrollIntoViewIfNeeded()
      await target.fill('20')
      await page.keyboard.press('Enter')
      await shot(page, `${language}-02-the-template`)
      await page.goBack()
      await toShow(page)
    })

    await step(3, async () => {
      await open(page, 'Ideas')
      await type(page, title(page, 0), w.idea[0], true)
      await goUnder(page)
      await page.keyboard.type(w.idea[1])
      await expect(words(page, 0)).toHaveText(w.idea[1])
      // Not a line break in the title for the key.
      expect(await titles(page).first().evaluate((element) => element.textContent)).toBe(w.idea[0])
      await shot(page, `${language}-03-an-idea`)
    })

    await step(4, async () => {
      await propertiesOf(page, 0)
      await row(page, 'Episode').tap()
      await sheet(page).getByText('Interview', { exact: true }).tap()
      await expect(titles(page)).toHaveCount(4)
      await page.waitForTimeout(600)
      await expect(words(page, 0)).toHaveText(w.intro)
      await expect(words(page, 1)).toHaveText(w.idea[1])
      await type(page, title(page, 1), w.topics[0], true)
      await type(page, title(page, 2), w.topics[1], true)
      await shot(page, `${language}-04-the-episode`)
      await toShow(page)
    })

    await waits(5, 'the guest’s page')

    await step(6, async () => {
      await open(page, 'Questions')
      await type(page, title(page, 0), w.theme[0], true)
      await goUnder(page)
      await page.keyboard.type(w.theme[1])
      await toShow(page)
      await open(page, w.idea[0])
      await expect(titles(page).nth(1)).toHaveText(w.topics[0])
      await type(page, words(page, 2), w.question)
      await keyboardAway(page)
      await (await openDocumentMore(page)).getByRole('menuitemcheckbox', { name: 'Questions', exact: true }).tap()
      const theirs = page.getByRole('dialog', { name: 'Questions' })
      await theirs.getByRole('button', { name: `Insert “${w.theme[1]}”` }).tap()
      await expect(writing(page).locator('.ep-question')).toHaveText([w.idea[1], w.question, w.theme[1]])
      await shot(page, `${language}-06-the-questions`)
      await page.goBack()
    })

    await step(7, async () => {
      for (const [at, minutes, reads] of [[1, '9', '9:00'], [2, '12:30', '12:30']] as const) {
        await propertiesOf(page, at)
        const length = sheet(page).getByRole('textbox', { name: 'Length' })
        await length.fill(minutes)
        await length.press('Enter')
        await expect(length).toHaveValue(reads)
        if (at === 2) await shot(page, `${language}-07-the-lengths`)
        await page.goBack()
      }
      await expect(part(page, 2).locator('.ed-section-line')).toContainText('12:30')
    })

    await step(8, async () => {
      await tapIn(page, words(page, 1))
      await insert(page, /^Add break after "/)
      await expect(titles(page)).toHaveCount(5)
      await type(page, words(page, 2), w.tease)
      await insert(page, /^Add sponsor read after "/)
      await expect(titles(page)).toHaveCount(6)
      await type(page, title(page, 3), w.sponsor[0], true)
      await type(page, words(page, 3), w.sponsor[1])
      await propertiesOf(page, 2)
      const ads = sheet(page).getByRole('textbox', { name: 'Ads' })
      await ads.fill('1:30')
      await ads.press('Enter')
      await page.goBack()
      await propertiesOf(page, 3)
      const asked = sheet(page).getByRole('textbox', { name: 'Must say' })
      await asked.scrollIntoViewIfNeeded()
      await asked.fill(w.sponsor[2])
      await asked.blur()
      await expect(sheet(page).locator('.phone-item', { hasText: w.sponsor[2] })).toContainText('In the read')
      await shot(page, `${language}-08-the-break-and-the-read`)
      await page.goBack()
    })

    const parts = page.locator('.rs-phone__parts .phone-item')
    await step(9, async () => {
      const more = await openDocumentMore(page)
      await more.getByRole('menuitemcheckbox', { name: 'Run of show' }).or(more.getByRole('menuitem', { name: 'Run of show' })).first().tap()
      await expect(parts).toHaveCount(6)
      await expect(page.locator('.rs-phone__facts')).toContainText('Over by')
      await shot(page, `${language}-09-over`)
      await parts.filter({ hasText: w.topics[1] }).getByRole('button').first().tap()
      const open = page.getByRole('dialog').last()
      await open.locator('.phone-item').filter({ hasText: 'If it runs long' }).getByRole('button').tap()
      await page.locator('.phone-option').filter({ has: page.getByRole('radio', { name: 'Cut 1st' }) }).tap()
      await open.locator('.phone-item').filter({ hasText: 'Then ends at' }).getByRole('button').tap()
      await expect(parts).toHaveCount(5)
      await expect(page.locator('.rs-phone__facts')).toContainText('Under by')
      await shot(page, `${language}-09-under`)
      await page.goBack()
      await expect(parts).toHaveCount(0)
    })

    await waits(10, 'the guest’s sheet')

    await step(11, async () => {
      await toShow(page)
      await page.getByRole('button', { name: 'Hand off', exact: true }).tap()
      await expect(page.locator('.pb-phone')).toContainText(w.idea[0])
      await shot(page, `${language}-11-hand-off`)
      const [download] = await Promise.all([page.waitForEvent('download'), bar(page).getByRole('button', { name: 'Make the folder' }).tap()])
      // The second topic went to Cuts with the two questions in it.
      const left = wrongIn(await readFolder(download), language, w.topics[1]).filter((each) => !each.includes(w.question) && !each.includes(w.theme[1]))
      expect(left).toEqual([])
      await toShow(page)
    })

    await step(12, async () => {
      await open(page, w.idea[0])
      await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
      for (const stage of ['Recorded', 'Published']) {
        await row(page, 'Stage').scrollIntoViewIfNeeded()
        await row(page, 'Stage').tap()
        await chooseAnswer(page, stage)
        await expect(row(page, 'Stage')).toContainText(stage)
      }
      await shot(page, `${language}-12-published`)
      await page.goBack()
      await toShow(page)
      // A phone saves two seconds after the last change.
      await page.waitForTimeout(2000)
    })

    await test.step('after a reload, it is as it was left', async () => {
      await page.goto('/')
      await page.getByText(show, { exact: true }).first().tap()
      await expect(project(page)).toContainText('All episodes')
      await item(page, 'All episodes').tap()
      const kept = page.locator('.phone-instrument .phone-item').filter({ hasText: w.idea[0] })
      await expect(kept).toContainText('Published')
      await kept.tap()
      await expect(titles(page)).toHaveCount(5)
      await expect(words(page, 0)).toHaveText(w.intro)
      await expect(part(page, 0).getByRole('button', { name: /^Sound cue: / })).toHaveText(w.cue)
      await expect(part(page, 1).locator('.ed-section-line')).toContainText('9:00')
      await expect(words(page, 2)).toHaveText(w.tease)
      await expect(titles(page).nth(3)).toHaveText(w.sponsor[0])
      await shot(page, `${language}-13-after-a-reload`)
    })
  })
}
