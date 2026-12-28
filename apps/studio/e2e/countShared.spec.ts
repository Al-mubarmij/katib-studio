/**
 * A COUNT WITH OTHER PEOPLE IN IT (ADR 0261, ADR 0236): two people answer one pile at once, one of them
 * offline, and both end with every example answered once; Undo takes back your own last press and never
 * theirs; a commenter and a viewer read the count and cannot answer.
 */
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import type { Project, StudioDocument } from '@katib/core'
import { answer, COUNT, example, LANGUAGES, shot, type CountLanguage } from './countSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
const NOW = '2026-12-27T09:00:00.000Z'

/** Twelve adverts, the first `done` of them answered. */
const records = (language: CountLanguage, done: number) => {
  const w = COUNT[language]
  const document = {
    id: 'count', projectId: 'homes', title: w.question, formatId: 'format.count', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: [{ id: 'none', title: '', body: '' }],
    piles: [{ id: 'flats', name: w.pile, day: '2026-12-27' }],
    counted: w.adverts.slice(0, 12).map((text, n) => ({ id: `a${n}`, pile: 'flats', text, ...(n < done && { answer: n % 3 === 1 ? 'yes' : 'no' }) })),
  } as unknown as StudioDocument
  const project = {
    id: 'homes', title: w.pile, createdAt: NOW, updatedAt: NOW, documentIds: ['count'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.count', nameChosen: true, ...(language === 'ar' && { language: ['ar'] }) },
  } as unknown as Project
  return { project, documents: [document] }
}

async function shared(server: ShareStandIn, language: CountLanguage, role: 'editor' | 'commenter' | 'viewer', done = 0) {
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

  for (const role of ['commenter', 'viewer'] as const)
    test(`${language}: a count as a ${role} reads it`, async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const server = new ShareStandIn(baseURL)
      const { basma, id } = await shared(server, language, role, 9)
      const page = await opened(browser, server, basma, id)
      await expect(page.locator('.count-end__yes')).toHaveText('3')
      await expect(page.locator('.count-line')).toHaveCount(3)
      await shot(page, `${role}-${language}`, ['paper'])
      const was = await marks(page)
      await page.locator('.count-line').first().getByRole('button').click()
      await expect(answer(page, w.no)).toHaveAttribute('aria-disabled', 'true')
      await answer(page, w.no).click({ force: true })
      for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'y', 'n', 'Delete', 'ControlOrMeta+z']) await page.keyboard.press(key)
      await page.waitForTimeout(400)
      expect(await marks(page)).toBe(was)
    })
}
