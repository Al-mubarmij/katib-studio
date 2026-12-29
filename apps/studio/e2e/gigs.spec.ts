/**
 * GIGS, AT THE DESK (ADR 0262 SU-3), by jobs 20 to 23 of the design
 * (`docs/studio/reference/people-with-no-fixed-way-2026-12-27.md` §1): the marks after a night, what came out
 * new going into the joke in the morning, what a room has heard, and a clip that is out.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { expectMark, gigDocument, gigsKept, NIGHT, press, sideOf, told } from './gigSeed'
import { errorsOf, pageOf, shot } from './notebookSeed'
import { ACT, actDocuments, nameOf, writeAct } from './setSeed'
import { COMICS, jokesKept, save, type Comic } from './standUpSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const violations = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const menu = async (page: Page, ...names: string[]) => {
  await page.getByRole('menubar').first().getByRole('menuitem', { name: names[0]!, exact: true }).click()
  for (const name of names.slice(1)) await page.getByRole('menuitem', { name, exact: true }).click()
}
const card = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const tree = (page: Page, words: string | RegExp) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: typeof words === 'string' ? new RegExp(`^${words}$`) : words }) }).first()
const names = (page: Page) => told(page).locator('.gg-name').allInnerTexts()
const setRow = (page: Page, name: string) => page.getByRole('grid', { name: 'Jokes in the set' }).locator('tr[data-reorder-row]').filter({ has: page.locator('.ep-title-line').getByText(name, { exact: true }) })
const toast = (page: Page) => page.locator('.toast-region')

async function open(page: Page, comic: Comic, documents = actDocuments(comic)) {
  await writeAct(page, comic, documents)
  await page.getByText(ACT[comic].project, { exact: true }).first().click()
  await expect(pageOf(page)).toBeVisible()
}
/** To a page of the project by its row in the tree, in the row it is under. */
async function to(page: Page, under: string, label: string | RegExp) {
  const node = tree(page, label)
  if ((await node.count()) === 0) await tree(page, under).locator('.pt-twisty-hit').click()
  await node.click()
}
const theDay = (day: string, long = false) => new Date(`${day}T00:00:00`).toLocaleDateString('en-US', long ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short', ...(day.startsWith(String(new Date().getFullYear())) ? {} : { year: 'numeric' }) })

for (const comic of COMICS)
  test(`${comic}: the last joke told, Done makes the gig, and each joke is marked and written under`, async ({ page }) => {
    const errors = errorsOf(page)
    const w = NIGHT[comic]
    const name = (at: number) => nameOf(comic, at)
    await open(page, comic, actDocuments(comic, [0, 1, 4]))
    await to(page, 'Sets', ACT[comic].set)
    const next = card(page, 'Next gig')
    await next.getByLabel('Place').fill(w.club)
    await card(page, 'Set').getByRole('button', { name: 'On stage' }).click()
    const stage = page.getByRole('dialog', { name: /^On stage/ })
    for (const at of [0, 1, 4]) {
      await expect(stage.locator('.is-next')).toHaveText(name(at))
      await page.keyboard.press(' ')
    }
    await stage.getByRole('button', { name: 'Done' }).click()
    await expect(stage).toHaveCount(0)
    await expect(page.locator('.gg-place')).toHaveValue(w.club)
    await expect.poll(() => names(page)).toEqual([0, 1, 4].map(name))
    await expect(card(page, 'Gig').getByLabel('Set')).toHaveValue('set')

    await press(page, name(0), 'Laugh')
    await press(page, name(1), 'No laugh')
    await press(page, name(4), 'Not told')
    await expectMark(page, name(1), 'No laugh')
    // Pressed again it is taken back.
    await press(page, name(4), 'Not told')
    await expectMark(page, name(4), null)
    await press(page, name(4), 'Not told')
    await page.getByRole('button', { name: `Write what was new in “${name(0)}”` }).click()
    await page.keyboard.insertText(w.found)
    await page.keyboard.press('Enter')
    await page.keyboard.insertText(w.more)
    await page.keyboard.press('Escape')
    await expect(told(page).getByRole('button', { name: w.more })).toBeVisible()
    await page.getByRole('button', { name: 'About the night' }).click()
    await page.keyboard.insertText(w.about)
    await page.keyboard.press('Escape')
    await shot(page, `${comic}-marked`)
    expect(await violations(page)).toEqual([])

    await save(page)
    await expect.poll(async () => (await gigsKept(page))[0]).toMatchObject({
      title: w.club,
      rows: [
        { of: 'joke-0', name: name(0), outcome: 'laugh', body: `${w.found}\n${w.more}` },
        { of: 'joke-1', name: name(1), outcome: 'no-laugh', body: '' },
        { of: 'joke-4', name: name(4), outcome: 'not-told', body: '' },
      ],
    })
    // The set is told somewhere else after this.
    await to(page, 'Sets', ACT[comic].set)
    await expect(next.getByLabel('Place')).toHaveValue('')
    expect(errors).toEqual([])
  })

for (const comic of COMICS)
  test(`${comic}: in the morning a new line goes onto the joke, in with a line’s takes, or becomes a joke, and comes back`, async ({ page }) => {
    const errors = errorsOf(page)
    const w = NIGHT[comic]
    const name = (at: number) => nameOf(comic, at)
    const night = gigDocument(comic, { id: 'gig', place: w.club, day: '2026-12-17', about: w.about, told: [[1, 'no-laugh', w.more], [0, 'laugh', `${w.found}\n${w.more}`], [2, 'laugh'], [4, 'not-told'], [7, 'laugh', w.more]] })
    await open(page, comic, [...actDocuments(comic), night])
    await to(page, 'Gigs', new RegExp(w.club))
    await expect(told(page)).toBeVisible()
    const row = told(page).getByRole('listitem').filter({ has: page.getByRole('heading', { name: name(0) }) }).first()
    if (comic !== 'mixed') expect(await sideOf(row.getByRole('button', { name: w.more }))).toBe(comic === 'ar' ? 'right' : 'left')
    await row.getByRole('button', { name: w.found }).click()
    await page.waitForTimeout(150)
    await shot(page, `${comic}-morning`)
    await page.getByRole('menuitem', { name: 'Add to the joke' }).click()
    await expect(row.getByRole('button', { name: 'Added to the joke' })).toBeVisible()
    await expect.poll(async () => (await jokesKept(page))?.sections?.[0]?.body).toBe(`${ACT[comic].jokes[0]![1]}\n\n${w.found}`)
    // One press of Undo, and the joke is as it was and the line may go again.
    await toast(page).getByRole('button', { name: 'Undo' }).click()
    await expect(row.getByRole('button', { name: 'Added to the joke' })).toHaveCount(0)
    await expect.poll(async () => (await jokesKept(page))?.sections?.[0]?.body).toBe(ACT[comic].jokes[0]![1])

    await row.getByRole('button', { name: w.found }).click()
    await page.getByRole('menuitem', { name: 'File as a take' }).click()
    await expect(row.getByRole('button', { name: 'Filed as a take' })).toBeVisible()
    await row.getByRole('button', { name: w.more }).click()
    await page.getByRole('menuitem', { name: 'New joke' }).click()
    await expect(row.getByRole('button', { name: 'Made a joke' })).toBeVisible()
    await expect.poll(async () => (await jokesKept(page))?.sections?.at(-1)?.body).toBe(w.more)
    await shot(page, `${comic}-filed`)
    expect(await violations(page)).toEqual([])

    // To where it went: the joke tells the line it told, with the new one beside it, and its gigs under them.
    await row.getByRole('button', { name: 'Filed as a take' }).click()
    await expect(pageOf(page).locator('.lt-line')).toHaveText(ACT[comic].jokes[0]![1])
    const takes = card(page, 'Takes of a line')
    await expect(takes).toContainText(w.found)
    await expect(card(page, 'Gigs')).toContainText(theDay('2026-12-17'))
    await expect(card(page, 'Gigs').getByRole('listitem')).toHaveText([new RegExp(`${w.club}.*Laugh$`, 's')])
    await page.waitForTimeout(1500)
    await shot(page, `${comic}-joke`)
    await card(page, 'Gigs').getByRole('button', { name: new RegExp(w.club) }).click()
    await expect(told(page)).toBeVisible()
    expect(errors).toEqual([])
  })

for (const comic of COMICS)
  test(`${comic}: a set for a room says which jokes it has heard, and when, and which are out`, async ({ page }) => {
    const errors = errorsOf(page)
    const w = NIGHT[comic]
    const name = (at: number) => nameOf(comic, at)
    const [jokes, set] = actDocuments(comic) as [ReturnType<typeof actDocuments>[number], ReturnType<typeof actDocuments>[number]]
    const out = { ...jokes, sections: jokes.sections.map((joke) => (joke.id === 'joke-3' ? { ...joke, publishedOn: '2026-11-02' } : joke)) }
    const nights = [
      gigDocument(comic, { id: 'gig-1', place: w.club, day: '2026-12-17', told: [[0, 'laugh'], [1, 'not-told'], [6, 'no-laugh']] }),
      gigDocument(comic, { id: 'gig-2', place: `  ${w.club.toLowerCase()} `, day: '2026-12-10', told: [[2]] }),
      gigDocument(comic, { id: 'gig-3', place: w.clubToo, day: '2026-11-26', told: [[4, 'laugh']] }),
      gigDocument(comic, { id: 'gig-4', place: w.other, day: '2026-12-03', told: [[3, 'laugh'], [0, 'laugh']] }),
    ]
    await open(page, comic, [out, set, ...nights])
    await to(page, 'Sets', ACT[comic].set)
    await expect(setRow(page, name(3))).toContainText(`published ${theDay('2026-11-02')}`)
    await expect(setRow(page, name(0))).not.toContainText('told here')
    await card(page, 'Next gig').getByLabel('Place').fill(w.club)
    await expect(setRow(page, name(0))).toContainText(`told here ${theDay('2026-12-17')}`)
    await expect(setRow(page, name(2))).toContainText(`told here ${theDay('2026-12-10')}`)
    // Not told there, told elsewhere, and told where the name is another until she says it is one.
    for (const at of [1, 3, 4]) await expect(setRow(page, name(at))).not.toContainText('told here')
    await expect(page.getByRole('list', { name: 'Jokes to add' }).getByRole('listitem').filter({ hasText: name(6) })).toContainText('told here')
    await expect(card(page, 'Next gig')).toContainText('Told here before')
    await shot(page, `${comic}-room`)
    expect(await violations(page)).toEqual([])

    // The two names are one room, on her word, and one Undo parts them.
    await to(page, 'Gigs', new RegExp(`· ${w.clubToo}$`))
    await expect(told(page)).toBeVisible()
    await expect(page.locator('.gg-place')).toHaveValue(w.clubToo)
    await card(page, 'Gig').getByRole('button', { name: 'Same place as…' }).click()
    await page.getByRole('menuitem', { name: w.club, exact: true }).click()
    await expect(page.locator('.gg-place')).toHaveValue(w.club)
    await save(page)
    await to(page, 'Sets', ACT[comic].set)
    await expect(setRow(page, name(4))).toContainText(`told here ${theDay('2026-11-26')}`)
    expect(errors).toEqual([])
  })

test('what a night keeps when the joke is renamed, cut or gone, and its take deleted', async ({ page }) => {
  const errors = errorsOf(page)
  const w = NIGHT.en
  const night = gigDocument('en', { id: 'gig', place: w.club, day: '2026-12-17', told: [[0, 'laugh', w.found], [1, 'laugh', w.more], [2, 'no-laugh']] })
  night.sections = [...night.sections, { id: 'gone', title: 'The lift', body: 'It never came.', standsFor: 'joke-99', outcome: 'laugh', 'tells:line-9': { take: 'take-9', words: 'We took the stairs.' } }]
  await open(page, 'en', [...actDocuments('en'), night])
  await tree(page, 'Purpose of visit').click()
  await expect(card(page, 'Gigs')).toBeVisible()
  await page.waitForTimeout(900)
  await tree(page, 'Purpose of visit').click({ button: 'right' })
  await page.getByRole('menuitem', { name: /^(Remove|Cut|Delete)/ }).first().click()
  await to(page, 'Gigs', new RegExp(w.club))
  await expect(told(page)).toBeVisible()
  await expect.poll(() => names(page)).toEqual(['The wifi', 'Purpose of visit', 'Two alarms', 'The lift'])
  // Cut or gone, its line can only be a joke of its own.
  await told(page).getByRole('button', { name: w.more }).click()
  await expect(page.getByRole('menuitem', { name: 'New joke' })).toBeVisible()
  await expect(page.getByRole('menuitem', { name: 'Add to the joke' })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await told(page).getByRole('heading', { name: 'The lift' }).click()
  await expect(card(page, 'Joke')).toContainText('Deleted joke')
  await expect(card(page, 'Joke')).toContainText('We took the stairs.')
  await shot(page, 'joke-gone')
  await told(page).getByRole('heading', { name: 'Purpose of visit' }).click()
  await expect(card(page, 'Joke')).toContainText('In Cuts')
  // A set chosen after the fact brings its jokes; what is written stays.
  await card(page, 'Gig').getByLabel('Set').selectOption({ label: ACT.en.set })
  await expect.poll(() => names(page)).toEqual(['The router again', 'Purpose of visit', 'The wifi', 'Two alarms', 'The gym', nameOf('en', 4), 'The lift'])
  await expect(told(page).getByRole('button', { name: w.found })).toBeVisible()
  // One that was not in the set, and one taken off.
  await card(page, 'Gig').getByRole('button', { name: 'Add joke' }).click()
  await page.getByRole('menuitem', { name: 'Goodbyes' }).click()
  await expect(told(page).getByRole('heading', { name: 'Goodbyes' })).toBeVisible()
  await told(page).getByRole('heading', { name: 'The gym' }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Remove from the gig' }).click()
  await expect(told(page).getByRole('heading', { name: 'The gym' })).toHaveCount(0)
  await page.keyboard.press('ControlOrMeta+z')
  await expect(told(page).getByRole('heading', { name: 'The gym' })).toHaveCount(1)
  expect(errors).toEqual([])
})

test('a gig with no stage and no set, made from the menu, and the day a clip went out', async ({ page }) => {
  await open(page, 'en')
  await menu(page, 'File', 'New gig')
  await expect(page.getByText('No jokes yet.').first()).toBeVisible()
  await page.locator('.gg-place').fill('Bar Nour')
  await card(page, 'Gig').getByRole('button', { name: 'Add joke' }).click()
  await page.getByRole('menuitem', { name: 'The gym' }).click()
  await press(page, 'The gym', 'Laugh')
  await shot(page, 'from-the-menu')
  await told(page).getByRole('button', { name: 'The gym', exact: true }).click()
  await card(page, 'Selected section').getByLabel('Published').fill('2026-11-02')
  await expect(card(page, 'Gigs')).toContainText('Bar Nour')
  await to(page, 'Sets', ACT.en.set)
  await expect(setRow(page, 'The gym')).toContainText('published')
})
