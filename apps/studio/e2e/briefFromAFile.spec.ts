/**
 * The Brief's "Fill from a file…" on the desk (ADR 0182): one button in the studio's own form
 * opens the computer's file dialog, and the fields the file names are filled from it. The
 * phone's half is `phone-brief.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary } from './library'

test.use({ serviceWorkers: 'block' })
const NOW = '2026-12-20T09:00:00.000Z'

for (const lang of ['en', 'ar'] as const) {
  test(`a brief filled from a file, in ${lang === 'ar' ? 'an Arabic' : 'an English'} project`, async ({ page }) => {
    const title = lang === 'ar' ? 'الفيضان' : 'The flood'
    const audience = lang === 'ar' ? 'سكان الضفة.' : 'People who live on the bank.'
    await openLibrary(page)
    await page.locator('#root > *').first().waitFor()
    await putRecord(page, 'documents', { id: 'd', projectId: 'p', title, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, sections: [{ id: 's', title, body: '' }] })
    await putRecord(page, 'projects', { id: 'p', title, createdAt: NOW, updatedAt: NOW, documentIds: ['d'], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video', language: [lang] } })
    await openLibrary(page)
    await page.getByText(title, { exact: true }).first().click()
    await page.getByRole('treeitem', { name: 'Brief' }).click()
    const button = page.getByRole('button', { name: 'Fill from a file…' })
    await expect(button).toHaveClass(/ed-control/)
    await expect(page.locator('.br-view input[type="file"]')).toHaveCount(0)
    if (process.env.TAP_SHOTS) await page.screenshot({ path: `${process.env.TAP_SHOTS}/brief-${lang}-before.png` })
    const chooser = page.waitForEvent('filechooser')
    await button.click()
    await (await chooser).setFiles({ name: 'brief.md', mimeType: 'text/markdown', buffer: Buffer.from(`# Audience\n\n${audience}\n`) })
    await expect(page.getByText('Filled 1 field: Audience.')).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Who it’s for' })).toHaveValue(audience)
    if (process.env.TAP_SHOTS) await page.screenshot({ path: `${process.env.TAP_SHOTS}/brief-${lang}-filled.png` })
  })
}
