/**
 * SEND A PAGE, ON SCREEN (ADR 0235 L-2; ADR 0246, the checks first). The writer's path from
 * `reference/patterns/journeys/sending-a-page-for-comments.md`, at the three desk sizes, in an
 * English project and an Arabic one: Hand off, "Send a page…" beside Make the folder, the
 * window with For and Expiration, Create link, the link and Copy link, the new link at the top
 * of Sent with its expiry, views and comments; the page the server holds is the folder's own
 * page with each section's id; a reader opening it moves the views when the window opens
 * again; Delete, confirmed in place, takes it off the server. The owner key goes only in the
 * `Authorization` header. The server is its own code (`pagesStandIn.ts`).
 *
 * Record: `reference/patterns/sending-a-page-for-comments.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'
import { PagesStandIn, SERVER } from './pagesStandIn'

const SIZES = [
  { name: '1280×720', width: 1280, height: 720, bothDocks: false },
  { name: '1315×837 with both docks open', width: 1315, height: 837, bothDocks: true },
  { name: '1440×900', width: 1440, height: 900, bothDocks: false },
] as const

const LANGUAGES = [
  { code: 'en', line: 'It was not the reactor that failed first.', reader: 'Sam' },
  { code: 'ar', line: 'لم يكن المفاعل أول ما انهار.', reader: 'مها' },
] as const

test.use({ serviceWorkers: 'block' })

async function openBothDocks(page: Page): Promise<void> {
  for (const name of ['Navigator', 'Properties']) {
    const toggle = page.locator('.ed-statusbar').getByRole('button', { name, exact: true })
    if ((await toggle.getAttribute('aria-pressed')) !== 'true') await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  }
}

async function chooseArabic(page: Page): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Language' }).click()
  await page.getByRole('menu', { name: 'Language' }).getByRole('menuitemcheckbox', { name: 'Arabic', exact: true }).click()
}

/** A written project, at Hand off. */
async function handOff(page: Page, language: (typeof LANGUAGES)[number], bothDocks: boolean): Promise<void> {
  await newProject(page)
  if (language.code === 'ar') await chooseArabic(page)
  await page.locator('.ProseMirror p').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.keyboard.insertText(language.line)
  if (bothDocks) await openBothDocks(page)
  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()
}

async function expectInsideWindow(page: Page, what: string): Promise<void> {
  const window = page.getByRole('dialog', { name: 'Send a page' })
  const box = (await window.boundingBox())!
  const view = page.viewportSize()!
  expect(box.x, `${what}: the window's start`).toBeGreaterThanOrEqual(0)
  expect(box.y, `${what}: the window's top`).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width, `${what}: the window's end`).toBeLessThanOrEqual(view.width)
  expect(box.y + box.height, `${what}: the window's foot`).toBeLessThanOrEqual(view.height)
  const sideways = await window.evaluate((element) => [...element.querySelectorAll('*')].some((node) => node.scrollWidth > node.clientWidth + 1 && getComputedStyle(node).overflowX !== 'visible'))
  expect(sideways, `${what}: nothing in the window scrolls sideways`).toBe(false)
}

for (const size of SIZES) {
  for (const language of LANGUAGES) {
    test(`send a page at ${size.name}, ${language.code === 'ar' ? 'an Arabic project' : 'an English project'}`, async ({ page, context, baseURL }) => {
      await page.setViewportSize({ width: size.width, height: size.height })
      const server = new PagesStandIn(new URL(baseURL!).origin)
      await server.attach(context)
      await handOff(page, language, size.bothDocks)

      // Beside Make the folder, before it.
      const runBar = page.locator('.pb-run__bar')
      await expect(runBar.getByRole('button')).toHaveText(['Send a page…', 'Make the folder'])
      await runBar.getByRole('button', { name: 'Send a page…' }).click()

      const window = page.getByRole('dialog', { name: 'Send a page' })
      await expect(window).toBeVisible()
      await expect(window.getByLabel('Expiration')).toHaveValue('14')
      await expect(window.getByRole('heading', { name: 'Sent' })).toHaveCount(0)
      await expectInsideWindow(page, 'the empty form')

      await window.getByLabel('For').fill(language.reader)
      await window.getByLabel('Expiration').selectOption('30')
      await window.getByRole('button', { name: 'Create link' }).click()

      const link = window.locator('.share-section .acct-value')
      await expect(link).toHaveText(new RegExp(`^${SERVER}/p/`))
      const url = (await link.textContent())!
      await expect(window.getByRole('button', { name: 'Copy link' }).first()).toBeVisible()
      await expect(window.getByLabel('For')).toHaveValue('')

      // The page the server holds: the folder's own page, each section with its id, in the
      // project's language.
      expect(server.heldPages()).toHaveLength(1)
      const html = server.heldPages()[0]!
      expect(html).toContain('<section class="handoff-section" data-section-id="')
      expect(html).toContain(language.line)
      const create = JSON.parse(server.asked.find((call) => call.method === 'POST')!.body) as Record<string, unknown>
      expect(create).toMatchObject({ forWhom: language.reader, expiresInDays: 30, lang: language.code, dir: language.code === 'ar' ? 'rtl' : 'ltr' })

      const sent = window.getByRole('list').getByRole('listitem')
      await expect(sent).toHaveCount(1)
      await expect(sent.first()).toContainText(language.reader)
      await expect(sent.first().locator('.w-meta')).toHaveText(/^Expires .+ · 0 views · 0 comments$/)
      // A typed name keeps its own direction.
      const nameDirection = await sent.first().locator('.share-who .w-value').evaluate((element) => getComputedStyle(element).direction)
      expect(nameDirection).toBe(language.code === 'ar' ? 'rtl' : 'ltr')
      await expectInsideWindow(page, 'the link made')
      await page.screenshot({ path: test.info().outputPath(`send-a-page-${size.width}-${language.code}.png`) })

      // A reader opens it; the window reads the count when it opens again.
      const reader = await context.newPage()
      await reader.goto(url)
      await reader.close()
      await window.getByRole('button', { name: 'Close' }).click()
      await expect(window).toBeHidden()
      await runBar.getByRole('button', { name: 'Send a page…' }).click()
      await expect(sent.first().locator('.w-meta')).toHaveText(/· 1 view · 0 comments$/)

      // Delete, confirmed in place.
      await sent.first().getByRole('button', { name: 'Delete', exact: true }).click()
      await expect(sent.first().getByRole('button')).toHaveText(['Delete link', 'Cancel'])
      await sent.first().getByRole('button', { name: 'Delete link' }).click()
      await expect(sent).toHaveCount(0)
      expect(server.asked.some((call) => call.method === 'DELETE')).toBe(true)
      expect(server.heldPages()).toHaveLength(0)

      // The owner key, only ever in the Authorization header.
      const ownerKey = server.asked.find((call) => call.authorization)!.authorization!.replace(/^Bearer /, '')
      expect(ownerKey.length).toBeGreaterThan(0)
      for (const call of server.asked) {
        expect(call.path).not.toContain(ownerKey)
        expect(call.body).not.toContain(ownerKey)
      }
    })
  }
}
