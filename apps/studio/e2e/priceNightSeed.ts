/** The night the price changes (`priceNight.ts`), written into the browser. Not a `.spec` file. */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { priceRecords, type PriceSeed } from './priceNight'
import { openLibrary, reloadInLibrary } from './library'

/** Writes the campaign and opens it. */
export async function openPriceNight(page: Page, language: 'ar' | 'en', seed: PriceSeed = {}, records = priceRecords(language, seed)): Promise<void> {
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const { project, documents } = records
  for (const document of documents) await putRecord(page, 'documents', { ...document })
  await putRecord(page, 'projects', { ...project })
  await reloadInLibrary(page)
}

/** Edit ▸ Find in project, at the desk. */
export async function findInProject(page: Page): Promise<void> {
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Find in project', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Find', exact: true })).toBeFocused()
}
