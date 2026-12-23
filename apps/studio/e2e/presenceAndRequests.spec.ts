/**
 * Who is here, requests and ownership in a shared project (S-16; ADR 0236): pressing a face
 * follows that person from document to document until Stop following, a press on the page, or
 * the same face again (`reference/patterns/following-a-collaborator.md`); a face shows the
 * account's picture and fades while that person's tab is out of sight
 * (`faces-of-who-is-here.md`), and the project tree shows no faces. A commenter's "Request edit
 * access" sends a note; the owner sees a dot on Share, reviews the request with its note and
 * approves it with Notify unticked (`a-waiting-access-request.md`). One ownership transfer waits
 * at a time, and the person it waits for answers "Accept ownership?" (`transferring-ownership.md`).
 * A person's name on their caret never turns the paragraph it stands in.
 *
 * Two or three browsers on the stand-in (`shareStandIn.ts`, the server's own routes and object).
 * Each check runs with a project and people's names in English and in Arabic, at 1440×900. A
 * hidden tab is the page's own `visibilitychange` with `visibilityState` set to hidden: a test
 * browser cannot put a tab behind another one for the page to hear.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { canvasSchema } from '@katib/core/canvasSchema'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1440, height: 900 }
const PICTURE = 'https://lh3.googleusercontent.com/a/ben-e2e=s96-c'
/** A 1×1 PNG, standing in for Google's picture server. */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')

const CONTENT = {
  en: {
    project: 'Episode 12',
    one: { title: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
    two: { title: 'Episode 12 notes', heading: 'Sources', body: 'The council minutes, page four.' },
    names: { ana: 'Ana Silva', ben: 'Ben Okafor', cy: 'Cy Haddad', vic: 'Vic Moreau' },
    note: 'I edit the next episode.',
  },
  ar: {
    project: 'الحلقة ١٢',
    one: { title: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
    two: { title: 'ملاحظات الحلقة ١٢', heading: 'المصادر', body: 'محضر المجلس، الصفحة الرابعة.' },
    names: { ana: 'آنا سيلفا', ben: 'بن أوكافور', cy: 'سي حداد', vic: 'فيك مورو' },
    note: 'أنا من يحرر الحلقة القادمة.',
  },
} as const
type Language = keyof typeof CONTENT

const SHOTS = new URL('../e2e-shots/S-16/', import.meta.url)

async function shot(page: Page, name: string, browserName: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: new URL(`${browserName}-${name}.png`, SHOTS).pathname })
}

/** A two-document project as a studio sends it to `POST /api/projects`. */
function twoDocumentSeed(content: (typeof CONTENT)[Language]): unknown {
  const now = '2026-10-16T09:00:00.000Z'
  const s = canvasSchema
  const documents = (['one', 'two'] as const).map((key) => ({
    id: `doc-${key}`,
    projectId: 'project-seeded',
    title: content[key].title,
    formatId: 'format.long-video',
    status: 'draft' as const,
    sections: [{ id: `${key}-s1`, title: content[key].heading, body: content[key].body }],
    notes: '',
    materials: [],
    createdAt: now,
    updatedAt: now,
  }))
  const project = { id: 'project-seeded', title: content.project, createdAt: now, updatedAt: now, documentIds: documents.map((document) => document.id), sharedMaterials: [], metadata: { projectTypeId: 'project.long-video' } }
  return buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] }, (document) => {
    const key = document.id === 'doc-one' ? 'one' : 'two'
    return s
      .node('doc', null, [
        s.node('title', null, [s.text(content[key].title)]),
        s.node('section', { id: `${key}-s1` }, [s.node('heading', null, [s.text(content[key].heading)]), s.node('paragraph', null, [s.text(content[key].body)])]),
      ])
      .toJSON()
  })
}

/** The account for `key`, named in the test's language. */
function personNamed(server: ShareStandIn, key: keyof (typeof CONTENT)['en']['names'], language: Language): StandInPerson {
  const person = server.person(key)
  const name = CONTENT[language].names[key]
  server.sqlite.prepare('UPDATE "user" SET name = ? WHERE id = ?').run(name, person.id)
  return { ...person, name }
}

/** A desk on the stand-in, signed in as `person`, with the project open from its link. */
async function openProject(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  await context.route('https://lh3.googleusercontent.com/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }))
  const page = await context.newPage()
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(CONTENT[language].one.body)
  return { context, page }
}

/** The page's own tab going out of sight, or coming back. */
async function setHidden(page: Page, hidden: boolean): Promise<void> {
  await page.evaluate((hide) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hide ? 'hidden' : 'visible') })
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hide })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
}

const faces = (page: Page) => page.getByRole('list', { name: 'People here' })

for (const language of ['en', 'ar'] as const) {
  const content = CONTENT[language]
  test.describe(`presence, requests and ownership (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: ShareStandIn
    test.beforeEach(({ baseURL }) => {
      server = new ShareStandIn(baseURL)
    })
    test.afterEach(() => {
      server.close()
    })

    test('a face shows the picture and fades while its tab is hidden; pressing it follows that person until Stop following', async ({ browser, browserName }) => {
      const ana = personNamed(server, 'ana', language)
      const ben = personNamed(server, 'ben', language)
      server.setPicture(ben, PICTURE)
      const id = await server.createProject(ana, twoDocumentSeed(content))
      await server.share(id, ana, ben, 'editor')
      const follower = await openProject(browser, server, ana, id, language)
      const followed = await openProject(browser, server, ben, id, language)

      // Ana sees Ben's picture in his face; Ben sees Ana's initial, as she has no picture.
      const benFace = faces(follower.page).getByRole('button', { name: ben.name })
      await expect(benFace).toBeVisible()
      const picture = benFace.locator('img.people-picture')
      await expect(picture).toHaveAttribute('src', PICTURE)
      await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
      const anaFace = faces(followed.page).getByRole('button', { name: ana.name })
      await expect(anaFace).toBeVisible()
      await expect(anaFace.locator('img')).toHaveCount(0)
      // No faces in the project tree (S-16).
      await expect(follower.page.locator('.pt-people, .pt-face')).toHaveCount(0)

      // Ben's tab goes out of sight: his face fades, and comes back with him.
      await setHidden(followed.page, true)
      await expect(benFace).toHaveAttribute('data-away', '')
      expect(Number(await benFace.evaluate((element) => getComputedStyle(element).opacity))).toBeCloseTo(0.7, 2)
      await shot(follower.page, `${language}-away`, browserName)
      await setHidden(followed.page, false)
      await expect(benFace).not.toHaveAttribute('data-away', '')

      // Ana presses Ben's face: the face pressed, his name and Stop following in the bar, the
      // page bordered in his colour.
      await benFace.click()
      await expect(benFace).toHaveAttribute('aria-pressed', 'true')
      const name = follower.page.locator('.people-following .role-pill')
      await expect(name).toHaveText(ben.name)
      const stop = follower.page.getByRole('button', { name: 'Stop following' })
      await expect(stop).toBeVisible()
      const outline = () => follower.page.locator('.ed-centre').evaluate((element) => getComputedStyle(element).outlineStyle)
      await expect.poll(outline).toBe('solid')
      const colour = await follower.page.locator('.ed-centre').evaluate((element) => getComputedStyle(element).outlineColor)
      const ring = await benFace.evaluate((element) => getComputedStyle(element).borderTopColor)
      expect(colour).toBe(ring)
      // The bar holds it all on one line, inside the window.
      const bar = await follower.page.locator('.ed-menubar').first().boundingBox()
      for (const part of [name, stop, benFace]) {
        const box = (await part.boundingBox())!
        expect(box.y).toBeGreaterThanOrEqual(bar!.y - 1)
        expect(box.y + box.height).toBeLessThanOrEqual(bar!.y + bar!.height + 1)
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(DESK.width)
      }
      await shot(follower.page, `${language}-following`, browserName)

      // Ben opens the notes and puts his caret in them: Ana goes with him.
      await followed.page.locator('[data-tree-document-id="doc-two"]').click()
      await expect(followed.page.locator('.ProseMirror').first()).toContainText(content.two.body)
      await followed.page.locator('.ProseMirror .pc-para').first().click()
      await expect(follower.page.locator('.ProseMirror').first()).toContainText(content.two.body)
      await expect(benFace).toHaveAttribute('aria-pressed', 'true')
      await shot(follower.page, `${language}-followed-to-notes`, browserName)
      // And back to the script.
      await followed.page.locator('[data-tree-document-id="doc-one"]').click()
      await expect(followed.page.locator('.ProseMirror').first()).toContainText(content.one.body)
      await followed.page.locator('.ProseMirror .pc-para').first().click()
      await expect(follower.page.locator('.ProseMirror').first()).toContainText(content.one.body)

      // Stop following ends it: Ana stays where she is when Ben moves on.
      await stop.click()
      await expect(benFace).toHaveAttribute('aria-pressed', 'false')
      await expect(stop).toHaveCount(0)
      await expect.poll(outline).toBe('none')
      await followed.page.locator('[data-tree-document-id="doc-two"]').click()
      await followed.page.locator('.ProseMirror .pc-para').first().click()
      await expect.poll(() => follower.page.evaluate(() => document.documentElement.dataset.following ?? null)).toBeNull()
      await follower.page.waitForTimeout(1_000)
      await expect(follower.page.locator('.ProseMirror').first()).toContainText(content.one.body)

      // Following again, a press on her own page ends it, as Figma's does.
      await benFace.click()
      await expect(follower.page.locator('.ProseMirror').first()).toContainText(content.two.body)
      await follower.page.locator('.ProseMirror .pc-para').first().click()
      await expect(benFace).toHaveAttribute('aria-pressed', 'false')
      await expect(follower.page.getByRole('button', { name: 'Stop following' })).toHaveCount(0)
      await follower.context.close()
      await followed.context.close()
    })

    test("a person whose name is in the other script leaves the paragraph's direction alone, their caret at its start", async ({ browser, browserName }) => {
      const other = language === 'ar' ? 'en' : 'ar'
      const direction = language === 'ar' ? 'rtl' : 'ltr'
      const ana = personNamed(server, 'ana', language)
      const ben = personNamed(server, 'ben', other)
      const id = await server.createProject(ana, twoDocumentSeed(content))
      await server.share(id, ana, ben, 'editor')
      const seen = await openProject(browser, server, ana, id, language)
      const writes = await openProject(browser, server, ben, id, language)
      const paragraph = seen.page.locator('.ProseMirror .pc-para').first()
      await expect(paragraph).toHaveCSS('direction', direction)

      // Ben's caret goes before the paragraph's first letter.
      await writes.page.locator('.ProseMirror .pc-para').first().click()
      await writes.page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
      await writes.page.evaluate(() => {
        const words = document.createTreeWalker(document.querySelector('.ProseMirror .pc-para')!, NodeFilter.SHOW_TEXT, {
          acceptNode: (node) => (node.parentElement?.closest('.ProseMirror-widget') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
        })
        getSelection()!.collapse(words.nextNode(), 0)
      })
      const caret = paragraph.locator('.people-caret', { hasText: CONTENT[other].names.ben })
      await expect(caret).toBeVisible()
      // At the start: nothing of the paragraph's own words stands before it.
      await expect
        .poll(() =>
          caret.evaluate((element) => {
            const before = document.createRange()
            before.setStart(element.closest('.pc-para')!, 0)
            before.setEndBefore(element)
            return before.toString()
          }),
        )
        .toBe('')
      await shot(seen.page, `${language}-caret-name-other-script`, browserName)
      await expect(paragraph).toHaveCSS('direction', direction)
      await seen.context.close()
      await writes.context.close()
    })

    test("a commenter's Request edit access sends a note; the owner sees the dot on Share, reviews it, and approves with Notify unticked", async ({ browser, browserName }) => {
      const ana = personNamed(server, 'ana', language)
      const vic = personNamed(server, 'vic', language)
      const id = await server.createProject(ana, twoDocumentSeed(content))
      await server.share(id, ana, vic, 'commenter')
      const owner = await openProject(browser, server, ana, id, language)
      const asker = await openProject(browser, server, vic, id, language)
      const share = owner.page.locator('.share-button', { hasText: 'Share' })
      await expect(share).toBeVisible()
      expect(await owner.page.evaluate(() => document.documentElement.dataset.requests ?? null)).toBeNull()

      // Vic's corner: the mode button in Suggesting (S-17), then Request edit access, on one line inside the bar.
      await expect(asker.page.locator('.mode-button')).toContainText('Suggesting')
      const ask = asker.page.getByRole('button', { name: 'Request edit access' })
      await expect(ask).toBeVisible()
      const bar = (await asker.page.locator('.ed-menubar').first().boundingBox())!
      const box = (await ask.boundingBox())!
      expect(box.y + box.height).toBeLessThanOrEqual(bar.y + bar.height + 1)
      expect(box.x + box.width).toBeLessThanOrEqual(DESK.width)
      await shot(asker.page, `${language}-request-edit-access`, browserName)
      await ask.click()
      const window = asker.page.getByRole('dialog', { name: 'Request edit access' })
      await expect(window).toBeVisible()
      const note = window.getByRole('textbox', { name: 'Request edit access' })
      await expect(note).toBeFocused()
      await note.fill(content.note)
      await shot(asker.page, `${language}-request-note`, browserName)
      await window.getByRole('button', { name: 'Send request' }).click()
      await expect(window).toHaveCount(0)
      await expect(asker.page.getByText('Your request to edit was sent.')).toBeVisible()

      // Ana's Share carries the dot, named for a screen reader.
      await expect.poll(() => owner.page.evaluate(() => document.documentElement.dataset.requests ?? null)).not.toBeNull()
      const dot = await share.evaluate((element) => {
        const after = getComputedStyle(element, '::after')
        return { content: after.content, width: after.width, background: after.backgroundColor }
      })
      expect(dot.content).not.toBe('none')
      expect(dot.width).toBe('8px')
      await shot(owner.page, `${language}-dot-on-share`, browserName)

      // Share: Pending access requests, then Review shows Vic, the note and the choices.
      await share.click()
      const dialog = owner.page.getByRole('dialog', { name: `Share “${content.project}”` })
      await expect(dialog.getByRole('heading', { name: 'Pending access requests' })).toBeVisible()
      await dialog.getByRole('button', { name: 'Review' }).click()
      await expect(dialog.getByText(content.note)).toBeVisible()
      // The request's own row, in the requests' region: Vic is in the list below it too.
      const requests = dialog.getByRole('region', { name: 'Pending access requests' })
      await requests.getByRole('combobox', { name: `Role for ${vic.name}` }).selectOption('editor')
      const notify = requests.getByRole('checkbox', { name: 'Notify' })
      await expect(notify).toBeChecked()
      await notify.uncheck()
      await shot(owner.page, `${language}-review`, browserName)
      const mailBefore = server.mail.sent.length
      await requests.getByRole('button', { name: 'Approve' }).click()

      // Vic is an editor, no email went, the dot is gone, and Vic's page is his to write.
      await expect.poll(() => server.members(id).find((member) => member.userId === vic.id)?.role).toBe('editor')
      await expect(dialog.getByRole('heading', { name: 'Pending access requests' })).toHaveCount(0)
      expect(server.mail.sent.slice(mailBefore).filter((email) => email.to === vic.email)).toHaveLength(0)
      await expect.poll(() => owner.page.evaluate(() => document.documentElement.dataset.requests ?? null)).toBeNull()
      await expect(asker.page.locator('.role-pill')).toHaveCount(0)
      await expect(asker.page.getByRole('button', { name: 'Request edit access' })).toHaveCount(0)
      await owner.context.close()
      await asker.context.close()
    })

    test('one ownership transfer waits at a time, and the person it waits for accepts it from Accept ownership?', async ({ browser, browserName }) => {
      const ana = personNamed(server, 'ana', language)
      const ben = personNamed(server, 'ben', language)
      const cy = personNamed(server, 'cy', language)
      const id = await server.createProject(ana, twoDocumentSeed(content))
      await server.share(id, ana, ben, 'editor')
      await server.share(id, ana, cy, 'viewer')
      const owner = await openProject(browser, server, ana, id, language)
      await owner.page.locator('.share-button', { hasText: 'Share' }).click()
      const dialog = owner.page.getByRole('dialog', { name: `Share “${content.project}”` })
      await dialog.getByRole('combobox', { name: `Role for ${ben.name}` }).selectOption('transfer')
      // Sent as it is picked, with no question first.
      await expect(dialog.getByText('Pending owner')).toBeVisible()
      await expect(owner.page.getByRole('dialog')).toHaveCount(1)
      const cyTransfer = dialog.getByRole('combobox', { name: `Role for ${cy.name}` }).locator('option[value="transfer"]')
      await expect(cyTransfer).toBeDisabled()
      await shot(owner.page, `${language}-transfer-waiting`, browserName)

      const offered = await openProject(browser, server, ben, id, language)
      // Opening the project opens Share for the person a transfer waits for (S-8).
      const theirs = offered.page.getByRole('dialog', { name: `Share “${content.project}”` })
      const question = theirs.getByRole('button', { name: 'Accept ownership?' })
      await expect(question).toBeVisible()
      await expect(theirs.getByRole('button', { name: 'Accept', exact: true })).toHaveCount(0)
      await question.click()
      await expect(question).toHaveAttribute('aria-expanded', 'true')
      await expect(theirs.getByRole('button', { name: 'Decline' })).toBeVisible()
      await shot(offered.page, `${language}-accept-ownership`, browserName)
      await theirs.getByRole('button', { name: 'Accept', exact: true }).click()
      await expect
        .poll(() => (server.sqlite.prepare('SELECT owner_user_id AS owner FROM shared_project WHERE id = ?').get(id) as { owner: string }).owner)
        .toBe(ben.id)
      await expect(theirs.getByRole('button', { name: 'Accept ownership?' })).toHaveCount(0)
      await owner.context.close()
      await offered.context.close()
    })
  })
}
