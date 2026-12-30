/**
 * A COUNT AT THE DESK (ADR 0261): a list pasted, a copied page, a table and a feed; what does not
 * belong taken out and put back; a hundred answered by the keyboard and the mouse; left in the middle
 * and gone back to; and what it came to. The phone's checks are `phone-count.spec.ts`, two people's
 * `countShared.spec.ts`.
 */
import { resolve } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { answer, bringIn, copiedPage, COUNT, example, LANGUAGES, newCount, paste, says, shot, storedCount } from './countSeed'
import { newProject } from './helpers'
import { openLibrary } from './library'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const SAMPLES = resolve(process.cwd(), '../../docs/studio/reference/two-instruments-design-2026-12-27/trial/samples')

const violations = async (page: Page, of = '.count') =>
  (await new AxeBuilder({ page }).include(of).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)

for (const language of LANGUAGES) {
  const w = COUNT[language]

  test(`${language}: a copied page of a hundred, counted, left in the middle, and gone back to`, async ({ page }) => {
    test.setTimeout(120_000)
    await newCount(page, language)
    await shot(page, `${language}-1-first-page`)
    expect(await violations(page)).toEqual([])
    await expect(page.locator('.count')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr')
    const start = page.getByRole('button', { name: w.start, exact: true })
    await expect(start).toHaveAttribute('aria-disabled', 'true')

    // The page's own lines are left out, and its formatting brings no code in.
    await page.getByRole('textbox', { name: w.ask }).fill(w.question)
    await paste(page.getByRole('textbox', { name: w.paste }), `${copiedPage(w)}\n<img src=x onerror="window.hurt=1"> is one line of eight words here`, '<img src=x onerror="window.hurt=1"><script>window.hurt=1</script>')
    await expect(page.locator('.count-line')).toHaveCount(101)
    await expect(page.locator('.count-line').last()).toContainText('<img src=x')
    expect(await page.evaluate(() => 'hurt' in window)).toBe(false)
    await expect(page.locator('.count img')).toHaveCount(0)
    await page.getByRole('textbox', { name: w.name }).fill(w.pile)
    await shot(page, `${language}-2-list`)
    expect(await violations(page)).toEqual([])

    // A word taken out, one of its lines put back.
    await page.getByRole('button', { name: w.takeOut }).click()
    await page.getByRole('searchbox').fill(w.find)
    await expect(page.locator('.count-line')).toHaveCount(20)
    await shot(page, `${language}-3-take-out`)
    await page.locator('.count-find').getByRole('button').last().click()
    await expect(page.locator('.count-line')).toHaveCount(81)
    const out = page.locator('.count-foot [aria-pressed]')
    await out.click()
    await expect(page.locator('.count-line')).toHaveCount(320)
    await page.locator('.count-line', { hasText: w.adverts[4]! }).getByRole('button', { name: w.put }).click()
    await shot(page, `${language}-4-left-out`)
    await out.click()
    await expect(page.locator('.count-line')).toHaveCount(82)
    await expect(page.locator('.count-line').nth(4)).toContainText(w.adverts[4]!)

    await start.click()
    await expect(example(page)).toHaveText(w.adverts[0]!)
    // The arrow to the side its button is on, the letters, and the buttons.
    await page.keyboard.press(language === 'ar' ? 'ArrowRight' : 'ArrowLeft')
    await expect(example(page)).toHaveText(w.adverts[1]!)
    if (language === 'en') await page.keyboard.press('y')
    else await page.evaluate(() => void document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ن', bubbles: true, cancelable: true })))
    await answer(page, w.no).click()
    await expect(page.locator('.count-figure')).toContainText('1')
    await page.keyboard.press('ArrowDown')
    // Back takes back the last press, and the studio's own Undo the one before it.
    await page.keyboard.press('ArrowUp')
    await expect(example(page)).toHaveText(w.adverts[3]!)
    await expect(answer(page, w.out)).not.toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ControlOrMeta+z')
    await expect(example(page)).toHaveText(w.adverts[3]!)
    await shot(page, `${language}-5-counting`)
    expect(await violations(page)).toEqual([])
    await answer(page, w.no).click()

    // Saved, left, and gone back to: the first with no answer is there.
    await page.keyboard.press('ControlOrMeta+s')
    await expect.poll(async () => (await storedCount(page))?.counted?.filter((one) => one.answer).length).toBe(4)
    expect((await storedCount(page))!.counted!.length).toBe(82)
    await openLibrary(page)
    await page.locator('.project-card .project-open').click()
    const next = await example(page).textContent()
    expect(next).toBe(w.adverts[4])

    // A mark of the pile goes to its example, whose answer shows and can be another.
    const pile = page.getByRole('slider', { name: w.pile })
    await pile.focus()
    await page.keyboard.press('Home')
    await expect(example(page)).toHaveText(w.adverts[0]!)
    await expect(answer(page, w.no)).toHaveAttribute('aria-pressed', 'true')
    await answer(page, w.no).click()
    await expect(example(page)).toHaveText(next!)

    for (let left = await page.evaluate(() => document.querySelectorAll('.count-pile i:not([data-is])').length); left > 0; left -= 1) {
      const words = await example(page).textContent()
      const at = w.adverts.indexOf(words as never)
      await page.keyboard.press(at < 0 ? 'Delete' : says(at) ? 'y' : 'n')
    }
    await expect(page.locator('.count-end__yes')).toBeVisible()
    const came = (await storedAnswers(page)).filter((one) => one === 'yes').length
    await expect(page.locator('.count-end__yes')).toHaveText(String(came))
    await expect(page.locator('.count-end__of')).toContainText('81')
    await expect(page.locator('.count-line')).toHaveCount(came)
    await shot(page, `${language}-6-end`)
    expect(await violations(page)).toEqual([])
    await page.locator('.count-line').first().getByRole('button').click()
    await expect(answer(page, w.yes)).toHaveAttribute('aria-pressed', 'true')
  })
}

const storedAnswers = async (page: Page) => {
  await page.keyboard.press('ControlOrMeta+s')
  await expect.poll(async () => (await storedCount(page))?.counted?.some((one) => !one.answer)).toBe(false)
  return (await storedCount(page))!.counted!.map((one) => one.answer)
}

test('a table, a feed, and a file with no list in it', async ({ page }) => {
  await newCount(page, 'ar')
  const choose = async (file: string | { name: string; mimeType: string; buffer: Buffer }) => {
    const opened = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: COUNT.ar.file }).click()
    await (await opened).setFiles(file)
  }
  await choose(`${SAMPLES}/menus-ar.csv`)
  await expect(page.locator('.count-line')).toHaveCount(4)
  await expect(page.getByRole('textbox', { name: COUNT.ar.name })).toHaveValue('menus-ar')
  await choose(`${SAMPLES}/headlines.rss`)
  await expect(page.locator('.count-line')).toHaveCount(6)
  await choose({ name: 'photo.txt', mimeType: 'text/plain', buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 1]) })
  await expect(page.getByText('No list in that.')).toBeVisible()
  // What the studio says stands over the row of buttons and covers none of it.
  const [notice, foot] = await Promise.all(['.toast', '.count-foot'].map((of) => page.locator(of).last().boundingBox()))
  expect(notice!.y + notice!.height).toBeLessThanOrEqual(foot!.y)
  await expect(page.locator('.count-line')).toHaveCount(6)
  await paste(page.getByRole('textbox', { name: COUNT.ar.paste }), [...Array(400).keys()].map((n) => `سطر من القائمة رقمه ${n}`).join('\n'))
  await expect(page.getByText(/so 106 were not added/)).toBeVisible()
  await expect(page.getByRole('textbox', { name: COUNT.ar.paste })).toHaveCount(0)
})

/** The count as the studio shows it: how many say yes, and of how many. */
const figure = (page: Page) => page.locator('.count-figure')
const menu = async (page: Page, name: string, item: RegExp) => {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
/** The tab gone with no warning, as when the phone or the browser stops it, and the project opened again. */
const goneAndBack = async (page: Page) => {
  const context = page.context()
  await page.close()
  const again = await context.newPage()
  again.setDefaultTimeout(15_000)
  await openLibrary(again)
  await again.locator('.project-card .project-open').click()
  await again.getByRole('button', { name: 'Restore', exact: true }).click()
  return again
}

test('the tab gone before a save, in the middle of pressing and after it: the presses come back', async ({ page }) => {
  const w = COUNT.en
  await newCount(page, 'en')
  await bringIn(page, 'en')
  await page.keyboard.press('ControlOrMeta+s')
  await page.getByRole('button', { name: w.start, exact: true }).click()
  // Fifty with never a pause long enough to wait for, about six seconds of them.
  const press = async (on: Page, n: number) => {
    await answer(on, says(n) ? w.yes : w.no).click()
    await on.waitForTimeout(90)
  }
  for (let n = 0; n < 50; n += 1) await press(page, n)
  const midway = await goneAndBack(page)
  const at = w.adverts.indexOf((await example(midway).textContent()) as never)
  expect(at).toBeGreaterThanOrEqual(15)
  for (let n = at; n < 80; n += 1) await press(midway, n)
  await midway.waitForTimeout(1500)
  const again = await goneAndBack(midway)
  await expect(example(again)).toHaveText(w.adverts[80]!)
  await expect(figure(again)).toHaveText(/27\s*of 80/)
})

test('a count beside a video: its own document, in a file and back, a duplicate, and a version restored', async ({ page, browser, baseURL }, info) => {
  test.setTimeout(120_000)
  const w = COUNT.ar
  page.setDefaultTimeout(15_000)
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
  })
  await openLibrary(page)
  await newProject(page)
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Add document/ }).first().click()
  await page.getByRole('menuitem', { name: 'Add a Count' }).click()
  await expect(page.locator('.count')).toBeVisible()
  await bringIn(page, 'ar')
  await page.getByRole('button', { name: w.start, exact: true }).click()
  for (let n = 0; n < 4; n += 1) await answer(page, says(n) ? w.yes : w.no).click()
  await page.keyboard.press('ControlOrMeta+s')
  await expect.poll(async () => (await storedCount(page))?.counted?.filter((one) => one.answer).length).toBe(4)
  await shot(page, 'beside-a-video')
  // What acts on a page of writing is greyed on it.
  for (const [name, offered] of [['Insert', []], ['Markers', []], ['Edit', ['Undo', 'Find in project', 'Search all your writing', 'Park a worry']]] as const) {
    await page.getByRole('menuitem', { name, exact: true }).click()
    const rows = await page.getByRole('menu', { name }).getByRole('menuitem').evaluateAll((all) => all.filter((row) => row.getAttribute('aria-disabled') !== 'true').map((row) => row.textContent?.replace(/[⌘⌥⇧⌃].*|Ctrl.*/, '')))
    expect(rows, name).toEqual(offered)
    await page.keyboard.press('Escape')
  }
  // The script is one press away, and the count is as it was on the way back.
  const tree = page.getByRole('tree', { name: 'Project' })
  await tree.getByRole('treeitem', { name: /^Script/ }).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await tree.getByRole('treeitem', { name: w.question }).click()
  await expect(example(page)).toHaveText(w.adverts[4]!)

  const kept = async (on: Page) => (await storedCount(on))!.counted!.map(({ text, answer: said }) => [text, said])
  const was = await kept(page)
  const download = page.waitForEvent('download')
  await menu(page, 'File', /Download a copy/)
  const file = info.outputPath('project.ktb')
  await (await download).saveAs(file)
  const elsewhere = await browser.newContext({ baseURL: baseURL! })
  const fresh = await elsewhere.newPage()
  await fresh.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })
  await openLibrary(fresh)
  await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
  const input = fresh.locator('input[type="file"][accept=".ktb"]')
  await input.waitFor({ state: 'attached' })
  await input.setInputFiles(file)
  await expect(fresh.getByText(/Imported 2 documents/)).toBeVisible()
  expect(await kept(fresh)).toEqual(was)
  await elsewhere.close()

  // Four more, then the version of before them.
  for (let n = 4; n < 8; n += 1) await answer(page, says(n) ? w.yes : w.no).click()
  await page.keyboard.press('ControlOrMeta+s')
  await expect.poll(async () => (await storedCount(page))?.counted?.filter((one) => one.answer).length).toBe(8)
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Version history' }).click()
  await page.getByRole('menuitem', { name: 'See version history' }).click()
  const history = page.locator('aside[aria-label="Version history"]')
  // Each version is the count as it was, with no words of writing to count and no changes to show.
  const version = page.locator('.count-version')
  await expect(version.locator('.count-pile i[data-is]:not([data-is="out"])')).toHaveCount(8)
  await history.locator('.vh-pick').nth(1).click()
  await expect(version.locator('.count-pile i[data-is]:not([data-is="out"])')).toHaveCount(4)
  await expect(version.locator('.count-end__yes')).toHaveText(String([0, 1, 2, 3].filter(says).length))
  await expect(history).not.toContainText(/words|Show changes/)
  expect(await violations(page, '.count-version')).toEqual([])
  await shot(page, 'version')
  await page.locator('.vh-lens').getByRole('button', { name: 'Restore this version' }).click()
  await page.locator('.vh-lens').getByRole('button', { name: 'Restore', exact: true }).click()
  await expect(example(page)).toHaveText(w.adverts[4]!)

  // A duplicate of the project goes on from the same place, and its answers are its own.
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.locator('.ed-statusbar')).toContainText(/Saved/)
  await openLibrary(page)
  await page.locator('.project-card').hover()
  await page.getByRole('button', { name: /^More actions for/ }).press('Enter')
  await page.getByRole('menuitem', { name: 'Duplicate' }).click()
  await page.getByRole('dialog', { name: 'Duplicate project' }).getByRole('button', { name: 'Duplicate', exact: true }).click()
  await expect(page.locator('.project-card')).toHaveCount(2)
  await page.locator('.project-card', { hasText: /copy/i }).locator('.project-open').click()
  await page.getByRole('tree', { name: 'Project' }).getByRole('treeitem', { name: w.question }).click()
  await expect(example(page)).toHaveText(w.adverts[4]!)
})
