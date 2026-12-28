/**
 * A COMIC'S JOKES (ADR 0262 SU-1), by jobs 16 and 17 of the design
 * (`docs/studio/reference/people-with-no-fixed-way-2026-12-27.md` §1), at the desk.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'
import { openLibrary } from './library'
import { caretAfter, errorsOf, notesKept, pageOf, shot, typeLines } from './notebookSeed'
import { COMICS, expectTold, JOKE, jokesKept, lineOnPage, save, select, stepsOf, typeWords, type Comic } from './standUpSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const menu = async (page: Page, ...names: string[]) => {
  await page.getByRole('menubar').first().getByRole('menuitem', { name: names[0]!, exact: true }).click()
  for (const name of names.slice(1)) await page.getByRole('menuitem', { name, exact: true }).click()
}
const card = (page: Page) => page.getByRole('region', { name: 'Takes of a line' })

async function written(page: Page, comic: Comic): Promise<void> {
  await newProject(page, 'Stand-up')
  await expect(pageOf(page)).toBeFocused()
  await typeLines(page, JOKE[comic].lines)
}

for (const comic of COMICS) {
  const w = JOKE[comic]
  test(`${comic}: another ending is kept, the page has the one she tells, and the arrows go through them`, async ({ page }) => {
    const errors = errorsOf(page)
    await written(page, comic)
    await select(page, w.told)
    await menu(page, 'Insert', 'Add take of the selection')
    await expectTold(page, w.told, 'Take 2 of 2')
    // The new take is selected, so the other ending is typed over it.
    await typeWords(page, w.kept)
    await expectTold(page, w.kept, 'Take 2 of 2')
    await stepsOf(page).getByRole('button', { name: 'Previous take' }).click()
    await expectTold(page, w.told, 'Take 1 of 2')
    await select(page, w.told)
    await card(page).getByRole('button', { name: 'Add take' }).click()
    await typeWords(page, w.third)
    await expect(stepsOf(page)).toHaveText(/of 3$/)
    await expect(card(page).getByRole('listitem')).toHaveCount(3)
    await expect(card(page).getByRole('button', { pressed: true })).toHaveText(w.third)
    await shot(page, `${comic}-takes`)
    expect(await violations(page)).toEqual([])
    await card(page).getByRole('button', { name: w.kept }).click()
    await expect(lineOnPage(page)).toHaveText(w.kept)
    // With the caret in the line and nothing selected, it is the line's next take.
    await caretAfter(lineOnPage(page))
    await card(page).getByRole('button', { name: 'Add take' }).click()
    await expect(stepsOf(page)).toHaveText('Take 4 of 4')
    await page.keyboard.press('ControlOrMeta+z')
    await expect(lineOnPage(page)).toHaveText(w.kept)
    // One Undo takes one act back, and typing goes on where the line ends.
    await page.keyboard.press('ControlOrMeta+z')
    await expect(lineOnPage(page)).toHaveText(w.third)
    await save(page)
    await expect.poll(async () => (await jokesKept(page))?.sections?.[0]?.body).toContain(w.third)
    await page.reload()
    await expect(lineOnPage(page)).toHaveText(w.third)
    await expect(card(page).getByRole('listitem')).toHaveCount(3)
    expect(errors).toEqual([])
  })
}

test('the words round a line change, it is cut, moved to another joke, put back and deleted, and nothing is lost', async ({ page }) => {
  const w = JOKE.en
  const errors = errorsOf(page)
  await written(page, 'en')
  await select(page, w.told)
  await menu(page, 'Insert', 'Add take of the selection')
  await typeWords(page, w.kept)
  // Before it, inside it and after it.
  await caretAfter(pageOf(page).locator('p').first())
  await page.keyboard.type(' Again.')
  await expectTold(page, w.kept, 'Take 2 of 2')
  await caretAfter(pageOf(page).locator('p').nth(1))
  await page.keyboard.type(' Always.')
  await expect(pageOf(page).locator('p').nth(1)).toHaveText(`She says: you see? ${w.kept} Always.`)
  await select(page, 'wants')
  await page.keyboard.type('needs')
  await expect(lineOnPage(page).first()).toContainText('Even the wifi needs to see you.')
  const told = (await lineOnPage(page).innerText()).trim()
  await expect(card(page).getByRole('button', { pressed: true })).toHaveText(told)

  // Undo takes back what was done in one go.
  await page.waitForTimeout(700)
  // Her words deleted, its place is kept for others.
  await select(page, told)
  await page.keyboard.press('Backspace')
  await expect(stepsOf(page)).toHaveText('Take 2 of 2')
  await expect(pageOf(page).locator('.lt-empty')).toHaveCount(1)
  await page.keyboard.press('ControlOrMeta+z')
  await expectTold(page, told, 'Take 2 of 2')

  // Cut: the writer is told, and the takes stand with the joke until she puts one back.
  await select(page, `She says: you see? ${told}`)
  await page.keyboard.press('Backspace')
  await expect(page.getByText('The line you cut has 2 takes. They stay with the joke.')).toBeVisible()
  await expect(lineOnPage(page)).toHaveCount(0)
  await expect(card(page)).toContainText('Not on the page')
  await shot(page, 'cut')
  await card(page).getByRole('button', { name: 'Put back' }).click()
  await expectTold(page, told, 'Take 2 of 2')

  // Cut and pasted into another joke, its takes go with it.
  await menu(page, 'File', 'New joke')
  await page.keyboard.type('The second joke is short.')
  await select(page, told)
  await page.keyboard.press('ControlOrMeta+x')
  await caretAfter(pageOf(page).locator('p').filter({ hasText: 'The second joke' }))
  await page.keyboard.type(' ')
  await page.keyboard.press('ControlOrMeta+v')
  await expect(pageOf(page).locator('p').filter({ hasText: 'The second joke' }).locator('.lt-line')).toHaveText(told)
  await expect(stepsOf(page)).toHaveText('Take 2 of 2')
  await expect(page.locator('.ed-statusbar')).toContainText('2 jokes')

  // One deleted, and Undo in the word about it.
  await card(page).getByRole('button', { name: 'Delete take' }).first().click()
  await expect(stepsOf(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
  await expect(stepsOf(page)).toHaveText('Take 2 of 2')
  expect(errors).toEqual([])
})

test('a joke with no name is listed by its first words, and New joke is where the last one ends', async ({ page }) => {
  await written(page, 'ar')
  const tree = page.getByRole('tree')
  await expect(tree).toContainText('أمي كل ما يقطع النت')
  await menu(page, 'File', 'New joke')
  await typeWords(page, 'واحد جديد.')
  // An empty one at the end is the next one.
  await menu(page, 'File', 'New joke')
  await menu(page, 'File', 'New joke')
  await typeWords(page, 'الثالث.')
  await expect(page.locator('.ed-statusbar')).toContainText('3 jokes')
  await expect(pageOf(page).getByRole('button', { name: 'Add joke' }).or(page.getByRole('button', { name: 'Add joke', exact: true }))).toBeVisible()
  await expect(page.getByRole('button', { name: 'Hand off' })).toHaveCount(0)
  await shot(page, 'ar-three')
})

for (const comic of COMICS)
  test(`${comic}: a note of the Notebook's is a joke, in a new project and then in the one there is, and Undo brings it back`, async ({ page }) => {
    const w = JOKE[comic]
    const errors = errorsOf(page)
    await openLibrary(page)
    await page.getByRole('button', { name: /^Notebook/ }).click()
    await page.getByRole('button', { name: 'New note' }).first().click()
    await typeLines(page, w.lines)
    await page.getByRole('menuitem', { name: 'Turn into' }).click()
    await shot(page, `${comic}-turn-into`, ['paper'])
    await page.getByRole('menuitem', { name: 'Joke', exact: true }).click()
    await expect(page.getByText(/^Moved to .?Stand-up.?$/)).toBeVisible()
    await expect.poll(async () => (await jokesKept(page))?.sections?.map(({ body }) => body.split(/\n+/))).toEqual([[...w.lines]])
    expect(await notesKept(page)).toEqual([])
    await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
    await expect.poll(async () => (await notesKept(page)).length).toBe(1)
    await expect.poll(async () => (await jokesKept(page)) === undefined).toBe(true)
    await expect(pageOf(page)).toContainText(w.lines[2])
    // Again, and a second note: the page there is has both.
    for (const words of [null, w.kept]) {
      if (words) {
        await page.getByRole('button', { name: /Library/ }).first().click()
        await page.getByRole('button', { name: /^Notebook/ }).click()
        await page.getByRole('button', { name: 'New note' }).first().click()
        await typeWords(page, words)
      }
      await page.getByRole('menuitem', { name: 'Turn into' }).click()
      await page.getByRole('menuitem', { name: 'Joke', exact: true }).click()
      await expect(page.getByText(/^Moved to .?Stand-up.?$/)).toBeVisible()
    }
    await expect.poll(async () => (await jokesKept(page))?.sections?.map(({ body }) => body.split(/\n+/))).toEqual([[...w.lines], [w.kept]])
    expect(errors).toEqual([])
  })
