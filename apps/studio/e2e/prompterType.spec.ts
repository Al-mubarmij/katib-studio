/**
 * A FACE AND A SIZE FOR EACH LANGUAGE IN THE PROMPTER, ON THE DESK (VD-10, ADR 0257; ADR 0246,
 * the checks first). The record is `reference/patterns/a-face-and-a-size-for-each-language.md`.
 *
 * The job: set the prompter's type once for Arabic and once for English, and read every line at
 * its best from then on, at the same pace and from the same place.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { PIECE, writePiece } from './readAloudEngine'
import { ARABIC_WITH_LATIN, clockOf, ENGLISH_WITH_ARABIC, lineWith, LONG, NASKH, PACED, NEWSREADER, placeOf, PLEX, runOf, SECTIONS, VOCALISED, worn } from './prompterTypeSeed'
import { reloadInLibrary } from './library'

// Firefox's fresh profile raises "A new version of Katib Studio is ready." over the settings, as
// `sameProjectTwice.spec.ts` says; it is not this unit's.
test.use({ serviceWorkers: 'block' })

const SHOTS = process.env.VD10_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const card = (page: Page) => page.getByRole('group', { name: 'Teleprompter settings' })
const openSettings = async (page: Page) => {
  if (!(await card(page).isVisible())) await page.locator('.tp-gear').click()
  await expect(card(page)).toBeVisible()
}
const closeSettings = async (page: Page) => {
  await page.locator('.tp-gear').click()
  await expect(card(page)).toBeHidden()
}
const font = (page: Page, language: string) => card(page).getByRole('combobox', { name: `${language} font` })
const sizeOf = (page: Page, language: string) => card(page).locator('.ed-gear__row', { hasText: language }).locator('.tp-size-readout')
async function step(page: Page, language: string, to: number): Promise<void> {
  const readout = sizeOf(page, language)
  const now = parseInt(await readout.innerText(), 10)
  const button = card(page).getByRole('button', { name: `${to > now ? 'Increase' : 'Decrease'} ${language} type size` })
  for (let i = 0; i < Math.abs(to - now) / 4; i += 1) await button.click()
  await expect(readout).toHaveText(`${to} pt`)
}

async function open(page: Page, sections: readonly { title: string; body: string }[] = SECTIONS, language: 'en' | 'ar' = 'en'): Promise<void> {
  await writePiece(page, language, { sections })
  await openAgain(page, language)
}
async function openAgain(page: Page, language: 'en' | 'ar' = 'en'): Promise<void> {
  await page.locator('.project-card', { hasText: PIECE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await page.getByRole('button', { name: 'Teleprompter' }).click()
  await expect(page.locator('.tp-scroll')).toBeVisible()
}

test('until it is changed the prompter is as it was: one face, 48 points, no word set apart', async ({ page }) => {
  await open(page)
  for (const words of [VOCALISED, ARABIC_WITH_LATIN, 'The market opens', ENGLISH_WITH_ARABIC]) {
    expect(await worn(lineWith(page, words))).toMatchObject({ size: 64, lineHeight: 1.5, family: PLEX })
    await expect(lineWith(page, words).locator('span')).toHaveCount(1)
  }
  await openSettings(page)
  await expect(font(page, 'Arabic').locator('option:checked')).toHaveText('IBM Plex Sans Arabic')
  await expect(font(page, 'English').locator('option:checked')).toHaveText('IBM Plex Sans')
  await expect(sizeOf(page, 'Arabic')).toHaveText('48 pt')
  await expect(sizeOf(page, 'English')).toHaveText('48 pt')
  // The one Size there was became these two.
  await expect(page.locator('.tp-size-readout')).toHaveCount(2)
  await shot(page, 'settings')
})

test('Arabic in Naskh at 56 beside English in Plex Sans at 48, and both are there after a reload', async ({ page }) => {
  await open(page)
  await openSettings(page)
  await font(page, 'Arabic').selectOption({ label: 'Noto Naskh Arabic' })
  await step(page, 'Arabic', 56)
  const both = async () => {
    expect(await worn(lineWith(page, VOCALISED))).toMatchObject({ size: 75, lineHeight: 1.5, family: NASKH })
    expect(await worn(lineWith(page, 'عند الظهر'))).toMatchObject({ size: 75, family: NASKH })
    expect(await worn(lineWith(page, 'The market opens'))).toMatchObject({ size: 64, lineHeight: 1.5, family: PLEX })
    // A section's heading is a line in its own language too, at its smaller share.
    expect(await worn(page.locator('.tp-cue').first())).toMatchObject({ size: 30, family: NASKH })
    expect(await worn(page.locator('.tp-cue').nth(1))).toMatchObject({ size: 26, family: PLEX })
    // No letters in it: it goes with the line before.
    expect(await worn(page.locator('.tp-line', { hasText: /^1986\.$/ }))).toMatchObject({ size: 75, family: NASKH })
  }
  await both()
  await closeSettings(page)
  await shot(page, 'naskh-56-plex-48')
  await reloadInLibrary(page)
  if (!(await page.locator('.tp-scroll').isVisible())) {
    if (await page.locator('.project-card').first().isVisible()) await openAgain(page)
    else await page.getByRole('button', { name: 'Teleprompter' }).click()
  }
  await expect(page.locator('.tp-scroll')).toBeVisible()
  await both()
  await openSettings(page)
  await expect(font(page, 'Arabic').locator('option:checked')).toHaveText('Noto Naskh Arabic')
  await expect(sizeOf(page, 'Arabic')).toHaveText('56 pt')
  await expect(sizeOf(page, 'English')).toHaveText('48 pt')
  // The app's own language of the writing changes nothing here: it is the reader's, not the project's.
})

test('a word of the other language keeps the line’s size and takes its own face', async ({ page }) => {
  await open(page)
  await openSettings(page)
  await font(page, 'Arabic').selectOption({ label: 'Noto Naskh Arabic' })
  await font(page, 'English').selectOption({ label: 'Newsreader' })
  await step(page, 'Arabic', 60)
  await closeSettings(page)
  const arabic = lineWith(page, ARABIC_WITH_LATIN)
  await expect(arabic).toHaveText(ARABIC_WITH_LATIN)
  expect(await worn(arabic)).toMatchObject({ size: 80, family: NASKH })
  expect(await worn(runOf(arabic, 'NASA'))).toMatchObject({ size: 80, family: NEWSREADER })
  expect(await worn(runOf(arabic, 'Blue Origin'))).toMatchObject({ size: 80, family: NEWSREADER })
  const english = lineWith(page, 'People here')
  await expect(english).toHaveText(ENGLISH_WITH_ARABIC)
  expect(await worn(english)).toMatchObject({ size: 64, family: NEWSREADER })
  // One piece, marks and all, so its letters stay joined.
  expect(await worn(runOf(english, 'سوقُ الخُضار'))).toMatchObject({ size: 64, family: NASKH })
  if (test.info().project.name === 'chromium') {
    // The fonts the engine really drew with.
    const devtools = await page.context().newCDPSession(page)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    await devtools.send('DOM.enable')
    await devtools.send('CSS.enable')
    const { root } = await devtools.send('DOM.getDocument', { depth: -1 })
    const drawn = async (selector: string) => {
      const { nodeIds } = await devtools.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector })
      const names = new Set<string>()
      for (const nodeId of nodeIds) {
        const { fonts } = await devtools.send('CSS.getPlatformFontsForNode', { nodeId })
        for (const { familyName } of fonts) names.add(familyName.replace(/ (?:Medium|\d+pt).*$/, ''))
      }
      return [...names].sort()
    }
    expect(await drawn('.tp-block:nth-child(1) .tp-line:nth-of-type(2) *')).toEqual([NEWSREADER, NASKH].sort())
    expect(await drawn('.tp-block:nth-child(2) .tp-line:nth-of-type(2) *')).toEqual([NEWSREADER, NASKH].sort())
  }
  await page.locator('.tp-scroll').evaluate((el) => el.querySelectorAll('.tp-line')[1]!.scrollIntoView({ block: 'start' }))
  await shot(page, 'mixed-arabic-line')
  await english.evaluate((el) => el.scrollIntoView({ block: 'start' }))
  await shot(page, 'mixed-english-line')
})

test('with two sizes, the words read keep to the pace and the time left keeps to the clock', async ({ page }) => {
  test.setTimeout(180_000) // two minutes of frames, one by one
  await page.clock.install()
  await open(page, PACED)
  await openSettings(page)
  await step(page, 'Arabic', 88)
  await step(page, 'English', 28)
  await card(page).getByRole('button', { name: 'Countdown before play' }).click()
  await closeSettings(page)
  // Mirrored too: a flip moves no line.
  await openSettings(page)
  await card(page).getByRole('button', { name: 'Mirror' }).click()
  await card(page).getByRole('button', { name: 'Focus current line' }).click()
  await closeSettings(page)
  const clock = page.locator('.tp-clock')
  const whole = (await clockOf(clock)).left
  expect(whole).toBe(Math.floor((24 * 9 * 60) / 150))
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  const wordsRead = async () => {
    const { index, part } = await placeOf(page)
    return (index + Math.min(1, part)) * 9
  }
  let elapsed = 0
  for (const seconds of [10, 20, 10, 20, 15]) {
    await page.clock.runFor(seconds * 1000)
    elapsed += seconds
    // At every moment, half way through the large lines or the small, the words above the
    // reading line are the ones the pace has reached. A sentence is nine words.
    expect(Math.abs((await wordsRead()) - (elapsed * 150) / 60), `${elapsed}s in`).toBeLessThan(9)
    const shown = await clockOf(clock)
    expect(Math.abs(shown.elapsed - elapsed), `${elapsed}s on the clock`).toBeLessThanOrEqual(2)
    expect(Math.abs(shown.left - (whole - elapsed))).toBeLessThanOrEqual(2)
    // The lit line is the one the reading line is on.
    const { index } = await placeOf(page)
    const lit = await page.locator('.tp-line').evaluateAll((lines) => lines.findIndex((line) => line.classList.contains('tp-line--current')))
    expect(Math.abs(lit - index)).toBeLessThanOrEqual(1)
  }
  await shot(page, 'mirror-focus-two-sizes')
  await page.clock.runFor(16_000)
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
  expect((await clockOf(clock)).left).toBeLessThanOrEqual(2)
})

test('a new size or face while it is read keeps the place, playing or not', async ({ page }) => {
  await open(page, LONG)
  await page.locator('.tp-scroll').evaluate((el) => {
    const line = el.querySelectorAll('.tp-line')[30]!
    const box = el.getBoundingClientRect()
    el.scrollTop += line.getBoundingClientRect().top + 20 - (box.top + box.height * 0.4)
  })
  await page.waitForTimeout(400)
  const before = await placeOf(page)
  expect(before.index).toBe(30)
  const left = (await clockOf(page.locator('.tp-clock'))).left
  await openSettings(page)
  const held = async (what: string) => {
    await page.waitForTimeout(350)
    const after = await placeOf(page)
    expect(after.index, what).toBe(before.index)
    expect(Math.abs(after.part - before.part), what).toBeLessThan(0.06)
    expect(Math.abs((await clockOf(page.locator('.tp-clock'))).left - left), what).toBeLessThanOrEqual(2)
  }
  await step(page, 'Arabic', 72)
  await held('the lines above, larger')
  await font(page, 'Arabic').selectOption({ label: 'Noto Naskh Arabic' })
  await held('the lines above, in another face')
  await step(page, 'English', 32)
  await held('the line itself, smaller')
  await font(page, 'English').selectOption({ label: 'Newsreader' })
  await held('the line itself, in another face')
  // And while it plays.
  await card(page).getByRole('button', { name: 'Countdown before play' }).click()
  await closeSettings(page)
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await page.waitForTimeout(600)
  await page.mouse.move(400, 300)
  await openSettings(page)
  await step(page, 'Arabic', 100)
  const playing = await placeOf(page)
  expect(playing.index).toBe(before.index)
  await page.waitForTimeout(1500)
  const later = await placeOf(page)
  expect(later.scrollTop).toBeGreaterThan(playing.scrollTop)
  expect(later.index).toBeLessThanOrEqual(before.index + 1)
})

test('at the top of the script it stays at the top', async ({ page }) => {
  await open(page, LONG)
  await openSettings(page)
  await step(page, 'Arabic', 72)
  await font(page, 'Arabic').selectOption({ label: 'Noto Naskh Arabic' })
  await page.waitForTimeout(300)
  expect(await page.locator('.tp-scroll').evaluate((el) => el.scrollTop)).toBe(0)
})

test('diacritics are whole at the largest size and the tightest spacing, in both faces', async ({ page }) => {
  await open(page, [{ title: 'الباب', body: `${VOCALISED} ${VOCALISED}` }])
  await openSettings(page)
  await step(page, 'Arabic', 120)
  for (const face of ['IBM Plex Sans Arabic', 'Noto Naskh Arabic']) {
    await openSettings(page)
    await font(page, 'Arabic').selectOption({ label: face })
    await closeSettings(page)
    const line = lineWith(page, VOCALISED).first()
    expect(await worn(line)).toMatchObject({ size: 160, lineHeight: 1.5 })
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    // Nothing between a mark and the scroller cuts what stands out of its row (the marks do stand
    // out of it: the pictures say whether two rows meet).
    const cutters = await line.evaluate((el) => {
      const found: string[] = []
      const all = [...el.querySelectorAll('*')]
      for (let at: Element | null = el; at && !at.matches('.tp-scroll'); at = at.parentElement) all.push(at)
      for (const one of all) {
        const { overflow, clipPath, contain } = getComputedStyle(one)
        if (overflow !== 'visible' || clipPath !== 'none' || /paint|strict|content/.test(contain)) found.push(one.className)
      }
      return found
    })
    expect(cutters).toEqual([])
    await page.locator('.tp-scroll').evaluate((el) => (el.scrollTop += 330))
    await shot(page, `harakat-120-${face.startsWith('Noto') ? 'naskh' : 'plex'}`)
  }
})

test('Rehearse timings reads in the same type, and can change it', async ({ page }) => {
  await open(page)
  await openSettings(page)
  await font(page, 'Arabic').selectOption({ label: 'Noto Naskh Arabic' })
  await step(page, 'Arabic', 56)
  await closeSettings(page)
  await page.getByRole('button', { name: 'Rehearse timings' }).click()
  await expect(page.getByRole('timer', { name: 'This section' })).toBeVisible()
  expect(await worn(lineWith(page, VOCALISED))).toMatchObject({ size: 75, family: NASKH })
  expect(await worn(lineWith(page, 'The market opens'))).toMatchObject({ size: 64, family: PLEX })
  await openSettings(page)
  await step(page, 'English', 40)
  await font(page, 'English').selectOption({ label: 'Newsreader' })
  expect(await worn(lineWith(page, 'The market opens'))).toMatchObject({ size: 53, family: NEWSREADER })
  await shot(page, 'rehearsing')
})

test('a setting from before opens as it was, one that cannot be read is let go, and Preferences puts these back', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('katib.preferences', JSON.stringify({ textSize: 'large', theme: 'paper', speakingWpm: 130, prompterType: { ar: 'large', en: { face: 'comic', size: 9000 } } }))
  })
  await open(page)
  expect(await worn(lineWith(page, VOCALISED))).toMatchObject({ size: 64, family: PLEX })
  expect(await worn(lineWith(page, 'The market opens'))).toMatchObject({ size: 160, family: PLEX })
  await openSettings(page)
  await expect(card(page).getByRole('button', { name: 'Increase English type size' })).toBeDisabled()
  await step(page, 'English', 60)
  await font(page, 'Arabic').selectOption({ label: 'Noto Naskh Arabic' })
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('katib.preferences')!) as Record<string, unknown>)
  expect(kept).toMatchObject({ textSize: 'large', theme: 'paper', speakingWpm: 130 })
  await closeSettings(page)
  await page.keyboard.press('ControlOrMeta+,')
  await page.getByRole('button', { name: 'Put everything back to the studio’s defaults' }).click()
  expect(await worn(lineWith(page, VOCALISED))).toMatchObject({ size: 64, family: PLEX })
  expect(await worn(lineWith(page, 'The market opens'))).toMatchObject({ size: 64, family: PLEX })
})

test('the keys that change the speed change no size, and the card is whole and in the window', async ({ page }) => {
  await open(page, SECTIONS, 'ar')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('-')
  await openSettings(page)
  await expect(sizeOf(page, 'Arabic')).toHaveText('48 pt')
  for (const [width, height] of [[1280, 720], [1024, 720], [900, 720], [1366, 600]] as const) {
    await page.setViewportSize({ width, height })
    if (await card(page).isVisible()) await closeSettings(page)
    await openSettings(page)
    const box = (await card(page).boundingBox())!
    expect(box.x, `at ${width}`).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width)
    expect(box.y + box.height).toBeLessThanOrEqual(height)
    // In a short window it scrolls, and its last row can be reached.
    const last = card(page).getByText('Hide', { exact: true })
    await card(page).evaluate((el) => (el.scrollTop = el.scrollHeight))
    // (By its box and what is on top of it: its own rounded group cuts a twentieth of a pixel off it.)
    const reached = await last.evaluate((el) => {
      const { top, bottom, left, right } = el.getBoundingClientRect()
      const whole = el.closest('.ed-gear__card')!.getBoundingClientRect()
      return top >= whole.top && bottom <= whole.bottom && el.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2))
    })
    expect(reached, `the last row at ${width} by ${height}`).toBe(true)
    await card(page).evaluate((el) => (el.scrollTop = 0))
    // The two rows are in line, and nothing sticks out of the card.
    expect(await card(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0)
    const lists = await card(page).getByRole('combobox').evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON() as DOMRect))
    expect(Math.abs(lists[0]!.left - lists[1]!.left)).toBeLessThan(1)
    expect(Math.abs(lists[0]!.width - lists[1]!.width)).toBeLessThan(1)
    await shot(page, `card-${width}`)
  }
})
