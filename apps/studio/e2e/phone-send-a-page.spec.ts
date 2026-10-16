/**
 * SEND A PAGE ON A PHONE (ADR 0235 L-2; ADR 0246, the checks first). Hand off's More holds
 * "Send a page…", as the desk has it beside Make the folder; the window is the phone's sheet with
 * the Share window's grouped list, and Create link is the sheet bar's act. At both phone
 * windows, with a name typed in English and in Arabic: the link is made, the new link tops Sent
 * with its facts, nothing scrolls sideways, and Delete is confirmed in place. A comment a reader
 * leaves comes back when the sheet opens again, said in a notice, once (L-3). The server is its
 * own code (`pagesStandIn.ts`).
 *
 * Records: `reference/patterns/sending-a-page-for-comments.md`, `a-window-on-a-phone.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { captureCommentAnchor } from '@katib/core/handoffPage'
import { PHONE_SIZES, bar, expectNoSidewaysScroll, openTutorial, runPaletteCommand } from './phoneHelpers'
import { PagesStandIn, SERVER } from './pagesStandIn'

test.use({ serviceWorkers: 'block' })

const NAMES = [
  { code: 'en', name: 'Sam' },
  { code: 'ar', name: 'مها' },
] as const

async function openSendAPage(page: Page): Promise<void> {
  await openTutorial(page)
  await runPaletteCommand(page, 'Hand off')
  await expect(bar(page).getByRole('heading', { level: 1, name: 'Hand off' })).toBeVisible()
  await bar(page).getByRole('button', { name: 'More' }).tap()
  await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Send a page…' }).tap()
  await expect(page.getByRole('dialog', { name: 'Send a page' })).toBeVisible()
}

for (const size of PHONE_SIZES) {
  for (const typed of NAMES) {
    test(`send a page at ${size.width}×${size.height}, a name in ${typed.code === 'ar' ? 'Arabic' : 'English'}`, async ({ page, context, baseURL }) => {
      await page.setViewportSize(size)
      const server = new PagesStandIn(new URL(baseURL!).origin)
      await server.attach(context)
      await openSendAPage(page)

      const sheet = page.getByRole('dialog', { name: 'Send a page' })
      await expect(sheet.getByLabel('Expiration')).toHaveValue('14')
      await sheet.getByLabel('For').fill(typed.name)
      // The form's own button is the bar's act on a phone.
      const create = sheet.getByRole('button', { name: 'Create link' }).filter({ visible: true })
      await expect(create).toHaveCount(1)
      await create.tap()

      await expect(sheet.locator('.share-section .acct-value')).toHaveText(new RegExp(`^${SERVER}/p/`))
      const sent = sheet.getByRole('list').getByRole('listitem')
      await expect(sent).toHaveCount(1)
      await expect(sent.first()).toContainText(typed.name)
      await expect(sent.first().locator('.w-meta')).toHaveText(/^Expires .+ · 0 views · 0 comments$/)
      await expectNoSidewaysScroll(page, 'Send a page with a link made')
      await page.screenshot({ path: test.info().outputPath(`phone-send-a-page-${size.width}-${typed.code}.png`) })

      // A reader comments on words in the page; the sheet, opened again, brings it back once.
      const url = (await sheet.locator('.share-section .acct-value').textContent())!
      const reader = await context.newPage()
      await reader.goto(url)
      const target = await reader.evaluate(() => {
        const section = document.querySelector('[data-section-id]')!
        const text = section.querySelector('pre')!.textContent
        return { sectionId: section.getAttribute('data-section-id')!, text }
      })
      await reader.close()
      const words = target.text.trim().split(/\s+/)[0]!
      const start = target.text.indexOf(words)
      await server.comment(url, {
        sectionId: target.sectionId,
        ...captureCommentAnchor(target.text, start, start + words.length)!,
        body: 'Who decided this?',
        authorName: typed.name,
        authorDir: typed.code === 'ar' ? 'rtl' : 'ltr',
      })
      await page.keyboard.press('Escape')
      await expect(sheet).toBeHidden()
      await bar(page).getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Send a page…' }).tap()
      await expect(sent.first().locator('.w-meta')).toHaveText(/· 1 view · 1 comment$/)
      await expect(page.getByText('1 new comment.', { exact: true })).toBeVisible()
      await expectNoSidewaysScroll(page, 'Send a page with a comment back')

      await sent.first().getByRole('button', { name: 'Delete', exact: true }).tap()
      await sent.first().getByRole('button', { name: 'Delete link' }).tap()
      await expect(sent).toHaveCount(0)
      expect(server.heldPages()).toHaveLength(0)
    })
  }
}
