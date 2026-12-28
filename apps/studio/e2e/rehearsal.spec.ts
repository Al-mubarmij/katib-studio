/**
 * REHEARSE TIMINGS, ON THE DESK (VD-8, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/timing-a-rehearsal.md`.
 *
 * The job: read the script aloud once and come away knowing how long each part really takes in
 * their own voice. In the desk's three engines, in an English project and an Arabic one. The time
 * of day is the test's own, moved by hand, so every time is exact; one test uses the real clock.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { countWords } from '@katib/core'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { PIECE, caretBefore, writePiece, type ReadAloudLanguage } from './readAloudEngine'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD8_SHOTS
const LANGUAGES: readonly ReadAloudLanguage[] = ['en', 'ar']
const DAY = Date.UTC(2026, 11, 23, 9, 0, 0)

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(200)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const toolbar = (page: Page) => page.getByRole('group', { name: 'Rehearse timings', exact: true })
const act = (page: Page, name: string) => toolbar(page).getByRole('button', { name, exact: true })
const sectionTime = (page: Page) => toolbar(page).getByRole('timer', { name: 'This section' })
const total = (page: Page) => toolbar(page).getByRole('timer', { name: 'Total' })
const question = (page: Page) => page.getByRole('dialog', { name: 'Keep these timings?' })
const paused = (page: Page) => toolbar(page).getByRole('status')
const inspector = (page: Page) => page.locator('.ed-insp')
const column = async (page: Page): Promise<string[]> => {
  await expect(page.locator('.ed-outline-table')).toBeVisible()
  const at = await page.locator('.ed-outline-table thead th').evaluateAll((heads) => heads.findIndex((head) => (head as HTMLElement).dataset.column === 'read'))
  expect(at, 'the column is shown').toBeGreaterThan(-1)
  return page.locator('.ed-outline-table tbody tr').evaluateAll((rows, index) => rows.map((row) => (row.children[index] as HTMLElement).innerText.replace(/\s+/g, ' ').trim()), at)
}

/** The time of day, `seconds` into the rehearsal. */
const at = (page: Page, seconds: number) => page.clock.setFixedTime(DAY + seconds * 1000)

async function openProject(page: Page, language: ReadAloudLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: PIECE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toContainText(PIECE[language].sections[0].body.slice(0, 12))
}

async function open(page: Page, language: ReadAloudLanguage, piece: Parameters<typeof writePiece>[2] = {}): Promise<void> {
  await at(page, 0)
  await writePiece(page, language, piece)
  await page.locator('.project-card', { hasText: PIECE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

async function viewRow(page: Page, name: string) {
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  const menu = page.getByRole('menu', { name: 'View' })
  return menu.getByRole('menuitem', { name, exact: true }).or(menu.getByRole('menuitemcheckbox', { name, exact: true }))
}

/** The section stands at the head of the text. */
const expectAtTop = (page: Page, index: number) =>
  expect
    .poll(() => page.locator('.tp-block').nth(index).evaluate((block) => Math.abs(block.getBoundingClientRect().top - block.closest('.tp-scroll')!.getBoundingClientRect().top)))
    .toBeLessThan(12)

async function rehearse(page: Page): Promise<void> {
  await (await viewRow(page, 'Rehearse timings')).click()
  await expect(toolbar(page)).toBeVisible()
  await expect(sectionTime(page)).toHaveText('0:00')
  await expectAtTop(page, 0)
}

/** The whole read, 6, 5 and 4 seconds, and the answer. */
async function readThrough(page: Page, answer: 'Yes' | 'No', times: readonly number[] = [6, 5, 4]): Promise<void> {
  await rehearse(page)
  const start = await page.evaluate(() => Date.now())
  let after = (start - DAY) / 1000
  for (const seconds of times) {
    after += seconds
    await at(page, after)
    await act(page, 'Next').click()
  }
  await question(page).getByRole('button', { name: answer, exact: true }).click()
  await expect(question(page)).toBeHidden()
}

/** Files come and go as a browser without the native pickers does it. */
const withoutNativePickers = (page: Page) =>
  page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })

const save = async (page: Page) => {
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.locator('.ed-statusbar')).toContainText('Saved ')
}

for (const language of LANGUAGES) {
  const words = PIECE[language]
  const counts = words.sections.map((section) => countWords(section.body))

  test.describe(language, () => {
    test('times each section, Pause, Repeat and the total, and Yes shows each time', async ({ page }) => {
      await open(page, language)
      await rehearse(page)
      await expect(toolbar(page)).toContainText('Section 1 of 3')
      await expect(total(page)).toHaveText('0:00')
      // The script stands still, its first section in full ink and the others quiet.
      const inks = () => page.locator('.tp-block').evaluateAll((blocks) => blocks.map((block) => getComputedStyle(block.querySelector('.tp-line')!).color))
      await expect.poll(async () => new Set(await inks()).size).toBe(2)
      const [first, second, third] = await inks()
      expect(second).toBe(third)
      expect(first).not.toBe(second)

      await at(page, 12)
      await expect(sectionTime(page)).toHaveText('0:12')
      await shot(page, `${language}-rehearsing`)
      await act(page, 'Next').click()
      await expect(toolbar(page)).toContainText('Section 2 of 3')
      await expect(sectionTime(page)).toHaveText('0:00')
      await expect(total(page)).toHaveText('0:12')

      // Pause stops the clock and says so.
      await at(page, 16)
      await act(page, 'Pause').click()
      await expect(paused(page)).toHaveText('Paused')
      await at(page, 76)
      await expect(sectionTime(page)).toHaveText('0:04')
      await expect(total(page)).toHaveText('0:16')
      await shot(page, `${language}-paused`)
      await act(page, 'Resume').click()
      await expect(paused(page)).toHaveText('')
      await at(page, 78)
      await expect(sectionTime(page)).toHaveText('0:06')

      // Repeat starts this section again and drops only its time.
      await act(page, 'Repeat').click()
      await expect(sectionTime(page)).toHaveText('0:00')
      await expect(total(page)).toHaveText('0:12')
      await at(page, 87)
      await act(page, 'Next').click()
      await expect(total(page)).toHaveText('0:21')

      // After the last section, the total and the question.
      await at(page, 152)
      await act(page, 'Next').click()
      await expect(question(page)).toContainText('The total time was 1:26.')
      await shot(page, `${language}-question`)
      await question(page).getByRole('button', { name: 'Yes', exact: true }).click()

      // Slide Sorter's place: every section's time together.
      await expect(page.locator('.ed-outline-table')).toBeVisible()
      expect(await column(page)).toEqual(['0:12', '0:09', '1:05'])
      await expect(page.locator('.ed-outline-table thead')).toContainText('Your read')
      await shot(page, `${language}-outline`)
      await expect(inspector(page)).toContainText('1:26')
      await expect(inspector(page)).toContainText(`At ${Math.round((counts.reduce((a, b) => a + b) * 60) / 86)} words a minute.`)
      await shot(page, `${language}-inspector`)
    })

    test('No leaves nothing behind; a second read replaces the first; both survive a reload', async ({ page }) => {
      await open(page, language)
      await readThrough(page, 'No')
      await expect(page.getByText('Unsaved changes')).toHaveCount(0)
      await expect(inspector(page)).not.toContainText('Your read')
      await expect(toolbar(page)).toBeHidden()

      await readThrough(page, 'Yes')
      expect(await column(page)).toEqual(['0:06', '0:05', '0:04'])
      await readThrough(page, 'Yes', [9, 8, 7])
      expect(await column(page)).toEqual(['0:09', '0:08', '0:07'])
      await save(page)
      await reloadInLibrary(page)
      await openProject(page, language)
      await expect(inspector(page)).toContainText('0:24')
      await page.getByRole('button', { name: 'Outline', exact: true }).first().click()
      expect(await column(page)).toEqual(['0:09', '0:08', '0:07'])
    })

    test('words changed after the read are said; a removed section takes its time, and undo brings it back', async ({ page }) => {
      await open(page, language)
      await readThrough(page, 'Yes')
      await page.locator('.ed-outline-open').nth(1).click()
      await caretBefore(page, words.sections[1].body.slice(0, 12))
      await page.keyboard.insertText(`${words.typed.trim()} `)
      const card = page.getByRole('region', { name: 'Selected section' })
      await expect(card).toContainText('0:05')
      await expect(card).toContainText('changed since')
      await shot(page, `${language}-changed`)
      await page.getByRole('button', { name: 'Outline', exact: true }).first().click()
      expect(await column(page)).toEqual(['0:06', '0:05 · changed since', '0:04'])
      await shot(page, `${language}-outline-changed`)

      // The section, out and back. The document's total goes with it.
      await page.locator('.ed-outline-open').nth(1).click()
      await expect(inspector(page)).toContainText('0:15')
      await page.getByRole('menuitem', { name: 'Insert', exact: true }).click()
      await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: /^Remove / }).click()
      await expect(page.locator('.pc-section')).toHaveCount(2)
      await expect(inspector(page)).toContainText('0:10')
      await page.keyboard.press('ControlOrMeta+z')
      await expect(page.locator('.pc-section')).toHaveCount(3)
      await expect(inspector(page)).toContainText('0:15')
    })

    test('by keyboard alone, with every control named, and no time said each second', async ({ page }) => {
      await open(page, language)
      await rehearse(page)
      // The keyboard is on Pause, so Space pauses, as it does the prompter.
      await expect(act(page, 'Pause')).toBeFocused()
      await page.keyboard.press('Space')
      await expect(paused(page)).toHaveText('Paused')
      await page.keyboard.press('Space')
      await expect(paused(page)).toHaveText('')
      await at(page, 3)
      await page.keyboard.press('ArrowRight')
      await expect(toolbar(page)).toContainText('Section 2 of 3')
      await at(page, 8)
      await page.keyboard.press('PageDown')
      await expect(toolbar(page)).toContainText('Section 3 of 3')
      // Back: the section's time starts again, and the time it had stands until Next.
      await page.keyboard.press('ArrowLeft')
      await expect(toolbar(page)).toContainText('Section 2 of 3')
      await expect(sectionTime(page)).toHaveText('0:00')
      await expect(total(page)).toHaveText('0:03')
      await at(page, 10)
      await page.keyboard.press(']')
      await expect(total(page)).toHaveText('0:05')
      await page.keyboard.press('Home')
      await expect(toolbar(page)).toContainText('Section 1 of 3')

      for (const name of ['Previous', 'Next', 'Pause', 'Repeat', 'Close']) await expect(act(page, name)).toHaveCount(1)
      // A time that changes each second is never a live region; the section and "Paused" are.
      const live = await toolbar(page).evaluate((bar) => [...bar.querySelectorAll('[role="timer"]')].map((time) => time.closest('[aria-live="polite"], [aria-live="assertive"], [role="status"]') !== null || time.getAttribute('aria-live')))
      expect(live).toEqual(['off', 'off'])
      await expect(toolbar(page).locator('.tp-section-count[aria-live="polite"]')).toHaveText('Section 1 of 3')

      // Escape asks; Escape again goes back to the rehearsal, paused where it was.
      await at(page, 12)
      await page.keyboard.press('Escape')
      await expect(question(page)).toContainText('The total time for 2 of 3 sections was 0:05.')
      await expect(question(page).getByRole('button', { name: 'Yes', exact: true })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(question(page)).toBeHidden()
      await expect(paused(page)).toHaveText('Paused')
      await expect(sectionTime(page)).toHaveText('0:02')
      // Asked, left and asked again at once: the keyboard is in the question, never behind it.
      for (let press = 0; press < 3; press++) await page.keyboard.press('Escape')
      await page.waitForTimeout(150)
      await expect(question(page).getByRole('button', { name: 'Yes', exact: true })).toBeFocused()
      await expect(page.locator('#root')).toHaveAttribute('inert')
      // The app's shortcuts stand aside for it: no palette over the question.
      await page.keyboard.press('ControlOrMeta+k')
      await page.waitForTimeout(150)
      await expect(page.locator('.cmdk-input')).toHaveCount(0)
      await page.keyboard.press('Escape')
      await expect(act(page, 'Resume')).toBeFocused()
      await page.keyboard.press('Escape')
      await page.keyboard.press('Enter')
      expect(await column(page)).toEqual(['0:03', '0:02', ''])
    })

    test('the page can be edited, saved and undone around it, and the file carries it', async ({ page, browser }) => {
      await withoutNativePickers(page)
      await open(page, language)
      await readThrough(page, 'Yes')
      // One step of Undo takes the kept read back, and Redo returns it.
      await page.keyboard.press('ControlOrMeta+z')
      await expect(inspector(page)).not.toContainText('Your read')
      await page.keyboard.press('ControlOrMeta+Shift+z')
      await expect(inspector(page)).toContainText('0:15')
      await save(page)

      const waiting = page.waitForEvent('download')
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menuitem', { name: /Download a copy/ }).click()
      const saved = test.info().outputPath('piece.ktb')
      await (await waiting).saveAs(saved)
      const fresh = await browser.newContext({ viewport: { width: 1280, height: 720 } })
      const other = await fresh.newPage()
      await withoutNativePickers(other)
      await openLibrary(other)
      await other.getByRole('button', { name: /Add a Project Copy/ }).click()
      const input = other.locator('input[type="file"][accept=".ktb"]')
      await input.waitFor({ state: 'attached' })
      await input.setInputFiles(saved)
      await expect(other.getByText(/Imported 1 document/)).toBeVisible()
      await openProject(other, language)
      await expect(inspector(other)).toContainText('0:15')
      await fresh.close()
    })
  })
}

test('from the Teleprompter’s own control, at the size chosen there, and back to it', async ({ page }) => {
  await open(page, 'en')
  await page.getByRole('button', { name: 'Teleprompter' }).click()
  await page.locator('.tp-gear').click()
  await page.getByRole('button', { name: 'Decrease English type size' }).click()
  await page.locator('.tp-gear').click()
  await page.getByRole('button', { name: 'Rehearse timings' }).click()
  await expect(sectionTime(page)).toBeVisible()
  await expect(page.locator('.tp-line').first()).toHaveCSS('font-size', '59px')
  await expectAtTop(page, 0)
  // Nothing scrolls by itself: the script waits for the reader.
  const place = () => page.locator('.tp-scroll').evaluate((scroller) => scroller.scrollTop)
  const before = await place()
  await page.waitForTimeout(800)
  expect(await place()).toBe(before)
  // Closed with no section ended, there is nothing to ask.
  await act(page, 'Close').click()
  await expect(question(page)).toBeHidden()
  await expect(toolbar(page)).toBeHidden()
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Rehearse timings' })).toBeFocused()
})

test('Up and Down move the script and never the clock; Next brings the next section to the top', async ({ page }) => {
  const long = Array.from({ length: 30 }, (_, i) => `Sentence number ${i + 1} is here to be read aloud.`).join(' ')
  await open(page, 'en', { sections: [{ title: 'One', body: long }, { title: 'Two', body: long }, { title: 'Three', body: 'The end.' }] })
  await rehearse(page)
  const scroller = page.locator('.tp-scroll')
  await at(page, 5)
  await page.keyboard.press('ArrowDown')
  const line = await scroller.evaluate((element) => parseFloat(getComputedStyle(element).lineHeight))
  await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeGreaterThan(line * 0.5)
  await scroller.hover()
  await page.mouse.wheel(0, 300)
  await expect(paused(page)).toHaveText('')
  await expect(sectionTime(page)).toHaveText('0:05')
  await expect(toolbar(page)).toContainText('Section 1 of 3')
  await act(page, 'Next').click()
  await expectAtTop(page, 1)
  // A heading goes to its section, whose time starts from nothing.
  await at(page, 9)
  await page.getByRole('button', { name: '[Three]' }).click()
  await expect(toolbar(page)).toContainText('Section 3 of 3')
  await expect(sectionTime(page)).toHaveText('0:00')
  await expect(total(page)).toHaveText('0:05')
})

test('the clock is right after the tab was in the background', async ({ page, context }) => {
  await open(page, 'en')
  await rehearse(page)
  const other = await context.newPage()
  await other.goto('about:blank')
  await other.bringToFront()
  await at(page, 95)
  await page.bringToFront()
  await expect(sectionTime(page)).toHaveText('1:35')
  await other.close()
})

test('with the real clock', async ({ page }) => {
  await writePiece(page, 'en')
  await openProject(page, 'en')
  await rehearse(page)
  await page.waitForTimeout(2600)
  await expect(sectionTime(page)).toHaveText(/^0:0[23]$/)
  await act(page, 'Next').click()
  await page.waitForTimeout(1500)
  await act(page, 'Close').click()
  await question(page).getByRole('button', { name: 'Yes', exact: true }).click()
  const [first, ...rest] = await column(page)
  expect(first).toMatch(/^0:0[2-4]$/)
  expect(rest).toEqual(['', ''])
})

test('the screen is asked to stay awake while it runs, and let go after', async ({ page }) => {
  await page.addInitScript(() => {
    const state = { taken: 0, released: 0 }
    Object.assign(window, { __lock: state })
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        request: () => {
          state.taken += 1
          return Promise.resolve({ released: false, release: () => ((state.released += 1), Promise.resolve()) })
        },
      },
    })
  })
  const lock = () => page.evaluate(() => (window as unknown as { __lock: { taken: number; released: number } }).__lock)
  await open(page, 'en')
  await rehearse(page)
  await expect.poll(async () => (await lock()).taken).toBe(1)
  await act(page, 'Close').click()
  await expect.poll(async () => (await lock()).released).toBe(1)
})

test('going to another view keeps nothing unasked: the times are offered, once', async ({ page }) => {
  await open(page, 'en')
  await rehearse(page)
  await at(page, 7)
  await act(page, 'Next').click()
  await page.getByRole('button', { name: 'Outline', exact: true }).first().click()
  await expect(toolbar(page)).toBeHidden()
  await expect(inspector(page)).not.toContainText('Your read')
  const notice = page.getByText('Rehearsal stopped.')
  await expect(notice).toBeVisible()
  await shot(page, 'left')
  await page.getByRole('button', { name: 'Keep timings' }).click()
  expect(await column(page)).toEqual(['0:07', '', ''])
})

test('Use as my pace says the pace first, sets it, and Undo returns the old one; Clear timings, and undo', async ({ page }) => {
  await open(page, 'en')
  await readThrough(page, 'Yes', [5, 4, 2])
  const wpm = Math.round((PIECE.en.sections.reduce((sum, section) => sum + countWords(section.body), 0) * 60) / 11)
  await expect(inspector(page)).toContainText(`At ${wpm} words a minute.`)
  await page.getByRole('button', { name: 'Use as my pace' }).click()
  await expect(page.getByText(`Your speaking pace is ${wpm} words a minute.`)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Use as my pace' })).toHaveAttribute('aria-disabled', 'true')
  await shot(page, 'pace')
  const pace = async () => {
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: /^Preferences/ }).click()
    const value = await page.locator('#pw-pace-speaking').inputValue()
    await page.keyboard.press('Escape')
    await expect(page.locator('#pw-pace-speaking')).toBeHidden()
    return value
  }
  expect(await pace()).toBe(String(wpm))
  await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
  expect(await pace()).toBe('')
  await expect(page.getByRole('button', { name: 'Use as my pace' })).not.toHaveAttribute('aria-disabled', 'true')

  await page.getByRole('button', { name: 'Clear timings' }).click()
  await expect(inspector(page)).not.toContainText('Your read')
  expect(await column(page)).toEqual(['', '', ''])
  await page.keyboard.press('ControlOrMeta+z')
  await expect(inspector(page)).toContainText('0:11')
})

test('a read outside the pace’s limits cannot become the pace, and says why', async ({ page }) => {
  await open(page, 'en')
  await readThrough(page, 'Yes', [60, 60, 60])
  const button = page.getByRole('button', { name: 'Use as my pace' })
  await expect(button).toHaveAttribute('aria-disabled', 'true')
  await button.hover()
  await expect(page.getByRole('tooltip')).toHaveText('A pace is from 60 to 400 words a minute.')
})

test('a format that is not read off a prompter has no rehearsal and no column', async ({ page }) => {
  await open(page, 'en', { formatId: 'format.newsletter' })
  const row = await viewRow(page, 'Rehearse timings')
  if (await row.count()) await expect(row).toHaveAttribute('aria-disabled', 'true')
})

test('an empty script opens it with nothing to time', async ({ page }) => {
  await open(page, 'en', { sections: [{ title: 'One', body: '' }] })
  await (await viewRow(page, 'Rehearse timings')).click()
  await expect(page.getByText('Nothing to read yet.').first()).toBeVisible()
  await expect(toolbar(page)).toBeHidden()
  await expect(page.getByRole('button', { name: 'Rehearse timings' })).toHaveAttribute('aria-disabled', 'true')
})

for (const size of [
  { width: 1280, height: 720 },
  { width: 1315, height: 837 },
  { width: 1440, height: 900 },
]) {
  test(`the toolbar and the script are in the window at ${size.width}`, async ({ page }) => {
    await page.setViewportSize(size)
    await open(page, 'ar')
    await rehearse(page)
    for (const part of [toolbar(page), page.locator('.tp-scroll')]) {
      const box = (await part.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(size.width)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width)
    const cut = await toolbar(page).evaluate((bar) => bar.scrollWidth > bar.clientWidth + 1)
    expect(cut).toBe(false)
    await shot(page, `ar-${size.width}`)
  })
}

test.describe('a shared project', () => {
  for (const language of LANGUAGES) {
    test(`${language}: the owner’s read is theirs to an editor and a viewer; the editor’s replaces it; a viewer only hears the total`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [maya, lina, omar] = language === 'ar' ? ['مايا', 'لينا', 'عمر'] : ['Maya', 'Lina', 'Omar']
      const [owner, editor, viewer] = [server.person(maya, 'maya@example.com'), server.person(lina, 'lina@example.com'), server.person(omar, 'omar@example.com')]
      const { title, body } = PIECE[language].sections[0]
      const projectId = await server.createProject(owner, projectSeed({ project: PIECE[language].project, document: PIECE[language].title, heading: title, body }, { project: 'project-vd8', document: 'doc-vd8' }))
      await server.share(projectId, owner, editor, 'editor')
      await server.share(projectId, owner, viewer, 'viewer')
      const contexts: BrowserContext[] = []
      const desk = async (person: typeof owner) => {
        const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...STAND_IN_BROWSER })
        contexts.push(context)
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await at(page, 0)
        await page.goto(`/?project=${projectId}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(body.slice(0, 12))
        return page
      }
      const mine = await desk(owner)
      const theirs = await desk(editor)
      const watching = await desk(viewer)

      await readThrough(mine, 'Yes', [6])
      await expect(inspector(mine)).toContainText('Your read')
      for (const page of [theirs, watching]) {
        await expect(inspector(page)).toContainText(`${maya}’s read`)
        await expect(inspector(page)).toContainText('0:06')
        await expect(page.getByRole('button', { name: 'Use as my pace' })).toHaveCount(0)
      }
      await expect(watching.getByRole('button', { name: 'Clear timings' })).toHaveAttribute('aria-disabled', 'true')

      await readThrough(theirs, 'Yes', [9])
      await expect(inspector(theirs)).toContainText('Your read')
      await expect(inspector(mine)).toContainText(`${lina}’s read`)
      await expect(inspector(mine)).toContainText('0:09')
      // An Arabic name says its language and keeps its place before "’s read" (ADR 0240 §5).
      if (language === 'ar') {
        for (const phrase of [inspector(mine), mine.locator('.ed-outline-table thead')]) await expect(phrase.locator('bdi[lang="ar"]', { hasText: lina }).first()).toBeVisible()
      }
      await shot(mine, `${language}-shared`)

      await rehearse(watching)
      await at(watching, 4)
      await act(watching, 'Next').click()
      const said = question(watching)
      await expect(said).toBeHidden()
      const heard = watching.getByRole('dialog', { name: 'Rehearse timings' })
      await expect(heard).toContainText('The total time was 0:04.')
      await expect(heard).toContainText('You can view this project but not change it.')
      await shot(watching, `${language}-viewer`)
      await heard.getByRole('button', { name: 'Close', exact: true }).last().click()
      await expect(toolbar(watching)).toBeHidden()
      await expect(inspector(watching)).toContainText(`${lina}’s read`)
      server.close()
      for (const context of contexts) await context.close()
    })
  }
})
