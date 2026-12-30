/**
 * SOME PAGES, for whoever is let into them (C9-12, ADR 0259 point 10): jobs 11 and 33 of
 * `reference/copywriting-studio/08-one-real-job.md`, and three people of other work: one who reads an episode,
 * one who writes a chapter, a client with one page. What stands on each one's screen, on their device and on
 * the network is their pages alone. And what a page put in, taken out, or opened by a link beside does.
 */
import { expect, test, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { selectWordsIn } from './phoneHelpers'
import { manuscript } from './rolesSeed'
import { ShareStandIn } from './shareStandIn'
import { comeIn, day, dayEnds, everythingKept, LANGUAGES, launch, onlyThese, picture, ready, sharedLaunch, some, W, written, type PageKey } from './somePagesSeed'
import { treeRow } from './twoLanguagesSeed'

test.use({ serviceWorkers: 'block' })
const look = (page: Page, name: string) => picture(page, `${test.info().project.name}-${name}`)
const typed = async (page: Page, words: string) => {
  await written(page).locator('p').last().click()
  await page.keyboard.press('End')
  await page.keyboard.type(words, { delay: 15 })
}
/** The pages of the list, with every folder open. */
const pages = async (page: Page) => {
  const shut = page.locator('[data-tree-folder-id][aria-expanded="false"] .pt-twisty-hit')
  while ((await shut.count()) > 0) await shut.first().click()
  return page.locator('[role="treeitem"][data-tree-document-id] .pt-label').allInnerTexts()
}

interface Reads {
  who: string
  type: string
  format?: string
  role: 'viewer' | 'commenter' | 'editor'
  seen: PageKey[]
  folders?: string[]
}
const PEOPLE: readonly Reads[] = [
  { who: 'job 11, Tareq has the ideas and nothing else', type: 'project.campaign', role: 'commenter', seen: ['ideas'] },
  { who: 'job 33, Dana has her page and her posts', type: 'project.campaign', role: 'editor', seen: ['style', 'post'], folders: ['posts'] },
  { who: 'one who reads an episode', type: 'project.podcast', format: 'format.podcast-interview', role: 'viewer', seen: ['four'] },
  { who: 'one who writes a chapter', type: 'project.blank', format: 'format.article', role: 'editor', seen: ['five'] },
  { who: 'a client with one page', type: 'project.long-video', format: 'format.long-video', role: 'commenter', seen: ['message'] },
]

for (const language of LANGUAGES) {
  const w = W[language]
  for (const [at, { who, type, format, role, seen, folders = [] }] of PEOPLE.entries())
    test(`${language}: ${who}`, async ({ browser, baseURL }) => {
      test.setTimeout(90_000)
      const all = await sharedLaunch(baseURL, language, 18, type, format)
      await all.server.share(all.id, all.noura, all.dana, role, false, some(seen.filter((id) => id !== 'post'), folders))
      const page = await comeIn(browser, all, all.dana, language)
      await expect(page.getByText(w[seen[0]!]).filter({ visible: true }).first()).toBeVisible({ timeout: 30_000 })
      await expect.poll(async () => (await pages(page)).sort()).toEqual(seen.map((id) => w[id]).sort())
      await expect(page.getByRole('treeitem', { name: /^(Brief|Sequence|Ideas|Guests)/ })).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Hand off' })).toHaveCount(0)
      await treeRow(page, w[seen[0]!]).click()
      await ready(page)
      const mine = w.said[seen[0]!]
      await expect(written(page)).toContainText(mine)
      // Nor is there a row that opens nothing, or the Brief's own line over his page.
      if (role !== 'editor') {
        await expect(page.locator('[data-materials-branch]')).toHaveCount(0)
        const materials = page.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true })
        await expect(materials).toHaveAttribute('aria-disabled', 'true')
        await materials.click({ force: true })
        await expect(page.locator('#mr-pane')).toHaveCount(0)
      }
      await expect(page.locator('.promise-strip')).toHaveCount(0)
      if (role === 'commenter') {
        await selectWordsIn(page, '.ProseMirror', mine)
        await page.getByRole('button', { name: 'Add comment' }).first().click()
        await page.locator('textarea[aria-label="Comment"]').fill(w.ask)
        await page.getByRole('button', { name: 'Comment', exact: true }).click()
        await expect.poll(() => all.server.holds(all.id, w.ask)).toBe(true)
      } else if (role === 'editor') {
        await typed(page, w.typed)
        // Alone, what is typed is sent every ten seconds.
        await expect.poll(() => all.server.textOf(all.id, seen[0]!), { timeout: 15_000 }).toContain(w.typed.trim())
        // What belongs to a page is theirs: a source beside it, a word it is found by. Nothing is refused.
        await page.locator('[data-materials-branch]').hover()
        await page.getByRole('button', { name: 'Add material' }).click()
        await page.waitForTimeout(300)
        await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
        await page.locator('#mr-pane').getByRole('textbox', { name: /the source’s text/ }).fill(w.ask)
        await expect.poll(() => all.server.holds(all.id, w.ask), { timeout: 15_000 }).toBe(true)
        await look(page, `${language}-material`)
        await expect(page.getByRole('status').getByText('You can change only the pages you see.')).toHaveCount(0)
      }
      await look(page, `${language}-who-${at + 1}`)
      await onlyThese(page, all.server, language, seen)
      await page.context().close()
      all.server.close()
    })

  test(`${language}: a source of their page taken out comes back with Undo, and its links with it, for everybody`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const { said, style, typed: words, ask, noura: hers, sami: his } = w
    const { project, documents } = launch(language)
    const part = (id: string, text: string, quote: string, of: object) => ({ id, start: text.indexOf(quote), end: text.indexOf(quote) + quote.length, quote, prefix: '', suffix: '', state: 'attached', ...of })
    const [first] = said.style.split(' ').slice(1)
    Object.assign(documents.find(({ id }) => id === 'style')!, {
      materials: [{ id: 'his-letter', title: ask, sources: [], body: said.four }],
      links: [{ id: 'whole', materialId: 'his-letter', sectionId: 'style-1', createdAt: '2026-02-07T09:00:00.000Z' }],
      passageLinks: [{ id: 'words', material: part('words-m', said.four, said.four.split(' ')[0]!, { materialId: 'his-letter' }), manuscript: part('words-s', said.style, first!, { sectionId: 'style-1' }), createdAt: '2026-02-07T09:00:00.000Z' }],
    })
    const server = new ShareStandIn(baseURL)
    const [noura, sami] = [server.person(hers, 'noura@example.com'), server.person(his, 'sami@example.com')]
    const all = { server, id: await server.createProject(noura, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] } as never, manuscript)) }
    await server.share(all.id, noura, sami, 'editor', false, some(['style']))
    const [one, two] = [await comeIn(browser, all, noura, language), await comeIn(browser, all, sami, language)]
    for (const page of [one, two]) {
      await ready(page)
      await treeRow(page, style).click()
      await expect(written(page)).toContainText(said.style)
    }
    const source = (page: Page) => page.locator('[data-tree-material-id]').filter({ hasText: ask })
    const branch = two.locator('[data-materials-branch]')
    if ((await branch.getAttribute('aria-expanded')) === 'false') await branch.locator('.pt-twisty-hit').click()
    const kept = () => (['materials', 'links', 'passageLinks'] as const).map((kind) => server.recordsOf<{ id: string; material?: { state: string } }>(all.id, kind).filter(({ id }) => ['his-letter', 'whole', 'words'].includes(id)).map(({ id, material }) => `${id} ${material?.state ?? ''}`.trim()))
    expect(kept()).toEqual([['his-letter'], ['whole'], ['words attached']])
    await source(two).click({ button: 'right' })
    await two.waitForTimeout(300)
    await look(two, `${language}-source-menu`)
    await two.getByRole('menuitem', { name: /^Remove / }).click()
    await expect(source(two)).toHaveCount(0)
    await expect.poll(kept, { timeout: 15_000 }).toEqual([[], [], ['words detached']])
    await two.waitForTimeout(300)
    await two.getByRole('menuitem', { name: 'Edit', exact: true }).first().click()
    await two.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
    await expect(source(two)).toHaveCount(1)
    await expect.poll(kept, { timeout: 15_000 }).toEqual([['his-letter'], ['whole'], ['words attached']])
    await expect(two.getByRole('status').getByText('You can change only the pages you see.')).toHaveCount(0)
    await look(two, `${language}-source-back`)
    // And he goes on: what he types after it is sent.
    await typed(two, words)
    await expect.poll(() => server.textOf(all.id, 'style'), { timeout: 15_000 }).toContain(words.trim())
    const hersToo = one.locator('[data-materials-branch]')
    if ((await hersToo.getAttribute('aria-expanded')) === 'false') await hersToo.locator('.pt-twisty-hit').click()
    await expect(source(one)).toHaveCount(1)
    for (const page of [one, two]) await page.context().close()
    server.close()
  })

  test(`${language}: a page put in is there, one taken out closes, and the words written in it are kept`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const all = await sharedLaunch(baseURL, language)
    const { server, id, noura, sami, dana } = all
    await server.share(id, noura, sami, 'editor', false, some([], ['mails']))
    await server.share(id, noura, dana, 'editor', false, some(['style', 'ideas'], ['posts']))
    const [one, two, three] = [await comeIn(browser, all, noura, language), await comeIn(browser, all, sami, language), await comeIn(browser, all, dana, language)]
    for (const page of [one, two, three]) await ready(page)
    // Noura moves a page into Sami's folder: it is his at once, and Dana hears nothing of it.
    await treeRow(one, w.scraps).scrollIntoViewIfNeeded()
    await one.waitForTimeout(200)
    await treeRow(one, w.scraps).click({ button: 'right' })
    await one.getByRole('menuitem', { name: 'Move to a folder…', exact: true }).click()
    await one.getByRole('dialog', { name: 'Move to a folder' }).locator('label', { hasText: w.emails }).click()
    await one.getByRole('dialog', { name: 'Move to a folder' }).getByRole('button', { name: 'Move', exact: true }).click()
    await expect.poll(async () => (await pages(two)).sort(), { timeout: 20_000 }).toEqual([w.four, w.five, w.scraps].sort())
    expect((await pages(three)).sort()).toEqual([w.style, w.ideas, w.post].sort())
    await look(two, `${language}-put-in`)

    // Dana writes offline in a page that is taken from her meanwhile, and in one that stays hers.
    await treeRow(three, w.ideas).click()
    await expect(written(three)).toContainText(w.said.ideas)
    server.cut(three.context())
    await typed(three, w.offline)
    await treeRow(three, w.style).click()
    await expect(written(three)).toContainText(w.said.style)
    await typed(three, w.typed)
    await treeRow(three, w.ideas).click()
    await expect(written(three)).toContainText(w.offline.trim())
    await server.setLimits(id, noura, dana, some(['style'], ['posts']))
    // The server is as far away as a real one: what she wrote in the page that stays hers is confirmed
    // after the rest went to her Notebook, and "synced" does not take that sentence off the screen.
    server.far(three.context(), 400)
    server.restore(three.context())
    await expect(three.getByText(/are in your Notebook\./)).toBeVisible({ timeout: 40_000 })
    await expect.poll(() => server.textOf(id, 'style'), { timeout: 20_000 }).toContain(w.typed.trim())
    await three.waitForTimeout(1_500)
    await expect(three.getByText(/are in your Notebook\./)).toBeVisible()
    await look(three, `${language}-taken-out`)
    await expect.poll(async () => (await pages(three)).sort()).toEqual([w.style, w.post].sort())
    await expect.poll(() => server.textOf(id, 'style'), { timeout: 20_000 }).toContain(w.typed.trim())
    expect(server.textOf(id, 'ideas')).not.toContain(w.offline.trim())
    await three.getByRole('button', { name: 'Open', exact: true }).last().click()
    await expect(written(three)).toContainText(w.offline.trim())
    for (const page of [one, two, three]) await page.context().close()
    server.close()
  })

  test(`${language}: the day passes while the studio is closed, with words not sent`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const all = await sharedLaunch(baseURL, language)
    await all.server.share(all.id, all.noura, all.dana, 'editor', false, some(['four'], [], day(1)))
    dayEnds(all, all.dana, 20_000)
    const page = await comeIn(browser, all, all.dana, language)
    await ready(page)
    all.server.cut(page.context())
    await typed(page, w.offline)
    // This device's copy is written a second after the last word.
    await page.waitForTimeout(2_500)
    await page.goto('about:blank')
    await page.waitForTimeout(20_000)
    // Still with no connection: the project is not in the library, and what she wrote is in her Notebook.
    await page.goto('/')
    await expect(page.getByText(/are in your Notebook\./)).toBeVisible({ timeout: 20_000 })
    await expect(page.getByText('1 note', { exact: true })).toBeVisible()
    await look(page, `${language}-while-closed`)
    await expect.poll(() => everythingKept(page)).not.toContain(all.id)
    await page.context().close()
    all.server.close()
  })

  test(`${language}: the link beside it is wider, and the window says so`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const all = await sharedLaunch(baseURL, language)
    const { server, id, noura, sami } = all
    await server.share(id, noura, sami, 'commenter', false, some(['four']))
    const one = await comeIn(browser, all, noura, language)
    await ready(one)
    await one.getByRole('button', { name: 'Share', exact: true }).click()
    const share = one.getByRole('dialog', { name: /^Share/ })
    await expect(share.getByText('Anyone who has the link sees every page.')).toHaveCount(0)
    await share.getByRole('combobox', { name: 'General access' }).selectOption({ label: 'Anyone with the link' })
    await expect(share.getByText('Anyone who has the link sees every page.')).toBeVisible()
    await look(one, `${language}-the-link`)
    // A link to view gives a commenter nothing he has not; a link to edit does, and he has every page by it.
    const two = await comeIn(browser, all, sami, language)
    await ready(two)
    expect(await pages(two)).toEqual([w.four])
    await share.getByRole('combobox', { name: 'Role for anyone with the link' }).selectOption({ label: 'Editor' })
    await expect.poll(async () => (await pages(two)).length, { timeout: 20_000 }).toBe(31)
    await look(two, `${language}-by-the-link`)
    for (const page of [one, two]) await page.context().close()
    server.close()
  })
}
