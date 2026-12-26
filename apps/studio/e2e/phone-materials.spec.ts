/**
 * Materials on a phone, from adding one to linking a passage (P2G; ADR 0247; the phone design's
 * §6.15 and §7.14, mocks 29, 61, 62, 63, 63b and 64; `reference/patterns/materials-on-a-phone.md`),
 * on the share server's stand-in (`shareStandIn.ts`): the writer on a phone, and a second person
 * at a desk who opens the file the phone kept (MB-3, `materialFileActs.ts`, unchanged).
 *
 * The writer's whole path: the project's Materials row pushes the one list; its create button's
 * sheet adds a material from a web address, from pasted text and from a file (the phone's own
 * picker), each opening its own page with its field focused; the page is renamed in its bar and
 * read at 17; words selected in it bring "Keyword" and "Insert into the writing"; the Keyword
 * sheet marks them; Sources and passages lists the sources, the marks and the links; a row's
 * "Read beside the script" opens the sheet over the page, which drops to its bar while the
 * keyboard is up; a passage of the writing is linked to the source's words from that sheet; the
 * list then says the material is used; a swipe removes one and the notice's Undo brings it back.
 * The desk opens and downloads the file the phone added. Then a viewer's limits.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium) at 375×812, 430×932 and
 * the mocks' 390×844, in English and Arabic, with the on-screen keyboard emulated
 * (`onScreenKeyboard.ts`). Pictures of the mocks' states go to `e2e-shots/P2G/` (not committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test'
import { canvasSchema } from '@katib/core/canvasSchema'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { KEYBOARD, keyboardTop, withKeyboard } from './onScreenKeyboard'
import { writing } from './phoneDocument'
import { boxOf, currentDocumentRow, expectInsideWindow, longPress, MIN_TARGET, selectWordsIn, swipeRow } from './phoneHelpers'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1280, height: 720 }
const SIZES = [
  { width: 375, height: 812 },
  { width: 430, height: 932 },
  // The mocks' own measure: pictures are taken here.
  { width: 390, height: 844 },
] as const

/** The dictionary's note the mocks read (mock 63), a source in English in either project. */
const NOTE =
  "Merriam-Webster's own word-history note traces coffee through Dutch koffie and Ottoman Turkish kahve back to Arabic qahwa, the same word Arabic dictionaries had long used for wine before it shifted onto the roasted drink sometime in the fifteenth century. The dictionary dates the English word's arrival to the late 1500s, by way of Dutch and Italian trade with the Ottoman Empire. It is a short entry, three sentences long, but every word in this video's sound-change chain is confirmed there."
const NOTE_TITLE = 'How the Word "Coffee" Crossed Three Languages'
const ADDRESS = 'https://www.merriam-webster.com/wordplay/coffee-word-history'
const HOST = 'merriam-webster.com'
/** The source's words the writing rests on (mock 64). */
const SOURCE_WORDS = "The dictionary dates the English word's arrival to the late 1500s, by way of Dutch and Italian trade with the Ottoman Empire."
/** The source's words put into the writing, cited. */
const INSERTED = 'It is a short entry, three sentences long'

const WORDS = {
  en: {
    locale: 'en-GB',
    project: 'The word for coffee',
    document: 'The word for coffee',
    heading: 'How the word traveled',
    body: 'From Istanbul, the drink and the word traveled again, this time by ship, into Dutch trading ports. English took the word from Dutch traders in the late 1500s and flattened koffie into coffee, the spelling we still use.',
    linked: 'English took the word from Dutch traders in the late 1500s',
    pasted: { title: 'Coffee in Venice', text: 'Venetian merchants brought the first coffee to Europe in the early 1600s, and the city opened its first coffee house in 1645.' },
    keyword: 'etymology',
  },
  ar: {
    locale: 'ar-SA',
    project: 'كلمة القهوة',
    document: 'النص',
    heading: 'كيف سافرت الكلمة',
    body: 'من إسطنبول، سافر الشراب والكلمة مرة أخرى، هذه المرة بحرًا، إلى الموانئ التجارية الهولندية. أخذت الإنجليزية الكلمة من التجار الهولنديين في أواخر القرن السادس عشر.',
    linked: 'أخذت الإنجليزية الكلمة من التجار الهولنديين',
    pasted: { title: 'ودع هريرة', text: 'نازَعْتُهُمْ قُضُبَ الرَّيْحانِ مُتَّكِئًا\nوَقَهْوَةً مُزَّةً راوُوقُها خَضِلُ\n\n- الأعشى، ودع هريرة.' },
    keyword: 'أصل الكلمة',
  },
} as const
type Language = keyof typeof WORDS
type Words = (typeof WORDS)[Language]

const SHOTS = new URL('../e2e-shots/P2G/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${name}-${browserName}.png`, SHOTS).pathname })
}

// ---------------------------------------------------------------------------------------------
// The project and the two devices
// ---------------------------------------------------------------------------------------------

/** The project as a writer's studio sends it to `POST /api/projects`: one document, no materials. */
function projectSeed(words: Words): unknown {
  const now = '2026-09-28T09:00:00.000Z'
  const document = {
    id: 'doc-p2g',
    projectId: 'project-p2g',
    title: words.document,
    formatId: 'format.long-video',
    status: 'draft' as const,
    sections: [{ id: 's1', title: words.heading, body: words.body }],
    notes: '',
    materials: [],
    createdAt: now,
    updatedAt: now,
  }
  const project = { id: 'project-p2g', title: words.project, createdAt: now, updatedAt: now, documentIds: [document.id], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video' } }
  const s = canvasSchema
  const manuscript = s.node('doc', null, [
    s.node('title', null, [s.text(words.document)]),
    s.node('section', { id: 's1' }, [s.node('heading', null, [s.text(words.heading)]), s.node('paragraph', null, [s.text(words.body)])]),
  ])
  return buildProjectSeed({ project, documents: [document], takes: {}, cuts: {}, savedLines: [] }, () => manuscript.toJSON())
}

/** A phone in the test's own profile and size, signed in, the keyboard emulated, on the project's own screen. */
async function phoneOf(
  browser: Browser,
  server: ShareStandIn,
  use: object,
  person: StandInPerson,
  projectId: string,
  size: { width: number; height: number },
  words: Words,
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await withKeyboard(page)
  await page.goto(`/?project=${projectId}`)
  await expect(currentDocumentRow(page)).toBeVisible()
  return { context, page }
}

// ---------------------------------------------------------------------------------------------
// The screens, read from the screen
// ---------------------------------------------------------------------------------------------

const list = (page: Page) => page.locator('.phone-materials')
const listRows = (page: Page) => list(page).locator('.phone-items--plain > .phone-item')
const rowNamed = (page: Page, name: string) => listRows(page).filter({ has: page.locator('.phone-item__line1', { hasText: name }) })
const materialPage = (page: Page) => page.locator('.phone-material')
const pageBar = (page: Page) => materialPage(page).locator('.phone-bar').first()
const sourceText = (page: Page) => materialPage(page).locator('.mr-page')
const beside = (page: Page) => page.locator('.phone-material-beside')
const toolbar = (page: Page) => page.locator('.phone-docked:visible').last()

/** The Materials row on the project's own screen, which pushes the one list (mock 61). */
async function openMaterialsList(page: Page): Promise<void> {
  await page.locator('.phone-project-screen .phone-item').filter({ hasText: 'Materials' }).locator('.phone-item__main').tap()
  await expect(list(page).getByRole('heading', { level: 1, name: 'Materials' })).toBeVisible()
}

/** The list's create button, then one of the sheet's three ways in (mock 62). */
async function addFrom(page: Page, way: 'From a file…' | 'From a web address…' | 'Paste text'): Promise<void> {
  await list(page).getByRole('button', { name: 'Add a material' }).tap()
  await page.getByRole('menu', { name: 'Add a material' }).getByRole('menuitem', { name: way }).tap()
}

/** The caret just after `words` in the writing, as a tap at the end of a line leaves it. */
async function caretAfter(page: Page, words: string): Promise<void> {
  // Set again on each look: WebKit can put back the selection it had when the page takes focus.
  await expect
    .poll(() =>
      page.evaluate((text) => {
        const root = document.querySelector('.ProseMirror')!
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const at = node.textContent?.indexOf(text) ?? -1
          if (at >= 0) {
            const selection = getSelection()!
            if (selection.isCollapsed && selection.anchorNode === node && selection.anchorOffset === at + text.length) return true
            selection.setBaseAndExtent(node, at + text.length, node, at + text.length)
            return false
          }
        }
        throw new Error(`"${text}" is not in the writing`)
      }, words),
    )
    .toBe(true)
  await page.waitForTimeout(250)
}

/** A tap on the first line of these words, where a finger lands on them (a span may wrap). */
async function tapWords(page: Page, words: Locator): Promise<void> {
  const spot = await words.evaluate((element) => {
    element.scrollIntoView({ block: 'nearest' })
    const line = element.getClientRects()[0] ?? element.getBoundingClientRect()
    return { x: line.left + Math.min(24, line.width / 2), y: line.top + line.height / 2 }
  })
  await page.touchscreen.tap(spot.x, spot.y)
}

/** The writing's selection, as its words. */
const writingSelection = (page: Page) => page.evaluate(() => getSelection()?.toString() ?? '')

/** A writer's tap in the middle of `words` in the writing: the keyboard rises, the caret there. */
async function tapIn(page: Page, words: string): Promise<void> {
  const spot = await page.evaluate((text) => {
    const root = document.querySelector('.ProseMirror')!
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const at = node.textContent?.indexOf(text) ?? -1
      if (at >= 0) {
        const middle = at + Math.floor(text.length / 2)
        node.parentElement!.scrollIntoView({ block: 'center' })
        const range = document.createRange()
        range.setStart(node, middle)
        range.setEnd(node, middle + 1)
        const box = range.getBoundingClientRect()
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
      }
    }
    throw new Error(`"${text}" is not in the writing`)
  }, words)
  await page.touchscreen.tap(spot.x, spot.y)
  await expect(writing(page)).toBeFocused()
  await expect.poll(() => page.evaluate(() => getSelection()?.isCollapsed === true)).toBe(true)
  await page.waitForTimeout(250)
}

/** The keyboard goes down, as the writing bar's Done or a tap away lets it go. */
async function keyboardDown(page: Page): Promise<void> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await expect.poll(() => keyboardTop(page)).toBeGreaterThan((page.viewportSize()?.height ?? 0) - 1)
}

/** Nothing reads as a raw id, and every control is a finger's size. */
async function expectTargetsIn(root: Locator): Promise<void> {
  for (const control of await root.getByRole('button').all()) {
    if (!(await control.isVisible())) continue
    const box = await boxOf(control)
    expect(Math.min(box.width, box.height), `${(await control.getAttribute('aria-label')) ?? (await control.innerText())} is a finger's size`).toBeGreaterThanOrEqual(MIN_TARGET - 4)
  }
}

// ---------------------------------------------------------------------------------------------
// The path
// ---------------------------------------------------------------------------------------------

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  const lang = language === 'en' ? 'English' : 'Arabic'

  test.describe(`${lang}: materials on a phone`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => server.close())

    for (const size of SIZES) {
      const pictures = size.width === 390
      test(`at ${size.width}×${size.height}: add, read, mark, read beside, link, remove, and the desk opens the phone's file`, async ({ browser, browserName, playwright }) => {
        test.setTimeout(240_000)
        const writer = server.person('maya')
        const other = server.person('omar')
        const projectId = await server.createProject(writer, projectSeed(words))
        await server.share(projectId, writer, other, 'editor')
        const use = browserName === 'webkit' ? playwright.devices['iPhone 13'] : playwright.devices['Pixel 7']
        const { context, page } = await phoneOf(browser, server, use, writer, projectId, size, words)
        const picture = (name: string) => (pictures ? shot(page, `${name}-${language}`, browserName) : Promise.resolve())

        // ---- The list (mock 61): the project's Materials row pushes it, empty at first. ----
        await openMaterialsList(page)
        await expect(list(page).getByText('No materials yet', { exact: true })).toBeVisible()
        await expect(list(page).getByRole('button', { name: `Back to “${words.project}”` })).toBeVisible()
        const create = list(page).getByRole('button', { name: 'Add a material' })
        const createBox = await boxOf(create)
        expect(createBox.width).toBe(56)
        expect(size.width - (createBox.x + createBox.width)).toBe(16)

        // ---- Add (mock 62): its sheet, three rows, each with its glyph. ----
        await create.tap()
        const addSheet = page.getByRole('menu', { name: 'Add a material' })
        await expect(addSheet.getByRole('menuitem')).toHaveText(['From a file…', 'From a web address…', 'Paste text'])
        for (const row of await addSheet.getByRole('menuitem').all()) await expect(row.locator('svg')).toHaveCount(1)
        await picture('62-add')
        await addSheet.getByRole('menuitem', { name: 'From a web address…' }).tap()

        // ---- A web address: its page opens with the address field focused (the keyboard up). ----
        await expect(materialPage(page)).toBeVisible()
        const address = materialPage(page).getByRole('textbox', { name: 'Web address' })
        await expect(address).toBeFocused()
        await expect.poll(() => keyboardTop(page)).toBeLessThan(size.height - KEYBOARD + 2)
        await page.keyboard.insertText(ADDRESS)
        await page.keyboard.press('Enter')
        // The address reads as a link, left to right, 15.
        const link = materialPage(page).getByRole('link', { name: ADDRESS })
        await expect(link).toBeVisible()
        await expect(link).toHaveAttribute('href', ADDRESS)
        expect(await link.evaluate((element) => getComputedStyle(element).direction)).toBe('ltr')
        expect(await link.evaluate((element) => getComputedStyle(element).fontSize)).toBe('15px')
        // Its text, pasted from the page read elsewhere: More ▸ Edit, as on the desk's ⋮.
        await expect(materialPage(page).getByText('Paste the research document here.')).toBeVisible()
        await pageBar(page).getByRole('button', { name: 'More' }).tap()
        await expect(page.getByRole('menuitem')).toHaveText(['Rename…', 'Edit', 'Read beside the script', 'Studio help', `Remove "${ADDRESS.replace('https://', '')}"`, `Delete "${ADDRESS.replace('https://', '')}" for good…`])
        await page.getByRole('menuitem', { name: 'Edit' }).tap()
        const editing = materialPage(page).getByRole('textbox', { name: /the source’s text$/ })
        await expect(editing).toBeFocused()
        await page.keyboard.insertText(NOTE)
        await keyboardDown(page)
        await expect(sourceText(page)).toHaveText(NOTE)
        expect(await sourceText(page).evaluate((element) => getComputedStyle(element).fontSize)).toBe('17px')
        // Renamed in the bar (More ▸ Rename…).
        await pageBar(page).getByRole('button', { name: 'More' }).tap()
        await expect(page.getByRole('menuitem')).toHaveText(['Rename…', 'Edit', 'Read beside the script', 'Studio help', `Remove "${ADDRESS.replace('https://', '')}"`, `Delete "${ADDRESS.replace('https://', '')}" for good…`])
        await page.getByRole('menuitem', { name: 'Rename…' }).tap()
        const title = pageBar(page).getByRole('textbox', { name: 'Title' })
        await expect(title).toBeFocused()
        await page.keyboard.insertText(NOTE_TITLE)
        await page.keyboard.press('Enter')
        await expect(pageBar(page).getByRole('heading', { level: 1 })).toHaveText(NOTE_TITLE)
        await keyboardDown(page)
        await expectInsideWindow(page)
        await expectTargetsIn(pageBar(page))
        await picture('63-material')

        // ---- Words selected (mock 63b): Keyword and Insert into the writing at the foot. ----
        await selectWordsIn(page, '.phone-material .mr-page', SOURCE_WORDS)
        await expect(toolbar(page).getByRole('button')).toHaveText(['Keyword', 'Insert into the writing'])
        const foot = await boxOf(toolbar(page))
        expect(foot.height).toBe(56)
        expect(Math.round(foot.y + foot.height)).toBe(size.height)
        // The Keyword sheet: its field focused, a keyword added with Return, kept by Done.
        await toolbar(page).getByRole('button', { name: 'Keyword' }).tap()
        const keywordSheet = page.getByRole('dialog', { name: 'Keyword' })
        await expect(keywordSheet).toBeVisible()
        await expect(keywordSheet.getByRole('combobox')).toBeFocused()
        await page.keyboard.insertText(words.keyword)
        await page.keyboard.press('Enter')
        await expect(keywordSheet.locator('.ed-thread-label')).toHaveText([words.keyword])
        await keywordSheet.getByRole('button', { name: 'Done' }).tap()
        await expect(keywordSheet).toBeHidden()
        await expect.poll(() => page.evaluate(() => getSelection()?.toString() ?? '')).toBe(SOURCE_WORDS)
        await expect(toolbar(page).getByRole('button', { name: 'Keyword' })).toBeVisible()

        // ---- Sources and passages (mock 64): a source typed, the mark listed, a tap goes to it. ----
        await pageBar(page).getByRole('button', { name: 'Sources and passages' }).tap()
        const sources = page.getByRole('dialog', { name: 'Sources and passages' })
        await expect(sources).toBeVisible()
        await sources.getByRole('button', { name: 'Add another source' }).tap()
        const field = sources.getByRole('textbox', { name: 'Source 1 of 1' })
        await expect(field).toBeFocused()
        await page.keyboard.insertText('Merriam-Webster, Word History: "Coffee"')
        await page.keyboard.press('Enter')
        await expect(sources.getByRole('heading', { name: /1 keyword in this source/i })).toBeVisible()
        await expect(sources.getByText(`“${SOURCE_WORDS}”`)).toBeVisible()
        await sources.getByRole('button', { name: `“${SOURCE_WORDS}” Attached` }).tap()
        await expect(sources).toBeHidden()
        await expect.poll(() => page.evaluate(() => getSelection()?.toString() ?? '')).toBe(SOURCE_WORDS)

        // ---- Back to the list, then pasted text: its page opens with the text focused. ----
        await pageBar(page).getByRole('button', { name: 'Back to Materials' }).tap()
        await expect(rowNamed(page, NOTE_TITLE)).toBeVisible()
        await expect(rowNamed(page, NOTE_TITLE).locator('.phone-item__line2')).toHaveText(HOST)
        await addFrom(page, 'Paste text')
        await expect(materialPage(page).getByRole('textbox', { name: /the source’s text$/ })).toBeFocused()
        await page.keyboard.insertText(words.pasted.text)
        await keyboardDown(page)
        await expect(sourceText(page)).toHaveText(words.pasted.text)
        await pageBar(page).getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menuitem', { name: 'Rename…' }).tap()
        await page.keyboard.insertText(words.pasted.title)
        await page.keyboard.press('Enter')
        await keyboardDown(page)
        await expect(pageBar(page).getByRole('heading', { level: 1 })).toHaveText(words.pasted.title)
        // A source in its own language reads in its own direction; the bar keeps the chrome's.
        expect(await sourceText(page).evaluate((element) => getComputedStyle(element).direction)).toBe(language === 'ar' ? 'rtl' : 'ltr')
        if (language === 'ar') await picture('63-material')
        await pageBar(page).getByRole('button', { name: 'Back to Materials' }).tap()

        // ---- A file, from the phone's own picker: kept here and on the server (MB-3). ----
        // A picture of 240 KB: its row and its page say "PNG image · 240 KB" (Files, Drive).
        const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), Buffer.alloc(240 * 1024 - 8)])
        const chooser = page.waitForEvent('filechooser')
        await addFrom(page, 'From a file…')
        const picker = await chooser
        // No list of accepted types, so the phone offers Photos and the camera as well as Files.
        expect(await picker.element().getAttribute('accept')).toBeNull()
        await picker.setFiles({ name: 'map.png', mimeType: 'image/png', buffer: png })
        await expect(pageBar(page).getByRole('heading', { level: 1 })).toHaveText('map.png')
        await expect(materialPage(page).locator('.mr-page__file')).toHaveText('PNG image · 240 KB')
        await expect.poll(() => server.fileBucket.objects.size).toBeGreaterThan(0)
        await pageBar(page).getByRole('button', { name: 'More' }).tap()
        await expect(page.getByRole('menuitem')).toHaveText(['Rename…', 'Open "map.png"', 'Download', 'Replace with a new version', 'Read beside the script', 'Studio help', 'Remove "map.png"', 'Delete "map.png" for good…'])
        await page.keyboard.press('Escape')
        await pageBar(page).getByRole('button', { name: 'Back to Materials' }).tap()
        await expect(listRows(page)).toHaveCount(3)
        // Line 2 never says the name again: the file's kind and size.
        await expect(rowNamed(page, 'map.png').locator('.phone-item__line2')).toHaveText('PNG image · 240 KB')
        await expect(rowNamed(page, words.pasted.title).locator('.phone-item__line2')).toHaveCount(0)
        for (const row of await listRows(page).all()) expect((await boxOf(row)).height).toBeGreaterThanOrEqual(48)

        // ---- Read beside (mock 29): the row's menu, the sheet over the page's lower half. ----
        await longPress(page, rowNamed(page, NOTE_TITLE).locator('.phone-item__main'))
        const rowMenu = page.getByRole('menu', { name: NOTE_TITLE })
        await expect(rowMenu.getByRole('menuitem')).toHaveText(['Read beside the script', `Remove "${NOTE_TITLE}"`, `Delete "${NOTE_TITLE}" for good…`])
        await rowMenu.getByRole('menuitem', { name: 'Read beside the script' }).tap()
        await expect(beside(page)).toBeVisible()
        await expect(writing(page)).toContainText(words.linked)
        const sheet = await boxOf(beside(page))
        expect(Math.abs(sheet.height - size.height / 2)).toBeLessThanOrEqual(2)
        await expect(beside(page).getByRole('heading', { name: NOTE_TITLE })).toBeVisible()
        await expect(beside(page).locator('.mr-page')).toHaveText(NOTE)
        // Its More: Open in full first, then every material, the one shown ticked.
        await beside(page).getByRole('button', { name: 'More' }).tap()
        await expect(page.getByRole('menuitem').first()).toHaveText('Open in full')
        await expect(page.getByRole('menuitemcheckbox', { name: `${NOTE_TITLE} · Web address` })).toHaveAttribute('aria-checked', 'true')
        // Escape (a keyboard's) closes the menu alone; the sheet stays.
        await page.keyboard.press('Escape')
        await expect(page.getByRole('menuitem')).toHaveCount(0)
        await expect(beside(page)).toBeVisible()
        // The page above is live: a tap puts the caret there, the keyboard rises, and the sheet
        // drops to its bar; it comes back as the keyboard goes.
        await writing(page).locator('p').first().tap()
        await expect.poll(() => keyboardTop(page)).toBeLessThan(size.height - KEYBOARD + 2)
        await expect.poll(async () => (await boxOf(beside(page))).height).toBeLessThanOrEqual(64)
        const lowered = await boxOf(beside(page))
        expect(lowered.y + lowered.height).toBeLessThanOrEqual((await keyboardTop(page)) + 1)
        await keyboardDown(page)
        await expect.poll(async () => Math.round((await boxOf(beside(page))).height)).toBeGreaterThan(size.height / 2 - 3)

        // ---- Link a passage: the writing's words, the bar's Insert (§6.6), then the source's
        // words, from the sheet. ----
        await writing(page).focus()
        await selectWordsIn(page, '.ProseMirror', words.linked)
        await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
        await page.getByRole('menuitem', { name: 'Link source passage' }).tap()
        const linking = beside(page).locator('.phone-linking')
        await expect(linking).toBeVisible()
        await expect(linking.getByText('Linking from the script')).toBeVisible()
        await expect(linking.locator('.phone-linking__quote')).toHaveText(`“${words.linked}”`)
        await expect(linking.getByRole('button', { name: 'Link selection' })).toHaveAttribute('aria-disabled', 'true')
        expect((await boxOf(linking)).height).toBe(88)
        // Tapped while dimmed, it says why, in the desk's own words under its band.
        const notice = page.locator('.toast__text')
        // (Forced: Playwright waits out `aria-disabled`, which a finger does not.)
        await linking.getByRole('button', { name: 'Link selection' }).tap({ force: true })
        await expect(notice).toHaveText('Select the words in this source that those words rest on, then link them.')
        await selectWordsIn(page, '.phone-material-beside .mr-page', SOURCE_WORDS)
        await expect(linking.getByRole('button', { name: 'Link selection' })).not.toHaveAttribute('aria-disabled', 'true')
        await linking.getByRole('button', { name: 'Link selection' }).tap()
        await expect(linking).toHaveCount(0)
        // Marked at both ends (mock 29): the script's words and the source's, each underlined.
        const scriptEnd = writing(page).locator('.pc-source-passage')
        const sourceEnd = beside(page).locator('.mr-page .pc-source-passage')
        await expect(scriptEnd).toHaveText(words.linked)
        await expect(sourceEnd).toHaveText(SOURCE_WORDS)
        for (const end of [scriptEnd, sourceEnd]) {
          expect(await end.evaluate((element) => getComputedStyle(element).textDecorationLine)).toBe('underline')
        }
        await expect(notice).toHaveText('Link recorded; source not checked.')
        if (pictures) {
          // The notice goes by itself, as the phone's others do (§3.11).
          await expect(notice).toHaveCount(0, { timeout: 12_000 })
          // The mock's view: the source's linked words in the sheet, the script's just above it.
          await sourceEnd.evaluate((element) => element.scrollIntoView({ block: 'center' }))
          await page.evaluate(() => {
            const script = document.querySelector('.ProseMirror .pc-source-passage')!.getBoundingClientRect()
            const sheet = document.querySelector('.phone-material-beside')!.getBoundingClientRect()
            window.scrollBy(0, script.bottom - (sheet.top - 20))
          })
          await picture('29-material-beside')
        }
        // A tap on the source's linked words goes to the script's: selected there, the keyboard
        // up for them.
        await tapWords(page, sourceEnd)
        await expect(writing(page)).toBeFocused()
        await expect.poll(() => writingSelection(page)).toBe(words.linked)
        await keyboardDown(page)

        // ---- Open in full: the page over the document, Back to it; the link in the sheet. ----
        await beside(page).getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menuitem', { name: 'Open in full' }).tap()
        await expect(pageBar(page).getByRole('button', { name: `Back to “${words.document}”` })).toBeVisible()
        // A section worked in, so words selected here can go into the writing (mock 63b).
        await selectWordsIn(page, '.phone-material .mr-page', INSERTED)
        const insert = toolbar(page).getByRole('button', { name: 'Insert into the writing' })
        await expect(insert).not.toHaveAttribute('aria-disabled', 'true')
        await picture('63b-selection')
        await insert.tap()
        await expect(toolbar(page).getByRole('button', { name: 'Keyword' })).toHaveCount(0)
        await pageBar(page).getByRole('button', { name: 'Sources and passages' }).tap()
        // The link just made and the words just put in, each attached at both ends.
        await expect(sources.getByRole('heading', { name: /2 linked passages/i })).toBeVisible()
        await expect(sources.getByText(`“${words.linked}”`)).toBeVisible()
        await expect(sources.getByText('Source attached · Script attached')).toHaveCount(2)
        if (pictures) {
          // The insert's notice goes by itself first, so the picture shows the sheet whole.
          await expect(notice).toHaveCount(0, { timeout: 12_000 })
          await picture('64-sources-and-passages')
        }
        await sources.getByRole('button', { name: 'Close' }).tap()
        // The system's Back returns to the document, the sheet over it again.
        await page.goBack()
        await expect(beside(page)).toBeVisible()
        // The linked words were still selected in the writing, out of sight under the page: the
        // source's words went after them, and nothing unseen was written over (ADR 0230 §3).
        await expect(writing(page)).toContainText(`${words.linked} ${INSERTED}`)
        await beside(page).getByRole('button', { name: 'Close the materials pane' }).tap()
        await expect(beside(page)).toHaveCount(0)

        // The way back from the writing (§6.6): a tap in the linked words, and the bar's Insert
        // leads with the source, which opens in the sheet at its words.
        await tapIn(page, words.linked)
        await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Insert' }).tap()
        const whereTheCaretIs = page.getByRole('menuitem').first()
        await expect(whereTheCaretIs).toHaveText(`Open "${NOTE_TITLE}"`)
        await whereTheCaretIs.tap()
        await expect(beside(page)).toBeVisible()
        await expect(beside(page).locator('.mr-page__found')).toHaveText(SOURCE_WORDS)
        await expect.poll(() => keyboardTop(page)).toBeGreaterThan(size.height - 1)
        // The material's own page marks them too, and its tap goes to the script the same way.
        await beside(page).getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menuitem', { name: 'Open in full' }).tap()
        // Two links now: the one made from the writing, and the one the inserted words carry.
        const pageEnds = materialPage(page).locator('.mr-page .pc-source-passage')
        await expect(pageEnds).toHaveText([SOURCE_WORDS, INSERTED])
        const pageEnd = pageEnds.first()
        await tapWords(page, pageEnd)
        await expect(materialPage(page)).toHaveCount(0)
        await expect(writing(page)).toBeFocused()
        await expect.poll(() => writingSelection(page)).toBe(words.linked)
        await keyboardDown(page)
        await beside(page).getByRole('button', { name: 'Close the materials pane' }).tap()
        await expect(beside(page)).toHaveCount(0)
        // The caret back after the paragraph, so the desk below reads the linked words whole,
        // without this writer's caret and name drawn inside them.
        await writing(page).focus()
        await caretAfter(page, words.body.slice(-12))
        await keyboardDown(page)

        // ---- The list says the material is used; a swipe removes one; Undo brings it back. ----
        await page.locator('.phone-document-bar').getByRole('button', { name: `Back to “${words.project}”` }).tap()
        await openMaterialsList(page)
        await expect(rowNamed(page, NOTE_TITLE).locator('.phone-item__line2')).toHaveText(`Used · ${HOST}`)
        await picture('61-materials')
        await swipeRow(page, rowNamed(page, words.pasted.title), 0.9)
        await expect(rowNamed(page, words.pasted.title)).toHaveCount(0)
        await expect(notice).toHaveText(`Removed "${words.pasted.title}".`)
        await page.getByRole('button', { name: 'Undo' }).tap()
        await expect(rowNamed(page, words.pasted.title)).toBeVisible()

        // ---- A second device, at a desk, opens the file the phone added and downloads it. ----
        if (pictures) {
          // A desk's own device: a context takes the project's phone otherwise, and a wide touch screen is a tablet.
          const deskDevice = playwright.devices[browserName === 'webkit' ? 'Desktop Safari' : 'Desktop Chrome']
          const desk = await browser.newContext({ ...deskDevice, viewport: DESK, locale: words.locale, ...STAND_IN_BROWSER })
          server.signIn(desk, other)
          await server.attach(desk)
          const deskPage = await desk.newPage()
          await deskPage.goto(`/?project=${projectId}`)
          await expect(deskPage.locator('.ProseMirror').first()).toContainText(words.linked)
          // The status bar's Materials opens the pane; its switch shows the file.
          await deskPage.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true }).click()
          const deskPane = deskPage.locator('.mr-pane')
          await expect(deskPane).toBeVisible()
          await deskPane.getByRole('button', { name: 'Materials', exact: true }).click()
          await deskPage.getByRole('menuitemcheckbox', { name: /^map\.png · / }).click()
          await expect(deskPane.locator('.mr-page__file')).toHaveText('PNG image · 240 KB')
          await deskPane.getByRole('button', { name: /More actions/ }).click()
          const [download] = await Promise.all([deskPage.waitForEvent('download'), deskPage.getByRole('menuitem', { name: 'Download' }).click()])
          expect(download.suggestedFilename()).toBe('map.png')
          await desk.close()
        }
        await context.close()
      })
    }

    test('a viewer reads a material; every change is dimmed with the reason', async ({ browser, browserName, playwright }) => {
      const writer = server.person('maya')
      const viewer = server.person('lina')
      const projectId = await server.createProject(writer, projectSeed(words))
      const use = browserName === 'webkit' ? playwright.devices['iPhone 13'] : playwright.devices['Pixel 7']
      // The writer adds one material, this time from the project screen's Add ▸ Add a material,
      // which opens its page too; the viewer then opens it on a phone.
      const first = await phoneOf(browser, server, use, writer, projectId, SIZES[0], words)
      await first.page.getByRole('button', { name: 'Add', exact: true }).tap()
      await first.page.getByRole('menu', { name: 'Add' }).getByRole('menuitem', { name: /^Add a material/ }).tap()
      await first.page.getByRole('menuitem', { name: 'Paste text' }).tap()
      await expect(materialPage(first.page).getByRole('textbox', { name: /the source’s text$/ })).toBeFocused()
      await first.page.keyboard.insertText(words.pasted.text)
      await keyboardDown(first.page)
      await expect(sourceText(first.page)).toHaveText(words.pasted.text)
      await first.context.close()
      await server.share(projectId, writer, viewer, 'viewer')
      const { context, page } = await phoneOf(browser, server, use, viewer, projectId, SIZES[0], words)
      await openMaterialsList(page)
      const row = listRows(page).first()
      // No swipe to remove, and the row's Remove dimmed with the sentence.
      await swipeRow(page, row, 0.9)
      await expect(listRows(page)).toHaveCount(1)
      await row.getByRole('button', { name: /^More actions for / }).tap()
      const remove = page.getByRole('menuitem', { name: /^Remove / })
      await expect(remove).toHaveAttribute('aria-disabled', 'true')
      await expect(remove).toContainText('You can view this project but not')
      await page.keyboard.press('Escape')
      await row.locator('.phone-item__main').tap()
      await expect(pageBar(page).getByText('View only')).toBeVisible()
      await selectWordsIn(page, '.phone-material .mr-page', words.pasted.text.slice(0, 12))
      await expect(toolbar(page).getByRole('button', { name: 'Keyword' })).toHaveAttribute('aria-disabled', 'true')
      await expect(toolbar(page).getByRole('button', { name: 'Insert into the writing' })).toHaveAttribute('aria-disabled', 'true')
      // Tapped, a dimmed act says why (the desk's tooltip, a menu row's second line).
      await toolbar(page).getByRole('button', { name: 'Insert into the writing' }).tap({ force: true })
      await expect(page.locator('.toast__text')).toContainText('You can view this project but not')
      await context.close()
    })
  })
}
