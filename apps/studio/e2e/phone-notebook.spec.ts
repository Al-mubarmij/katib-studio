/**
 * THE NOTEBOOK ON A PHONE (ADR 0262 NB-1): job 1 of its design, one press from the Library to the first
 * letter, and the list, the search, the swipe and the way back.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { openLibrary, reloadInLibrary } from './library'
import { errorsOf, expectKept, LANGUAGES, NOTE, notesKept, pageOf, seedNotes, shot, typeLines } from './notebookSeed'
import { longPress, topBarOf } from './phoneHelpers'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })

for (const language of LANGUAGES) {
  const w = NOTE[language]
  test(`${language}: one press from the Library to the first letter, and the words are kept`, async ({ page }) => {
    const errors = errorsOf(page)
    await openLibrary(page)
    const create = page.getByRole('button', { name: 'New note' })
    await expect(create).toBeVisible()
    await shot(page, `${language}-library-first`)
    // The caret is in a field when the press is over: an iPhone shows its keyboard for a field that takes the caret inside the press and at no other time.
    await page.evaluate(() => {
      const at = window as unknown as { pressed: number; inPress: string; shown: number }
      window.addEventListener('click', () => {
        at.pressed = performance.now()
        const field = document.activeElement
        at.inPress = field instanceof HTMLTextAreaElement || (field as HTMLElement | null)?.isContentEditable ? 'in a field' : (field?.tagName ?? 'nowhere')
        const look = () => {
          if (document.activeElement?.classList.contains('ProseMirror')) at.shown = performance.now()
          else requestAnimationFrame(look)
        }
        look()
      }, { once: true })
    })
    await create.tap()
    // Typed at once, before the page is drawn: no letter is lost.
    await typeLines(page, [w.first, w.second])
    await expect(pageOf(page)).toBeFocused()
    await expect(pageOf(page).locator('p')).toHaveText([w.first, w.second])
    const timed = await page.evaluate(() => {
      const { pressed, inPress, shown } = window as unknown as { pressed: number; inPress: string; shown: number }
      return { pressed, inPress, shown }
    })
    expect(timed.inPress).toBe('in a field')
    console.log(`press to page: ${Math.round(timed.shown - timed.pressed)} ms`)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expectKept(page, [w.first, w.second])
    await page.keyboard.press('Enter')
    // After a line that came whole, an iPhone's Return is made by the editor a fifth of a second later (see `typeLines`).
    await page.waitForTimeout(260)
    await typeLines(page, [w.other])
    await expectKept(page, [w.first, w.second, w.other])
    await shot(page, `${language}-note`)

    // The phone put away and taken out: the same note, Back is the notes, and Back again the Library.
    await page.reload()
    await expect(pageOf(page)).toContainText(w.second)
    await topBarOf(page).getByRole('button', { name: /^Back to/ }).tap()
    await expect(topBarOf(page).getByRole('heading', { name: 'Notebook' })).toBeVisible()
    await expect(page.locator('.phone-note').filter({ hasText: w.first })).toBeVisible()
    await topBarOf(page).getByRole('button', { name: /^Back to/ }).tap()
    await expect(page.getByRole('button', { name: 'Notebook, 1 note' })).toBeVisible()
    await expect(page.locator('body')).not.toContainText(/calendar|schedule|draft/i)
    expect(errors).toEqual([])
  })
}

test('the list by day, a word found, a note never typed in, a swipe to the Trash and Undo; axe', async ({ page }) => {
  await openLibrary(page)
  await seedNotes(page, 12)
  await reloadInLibrary(page)
  await shot(page, 'library')
  await page.getByRole('button', { name: 'Notebook, 12 notes' }).tap()
  const rows = page.locator('.phone-note')
  await expect(rows).toHaveCount(12)
  await expect(page.getByRole('heading', { name: 'Yesterday' })).toBeVisible()
  await shot(page, 'notes')
  const axe = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)).toEqual([])
  await axe()

  // A page opened and left with nothing in it.
  await page.getByRole('button', { name: 'New note' }).tap()
  await expect(pageOf(page)).toBeFocused()
  await axe()
  await topBarOf(page).getByRole('button', { name: 'Back to the Notebook' }).tap()
  await expect(rows).toHaveCount(12)
  expect(await notesKept(page)).toHaveLength(12)

  await page.getByRole('searchbox', { name: 'Search all your writing' }).tap()
  await page.keyboard.insertText('المَدينة')
  await expect(page.getByRole('list', { name: /^Search results for/ }).locator('.phone-item').first()).toContainText('ملاحظة رقم 1')
  await shot(page, 'found')
  await page.getByRole('button', { name: 'Cancel' }).tap()

  // Held, the row's menu; Undo brings the note back.
  await longPress(page, rows.first().locator('.phone-item__main'))
  await page.getByRole('menuitem', { name: 'Move to trash' }).tap()
  await expect(rows).toHaveCount(11)
  await page.getByRole('button', { name: 'Undo' }).tap()
  await expect(rows).toHaveCount(12)
})

test('the icon starts a note (the home-screen shortcut)', async ({ page }) => {
  await page.goto('/?new=note')
  await expect(pageOf(page)).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})
