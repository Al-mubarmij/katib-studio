/**
 * WHO SPEAKS EACH SHOT ROW, ON THE DESK (VD-13, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/who-speaks-a-line.md`. The project is `shotSpeakersSeed.ts`'s, in English and in
 * Arabic, each with a name in the other language, in the desk's three engines:
 *
 *  · the list has the rows' names in the order of the script, the quote card's, then names and terms;
 *    it narrows as a name is typed; a name taken or typed is that row's, and is there after a reload;
 *  · a new name on a row whose speaker stands elsewhere is another person or the name put right, and
 *    each is one Undo; a name on no row and no card is not offered again;
 *  · Escape, Tab, leaving the field, clearing it, Save and Undo while a name is being typed;
 *  · the CSV, the readable page and the hand-off have the column once a row has a speaker;
 *  · it goes with a project file, and a file from before it opens; in a shared project a viewer's
 *    change goes back.
 *
 * The phone's checks are `phone-shot-speakers.spec.ts`.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { extractZip } from './helpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { SPEAKERS, bodyOf, offered, speakerDeliverables, writeSpeakersProject, type SpeakersLanguage } from './shotSpeakersSeed'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD13_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
// By its place: a project added from a file has other ids.
const row = (page: Page, number: number) => page.locator('[data-shot-row-id]').nth(number - 1)
const field = (page: Page, number: number) => row(page, number).getByRole('combobox', { name: /^(Speaker|المتحدث) for this shot$/ })
const list = (page: Page) => page.getByRole('listbox', { name: /^(Speaker|المتحدث)$/ })
const options = (page: Page) => list(page).getByRole('option')
const says = (page: Page, ...names: string[]) => Promise.all(names.map((name, index) => expect(field(page, index + 1)).toHaveValue(name)))

async function open(page: Page, language: SpeakersLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: SPEAKERS[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
async function deliverable(page: Page, name: string): Promise<void> {
  if ((await treeRow(page, name).count()) === 0) await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').click()
  await treeRow(page, name).click()
}
async function shotList(page: Page): Promise<void> {
  await deliverable(page, 'Shot list')
  await expect(field(page, 1)).toBeVisible()
}
async function start(page: Page, language: SpeakersLanguage, options?: { named: boolean }): Promise<void> {
  await writeSpeakersProject(page, language, options)
  await open(page, language)
  await shotList(page)
}
async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
const undo = (page: Page) => menu(page, 'Edit', /^Undo/)
/** What the field says once the caret has left it, which keeps what was typed. */
async function type(page: Page, number: number, name: string): Promise<void> {
  await field(page, number).click()
  await field(page, number).fill(name)
}
async function saved(page: Page, press: () => Promise<void>, path: string): Promise<string> {
  const download = page.waitForEvent('download')
  await press()
  await (await download).saveAs(path)
  return path
}
const noPicker = (page: Page) =>
  page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })
/** A project file opened in a browser that has none of this, on its shot list. */
async function elsewhere(browser: Browser, baseURL: string, file: string, language: SpeakersLanguage): Promise<Page> {
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } })
  const fresh = await context.newPage()
  await noPicker(fresh)
  await openLibrary(fresh)
  await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
  const input = fresh.locator('input[type="file"][accept=".ktb"]')
  await input.waitFor({ state: 'attached' })
  await input.setInputFiles(file)
  await expect(fresh.getByText(/Imported 1 document/)).toBeVisible()
  await open(fresh, language)
  await shotList(fresh)
  return fresh
}

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of ['en', 'ar'] as const) {
  const words = SPEAKERS[language]
  const [first, second] = words.rows

  test.describe(`who speaks each shot row, desk, ${language === 'en' ? 'English' : 'Arabic'}`, () => {
    test('the names in their order, narrowed as one is typed; two rows named, saved and reloaded', async ({ page }) => {
      await start(page, language)
      await says(page, '', first, second)
      const one = field(page, 1)
      await expect(one).toHaveAttribute('aria-expanded', 'false')
      await one.click()
      await expect(options(page)).toHaveText(offered(language))
      await expect(one).toHaveAttribute('aria-expanded', 'true')
      // Each name in its own direction; the field in its name's.
      const drawn = (index: number) => options(page).nth(index).locator('[dir]').first().evaluate((element) => getComputedStyle(element).direction)
      expect([await drawn(0), await drawn(1)]).toEqual(language === 'en' ? ['rtl', 'ltr'] : ['ltr', 'rtl'])
      expect(await field(page, 2).evaluate((element) => getComputedStyle(element).direction)).toBe(language === 'en' ? 'rtl' : 'ltr')
      await shot(page, `${language}-offers`)

      await one.pressSequentially(words.typed, { delay: 30 })
      await expect(options(page).first()).toHaveText(second)
      // Nothing is picked until an arrow picks it.
      await expect(one).not.toHaveAttribute('aria-activedescendant', /./)
      await page.keyboard.press('ArrowDown')
      await expect(options(page).first()).toHaveAttribute('aria-selected', 'true')
      expect(await one.getAttribute('aria-activedescendant')).toBe(await options(page).first().getAttribute('id'))
      await page.keyboard.press('Enter')
      await expect(list(page)).toHaveCount(0)
      await expect(one).toBeFocused()
      await says(page, second, first, second)

      // A name nobody has, typed on a row whose own speaker stands nowhere else.
      await type(page, 2, words.fresh)
      await page.keyboard.press('Enter')
      await says(page, second, words.fresh, second)
      await page.keyboard.press('ControlOrMeta+s')
      await expect(page.getByText(/Saved/).first()).toBeVisible()
      await reloadInLibrary(page)
      await expect(page.locator('.project-card, .ProseMirror, .dl-view').first()).toBeAttached()
      if ((await page.locator('.project-card').count()) > 0) await open(page, language)
      await shotList(page)
      await says(page, second, words.fresh, second)
      // The name that was on that row alone is not offered again.
      await field(page, 1).click()
      await expect(options(page)).toHaveText([second, words.fresh, words.card, words.terms[0]])
    })

    test('a new name on a row whose speaker stands elsewhere: another person, or the name put right everywhere; each is one Undo', async ({ page }) => {
      await start(page, language)
      await field(page, 1).click()
      await options(page).filter({ hasText: second }).click()
      await says(page, second, first, second)

      // Another person: this row only.
      await type(page, 1, words.respelled)
      await expect(options(page)).toHaveText([`New speaker “${words.respelled}”`, `Rename “${second}” to “${words.respelled}”`])
      await shot(page, `${language}-new-or-rename`)
      await page.keyboard.press('Enter')
      await says(page, words.respelled, first, second)
      await undo(page)
      await says(page, second, first, second)

      // The name put right: every row that has it.
      await type(page, 1, words.respelled)
      await options(page).last().click()
      await says(page, words.respelled, first, words.respelled)
      await shot(page, `${language}-renamed`)
      await undo(page)
      await says(page, second, first, second)

      // Onto a name already used, the two are one.
      await type(page, 3, first)
      await expect(options(page)).toHaveText([first, `Rename “${second}” to “${first}”`])
      await page.keyboard.press('ArrowUp')
      await page.keyboard.press('Enter')
      await says(page, first, first, first)
      await undo(page)
      await says(page, second, first, second)
    })

    test('a quote card’s speaker is offered, and is renamed with the rows', async ({ page }) => {
      await start(page, language)
      await field(page, 1).click()
      await options(page).filter({ hasText: words.card }).click()
      await type(page, 1, words.fresh)
      await options(page).last().click()
      await says(page, words.fresh, first, second)
      await deliverable(page, 'Quote cards')
      await expect(page.locator('.dl-view').getByRole('textbox', { name: 'Speaker', exact: true })).toHaveValue(words.fresh)
      await undo(page)
      await expect(page.locator('.dl-view').getByRole('textbox', { name: 'Speaker', exact: true })).toHaveValue(words.card)
      await shotList(page)
      await says(page, words.card, first, second)
    })

    test('while a name is typed: Escape, Tab, leaving, clearing, Undo and Save', async ({ page, browserName }) => {
      await start(page, language)
      const two = field(page, 2)
      await type(page, 2, words.fresh)
      await page.keyboard.press('Escape')
      await expect(two).toHaveValue(first)
      await expect(list(page)).toHaveCount(0)
      await expect(two).toBeFocused()
      // Down opens it again, on the first name.
      await page.keyboard.press('ArrowDown')
      await expect(options(page)).toHaveText(offered(language))
      await expect(options(page).first()).toHaveAttribute('aria-selected', 'true')
      await page.keyboard.press('Escape')

      // Tab keeps the name typed and goes on to Delivery.
      await two.fill(words.fresh)
      await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
      await expect(row(page, 2).locator('select').first()).toBeFocused()
      await says(page, '', words.fresh, second)

      // So does a press elsewhere, and a cleared field takes the speaker off.
      await type(page, 1, words.fresh)
      await page.getByRole('heading', { level: 1, name: 'Shot list' }).click()
      await expect(list(page)).toHaveCount(0)
      await says(page, words.fresh, words.fresh, second)
      await type(page, 2, '')
      await page.getByRole('heading', { level: 1, name: 'Shot list' }).click()
      await says(page, words.fresh, '', second)
      await undo(page)
      await says(page, words.fresh, words.fresh, second)

      // Undo takes back the typing before it reaches the row; Save keeps the name first.
      await type(page, 3, words.card)
      await page.keyboard.press('ControlOrMeta+z')
      await expect(field(page, 3)).toHaveValue(second)
      await says(page, words.fresh, words.fresh, second)
      await field(page, 3).fill(words.card)
      await page.keyboard.press('ControlOrMeta+s')
      await expect(page.getByText(/Saved/).first()).toBeVisible()
      await expect
        .poll(() =>
          page.evaluate(async () => {
            const db = await new Promise<IDBDatabase>((resolve, reject) => {
              const request = indexedDB.open('katib-studio')
              request.onsuccess = () => resolve(request.result)
              request.onerror = () => reject(request.error ?? new Error('no store'))
            })
            const document = await new Promise<{ deliverables: { shots: { speaker?: string }[] } }>((resolve) => {
              const request = db.transaction('documents').objectStore('documents').get('speakers-doc')
              request.onsuccess = () => resolve(request.result as never)
            })
            db.close()
            return document.deliverables.shots.map((kept) => kept.speaker ?? '')
          }),
        )
        .toEqual([words.fresh, words.fresh, words.card])
    })

    test('the list stays by its field, whole on the screen, near the foot of a low window and as the table scrolls', async ({ page }) => {
      await page.setViewportSize({ width: 1100, height: 520 })
      await start(page, language)
      await field(page, 3).scrollIntoViewIfNeeded()
      await field(page, 3).click()
      const place = async () => {
        const [box, drop] = [(await field(page, 3).boundingBox())!, (await page.locator('.at-menu').boundingBox())!]
        expect(Math.min(Math.abs(drop.y - (box.y + box.height)), Math.abs(box.y - (drop.y + drop.height)))).toBeLessThanOrEqual(6)
        expect(drop.y).toBeGreaterThanOrEqual(0)
        expect(drop.y + drop.height).toBeLessThanOrEqual(520)
        expect(drop.x).toBeGreaterThanOrEqual(0)
        expect(drop.x + drop.width).toBeLessThanOrEqual(1100)
        return drop.x
      }
      const before = await place()
      await shot(page, `${language}-low-window`)
      await field(page, 3).pressSequentially(words.typed, { delay: 30 })
      await expect(async () => void (await place())).toPass()
      // The table is wider than its place here, so it scrolls sideways and the list goes with it.
      const moved = await page.locator('.dl-table-scroll').evaluate((element) => {
        const was = element.scrollLeft
        element.scrollLeft = was > 20 ? was - 20 : was + 20
        return element.scrollLeft - was
      })
      expect(Math.abs(moved)).toBeGreaterThan(0)
      await expect(async () => expect(Math.abs((await place()) - before + moved)).toBeLessThanOrEqual(1)).toPass()
    })

    test('the CSV, the readable page and the hand-off have the column once a row has a speaker, and nothing before', async ({ page }, info) => {
      await noPicker(page)
      await start(page, language, { named: false })
      const heading = language === 'en' ? 'Speaker' : 'المتحدث'
      // An Arabic project's files are in Arabic, their column names too (ADR 0243).
      const around = language === 'en' ? ['"Passage","Start","End",', '"Delivery"'] : ['"المقطع","البداية","النهاية",', '"الإلقاء"']
      const press = (name: string) => () => page.getByRole('button', { name, exact: true }).click()
      const csv = async (name: string) => readFileSync(await saved(page, press('Download CSV'), info.outputPath(name)), 'utf8')
      const handOff = async (name: string) => {
        await page.getByRole('button', { name: /Hand off/ }).first().click()
        await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
        const into = info.outputPath(name)
        await saved(page, press('Make the folder'), `${into}.zip`)
        extractZip(`${into}.zip`, into)
        const files = readdirSync(into, { recursive: true, encoding: 'utf8' })
        return (ending: string) => readFileSync(join(into, files.find((file) => file.endsWith(ending))!), 'utf8')
      }
      const before = await csv('before.csv')
      expect(before).not.toContain(heading)
      expect(before).toContain(around.join(''))
      const packet = await handOff('before')
      for (const file of ['shot-list.csv', 'editor-handoff.html']) expect(packet(file)).not.toContain(heading)

      await shotList(page)
      await type(page, 3, first)
      await page.keyboard.press('Enter')
      const after = await csv('after.csv')
      expect(after).toContain(around.join(`"${heading}",`))
      // Taken out again, it is the file from before, letter for letter.
      expect(after.replace(`"${heading}",`, '').replace(`"${first}",`, '').replace(/^("[12١٢]",(?:"[^"]*",){4})"",/gm, '$1')).toBe(before)
      const html = readFileSync(await saved(page, press('Download a readable page'), info.outputPath('after.html')), 'utf8')
      expect(html).toContain(first)
      const named = await handOff('after')
      expect(named('shot-list.csv')).toContain(`"${heading}"`)
      expect(named('shot-list.csv')).toContain(first)
      expect(named('editor-handoff.html').split(`>${heading}<`)).toHaveLength(2)
      expect(named('editor-handoff.html')).toContain(first)
      await deliverable(page, 'Editor handoff')
      const facts = page.locator('.dl-handoff__meta')
      await expect(facts).toHaveCount(1)
      await expect(facts.locator('dt')).toHaveText(['Passage', 'Speaker'])
      await expect(facts.locator('dd').last()).toHaveText(first)
      await shot(page, `${language}-handoff`)
    })

    test('in a project file and out of it; a file from before it opens with none', async ({ page, browser, baseURL }, info) => {
      await noPicker(page)
      await start(page, language)
      const file = await saved(page, () => menu(page, 'File', /Download a copy/), info.outputPath('project.ktb'))
      const fresh = await elsewhere(browser, baseURL!, file, language)
      await says(fresh, '', first, second)
      await fresh.context().close()

      const older = readFileSync(file, 'utf8').replace(/,\s*"speaker":\s*"[^"]*"/g, '')
      expect(older.length).toBeLessThan(readFileSync(file, 'utf8').length)
      const oldFile = info.outputPath('older.ktb')
      writeFileSync(oldFile, older)
      const old = await elsewhere(browser, baseURL!, oldFile, language)
      await says(old, '', '', '')
      await field(old, 1).click()
      await expect(options(old)).toHaveText([words.card, ...words.terms])
      await old.context().close()
    })

    test('a shared project: an editor’s names reach everyone, Undo sets back only their own, and a viewer’s fields are greyed', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      const [owner, editor, viewer] = ['maya', 'nour', 'omar'].map((name) => server.person(name)) as [StandInPerson, StandInPerson, StandInPerson]
      const id = await server.createProject(
        owner,
        projectSeed(
          { project: words.project, document: words.project, heading: words.section, body: bodyOf(language) },
          { project: 'project-vd13', document: 'doc-vd13' },
          { deliverables: speakerDeliverables(language, 's1') },
        ),
      )
      await server.share(id, owner, editor, 'editor')
      await server.share(id, owner, viewer, 'viewer')
      const desk = async (person: StandInPerson): Promise<Page> => {
        const context = await browser.newContext({ viewport: { width: 1680, height: 960 }, ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(words.lines[0])
        await shotList(page)
        await says(page, '', first, second)
        return page
      }
      const [theirs, hers, watching] = [await desk(editor), await desk(owner), await desk(viewer)]
      await type(theirs, 1, second)
      await theirs.keyboard.press('Enter')
      for (const page of [hers, watching]) await says(page, second, first, second)
      await type(theirs, 1, words.respelled)
      await options(theirs).last().click()
      for (const page of [hers, watching]) await says(page, words.respelled, first, words.respelled)
      await undo(theirs)
      for (const page of [theirs, hers, watching]) await says(page, second, first, second)

      // A viewer's fields are greyed, and a key or a press in them changes nothing.
      await expectGreyed(field(watching, 2))
      await expectGreyed(row(watching, 1).locator('select'))
      await field(watching, 2).click({ force: true })
      await expect(list(watching)).toHaveCount(0)
      await watching.keyboard.type('x')
      await watching.keyboard.press('Enter')
      await says(watching, second, first, second)
      await type(theirs, 3, words.fresh)
      await theirs.keyboard.press('Enter')
      for (const page of [theirs, hers, watching]) await says(page, second, first, words.fresh)
      await shot(watching, `${language}-viewer`)
      server.close()
      for (const page of [theirs, hers, watching]) await page.context().close()
    })
  })
}
