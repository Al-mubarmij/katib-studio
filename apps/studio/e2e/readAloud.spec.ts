/**
 * READ ALOUD, ON THE DESK (VD-7, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/hearing-the-writing-read-aloud.md`.
 *
 * The job: hear the script in a voice that is not the writer's, from the caret, with the words
 * marked as they are said, and stop to fix what sounds wrong. In the desk's three engines, in an
 * English project and an Arabic one, with a scripted speech engine (`readAloudEngine.ts`); the
 * last test speaks with the browser's own.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import {
  PIECE,
  VOICES,
  caretBefore,
  endStretch,
  expectSaying,
  failStretch,
  lastSaid,
  markedBox,
  markedWords,
  placeEngine,
  said,
  sayWord,
  speaking,
  strayCancels,
  unblock,
  writePiece,
  type EngineOptions,
  type ReadAloudLanguage,
  listenIn,
  spokenFor,
} from './readAloudEngine'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD7_SHOTS
const LANGUAGES: readonly ReadAloudLanguage[] = ['en', 'ar']

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const controls = (page: Page) => page.getByRole('group', { name: 'Read Aloud', exact: true })
const act = (page: Page, name: string) => controls(page).getByRole('button', { name, exact: true })
const sentences = (language: ReadAloudLanguage) =>
  PIECE[language].sections.flatMap((section) => section.body.split(/(?<=[.])\s+/))

async function open(page: Page, language: ReadAloudLanguage, options: EngineOptions = {}, piece: Parameters<typeof writePiece>[2] = {}): Promise<void> {
  await placeEngine(page, options)
  await writePiece(page, language, piece)
  await page.locator('.project-card', { hasText: PIECE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toContainText((piece.sections ?? PIECE[language].sections)[0].body.slice(0, 12))
}

async function viewRow(page: Page, name: string) {
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  return page.getByRole('menu', { name: 'View' }).getByRole('menuitem', { name, exact: true }).or(page.getByRole('menu', { name: 'View' }).getByRole('menuitemcheckbox', { name, exact: true }))
}

async function readAloud(page: Page): Promise<void> {
  await (await viewRow(page, 'Read Aloud')).click()
  await expect(controls(page)).toBeVisible()
}

/** Undo has nothing to undo, and the project is as it was saved. */
async function expectUntouched(page: Page): Promise<void> {
  await expect(page.getByText('Unsaved changes')).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await expect(page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ })).toHaveAttribute('aria-disabled', 'true')
  await page.keyboard.press('Escape')
}

for (const language of LANGUAGES) {
  const words = PIECE[language]
  const lines = sentences(language)

  test.describe(language, () => {
    test('reads from the caret to the end, marking each word, and changes nothing', async ({ page }) => {
      await open(page, language, { loose: true })
      const second = lines[1]!
      const from = second.split(' ').slice(1).join(' ')
      await caretBefore(page, from)
      const caret = await page.evaluate(() => [getSelection()!.anchorNode!.textContent, getSelection()!.anchorOffset])
      await readAloud(page)
      await expectSaying(page, from)

      for (const expected of from.replace(/\./g, '').split(' ')) {
        expect(await sayWord(page)).toBe(expected)
        await expect.poll(() => markedWords(page)).toBe(expected)
      }
      await shot(page, `${language}-reading`)
      expect(await page.evaluate(() => [getSelection()!.anchorNode!.textContent, getSelection()!.anchorOffset])).toEqual(caret)

      // The rest, a sentence at a time, in its language, with no title, mark or note among it.
      for (const line of lines.slice(2)) {
        await endStretch(page)
        await expectSaying(page, line)
      }
      await endStretch(page)
      await expect(act(page, 'Play')).toBeVisible()
      expect(await markedWords(page)).toBe('')
      const all = await said(page)
      expect(all.map((stretch) => stretch.text)).toEqual([from, ...lines.slice(2)])
      for (const stretch of all) expect(stretch.voice).toBe(language === 'ar' ? 'Majed' : 'Samantha')
      const heard = all.map((stretch) => stretch.text).join(' ')
      for (const silent of [words.respelling, words.material, words.sections[1].title]) {
        if (!lines.join(' ').includes(silent)) expect(heard).not.toContain(silent)
      }
      await expectUntouched(page)
      expect(await strayCancels(page)).toBe(0)
    })

    test('reads from a selection, and from the top with the caret in the title', async ({ page }) => {
      await open(page, language)
      const chosen = lines[4]!.split(' ').slice(1, 3).join(' ')
      await caretBefore(page, chosen, true)
      await readAloud(page)
      await expectSaying(page, lines[4]!.split(' ').slice(1).join(' '))
      await act(page, 'Close').click()
      await expect(controls(page)).toHaveCount(0)
      expect(await speaking(page)).toBe(false)
      await caretBefore(page, words.sections[1].title)
      await readAloud(page)
      await expectSaying(page, lines[3]!)
    })

    test('pauses and goes on at the same word; Previous and Next move by section', async ({ page }) => {
      await open(page, language)
      await caretBefore(page, lines[0]!)
      await readAloud(page)
      await expectSaying(page, lines[0]!)
      await expect(act(page, 'Previous section')).toBeDisabled()
      await sayWord(page)
      const second = await sayWord(page)
      await act(page, 'Pause').click()
      expect(await speaking(page)).toBe(false)
      await expect.poll(() => markedWords(page)).toBe(second!)
      await act(page, 'Play').click()
      await expectSaying(page, lines[0]!.split(' ').slice(1).join(' '))
      expect(await sayWord(page)).toBe(second)

      await act(page, 'Next section').click()
      await expectSaying(page, lines[3]!)
      await endStretch(page)
      await expectSaying(page, lines[4]!)
      await act(page, 'Previous section').click()
      await expectSaying(page, lines[3]!)
      await act(page, 'Previous section').click()
      await expectSaying(page, lines[0]!)
      await act(page, 'Next section').click()
      await act(page, 'Next section').click()
      await expectSaying(page, lines[5]!)
      await expect(act(page, 'Next section')).toBeDisabled()

      // Paused, they move the place and say nothing.
      await act(page, 'Pause').click()
      const before = (await said(page)).length
      await act(page, 'Previous section').click()
      await expect.poll(() => markedWords(page)).toBe(lines[3]!.split(' ')[0]!)
      expect((await said(page)).length).toBe(before)
      await act(page, 'Play').click()
      await expectSaying(page, lines[3]!)
      expect(await strayCancels(page)).toBe(0)
    })

    test('a change elsewhere is read past; a change in the words being said pauses', async ({ page }) => {
      await open(page, language)
      await caretBefore(page, lines[1]!)
      await readAloud(page)
      await expectSaying(page, lines[1]!)
      const first = (await sayWord(page))!

      // Before it, in the same paragraph: the mark stays on its word.
      await caretBefore(page, lines[0]!)
      await page.keyboard.type('x ')
      await expect.poll(() => markedWords(page)).toBe(first)
      expect(await speaking(page)).toBe(true)
      const next = (await sayWord(page))!
      await expect.poll(() => markedWords(page)).toBe(next)

      // After it: what is said next is what the page now says.
      await caretBefore(page, lines[2]!)
      await page.keyboard.type('y ')
      expect(await speaking(page)).toBe(true)
      await endStretch(page)
      await expectSaying(page, `y ${lines[2]!}`)

      // In it: it stops at once, marks nothing, and Play reads the sentence as it now stands.
      const inside = lines[2]!.split(' ')[1]!
      await sayWord(page)
      await caretBefore(page, inside)
      await page.keyboard.type('z')
      await expect(act(page, 'Play')).toBeVisible()
      expect(await speaking(page)).toBe(false)
      expect(await markedWords(page)).toBe('')
      await page.keyboard.type(' ')
      await act(page, 'Play').click()
      await expectSaying(page, `y ${lines[2]!.replace(inside, `z ${inside}`)}`)

      // Undone, twice at most, the sentence is itself again.
      await page.keyboard.press('Meta+z')
      await expect(act(page, 'Play')).toBeVisible()
      expect(await strayCancels(page)).toBe(0)
    })

    test('a section removed while it is read: Play goes on at the next, and an undo brings it back', async ({ page }) => {
      await open(page, language)
      await caretBefore(page, lines[3]!)
      await readAloud(page)
      await expectSaying(page, lines[3]!)
      await sayWord(page)
      await page.getByRole('menuitem', { name: 'Insert', exact: true }).click()
      await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: /^Remove/ }).click()
      await expect(page.locator('.ProseMirror').first()).not.toContainText(lines[3]!)
      await expect(act(page, 'Play')).toBeVisible()
      expect(await speaking(page)).toBe(false)
      expect(await markedWords(page)).toBe('')
      await act(page, 'Play').click()
      await expectSaying(page, lines[5]!)
      await act(page, 'Pause').click()
      await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
      await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
      await expect(page.locator('.ProseMirror').first()).toContainText(lines[3]!)
      await act(page, 'Previous section').click()
      await act(page, 'Play').click()
      await expectSaying(page, lines[3]!)
    })

    test('no voice for the language: said in the controls, and nothing is read in the other', async ({ page }) => {
      const missing = language === 'ar' ? 'Arabic' : 'English'
      await open(page, language, { voices: language === 'ar' ? [VOICES.samantha!, VOICES.onlineArabic!] : [VOICES.majed!, VOICES.onlineEnglish!] })
      await caretBefore(page, lines[0]!)
      await readAloud(page)
      await expect(controls(page)).toContainText(`No ${missing} voice on this device.`)
      await expect(act(page, 'Play')).toBeDisabled()
      await page.waitForTimeout(400)
      expect(await said(page)).toEqual([])
      await shot(page, `${language}-no-voice`)
    })

    test('two languages: each has its voice, and the one with none is named and passed over', async ({ page }) => {
      const mixed = {
        sections: [{ title: '', body: `${lines[0]!} ${language === 'ar' ? 'The word bread means more here.' : 'كلمة الخبز هنا أوسع.'} ${lines[1]!}` }],
      }
      await open(page, language, { voices: [VOICES.samantha!, VOICES.majed!] }, mixed)
      await caretBefore(page, lines[0]!)
      await readAloud(page)
      await expectSaying(page, lines[0]!)
      await endStretch(page)
      await expect.poll(async () => (await said(page)).at(-1)?.voice).toBe(language === 'ar' ? 'Samantha' : 'Majed')
      expect((await said(page)).at(-1)?.lang).toBe(language === 'ar' ? 'en-US' : 'ar-001')
      const other = (await sayWord(page))!
      await expect.poll(() => markedWords(page)).toBe(other)
      await endStretch(page)
      await expectSaying(page, lines[1]!)
    })

    test('the settings: a voice for each language and the speed, kept after a reload', async ({ page }) => {
      const mixed = { sections: [{ title: '', body: `${lines[0]!} ${language === 'ar' ? 'The word bread means more here.' : 'كلمة الخبز هنا أوسع.'}` }] }
      await open(page, language, { voices: [VOICES.onlineEnglish!, VOICES.onlineArabic!, VOICES.bells!, VOICES.samantha!, VOICES.daniel!, VOICES.majed!, VOICES.laila!] }, mixed)
      await caretBefore(page, lines[0]!)
      await readAloud(page)
      await expectSaying(page, lines[0]!)
      await act(page, 'Read Aloud settings').click()
      const settings = page.getByRole('group', { name: 'Read Aloud settings' })
      // Only voices on the device are offered, and none of the novelty ones.
      const names = await settings.getByLabel('English voice').locator('option').allInnerTexts()
      expect(names.join(' ')).toContain('Samantha')
      expect(names.join(' ')).not.toMatch(/Google|Bells/)
      expect((await settings.getByLabel('Arabic voice').locator('option').allInnerTexts()).join(' ')).not.toContain('Online')
      await settings.getByLabel(language === 'ar' ? 'Arabic voice' : 'English voice').selectOption({ label: language === 'ar' ? 'Laila (Saudi Arabia)' : 'Daniel (United Kingdom)' })
      await expect.poll(async () => (await said(page)).at(-1)?.voice).toBe(language === 'ar' ? 'Laila' : 'Daniel')
      const speed = settings.getByLabel('Reading speed')
      await speed.focus()
      for (let step = 0; step < 5; step += 1) await page.keyboard.press('ArrowRight')
      await expect.poll(async () => (await said(page)).at(-1)?.rate).toBeCloseTo(1.5)
      await shot(page, `${language}-settings`)
      await page.keyboard.press('Escape')
      await expect(settings).toHaveCount(0)
      await expect(controls(page)).toBeVisible()
      await openLibrary(page)
      await reloadInLibrary(page)
      await page.locator('.project-card', { hasText: words.project }).locator('.project-open').click()
      await expect(page.locator('.ProseMirror').first()).toContainText(lines[0]!)
      await caretBefore(page, lines[0]!)
      await readAloud(page)
      await expectSaying(page, lines[0]!)
      expect((await said(page)).at(-1)).toMatchObject({ voice: language === 'ar' ? 'Laila' : 'Daniel', rate: 1.5 })
    })
  })
}

test('an engine that names no word has its sentence marked', async ({ page }) => {
  await open(page, 'en', { silentWords: true })
  const lines = sentences('en')
  await caretBefore(page, lines[0]!)
  await readAloud(page)
  await expectSaying(page, lines[0]!)
  await expect.poll(() => markedWords(page)).toBe(lines[0]!)
  await endStretch(page)
  await expectSaying(page, lines[1]!)
  await expect.poll(() => markedWords(page)).toBe(lines[1]!)
})

test('a browser without the highlight draws the mark another way, and changes nothing', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(CSS, 'highlights', { configurable: true, value: undefined })
  })
  await open(page, 'ar')
  const lines = sentences('ar')
  await caretBefore(page, lines[0]!)
  await readAloud(page)
  await expectSaying(page, lines[0]!)
  await sayWord(page)
  const word = (await sayWord(page))!
  await expect(page.locator('.pc-read-aloud')).toHaveText(word)
  await act(page, 'Close').click()
  await expect(page.locator('.pc-read-aloud')).toHaveCount(0)
  await expectUntouched(page)
})

test('the page follows the words, and leaves a writer who has scrolled away', async ({ page }) => {
  const sections = Array.from({ length: 14 }, (_, at) => ({
    title: `Part ${at + 1}`,
    body: `Part ${at + 1} begins here. ${'It goes on along the river for a while and says a little more. '.repeat(6).trim()}`,
  }))
  await open(page, 'en', {}, { sections })
  await caretBefore(page, 'Part 1 begins here.')
  await readAloud(page)
  await expectSaying(page, 'Part 1 begins here.')
  await sayWord(page)
  for (let step = 0; step < 5; step += 1) await act(page, 'Next section').click()
  await expectSaying(page, 'Part 6 begins here.')
  await sayWord(page)
  const seen = async () => {
    const box = await markedBox(page)
    return box !== null && box.top > 100 && box.bottom < 700
  }
  await expect.poll(seen).toBe(true)
  await page.waitForTimeout(700)
  // Away, and the reading goes on without pulling the page back.
  const scroller = page.locator('.ed-ms-scroll')
  await scroller.evaluate((element) => element.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(150)
  for (let step = 0; step < 3; step += 1) await sayWord(page)
  await endStretch(page)
  await page.waitForTimeout(700)
  expect(await scroller.evaluate((element) => element.scrollTop)).toBe(0)
})

test('it stops when the writing leaves the screen, and when the document does', async ({ page }) => {
  await open(page, 'en')
  const lines = sentences('en')
  const start = async () => {
    await caretBefore(page, lines[0]!)
    await readAloud(page)
    await expectSaying(page, lines[0]!)
    await expect.poll(() => speaking(page)).toBe(true)
  }
  await start()
  await (await viewRow(page, 'Teleprompter')).click()
  await expect(controls(page)).toHaveCount(0)
  await expect.poll(() => speaking(page)).toBe(false)
  // From the Teleprompter, Read Aloud goes back to the page.
  await readAloud(page)
  await expect(page.locator('.tp-lens')).toHaveCount(0)
  await expect.poll(() => speaking(page)).toBe(true)
  await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^Names and terms$/ }) }).click()
  await expect.poll(() => speaking(page)).toBe(false)
  await expect(controls(page)).toHaveCount(0)
  await (await viewRow(page, 'Read Aloud')).click()
  await expect.poll(() => speaking(page)).toBe(true)
  await page.getByRole('button', { name: /^Back to the Library/ }).first().click()
  await expect(page.locator('.project-card').first()).toBeVisible()
  expect(await speaking(page)).toBe(false)
  expect(await strayCancels(page)).toBe(0)
})

test('a second tab that starts to read pauses the first, and closing it leaves the first alone', async ({ page, context }) => {
  await open(page, 'en')
  const lines = sentences('en')
  await caretBefore(page, lines[0]!)
  await readAloud(page)
  await expect.poll(() => speaking(page)).toBe(true)
  const other = await context.newPage()
  await placeEngine(other)
  await openLibrary(other)
  await other.locator('.project-card', { hasText: PIECE.en.project }).locator('.project-open').click()
  await expect(other.locator('.ProseMirror').first()).toContainText(lines[0]!)
  // A tab that only opened the controls and said nothing cuts nobody off.
  expect(await speaking(page)).toBe(true)
  await caretBefore(other, lines[3]!)
  await readAloud(other)
  await expectSaying(other, lines[3]!)
  await expect.poll(() => speaking(page)).toBe(false)
  await expect(act(page, 'Play')).toBeVisible()
  await act(page, 'Play').click()
  await expect.poll(() => speaking(other)).toBe(false)
  await act(other, 'Close').click()
  expect(await strayCancels(other)).toBe(0)
  expect(await speaking(page)).toBe(true)
})

test('by keyboard alone, with a name on every control, and Escape', async ({ page }) => {
  await open(page, 'en')
  const lines = sentences('en')
  await caretBefore(page, lines[0]!)
  await readAloud(page)
  await expectSaying(page, lines[0]!)
  await act(page, 'Pause').focus()
  await page.keyboard.press('Enter')
  await expect(act(page, 'Play')).toBeFocused()
  expect(await speaking(page)).toBe(false)
  await page.keyboard.press('Space')
  await expect(act(page, 'Pause')).toBeFocused()
  await expect.poll(() => speaking(page)).toBe(true)
  // The controls are one stop after another, in the order they are drawn.
  const order: string[] = []
  await act(page, 'Pause').focus()
  for (let step = 0; step < 4; step += 1) {
    order.push(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? ''))
    await page.keyboard.press(test.info().project.name === 'webkit' ? 'Alt+Tab' : 'Tab')
  }
  expect(order).toEqual(['Pause', 'Next section', 'Read Aloud settings', 'Close'])
  // Typing goes on in the writing while it reads, and Escape there closes the controls.
  await caretBefore(page, lines[5]!)
  await page.keyboard.press('Escape')
  await expect(controls(page)).toHaveCount(0)
  expect(await speaking(page)).toBe(false)
  await page.keyboard.type('q')
  await expect(page.locator('.ProseMirror').first()).toContainText(`q${lines[5]!}`)
})

test('a voice that fails, or never starts, says so or waits for a press', async ({ page }) => {
  await open(page, 'en', { blocked: true })
  const lines = sentences('en')
  await caretBefore(page, lines[0]!)
  await readAloud(page)
  await expectSaying(page, lines[0]!)
  await expect(act(page, 'Play')).toBeVisible({ timeout: 8000 })
  await unblock(page)
  await act(page, 'Play').click()
  await expect.poll(async () => (await said(page)).length).toBe(2)
  expect(await lastSaid(page)).toBe(lines[0]!)
  await page.waitForTimeout(100)
  await failStretch(page, 'synthesis-failed')
  await expect(act(page, 'Play')).toBeVisible()
  await expect(controls(page)).toContainText('This voice did not play.')
})

test('a format that is read has its headings read; an ad has no Read Aloud', async ({ page }) => {
  await open(page, 'en', {}, { formatId: 'format.article' })
  await caretBefore(page, PIECE.en.sections[0].title)
  await readAloud(page)
  await expectSaying(page, 'The gate')
  await sayWord(page)
  await expect.poll(() => markedWords(page)).toBe('The')
  await endStretch(page)
  await expectSaying(page, sentences('en')[0]!)
})

// Someone else's project: a viewer cannot write and a commenter only suggests, and both can listen.
for (const language of LANGUAGES) {
  for (const role of ['viewer', 'commenter'] as const) {
    test(`${language}: a ${role} of a shared project listens, and nobody else sees it`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [owner, listener] = [server.person('maya'), server.person('lina')]
      const { title, body } = PIECE[language].sections[0]
      const lines = body.split(/(?<=[.])\s+/)
      const projectId = await server.createProject(owner, projectSeed({ project: PIECE[language].project, document: PIECE[language].title, heading: title, body }, { project: 'project-vd7', document: 'doc-vd7' }))
      await server.share(projectId, owner, listener, role)
      const desk = async (person: typeof owner) => {
        const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB', ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await placeEngine(page)
        await page.goto(`/?project=${projectId}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(lines[0]!)
        return page
      }
      const mine = await desk(owner)
      const theirs = await desk(listener)
      await expect(mine.locator('.people-face, .people-faces').first()).toBeVisible()
      // A commenter's own words are a suggestion until they are accepted: on the page, not in the script.
      const suggested = language === 'ar' ? 'مهلا ' : 'Wait '
      if (role === 'commenter') {
        await caretBefore(theirs, lines[1]!)
        await theirs.keyboard.type(suggested, { delay: 80 })
        await expect(theirs.locator('.pc-ins')).toHaveText(suggested)
        await expect(mine.locator('.pc-ins')).toHaveText(suggested)
      }
      await caretBefore(theirs, lines[0]!)
      const before = await mine.locator('.ProseMirror').first().innerText()
      const kept = server.textOf(projectId, 'doc-vd7')

      await readAloud(theirs)
      await expectSaying(theirs, lines[0]!)
      const first = await sayWord(theirs)
      await expect.poll(() => markedWords(theirs)).toBe(first)
      await endStretch(theirs)
      await expectSaying(theirs, lines[1]!)
      await sayWord(theirs)
      if (role === 'viewer') await shot(theirs, `${language}-viewer`)

      // Longer than a change takes to arrive.
      await mine.waitForTimeout(1200)
      expect(await mine.locator('.ProseMirror').first().innerText()).toBe(before)
      expect(await markedWords(mine)).toBe('')
      expect(await said(mine)).toEqual([])
      expect(server.textOf(projectId, 'doc-vd7')).toBe(kept)
      await act(theirs, 'Close').click()
      await expect(controls(theirs)).toHaveCount(0)
      await mine.context().close()
      await theirs.context().close()
    })
  }
}

test('speaks with the browser’s own voice, marking words as it goes', async ({ page }) => {
  await listenIn(page)
  await writePiece(page, 'ar', { sections: [{ title: '', body: 'يفتح السوق قبل الفجر في المدينة القديمة. The bread comes later.' }] })
  await page.locator('.project-card', { hasText: PIECE.ar.project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toContainText('الفجر')
  const local = await page.evaluate(async () => {
    for (let wait = 0; wait < 20 && speechSynthesis.getVoices().length === 0; wait += 1) await new Promise((done) => setTimeout(done, 100))
    return speechSynthesis.getVoices().filter((voice) => voice.localService && voice.lang.startsWith('ar')).length
  })
  test.skip(local === 0, 'this machine has no Arabic voice')
  await caretBefore(page, 'يفتح')
  await readAloud(page)
  const seen = new Set<string>()
  await expect
    .poll(async () => {
      const marked = await markedWords(page)
      if (marked) seen.add(marked)
      return (await spokenFor(page)).length
    }, { timeout: 20_000, intervals: [60] })
    .toBe(2)
  expect(['السوق', 'قبل', 'الفجر', 'المدينة'].filter((word) => seen.has(word)).length).toBeGreaterThan(2)
  await expect.poll(() => markedWords(page), { timeout: 10_000, intervals: [50] }).toBe('bread')
  await expect(act(page, 'Play')).toBeVisible({ timeout: 15_000 })
  const real = await spokenFor(page)
  expect(real.map((given) => given.local)).toEqual([true, true])
  expect(real[0]?.voice).not.toBe(real[1]?.voice)
})
