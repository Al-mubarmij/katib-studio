/**
 * THE SAME PROJECT OPEN TWICE ON A PHONE (T0, ADR 0256): a phone saves after a pause, so when
 * two tabs both write, the one whose save comes second finds newer work and asks with the
 * phone's alert, Cancel last. Which tab saves second is the phones' own timing, so the check
 * takes whichever asks. The desk's check is `sameProjectTwice.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { CONTENT, LANGUAGES, newProjectByTouch, openStudio, openTheDocument, writeAndSave } from './phoneHelpers'

// The studio has one toast; the service worker's first install can take it (`sameProjectTwice.spec.ts`).
test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES) {
  test(`${language}: on a phone, a save over newer work asks with the phone's alert`, async ({ page }) => {
    await openStudio(page)
    await newProjectByTouch(page)
    await writeAndSave(page, CONTENT[language].text)
    const there = await page.context().newPage()
    await openStudio(there)
    await there.locator('.phone-project').first().tap()
    await openTheDocument(there)
    await expect(there.locator('.ProseMirror').first()).toContainText(CONTENT[language].text)
    await expect(there.getByText('This project is open in another tab.')).toBeVisible()

    await page.locator('.ProseMirror p').first().tap()
    await page.keyboard.type(' one')
    await there.locator('.ProseMirror p').first().tap()
    await there.keyboard.type(' two')
    const askedHere = page.getByRole('alertdialog', { name: 'Document changed' })
    const askedThere = there.getByRole('alertdialog', { name: 'Document changed' })
    await expect.poll(async () => (await askedHere.count()) + (await askedThere.count()), { timeout: 15_000 }).toBe(1)
    const asked = (await askedHere.count()) ? askedHere : askedThere
    await expect(asked).toContainText('This document has been changed in another tab since you opened or saved it.')
    await expect(asked.getByRole('button')).toHaveText(['Save anyway', 'Revert', 'Cancel'])
    await asked.getByRole('button', { name: 'Save anyway' }).click()
    await expect(asked).toHaveCount(0)
    await there.close()
  })
}
