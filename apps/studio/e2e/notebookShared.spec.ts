/**
 * ONE NOTEBOOK ON EVERY DEVICE (ADR 0262 NB-1). Two devices of one person each start a Notebook before
 * they ever meet; once both are signed in there is one, with both devices' notes in it, and a line typed
 * on one is on the other. The server is its own code (`shareStandIn.ts`).
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { signInWithCode } from './accountHelpers'
import { reloadInLibrary } from './library'
import { caretAfter, NOTE, notesKept, pageOf, shot, THREAD, typeLines } from './notebookSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const DESK = { width: 1440, height: 900 }
const side = (page: Page) => page.getByRole('region', { name: 'Notebook' })

async function deviceWith(browser: Browser, server: ShareStandIn, line: string) {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK })
  await server.attach(context)
  const page = await context.newPage()
  await page.goto('/')
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toBeFocused()
  await typeLines(page, [line])
  await expect.poll(async () => (await notesKept(page)).map(({ title }) => title)).toEqual([line])
  await page.getByRole('button', { name: 'Back to the Library' }).click()
  return { context, page }
}

test('two devices that each began a Notebook have one after they sign in, with every note, and it follows the writer', async ({ browser, baseURL }) => {
  const server = new ShareStandIn(baseURL)
  const ana = server.person('ana')
  try {
    const one = await deviceWith(browser, server, NOTE.en.first)
    const two = await deviceWith(browser, server, NOTE.ar.first)
    for (const { page } of [one, two]) {
      await signInWithCode(page, 'ana@example.com')
      // Its own copy is let go once the account has it.
      await expect.poll(() => notesKept(page), { timeout: 30_000 }).toEqual([])
    }
    expect(server.ownedBy(ana).map(({ name }) => name)).toEqual(['Notebook'])

    for (const { page } of [one, two]) {
      // The first device signed in before the second's note was there: its list is read again.
      await reloadInLibrary(page)
      await expect(page.getByRole('button', { name: 'Notebook, 2 notes' })).toBeVisible({ timeout: 20_000 })
      // It is above the projects and in no list of them.
      await expect(page.getByRole('button', { name: 'Open Notebook' })).toHaveCount(0)
      await page.getByRole('button', { name: 'Notebook, 2 notes' }).click()
      await expect(side(page).locator('.nb-row')).toHaveCount(2)
    }
    await shot(one.page, 'on-the-account')

    // A line typed on one is on the other, and a new note too.
    await side(one.page).getByRole('button', { name: NOTE.ar.first }).click()
    await side(two.page).getByRole('button', { name: NOTE.ar.first }).click()
    await expect(pageOf(one.page)).toContainText(NOTE.ar.first)
    await pageOf(one.page).locator('p').last().click()
    // The page takes its caret from a press a moment later: a Return pressed at once is at the old one.
    await one.page.waitForTimeout(100)
    await one.page.keyboard.press('ControlOrMeta+ArrowDown')
    await one.page.waitForTimeout(100)
    await one.page.keyboard.press('Enter')
    await typeLines(one.page, [NOTE.ar.second])
    await expect(pageOf(two.page)).toContainText(NOTE.ar.second, { timeout: 20_000 })
    await side(two.page).getByRole('button', { name: 'New note' }).click()
    await expect(pageOf(two.page)).toBeFocused()
    await typeLines(two.page, [NOTE.en.second])
    await expect(side(one.page).getByRole('button', { name: NOTE.en.second })).toBeVisible({ timeout: 20_000 })

    // Thrown away on one, it leaves the other, and comes back from either's Trash.
    await side(one.page).getByRole('button', { name: NOTE.en.second }).click({ button: 'right' })
    await one.page.getByRole('menuitem', { name: 'Move to trash' }).click()
    await expect(side(two.page).locator('.nb-row')).toHaveCount(2, { timeout: 20_000 })
    await one.page.getByRole('button', { name: 'Back to the Library' }).click()
    await one.page.getByRole('button', { name: /^Trash/ }).click()
    await one.page.locator('.doc-row').filter({ hasText: NOTE.en.second }).getByRole('button', { name: /^Restore/ }).click()
    await expect(side(two.page).locator('.nb-row')).toHaveCount(3, { timeout: 20_000 })

    // The tab opened again: the note it was on.
    await two.page.reload()
    await expect(pageOf(two.page)).toBeVisible({ timeout: 20_000 })
    await expect(side(two.page).locator('.nb-row')).toHaveCount(3)
    expect(server.ownedBy(ana)).toHaveLength(1)
    await one.context.close()
    await two.context.close()
  } finally {
    server.close()
  }
})

test('a note turned into a thread on one device is one on the other, and so is what went out; moved to a project, a copy goes and the first is in the Trash', async ({ browser, baseURL }) => {
  const server = new ShareStandIn(baseURL)
  const ana = server.person('ana')
  const bar = (page: Page) => page.locator('.ed-topbar')
  try {
    const one = await deviceWith(browser, server, THREAD.en[0])
    await signInWithCode(one.page, 'ana@example.com')
    await expect.poll(() => notesKept(one.page), { timeout: 30_000 }).toEqual([])
    const two = await deviceWith(browser, server, THREAD.ar[0])
    await signInWithCode(two.page, 'ana@example.com')
    for (const { page } of [one, two]) {
      await reloadInLibrary(page)
      await page.getByRole('button', { name: 'Notebook, 2 notes' }).click({ timeout: 20_000 })
      await side(page).getByRole('button', { name: THREAD.en[0] }).click()
      await expect(pageOf(page)).toContainText(THREAD.en[0])
    }
    await caretAfter(pageOf(one.page).locator('p').last())
    await one.page.keyboard.press('Enter')
    await typeLines(one.page, THREAD.en.slice(1))
    await expect(pageOf(two.page)).toContainText(THREAD.en[3], { timeout: 20_000 })

    // Turned on the first, it is a thread on the second, with the page open there.
    await bar(one.page).getByRole('menuitem', { name: 'Turn into' }).click()
    await one.page.getByRole('menuitem', { name: 'X', exact: true }).click()
    await one.page.getByRole('menuitem', { name: 'Thread', exact: true }).click()
    await expect(pageOf(one.page).locator('.nt-post')).toHaveCount(4)
    await expect(pageOf(two.page).locator('.nt-post')).toHaveCount(4, { timeout: 20_000 })
    // The other device's caret has its name beside it, so the words are looked for and not matched whole.
    await expect(pageOf(two.page).locator('.nt-post p')).toContainText([...THREAD.en])
    await expect(side(two.page).locator('.nb-row').filter({ hasText: THREAD.en[0] })).toContainText('X · Thread')
    await shot(two.page, 'turned-on-the-other')

    // Each writes in a post of their own while both are in it.
    await caretAfter(pageOf(two.page).locator('.nt-post p').last())
    await two.page.keyboard.type(' Not that one.', { delay: 12 })
    await expect(pageOf(one.page).locator('.nt-post p').last()).toContainText('Not that one.', { timeout: 20_000 })

    await bar(two.page).getByRole('button', { name: 'More options' }).click()
    await two.page.getByRole('menuitem', { name: 'Mark as published' }).click()
    await expect(side(one.page).locator('.nb-row')).toHaveCount(1, { timeout: 20_000 })
    await side(one.page).getByRole('button', { name: /^Published/ }).click()
    await expect(side(one.page).locator('.nb-row')).toContainText('X · Thread')

    // Into a project of its own: a page there, with its words, and the first in the Trash.
    await bar(one.page).getByRole('menuitem', { name: 'Turn into' }).click()
    await one.page.getByRole('menuitem', { name: 'Project', exact: true }).click()
    await one.page.getByRole('menuitem', { name: 'Campaign', exact: true }).click()
    await expect(one.page.locator('.ed-project-name')).toHaveText(/Campaign/, { timeout: 20_000 })
    await expect(pageOf(one.page)).toContainText('Not that one.')
    await expect.poll(() => server.ownedBy(ana).length, { timeout: 30_000 }).toBe(2)
    // Nothing is published now, so the second has its notes again, without this one.
    await expect(side(two.page).locator('.nb-row').filter({ hasText: THREAD.en[0] })).toHaveCount(0, { timeout: 20_000 })
    await expect(side(two.page).locator('.nb-row')).toHaveCount(1)
    await one.page.getByRole('button', { name: 'Back to the Library' }).click()
    await one.page.getByRole('button', { name: /^Trash/ }).click()
    await expect(one.page.locator('.doc-row').filter({ hasText: THREAD.en[0] })).toHaveCount(1)
    await one.context.close()
    await two.context.close()
  } finally {
    server.close()
  }
})

/** A dead wifi: the browser says it is connected, and nothing it asks the server ever ends. */
const noAnswers = (page: Page) => page.route(/share\.katibstudio\.com/, () => new Promise(() => {}))

test('on a connection that never answers, the Notebook opens, signed out', async ({ page }) => {
  await noAnswers(page)
  await page.goto('/')
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toBeFocused()
  await typeLines(page, [NOTE.en.first])
  await expect.poll(async () => (await notesKept(page)).map(({ title }) => title)).toEqual([NOTE.en.first])
  await page.reload()
  await expect(pageOf(page)).toContainText(NOTE.en.first)
})

test("on a connection that never answers, the account's Notebook opens from this device", async ({ browser, baseURL }) => {
  const server = new ShareStandIn(baseURL)
  server.person('ana')
  const { context, page } = await deviceWith(browser, server, NOTE.ar.first)
  try {
    await signInWithCode(page, 'ana@example.com')
    await expect.poll(() => notesKept(page), { timeout: 30_000 }).toEqual([])
    await reloadInLibrary(page)
    await page.getByRole('button', { name: 'Notebook, 1 note' }).click()
    await expect(pageOf(page)).toContainText(NOTE.ar.first)
    // Its copy on this device is written a moment after it opens.
    await page.waitForTimeout(2000)

    await noAnswers(page)
    server.cut(context)
    await page.reload()
    await expect(pageOf(page)).toContainText(NOTE.ar.first, { timeout: 8000 })
    await pageOf(page).locator('p').last().click()
    await page.waitForTimeout(100)
    await page.keyboard.type('!')
    await expect(pageOf(page)).toContainText('!')
    // Nothing of theirs was begun again as this device's own.
    expect(await notesKept(page)).toEqual([])
  } finally {
    await context.close()
    server.close()
  }
})
