/**
 * UNDO AND REDO ACROSS AN ACT, ON THE DESK (ADR 0014, stage 3; ADR 0246, the checks first).
 *
 * The job: the writer types, an act of the studio's changes the writing, and Undo takes back each
 * thing in the order it happened, the typing before the act included, whichever section the act was
 * in; Redo puts each forward again. Read off the screen after every press (the words, their
 * formatting, the caret) and out of the saved document, in an English project and an Arabic one, in
 * the desk's three engines.
 *
 * The phone's checks are `phone-undo-after-an-act.spec.ts`; the steps are `undoSteps.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { caretBefore } from './readAloudEngine'
import { ShareStandIn, STAND_IN_BROWSER, projectSeed } from './shareStandIn'
import { DOCUMENT, LANGUAGES, OPENING, PIECE, kept, phrase, pieceDocument, plain, read, start, thereAndBack, writePiece, type Hands, type PieceLanguage, type Step } from './undoSteps'

test.use({ viewport: { width: 1440, height: 900 } })
test.describe.configure({ timeout: 180_000 })

async function menu(page: Page, ...names: (string | RegExp)[]): Promise<void> {
  await page.getByRole('menuitem', { name: names[0]!, exact: true }).click()
  for (const name of names.slice(1)) await page.getByRole('menu').last().getByRole('menuitem', { name, exact: typeof name === 'string' }).click()
}

const hands: Hands = {
  undo: (page) => page.keyboard.press('ControlOrMeta+z'),
  redo: (page) => page.keyboard.press('ControlOrMeta+Shift+z'),
  async saved(page, words) {
    await page.keyboard.press('ControlOrMeta+s')
    await expect.poll(() => kept(page)).toEqual(words)
  },
}

async function open(page: Page, language: PieceLanguage): Promise<void> {
  await writePiece(page, language)
  await page.locator('.project-card', { hasText: PIECE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible(OPENING)
}

const findBar = (page: Page) => page.getByRole('search', { name: 'Find and replace' })
async function openReplace(page: Page, find: string, replacement: string): Promise<void> {
  await menu(page, 'Edit', /^Find and replace/)
  await findBar(page).getByRole('textbox', { name: 'Find in document' }).fill(find)
  await findBar(page).getByRole('button', { name: 'Show replace' }).click()
  await findBar(page).getByRole('textbox', { name: 'Replace with' }).fill(replacement)
}
const replaceAll = (find: string, replacement: string): Step => async (page) => {
  await openReplace(page, find, replacement)
  await findBar(page).getByRole('button', { name: 'Replace all' }).click()
  await page.keyboard.press('Escape')
  await expect(findBar(page)).toHaveCount(0)
}
const restoreQuote: Step = (page) => page.getByRole('button', { name: /^Restore the source’s words/ }).first().click()
const swapTake: Step = (page) => page.getByRole('region', { name: 'Takes' }).getByRole('button', { name: 'Next version' }).click()
const moveDown: Step = (page) => page.keyboard.press('Control+Meta+ArrowDown')
const cut = (index: number): Step => async (page) => {
  const section = page.locator('.pc-section').nth(index)
  await section.locator('.pc-heading-line').hover()
  await section.getByRole('button', { name: /^Remove / }).click()
}
const putBack: Step = async (page) => {
  await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^Cuts$/ }) }).click()
  await page.getByRole('button', { name: /^Restore/ }).first().click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
const arabic = (operation: string): Step => (page) => menu(page, 'Edit', 'Arabic', operation)
const typing = (text: string): Step => (page) => phrase(page, text)

for (const language of LANGUAGES) {
  const words = PIECE[language]
  const [first, second, after] = [typing(words.first), typing(words.then), typing(words.after)]
  /** The writer clicks into the second paragraph and types there. */
  const goesOn: Step = Object.assign(typing(words.after), { from: (page: Page) => caretBefore(page, words.second) })

  test.describe(`undo across an act, desk, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test('two phrases, Replace all over them, three Undo and three Redo', async ({ page }) => {
      await open(page, language)
      await start(page, language)
      await thereAndBack(page, [first, second, replaceAll(words.find, words.replacement)], hands)
    })

    test('an act that changes the typed words themselves', async ({ page }) => {
      await open(page, language)
      await start(page, language)
      await thereAndBack(page, [first, second, replaceAll(words.first.trim(), words.replacement), goesOn], hands)
    })

    test('a take put in place of the section', async ({ page }) => {
      await open(page, language)
      await start(page, language)
      await thereAndBack(page, [first, second, swapTake, after], hands)
    })

    test('Restore the source’s words, after a letter typed in the quote', async ({ page }) => {
      await open(page, language)
      await start(page, language, 'inQuote')
      await thereAndBack(page, [first, typing(words.letter), restoreQuote], hands)
    })

    test('a section moved, and typed in again where it went', async ({ page }) => {
      await open(page, language)
      await start(page, language)
      await thereAndBack(page, [first, second, moveDown, after], hands)
    })

    test('the section cut and put back from Cuts', async ({ page }) => {
      await open(page, language)
      await start(page, language)
      await thereAndBack(page, [first, second, cut(0), putBack], hands)
    })

    test('several acts and typing between them, in this section and another', async ({ page }) => {
      await open(page, language)
      await start(page, language)
      const elsewhere: Step = Object.assign(typing(words.first), { from: (at: Page) => caretBefore(at, words.middle) })
      await thereAndBack(page, [first, replaceAll(words.find, words.replacement), elsewhere, moveDown, second, replaceAll(words.replacement, words.find), goesOn], hands)
    })

    test('after an act is undone, new typing starts a new line of steps and nothing comes forward', async ({ page }) => {
      await open(page, language)
      await start(page, language)
      await first(page)
      const typed = (await read(page)).sections
      await replaceAll(words.find, words.replacement)(page)
      await read(page)
      await hands.undo(page)
      await expect.poll(async () => (await read(page)).sections).toEqual(typed)
      await after(page)
      const now = await read(page)
      expect(now.sections).not.toEqual(typed)
      await hands.redo(page)
      await page.waitForTimeout(200)
      expect((await read(page)).sections).toEqual(now.sections)
      await hands.undo(page)
      await expect.poll(async () => (await read(page)).sections).toEqual(typed)
      await hands.undo(page)
      await expect.poll(async () => plain(await read(page))[0]!.paragraphs.join('\n\n')).toBe(words.bodies[0])
    })

    test('formatting and a comment on the typed words come back with them', async ({ page }) => {
      await open(page, language)
      await start(page, language)
      const bold: Step = async (at) => {
        await caretBefore(at, words.first.trim(), true)
        await at.keyboard.press('ControlOrMeta+b')
      }
      const typed = words.first.trim()
      await first(page)
      await caretBefore(page, typed, true)
      await menu(page, 'Insert', /^Add comment/)
      await page.getByRole('textbox', { name: 'Comment', exact: true }).fill('Keep this.')
      await page.keyboard.press('ControlOrMeta+Enter')
      const marked = page.locator('.ProseMirror [data-comment-id]')
      await expect.poll(async () => (await marked.allTextContents()).join('')).toBe(typed)
      await bold(page)
      await expect.poll(async () => JSON.stringify((await read(page)).sections)).toContain(`**${typed}**`)
      const before = (await read(page)).sections
      await replaceAll(words.find, words.replacement)(page)
      await swapTake(page)
      await expect(page.locator('.ProseMirror .pc-para').first()).toHaveText(words.take)
      await read(page)
      await hands.undo(page)
      await hands.undo(page)
      await expect.poll(async () => (await read(page)).sections).toEqual(before)
      await expect.poll(async () => (await marked.allTextContents()).join('')).toBe(typed)
      // The bold, then the comment, then the phrase.
      await hands.undo(page)
      await expect(page.locator('.ProseMirror strong')).toHaveCount(0)
      await hands.undo(page)
      await expect(marked).toHaveCount(0)
      await hands.undo(page)
      await expect.poll(async () => plain(await read(page))[0]!.paragraphs.join('\n\n')).toBe(words.bodies[0])
      for (let on = 0; on < 3; on += 1) await hands.redo(page)
      await expect.poll(async () => (await read(page)).sections).toEqual(before)
      await expect.poll(async () => (await marked.allTextContents()).join('')).toBe(typed)
    })
  })

  test.describe(`undo across an act, in a shared project, ${language === 'en' ? 'English' : 'Arabic'}`, () => {
    test('another person types in the section between the act and its Undo: each takes back their own, and nobody loses a word', async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const server = new ShareStandIn(baseURL)
      const [owner, editor] = [server.person('maya'), server.person('lina')]
      const parts = pieceDocument(language)
      const seed = projectSeed({ project: words.project, document: words.project, heading: words.titles[0], body: words.bodies[0] }, { project: 'undo-project', document: DOCUMENT }, { materials: parts.materials, passageLinks: parts.passageLinks })
      const id = await server.createProject(owner, seed)
      await server.share(id, owner, editor, 'editor')
      const desk = async (person: typeof owner): Promise<Page> => {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(words.quote, OPENING)
        return page
      }
      const [mine, theirs] = [await desk(owner), await desk(editor)]
      const text = async (page: Page) => plain(await read(page))[0]!.paragraphs.join('\n\n')
      const both = async (wanted: string) => {
        await expect.poll(() => text(mine)).toBe(wanted)
        await expect.poll(() => text(theirs)).toBe(wanted)
      }

      // Mine: two phrases, then an act over the section.
      await start(mine, language)
      await first(mine)
      const one = words.bodies[0].replace(words.here, words.first + words.here)
      await both(one)
      await second(mine)
      const two = one.replace(words.first, words.first + words.then)
      await both(two)
      await replaceAll(words.find, words.replacement)(mine)
      const all = two.replaceAll(words.find, words.replacement)
      await both(all)

      // Theirs: words in the same paragraph, between two places the act changed, and in the next.
      const between = words.quote.split(' ')[1]!
      await caretBefore(theirs, ` ${between}`)
      await phrase(theirs, words.after)
      await caretBefore(theirs, words.second)
      await phrase(theirs, words.after)
      const withTheirs = (body: string) => body.replace(` ${between}`, `${words.after} ${between}`).replace(words.second, words.after + words.second)
      await both(withTheirs(all))

      // My Undo takes back my act, then my phrases, and leaves every word of theirs.
      for (const [step, wanted] of [[hands.undo, two], [hands.undo, one], [hands.undo, words.bodies[0]], [hands.redo, one], [hands.redo, two], [hands.redo, all]] as const) {
        await step(mine)
        await both(withTheirs(wanted))
      }
      // Their Undo takes back theirs and leaves mine.
      await theirs.locator('.ProseMirror').first().focus()
      await hands.undo(theirs)
      await hands.undo(theirs)
      await both(all)
      server.close()
      for (const page of [mine, theirs]) await page.context().close()
    })
  })
}

test('an Arabic operation over the typing', async ({ page }) => {
  const words = PIECE.ar
  await open(page, 'ar')
  await start(page, 'ar')
  await thereAndBack(page, [typing(words.first), typing(words.then), arabic('Remove tatweel'), typing(words.after), arabic('Remove diacritics')], hands)
})
