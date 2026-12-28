/**
 * ONE NOTEBOOK ON EVERY DEVICE (ADR 0262 NB-1). Two devices of one person each start a Notebook before
 * they ever meet; once both are signed in there is one, with both devices' notes in it, and a line typed
 * on one is on the other. The server is its own code (`shareStandIn.ts`).
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { signInWithCode } from './accountHelpers'
import { reloadInLibrary } from './library'
import { NOTE, notesKept, pageOf, shot, typeLines } from './notebookSeed'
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
