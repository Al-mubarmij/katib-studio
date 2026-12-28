/**
 * ONE PROJECT'S MATERIALS, WITH PEOPLE IN IT (C9-2, ADR 0259 point 2), on the server's own code
 * (`shareStandIn.ts`). A project from before, each material on the page it came into and the call's
 * recording kept on the server: two people add, rename, edit and take out materials at once, one of them
 * with the connection down; a commenter and somebody with the link read all of it and change none; and a
 * studio from before is told to update, keeps what it was writing, and sends it once it has.
 */
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import type { MaterialItem, MaterialPassageLink, StudioDocument } from '@katib/core'
import { canvasSchema } from '@katib/core/canvasSchema'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { projectFromBefore } from '../../../packages/core/src/testSupport/projectFromBefore'
import { BEFORE, CALL_BYTES, pageRow, writing, type BeforeLanguage } from './oldMaterialsHelpers'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { dragAcross } from './wordsInASource'

const FORMATS = ['format.newsletter', 'format.landing-page', 'format.newsletter'] as const

const seedOf = (language: BeforeLanguage) => {
  const before = projectFromBefore(language, 'project.campaign', FORMATS)
  const s = canvasSchema
  const words = (text: string) => (text ? [s.text(text)] : [])
  const manuscript = (page: StudioDocument): unknown =>
    s.node('doc', null, [s.node('title', null, words(page.title)), ...page.sections.map(({ id, title, body }) => s.node('section', { id }, [s.node('heading', null, words(title)), s.node('paragraph', null, words(body))]))]).toJSON()
  return { before, seed: buildProjectSeed({ project: before.project, documents: before.documents, takes: {}, cuts: before.cuts as never, savedLines: [] }, manuscript) }
}

async function open(server: ShareStandIn, context: BrowserContext, person: StandInPerson | null, id: string, language: BeforeLanguage, title: string): Promise<Page> {
  if (person) server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  await page.goto(`/?project=${id}`)
  await expect(writing(page)).toBeVisible()
  await pageRow(page, title).click()
  const { sections } = projectFromBefore(language, 'project.campaign', FORMATS).documents.find((one) => one.title === title)!
  await expect(writing(page)).toContainText(sections[0]!.body.slice(0, 12))
  return page
}
const rows = (page: Page) => page.locator('[data-tree-material-id]')
const showAll = async (page: Page) => {
  const branch = page.locator('[data-materials-branch]')
  if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
}
/** A new material of this name and these words, pasted in from the page that is open. */
async function add(page: Page, title: string, body: string): Promise<void> {
  await page.locator('[data-materials-branch]').hover()
  await page.getByRole('button', { name: 'Add material' }).click()
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
  const pane = page.locator('#mr-pane')
  await expect(pane.getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
  await page.keyboard.insertText(body)
  await page.keyboard.press('Escape')
  await rename(page, title)
}
async function rename(page: Page, title: string): Promise<void> {
  const pane = page.locator('#mr-pane')
  await pane.getByRole('heading', { level: 2 }).dblclick()
  await pane.getByRole('textbox', { name: 'Title', exact: true }).fill(title)
  await page.keyboard.press('Enter')
  await expect(pane.getByRole('heading', { level: 2 })).toHaveText(title)
  await page.getByRole('button', { name: 'Close the materials pane' }).click()
}
async function beside(page: Page, title: string): Promise<void> {
  await rows(page).filter({ hasText: title }).first().click({ button: 'right' })
  await page.locator('.ed-menu-item', { hasText: /^Read .* beside/ }).click()
  await expect(page.locator('#mr-pane .mr-page')).toBeVisible()
}

/** The project's materials and links as the server holds them. */
const onServer = (server: ShareStandIn, id: string) => ({
  shared: server.recordsOf<MaterialItem>(id, 'sharedMaterials'),
  onPages: server.recordsOf<MaterialItem & { documentId: string }>(id, 'materials'),
  links: server.recordsOf<MaterialPassageLink & { documentId: string }>(id, 'passageLinks'),
})

for (const language of ['en', 'ar'] as const) {
  const w = BEFORE[language]
  test.describe(language, () => {
    test.use({ viewport: { width: 1440, height: 900 } })
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => { server = new ShareStandIn(baseURL) })
    test.afterEach(() => server.close())

    test('two people at once, one with the connection down', async ({ browser }) => {
      test.setTimeout(120_000)
      const [ana, ben] = [server.person('ana'), server.person('ben')]
      const { before, seed } = seedOf(language)
      const id = await server.createProject(ana, seed)
      await server.fileBucket.put(`${id}/file-of-hala`, new TextEncoder().encode(CALL_BYTES).buffer, 'audio/mp4')
      await server.share(id, ana, ben, 'editor')
      const contexts = await Promise.all([browser.newContext(STAND_IN_BROWSER), browser.newContext(STAND_IN_BROWSER)])
      const a = await open(server, contexts[0], ana, id, language, w.pages[0])
      const b = await open(server, contexts[1], ben, id, language, w.pages[2])
      for (const page of [a, b]) {
        await showAll(page)
        await expect(rows(page)).toHaveCount(5)
      }
      // Ben, on a page that has none of its own, links to the letter another page stores.
      await writing(b).locator('.pc-para').first().click()
      await beside(b, w.letter)
      await dragAcross(b, '#mr-pane .mr-page', w.letterQuote)
      await b.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
      await expect(writing(b).locator('.pc-source-passage')).toHaveText(w.letterQuote)
      await b.getByRole('button', { name: 'Close the materials pane' }).click()

      // Both add one in the same moment.
      const [hers, his] = language === 'ar' ? ['مراجعات من ريم Google', 'ملاحظات بن'] : ['Reviews from Reem', 'Notes by Ben']
      await Promise.all([add(a, hers, 'one'), add(b, his, 'two')])
      for (const page of [a, b]) await expect(rows(page)).toHaveCount(7)

      // Ben's connection goes. He renames the letter and adds one more; Ana edits the shared one and takes out the report.
      server.cut(contexts[1])
      const [renamed, late] = language === 'ar' ? ['رسالة ريان، الأخيرة', 'فكرة في الطائرة'] : ['The last letter from Rayan', 'A thought on the plane']
      await beside(b, w.letter)
      await rename(b, renamed)
      await add(b, late, 'three')
      await beside(a, w.shared)
      const more = language === 'ar' ? 'بلا وعود.' : 'No promises.'
      await a.locator('#mr-pane').getByRole('button', { name: /More actions/ }).click()
      await a.getByRole('menu').getByRole('menuitem', { name: 'Edit', exact: true }).click()
      await expect(a.locator('#mr-pane').getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
      await a.keyboard.press('ControlOrMeta+End')
      await a.keyboard.press('End')
      await a.keyboard.insertText(` ${more}`)
      await a.keyboard.press('Escape')
      await a.getByRole('button', { name: 'Close the materials pane' }).click()
      await rows(a).filter({ hasText: w.report.slice(0, 6) }).click({ button: 'right' })
      await a.locator('.ed-menu-item', { hasText: /^Remove "/ }).click()
      await expect(rows(a)).toHaveCount(6)
      server.restore(contexts[1])

      // Everybody's work, on both screens and on the server: seven and one more, less the report.
      for (const page of [a, b]) {
        await expect(rows(page)).toHaveCount(7, { timeout: 40_000 })
        for (const title of [renamed, late, hers, his, w.shared]) await expect(rows(page).filter({ hasText: title.slice(0, 7) }), title).not.toHaveCount(0)
      }
      await expect.poll(() => onServer(server, id).shared.map(({ title }) => title).sort()).toEqual([w.shared, hers, his, late].sort())
      const now = onServer(server, id)
      expect(now.shared.find(({ title }) => title === w.shared)?.body).toContain(more)
      // The older ones are where they were, renamed there; no word of the call moved.
      expect(now.onPages.map(({ title, documentId }) => [title, documentId]).sort()).toEqual([[w.call, 'old-page-1'], [renamed, 'old-page-2'], [w.call, 'old-page-2']].sort())
      expect(now.onPages.find(({ id: one }) => one === 'old-call')?.body).toBe(w.callBody)
      for (const link of now.links) expect([link.material.state, link.manuscript.state]).toEqual(['attached', 'attached'])
      expect(now.links.filter(({ documentId }) => documentId === before.documents[2]!.id).map(({ material }) => material.materialId)).toEqual(['old-letter'])
      expect([...server.fileBucket.objects.keys()]).toEqual([`${id}/file-of-hala`])
      await Promise.all(contexts.map((context) => context.close()))
    })

    test('a studio from before: told to update, what it writes waits, and goes once it has', async ({ browser }) => {
      test.setTimeout(90_000)
      const [ana, ben] = [server.person('ana'), server.person('ben')]
      const id = await server.createProject(ana, seedOf(language).seed)
      await server.share(id, ana, ben, 'editor')
      const contexts = await Promise.all([browser.newContext(STAND_IN_BROWSER), browser.newContext(STAND_IN_BROWSER)])
      const a = await open(server, contexts[0], ana, id, language, w.pages[0])
      const b = await open(server, contexts[1], ben, id, language, w.pages[2])
      // The server moves on while Ben's tab is open: his socket drops, and is refused as too old.
      server.older(contexts[1], 7)
      server.cut(contexts[1])
      server.restore(contexts[1])
      await writing(b).locator('.pc-para').first().click()
      await b.keyboard.press('End')
      await b.waitForTimeout(100)
      await b.keyboard.insertText(' · 7')
      await expect(writing(b)).toContainText('· 7')
      // Ana works on meanwhile.
      await showAll(a)
      await add(a, language === 'ar' ? 'مادة جديدة' : 'A new one', 'four')
      await b.waitForTimeout(2_000)
      expect(server.textOf(id, 'old-page-3'), 'nothing of his has gone').not.toContain('· 7')
      await expect(writing(b)).toContainText('· 7')
      server.older(contexts[1], null)
      await b.reload()
      await expect.poll(() => server.textOf(id, 'old-page-3'), { timeout: 30_000 }).toContain('· 7')
      await pageRow(b, w.pages[2]).click()
      await showAll(b)
      await expect(rows(b)).toHaveCount(6)
      await Promise.all(contexts.map((context) => context.close()))
    })

    test('a commenter and somebody with the link read all of them, and change none', async ({ browser }) => {
      test.setTimeout(90_000)
      const [ana, cam] = [server.person('ana'), server.person('cam')]
      const id = await server.createProject(ana, seedOf(language).seed)
      await server.share(id, ana, cam, 'commenter')
      await server.setLinkAccess(id, ana, 'viewer')
      for (const person of [cam, null]) {
        const context = await browser.newContext(STAND_IN_BROWSER)
        const page = await open(server, context, person, id, language, w.pages[2])
        await showAll(page)
        await expect(rows(page)).toHaveCount(5)
        await rows(page).filter({ hasText: w.letter }).click()
        await expect(page.locator('.mr-page')).toContainText(w.letterQuote)
        await expect(page.getByRole('button', { name: 'Add material' })).toBeDisabled()
        await rows(page).filter({ hasText: w.letter }).click({ button: 'right' })
        for (const act of await page.locator('.ed-menu-item', { hasText: /^(Remove|Delete) "/ }).all()) await expect(act).toBeDisabled()
        await page.keyboard.press('Escape')
        await context.close()
      }
      expect(onServer(server, id).onPages).toHaveLength(4)
    })
  })
}
