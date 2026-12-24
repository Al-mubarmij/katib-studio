/**
 * A SOURCE DRAGGED ONTO THE PAGE (VD-21, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/dragging-a-source-onto-the-page.md`.
 *
 * The job: take words from a source with the mouse and put them where they belong in the script,
 * with the link back made by the same act; and link a whole material to a section by its row. Every
 * drag here is the mouse's: a press, moves, a release. Read off the screen, in both languages.
 *
 * What it cannot prove: Playwright carries the drag itself, so the picture under the pointer, the
 * pointer's own sign and a trackpad's three-finger drag are the system's and are not in it.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { HOLD_MS, LINES, PAGE, SOURCES, TITLES, boxOf, carry, liftRow, liftWords, line, materials, openBranch, openDragProject, outline, paragraphs, pointAt, readBeside, sectionsOf, type Point } from './sourceDragSeed'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const SHOTS = process.env.VD21_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}

const undo = async (page: Page) => {
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
}
const underlined = (page: Page) => page.locator('.ProseMirror .pc-source-passage')

/** One drag from the source beside the writing to a place on the page; the line is where the words land. */
async function dropAt(page: Page, words: string, at: string | Point, side: 'before' | 'after' = 'before', name?: string): Promise<void> {
  await liftWords(page, words)
  await carry(page, typeof at === 'string' ? await pointAt(page, PAGE, at, side) : at)
  await expect(line(page)).toBeVisible()
  const shown = (await line(page).boundingBox())!
  if (name) await shot(page, `${name}-line`)
  await page.mouse.up()
  await expect(line(page)).toHaveCount(0)
  await expect(underlined(page)).toHaveText(words)
  if (name) await shot(page, `${name}-landed`)
  const landed = await boxOf(page, words)
  const x = shown.x + shown.width / 2
  // An edge of the words is where the line stood, less the space the studio puts between.
  expect(Math.min(Math.abs(landed.left - x), Math.abs(landed.right - x)), `the line at ${x}, the words from ${landed.left} to ${landed.right}`).toBeLessThan(8)
  expect(landed.top).toBeLessThan(shown.y + shown.height)
  expect(landed.bottom).toBeGreaterThan(shown.y)
}

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of ['en', 'ar'] as const) {
  test.describe(`a source dragged onto the page, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test.beforeEach(({ page }) => openDragProject(page, language))

    for (const source of ['en', 'ar'] as const) {
      test(`${source} words land in the middle of a line in either language, linked, and one Undo takes them back`, async ({ page }) => {
        await readBeside(page, source)
        const { quote } = SOURCES[source]
        await dropAt(page, quote, 'on one wall', 'before', `${language}-${source}-in-en`)
        expect((await paragraphs(page, 's1'))[0]).toBe(LINES.en.replace('on one wall', `${quote} on one wall`))
        // The caret stands after them, and the source has let them go.
        await expect(page.locator('.mr-selection-acts')).toHaveCount(0)
        expect(await page.evaluate(() => document.activeElement?.classList.contains('ProseMirror'))).toBe(true)
        await undo(page)
        expect((await paragraphs(page, 's1'))[0]).toBe(LINES.en)
        await expect(underlined(page)).toHaveCount(0)

        await dropAt(page, quote, 'على جدار', 'before', `${language}-${source}-in-ar`)
        expect((await paragraphs(page, 's1'))[1]).toBe(LINES.ar.replace('على جدار', `${quote} على جدار`))
      })

      test(`${source} words land at the seam between Arabic and English on the side the line shows`, async ({ page }) => {
        await readBeside(page, source)
        await dropAt(page, SOURCES[source].quote, 'ميناء قديم', 'before', `${language}-${source}-seam`)
        await undo(page)
        await dropAt(page, SOURCES[source].quote, 'قديم', 'after')
      })
    }

    test('words land at a section’s start and end, and in one with nothing in it', async ({ page }) => {
      await readBeside(page, language)
      const { quote } = SOURCES[language]
      const own = language === 'en' ? 0 : 1
      await dropAt(page, quote, language === 'en' ? 'The harbour' : 'كان للميناء', 'before')
      expect((await paragraphs(page, 's1'))[own]).toBe(`${quote} ${LINES[language]}`)
      await undo(page)
      await dropAt(page, quote, 'nothing else.', 'after')
      expect((await paragraphs(page, 's1'))[2]).toBe(`${LINES.mixed} ${quote}`)
      await undo(page)
      for (const source of ['en', 'ar'] as const) {
        await readBeside(page, source)
        const empty = (await page.locator('.ProseMirror [data-section-id="s2"] .pc-para').boundingBox())!
        await dropAt(page, SOURCES[source].quote, { x: empty.x + empty.width / 2, y: empty.y + empty.height / 2 }, 'before', `${language}-${source}-empty`)
        expect(await paragraphs(page, 's2')).toEqual([SOURCES[source].quote])
        await undo(page)
      }
    })

    test('the link opens the passage in the source', async ({ page }) => {
      await readBeside(page, language)
      await dropAt(page, SOURCES[language].quote, 'on one wall', 'before')
      await page.getByRole('button', { name: 'Close the materials pane' }).click()
      await underlined(page).click({ modifiers: ['ControlOrMeta'] })
      await expect(page.locator('#mr-pane .mr-page__found')).toHaveText(SOURCES[language].quote)
    })

    test('Escape, a heading, and a drop off the page do nothing', async ({ page }) => {
      await readBeside(page, language)
      const { quote } = SOURCES[language]
      const before = await page.locator('.ProseMirror').innerText()
      await liftWords(page, quote)
      await carry(page, await pointAt(page, PAGE, 'on one wall'))
      await expect(line(page)).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(line(page)).toHaveCount(0)
      await page.mouse.up()

      await liftWords(page, quote)
      await carry(page, await pointAt(page, PAGE, 'on one wall'))
      await expect(line(page)).toBeVisible()
      await carry(page, await pointAt(page, '.ProseMirror .pc-heading-text', TITLES[language].first))
      await expect(line(page)).toHaveCount(0)
      await page.mouse.up()

      await liftWords(page, quote)
      await carry(page, await pointAt(page, PAGE, 'on one wall'))
      await expect(line(page)).toBeVisible()
      const beside = (await page.getByRole('complementary', { name: 'Properties' }).boundingBox())!
      await carry(page, { x: beside.x + 60, y: beside.y + 20 })
      await expect(line(page)).toHaveCount(0)
      await page.mouse.up()
      expect(await page.locator('.ProseMirror').innerText()).toBe(before)
      await expect(underlined(page)).toHaveCount(0)
      expect(await page.locator('.mr-page').first().innerText()).toContain(quote)
    })

    test('over a lens there is no place for words, and none land', async ({ page }) => {
      await readBeside(page, language)
      const lens = page.locator('.ed-statusbar').getByRole('button', { name: 'Outline', exact: true })
      await lens.click()
      await expect(lens).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByRole('columnheader', { name: 'Opening line' })).toBeVisible()
      await expect(page.locator('#mr-pane .mr-page')).toBeVisible()
      await liftWords(page, SOURCES[language].quote)
      const stage = (await page.locator('.ed-manuscript').boundingBox())!
      await carry(page, { x: stage.x + 200, y: stage.y + 200 })
      await expect(line(page)).toHaveCount(0)
      await shot(page, `${language}-lens`)
      await page.mouse.up()
      await lens.click()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
      expect(await paragraphs(page, 's1')).toEqual([LINES.en, LINES.ar, LINES.mixed])
    })

    test('the page scrolls as the drag nears its foot and its top', async ({ page }) => {
      await readBeside(page, language)
      const { quote } = SOURCES[language]
      const scroller = page.locator('.ed-manuscript .ed-ms-scroll, .ed-ms-scroll:has(.ProseMirror)').first()
      const top = () => scroller.evaluate((element) => element.scrollTop)
      const box = (await scroller.boundingBox())!
      const x = (await pointAt(page, PAGE, 'on one wall')).x
      await liftWords(page, quote)
      await carry(page, { x, y: box.y + box.height / 2 })
      await page.waitForTimeout(300)
      expect(await top()).toBe(0)
      await carry(page, { x, y: box.y + box.height - 12 })
      await expect.poll(top).toBeGreaterThan(300)
      await expect(line(page)).toBeVisible()
      // Away from the edge it stops, and the words land in what is on screen now.
      await carry(page, { x, y: box.y + box.height / 2 })
      await page.waitForTimeout(200)
      const there = await top()
      await page.waitForTimeout(300)
      expect(await top()).toBe(there)
      await carry(page, { x, y: box.y + 12 })
      await expect.poll(top).toBeLessThan(there - 200)
      // Given up in the middle of the page: at the edge Chromium's own scrolling is not told of
      // Playwright's Escape, and goes on.
      await carry(page, { x, y: box.y + box.height / 2 })
      await page.keyboard.press('Escape')
      await page.mouse.up()
    })

    test('a material’s row links the section it is dropped on, on the page and in the tree, and one Undo unlinks it', async ({ page }) => {
      await openBranch(page)
      const linked = page.locator(`[data-tree-material-id="${SOURCES[language].id}"]`)
      await expect(linked).toContainText('Unused')
      await liftRow(page, language)
      await carry(page, await pointAt(page, PAGE, 'على جدار'))
      await expect(outline(page)).toBeVisible()
      const section = (await page.locator('.ProseMirror [data-section-id="s1"]').boundingBox())!
      const shown = (await outline(page).boundingBox())!
      expect(Math.abs(shown.y - section.y)).toBeLessThan(1)
      expect(Math.abs(shown.height - section.height)).toBeLessThan(1)
      await shot(page, `${language}-row`)
      await page.mouse.up()
      await expect(outline(page)).toHaveCount(0)
      await expect(linked).toContainText('Used')
      expect(await paragraphs(page, 's1')).toEqual([LINES.en, LINES.ar, LINES.mixed])
      await undo(page)
      await expect(linked).toContainText('Unused')

      const target = page.locator('[data-tree-section-id="s2"]')
      await liftRow(page, language)
      const at = (await target.boundingBox())!
      await carry(page, { x: at.x + at.width / 2, y: at.y + at.height / 2 })
      await expect(target).toHaveCSS('outline-style', 'solid')
      await shot(page, `${language}-row-tree`)
      await page.mouse.up()
      await expect(target).toHaveCSS('outline-style', 'none')
      await expect(linked).toContainText('Used')
    })

    test('a row given up, or dropped on nothing, links nothing; the tree’s own drag still moves a section', async ({ page }) => {
      await liftRow(page, language)
      await carry(page, await pointAt(page, PAGE, 'on one wall'))
      await expect(outline(page)).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(outline(page)).toHaveCount(0)
      await page.mouse.up()
      await liftRow(page, language)
      const materialsRow = (await page.locator('[data-materials-branch]').boundingBox())!
      await carry(page, { x: materialsRow.x + 80, y: materialsRow.y + 8 })
      await page.mouse.up()
      await expect(page.locator(`[data-tree-material-id="${SOURCES[language].id}"]`)).toContainText('Unused')

      const box = async (id: string) => (await page.locator(`[data-tree-section-id="${id}"]`).boundingBox())!
      await page.locator('[data-tree-section-id="s1"]').scrollIntoViewIfNeeded()
      const from = await box('s2')
      const to = await box('s1')
      await page.mouse.move(from.x + 60, from.y + from.height / 2)
      await page.mouse.down()
      await carry(page, { x: to.x + 60, y: to.y + to.height / 2 })
      await page.mouse.up()
      await expect(page.locator('[data-tree-section-id]').first()).toHaveAttribute('data-tree-section-id', 's2')
      await expect(outline(page)).toHaveCount(0)

      // The page takes nothing from a section's own row: it once wrote the section's id into the script.
      const again = await box('s1')
      await page.mouse.move(again.x + 60, again.y + again.height / 2)
      await page.mouse.down()
      await carry(page, await pointAt(page, PAGE, 'on one wall'))
      await page.mouse.up()
      await page.waitForTimeout(300)
      expect(await paragraphs(page, 's1')).toEqual([LINES.en, LINES.ar, LINES.mixed])
    })

    test('a selection moved inside the page is moved, with no link', async ({ page }) => {
      const from = await pointAt(page, PAGE, 'two clocks', 'before')
      const to = await pointAt(page, PAGE, 'two clocks', 'after')
      await page.mouse.move(from.x, from.y)
      await page.mouse.down()
      await page.mouse.move(to.x, to.y, { steps: 8 })
      await page.mouse.up()
      await page.waitForTimeout(600)
      await page.mouse.move((from.x + to.x) / 2, from.y)
      await page.mouse.down()
      await page.waitForTimeout(HOLD_MS)
      await carry(page, await pointAt(page, PAGE, 'asked', 'before'))
      await expect(line(page)).toHaveCount(0)
      await page.mouse.up()
      await expect.poll(async () => (await paragraphs(page, 's1'))[0]).toMatch(/kept\s+on one wall\. Nobody two clocks\s?asked/)
      await expect(underlined(page)).toHaveCount(0)
    })
  })

  test(`two people: the words and their link reach the other, and only an editor can drop, ${language}`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const server = new ShareStandIn(baseURL)
    const [owner, commenter, viewer] = ['maya', 'lina', 'omar'].map((name) => server.person(name)) as [StandInPerson, StandInPerson, StandInPerson]
    const [first] = sectionsOf(language)
    const id = await server.createProject(owner, projectSeed({ project: TITLES[language].project, document: TITLES[language].project, heading: first!.title, body: first!.body }, { project: 'project-vd21', document: 'doc-vd21' }, { materials }))
    await server.share(id, owner, commenter, 'commenter')
    await server.share(id, owner, viewer, 'viewer')
    const desk = async (person: StandInPerson): Promise<Page> => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...STAND_IN_BROWSER })
      server.signIn(context, person)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await expect(page.locator('.ProseMirror').first()).toContainText(LINES.en)
      return page
    }
    const mine = await desk(owner)
    const others = [await desk(commenter), await desk(viewer)]
    for (const theirs of others) {
      await openBranch(theirs)
      await expect(theirs.locator(`[data-tree-material-id="${SOURCES[language].id}"]`)).toHaveAttribute('draggable', 'false')
      await readBeside(theirs, language)
      await liftWords(theirs, SOURCES[language].quote)
      await carry(theirs, await pointAt(theirs, PAGE, 'on one wall'))
      await expect(line(theirs)).toHaveCount(0)
      await theirs.mouse.up()
      await theirs.waitForTimeout(300)
      expect((await paragraphs(theirs, 's1'))[0]).toBe(LINES.en)
    }
    await readBeside(mine, language)
    await dropAt(mine, SOURCES[language].quote, 'on one wall', 'before')
    for (const theirs of others) {
      await expect.poll(async () => (await paragraphs(theirs, 's1'))[0]).toBe(LINES.en.replace('on one wall', `${SOURCES[language].quote} on one wall`))
      await expect(underlined(theirs)).toHaveText(SOURCES[language].quote)
    }
    await undo(mine)
    for (const theirs of others) {
      await expect.poll(async () => (await paragraphs(theirs, 's1'))[0]).toBe(LINES.en)
      await expect(underlined(theirs)).toHaveCount(0)
    }
    server.close()
    for (const page of [mine, ...others]) await page.context().close()
  })
}
