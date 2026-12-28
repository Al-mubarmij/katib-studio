/**
 * AN OLD LINE PUT HERE, AN OLD NOTE OPENED AND NOTES MERGED (ADR 0262 NB-3), by jobs 6 to 8 of the design
 * (`docs/studio/reference/people-with-no-fixed-way-2026-12-27.md` §1), at the desk.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { storedDocuments } from './countSeed'
import { openLibrary, reloadInLibrary } from './library'
import { errorsOf, FOUR, LANGUAGES, notesKept, pageOf, seedFour, seedPages, shot, wordsOf, type NoteLanguage, type Seeded } from './notebookSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const search = (page: Page) => page.getByRole('complementary', { name: 'Search' })
const found = (page: Page) => search(page).getByRole('listitem')

const W = {
  en: {
    now: ['Somebody else has my key now.', 'I left the flat on Sunday.'],
    line: 'A neighbour gave me her spare key and moved away. I still have it.',
    thread: 'My street has one bakery and four pharmacies.',
    joke: 'I have a key for every flat I was thrown out of. I am a locksmith with no shop.',
    long: 'The landlord came at nine with a bag of keys.',
    query: 'key',
    ask: 'spare key',
    other: ['مفتاح جارتي', 'أعطتني جارتي مِفتاحها ثم رحلت، وما زال عندي.', 'مفتاح'],
  },
  ar: {
    now: ['مفتاحي عند غيري الآن.', 'تركت الشقة يوم الأحد.'],
    line: 'أعطتني جارتي مِفتاحها ثم رحلت، وما زال عندي.',
    thread: 'في شارعنا مخبز واحد وأربع صيدليات.',
    joke: 'عندي مفتاح لكل شقة طُردت منها. أنا حدّاد بلا محل.',
    long: 'جاء المالك في التاسعة ومعه كيس مفاتيح.',
    query: 'مفتاح',
    ask: 'جارتي مفتاحها',
    other: ['Her spare key', 'A neighbour gave me her spare key and moved away.', 'spare'],
  },
} as const

const FILLER = 'It was raining and the lift had stopped, so everything went down the stairs one box at a time. '
const pagesOf = (w: (typeof W)['en'] | (typeof W)['ar']): Seeded[] => [
  { id: 'now', body: w.now.join('\n\n'), ago: 0.05 },
  { id: 'thread', body: w.thread, ago: 3, out: 2, format: 'format.x-thread', title: w.thread, more: { sections: [{ id: 't1', role: 'hook', title: '', body: w.thread }, { id: 't2', role: 'point', title: '', body: w.line, marks: [{ kind: 'bold', start: 0, end: 5 }] }] } },
  { id: 'joke', body: w.joke, ago: 70, project: 'stand', format: 'format.long-video', title: 'Jokes' },
  { id: 'long', body: `${FILLER.repeat(8)}${w.long} ${FILLER.repeat(3)}`, ago: 200, title: 'Moving' },
  { id: 'other', body: w.other.slice(0, 2).join('\n\n'), ago: 20 },
]
const PROJECTS = [{ id: 'stand', title: 'Stand-up', type: 'project.long-video' }]

async function opened(page: Page, w: (typeof W)['en'] | (typeof W)['ar']) {
  await openLibrary(page)
  await seedPages(page, pagesOf(w), PROJECTS)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toContainText(w.now[1])
}
const row = async (page: Page, name: string) => {
  await page.getByRole('menubar').getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menuitem', { name, exact: true }).click()
  await expect(search(page).getByRole('searchbox')).toBeFocused()
}

for (const language of LANGUAGES) {
  const w = W[language]
  test(`${language}: a line of a thread that is out is found by a word and put under what is being written, and one Undo takes it back`, async ({ page }) => {
    const errors = errorsOf(page)
    await opened(page, w)
    // The caret is in the first line, and the line goes after it.
    await pageOf(page).locator('p').first().click()
    await row(page, 'Search all your writing')
    const field = search(page).getByRole('searchbox', { name: 'Search all your writing' })
    await expect(field).toBeFocused()
    await field.fill(w.query)
    // From the thread, from a joke in a project and from a long note: each says where it is from.
    await expect(found(page).filter({ hasText: w.joke })).toContainText('Stand-up')
    await expect(found(page).filter({ hasText: w.line })).toContainText(/X · Thread · published /)
    // What is on the page itself is not listed, and a long line is cut round its words.
    await expect(found(page).filter({ hasText: w.now[0] })).toHaveCount(0)
    await field.fill(w.ask)
    const line = found(page).filter({ hasText: w.line })
    await expect(line).toHaveCount(1)
    await shot(page, `${language}-old-line-found`)
    const before = (await storedDocuments(page)).find(({ id }) => id === 'thread')
    await line.getByRole('button', { name: 'Put here' }).click()
    const lines = [w.now[0], w.line, w.now[1]]
    await expect(pageOf(page).locator('p')).toHaveText(lines)
    // The caret is after it, so the next word is typed there, and it came as it was set.
    await expect(pageOf(page)).toBeFocused()
    await expect(pageOf(page).locator('p').nth(1).locator('.pm-bold, strong')).toHaveCount(1)
    await shot(page, `${language}-old-line-put`)
    await expect.poll(async () => wordsOf((await notesKept(page)).find(({ id }) => id === 'now')).split(/\n+/)).toEqual(lines)
    // The search is still up; the page the line came from is as it was, and the new one names nothing of it.
    await expect(field).toHaveValue(w.ask)
    const kept = await storedDocuments(page)
    expect(kept.find(({ id }) => id === 'thread')).toEqual(before)
    expect(JSON.stringify(kept.find(({ id }) => id === 'now'))).not.toMatch(/"thread"|t2/)
    await page.keyboard.press('ControlOrMeta+z')
    await expect(pageOf(page).locator('p')).toHaveText([...w.now])
    expect(errors).toEqual([])
  })

  test(`${language}: a line in the other language and a long one come in whole, each on its own side; the keyboard does it all`, async ({ page }) => {
    await opened(page, w)
    await pageOf(page).locator('p').last().click()
    await page.keyboard.press('ControlOrMeta+ArrowDown')
    await page.waitForTimeout(100)
    await page.keyboard.press('Enter')
    await row(page, 'Search all your writing')
    await page.keyboard.type(w.other[2], { delay: 20 })
    await expect(found(page).first()).toContainText(w.other[2] === 'spare' ? 'spare' : 'جارتي')
    const line = found(page).filter({ hasText: w.other[1] })
    await expect(line).toBeVisible()
    await page.keyboard.press('ArrowDown')
    for (let n = 0; n < 6 && !(await line.getByRole('button', { name: 'Put here' }).count()); n += 1) await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    // The empty line the caret was on is where it goes: no blank is left over it.
    await expect(pageOf(page).locator('p')).toHaveText([...w.now, w.other[1]])
    expect(await pageOf(page).locator('p').last().evaluate((p) => getComputedStyle(p).direction)).toBe(language === 'en' ? 'rtl' : 'ltr')
    await row(page, 'Search all your writing')
    await page.keyboard.type(w.long.split(' ').slice(-3).join(' '), { delay: 20 })
    const long = found(page).filter({ hasText: '…' })
    await expect(long).toHaveCount(1)
    await shot(page, `${language}-long-line`)
    await long.getByRole('button', { name: 'Put here' }).click()
    await expect(pageOf(page).locator('p').last()).toContainText(`${w.long} ${FILLER.trim()}`)
    // Closed, the page has its room back.
    await search(page).getByRole('button', { name: 'Close search' }).click()
    await expect(search(page)).toHaveCount(0)
  })
}

test('the page a line is on opens from it, and a project page has the search too; axe', async ({ page }) => {
  await opened(page, W.en)
  await row(page, 'Search all your writing')
  await page.keyboard.type('locksmith', { delay: 20 })
  await expect(found(page)).toHaveCount(1)
  for (const theme of ['ink', 'paper']) {
    await page.evaluate((to) => void (document.documentElement.dataset.theme = to), theme)
    await page.waitForTimeout(400)
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)).toEqual([])
  }
  await found(page).getByRole('button', { name: 'Open' }).click()
  await expect(page.locator('.ed-project-name')).toHaveText('Stand-up')
  await expect(pageOf(page)).toContainText('locksmith')
  // The search stays, over the whole of the writing, with the page now open left out.
  if (!(await search(page).count())) await row(page, 'Search all your writing')
  await search(page).getByRole('searchbox').fill('neighbour')
  await expect(found(page).first()).toContainText('X · Thread')
  await pageOf(page).locator('p').last().click()
  await found(page).first().getByRole('button', { name: 'Put here' }).click()
  await expect(pageOf(page)).toContainText(W.en.line)
})

const side = (page: Page) => page.getByRole('region', { name: 'Notebook' })
const rowOf = (page: Page, words: string) => side(page).getByRole('listitem').filter({ hasText: words.slice(0, 20) }).getByRole('button')
const chosen = (page: Page) => side(page).locator('[aria-pressed="true"]')
const notice = (page: Page) => page.locator('.w-toast, .ed-toast, [role="status"]')
async function four(page: Page, language: NoteLanguage) {
  await openLibrary(page)
  await seedFour(page, language)
  await reloadInLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toContainText(FOUR[language][0])
}

for (const language of LANGUAGES) {
  const lines = FOUR[language]
  test(`${language}: four notes about one thing are one page in the order they were chosen, and one Undo brings all back`, async ({ page }) => {
    const errors = errorsOf(page)
    await four(page, language)
    const before = (await storedDocuments(page)).filter(({ id }) => /^n/.test(id))
    // As lists do it: the one that is open is the first, and Command adds.
    for (const line of [lines[2], lines[3], lines[1]]) await rowOf(page, line).click({ modifiers: ['ControlOrMeta'] })
    await expect(chosen(page)).toHaveCount(4)
    await expect(side(page).getByText('4 notes')).toBeVisible()
    await expect(rowOf(page, lines[1]).locator('.nb-mark')).toHaveText('4')
    await expect(pageOf(page)).toContainText(lines[0])
    await shot(page, `${language}-four-chosen`)
    await side(page).getByRole('button', { name: 'Merge' }).click()
    const all = [lines[0], lines[2], lines[3], lines[1], FOUR[language === 'en' ? 'ar' : 'en'][1]]
    await expect(pageOf(page).locator('p')).toHaveText(all)
    await expect(notice(page).filter({ hasText: 'Merged 4 notes' }).first()).toBeVisible()
    await expect(chosen(page)).toHaveCount(0)
    await expect(side(page).getByRole('listitem')).toHaveCount(3)
    await shot(page, `${language}-merged`)
    // The comment is on its words and the bold word is bold.
    await expect(pageOf(page).locator('.pm-bold, strong')).toHaveCount(1)
    const kept = (await notesKept(page)).find(({ id }) => !/^[nx]/.test(id)) as unknown as { comments: { anchor: { quote: string } }[] }
    expect(kept.comments.map(({ anchor }) => anchor.quote)).toEqual([lines[1].slice(0, 6)])

    await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
    await expect(side(page).getByRole('listitem')).toHaveCount(6)
    await expect(pageOf(page).locator('p')).toHaveText([lines[0]])
    expect((await storedDocuments(page)).filter(({ id }) => /^n/.test(id))).toEqual(before)
    expect(errors).toEqual([])
  })
}

test('Shift takes what is between, Select notes gives each a mark, and several go to the Trash or a project together; axe', async ({ page }) => {
  const errors = errorsOf(page)
  await four(page, 'en')
  const lines = FOUR.en
  await rowOf(page, lines[2]).click({ modifiers: ['Shift'] })
  await expect(chosen(page)).toHaveCount(4)
  await page.keyboard.press('Shift+ArrowUp')
  await expect(chosen(page)).toHaveCount(3)
  // A plain press is the list's own: it opens, and nothing is chosen.
  await rowOf(page, lines[3]).click()
  await expect(pageOf(page)).toContainText(lines[3])
  await expect(chosen(page)).toHaveCount(0)
  await rowOf(page, lines[1]).click({ modifiers: ['ControlOrMeta'] })
  await page.keyboard.press('Escape')
  await expect(chosen(page)).toHaveCount(0)

  await side(page).getByRole('button', { name: /^More/ }).click()
  await shot(page, 'list-menu')
  await page.getByRole('menuitem', { name: 'Select notes' }).click()
  await expect(side(page).getByText('0 notes')).toBeVisible()
  for (const name of ['Teleprompter', 'Merge', 'Move', 'Trash']) await expect(side(page).getByRole('button', { name })).toHaveAttribute('aria-disabled', 'true')
  await rowOf(page, lines[1]).click()
  await expect(side(page).getByRole('button', { name: 'Merge' })).toHaveAccessibleDescription('Select two notes or more.')
  await rowOf(page, lines[2]).click()
  await expect(side(page).getByText('2 notes')).toBeVisible()
  await shot(page, 'select-notes')
  for (const theme of ['ink', 'paper']) {
    await page.evaluate((to) => void (document.documentElement.dataset.theme = to), theme)
    await page.waitForTimeout(400)
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)).toEqual([])
  }
  await side(page).getByRole('button', { name: 'Trash' }).click()
  await expect(side(page).getByRole('listitem')).toHaveCount(4)
  await expect(notice(page).filter({ hasText: 'Moved 2 notes to Trash' }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
  await expect(side(page).getByRole('listitem')).toHaveCount(6)

  await rowOf(page, lines[2]).click({ modifiers: ['ControlOrMeta'] })
  await rowOf(page, lines[1]).click({ modifiers: ['ControlOrMeta'] })
  // The menu of a row that is one of them is about all of them.
  await rowOf(page, lines[1]).click({ button: 'right' })
  await expect(page.getByRole('menu', { name: '3 notes' }).getByRole('menuitem')).toHaveText(['Teleprompter', 'Merge', 'Move', 'Trash'])
  await page.getByRole('menuitem', { name: 'Move' }).click()
  await page.getByRole('radio', { name: 'The move' }).check()
  await shot(page, 'move-several')
  await page.getByRole('dialog').getByRole('button', { name: 'Move', exact: true }).click()
  await expect(page.locator('.ed-project-name')).toHaveText('The move')
  await expect(notice(page).filter({ hasText: 'Moved 3 notes to The move' }).first()).toBeVisible()
  await expect.poll(async () => (await notesKept(page)).filter((note) => (note as unknown as { projectId: string }).projectId === 'film').map(({ id }) => id).sort()).toEqual(['n1', 'n2', 'n3'])
  expect(errors).toEqual([])
})

test('an old note opens at random: never the one that is open, nor one of a moment ago, nor one that is out', async ({ page }) => {
  await openLibrary(page)
  await seedPages(page, [
    { id: 'today', body: 'The one of today.', ago: 0.01 },
    ...Array.from({ length: 40 }, (_, n): Seeded => ({ id: `o${n}`, body: `Old note ${n}`, ago: 20 + n * 9 })),
    { id: 'out', body: 'It went out.', ago: 30, out: 30 },
  ])
  await reloadInLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toContainText('The one of today.')
  const seen: string[] = []
  for (let n = 0; n < 8; n += 1) {
    if (n % 2) {
      await side(page).getByRole('button', { name: /^More/ }).click()
      await page.getByRole('menuitem', { name: 'Open an old note' }).click()
    } else {
      await page.getByRole('menubar').getByRole('menuitem', { name: 'View', exact: true }).click()
      if (n === 0) await shot(page, 'view-menu')
      await page.getByRole('menuitem', { name: 'Open an old note', exact: true }).click()
    }
    const was = seen.at(-1) ?? 'The one of today.'
    await expect(pageOf(page)).not.toHaveText(was)
    await expect(pageOf(page)).toContainText('Old note')
    seen.push((await pageOf(page).textContent())!)
    // The list goes to it.
    await expect(side(page).locator('.nb-row.is-open')).toBeInViewport()
  }
  expect(new Set(seen).size).toBe(8)
})
