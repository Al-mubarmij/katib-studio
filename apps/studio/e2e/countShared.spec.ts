/**
 * A COUNT WITH OTHER PEOPLE IN IT (ADR 0261, ADR 0236): two people answer one pile at once, one of them
 * offline, and both end with every example answered once; Undo takes back your own last press and never
 * theirs; a commenter and a viewer read the count and cannot answer. One counts the list again while
 * the other, offline, still answers the older one.
 */
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import type { Project, StudioDocument } from '@katib/core'
import { answer, COUNT, example, LANGUAGES, paste, shot, SHORT, writeFromIt, type CountLanguage } from './countSeed'
import { AGAIN, enter, JANUARY, months, onTheServer } from './countAgainSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
const NOW = '2026-12-27T09:00:00.000Z'

/** Twelve adverts, the first `done` of them answered; with null, a question and no list yet. */
const records = (language: CountLanguage, done: number | null) => {
  const w = COUNT[language]
  const document = {
    id: 'count', projectId: 'homes', title: w.question, formatId: 'format.count', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: [{ id: 'none', title: '', body: '' }],
    ...(done !== null && {
      piles: [{ id: 'flats', name: w.pile, day: '2026-12-27' }],
      counted: w.adverts.slice(0, 12).map((text, n) => ({ id: `a${n}`, pile: 'flats', text, ...(n < done && { answer: n % 3 === 1 ? 'yes' : 'no' }) })),
    }),
  } as unknown as StudioDocument
  const project = {
    id: 'homes', title: w.pile, createdAt: NOW, updatedAt: NOW, documentIds: ['count'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.count', nameChosen: true, ...(language === 'ar' && { language: ['ar'] }) },
  } as unknown as Project
  return { project, documents: [document] }
}

async function shared(server: ShareStandIn, language: CountLanguage, role: 'editor' | 'commenter' | 'viewer', done: number | null = 0) {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const id = await server.createProject(ana, buildProjectSeed({ ...records(language, done), takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}

async function opened(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 } })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.count')).toBeVisible({ timeout: 30_000 })
  return page
}

const marks = (page: Page | Locator) => page.locator('.count-pile i').evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.is ?? '-').join(' '))
const versions = async (page: Page, row: string) => {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Version history' }).click()
  await page.getByRole('menuitem', { name: row }).click()
}
const at = async (page: Page, n: number) => {
  const pile = page.getByRole('slider')
  await pile.focus()
  await page.keyboard.press('Home')
  for (let step = 0; step < n; step += 1) await page.keyboard.press('ArrowDown')
}

for (const language of LANGUAGES) {
  const w = COUNT[language]

  test(`${language}: two people answer one pile, one of them offline`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor')
    const [one, two] = [await opened(browser, server, ana, id), await opened(browser, server, basma, id)]
    await answer(one, w.no).click()
    await answer(one, w.yes).click()
    for (const page of [one, two]) await expect.poll(() => marks(page)).toMatch(/^no yes - /)

    // Undo is your own: theirs stays, though it came after.
    await at(two, 5)
    await answer(two, w.yes).click()
    await expect.poll(() => marks(one)).toMatch(/^no yes - - - yes - /)
    await one.keyboard.press('ControlOrMeta+z')
    for (const page of [one, two]) await expect.poll(() => marks(page)).toMatch(/^no - - - - yes - /)
    await expect(example(one)).toHaveText(w.adverts[1]!)

    // Back is your own too: what somebody else has said since stays, and its example only shows.
    await answer(one, w.yes).click()
    await expect.poll(() => marks(two)).toMatch(/^no yes - /)
    await at(two, 1)
    await answer(two, w.no).click()
    await expect.poll(() => marks(one)).toMatch(/^no no - /)
    await answer(one, w.back).click()
    await expect(example(one)).toHaveText(w.adverts[1]!)
    for (const page of [one, two]) await expect.poll(() => marks(page)).toMatch(/^no no - /)

    // Apart: each answers some of its own, and both answer the third.
    server.cut(two.context())
    await answer(one, w.yes).click()
    await answer(one, w.no).click()
    await at(two, 2)
    await answer(two, w.out).click()
    await at(two, 8)
    await answer(two, w.yes).click()
    await answer(two, w.no).click()
    server.restore(two.context())
    await expect.poll(async () => (await marks(one)) === (await marks(two)), { timeout: 30_000 }).toBe(true)
    await expect.poll(() => marks(one), { timeout: 30_000 }).toMatch(/^no yes (no|out) - - yes - - yes no - -$/)
    await shot(one, `shared-${language}`, ['paper'])

    // A version on the server holds the count as it was then.
    const then = await marks(one)
    await versions(one, 'Name current version…')
    const window = one.getByRole('dialog', { name: 'Name current version' })
    await window.getByRole('textbox', { name: 'Name current version' }).fill('One')
    await window.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(window).toBeHidden()
    // The window gives the keyboard back to its menu a moment after it closes.
    await expect(one.getByRole('menuitem', { name: 'File', exact: true })).toBeFocused()
    await at(one, 9)
    await answer(one, w.yes).click()
    await expect.poll(() => marks(two)).toMatch(/yes yes - -$/)
    await versions(one, 'See version history')
    await one.locator('.vh-pick', { hasText: 'One' }).click()
    await expect.poll(() => marks(one.locator('.count-version'))).toBe(then)
    await shot(one, `shared-version-${language}`, ['paper'])
  })

  test(`${language}: two people who each bring a list while apart have both`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const s = SHORT[language]
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor', null)
    const [one, two] = [await opened(browser, server, ana, id), await opened(browser, server, basma, id)]
    const button = (page: Page, name: string) => page.locator('.count').getByRole('button', { name, exact: true })
    const lists = [[one, s.flats, w.pile], [two, s.cars, s.second]] as const
    for (const [page, list, name] of lists) {
      server.cut(page.context())
      await paste(page.getByRole('textbox', { name: w.paste }), list.join('\n'))
      await page.getByRole('textbox', { name: w.name }).fill(name)
    }
    // One has begun, and the other has only a list.
    await button(one, w.start).click()
    await answer(one, w.yes).click()
    for (const [page] of lists) server.restore(page.context())

    // Each is where they were, and the other's is there too.
    await expect(example(one)).toHaveText(s.flats[1])
    await expect(button(two, w.start)).toBeVisible()
    await expect.poll(() => button(two, w.back).count(), { timeout: 30_000 }).toBe(1)
    await expect(two.locator('.count-line')).toHaveCount(4)
    await one.locator('.count-figure').click()
    const columns = one.locator('.count-column')
    await expect(columns).toHaveCount(2)
    await expect(columns.nth(1).locator('.count-line')).toHaveCount(4)
    await shot(one, `shared-two-lists-${language}`, ['paper'])
    await button(two, w.start).click()
    for (const n of s.cars.keys()) await answer(two, n === 2 ? w.no : w.yes).click()
    await expect(columns.nth(1).locator('.count-end__yes')).toHaveText('3', { timeout: 30_000 })
    await button(one, s.goOn).click()
    for (const n of [1, 2, 3, 4]) await answer(one, n === 2 ? w.no : w.yes).click()

    // Two that look alike, answered by both at once while apart: they are one, and nothing is lost.
    await expect(two.locator('.count-pair li')).toHaveCount(2, { timeout: 30_000 })
    for (const [page] of lists) {
      server.cut(page.context())
      await button(page, s.same).click()
      await expect(page.locator('.count-times')).toHaveCount(1)
    }
    await one.getByRole('textbox', { name: s.write }).fill(s.sentence)
    for (const [page] of lists) server.restore(page.context())
    for (const [page] of lists) {
      await expect(page.getByRole('textbox', { name: s.write })).toHaveValue(s.sentence, { timeout: 30_000 })
      await expect(page.locator('.count-times')).toHaveCount(1)
      await expect(page.locator('.count-end__yes')).toHaveText(['4', '3'])
      await expect(page.locator('.count-line')).toHaveCount(6)
    }
  })

  test(`${language}: one starts a video from it, and the other has it`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const s = SHORT[language]
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor', 12)
    const [one, two] = [await opened(browser, server, ana, id), await opened(browser, server, basma, id)]
    await one.getByRole('textbox', { name: s.write }).fill(s.sentence)
    await expect(two.getByRole('textbox', { name: s.write })).toHaveValue(s.sentence, { timeout: 30_000 })
    await writeFromIt(one, language).click()
    await one.getByRole('dialog', { name: 'Write from it' }).getByRole('button', { name: 'Create' }).click()
    await expect(one.locator('.ProseMirror .pc-source-passage')).toHaveText(s.sentence)
    await expect(one.locator('.mr-pane .proof__came')).toHaveText('4')

    // The other stays on the count, in what is a video's project now, with the script beside it.
    await expect(two.locator('.count-end__yes')).toHaveText('4')
    const tree = two.getByRole('tree', { name: 'Project' })
    await expect(tree.getByRole('treeitem', { name: 'Brief' })).toBeVisible({ timeout: 30_000 })
    await tree.getByRole('treeitem', { name: language === 'ar' ? /^النص/ : /^Script/ }).click()
    const sentence = two.locator('.ProseMirror .pc-source-passage')
    await expect(sentence).toHaveText(s.sentence)
    await sentence.click({ modifiers: ['ControlOrMeta'] })
    await expect(two.locator('.mr-pane .proof__came')).toHaveText('4')
    await expect(two.locator('.mr-pane .proof--example')).toHaveCount(12)
    await shot(two, `shared-a-video-${language}`, ['paper'])
    await two.getByRole('button', { name: 'Hand off', exact: true }).click()
    await expect(two.locator('.pb-item').filter({ hasText: 'What was counted and when' })).toBeVisible()
  })

  test(`${language}: one starts January while the other, offline, still answers December`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const a = AGAIN[language]
    const server = new ShareStandIn(baseURL)
    const [ana, basma] = [server.person('ana'), server.person('basma')]
    // December of twelve, its last four still to answer.
    const id = await onTheServer(server, months(language, 1, 12, 4))
    await server.share(id, ana, basma, 'editor')
    const [one, two] = [await enter(browser, server, ana, { viewport: { width: 1440, height: 900 } }), await enter(browser, server, basma, { viewport: { width: 1440, height: 900 } })]
    for (const page of [one, two]) {
      await page.clock.setFixedTime(new Date(JANUARY))
      await page.goto(`/?project=${id}`)
      await expect(page.locator('.count')).toBeVisible({ timeout: 30_000 })
    }
    // Ana gives one answer of December's, which she will want to take back.
    await answer(one, w.yes).click()
    await expect.poll(() => marks(two)).toMatch(/yes - - -$/)

    server.cut(two.context())
    await at(two, 9)
    await answer(two, w.no).click()
    await answer(two, w.yes).click()
    await one.getByRole('menuitem', { name: 'File', exact: true }).click()
    await one.getByRole('menuitem', { name: 'Count again' }).click()
    await paste(one.getByRole('textbox', { name: w.paste }), a.flats.join('\n'))
    await one.locator('.count').getByRole('button', { name: w.start, exact: true }).click()
    await answer(one, w.yes).click()
    server.restore(two.context())

    // What Basma said before she could know of January is kept, and from then on December is closed to her
    // where she stands: the example does not move, and the last of it was never answered.
    await expect(two.locator('.count-given')).toHaveCount(1, { timeout: 30_000 })
    await expect(example(two)).toContainText(w.adverts[11]!)
    await two.keyboard.press('ArrowRight')
    await two.keyboard.press('ArrowLeft')
    await shot(two, `shared-december-closed-${language}`, ['paper'])
    const pile = (page: Page, n: number) => page.locator('.count-pile').nth(n)
    const decemberIs = /yes no yes -$/
    await one.locator('.count-figure').click()
    await two.locator('.count-figure').click()
    for (const page of [one, two]) {
      await expect(page.locator('.count-column')).toHaveCount(2)
      await expect.poll(() => marks(page).then((all) => all.split(' ').slice(5).join(' ')), { timeout: 30_000 }).toMatch(decemberIs)
      await expect(page.locator('.count-column').nth(1).getByRole('button', { name: SHORT[language].goOn })).toHaveCount(0)
    }
    await expect(pile(one, 0).locator('i')).toHaveCount(5)
    await shot(two, `shared-again-${language}`, ['paper'])

    // Basma's Undo is of her own answers, and December's are closed now.
    await two.keyboard.press('ControlOrMeta+z')
    await two.keyboard.press('ControlOrMeta+z')
    await two.waitForTimeout(400)
    for (const page of [one, two]) expect((await marks(page)).split(' ').slice(5).join(' ')).toMatch(decemberIs)
    // Ana takes back her answer and then the Start, and December is open again.
    for (let n = 0; n < 2; n += 1) await one.keyboard.press('ControlOrMeta+z')
    await expect(two.locator('.count-column').nth(1).getByRole('button', { name: SHORT[language].goOn })).toHaveCount(1, { timeout: 30_000 })
  })

  test(`${language}: two people who both count December again while apart`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const a = AGAIN[language]
    const server = new ShareStandIn(baseURL)
    const [ana, basma] = [server.person('ana'), server.person('basma')]
    const id = await onTheServer(server, months(language, 1, 6))
    await server.share(id, ana, basma, 'editor')
    const pages = [await enter(browser, server, ana, { viewport: { width: 1440, height: 900 } }), await enter(browser, server, basma, { viewport: { width: 1440, height: 900 } })]
    for (const page of pages) {
      await page.clock.setFixedTime(new Date(JANUARY))
      await page.goto(`/?project=${id}`)
      await expect(page.locator('.count')).toBeVisible({ timeout: 30_000 })
      server.cut(page.context())
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menuitem', { name: 'Count again' }).click()
      await paste(page.getByRole('textbox', { name: w.paste }), a.flats.join('\n'))
      await page.locator('.count').getByRole('button', { name: w.start, exact: true }).click()
      await answer(page, w.yes).click()
    }
    for (const page of pages) server.restore(page.context())
    for (const page of pages) {
      await page.locator('.count-figure').click()
      await expect(page.locator('.count-column')).toHaveCount(3, { timeout: 30_000 })
      await expect(page.locator('.count-end__yes')).toHaveText(['1', '1', '2'])
    }
    await shot(pages[0]!, `shared-both-again-${language}`, ['paper'])
  })

  for (const role of ['commenter', 'viewer'] as const)
    test(`${language}: a count as a ${role} reads it`, async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const server = new ShareStandIn(baseURL)
      const { basma, id } = await shared(server, language, role, 9)
      const page = await opened(browser, server, basma, id)
      await expect(page.locator('.count-end__yes')).toHaveText('3')
      await expect(page.locator('.count-line')).toHaveCount(3)
      await shot(page, `${role}-${language}`, ['paper'])
      await expect(writeFromIt(page, language)).toHaveAttribute('aria-disabled', 'true')
      const was = await marks(page)
      await page.locator('.count-line').first().getByRole('button').click()
      await expect(answer(page, w.no)).toHaveAttribute('aria-disabled', 'true')
      await answer(page, w.no).click({ force: true })
      for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'y', 'n', 'Delete', 'ControlOrMeta+z']) await page.keyboard.press(key)
      await page.waitForTimeout(400)
      expect(await marks(page)).toBe(was)
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await expect(page.getByRole('menuitem', { name: 'Count again' })).toHaveAttribute('aria-disabled', 'true')
    })
}
