/**
 * RECORD THE READ, ON A PHONE (VD-9, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/recording-a-read.md`, in the bars of the phone's rehearsal
 * (`timing-a-rehearsal.md`).
 *
 * In the phone profiles, in English and Arabic: the Teleprompter's settings open it, the red dot
 * and its word are over the controls, a tap on the text pauses it, the browser's Back asks and
 * lets the microphone go, and what is kept is heard back from a section's Properties. The
 * recorder's own rules are the desk's checks (`recording.spec.ts`).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore, writing } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, expectTargets, openProjectByTouch } from './phoneHelpers'
import { expectDotBesideWord, expectMicrophoneLetGo, keptSounds, microphonesHeld, played, refuseMicrophone, withMicrophone } from './microphone'
import { PIECE, writePiece, type ReadAloudLanguage } from './readAloudEngine'

const SHOTS = process.env.VD9_SHOTS
const DAY = Date.UTC(2026, 11, 23, 9, 0, 0)

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOTS}/phone-${test.info().project.name}-${page.viewportSize()!.width}-${name}.png` })
}

const screenOf = (page: Page) => page.getByRole('dialog', { name: 'Teleprompter', exact: true })
const foot = (page: Page) => screenOf(page).getByRole('group', { name: 'Record the read' })
const act = (page: Page, name: string) => foot(page).getByRole('button', { name, exact: true })
const said = (page: Page) => foot(page).getByRole('status')
const question = (page: Page) => page.getByRole('alertdialog', { name: 'Keep this recording?' })
const at = (page: Page, seconds: number) => page.clock.setFixedTime(DAY + seconds * 1000)

async function open(page: Page, language: ReadAloudLanguage): Promise<void> {
  await withMicrophone(page)
  await page.setViewportSize({ width: 375, height: 667 })
  await at(page, 0)
  await writePiece(page, language)
  await openProjectByTouch(page, PIECE[language].project)
  await expect(writing(page)).toContainText(PIECE[language].sections[0].body.slice(0, 12))
}

async function choose(page: Page): Promise<void> {
  const more = await openDocumentMore(page)
  await more.getByText('Teleprompter', { exact: true }).tap()
  await screenOf(page).getByRole('button', { name: 'Teleprompter settings' }).tap()
  const sheet = page.getByRole('dialog', { name: 'Teleprompter settings' })
  await shot(page, 'settings')
  await sheet.getByText('Record the read', { exact: true }).tap()
  await expect(sheet).toHaveCount(0)
  await expect(foot(page)).toBeVisible()
}

for (const language of ['en', 'ar'] as const) {
  test(`${language}: recorded with the controls at the foot, and heard back in Properties`, async ({ page }) => {
    await open(page, language)
    await choose(page)
    await expect(screenOf(page).locator('.tp-countdown')).toHaveText('3')
    await shot(page, `${language}-counting`)
    await expect(said(page)).toHaveText('Recording')
    await expect(foot(page).locator('[data-recording="true"]')).toBeVisible()
    await expectDotBesideWord(foot(page))
    await expectTargets(foot(page))
    await at(page, 14)
    await shot(page, `${language}-recording`)
    await page.setViewportSize({ width: 320, height: 568 })
    await expectInsideWindow(page, [foot(page)])
    await expectNoSidewaysScroll(page, 'a recording at 320')
    await shot(page, `${language}-recording`)
    await page.setViewportSize({ width: 375, height: 667 })
    await page.waitForTimeout(800)
    await act(page, 'Next').tap()

    // A tap on the text pauses it, and again goes on.
    const text = screenOf(page).locator('.tp-scroll')
    await text.tap({ position: { x: 180, y: 300 } })
    await expect(said(page)).toHaveText('Paused')
    await expect(foot(page).locator('[data-recording="false"]')).toBeVisible()
    await shot(page, `${language}-paused`)
    await text.tap({ position: { x: 180, y: 300 } })
    await expect(said(page)).toHaveText('Recording')
    await page.waitForTimeout(500)
    await at(page, 20)
    await act(page, 'Next').tap()

    // Back asks, and the microphone is let go; Back again goes on with it taken again.
    await page.goBack()
    await expect(question(page)).toContainText('The total time for 2 of 3 sections was 0:20.')
    await expectMicrophoneLetGo(page)
    await shot(page, `${language}-question`)
    await page.goBack()
    await expect(question(page)).toHaveCount(0)
    await act(page, 'Resume').tap()
    await expect(said(page)).toHaveText('Recording')
    expect(await microphonesHeld(page)).toBe(1)
    await screenOf(page).getByRole('button', { name: 'Done' }).tap()
    await question(page).getByRole('button', { name: 'Yes', exact: true }).tap()
    await expect(screenOf(page)).toHaveCount(0)
    const outline = page.getByRole('dialog').filter({ hasText: PIECE[language].sections[2].title })
    await expect(outline).toContainText('read 0:14')
    await expectMicrophoneLetGo(page)
    expect((await keptSounds(page)).map((sound) => sound.section)).toEqual(expect.arrayContaining(['s1', 's2']))
    await page.goBack()
    await expect(outline).toHaveCount(0)
    await expect(writing(page)).toBeVisible()

    await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
    const properties = page.getByRole('dialog').first()
    const row = properties.locator('.phone-item', { hasText: 'Recording' }).filter({ has: page.getByRole('button', { name: 'Play', exact: true }) })
    await row.scrollIntoViewIfNeeded()
    await expect(row).toContainText('0:14')
    await expectTargets(row)
    await expectNoSidewaysScroll(page, 'Properties')
    await shot(page, `${language}-properties`)
    await row.getByRole('button', { name: 'Play', exact: true }).tap()
    await expect(properties.getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
    await expect.poll(() => played(page)).toBeGreaterThan(0.3)
    await expect(row.getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout: 10_000 })
    const clear = properties.getByText('Clear recording', { exact: true })
    await clear.scrollIntoViewIfNeeded()
    await shot(page, `${language}-document`)
    await clear.tap()
    await expect(page.getByText('Recording cleared.')).toBeVisible()
    await expect(clear).toHaveCount(0)
    await expect(properties).toContainText('Your read')
    expect(await keptSounds(page)).toEqual([])
  })

  test(`${language}: blocked, it says so with the way out, and goes on as a rehearsal`, async ({ page }) => {
    await open(page, language)
    await refuseMicrophone(page, 'NotAllowedError')
    await choose(page)
    const blocked = page.getByRole('alertdialog', { name: 'The microphone is blocked' })
    await expect(blocked).toContainText('Allow it for this page in the browser’s settings, then try again.')
    await expectInsideWindow(page, [blocked])
    await shot(page, `${language}-blocked`)
    await blocked.getByRole('button', { name: 'Continue without microphone' }).tap()
    await expect(screenOf(page).getByRole('group', { name: 'Rehearse timings' })).toBeVisible()
    await screenOf(page).getByRole('button', { name: 'Done' }).tap()
    await expect(screenOf(page).getByRole('button', { name: 'Teleprompter settings' })).toBeVisible()
    expect(await microphonesHeld(page)).toBe(0)
  })
}
