/**
 * READ ALOUD, ON A PHONE (VD-7, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/hearing-the-writing-read-aloud.md`; the bar at the page's foot is
 * `a-finding-at-the-pages-foot.md`'s.
 *
 * In the phone profiles, in English and Arabic: the document's More opens it over the document's
 * own page, it reads from what is on screen where there is no caret, the page follows, the
 * controls are in the thumb's reach and inside the window at 375 and 320, the settings are a
 * sheet, and the browser's Back closes it. The desk's checks are `readAloud.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { documentBar, openDocumentMore, writing } from './phoneDocument'
import { chooseAnswer, expectInsideWindow, expectNoSidewaysScroll, expectTargets, openProjectByTouch } from './phoneHelpers'
import {
  PIECE,
  VOICES,
  endStretch,
  expectSaying,
  lastSaid,
  markedBox,
  markedWords,
  placeEngine,
  said,
  sayWord,
  speaking,
  strayCancels,
  writePiece,
  type EngineOptions,
  type ReadAloudLanguage,
  listenIn,
  spokenFor,
} from './readAloudEngine'

const SHOTS = process.env.VD7_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const controls = (page: Page) => page.getByRole('group', { name: 'Read Aloud', exact: true })
const act = (page: Page, name: string) => controls(page).getByRole('button', { name, exact: true })
const lines = (language: ReadAloudLanguage) => PIECE[language].sections.flatMap((section) => section.body.split(/(?<=[.])\s+/))

async function open(page: Page, language: ReadAloudLanguage, options: EngineOptions = {}, piece: Parameters<typeof writePiece>[2] = {}): Promise<void> {
  await page.setViewportSize({ width: 375, height: 667 })
  await placeEngine(page, options)
  await writePiece(page, language, piece)
  await openProjectByTouch(page, PIECE[language].project)
  await expect(writing(page)).toContainText((piece.sections ?? PIECE[language].sections)[0].body.slice(0, 12))
}

async function readAloud(page: Page): Promise<void> {
  const more = await openDocumentMore(page)
  await more.getByText('Read Aloud', { exact: true }).tap()
  await expect(controls(page)).toBeVisible()
}

for (const language of ['en', 'ar'] as const) {
  test(`${language}: from More, over the page, with the controls at the foot`, async ({ page }) => {
    await open(page, language, { loose: true })
    await readAloud(page)
    await expectSaying(page, lines(language)[0]!)
    await sayWord(page)
    const word = (await sayWord(page))!
    await expect.poll(() => markedWords(page)).toBe(word)
    await shot(page, `${language}-reading`)
    // The document's own page and its bar stay, with no keyboard up.
    await expect(documentBar(page)).toBeVisible()
    await expect(writing(page)).toBeVisible()
    await expectInsideWindow(page, [controls(page)])
    await expectTargets(controls(page))
    await expectNoSidewaysScroll(page, 'Read Aloud at 375')
    const box = (await controls(page).boundingBox())!
    expect(Math.round(box.y + box.height)).toBe(667)

    await act(page, 'Pause').tap()
    expect(await speaking(page)).toBe(false)
    await act(page, 'Play').tap()
    await expect.poll(() => lastSaid(page)).toBe(lines(language)[0]!.split(' ').slice(1).join(' '))
    await act(page, 'Next section').tap()
    await expectSaying(page, lines(language)[3]!)

    await act(page, 'Read Aloud settings').tap()
    const sheet = page.getByRole('dialog', { name: 'Read Aloud settings' })
    await expect(sheet).toBeVisible()
    await shot(page, `${language}-settings`)
    await expectNoSidewaysScroll(page, 'its settings at 375')
    await sheet.getByRole('button', { name: language === 'ar' ? /Arabic voice/ : /English voice/ }).tap()
    await chooseAnswer(page, language === 'ar' ? 'Laila \\(Saudi Arabia\\)' : 'Daniel \\(United Kingdom\\)')
    await expect.poll(async () => (await said(page)).at(-1)?.voice).toBe(language === 'ar' ? 'Laila' : 'Daniel')
    await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).tap()
    await expect(page.getByRole('dialog')).toHaveCount(0)

    await page.setViewportSize({ width: 320, height: 568 })
    await expectInsideWindow(page, [controls(page)])
    await expectNoSidewaysScroll(page, 'Read Aloud at 320')
    await act(page, 'Close').tap()
    await expect(controls(page)).toHaveCount(0)
    expect(await speaking(page)).toBe(false)
    expect(await markedWords(page)).toBe('')
    expect(await strayCancels(page)).toBe(0)
  })
}

test('it starts at what is on screen, follows the words above its controls, and Back closes it', async ({ page }) => {
  const sections = Array.from({ length: 10 }, (_, at) => ({
    title: `Part ${at + 1}`,
    body: `Part ${at + 1} begins here. ${'It goes on along the river for a while and says a little more. '.repeat(5).trim()}`,
  }))
  await open(page, 'en', {}, { sections })
  await page.getByText('Part 5 begins here.').first().evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 80))
  await page.waitForTimeout(300)
  await readAloud(page)
  await expect.poll(() => lastSaid(page)).toBe('Part 5 begins here.')
  const inView = async () => {
    const box = await markedBox(page)
    const foot = (await controls(page).boundingBox())!.y
    return box !== null && box.top > 48 && box.bottom < foot
  }
  await sayWord(page)
  await expect.poll(inView).toBe(true)
  for (let step = 0; step < 14; step += 1) {
    await endStretch(page)
    await page.waitForTimeout(40)
    await sayWord(page)
  }
  await expect.poll(inView).toBe(true)
  await page.goBack()
  await expect(controls(page)).toHaveCount(0)
  expect(await speaking(page)).toBe(false)
  await expect(writing(page)).toBeVisible()
})

test('the last words clear the controls, and no voice is said there', async ({ page }) => {
  await open(page, 'ar', { voices: [VOICES.samantha!, VOICES.onlineArabic!] })
  await readAloud(page)
  await expect(controls(page)).toContainText('No Arabic voice on this device.')
  await expect(act(page, 'Play')).toBeDisabled()
  expect(await said(page)).toEqual([])
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(200)
  const last = await page.getByText(lines('ar')[5]!).boundingBox()
  expect(last!.y + last!.height).toBeLessThan((await controls(page).boundingBox())!.y)
  await shot(page, 'ar-no-voice')
})

test('the page opened from the document’s other screens closes it', async ({ page }) => {
  await open(page, 'en')
  await readAloud(page)
  await expect.poll(() => speaking(page)).toBe(true)
  const more = await openDocumentMore(page)
  await more.getByText('Teleprompter', { exact: true }).tap()
  await expect.poll(() => speaking(page)).toBe(false)
  await page.getByRole('button', { name: 'Done' }).first().tap()
  await expect(controls(page)).toHaveCount(0)
})

test('speaks with the engine’s own voice', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await listenIn(page)
  await writePiece(page, 'ar')
  await openProjectByTouch(page, PIECE.ar.project)
  await readAloud(page)
  await expect.poll(() => markedWords(page), { timeout: 15_000, intervals: [60] }).not.toBe('')
  await expect.poll(() => spokenFor(page).then((given) => given.length), { timeout: 20_000 }).toBeGreaterThan(1)
})
