/**
 * ANOTHER TAB ON A PHONE (the fix after ACCT-9): a phone's browser keeps tabs too, and what
 * one of them saves shows on the other's page at once, read again from the store
 * (`storeChanges.ts`). The desk's own check is `anotherTab.spec.ts`. Two pages in one context
 * are two tabs over the same IndexedDB and `localStorage`, and neither is reloaded.
 */
import { expect, test } from '@playwright/test'
import { CONTENT, LANGUAGES, newProjectByTouch, openStudio, openTheDocument, writeAndSave } from './phoneHelpers'

for (const language of LANGUAGES) {
  test(`${language}: what one tab saves shows on the other tab’s page at once`, async ({ page }) => {
    await openStudio(page)
    await newProjectByTouch(page)
    const there = await page.context().newPage()
    await openStudio(there)
    await there.locator('.phone-project').first().tap()
    await openTheDocument(there)

    // A phone saves as it changes (ADR 0247 point 7); the other tab's page, with nothing on it
    // waiting, shows the words once they are saved.
    await writeAndSave(page, CONTENT[language].text)
    await expect(there.locator('.ProseMirror').first()).toContainText(CONTENT[language].text)
  })
}
