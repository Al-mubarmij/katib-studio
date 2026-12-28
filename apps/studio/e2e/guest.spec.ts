/**
 * A GUEST ON AN EPISODE, AND THE SHEET THEY ARE SENT, ON THE DESK (P-2b, ADR 0238, drawing 10):
 * chosen in the Inspector, made there with the name to type, their page read beside the episode and
 * a line of it put in as a topic, the episodes they are in, and the sheet with a tick for each
 * topic, printed, saved as Word and sent. The phone's half is `phone-guest.spec.ts`; the show is
 * `podcastSeed.ts`; what is never on the sheet is held field by field in `guestSheet.test.ts`.
 */
import { mkdirSync, readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { expectGreyed, MAY_NOT } from './greyed'
import { extractZip } from './helpers'
import { PagesStandIn } from './pagesStandIn'
import { ASKING, GUESTS, guestDocuments, LANGUAGES, seasonProject, SHOW, writeSeason, type ShowLanguage } from './podcastSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { carry } from './sourceDragSeed'
import { openLibrary } from './library'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const menuitem = (page: Page, name: string) => page.getByRole('menuitem', { name, exact: true })
const titles = (page: Page) => page.locator('.ProseMirror .pc-section h2 .pc-heading-text')
const inspectorRow = (page: Page, key: string) => page.locator('.ed-insp-row').filter({ has: page.locator('.ed-insp-key', { hasText: new RegExp(`^${key}$`) }) })
const chosen = (page: Page) => inspectorRow(page, 'Guest').getByRole('button')
const guests = (page: Page) => page.getByRole('menu', { name: 'Guest' })
/** The guests to choose from. A scroll closes a menu, so the row has come to rest before it is pressed. */
async function openGuests(page: Page) {
  await chosen(page).scrollIntoViewIfNeeded()
  await page.waitForTimeout(150)
  await chosen(page).click()
  await expect(guests(page)).toBeVisible()
}
const pane = (page: Page, name: string) => page.getByRole('complementary', { name })
const line = (page: Page, name: string, words: string) => pane(page, name).getByRole('listitem').filter({ hasText: words })
const tree = (page: Page, words: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${words}$`) }) }).first()
const undo = async (page: Page) => {
  await menuitem(page, 'Edit').click()
  await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
}
const episodes = (page: Page) => page.getByRole('grid', { name: 'Episodes' })
async function openShow(page: Page, language: ShowLanguage, on: readonly string[] = []) {
  await writeSeason(page, language, guestDocuments(language, on))
  await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await expect(episodes(page)).toBeVisible()
}
async function openEpisode(page: Page, language: ShowLanguage, on: readonly string[] = []) {
  await openShow(page, language, on)
  await episodes(page).getByRole('button', { name: ASKING[language].title }).click()
  await expect(titles(page)).toHaveCount(7)
}
/** The studio opened again, on what was saved. */
async function comeBack(page: Page, language: ShowLanguage) {
  await openLibrary(page)
  await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await episodes(page).getByRole('button', { name: ASKING[language].title }).click()
  await expect(titles(page)).toHaveCount(7)
}
async function openSheet(page: Page) {
  const node = tree(page, 'Guest’s sheet')
  if ((await node.count()) === 0) await tree(page, 'Deliverables').locator('.pt-twisty-hit').click()
  await node.click()
  await expect(page.getByRole('heading', { level: 1, name: 'Guest’s sheet' })).toBeVisible()
}
const paper = (page: Page) => page.locator('.gs-paper')
const clean = async (page: Page, where: string) => {
  const { violations } = await new AxeBuilder({ page }).include(where).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
}

for (const language of LANGUAGES) {
  const w = GUESTS[language]
  const ask = ASKING[language]
  const rtl = language === 'ar'
  const [salma, omar] = w.names

  test(`${language}: guests are chosen in the Inspector, and a new one is named on their own page`, async ({ page }) => {
    await openEpisode(page, language)
    await expect(chosen(page)).toHaveText('Choose a guest')
    await openGuests(page)
    await expect(guests(page).getByRole('menuitemcheckbox')).toHaveText([salma, omar])
    await expect(guests(page).getByRole('menuitem')).toHaveText(['New guest'])
    await shot(page, `${language}-choose-a-guest`)
    await guests(page).getByRole('menuitemcheckbox', { name: salma }).click()
    await expect(chosen(page)).toContainText(salma)
    await openGuests(page)
    await guests(page).getByRole('menuitemcheckbox', { name: omar }).click()
    await expect(chosen(page)).toContainText(omar)
    await openGuests(page)
    await expect(guests(page).getByRole('menuitemcheckbox', { checked: true })).toHaveCount(2)
    await expect(guests(page).getByRole('menuitem')).toHaveText([`Open “${salma}”`, `Open “${omar}”`, 'New guest'])
    await shot(page, `${language}-two-guests`)
    await clean(page, '.ed-tabpanel')
    await guests(page).getByRole('menuitemcheckbox', { name: omar }).click()

    // A new one: their page, its parts, and the name being typed.
    await openGuests(page)
    await guests(page).getByRole('menuitem', { name: 'New guest' }).click()
    await expect(titles(page)).toHaveCount(4)
    await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLInputElement).value ?? document.activeElement?.tagName)).toBe('Untitled guest')
    const name = rtl ? 'ليلى حداد' : 'Layla Haddad'
    await page.waitForTimeout(80)
    await page.keyboard.type(name)
    await page.keyboard.press('Enter')
    await expect(tree(page, name)).toBeVisible()
    await expect(inspectorRow(page, 'Episodes').getByRole('button')).toHaveText([`3 · ${ask.title}`])
    await inspectorRow(page, 'Episodes').getByRole('button').click()
    await expect(titles(page)).toHaveCount(7)
    await expect(chosen(page)).toContainText(salma)
    await expect(chosen(page)).toContainText(name)
    await comeBack(page, language)
    await expect(chosen(page)).toContainText(name)
  })

  test(`${language}: the Guest column, the episodes a guest is in, and the Trash and back`, async ({ page }) => {
    await openShow(page, language, ['salma', 'omar'])
    const column = episodes(page).locator('tbody tr, [role="row"]').filter({ hasText: ask.title })
    await expect(column.first()).toContainText(salma)
    await expect(column.first()).toContainText(omar)
    await expect(episodes(page).getByRole('columnheader', { name: /^Guest/ })).toBeVisible()
    await shot(page, `${language}-episodes-with-guests`)
    await episodes(page).getByRole('button', { name: ask.title }).click()
    await openGuests(page)
    await guests(page).getByRole('menuitem', { name: `Open “${salma}”` }).click()
    // The newest first, each a way there.
    await expect(inspectorRow(page, 'Episodes').getByRole('button')).toHaveText([`3 · ${ask.title}`, `2 · ${ask.before[1]}`, `1 · ${ask.before[0]}`])
    await shot(page, `${language}-a-guests-episodes`)

    // In the Trash she is on nothing and in no menu; back from it she is where she was.
    await menuitem(page, 'File').click()
    await menuitem(page, `Delete "${salma}"`).click()
    await tree(page, 'Episodes').click()
    await expect(column.first()).toContainText(omar)
    await expect(column.first()).not.toContainText(salma)
    await episodes(page).getByRole('button', { name: ask.title }).click()
    await expect(chosen(page)).toHaveText(omar)
    await openGuests(page)
    await expect(guests(page).getByRole('menuitemcheckbox')).toHaveText([new RegExp(omar)])
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
    await expect(chosen(page)).toContainText(salma)
  })

  test(`${language}: a guest's page beside the episode, and a line of it put in as a topic by a press and by a drag`, async ({ page }) => {
    await openEpisode(page, language)
    await menuitem(page, 'View').click()
    await expect(page.getByRole('menuitemcheckbox', { name: 'Guest beside the episode' })).toHaveAttribute('aria-disabled', 'true')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await openGuests(page)
    await guests(page).getByRole('menuitemcheckbox', { name: salma }).click()
    await titles(page).nth(1).click()
    await menuitem(page, 'View').click()
    await page.getByRole('menuitemcheckbox', { name: 'Guest beside the episode' }).click()
    const beside = pane(page, salma)
    await expect(beside).toBeVisible()
    await expect(beside).toContainText(w.who)
    await expect(beside.getByRole('listitem')).toHaveCount(3)
    // The one already here, in the other language, runs its own way and has no Insert.
    await expect(line(page, salma, w.talk[2])).toContainText('In this episode')
    await expect(line(page, salma, w.talk[2]).getByRole('button')).toHaveCount(0)
    await shot(page, `${language}-a-guest-beside`)
    await clean(page, '.mr-pane')

    // After the topic the caret is in.
    const before = [SHOW[language].parts[0], ...ask.topics]
    await line(page, salma, w.talk[0]).getByRole('button', { name: `Insert “${w.talk[0]}”` }).click()
    await expect(line(page, salma, w.talk[0])).toContainText('In this episode')
    await expect(titles(page)).toHaveCount(8)
    expect((await titles(page).allTextContents()).slice(0, 4)).toEqual([before[0], before[1], w.talk[0], before[2]])
    await undo(page)
    await expect(titles(page)).toHaveCount(7)

    // After the part the Inspector names, where a press on its small line picked it and left the
    // caret in another.
    await titles(page).nth(1).click()
    await page.waitForTimeout(150)
    await page.locator('.ProseMirror .pc-section').nth(2).locator('.pc-heading-note').click()
    await expect(page.locator('.ed-insp-section-name')).toHaveText(before[2]!)
    await line(page, salma, w.talk[0]).getByRole('button', { name: `Insert “${w.talk[0]}”` }).click()
    await expect(titles(page)).toHaveCount(8)
    expect((await titles(page).allTextContents()).slice(0, 4)).toEqual([before[0], before[1], before[2], w.talk[0]])
    await undo(page)
    await expect(titles(page)).toHaveCount(7)

    // Between two parts, where the line is drawn, away from the edges where the page scrolls.
    await titles(page).nth(2).evaluate((each) => each.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(150)
    const drop = page.locator('[data-source-drop="between"]')
    const from = (await line(page, salma, w.talk[1]).locator('.qb-question').boundingBox())!
    const at = { x: rtl ? from.x + from.width - 20 : from.x + 20, y: from.y + from.height / 2 }
    await page.mouse.move(at.x, at.y)
    await page.mouse.down()
    await page.mouse.move(at.x + 6, at.y + 6, { steps: 3 })
    await page.waitForTimeout(300)
    const target = (await titles(page).nth(2).boundingBox())!
    await carry(page, { x: target.x + 20, y: target.y + 4 })
    await expect(drop).toBeVisible()
    const drawn = (await drop.boundingBox())!
    expect(drawn.y).toBeLessThanOrEqual(target.y + 2)
    await shot(page, `${language}-a-line-between-two-parts`)
    await page.mouse.up()
    await expect(drop).toHaveCount(0)
    await expect(titles(page)).toHaveCount(8)
    expect((await titles(page).allTextContents()).slice(0, 4)).toEqual([before[0], before[1], w.talk[1], before[2]])
    await undo(page)
    await expect(titles(page)).toHaveCount(7)

    // Its title goes to the questions and back (a menu closes as the page comes to rest), and Open in full goes to the page.
    await page.waitForTimeout(600)
    await beside.getByRole('button', { name: 'Read beside' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'Questions', exact: true }).click()
    await expect(pane(page, 'Questions')).toBeVisible()
    await pane(page, 'Questions').getByRole('button', { name: 'Read beside' }).click()
    await page.getByRole('menuitemcheckbox', { name: salma, exact: true }).click()
    await beside.getByRole('button', { name: 'Open in full' }).click()
    await expect(titles(page)).toHaveCount(4)
    await expect(beside).toHaveCount(0)
  })

  test(`${language}: the sheet, its ticks, and nothing else in what is printed, saved and sent`, async ({ page, context, baseURL }) => {
    const server = new PagesStandIn(new URL(baseURL!).origin)
    await server.attach(context)
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).showSaveFilePicker
      window.print = () => {
        ;(window as unknown as { __paper: string[] }).__paper = [document.title, document.querySelector('.pr-sheet')!.outerHTML]
        window.dispatchEvent(new Event('afterprint'))
      }
    })
    await openEpisode(page, language, ['salma'])
    await openSheet(page)
    const topics = paper(page).getByRole('listitem')
    await expect(topics).toHaveText([...ask.topics, w.talk[2]])
    for (const told of w.told) await expect(paper(page)).toContainText(told)
    await expect(paper(page).locator('strong')).toHaveText(w.tellBold)
    // In the project's direction, with the other language right inside it.
    expect(await paper(page).evaluate((sheet) => getComputedStyle(sheet).direction)).toBe(rtl ? 'rtl' : 'ltr')
    const [paperBox, mixed] = [(await paper(page).boundingBox())!, (await topics.nth(2).locator('bdi').boundingBox())!]
    if (rtl) expect(paperBox.x + paperBox.width - (mixed.x + mixed.width)).toBeLessThan(100)
    else expect(mixed.x - paperBox.x).toBeLessThan(100)
    // The one with no title is said, not a blank row on the paper.
    const ticks = page.getByRole('region', { name: 'On the sheet' })
    await expect(ticks.getByRole('checkbox')).toHaveCount(4)
    await expect(ticks).toContainText('It goes on the sheet once it has a title.')
    await expect(ticks.getByRole('checkbox', { name: 'Untitled topic' })).toBeDisabled()
    await shot(page, `${language}-the-sheet`)
    await clean(page, '.gs-view')

    await ticks.getByRole('checkbox', { name: ask.topics[1] }).click()
    await expect(topics).toHaveText([ask.topics[0], w.talk[2]])

    await page.getByRole('button', { name: 'Print', exact: true }).click()
    const [name, printed] = (await (await page.waitForFunction(() => (window as unknown as { __paper?: string[] }).__paper)).jsonValue())!
    expect(name).toContain(ask.title.split(' ').at(-1)!.normalize('NFC'))
    const saved = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download Word', exact: true }).click()
    const file = await saved
    expect(file.suggestedFilename()).toMatch(/\.docx$/)
    await file.saveAs(test.info().outputPath('sheet.docx'))
    extractZip(test.info().outputPath('sheet.docx'), test.info().outputPath('sheet'))
    const word = readFileSync(test.info().outputPath('sheet/word/document.xml'), 'utf8')
    expect(/<w:bidi\/>/.test(word)).toBe(rtl)

    await page.getByRole('button', { name: 'Send a page…' }).click()
    const window_ = page.getByRole('dialog', { name: 'Send a page' })
    await window_.getByLabel('For').fill(salma)
    await window_.getByRole('button', { name: 'Create link' }).click()
    await expect(window_.getByRole('list').getByRole('listitem')).toHaveCount(1)
    const sent = server.asked.find(({ method }) => method === 'POST')!.body
    await page.keyboard.press('Escape')

    for (const [where, text] of Object.entries({ printed, word, sent })) {
      for (const shown of [ask.topics[0], w.talk[2]]) expect(text, where).toContain(shown)
      for (const hidden of [ask.topics[1], w.secret, w.who, w.talk[0], ask.own[0], ask.under]) expect(text, where).not.toContain(hidden)
    }

    // The tick is kept, and the untitled one is the way to its title.
    await page.keyboard.press('ControlOrMeta+s')
    await expect(page.locator('.ed-statusbar')).toContainText(/Saved/)
    await comeBack(page, language)
    await openSheet(page)
    await expect(ticks.getByRole('checkbox', { name: ask.topics[1] })).not.toBeChecked()
    await ticks.getByRole('button', { name: 'Untitled topic' }).click()
    await expect(titles(page).nth(3)).toBeInViewport()
  })

  for (const role of ['viewer', 'commenter'] as const)
    test(`${language}: a ${role} reads it all and changes nothing`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [ana, reader] = [server.person('ana'), server.person('basma')]
      const documents = guestDocuments(language, ['salma'])
      const id = await server.createProject(ana, buildProjectSeed({ project: seasonProject(language, documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
      await server.share(id, ana, reader, role)
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: rtl ? 'ar-SA' : 'en-GB' })
      server.signIn(context, reader)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await episodes(page).getByRole('button', { name: ask.title }).click({ timeout: 30_000 })
      await expect(titles(page)).toHaveCount(7)
      await openGuests(page)
      for (const row of [...(await guests(page).getByRole('menuitemcheckbox').all()), guests(page).getByRole('menuitem', { name: 'New guest' })]) await expect(row).toHaveAttribute('aria-disabled', 'true')
      await guests(page).getByRole('menuitem', { name: 'New guest' }).hover()
      await expect(page.getByRole('tooltip')).toContainText(MAY_NOT[role])
      await page.keyboard.press('Escape')
      await menuitem(page, 'View').click()
      await page.getByRole('menuitemcheckbox', { name: 'Guest beside the episode' }).click()
      await expect(pane(page, salma)).toContainText(w.who)
      await expectGreyed(line(page, salma, w.talk[0]).getByRole('button'), role)
      await expect(line(page, salma, w.talk[0])).not.toHaveAttribute('draggable', 'true')
      if (role === 'viewer') await shot(page, `${language}-a-viewer-and-a-guest`)
      await page.getByRole('button', { name: 'Close the guest pane' }).click()
      await openSheet(page)
      await expect(paper(page)).toContainText(w.told[0])
      const tick = page.getByRole('checkbox', { name: ask.topics[0] })
      await expect(tick).toHaveAttribute('aria-disabled', 'true')
      await tick.click({ force: true })
      await expect(tick).toBeChecked()
      await expect(paper(page)).toContainText(ask.topics[0])
      await expect(page.getByRole('button', { name: 'Print', exact: true })).not.toHaveAttribute('aria-disabled', 'true')
      if (role === 'viewer') await shot(page, `${language}-a-viewer-and-the-sheet`)
      // Nor from the palette, which lists only what can be done.
      await page.keyboard.press('ControlOrMeta+k')
      await expect(page.locator('.cmdk-input')).toBeFocused()
      await page.keyboard.type('New guest')
      await expect(page.locator('.cmdk-input')).toHaveValue('New guest')
      await expect(page.getByRole('option', { name: /New guest/ })).toHaveCount(0)
      await context.close()
    })
}

test('the template says what goes on every guest\'s sheet, and an episode alone has none', async ({ page }) => {
  const documents = guestDocuments('en')
  const solo = { ...documents.find(({ id }) => id === 'now')!, id: 'alone', title: 'Alone', formatId: 'format.podcast-solo', episodeNumber: 4 }
  await writeSeason(page, 'en', [...documents, solo])
  await page.getByText(SHOW.en.show, { exact: true }).first().click()
  await tree(page, 'Episode template').click()
  const notes = page.locator('.pc-heading-note').filter({ hasText: 'On the guest’s sheet' })
  await expect(notes).toHaveCount(1)
  await expect(page.locator('.pc-section').filter({ has: notes })).toContainText(GUESTS.en.told[0])
  await shot(page, 'en-the-template')
  await tree(page, 'Episodes').click()
  await episodes(page).getByRole('button', { name: 'Alone' }).click()
  await expect(titles(page)).toHaveCount(7)
  await expect(tree(page, 'Guest’s sheet')).toHaveCount(0)
})

test('an episode from an idea has no guest', async ({ page }) => {
  await openShow(page, 'en', ['salma'])
  await tree(page, 'Ideas').click()
  await page.locator('.ProseMirror .pc-section').first().locator('p').first().click()
  await page.getByRole('button', { name: 'Start episode' }).click()
  await menuitem(page, 'Interview').click()
  await expect(chosen(page)).toHaveText('Choose a guest')
})
