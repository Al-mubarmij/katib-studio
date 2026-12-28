/**
 * A FACE AND A SIZE FOR EACH LANGUAGE IN THE PROMPTER, ON A PHONE (VD-10, ADR 0257; ADR 0246, the
 * checks first). The record is `reference/patterns/a-face-and-a-size-for-each-language.md`; the
 * desk's checks are `prompterType.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore, writing } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, openProjectByTouch } from './phoneHelpers'
import { PIECE, writePiece } from './readAloudEngine'
import { ARABIC_WITH_LATIN, clockOf, lineWith, LONG, NASKH, NEWSREADER, placeOf, PLEX, runOf, SECTIONS, VOCALISED, worn } from './prompterTypeSeed'
import { reloadInLibrary } from './library'

// Firefox's fresh profile raises "A new version of Katib Studio is ready." over the settings, as
// `sameProjectTwice.spec.ts` says; it is not this unit's.
test.use({ serviceWorkers: 'block' })

const SHOTS = process.env.VD10_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const screenOf = (page: Page) => page.getByRole('dialog', { name: 'Teleprompter', exact: true })
const sheet = (page: Page) => page.locator('.phone-full-sheet')
const group = (page: Page, language: string) => sheet(page).locator('.phone-group', { has: page.getByRole('heading', { name: language, exact: true }) })
const size = (page: Page, language: string) => group(page, language).locator('.phone-stepper__value')

async function openPrompter(page: Page): Promise<void> {
  const more = await openDocumentMore(page)
  await more.getByText('Teleprompter', { exact: true }).tap()
  await expect(screenOf(page).locator('.tp-scroll')).toBeVisible()
}
async function open(page: Page, language: 'en' | 'ar', sections: readonly { title: string; body: string }[] = SECTIONS): Promise<void> {
  await page.setViewportSize({ width: 375, height: 667 })
  await writePiece(page, language, { sections })
  await openProjectByTouch(page, PIECE[language].project)
  await expect(writing(page)).toBeVisible()
  await openPrompter(page)
}
const openSheet = async (page: Page) => {
  await screenOf(page).getByRole('button', { name: 'Teleprompter settings' }).tap()
  await expect(sheet(page)).toBeVisible()
}
const closeSheet = async (page: Page) => {
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  await expect(sheet(page)).toBeHidden()
}
async function choose(page: Page, language: string, face: string): Promise<void> {
  await group(page, language).locator('button.phone-choice', { hasText: 'Font' }).tap()
  await expect(sheet(page).locator('.phone-sheet__title')).toHaveText('Font')
  await sheet(page).getByRole('group', { name: `${language} font` }).getByText(face, { exact: true }).tap()
  await expect(sheet(page).locator('.phone-sheet__title')).toHaveText('Teleprompter settings')
}
async function step(page: Page, language: string, to: number): Promise<void> {
  const now = parseInt(await size(page, language).innerText(), 10)
  const button = group(page, language).getByRole('button', { name: `${to > now ? 'Increase' : 'Decrease'} ${language} type size` })
  for (let i = 0; i < Math.abs(to - now) / 4; i += 1) await button.tap()
  await expect(size(page, language)).toHaveText(`${to} pt`)
}

for (const language of ['en', 'ar'] as const) {
  test(`${language}: each language’s font and size in the settings, on every line, and there after a reload`, async ({ page }) => {
    await open(page, language)
    expect(await worn(lineWith(page, VOCALISED))).toMatchObject({ size: 32, family: PLEX })
    await openSheet(page)
    await expect(size(page, 'Arabic')).toHaveText('24 pt')
    await expect(size(page, 'English')).toHaveText('24 pt')
    await expect(sheet(page).locator('.phone-stepper')).toHaveCount(2)
    await expect(group(page, 'Arabic').locator('.phone-choice__answer')).toHaveText('IBM Plex Sans Arabic')
    await expect(group(page, 'English').locator('.phone-choice__answer')).toHaveText('IBM Plex Sans')
    expect((await group(page, 'Arabic').locator('button.phone-choice').boundingBox())!.height).toBeGreaterThanOrEqual(44)
    await shot(page, `${language}-settings`)
    await choose(page, 'Arabic', 'Noto Naskh Arabic')
    await step(page, 'Arabic', 32)
    await choose(page, 'English', 'Newsreader')
    await shot(page, `${language}-settings-set`)
    await closeSheet(page)
    const both = async () => {
      expect(await worn(lineWith(page, VOCALISED))).toMatchObject({ size: 43, lineHeight: 1.5, family: NASKH })
      expect(await worn(lineWith(page, 'The market opens'))).toMatchObject({ size: 32, family: NEWSREADER })
      expect(await worn(runOf(lineWith(page, ARABIC_WITH_LATIN), 'NASA'))).toMatchObject({ size: 43, family: NEWSREADER })
    }
    await both()
    await expectNoSidewaysScroll(page, 'the Teleprompter in two sizes')
    await shot(page, `${language}-prompter`)
    await screenOf(page).getByRole('button', { name: 'Next section', exact: true }).tap()
    await shot(page, `${language}-prompter-second`)
    await reloadInLibrary(page)
    await expect(writing(page).or(page.locator('.project-card, .phone-item').first()).first()).toBeVisible()
    if (!(await writing(page).isVisible())) await openProjectByTouch(page, PIECE[language].project)
    await openPrompter(page)
    await both()
  })
}

test('the place, the time left and the section hold when the size changes, and Rehearse timings reads in the same type', async ({ page }) => {
  await open(page, 'en', LONG)
  const screen = screenOf(page)
  await page.locator('.tp-scroll').evaluate((el) => {
    const line = el.querySelectorAll('.tp-line')[30]!
    const box = el.getBoundingClientRect()
    el.scrollTop += line.getBoundingClientRect().top + 12 - (box.top + box.height * 0.4)
  })
  await page.waitForTimeout(400)
  const before = await placeOf(page)
  const left = (await clockOf(screen.locator('.phone-prompter__clock'))).left
  await openSheet(page)
  await step(page, 'Arabic', 48)
  await choose(page, 'Arabic', 'Noto Naskh Arabic')
  await step(page, 'English', 28)
  await closeSheet(page)
  await page.waitForTimeout(400)
  const after = await placeOf(page)
  expect(after.index).toBe(before.index)
  expect(Math.abs((await clockOf(screen.locator('.phone-prompter__clock'))).left - left)).toBeLessThanOrEqual(2)
  await expect(screen.locator('.phone-bar__state')).toHaveText('Section 2 of 2')
  // A section jump still stands its section on the reading line.
  await screen.getByRole('button', { name: 'Previous section', exact: true }).tap()
  await expect(screen.locator('.phone-bar__state')).toHaveText('Section 1 of 2')
  await openSheet(page)
  await sheet(page).getByText('Rehearse timings', { exact: true }).tap()
  await expect(screen.getByRole('timer', { name: 'This section' })).toBeVisible()
  expect(await worn(lineWith(page, 'يفتح السوق').first())).toMatchObject({ size: 64, family: NASKH })
  await openSheet(page)
  await step(page, 'Arabic', 40)
  await shot(page, 'rehearsing-settings')
  await closeSheet(page)
  expect(await worn(lineWith(page, 'يفتح السوق').first())).toMatchObject({ size: 53, family: NASKH })
  await shot(page, 'rehearsing')
})

test('the settings fit a small phone', async ({ page }) => {
  await open(page, 'ar')
  await page.setViewportSize({ width: 320, height: 568 })
  await openSheet(page)
  await expectNoSidewaysScroll(page, 'the settings at 320')
  await expectInsideWindow(page, [group(page, 'Arabic').locator('.phone-stepper'), group(page, 'Arabic').locator('button.phone-choice')])
  await shot(page, 'settings')
})
