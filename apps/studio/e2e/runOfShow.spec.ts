/**
 * THE RUN OF SHOW (P-3b, ADR 0238, `patterns/a-run-of-show.md`; drawings 08 and 09): every part of
 * an episode with its start and its length, the end against the target, and what goes first. Typed,
 * dragged, cut and put back here, on the page's own parts. English and Arabic. The phone's half is
 * `phone-run-of-show.spec.ts`, the tablet's `tablet-run-of-show.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { LANGUAGES, SHOW, showProject, writeShow, type ShowLanguage } from './podcastSeed'
import { manuscript } from './rolesSeed'
import { forty, RUN, runDocuments } from './runOfShowSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { newProject } from './helpers'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const headings = (page: Page) => page.locator('.ProseMirror .pc-section .pc-heading-text')
const view = (page: Page) => page.locator('.rs-view')
const table = (page: Page) => page.getByRole('grid', { name: 'Run of show' })
const first = (page: Page) => page.getByRole('grid', { name: 'Cut first' })
const rowOf = (grid: Locator, title: string) => grid.locator('tbody tr').filter({ hasText: title })
const facts = (page: Page) => page.locator('.rs-facts')
const status = (page: Page) => page.locator('.ed-statusbar')
const toggle = (page: Page) => status(page).getByRole('button', { name: 'Run of show' })
const card = (page: Page) => page.locator('.ed-insp-card').filter({ has: page.getByRole('heading', { name: 'Section', exact: true }) })
const ifLong = (page: Page) => page.getByRole('combobox', { name: 'If it runs long' })
const lengthOf = (page: Page, title: string) => rowOf(table(page), title).getByRole('button', { name: new RegExp(`(Length|Ads) of “${title}”`) })

/** The titles, in the order of the rows. */
const titles = (grid: Locator) => grid.locator('tbody tr .ep-open').allTextContents()
/** One column, row by row. */
const column = async (page: Page, at: number) => (await table(page).locator(`tbody tr > :nth-child(${at})`).allInnerTexts()).map((text) => text.trim())
const seconds = (time: string) => time.replace('≈', '').trim().split(':').reduce((sum, part) => sum * 60 + Number(part), 0)

async function openEpisode(page: Page, name: string): Promise<void> {
  await expect(page.getByRole('treeitem').first()).toBeVisible({ timeout: 30_000 })
  if (!(await treeRow(page, name).isVisible())) await treeRow(page, 'Episodes').locator('.pt-twisty-hit').click()
  await treeRow(page, name).click()
  await expect(headings(page).first()).toBeVisible()
}
async function openRun(page: Page, language: ShowLanguage, more?: Parameters<typeof runDocuments>[1]): Promise<void> {
  page.setDefaultTimeout(10_000)
  await writeShow(page, language, () => runDocuments(language, more))
  await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await openEpisode(page, RUN[language].episode)
  await toggle(page).click()
  await expect(table(page)).toBeVisible()
}
/** A row carried onto another's place by the mouse. */
async function drag(page: Page, from: Locator, to: Locator, below: boolean): Promise<void> {
  const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!]
  await page.mouse.move(a.x + 60, a.y + a.height / 2)
  await page.mouse.down()
  const end = b.y + (below ? b.height - 4 : 4)
  for (let step = 1; step <= 10; step += 1) await page.mouse.move(a.x + 60, a.y + a.height / 2 + ((end - a.y - a.height / 2) * step) / 10)
  await page.waitForTimeout(80)
  await page.mouse.up()
}
/** What the table adds up to, held against its end and the status bar, as each frame is drawn. */
async function watchFrames(page: Page): Promise<() => Promise<{ end: string; bar: string; sum: number }[]>> {
  await page.evaluate(() => {
    const frames: { end: string; bar: string; sum: number }[] = []
    const toSeconds = (time: string) => time.replace('≈', '').trim().split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
    const each = () => {
      const last = document.querySelector('.rs-parts tbody tr:last-child')
      const end = document.querySelector('.rs-facts .rs-end')?.textContent?.replace('Planned end ', '') ?? ''
      const length = last?.querySelector('.rs-length')?.textContent
      if (last && length) frames.push({ end, bar: document.querySelector('.ed-statusbar')?.textContent?.match(/(\d+) min planned/)?.[1] ?? '', sum: toSeconds(last.querySelector('td')!.innerText) + toSeconds(length) })
      ;(window as unknown as { watch: number }).watch = requestAnimationFrame(each)
    }
    each()
    ;(window as unknown as { frames: typeof frames }).frames = frames
  })
  return () =>
    page.evaluate(() => {
      cancelAnimationFrame((window as unknown as { watch: number }).watch)
      return (window as unknown as { frames: { end: string; bar: string; sum: number }[] }).frames
    })
}
const agrees = (frames: { end: string; bar: string; sum: number }[]) => {
  expect(frames.length).toBeGreaterThan(3)
  // Whole seconds: the last start and the last length are each rounded.
  const wrong = frames.filter(({ end, bar, sum }) => Math.abs(seconds(end) - sum) > 1 || Number(bar) !== Math.max(1, Math.round(seconds(end) / 60)))
  expect(wrong).toEqual([])
}

for (const language of LANGUAGES) {
  const w = RUN[language]
  const [intro, oven, costs, tease, read, night, branch, question, outro] = w.parts

  test(`${language}: every part with its start, its length and when it must start, and the end is the status bar's`, async ({ page }) => {
    await openRun(page, language)
    expect(await titles(table(page))).toEqual([...w.parts])
    const [starts, lengths, must] = [await column(page, 1), await column(page, 4), await column(page, 5)]
    expect(starts[0]).toBe('0:00')
    // Each starts where the one before it ends.
    for (let at = 1; at < starts.length; at += 1) expect(Math.abs(seconds(starts[at]!) - seconds(starts[at - 1]!) - seconds(lengths[at - 1]!))).toBeLessThanOrEqual(1)
    const end = seconds((await facts(page).innerText()).match(/Planned end ([\d:]+)/)![1]!)
    expect(Math.abs(seconds(starts[8]!) + seconds(lengths[8]!) - end)).toBeLessThanOrEqual(1)
    await expect(status(page)).toContainText(`${Math.round(end / 60)} min planned`)
    await expect(facts(page)).toContainText('Target 45:00')
    expect(end).toBeGreaterThan(2700)
    expect(seconds((await facts(page).innerText()).match(/Over by ([\d:]+)/)![1]!)).toBe(end - 2700)
    // The words' own time has the sign of an estimate; a typed one has none. Before zero is a dash.
    expect(lengths.map((length) => length.startsWith('≈'))).toEqual([true, false, false, false, false, false, false, false, true])
    expect(must[0]).toBe('—')
    expect(seconds(must[4]!)).toBe(seconds(starts[4]!) - (end - 2700))
    // The tease, and where it is paid.
    await expect(rowOf(table(page), tease)).toContainText('Setup')
    await expect(rowOf(table(page), branch)).toContainText('Payoff')
    // What goes first, each with where the show ends once it and those above it are gone.
    expect(await titles(first(page))).toEqual([question, branch])
    await expect(first(page).locator('tbody tr').nth(0)).toContainText('Then ends at')
    const ends = (await first(page).locator('.rs-end').allInnerTexts()).map(seconds)
    expect(ends).toEqual([end - 360, end - 900])
    await expect(rowOf(table(page), intro)).toContainText(w.cues[0])
    // Each name stands on the side it is read from, with its cue under it.
    const box = async (selector: string) => (await rowOf(table(page), intro).locator(selector).boundingBox())!
    const [cell, name, cue] = [await box('.rs-cell--part'), await box('.ep-open'), await box('.rs-cue svg')]
    if (language === 'ar') {
      expect(cell.x + cell.width - name.x - name.width).toBeLessThan(16)
      expect(cell.x + cell.width - cue.x - cue.width).toBeLessThan(16)
    } else expect(Math.abs(name.x - cue.x)).toBeLessThan(4)
    await rowOf(table(page), question).click({ position: { x: 20, y: 20 } })
    await expect(card(page)).toContainText(question)
    await expect(ifLong(page)).toHaveValue('0')
    await expect(ifLong(page).locator('option:checked')).toHaveText('Cut 1st')
    await page.mouse.move(700, 110)
    await shot(page, `${language}-the-run-of-show`)
  })

  test(`${language}: the end follows a length, the words, a drag and a cut in the frame it changes`, async ({ page }) => {
    await openRun(page, language)
    const stop = await watchFrames(page)
    // A length, typed in its row.
    await lengthOf(page, costs).click()
    const field = table(page).getByRole('textbox')
    await expect(field).toBeFocused()
    await expect(field).toHaveValue('11:00')
    await page.keyboard.type('6:30')
    await page.keyboard.press('Enter')
    await expect(lengthOf(page, costs)).toHaveText('6:30')
    await expect(lengthOf(page, costs)).toBeFocused()
    await expect(facts(page)).toContainText('Under by')
    // Escape puts it back and stays in the run of show.
    await lengthOf(page, oven).click()
    await page.keyboard.type('30')
    await page.keyboard.press('Escape')
    await expect(lengthOf(page, oven)).toHaveText('9:00')
    // Said not a length, it says so and is not kept.
    await lengthOf(page, oven).click()
    await page.keyboard.type('long')
    await page.keyboard.press('Enter')
    await expect(table(page)).toContainText('Type a length like 8 or 8:30.')
    await page.keyboard.press('Escape')
    // A drag, then a cut.
    await drag(page, rowOf(table(page), outro), rowOf(table(page), night), false)
    await expect.poll(() => titles(table(page))).toEqual([intro, oven, costs, tease, read, outro, night, branch, question])
    await first(page).getByRole('button', { name: `Cut “${question}”` }).click()
    await expect(rowOf(table(page), question)).toHaveCount(0)
    agrees(await stop())
    // One step of Undo each.
    await page.keyboard.press('ControlOrMeta+z')
    await expect(rowOf(table(page), question)).toHaveCount(1)
    await page.keyboard.press('ControlOrMeta+z')
    await expect.poll(() => titles(table(page))).toEqual([...w.parts])

    // The words of a part that is said word for word are its length.
    const before = await lengthOf(page, outro).innerText()
    await rowOf(table(page), outro).getByRole('button', { name: outro, exact: true }).click()
    await expect(headings(page).last()).toBeVisible()
    await expect(view(page)).toHaveCount(0)
    await page.locator('.ProseMirror .pc-section').last().locator('.pc-para').last().click()
    await page.keyboard.type(`${w.line} ${w.line} `)
    await toggle(page).click()
    await expect(lengthOf(page, outro)).not.toHaveText(before)
    const [end, starts] = [await facts(page).locator('.rs-end').innerText(), await column(page, 1)]
    expect(Math.abs(seconds(end.replace('Planned end ', '')) - seconds(starts[8]!) - seconds(await lengthOf(page, outro).innerText()))).toBeLessThanOrEqual(1)
  })

  test(`${language}: a drag moves the part on the page, a cut goes to Cuts, and Restore gives it back its place`, async ({ page }) => {
    await openRun(page, language)
    await drag(page, rowOf(table(page), night), rowOf(table(page), oven), false)
    const moved = [intro, night, oven, costs, tease, read, branch, question, outro]
    await expect.poll(() => titles(table(page))).toEqual(moved)
    await toggle(page).click()
    await expect(headings(page)).toContainText(moved)
    await page.keyboard.press('ControlOrMeta+z')
    await expect(headings(page)).toContainText([...w.parts])
    await toggle(page).click()

    // What goes first is put in order the same way, and the page stays as it is.
    await drag(page, rowOf(first(page), branch), rowOf(first(page), question), false)
    await expect.poll(() => titles(first(page))).toEqual([branch, question])
    expect(await titles(table(page))).toEqual([...w.parts])
    await page.keyboard.press('ControlOrMeta+z')
    await expect.poll(() => titles(first(page))).toEqual([question, branch])

    // The payoff goes, and the tease that waits for it says so.
    await first(page).getByRole('button', { name: `Cut “${branch}”` }).click()
    await expect(rowOf(table(page), branch)).toHaveCount(0)
    await expect(rowOf(table(page), tease)).toContainText('Payoff cut')
    await shot(page, `${language}-a-payoff-cut`)
    await page.keyboard.press('ControlOrMeta+s')
    await expect(status(page)).toContainText('Saved')
    await treeRow(page, 'Cuts').click()
    const cut = page.locator('.ed-cuts-item').filter({ hasText: branch })
    await expect(cut).toContainText(w.line)
    await cut.getByRole('button', { name: 'Restore', exact: true }).click()
    await treeRow(page, w.episode).click()
    if (!(await table(page).isVisible())) await toggle(page).click()
    await expect.poll(() => titles(table(page))).toEqual([...w.parts])
    await expect.poll(() => titles(first(page))).toEqual([question, branch])
    await expect(rowOf(table(page), tease)).not.toContainText('Payoff cut')
  })

  test(`${language}: a break and a sponsor's read stay, and a part's place is chosen in the Inspector`, async ({ page }) => {
    await openRun(page, language)
    for (const title of [tease, read]) {
      const row = rowOf(table(page), title)
      await expect(row.getByRole('img', { name: 'Stays' })).toBeVisible()
      await row.click({ button: 'right', position: { x: 20, y: 20 } })
      await expect(page.getByRole('menuitem', { name: 'Move up' })).toBeVisible()
      await expect(page.getByRole('menuitem', { name: 'Cut', exact: true })).toHaveCount(0)
      await page.keyboard.press('Escape')
      await expect(card(page)).toContainText(title)
      await expect(ifLong(page)).toHaveCount(0)
      await expect(card(page).locator('.ed-insp-row').filter({ hasText: 'If it runs long' })).toContainText('Stays')
    }
    await rowOf(table(page), tease).getByRole('img', { name: 'Stays' }).hover()
    await expect(page.getByRole('tooltip', { name: 'Stays' }).or(page.locator('.w-tooltip', { hasText: 'Stays' })).first()).toBeVisible()
    await rowOf(table(page), costs).click({ position: { x: 20, y: 20 } })
    await expect(ifLong(page).locator('option')).toHaveText(['Stays', 'Cut 1st', 'Cut 2nd', 'Cut 3rd'])
    await ifLong(page).selectOption('Cut 2nd')
    await expect.poll(() => titles(first(page))).toEqual([question, costs, branch])
    await ifLong(page).selectOption('Stays')
    await expect.poll(() => titles(first(page))).toEqual([question, branch])
    // Cut from the row's own menu.
    await rowOf(table(page), night).click({ button: 'right', position: { x: 20, y: 20 } })
    await shot(page, `${language}-a-rows-menu`)
    await page.getByRole('menuitem', { name: 'Cut', exact: true }).click()
    await expect(rowOf(table(page), night)).toHaveCount(0)
  })

  test(`${language}: with no target there is no time to start by and nothing is over`, async ({ page }) => {
    await openRun(page, language, { target: undefined, promises: [{ id: 'open', setupSectionId: 'run-3', setupText: 'x', createdAt: '2026-12-20T09:00:00.000Z' }] })
    await expect(facts(page)).toHaveText(/^Planned end \d+:\d\d$/)
    await expect(table(page).getByRole('columnheader')).toHaveText(['Starts', 'Part', 'Said', 'Length'])
    // Nobody has paid the tease off.
    await expect(rowOf(table(page), tease)).toContainText('No payoff')
    await rowOf(table(page), question).click({ position: { x: 20, y: 20 } })
    await ifLong(page).selectOption('Stays')
    await rowOf(table(page), branch).click({ position: { x: 20, y: 20 } })
    await ifLong(page).selectOption('Stays')
    await expect(first(page)).toHaveCount(0)
    await expect(view(page)).toContainText('No parts yet.')
    await shot(page, `${language}-no-target`)
  })

  test(`${language}: by the keyboard alone`, async ({ page }) => {
    await writeShow(page, language, () => runDocuments(language))
    await page.getByText(SHOW[language].show, { exact: true }).first().click()
    await openEpisode(page, w.episode)
    await page.getByRole('menuitem', { name: 'View', exact: true }).focus()
    await page.keyboard.press('Enter')
    const item = page.getByRole('menu', { name: 'View' }).getByRole('menuitemcheckbox', { name: 'Run of show' })
    for (let step = 0; step < 40 && !(await item.evaluate((row) => row === document.activeElement)); step += 1) await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    // It opens on a row, with no press.
    const row = (title: string) => rowOf(table(page), title)
    await expect(table(page).locator('tr:focus')).toHaveCount(1)
    await page.keyboard.press('Home')
    await expect(row(intro)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(row(oven)).toBeFocused()
    await expect(card(page)).toContainText(oven)
    await page.keyboard.press('Alt+ArrowDown')
    await expect.poll(() => titles(table(page))).toEqual([intro, costs, oven, tease, read, night, branch, question, outro])
    await expect(row(oven)).toBeFocused()
    await expect(view(page).locator('[aria-live]')).toHaveText(`“${oven}”, 3 of 9`)
    await page.keyboard.press('Alt+ArrowUp')
    await expect.poll(() => titles(table(page))).toEqual([...w.parts])
    // Its length.
    await page.keyboard.press('Tab')
    await expect(lengthOf(page, oven)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(table(page).getByRole('textbox')).toBeFocused()
    await page.keyboard.type('4')
    await page.keyboard.press('Enter')
    await expect(lengthOf(page, oven)).toHaveText('4:00')
    await expect(lengthOf(page, oven)).toBeFocused()
    // What goes first: moved, then cut.
    await page.keyboard.press('Tab')
    await expect(rowOf(first(page), question)).toBeFocused()
    await page.keyboard.press('Alt+ArrowDown')
    await expect.poll(() => titles(first(page))).toEqual([branch, question])
    await page.keyboard.press('Tab')
    await expect(first(page).getByRole('button', { name: `Cut “${question}”` })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(row(question)).toHaveCount(0)
    await expect(rowOf(first(page), branch)).toBeFocused()
    await page.keyboard.press('Enter')
    // Return goes to its words.
    await expect(view(page)).toHaveCount(0)
    await expect(page.locator('.ProseMirror')).toBeVisible()
  })

  test(`${language}: one drags while the other types, and nobody's words are lost`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [ana, basma] = [server.person('ana'), server.person('basma')]
    const id = await shared(server, ana, basma, 'editor', language)
    const [writer, mover] = [await openShared(browser, server, ana, id, language), await openShared(browser, server, basma, id, language)]
    await toggle(mover).click()
    await expect(table(mover)).toBeVisible()
    await writer.locator('.ProseMirror .pc-section').nth(5).locator('.pc-para').first().click()
    await writer.keyboard.press('ControlOrMeta+ArrowDown')
    await writer.locator('.ProseMirror .pc-section').nth(5).locator('.pc-para').first().click()
    const typed = Array.from({ length: 24 }, (_, at) => `w${at}`)
    const typing = (async () => {
      for (const word of typed) await writer.keyboard.type(`${word} `, { delay: 25 })
    })()
    await mover.waitForTimeout(250)
    await drag(mover, rowOf(table(mover), night), rowOf(table(mover), oven), false)
    await lengthOf(mover, night).click()
    await mover.keyboard.type('5')
    await mover.keyboard.press('Enter')
    await typing
    const order = [intro, night, oven, costs, tease, read, branch, question, outro]
    await expect.poll(() => titles(table(mover))).toEqual(order)
    await expect(headings(writer)).toContainText(order)
    for (const word of typed) await expect(writer.locator('.ProseMirror')).toContainText(word)
    await toggle(writer).click()
    await expect.poll(() => titles(table(writer))).toEqual(order)
    await expect(lengthOf(writer, night)).toHaveText('5:00')
    expect(await facts(writer).innerText()).toBe(await facts(mover).innerText())
    await toggle(mover).click()
    for (const word of typed) await expect(mover.locator('.ProseMirror')).toContainText(word)
    await writer.context().close()
    await mover.context().close()
  })

  for (const role of ['viewer', 'commenter'] as const)
    test(`${language}: a ${role} reads it all, and nothing in it can be changed`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [ana, basma] = [server.person('ana'), server.person('basma')]
      const id = await shared(server, ana, basma, role, language)
      const page = await openShared(browser, server, basma, id, language)
      await toggle(page).click()
      await expect(table(page)).toBeVisible()
      expect(await titles(table(page))).toEqual([...w.parts])
      expect(await titles(first(page))).toEqual([question, branch])
      const why = role === 'viewer' ? /view/i : /comment/i
      for (const control of [lengthOf(page, oven), first(page).getByRole('button', { name: `Cut “${question}”` })]) {
        await expect(control).toHaveAttribute('aria-disabled', 'true')
        await control.click({ force: true })
      }
      await expect(table(page).getByRole('textbox')).toHaveCount(0)
      await rowOf(table(page), oven).click({ button: 'right', position: { x: 20, y: 20 } })
      await expect(page.getByRole('menuitem', { name: 'Open', exact: true })).not.toHaveAttribute('aria-disabled', 'true')
      for (const name of ['Move down', 'Cut']) {
        const row = page.getByRole('menuitem', { name: new RegExp(`^${name}`) })
        await expect(row).toHaveAttribute('aria-disabled', 'true')
        await row.hover()
        await expect(page.getByRole('tooltip').filter({ hasText: why })).toBeVisible()
        // The reason lies over the rows beneath it while the pointer is on this one.
        await page.mouse.move(4, 4)
        await expect(page.getByRole('tooltip')).toHaveCount(0)
      }
      await shot(page, `${language}-a-${role}`)
      await page.keyboard.press('Escape')
      await expect(ifLong(page)).toHaveAttribute('aria-disabled', 'true')
      await drag(page, rowOf(table(page), night), rowOf(table(page), oven), false)
      await rowOf(table(page), oven).focus()
      await page.keyboard.press('Alt+ArrowDown')
      expect(await titles(table(page))).toEqual([...w.parts])
      await page.context().close()
    })

  test(`${language}: forty parts scroll and drag smoothly`, async ({ page }) => {
    await openRun(page, language, forty(language))
    await expect(table(page).locator('tbody tr')).toHaveCount(40)
    const frames = () =>
      page.evaluate(() => {
        const at: number[] = []
        const each = (now: number) => {
          at.push(now)
          ;(window as unknown as { watch: number }).watch = requestAnimationFrame(each)
        }
        ;(window as unknown as { watch: number }).watch = requestAnimationFrame(each)
        ;(window as unknown as { at: number[] }).at = at
      })
    const slow = () =>
      page.evaluate(() => {
        cancelAnimationFrame((window as unknown as { watch: number }).watch)
        const at = (window as unknown as { at: number[] }).at
        return at.slice(1).map((now, index) => now - at[index]!).sort((a, b) => a - b)
      })
    await page.mouse.move(700, 500)
    await frames()
    for (let step = 0; step < 20; step += 1) await page.mouse.wheel(0, 80)
    const scrolling = await slow()
    await page.locator('.ed-ms-scroll').evaluate((scroller) => (scroller.scrollTop = 0))
    const rows = table(page).locator('tbody tr')
    const [a, b] = [(await rows.nth(1).boundingBox())!, (await rows.nth(9).boundingBox())!]
    await frames()
    await page.mouse.move(a.x + 60, a.y + a.height / 2)
    await page.mouse.down()
    for (let step = 1; step <= 30; step += 1) await page.mouse.move(a.x + 60, a.y + ((b.y - a.y) * step) / 30 + b.height - 6)
    const dragging = await slow()
    await shot(page, `${language}-a-row-carried`)
    await page.mouse.up()
    await expect.poll(async () => (await titles(table(page)))[9]).toBe(`${RUN[language].parts[2]} 2`)
    for (const [what, gaps] of [['scrolling', scrolling], ['dragging', dragging]] as const) {
      test.info().annotations.push({ type: `${what}, ms a frame`, description: `median ${gaps[Math.floor(gaps.length / 2)]?.toFixed(1)}, slowest ${gaps.at(-1)?.toFixed(1)}` })
      expect(gaps[Math.floor(gaps.length / 2)]!).toBeLessThan(40)
    }
  })
}

test('it is where an episode is: greyed on the show’s pages, and a video has none', async ({ page }) => {
  await openRun(page, 'en')
  const fetched: string[] = []
  page.on('request', (request) => void (/RunOfShow|runOfShow/.test(request.url()) && fetched.push(request.url())))
  await treeRow(page, 'Episode template').click()
  await expect(view(page)).toHaveCount(0)
  await expect(headings(page).first()).toBeVisible()
  await expect(toggle(page)).toHaveAttribute('aria-disabled', 'true')
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  const row = page.getByRole('menu', { name: 'View' }).getByRole('menuitemcheckbox', { name: /^Run of show/ })
  await expect(row).toHaveAttribute('aria-disabled', 'true')
  await row.hover()
  await expect(page.getByText('This format has no run of show.').first()).toBeVisible()
  await page.keyboard.press('Escape')
  // Picking a page in the tree always shows its writing, as with the Outline; there the run is a press away.
  await treeRow(page, RUN.en.episode).click()
  await expect(headings(page).first()).toContainText(RUN.en.parts[0])
  await toggle(page).click()
  await expect(table(page)).toBeVisible()
  fetched.length = 0
  await newProject(page)
  await page.waitForTimeout(400)
  await expect(toggle(page)).toHaveCount(0)
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await expect(page.getByRole('menu', { name: 'View' }).getByText('Run of show')).toHaveCount(0)
  expect(fetched).toEqual([])
})

async function shared(server: ShareStandIn, owner: StandInPerson, other: StandInPerson, role: 'viewer' | 'commenter' | 'editor', language: ShowLanguage): Promise<string> {
  const id = await server.createProject(owner, buildProjectSeed({ project: showProject(language), documents: runDocuments(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, owner, other, role)
  return id
}
async function openShared(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: ShowLanguage): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await openEpisode(page, RUN[language].episode)
  return page
}
