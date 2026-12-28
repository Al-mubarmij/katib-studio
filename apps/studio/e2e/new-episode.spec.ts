/**
 * WHAT EVERY EPISODE HAS, AND STARTING ONE, ON THE DESK (P-1d, ADR 0238, drawings 01, 04 and 05):
 * from the table, the File menu and the palette, from an idea, and what an episode is told when
 * its template changes. The phone's half is `phone-new-episode.spec.ts`; the show is
 * `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { expectGreyed } from './greyed'
import { LANGUAGES, seasonProject, SHOW, STANDING, standingDocuments, writeSeason, type ShowLanguage } from './podcastSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { startsWithUnsavedWords } from './unsavedTemplate'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const rows = (page: Page) => page.getByRole('grid', { name: 'Episodes' }).locator('tr[data-reorder-row]')
const tree = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const headings = (page: Page) => page.locator('.ProseMirror .pc-section h2 .pc-heading-text')
const parts = (page: Page) => page.locator('.ProseMirror .pc-section')
const words = (page: Page, at: number) => parts(page).nth(at).locator('p').first()
const menuitem = (page: Page, name: string) => page.getByRole('menuitem', { name, exact: true })
const file = async (page: Page, group: string) => {
  await menuitem(page, 'File').click()
  await menuitem(page, group).click()
}
const ideaRow = (page: Page) => page.locator('.ed-insp-row').filter({ has: page.locator('.ed-insp-key', { hasText: /^Episode$/ }) })
/** The part of the page the caret is in. */
const caretIn = (page: Page) =>
  page.evaluate(() => {
    const at = document.getSelection()?.anchorNode
    const element = at instanceof Element ? at : at?.parentElement
    const all = [...document.querySelectorAll('.ProseMirror .pc-section')]
    return { part: all.indexOf(element?.closest('.pc-section') as Element), heading: Boolean(element?.closest('h2')) }
  })
/** The caret at the end of a part's first line; keys at a machine's speed act where it was. */
const toEndOf = async (page: Page, at: number) => {
  await words(page, at).click()
  await page.waitForTimeout(80)
  const arabic = await words(page, at).evaluate((line) => getComputedStyle(line).direction === 'rtl')
  await page.keyboard.press(process.platform === 'darwin' ? (arabic ? 'Meta+ArrowLeft' : 'Meta+ArrowRight') : 'End')
  await page.waitForTimeout(80)
}
async function openShow(page: Page, language: ShowLanguage) {
  await writeSeason(page, language, standingDocuments(language))
  await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await expect(rows(page).first()).toBeVisible()
}

for (const language of LANGUAGES) {
  const w = SHOW[language]
  const s = STANDING[language]
  const [intro, , , pause, outro] = w.parts

  test(`${language}: a new episode opens with what every episode has, and the caret in the first part to name`, async ({ page }) => {
    await openShow(page, language)
    const button = page.getByRole('button', { name: 'New episode' })
    expect((await button.boundingBox())!.height).toBeLessThan(36)
    await button.click()
    await expect(page.getByRole('menu', { name: 'New episode' }).getByRole('menuitem')).toHaveText(['Interview', 'Conversation', 'Solo'])
    await shot(page, `${language}-new-episode`)
    await menuitem(page, 'Interview').click()

    // The template's order, its break after the episode's own two topics; what the guest is told stays.
    await expect(headings(page)).toHaveText([intro, '', '', pause, outro])
    await expect(words(page, 0)).toHaveText(s.intro)
    await expect(words(page, 0).locator('strong')).toHaveText(s.intro.slice(0, 5))
    await expect(words(page, 4)).toHaveText(s.outro)
    await expect(page.locator('.ProseMirror')).not.toContainText(s.guest)
    await expect.poll(() => caretIn(page)).toEqual({ part: 1, heading: true })
    await page.keyboard.type(w.parts[1])
    await expect(headings(page).nth(1)).toHaveText(w.parts[1])
    // It is this show's, not a copy of its template's page.
    await expect(page.getByText('Made from')).toHaveCount(0)

    // The latest season, the next number and the template's target.
    const inspector = page.getByRole('region', { name: 'Document', exact: true })
    await expect(inspector.getByRole('spinbutton', { name: 'Season' })).toHaveValue('2')
    await expect(inspector.getByRole('spinbutton', { name: 'Number' })).toHaveAttribute('placeholder', '9')
    await expect(inspector.getByRole('spinbutton', { name: 'Runtime target' })).toHaveValue('45')
    await shot(page, `${language}-a-new-interview`)

    // Undo takes back what was typed in it and never the episode, as for any new document.
    await page.keyboard.press('ControlOrMeta+z')
    await expect(headings(page).nth(1)).toHaveText('')
    await page.keyboard.press('ControlOrMeta+z')
    await expect(headings(page)).toHaveCount(5)

    // The other two Formats, from the File menu: three topics, and one section.
    await file(page, 'New episode')
    await menuitem(page, 'Conversation').click()
    await expect(headings(page)).toHaveText([intro, '', '', '', pause, outro])
    await file(page, 'New episode')
    await menuitem(page, 'Solo').click()
    await expect(headings(page)).toHaveText([intro, '', pause, outro])
  })

  test(`${language}: an idea becomes an episode, keeps its place and names it`, async ({ page }) => {
    await openShow(page, language)
    await tree(page, 'Ideas').click()
    await words(page, 0).click()
    await expect(ideaRow(page)).toBeVisible()
    // Its words and its arrow are on one line.
    expect((await ideaRow(page).getByRole('button', { name: 'Start episode' }).boundingBox())!.height).toBeLessThan(36)
    await ideaRow(page).getByRole('button', { name: 'Start episode' }).click()
    await shot(page, `${language}-start-an-episode`)
    await menuitem(page, 'Interview').click()

    // Its title is the idea's; its notes are the first topic, with the source they were linked to.
    await expect(headings(page)).toHaveText([intro, '', '', pause, outro])
    await expect(tree(page, w.ideas[0])).toBeVisible()
    await expect(words(page, 1)).toHaveText(s.idea)
    await words(page, 1).click()
    await expect(page.getByRole('region', { name: 'Sources' })).toContainText(s.source)

    // The idea is where it was, and goes to its episode; the next one is still to be started.
    await tree(page, 'Ideas').click()
    await expect(headings(page)).toHaveText([...w.ideas])
    await words(page, 0).click()
    const made = ideaRow(page).getByRole('button')
    await expect(made).toHaveText(`9 · ${w.ideas[0]}`)
    await shot(page, `${language}-an-idea-with-its-episode`)
    await words(page, 1).click()
    await expect(ideaRow(page).getByRole('button', { name: 'Start episode' })).toBeVisible()
    await words(page, 0).click()
    await made.click()
    await expect(words(page, 1)).toHaveText(s.idea)

    // In the Trash, it is no longer the idea's.
    await menuitem(page, 'File').click()
    await menuitem(page, `Delete "${w.ideas[0]}"`).click()
    await expect(tree(page, 'Episodes')).toContainText('12')
    await tree(page, 'Ideas').click()
    await words(page, 0).click()
    await expect(ideaRow(page).getByRole('button', { name: 'Start episode' })).toBeVisible()
  })

  test(`${language}: an episode started from an idea has the template's words not saved yet`, ({ page }) => startsWithUnsavedWords(page, language))

  test(`${language}: the template changes, and an episode is offered it part by part`, async ({ page }) => {
    await openShow(page, language)
    for (const format of ['Interview', 'Solo']) {
      await file(page, 'New episode')
      await menuitem(page, format).click()
      await expect(headings(page).first()).toHaveText(intro)
      await expect(words(page, 0)).toHaveText(s.intro)
    }
    // This one's intro is rewritten here, and the other's is as it was taken.
    await toEndOf(page, 0)
    await page.keyboard.type(' 1')
    await page.keyboard.press('ControlOrMeta+s')

    await tree(page, 'Episode template').click()
    await expect(page.locator('.ed-insp-row').filter({ hasText: 'Episodes made from it' })).toContainText('2')
    await toEndOf(page, 0)
    await page.keyboard.type(' 2')
    await page.keyboard.press('ControlOrMeta+s')
    await expect(page.locator('.ed-statusbar')).toContainText(/Saved/)

    const changed = page.getByRole('region', { name: 'Changed in the template' })
    const solo = page.getByRole('treeitem').filter({ hasText: 'Untitled Solo' }).first()
    if (!(await solo.isVisible())) await tree(page, 'Episodes').locator('.pt-chevron, .pt-twisty').first().click()
    await solo.click()
    await expect(words(page, 0)).toHaveText(`${s.intro} 1`)
    await words(page, 0).click()
    await expect(changed).toContainText(`${s.intro} 2`)
    await expect(changed.getByRole('button', { name: 'Use the template’s current text' })).toBeDisabled()
    await expect(changed).toContainText('This part has been rewritten here.')
    await shot(page, `${language}-a-part-the-template-changed`)
    await changed.getByRole('button', { name: 'Mark as caught up' }).click()
    await expect(changed).toHaveCount(0)
    await expect(words(page, 0)).toHaveText(`${s.intro} 1`)
    await page.keyboard.press('ControlOrMeta+s')

    // Nothing changed by itself in the other, and taking the new words is one step of Undo.
    await page.getByRole('treeitem').filter({ hasText: 'Untitled Interview' }).first().click()
    await expect(headings(page)).toHaveCount(5)
    await expect(words(page, 0)).toHaveText(s.intro)
    await words(page, 0).click()
    await changed.getByRole('button', { name: 'Use the template’s current text' }).click()
    await expect(words(page, 0)).toHaveText(`${s.intro} 2`)
    await expect(words(page, 0).locator('strong')).toHaveText(s.intro.slice(0, 5))
    await expect(changed).toHaveCount(0)
    await words(page, 0).click()
    await page.keyboard.press('ControlOrMeta+z')
    await expect(words(page, 0)).toHaveText(s.intro)
    await expect(changed).toBeVisible()
    await changed.getByRole('button', { name: 'Show in template' }).click()
    await expect(headings(page).nth(1)).toHaveText(w.template[1])
  })

  test(`${language}: "The episode" holds its place in the template`, async ({ page }) => {
    await openShow(page, language)
    await tree(page, 'Episode template').click()
    const place = parts(page).nth(1)
    await expect(place.locator('h2')).toHaveText(w.template[1])
    await shot(page, `${language}-the-template`)
    // Nothing is typed in it, and it has no tools of its own.
    await place.click()
    await page.keyboard.type('x')
    await expect(place).toHaveText(w.template[1])
    await expect(place.getByRole('button')).toHaveCount(0)
    const ink = (at: number) => headings(page).nth(at).evaluate((heading) => getComputedStyle(heading).color)
    expect(await ink(1)).not.toBe(await ink(0))
    // It cannot be removed or joined, and it says why.
    await words(page, 0).click()
    await menuitem(page, 'Insert').click()
    const join = menuitem(page, `Join with "${w.template[1]}"`)
    await expect(join).toHaveAttribute('aria-disabled', 'true')
    await join.hover()
    await expect(page.getByRole('tooltip').filter({ hasText: 'Each episode’s own parts go here.' })).toBeVisible()
    await page.keyboard.press('Escape')
    // A part written over or under it is written as anywhere.
    await toEndOf(page, 0)
    await page.keyboard.press('ArrowDown')
    await page.keyboard.type('y')
    await expect(place).toHaveText(w.template[1])
    const { violations } = await new AxeBuilder({ page }).include('.ProseMirror').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
  })

  test(`${language}: a viewer sees both ways to start one greyed, with the reason`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [ana, reader] = [server.person('ana'), server.person('basma')]
    const documents = standingDocuments(language)
    const id = await server.createProject(ana, buildProjectSeed({ project: seasonProject(language, documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
    await server.share(id, ana, reader, 'viewer')
    const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
    server.signIn(context, reader)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(rows(page).first()).toBeVisible({ timeout: 30_000 })
    await expectGreyed(page.getByRole('button', { name: 'New episode' }))
    await tree(page, 'Ideas').click()
    await words(page, 0).click()
    await expectGreyed(ideaRow(page).getByRole('button', { name: 'Start episode' }))
    await context.close()
  })
}

test('an editor starts an episode in a shared show, and the owner has it whole', async ({ browser, baseURL }) => {
  const server = new ShareStandIn(baseURL)
  const people = [server.person('ana'), server.person('basma')] as const
  const documents = standingDocuments('en')
  const id = await server.createProject(people[0], buildProjectSeed({ project: seasonProject('en', documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, people[0], people[1], 'editor')
  const pages = await Promise.all(
    people.map(async (person) => {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: 'en-GB' })
      server.signIn(context, person)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await expect(rows(page).first()).toBeVisible({ timeout: 30_000 })
      return page
    }),
  )
  const [ana, basma] = pages as [Page, Page]
  await tree(basma, 'Ideas').click()
  await words(basma, 0).click()
  await ideaRow(basma).getByRole('button', { name: 'Start episode' }).click()
  await menuitem(basma, 'Solo').click()
  await expect(headings(basma)).toHaveText(['Intro', '', 'Break', 'Outro'])
  await expect(rows(ana)).toHaveCount(10, { timeout: 30_000 })
  await expect(rows(ana).last()).toContainText(SHOW.en.ideas[0])
  await rows(ana).last().getByRole('button', { name: SHOW.en.ideas[0] }).click()
  await expect(words(ana, 0)).toHaveText(STANDING.en.intro)
  await expect(words(ana, 1)).toHaveText(STANDING.en.idea)
  for (const page of pages) await page.context().close()
})

test('the File menu and the palette: an idea to write, an episode to start, and no episode without its template', async ({ page }) => {
  await openShow(page, 'en')
  await menuitem(page, 'File').click()
  await menuitem(page, 'New idea').click()
  await expect(headings(page)).toHaveText([...SHOW.en.ideas, ''])
  await expect.poll(() => caretIn(page)).toEqual({ part: 2, heading: true })
  // A second press goes to the one still empty.
  await menuitem(page, 'File').click()
  await menuitem(page, 'New idea').click()
  await expect(headings(page)).toHaveCount(3)
  await page.keyboard.type('Salt pans')

  await menuitem(page, 'File').click()
  // A count is what a show can be given besides its episodes, its guests and its ideas.
  await expect(page.getByRole('menuitem', { name: /^Add document/ }).first()).not.toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByRole('menuitem', { name: 'New guest' })).toBeVisible()
  await page.keyboard.press('Escape')

  // The idea the writer is in, from where a script's section is made into a Short.
  await menuitem(page, 'Markers').click()
  await menuitem(page, 'Start episode').click()
  await menuitem(page, 'Conversation').click()
  await expect(headings(page)).toHaveCount(6)
  await tree(page, 'Ideas').click()
  await headings(page).nth(2).click()
  await menuitem(page, 'Markers').click()
  await expect(menuitem(page, 'Start episode')).toHaveCount(0)
  await menuitem(page, 'Open “Salt pans”').click()
  await expect(headings(page)).toHaveCount(6)

  await page.keyboard.press('ControlOrMeta+k')
  await page.getByRole('combobox').last().fill('new episode solo')
  await page.keyboard.press('Enter')
  await expect(headings(page)).toHaveText(['Intro', '', 'Break', 'Outro'])
})

test('a show with no template starts an episode with its Format\'s own parts', async ({ page }) => {
  await writeSeason(page, 'en', standingDocuments('en').filter(({ id }) => id !== 'template'))
  await page.getByText(SHOW.en.show, { exact: true }).first().click()
  await page.getByRole('button', { name: 'New episode' }).click()
  await menuitem(page, 'Interview').click()
  await expect(headings(page)).toHaveText(['Intro', '', '', 'Outro'])
  await expect(page.getByRole('spinbutton', { name: 'Season' })).toHaveValue('2')
  await expect(rows(page)).toHaveCount(0)
})

test('the new show with no episodes yet', async ({ page }) => {
  await writeSeason(page, 'en', standingDocuments('en').filter(({ id }) => ['ideas', 'questions', 'template'].includes(id)))
  await page.getByText(SHOW.en.show, { exact: true }).first().click()
  await expect(page.getByText('No episodes yet.').first()).toBeVisible()
  await page.getByRole('button', { name: 'New episode' }).click()
  await shot(page, 'en-the-first-episode')
  await menuitem(page, 'Interview').click()
  await expect(page.getByRole('spinbutton', { name: 'Number' })).toHaveAttribute('placeholder', '1')
  await expect(page.getByRole('spinbutton', { name: 'Season' })).toHaveValue('')
})
