/**
 * RECORD THE READ, ON THE DESK (VD-9, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/recording-a-read.md`, on the rehearsal of `timing-a-rehearsal.md`.
 *
 * The job: read the script aloud with the microphone on, then hear each section back in the
 * writer's own voice from the section's facts. In the desk's three engines, in an English project
 * and an Arabic one. The time of day is the test's own, moved by hand, so every time is exact;
 * the sound is real, recorded, kept and played by the browser (`microphone.ts` says from what).
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { signOutFromMenu } from './accountHelpers'
import { expectDotBesideWord, expectMicrophoneLetGo, keptSounds, microphonesHeld, played, refuseMicrophone, slowSounds, unplug, withMicrophone } from './microphone'
import { DOCUMENT_ID, PIECE, caretBefore, writePiece, type ReadAloudLanguage } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { openLibrary } from './library'

const SHOTS = process.env.VD9_SHOTS
const DAY = Date.UTC(2026, 11, 23, 9, 0, 0)

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(200)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const toolbar = (page: Page) => page.getByRole('group', { name: 'Record the read', exact: true })
const act = (page: Page, name: string) => toolbar(page).getByRole('button', { name, exact: true })
const said = (page: Page) => toolbar(page).getByRole('status')
const question = (page: Page) => page.getByRole('dialog', { name: 'Keep this recording?' })
const inspector = (page: Page) => page.locator('.ed-insp')
const section = (page: Page) => page.getByRole('region', { name: 'Selected section' })
const at = (page: Page, seconds: number) => page.clock.setFixedTime(DAY + seconds * 1000)

async function open(page: Page, language: ReadAloudLanguage): Promise<void> {
  await withMicrophone(page)
  await at(page, 0)
  await writePiece(page, language)
  await openHere(page, language)
}

async function openHere(page: Page, language: ReadAloudLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: PIECE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

async function choose(page: Page): Promise<void> {
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menu', { name: 'View' }).getByRole('menuitem', { name: 'Record the read', exact: true }).click()
}

/** Into it, three, two, one, and recording. */
async function record(page: Page): Promise<void> {
  await choose(page)
  await expect(page.locator('.tp-countdown')).toHaveText('3')
  await expect(said(page)).toHaveText('')
  await expect(said(page)).toHaveText('Recording')
}

/** Reads each section for so many real milliseconds, and says so many seconds by the clock. */
async function readSections(page: Page, reads: readonly { real: number; seconds: number }[]): Promise<void> {
  let after = ((await page.evaluate(() => Date.now())) - DAY) / 1000
  for (const { real, seconds } of reads) {
    await page.waitForTimeout(real)
    after += seconds
    await at(page, after)
    await act(page, 'Next').click()
  }
}

/** Yes; the question goes when the recording is kept. */
async function keepIt(page: Page): Promise<void> {
  await question(page).getByRole('button', { name: 'Yes', exact: true }).click()
  await expect(question(page)).toBeHidden()
}

async function pick(page: Page, language: ReadAloudLanguage, index: number): Promise<void> {
  await caretBefore(page, PIECE[language].sections[index]!.body.slice(0, 12))
}

/** From the Outline or the prompter to the page. */
const toThePage = (page: Page, index: number) => page.locator('.ed-outline-open').nth(index).click()

for (const language of ['en', 'ar'] as const) {
  test(`${language}: recorded section by section, kept, and heard back; a second one takes its place; it is there after a reload`, async ({ page }) => {
    await open(page, language)
    await choose(page)
    await expect(page.locator('.tp-countdown')).toHaveText('3')
    await shot(page, `${language}-counting`)
    await expect(said(page)).toHaveText('Recording')
    await expect(toolbar(page).locator('[data-recording="true"]')).toBeVisible()
    await expectDotBesideWord(toolbar(page))
    await shot(page, `${language}-recording`)
    await readSections(page, [{ real: 1500, seconds: 6 }, { real: 700, seconds: 5 }, { real: 700, seconds: 4 }])
    await expect(question(page)).toContainText('The total time was 0:15.')
    await expect(question(page)).not.toContainText('last one')
    await expectMicrophoneLetGo(page)
    await shot(page, `${language}-question`)
    await keepIt(page)
    await expect(page.locator('.ed-outline-table')).toBeVisible()

    const first = await keptSounds(page)
    expect(first.map((sound) => sound.section)).toEqual(['s1', 's2', 's3'])
    const [one, two] = first
    expect(one!.seconds).toBeGreaterThan(1.2)
    expect(one!.seconds).toBeLessThan(6)
    expect(one!.seconds).toBeGreaterThan(two!.seconds)
    for (const { peak } of first) if (peak !== null) expect(peak, `none is silence: ${JSON.stringify(first)}`).toBeGreaterThan(0.01)
    // Speech at about 32 kbit/s, whatever the engine records.
    for (const sound of first) expect(sound.bytes / sound.seconds).toBeLessThan(16_000)
    test.info().annotations.push({ type: 'recorded', description: `${one!.type}, ${Math.round((one!.bytes * 8) / one!.seconds / 1000)} kbit/s` })

    // Heard back from the section's own facts.
    await expect(inspector(page)).toContainText('Clear recording')
    await toThePage(page, 0)
    await pick(page, language, 0)
    await expect(section(page)).toContainText('Recording')
    await expect(section(page)).toContainText('0:06')
    await shot(page, `${language}-section`)
    await section(page).getByRole('button', { name: 'Play', exact: true }).click()
    await expect(section(page).getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
    await expect.poll(() => played(page)).toBeGreaterThan(0.5)
    await section(page).getByRole('button', { name: 'Pause', exact: true }).click()
    await expect(section(page).getByRole('button', { name: 'Play', exact: true })).toBeVisible()
    await section(page).getByRole('button', { name: 'Play', exact: true }).click()
    await expect(section(page).getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
    // To its end, and Play again.
    await expect(section(page).getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout: 10_000 })

    // Another section's facts stop it.
    await section(page).getByRole('button', { name: 'Play', exact: true }).click()
    await expect(section(page).getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
    await pick(page, language, 1)
    await expect(section(page)).toContainText('0:05')
    await expect(section(page).getByRole('button', { name: 'Play', exact: true })).toBeVisible()

    // The section's words change: said once, beside the time.
    await page.keyboard.insertText(`${PIECE[language].typed.trim()} `)
    await expect(section(page)).toContainText('0:05 · changed since')
    expect(((await section(page).innerText()).match(/changed since/g) ?? []).length).toBe(1)
    await shot(page, `${language}-changed`)

    // Again, one section only: the question says the last one goes, and it does, whole.
    await record(page)
    await readSections(page, [{ real: 700, seconds: 9 }])
    await act(page, 'Close').click()
    await expect(question(page)).toContainText('The total time for 1 of 3 sections was 0:09. It takes the place of the last one.')
    await shot(page, `${language}-question-again`)
    await keepIt(page)
    await expect(page.locator('.ed-outline-table')).toBeVisible()
    const second = await keptSounds(page)
    expect(second.map((sound) => sound.section)).toEqual(['s1'])
    expect(second[0]!.bytes).not.toBe(one!.bytes)

    // A press on Play is never lost, however long the sound takes to come.
    await slowSounds(page)
    await openLibrary(page)
    await openHere(page, language)
    await pick(page, language, 0)
    await expect(section(page)).toContainText('0:09')
    await section(page).getByRole('button', { name: 'Play', exact: true }).click()
    await expect.poll(() => played(page)).toBeGreaterThan(0.3)
    await pick(page, language, 1)
    await expect(section(page)).not.toContainText('Recording')
  })

  test(`${language}: a pause leaves no silence in it, and Repeat keeps only the new one`, async ({ page }) => {
    await open(page, language)
    await record(page)
    await page.waitForTimeout(1000)
    await act(page, 'Pause').click()
    await expect(said(page)).toHaveText('Paused')
    await expect(toolbar(page).locator('[data-recording="false"]')).toBeVisible()
    await shot(page, `${language}-paused`)
    await page.waitForTimeout(4000)
    await act(page, 'Resume').click()
    await expect(said(page)).toHaveText('Recording')
    await page.waitForTimeout(1000)
    await at(page, 8)
    await act(page, 'Next').click()
    // The second section, three seconds of it, then again for one.
    await page.waitForTimeout(3500)
    await act(page, 'Repeat').click()
    await expect(said(page)).toHaveText('Recording')
    await page.waitForTimeout(600)
    await at(page, 14)
    await act(page, 'Next').click()
    await act(page, 'Close').click()
    await keepIt(page)
    await expect(page.locator('.ed-outline-table')).toBeVisible()
    const [one, two] = await keptSounds(page)
    expect(one!.seconds).toBeGreaterThan(1.6)
    expect(one!.seconds, 'the four seconds of the pause are not in it').toBeLessThan(4)
    expect(two!.seconds, 'what was repeated is not in it').toBeLessThan(3)
  })

  test(`${language}: the microphone blocked, missing, in use, or no way to record: one line, the way out, and the times still work`, async ({ page }) => {
    await open(page, language)
    await refuseMicrophone(page, 'NotAllowedError')
    await choose(page)
    const blocked = page.getByRole('dialog', { name: 'The microphone is blocked' })
    await expect(blocked).toContainText('Allow it for this page in the browser’s settings, then try again.')
    await expect(blocked.getByRole('button', { name: 'Try again' })).toBeFocused()
    await shot(page, `${language}-blocked`)
    for (const [error, title, line] of [
      ['NotFoundError', 'No microphone was found', 'Check that one is plugged in.'],
      ['NotReadableError', 'The microphone is not working', 'Check that it is not being used by another application.'],
    ] as const) {
      await refuseMicrophone(page, error)
      await page.getByRole('button', { name: 'Try again' }).click()
      await expect(page.getByRole('dialog', { name: title })).toContainText(line)
    }
    await refuseMicrophone(page, 'NotSupportedError')
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('dialog', { name: 'This browser does not record sound' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Continue without microphone' }).click()

    // Rehearse timings, as it always was.
    const rehearsal = page.getByRole('group', { name: 'Rehearse timings', exact: true })
    await expect(rehearsal).toBeVisible()
    await expect(rehearsal.locator('[data-recording]')).toHaveCount(0)
    await at(page, 7)
    await rehearsal.getByRole('button', { name: 'Next', exact: true }).click()
    await rehearsal.getByRole('button', { name: 'Close', exact: true }).click()
    await page.getByRole('dialog', { name: 'Keep these timings?' }).getByRole('button', { name: 'Yes', exact: true }).click()
    await expect(inspector(page)).toContainText('Your read')
    await expect(inspector(page)).toContainText('0:07')
    expect(await keptSounds(page)).toEqual([])
    expect(await microphonesHeld(page)).toBe(0)
  })
}

test('the microphone is let go on every way out, and only a kept recording is kept', async ({ page }) => {
  await open(page, 'en')
  // Closed during the count: nothing to ask about.
  await choose(page)
  await expect(page.locator('.tp-countdown')).toBeVisible()
  await act(page, 'Close').click()
  await expect(toolbar(page)).toBeHidden()
  await expectMicrophoneLetGo(page)
  // No.
  await record(page)
  expect(await microphonesHeld(page)).toBe(1)
  await readSections(page, [{ real: 300, seconds: 5 }])
  await act(page, 'Close').click()
  await expectMicrophoneLetGo(page)
  await question(page).getByRole('button', { name: 'No', exact: true }).click()
  await expect(toolbar(page)).toBeHidden()
  // Back to it from the question: the microphone is asked for again when it resumes.
  await record(page)
  await readSections(page, [{ real: 300, seconds: 5 }])
  await page.keyboard.press('Escape')
  await expect(question(page)).toBeVisible()
  await expectMicrophoneLetGo(page)
  await page.keyboard.press('Escape')
  await expect(said(page)).toHaveText('Paused')
  expect(await microphonesHeld(page)).toBe(0)
  await act(page, 'Resume').click()
  await expect(said(page)).toHaveText('Recording')
  expect(await microphonesHeld(page)).toBe(1)
  // Another view: what was read is offered once.
  await page.getByRole('button', { name: 'Outline', exact: true }).first().click()
  await expect(toolbar(page)).toBeHidden()
  await expectMicrophoneLetGo(page)
  await expect(page.getByText('Recording stopped.')).toBeVisible()
  expect(await keptSounds(page)).toEqual([])
  await shot(page, 'left')
  await page.getByRole('button', { name: 'Keep it' }).click()
  await expect.poll(async () => (await keptSounds(page)).map((sound) => sound.section)).toEqual(['s1'])
  await expect(inspector(page)).toContainText('0:05')
  // Its own project's card, and out of the document.
  await record(page)
  await openLibrary(page)
  await expect(page.locator('.project-card')).toBeVisible()
})

test('any control ends the count; Pause leaves it not begun; keys work as in a rehearsal', async ({ page }) => {
  await open(page, 'en')
  await choose(page)
  await expect(page.locator('.tp-countdown')).toBeVisible()
  await expect(act(page, 'Pause')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.locator('.tp-countdown')).toHaveCount(0)
  await expect(said(page)).toHaveText('Paused')
  await page.waitForTimeout(3500)
  await expect(said(page)).toHaveText('Paused')
  await page.keyboard.press('Space')
  await expect(said(page)).toHaveText('Recording')
  await page.keyboard.press('Escape')
  await expect(toolbar(page)).toBeHidden()
  // The prompter's own control, and Next at once.
  const own = page.getByRole('button', { name: 'Record the read', exact: true })
  await expect(own).toBeVisible()
  await own.click()
  await expect(page.locator('.tp-countdown')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(toolbar(page)).toContainText('Section 2 of 3')
  await expect(said(page)).toHaveText('Recording')
  await expect(page.locator('.tp-countdown')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(own).toBeFocused()
})

test('a microphone unplugged pauses it and says so; what was read is kept, before and after', async ({ page }) => {
  await open(page, 'en')
  await record(page)
  await page.waitForTimeout(800)
  await unplug(page)
  await expect(said(page)).toHaveText('The microphone stopped.')
  await shot(page, 'unplugged')
  // Not there: the line, dismissed, and there again.
  await refuseMicrophone(page, 'NotFoundError')
  await act(page, 'Resume').click()
  await expect(page.getByRole('dialog', { name: 'No microphone was found' })).toBeVisible()
  await refuseMicrophone(page, null)
  await page.keyboard.press('Escape')
  await act(page, 'Resume').click()
  await expect(said(page)).toHaveText('Recording')
  await page.waitForTimeout(800)
  await at(page, 6)
  await act(page, 'Next').click()
  // Gone for good: the rest is timed and not recorded.
  await unplug(page)
  await refuseMicrophone(page, 'NotFoundError')
  await act(page, 'Resume').click()
  await page.getByRole('button', { name: 'Continue without microphone' }).click()
  await expect(said(page)).toHaveText('')
  await at(page, 10)
  await act(page, 'Next').click()
  await act(page, 'Close').click()
  await keepIt(page)
  await expect(inspector(page)).toContainText('0:10')
  const kept = await keptSounds(page)
  expect(kept.map((sound) => sound.section)).toEqual(['s1'])
  expect(kept[0]!.seconds, 'both pieces of it').toBeGreaterThan(1.3)
  // Its two pieces play as one sound.
  await toThePage(page, 0)
  await pick(page, 'en', 0)
  await section(page).getByRole('button', { name: 'Play', exact: true }).click()
  await expect(section(page).getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
  await expect(section(page).getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout: 10_000 })
})

test('another voice starting pauses the recording, and pauses a recording being played', async ({ page }) => {
  await open(page, 'en')
  const speak = () => page.evaluate(() => {
    const voice = new BroadcastChannel('katib-read-aloud')
    voice.postMessage('reading')
    voice.close()
  })
  await page.evaluate(() => {
    const heard = window as unknown as { __said: unknown[]; __voice: BroadcastChannel }
    heard.__said = []
    heard.__voice = new BroadcastChannel('katib-read-aloud')
    heard.__voice.onmessage = ({ data }) => heard.__said.push(data)
  })
  const asked = () => page.evaluate(() => (window as unknown as { __said: unknown[] }).__said.length)
  await record(page)
  await expect.poll(asked, 'the recording asked the others to pause').toBe(1)
  await speak()
  await expect(said(page)).toHaveText('Paused')
  await act(page, 'Resume').click()
  await readSections(page, [{ real: 2000, seconds: 5 }])
  await act(page, 'Close').click()
  await keepIt(page)
  await toThePage(page, 0)
  await pick(page, 'en', 0)
  const before = await asked()
  await section(page).getByRole('button', { name: 'Play', exact: true }).click()
  await expect.poll(asked).toBe(before + 1)
  await expect.poll(() => played(page)).toBeGreaterThan(0.1)
  await speak()
  await expect(section(page).getByRole('button', { name: 'Play', exact: true })).toBeVisible()
})

test('no room, or a browser that refuses: it is said, the last one stands, and the times are kept', async ({ page }) => {
  await open(page, 'en')
  await record(page)
  await readSections(page, [{ real: 400, seconds: 5 }])
  await act(page, 'Close').click()
  await keepIt(page)
  await expect(inspector(page)).toContainText('0:05')
  const [last] = await keptSounds(page)
  for (const [error, sentence] of [
    ['QuotaExceededError', 'There is no room on this device for the recording. Your timings are kept.'],
    ['UnknownError', 'Sorry, the recording could not be kept. Your timings are kept.'],
  ] as const) {
    await page.evaluate((name) => {
      const store = IDBObjectStore.prototype as unknown as { put: IDBObjectStore['put']; __put?: IDBObjectStore['put'] }
      const put = (store.__put ??= store.put)
      store.put = function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
        if (this.name === 'sounds') throw new DOMException('', name)
        return key === undefined ? put.call(this, value) : put.call(this, value, key)
      }
    }, error)
    await record(page)
    await readSections(page, [{ real: 300, seconds: 7 }])
    await act(page, 'Close').click()
    await keepIt(page)
    await expect(page.getByText(sentence)).toBeVisible()
    await expect(inspector(page)).toContainText('0:07')
    await shot(page, error)
    expect(await keptSounds(page)).toEqual([last])
    await page.getByRole('button', { name: 'Dismiss' }).first().click()
  }
})

test('Clear recording takes it away and leaves the times, and Undo brings it back', async ({ page }) => {
  await open(page, 'en')
  await record(page)
  await readSections(page, [{ real: 400, seconds: 5 }])
  await act(page, 'Close').click()
  await keepIt(page)
  const kept = await keptSounds(page)
  await shot(page, 'document')
  await page.getByRole('button', { name: 'Clear recording' }).click()
  await expect(page.getByText('Recording cleared.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Clear recording' })).toHaveCount(0)
  await expect(inspector(page)).toContainText('Your read')
  expect(await keptSounds(page)).toEqual([])
  await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
  await expect(page.getByRole('button', { name: 'Clear recording' })).toBeVisible()
  expect(await keptSounds(page)).toEqual(kept)
  // Clear timings leaves the recording, which is still there to hear.
  await page.getByRole('button', { name: 'Clear timings' }).click()
  await expect(inspector(page)).not.toContainText('Your read')
  await expect(page.getByRole('button', { name: 'Clear recording' })).toBeVisible()
})

test('it moves with its section, comes back with one that was cut, and goes a day after the section is nowhere', async ({ page }) => {
  await open(page, 'en')
  await record(page)
  await readSections(page, [{ real: 300, seconds: 6 }, { real: 300, seconds: 5 }, { real: 300, seconds: 4 }])
  await keepIt(page)
  await toThePage(page, 1)
  await pick(page, 'en', 1)
  const remove = async () => {
    await page.getByRole('menuitem', { name: 'Insert', exact: true }).click()
    await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: /^Remove / }).click()
    await expect(page.locator('.pc-section')).toHaveCount(2)
  }
  await remove()
  expect((await keptSounds(page)).map((sound) => sound.section)).toEqual(['s1', 's2', 's3'])
  await page.keyboard.press('ControlOrMeta+z')
  await expect(page.locator('.pc-section')).toHaveCount(3)
  await pick(page, 'en', 1)
  await expect(section(page).getByRole('button', { name: 'Play', exact: true })).toBeVisible()

  // Out for good, saved, and its row in Cuts gone too. The same day nothing is swept.
  await remove()
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.locator('.ed-statusbar')).toContainText('Saved ')
  await page.evaluate(() => localStorage.removeItem('katib.cuts.v1'))
  const back = async () => {
    await openLibrary(page)
    await openHere(page, 'en')
    await expect(inspector(page)).toContainText('Clear recording')
  }
  await back()
  await page.waitForTimeout(500)
  expect((await keptSounds(page)).map((sound) => sound.section)).toEqual(['s1', 's2', 's3'])
  await at(page, 2 * 24 * 60 * 60)
  await back()
  await expect.poll(async () => (await keptSounds(page)).map((sound) => sound.section)).toEqual(['s1', 's3'])
})

test('it is in no file and no copy of the project, and goes with the project deleted for good', async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
  })
  await open(page, 'en')
  await record(page)
  await readSections(page, [{ real: 1500, seconds: 5 }])
  await act(page, 'Close').click()
  await keepIt(page)
  await expect(inspector(page)).toContainText('0:05')
  const [sound] = await keptSounds(page)
  expect(sound!.documentId).toBe(DOCUMENT_ID)
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.locator('.ed-statusbar')).toContainText('Saved ')
  const waiting = page.waitForEvent('download')
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: /Download a copy/ }).click()
  const file = readFileSync((await (await waiting).path()))
  expect(file.length, 'the file is smaller than the sound alone').toBeLessThan(Math.max(sound!.bytes, 5000))
  // Nor anywhere else this browser keeps things: the library, the copies, the settings.
  const elsewhere = await page.evaluate(async () => {
    const places: string[] = []
    for (const { name } of await indexedDB.databases()) {
      if (!name || name === 'katib-recordings') continue
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const opening = indexedDB.open(name)
        opening.onsuccess = () => resolve(opening.result)
        opening.onerror = () => reject(opening.error ?? new Error(name))
      })
      for (const store of db.objectStoreNames) {
        const rows = await new Promise<unknown[]>((resolve, reject) => {
          const ask = db.transaction(store).objectStore(store).getAll()
          ask.onsuccess = () => resolve(ask.result as unknown[])
          ask.onerror = () => reject(ask.error ?? new Error(store))
        })
        const seen = JSON.stringify(rows, (_, value: unknown) => (value instanceof ArrayBuffer ? 'BYTES' : value))
        if (/BYTES|audio\//.test(seen)) places.push(`${name}/${store}`)
      }
      db.close()
    }
    for (const key of Object.keys(localStorage)) if (localStorage.getItem(key)!.includes('audio/')) places.push(key)
    return places
  })
  expect(elsewhere).toEqual([])

  // To the Trash it stays, as the project can come back; deleted for good, it goes.
  await openLibrary(page)
  const card = page.locator('.project-card', { hasText: PIECE.en.project })
  await card.hover()
  await card.getByRole('button', { name: `More actions for ${PIECE.en.project}` }).click()
  await page.getByRole('menuitem', { name: 'Move to trash' }).click()
  await expect(card).toHaveCount(0)
  expect(await keptSounds(page)).toHaveLength(1)
  await page.getByRole('button', { name: /^Trash, / }).click()
  const row = page.locator('.doc-row', { hasText: PIECE.en.project })
  await row.hover()
  await row.getByRole('button', { name: 'Delete forever' }).click()
  await page.getByRole('button', { name: 'Permanently delete' }).click()
  await expect.poll(async () => (await keptSounds(page)).length).toBe(0)
})

test('a format that is not read off a prompter has nothing to record', async ({ page }) => {
  await withMicrophone(page)
  await writePiece(page, 'en', { formatId: 'format.newsletter' })
  await openHere(page, 'en')
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  const row = page.getByRole('menu', { name: 'View' }).getByRole('menuitem', { name: 'Record the read', exact: true })
  await expect(row).toHaveAttribute('aria-disabled', 'true')
})

for (const language of ['en', 'ar'] as const) {
  test(`${language}: in a shared project the sound is the reader’s own, on their device; a viewer keeps it without the times; signing out takes it`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [maya, omar] = language === 'ar' ? ['مايا', 'عمر'] : ['Maya', 'Omar']
    const [owner, viewer] = [server.person(maya, 'maya@example.com'), server.person(omar, 'omar@example.com')]
    const { title, body } = PIECE[language].sections[0]
    const projectId = await server.createProject(owner, projectSeed({ project: PIECE[language].project, document: PIECE[language].title, heading: title, body }, { project: 'project-vd9', document: 'doc-vd9' }))
    await server.share(projectId, owner, viewer, 'viewer')
    const contexts: BrowserContext[] = []
    const desk = async (person: typeof owner) => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...STAND_IN_BROWSER })
      contexts.push(context)
      server.signIn(context, person)
      await server.attach(context)
      const page = await context.newPage()
      await withMicrophone(page)
      await at(page, 0)
      const sent: string[] = []
      page.on('websocket', (socket) => socket.on('framesent', ({ payload }) => sent.push(payload.toString())))
      page.on('request', (request) => sent.push(request.postData() ?? ''))
      await page.goto(`/?project=${projectId}`)
      await expect(page.locator('.ProseMirror').first()).toContainText(body.slice(0, 12))
      return { page, sent }
    }
    const mine = await desk(owner)
    const watching = await desk(viewer)

    await record(mine.page)
    await readSections(mine.page, [{ real: 1500, seconds: 6 }])
    await keepIt(mine.page)
    await expect(inspector(mine.page)).toContainText('Clear recording')
    // The time reaches the other person; the sound does not.
    await expect(inspector(watching.page)).toContainText(`${maya}’s read`)
    await expect(inspector(watching.page)).not.toContainText('Recording')
    expect(await keptSounds(watching.page)).toEqual([])
    const [sound] = await keptSounds(mine.page)
    expect(Math.max(...mine.sent.map((text) => text.length)), 'nothing sent is as long as the sound').toBeLessThan(sound!.bytes)
    expect(mine.sent.join()).not.toContain('audio/')

    await record(watching.page)
    await readSections(watching.page, [{ real: 700, seconds: 4 }])
    await expect(question(watching.page)).toContainText('The total time was 0:04. You can view this project but not change it. Only the recording can be kept.')
    await shot(watching.page, `${language}-viewer`)
    await keepIt(watching.page)
    await expect(toolbar(watching.page)).toBeHidden()
    await expect(inspector(watching.page)).toContainText('Recording')
    await expect(inspector(watching.page)).toContainText('0:06')
    await shot(watching.page, `${language}-viewer-kept`)
    expect(await keptSounds(watching.page)).toHaveLength(1)

    await openLibrary(mine.page)
    await signOutFromMenu(mine.page)
    await expect(mine.page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible()
    await expect.poll(async () => (await keptSounds(mine.page)).length).toBe(0)
    server.close()
    for (const context of contexts) await context.close()
  })
}
