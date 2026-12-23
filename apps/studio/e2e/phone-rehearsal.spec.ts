/**
 * REHEARSE TIMINGS, ON A PHONE (VD-8, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/timing-a-rehearsal.md`; the bars are the Teleprompter's
 * (`the-prompter-on-a-phone-and-a-tablet.md`).
 *
 * In the phone profiles, in English and Arabic: the Teleprompter's settings open it, its controls
 * are at the foot in the thumb's reach, a tap on the text pauses and a drag only moves it, the
 * browser's Back asks and never loses the times, and what is kept shows in the Outline's rows and
 * in Properties. The clock's own rules are the desk's checks (`rehearsal.spec.ts`).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { countWords } from '@katib/core'
import { openDocumentMore, writing } from './phoneDocument'
import { boxOf, expectInsideWindow, expectNoSidewaysScroll, expectTargets, openProjectByTouch } from './phoneHelpers'
import { PIECE, writePiece, type ReadAloudLanguage } from './readAloudEngine'

const SHOTS = process.env.VD8_SHOTS
const DAY = Date.UTC(2026, 11, 23, 9, 0, 0)

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const screenOf = (page: Page) => page.getByRole('dialog', { name: 'Teleprompter', exact: true })
const foot = (page: Page) => screenOf(page).getByRole('group', { name: 'Rehearse timings' })
const act = (page: Page, name: string) => foot(page).getByRole('button', { name, exact: true })
const sectionTime = (page: Page) => foot(page).getByRole('timer', { name: 'This section' })
const total = (page: Page) => foot(page).getByRole('timer', { name: 'Total' })
const place = (page: Page) => screenOf(page).locator('.phone-prompter__top .phone-bar__state')
const question = (page: Page) => page.getByRole('alertdialog', { name: 'Keep these timings?' })
const at = (page: Page, seconds: number) => page.clock.setFixedTime(DAY + seconds * 1000)

async function open(page: Page, language: ReadAloudLanguage, piece: Parameters<typeof writePiece>[2] = {}): Promise<void> {
  await page.setViewportSize({ width: 375, height: 667 })
  await at(page, 0)
  await writePiece(page, language, piece)
  await openProjectByTouch(page, PIECE[language].project)
  await expect(writing(page)).toContainText((piece.sections ?? PIECE[language].sections)[0].body.slice(0, 12))
}

async function rehearse(page: Page): Promise<void> {
  const more = await openDocumentMore(page)
  await more.getByText('Teleprompter', { exact: true }).tap()
  await screenOf(page).getByRole('button', { name: 'Teleprompter settings' }).tap()
  const sheet = page.getByRole('dialog', { name: 'Teleprompter settings' })
  await shot(page, 'settings')
  await sheet.getByText('Rehearse timings', { exact: true }).tap()
  await expect(sheet).toHaveCount(0)
  await expect(foot(page)).toBeVisible()
  await expect(sectionTime(page)).toHaveText('0:00')
}

for (const language of ['en', 'ar'] as const) {
  const words = PIECE[language]

  test(`${language}: read once, its controls at the foot, and the times in the Outline and Properties`, async ({ page }) => {
    await open(page, language)
    await rehearse(page)
    await expect(place(page)).toHaveText('Section 1 of 3')
    await expect(screenOf(page).locator('.phone-bar__title-line')).toHaveText(words.sections[0].title)
    // The section stands clear of the bar over it.
    const bar = await boxOf(screenOf(page).locator('.phone-prompter__top'))
    const head = await boxOf(screenOf(page).locator('.tp-block').first())
    expect(head.y).toBeGreaterThanOrEqual(bar.y + bar.height)
    expect(head.y).toBeLessThan(bar.y + bar.height + 40)

    await expectTargets(foot(page))
    await expectInsideWindow(page, [foot(page)])
    await expectNoSidewaysScroll(page, 'a rehearsal at 375')
    const box = await boxOf(foot(page))
    expect(Math.round(box.y + box.height)).toBe(667)
    await at(page, 14)
    await expect(sectionTime(page)).toHaveText('0:14')
    await shot(page, `${language}-rehearsing`)
    await page.setViewportSize({ width: 320, height: 568 })
    await expectInsideWindow(page, [foot(page)])
    await expectNoSidewaysScroll(page, 'a rehearsal at 320')
    await page.setViewportSize({ width: 375, height: 667 })

    await act(page, 'Next').tap()
    await expect(place(page)).toHaveText('Section 2 of 3')
    await expect(total(page)).toHaveText('0:14')
    // A tap on the text pauses, and again goes on.
    const text = screenOf(page).locator('.tp-scroll')
    await at(page, 20)
    await text.tap({ position: { x: 180, y: 300 } })
    await expect(foot(page).getByRole('status')).toHaveText('Paused')
    await at(page, 50)
    await expect(sectionTime(page)).toHaveText('0:06')
    await shot(page, `${language}-paused`)
    await text.tap({ position: { x: 180, y: 300 } })
    await expect(act(page, 'Pause')).toBeVisible()
    await act(page, 'Repeat').tap()
    await expect(sectionTime(page)).toHaveText('0:00')
    await at(page, 58)
    await act(page, 'Next').tap()
    await expect(place(page)).toHaveText('Section 3 of 3')
    await at(page, 63)
    await act(page, 'Next').tap()
    await expect(question(page)).toContainText('The total time was 0:27.')
    await shot(page, `${language}-question`)

    // Back goes back to the rehearsal, and Back again asks again: nothing is lost by it.
    await page.goBack()
    await expect(question(page)).toHaveCount(0)
    await expect(foot(page).getByRole('status')).toHaveText('Paused')
    await page.goBack()
    await expect(question(page)).toBeVisible()
    await page.goBack()
    await expect(question(page)).toHaveCount(0)
    await screenOf(page).getByRole('button', { name: 'Done' }).tap()
    await question(page).getByRole('button', { name: 'Yes', exact: true }).tap()

    // The times together: the Outline, over the page.
    await expect(screenOf(page)).toHaveCount(0)
    const outline = page.getByRole('dialog').filter({ hasText: words.sections[2].title })
    await expect(outline).toContainText('read 0:14')
    await expect(outline).toContainText('read 0:08')
    await expect(outline).toContainText('read 0:05')
    await expectNoSidewaysScroll(page, 'the Outline')
    await shot(page, `${language}-outline`)
    await page.goBack()
    await expect(outline).toHaveCount(0)
    await expect(writing(page)).toBeVisible()

    await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
    const properties = page.getByRole('dialog').first()
    const wpm = Math.round((words.sections.reduce((sum, section) => sum + countWords(section.body), 0) * 60) / 27)
    await expect(properties).toContainText('0:14')
    await expect(properties).toContainText('0:27 · ')
    await expect(properties).toContainText(`At ${wpm} words a minute.`)
    await properties.getByText('Clear timings', { exact: true }).scrollIntoViewIfNeeded()
    await expectNoSidewaysScroll(page, 'Properties')
    await shot(page, `${language}-properties`)
    if (wpm >= 60) {
      await properties.getByText('Use as my pace', { exact: true }).tap()
      await expect(page.getByText(`Your speaking pace is ${wpm} words a minute.`)).toBeVisible()
      await expect(properties).toContainText('This is your pace now.')
    }
    await properties.getByText('Clear timings', { exact: true }).tap()
    await expect(properties).not.toContainText('Your read')
  })
}

test('No leaves nothing, and Done with no section ended asks nothing', async ({ page }) => {
  await open(page, 'en')
  await rehearse(page)
  await at(page, 4)
  await screenOf(page).getByRole('button', { name: 'Done' }).tap()
  await expect(question(page)).toHaveCount(0)
  await expect(foot(page)).toHaveCount(0)
  await expect(screenOf(page).getByRole('button', { name: 'Play', exact: true })).toBeVisible()

  await screenOf(page).getByRole('button', { name: 'Teleprompter settings' }).tap()
  await page.getByRole('dialog', { name: 'Teleprompter settings' }).getByText('Rehearse timings', { exact: true }).tap()
  await at(page, 9)
  await act(page, 'Next').tap()
  await page.goBack()
  await expect(question(page)).toContainText('The total time for 1 of 3 sections was 0:05.')
  await question(page).getByRole('button', { name: 'No', exact: true }).tap()
  await expect(foot(page)).toHaveCount(0)
  await screenOf(page).getByRole('button', { name: 'Done' }).tap()
  await expect(screenOf(page)).toHaveCount(0)
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  await expect(page.getByRole('dialog').first()).toContainText('Runtime')
  await expect(page.getByRole('dialog').first()).not.toContainText('Your read')
})

test('a drag moves the text and not the clock, and Next brings the next section under the bar', async ({ page }) => {
  const long = Array.from({ length: 20 }, (_, i) => `Sentence number ${i + 1} is here to be read aloud.`).join(' ')
  await open(page, 'en', { sections: [{ title: 'One', body: long }, { title: 'Two', body: long }] })
  await rehearse(page)
  const text = screenOf(page).locator('.tp-scroll')
  const scrolled = () => text.evaluate((element) => element.scrollTop)
  const before = await scrolled()
  await page.waitForTimeout(600)
  expect(await scrolled(), 'the script stands still').toBe(before)
  await text.evaluate((element) => {
    // WebKit on a Mac has no `Touch` to construct, so the event is given its touches by hand.
    const finger = (type: string, ys: number[]) =>
      element.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches: ys.map((clientY) => ({ clientX: 180, clientY })) }))
    finger('touchstart', [400])
    finger('touchmove', [300])
    finger('touchend', [])
    element.scrollTop += 100
  })
  await expect(foot(page).getByRole('status')).toHaveText('')
  await expect(act(page, 'Pause')).toBeVisible()
  await act(page, 'Next').tap()
  const bar = await boxOf(screenOf(page).locator('.phone-prompter__top'))
  await expect.poll(async () => Math.round((await boxOf(screenOf(page).locator('.tp-block').nth(1))).y - bar.y - bar.height)).toBeLessThan(40)
})
