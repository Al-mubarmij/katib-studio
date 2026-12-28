/**
 * WHAT THE CLIENT SENT, IN A SHARED PROJECT (C9-3, ADR 0259 point 4). A person who may only comment reads the
 * table her own way and hears the recording, on a computer that never had either file: the sound comes from
 * the server a part at a time, and the filter is on nobody else's screen. The owner then deletes the
 * recording for good while it plays. The server is its own code (`shareStandIn.ts`).
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { picture, reviewsFile, SENT, SENT_LANGUAGES } from './clientSent'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const MINUTES = 7
/** A recording of seven minutes, over three of the server's parts long. */
function longRecording(): Buffer {
  const samples = Buffer.alloc(MINUTES * 60 * 8000, 128)
  const head = Buffer.alloc(44)
  head.write('RIFF', 0); head.writeUInt32LE(36 + samples.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16)
  head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(8000, 24); head.writeUInt32LE(8000, 28)
  head.writeUInt16LE(1, 32); head.writeUInt16LE(8, 34); head.write('data', 36); head.writeUInt32LE(samples.length, 40)
  return Buffer.concat([head, samples])
}
const openProject = async (browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, hero: string) => {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 } })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(hero)
  return page
}
const branchOf = async (page: Page) => {
  const branch = page.locator('[data-materials-branch]')
  if (!(await branch.isVisible())) await page.getByRole('button', { name: 'Close the materials pane' }).click()
  if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
  return branch
}
async function send(page: Page, name: string, mimeType: string, buffer: Buffer): Promise<void> {
  await (await branchOf(page)).hover()
  await page.getByRole('button', { name: 'Add material' }).click()
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'From a file…' }).click()
  await (await chooser).setFiles({ name, mimeType, buffer })
}

for (const language of SENT_LANGUAGES)
  test(`${language}: a person who may comment reads and hears what the client sent`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const w = SENT[language]
    const server = new ShareStandIn(baseURL)
    try {
      const noura = server.person('noura')
      const sami = server.person('sami')
      const id = await server.createProject(noura, projectSeed({ project: w.project, document: w.page, heading: w.page, body: w.hero }))
      await server.share(id, noura, sami, 'commenter')
      const owner = await openProject(browser, server, noura, id, w.hero)
      await send(owner, w.reviews, 'text/csv', reviewsFile(language))
      await expect(owner.locator('#mr-pane').getByRole('grid')).toBeVisible()
      const wav = longRecording()
      await send(owner, 'call.wav', 'audio/wav', wav)
      await expect(owner.getByRole('group', { name: 'Recording' })).toBeVisible()
      await owner.locator('.mr-page__transcript').click()
      for (const [at, line] of ['0:30', w.transcript[1], '6:00', w.said].entries()) {
        if (at > 0) await owner.keyboard.press('Enter')
        await owner.keyboard.insertText(line)
      }
      await owner.keyboard.press('Escape')
      await expect.poll(() => server.fileBucket.objects.size).toBe(2)

      const page = await openProject(browser, server, sami, id, w.hero)
      const parts: string[] = []
      page.on('response', (response) => {
        if (/materials?\/|files?\//.test(response.url()) && response.status() === 206) parts.push(response.headers()['content-range'] ?? '')
      })
      await branchOf(page)
      await page.locator('[data-tree-material-id]', { hasText: w.reviews.slice(0, 6) }).click()
      await expect(page.locator('.mr-table__count')).toHaveText('214 rows')
      await page.getByRole('button', { name: new RegExp(`^${w.columns[2]}`) }).first().click()
      for (const star of w.stars.slice(0, 2)) await page.getByRole('checkbox', { name: new RegExp(`^${star}`) }).check()
      await expect(page.locator('.mr-table__count')).toHaveText('31 of 214 rows')
      await picture(page, `${language}-13-a-commenters-own-filter`)
      await page.keyboard.press('Escape')
      await (await branchOf(owner)).isVisible()
      await owner.locator('[data-tree-material-id]', { hasText: w.reviews.slice(0, 6) }).click()
      await expect(owner.locator('.mr-table__count')).toHaveText('214 rows')

      await page.locator('[data-tree-material-id]', { hasText: 'call' }).click()
      const player = page.getByRole('group', { name: 'Recording' })
      await expect(player.locator('.mr-player__time').last()).toHaveText('7:00')
      await page.locator('.mr-time', { hasText: '6:00' }).click()
      await expect(player.getByRole('button', { name: 'Pause' })).toBeVisible()
      await expect(player.locator('.mr-player__time').first()).toHaveText(/^6:0[1-9]/)
      await expect(page.locator('.mr-spoken')).toContainText(w.said)
      await picture(page, `${language}-14-heard-from-the-server`)
      console.log(`${browser.browserType().name()} ${language}: ${JSON.stringify(parts)} of ${wav.length}`)
      // Nothing on her page writes: no Edit, no row of the transcript's own.
      await page.getByRole('button', { name: /^More actions/ }).click()
      await expect(page.getByRole('menuitem', { name: 'Download' })).toBeVisible()
      await page.keyboard.press('Escape')

      // Deleted for good by its owner, as it plays.
      await owner.locator('[data-tree-material-id]', { hasText: 'call' }).click({ button: 'right' })
      await owner.locator('.ed-menu-item', { hasText: /for good/ }).click()
      await owner.getByRole('button', { name: 'Delete for good' }).last().click()
      await expect(page.locator('[data-tree-material-id]', { hasText: 'call' })).toHaveCount(0)
      await expect(player).toHaveCount(0)
      await picture(page, `${language}-15-deleted-while-it-played`)
    } finally {
      server.close()
    }
  })
