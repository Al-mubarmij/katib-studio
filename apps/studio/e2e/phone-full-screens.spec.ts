/**
 * A document's full screens on a phone (P2E; ADR 0247; the phone design's §6.17 to §6.19, mocks
 * 31, 32, 33, 72 and 72b): More ▸ Teleprompter, Preview and Side by side each open over the
 * whole screen with a bar of their own, and Done (or the browser's Back) returns to the page.
 *
 *  · The Teleprompter opens at the section that was on screen, in the prompter's own theme, its
 *    bars shown while paused and gone while it plays; a tap on the text plays and pauses, a drag
 *    pauses; its settings are a sheet with the desk's rows; Done lands at the section the read
 *    reached.
 *  · Preview is titled by its frame, with the player, the scrubber, the controls and the
 *    sections; a section's row moves the playhead; the gear's layers are a sheet.
 *  · Side by side, in a Campaign: the alternatives, the one in the hand-off ticked, each part's
 *    rows, an alternative's own page and its "Why this one".
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium) at 375×812 and 430×932,
 * in English (the tutorial's script) and Arabic (a new Arabic project). Pictures at 375 and 430
 * beside the mocks go to `P2_SHOTS` (the builder's scratchpad) or `e2e-shots/P2E/` (not
 * committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { ARABIC, documentBar, documentTitle, openArabicProject, openDocumentMore, openTutorialScript, writing } from './phoneDocument'
import { boxOf, expectNoSidewaysScroll, MIN_TARGET, newProjectByTouch, openStudio, PHONE_SIZES } from './phoneHelpers'

const SHOTS = `${process.env.P2_SHOTS ?? 'e2e-shots'}/P2E`

const screenOf = (page: Page, name: string) => page.getByRole('dialog', { name, exact: true })
const sheetOf = (page: Page) => page.locator('.phone-full-sheet')

/** Every running animation done; one cancelled on the way counts as done. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

async function shoot(page: Page, name: string, width: number): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/${name}-${width}-${test.info().project.name}.png` })
}

/** More ▸ [a full screen]. */
async function openFromMore(page: Page, row: string, screen: string): Promise<Locator> {
  const more = await openDocumentMore(page)
  let menu = more
  // The lenses are More's own rows, or its View options' (the phone design's §6.3).
  if ((await more.getByRole('menuitemcheckbox', { name: row, exact: true }).count()) === 0) {
    await more.getByRole('menuitem', { name: 'View options', exact: true }).tap()
    menu = page.getByRole('menu', { name: 'View options' })
    await expect(menu).toBeVisible()
  }
  await menu.getByRole('menuitemcheckbox', { name: row, exact: true }).tap()
  const full = screenOf(page, screen)
  await expect(full).toBeVisible()
  await settled(page)
  return full
}

/** The full screen covers the window and the page behind takes no finger. */
async function expectWholeScreen(page: Page, full: Locator, size: { width: number; height: number }): Promise<void> {
  const box = await boxOf(full)
  expect(box.x).toBe(0)
  expect(box.y).toBe(0)
  expect(Math.round(box.width)).toBe(size.width)
  expect(Math.round(box.height)).toBe(size.height)
  expect(await page.locator('#root').evaluate((root) => (root as HTMLElement).inert)).toBe(true)
}

/** The page scrolled until a section is the first one on screen, its title just gone above. */
async function scrollToSection(page: Page, index: number): Promise<string> {
  const heading = page.locator('.ProseMirror .pc-section').nth(index).locator('.pc-heading-text')
  await heading.evaluate((element) => {
    const top = element.getBoundingClientRect().top + window.scrollY
    window.scrollTo(0, top + 12)
  })
  await page.waitForTimeout(400)
  return (await heading.innerText()).trim()
}

/** Two alternatives' words, part by part. */
const WORDS = {
  first: { proposition: 'Wordtrail, a language app built around word histories.', pillar: 'Each entry shows where a word came from and how it changed on the way to its current meaning.' },
  second: { proposition: 'Wordtrail is free to start.', pillar: 'The first 500 people to use the link in the description get three months of the full plan at no charge.' },
} as const

/** A Message's two parts written, at a writer's pace. */
async function writeParts(page: Page, words: { proposition: string; pillar: string }): Promise<void> {
  const sections = page.locator('.ProseMirror .pc-section')
  for (const [index, text] of [words.proposition, words.pillar].entries()) {
    await sections.nth(index).locator('.pc-para').first().tap()
    await page.waitForTimeout(150)
    await page.keyboard.insertText(text)
    await page.waitForTimeout(150)
  }
  await expect(sections.nth(1).locator('.pc-para').first()).toHaveText(words.pillar)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  // On a phone the project saves as it changes (ADR 0247 point 7); Side by side reads the
  // other alternative as it is saved, so wait for the words in the store.
  await expect
    .poll(() =>
      page.evaluate(async (line) => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open('katib-studio')
          request.onsuccess = () => resolve(request.result)
          request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
        })
        const all = await new Promise<unknown[]>((resolve, reject) => {
          const request = db.transaction('documents', 'readonly').objectStore('documents').getAll()
          request.onsuccess = () => resolve(request.result as unknown[])
          request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
        })
        db.close()
        return JSON.stringify(all).includes(line)
      }, words.pillar),
    )
    .toBe(true)
}

for (const size of PHONE_SIZES) {
  test.describe(`the full screens at ${size.width}×${size.height}`, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test('the Teleprompter: opens where the page was, plays on a tap, its settings, Done at the place it reached', async ({ page }) => {
      await openTutorialScript(page)
      const sections = page.locator('.ProseMirror .pc-section')
      const total = await sections.count()
      expect(total).toBeGreaterThan(3)
      const third = await scrollToSection(page, 2)

      const full = await openFromMore(page, 'Teleprompter', 'Teleprompter')
      await expectWholeScreen(page, full, size)
      await expectNoSidewaysScroll(page, 'the Teleprompter')

      // Paused: the bar at the top (the gear, the section and its place, Done) and the foot.
      const top = full.locator('.phone-prompter__top')
      const foot = full.locator('.phone-prompter__foot')
      await expect(top).toBeVisible()
      await expect(foot).toBeVisible()
      await expect(top.locator('.phone-bar__title-line')).toHaveText(third)
      await expect(top.locator('.phone-bar__state')).toHaveText(`Section 3 of ${total}`)
      await expect(top.getByRole('button', { name: 'Teleprompter settings' })).toBeVisible()
      await expect(top.getByRole('button', { name: 'Done' })).toBeVisible()
      await expect(foot.locator('.phone-prompter__clock')).toHaveText(/^~\d\d:\d\d elapsed · ~\d\d:\d\d left$/)
      for (const name of ['Restart', 'Previous section', 'Play', 'Next section']) {
        const act = foot.getByRole('button', { name, exact: true })
        const box = await boxOf(act)
        expect(Math.min(box.width, box.height), `${name} is a full target`).toBeGreaterThanOrEqual(MIN_TARGET)
      }
      // The prompter's own theme: dark, the text at 24pt (32px), the reading line at 40%.
      expect(await full.getAttribute('data-tp-theme')).toBe('dark')
      expect(await full.locator('.tp-scroll').evaluate((element) => getComputedStyle(element).fontSize)).toBe('32px')
      const stage = await boxOf(full.locator('.tp-stage'))
      const header = await boxOf(full.locator('.tp-block').nth(2).locator('.tp-cue'))
      expect(Math.abs(header.y - (stage.y + stage.height * 0.4)), 'the section stands at the reading line').toBeLessThan(40)
      await shoot(page, '31-prompter-paused', size.width)

      // The settings: Rehearse timings (VD-8), Record the read (VD-9), then the desk's rows in the desk's order, Column width left out.
      await top.getByRole('button', { name: 'Teleprompter settings' }).tap()
      const sheet = sheetOf(page)
      await expect(sheet).toBeVisible()
      await settled(page)
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Teleprompter settings')
      const labels = (await sheet.locator('.phone-item__line1').allInnerTexts()).map((text) => text.trim())
      expect(labels.slice(0, 14)).toEqual(['Rehearse timings', 'Record the read', 'Font', 'Size', 'Font', 'Size', 'Cue line', 'Focus current line', 'Countdown before play', 'Mirror', 'Speed', 'Line spacing', 'Reading theme', 'Text alignment'])
      expect(labels).not.toContain('Column width')
      const english = sheet.locator('.phone-group', { has: page.getByRole('heading', { name: 'English', exact: true }) }).locator('.phone-stepper__value')
      await expect(english).toHaveText('24 pt')
      await shoot(page, '32-prompter-settings', size.width)
      await sheet.getByRole('button', { name: 'Increase English type size' }).tap()
      await expect(english).not.toHaveText('24 pt')
      await sheet.getByRole('button', { name: 'Decrease English type size' }).tap()
      await expect(english).toHaveText('24 pt')
      // Speed is a page pushed inside the sheet; the browser's Back leaves it first.
      await sheet.locator('button.phone-choice', { hasText: 'Speed' }).tap()
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Speed')
      await expect(sheet.getByRole('group', { name: 'Scroll speed' })).toBeVisible()
      await page.goBack()
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Teleprompter settings')
      // Countdown off, so a tap plays at once.
      await sheet.getByRole('switch', { name: 'Countdown before play' }).tap()
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(sheet).toBeHidden()
      await settled(page)

      // A tap on the text plays, and the bars go; a second tap pauses and brings them back.
      const text = full.locator('.tp-scroll')
      const scrolledAt = () => text.evaluate((element) => element.scrollTop)
      const before = await scrolledAt()
      await text.tap({ position: { x: size.width / 2, y: 200 } })
      await expect(top).toBeHidden()
      await expect(foot).toBeHidden()
      await expect.poll(scrolledAt).toBeGreaterThan(before)
      await shoot(page, '31-prompter-playing', size.width)
      await text.tap({ position: { x: size.width / 2, y: 200 } })
      await expect(top).toBeVisible()
      await expect(foot).toBeVisible()

      // Next section moves the read on, and Done lands the page at that section.
      await foot.getByRole('button', { name: 'Next section', exact: true }).tap()
      await expect(top.locator('.phone-bar__state')).toHaveText(`Section 4 of ${total}`)
      const fourth = (await top.locator('.phone-bar__title-line').innerText()).trim()
      await top.getByRole('button', { name: 'Done' }).tap()
      await expect(full).toBeHidden()
      await expect(documentBar(page)).toBeVisible()
      await page.waitForTimeout(600)
      const landed = await boxOf(sections.nth(3).locator('.pc-heading-text'))
      expect((await sections.nth(3).locator('.pc-heading-text').innerText()).trim()).toBe(fourth)
      expect(landed.y, 'the section the read reached is on screen').toBeGreaterThanOrEqual(0)
      expect(landed.y).toBeLessThan(size.height)

      // The browser's Back leaves the screen too.
      const again = await openFromMore(page, 'Teleprompter', 'Teleprompter')
      await page.goBack()
      await expect(again).toBeHidden()
      await expect(writing(page)).toBeVisible()
    })

    test('Preview: the video’s player, its scrubber and sections, the gear’s sheet, Done', async ({ page }) => {
      await openTutorialScript(page)
      const full = await openFromMore(page, 'Preview', 'Video')
      await expectWholeScreen(page, full, size)
      await expectNoSidewaysScroll(page, 'Preview')
      await expect(full.locator('.phone-bar__title-line').first()).toHaveText('Video')
      await expect(full.getByRole('button', { name: 'Done' })).toBeVisible()

      // The player at the phone's width, 16:9.
      const player = await boxOf(full.locator('.pv-stage'))
      expect(Math.round(player.width)).toBe(size.width)
      expect(Math.abs(player.height - (size.width * 9) / 16)).toBeLessThan(2)

      // The scrubber: a segment a section, a gap at each start.
      const rows = full.locator('.phone-item')
      const count = await rows.count()
      expect(count).toBeGreaterThan(3)
      await expect(full.locator('.phone-preview__segment')).toHaveCount(count)
      await expect(full.locator('.phone-preview__time')).toHaveText(/^~00:00 \/ ~\d\d:\d\d$/)
      for (const name of ['Play', 'Captions', 'Preview settings']) {
        const box = await boxOf(full.getByRole('button', { name, exact: true }))
        expect(Math.min(box.width, box.height), `${name} is a full target`).toBeGreaterThanOrEqual(MIN_TARGET)
      }
      await shoot(page, '33-preview', size.width)

      // A section's row moves the playhead to its start.
      const third = rows.nth(2)
      const start = (await third.locator('.phone-item__value').innerText()).trim()
      await third.locator('.phone-item__main').tap()
      await expect(full.locator('.phone-preview__time')).toHaveText(new RegExp(`^${start.replace('~', '~')} / `))
      await expect(third).toHaveClass(/is-current/)

      // Play runs the clock; Pause stops it.
      await full.getByRole('button', { name: 'Play', exact: true }).tap()
      await expect(full.getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
      await expect(full.locator('.phone-preview__time')).not.toHaveText(new RegExp(`^${start} / `), { timeout: 8000 })
      await full.getByRole('button', { name: 'Pause', exact: true }).tap()

      // The gear: the layers as switches, in a sheet.
      await full.getByRole('button', { name: 'Preview settings', exact: true }).tap()
      const sheet = sheetOf(page)
      await expect(sheet).toBeVisible()
      await settled(page)
      await expect(sheet.locator('.phone-sheet__title')).toHaveText('Preview settings')
      await expect(sheet.getByRole('switch', { name: 'Script text' })).toBeVisible()
      await expect(sheet.getByText('Size', { exact: true })).toHaveCount(0)
      await expect(sheet.getByText('Full screen', { exact: true })).toHaveCount(0)
      await shoot(page, '33-preview-settings', size.width)
      await sheet.getByRole('button', { name: 'Close' }).tap()
      await expect(sheet).toBeHidden()

      await full.getByRole('button', { name: 'Done' }).tap()
      await expect(full).toBeHidden()
      await expect(writing(page)).toBeVisible()
    })

    test('in Arabic: the Teleprompter and Preview read right to left', async ({ page }) => {
      await openArabicProject(page)
      const full = await openFromMore(page, 'Teleprompter', 'Teleprompter')
      await expectWholeScreen(page, full, size)
      await expectNoSidewaysScroll(page, 'the Teleprompter in Arabic')
      const line = full.locator('.tp-line').first()
      await expect(line).toContainText('كل صباح')
      expect(await line.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
      await expect(full.locator('.phone-prompter__top .phone-bar__state')).toHaveText(/^Section 1 of \d$/)
      await shoot(page, '31-prompter-paused-ar', size.width)
      await full.getByRole('button', { name: 'Next section', exact: true }).tap()
      await expect(full.locator('.phone-prompter__top .phone-bar__title-line')).toHaveText(ARABIC.heading)
      await full.getByRole('button', { name: 'Done' }).tap()
      await expect(full).toBeHidden()

      const preview = await openFromMore(page, 'Preview', 'Video')
      await expectNoSidewaysScroll(page, 'Preview in Arabic')
            await expect(preview.locator('.phone-item').nth(1).locator('.phone-item__line1')).toHaveText(ARABIC.heading)
      await shoot(page, '33-preview-ar', size.width)
      await preview.getByRole('button', { name: 'Done' }).tap()
      await expect(preview).toBeHidden()
    })

    test('Side by side, in a Campaign: the choice, the parts, an alternative’s page and its why', async ({ page }) => {
      await openStudio(page)
      await newProjectByTouch(page, 'Campaign')
      await expect(writing(page)).toBeVisible()
      await writeParts(page, WORDS.first)
      // A second Message from the project's screen: its create button's Add menu.
      await documentBar(page).getByRole('button', { name: /^Back to/ }).tap()
      await page.locator('.phone-project-screen').getByRole('button', { name: 'Add', exact: true }).tap()
      await page.getByRole('menu').getByRole('menuitem', { name: 'Add a Message', exact: true }).tap()
      await expect(writing(page)).toBeVisible()
      await expect(page.locator('.ProseMirror .pc-section .pc-para').first()).toHaveText('')
      await writeParts(page, WORDS.second)
      const second = await documentTitle(page)

      const full = await openFromMore(page, 'Side by side', 'Side by side')
      await expectWholeScreen(page, full, size)
      await expectNoSidewaysScroll(page, 'Side by side')
      await expect(full.locator('.phone-bar__title-line').first()).toHaveText('Side by side')
      const leave = full.getByRole('button', { name: new RegExp(`^Back to .?${second}`) })
      await expect(leave).toBeVisible()

      // "In the hand-off": a row an alternative, the chosen one ticked; a tap chooses.
      const headings = full.locator('.phone-group__heading')
      await expect(headings).toHaveText(['In the hand-off', 'Proposition', 'Pillar'])
      const choice = full.getByRole('group', { name: 'In the hand-off' })
      const options = choice.locator('label.phone-option')
      await expect(options).toHaveCount(2)
      await expect(choice.locator('input:checked')).toHaveCount(1)
      await expect(options.nth(0).locator('input')).toBeChecked()

      // A group for each part, a row an alternative with its words; two lines where they need them.
      const rows = full.locator('.phone-sbs__row')
      await expect(rows).toHaveCount(4)
      await expect(rows.nth(0).locator('.phone-item__line2')).toContainText(WORDS.first.proposition.slice(0, 20))
      await expect(rows.nth(3).locator('.phone-item__line2')).toContainText(WORDS.second.pillar.slice(0, 20))
      expect((await boxOf(rows.nth(1))).height).toBeGreaterThanOrEqual(64)
      expect((await boxOf(rows.nth(3))).height, 'a long part takes two lines').toBeGreaterThanOrEqual(88)
      await settled(page)
      await shoot(page, '72-side-by-side', size.width)
      // The chosen one leads, as on the desk: choosing the second brings it first, ticked.
      const chosen = () => choice.locator('input:checked').getAttribute('value')
      const was = await chosen()
      const other = await options.nth(1).locator('input').getAttribute('value')
      expect(other).not.toBe(was)
      await options.nth(1).tap()
      await expect.poll(chosen).toBe(other)
      await expect(options.nth(0).locator('input')).toBeChecked()
      await options.nth(1).tap()
      await expect.poll(chosen).toBe(was)

      // A row opens its alternative: its text by part, then "Why this one".
      await rows.nth(3).locator('.phone-item__main').tap()
      const back = full.getByRole('button', { name: 'Back to Side by side' })
      await expect(back).toBeVisible()
      await expect(full.locator('.phone-sbs__part-name')).toHaveText(['Proposition', 'Pillar'])
      await expect(full.locator('.phone-sbs__para')).toHaveText([WORDS.second.proposition, WORDS.second.pillar])
      expect(await full.locator('.phone-sbs__para').first().evaluate((element) => getComputedStyle(element).fontSize)).toBe('17px')
      const why = full.getByRole('textbox', { name: 'Why this one' })
      await why.tap()
      await page.keyboard.insertText('It says what the reader gets.')
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      await settled(page)
      await shoot(page, '72b-side-by-side-alternative', size.width)
      // The browser's Back leaves the alternative, then the screen.
      await page.goBack()
      await expect(full.locator('.phone-bar__title-line').first()).toHaveText('Side by side')
      await rows.nth(3).locator('.phone-item__main').tap()
      await expect(full.getByRole('textbox', { name: 'Why this one' })).toHaveValue('It says what the reader gets.')
      await back.tap()
      await leave.tap()
      await expect(full).toBeHidden()
      await expect(writing(page)).toBeVisible()
    })
  })
}
