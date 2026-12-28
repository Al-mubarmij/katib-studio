/**
 * RENAMING A PROJECT FROM THE FRONT DOOR (ADR 0204) — in a real browser, because this
 * is the one defect a jsdom test provably could not see.
 *
 * The card carried `onDoubleClick={rename.start}` beside `onClick={onOpen}` from ADR
 * 0138, and `ProjectRow.test.tsx` asserted the rename by dispatching a bare `dblclick`
 * at the control. jsdom delivers exactly the events a test dispatches, so it passed. A
 * browser never delivers `dblclick` without the `click` before it — that click opened
 * the project and took the card off the screen, so the gesture had never once worked
 * for a writer.
 *
 * These three tests are therefore about the real input pipeline: a real F2, a real
 * double-click in its real event order, and a real bidi resolution on the card's own
 * name. The evidenced form is in `research/rename-on-a-single-click-opens-surface.md`
 * (VS Code's Explorer at tag 1.108.0: single-click opens, rename is F2 plus a menu row).
 */
import { test, expect, type Page } from '@playwright/test'
import { newProject } from './helpers'
import { openLibrary } from './library'

const AR_TITLE = 'مشروع عن الأندلس'

/** The front door, with one project on it and its heading control in hand. */
async function frontDoor(page: Page) {
  await newProject(page)
  await openLibrary(page)
  const card = page.locator('.project-card').first()
  await expect(card).toBeVisible()
  return { card, open: card.locator('.project-open') }
}

test('F2 on a project card renames it, and never opens the project', async ({ page }) => {
  const { card, open } = await frontDoor(page)

  await open.focus()
  await page.keyboard.press('F2')

  // The field opens focused with the old name selected, so it is typed over — the
  // studio's ONE inline-rename behaviour (`useInlineRename`), reached by key.
  const field = page.locator('.project-name-input')
  await expect(field).toBeFocused()
  await page.keyboard.type('Renamed by key')
  await page.keyboard.press('Enter')

  await expect(card.locator('.project-name')).toContainText('Renamed by key')
  // Still on the front door: renaming is not a way into the project.
  await expect(page.locator('.ProseMirror')).toHaveCount(0)
})

test('a double-click on the name opens the project — the first press has already won', async ({
  page,
}) => {
  const { open } = await frontDoor(page)

  await open.dblclick()

  // The project is open, and no name field was ever left behind on the way. This is the
  // behaviour the old comment denied and the old jsdom test hid.
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await expect(page.locator('.project-name-input')).toHaveCount(0)
})

test('an Arabic name typed into the rename field reads right-to-left on the card', async ({
  page,
}) => {
  const { card, open } = await frontDoor(page)

  await open.focus()
  await page.keyboard.press('F2')
  await page.locator('.project-name-input').fill(AR_TITLE)
  await page.keyboard.press('Enter')

  await expect(card.locator('.project-name')).toContainText('الأندلس')
  // The chrome stays LTR English (FR-U216); the NAME resolves RTL inside its own bidi
  // isolate, which is the studio's standing rule for content in English chrome.
  const resolved = await page.evaluate(() => {
    const bdi = document.querySelector('.project-card .project-name bdi')
    if (!bdi) return null
    const style = getComputedStyle(bdi)
    return { dir: style.direction, unicodeBidi: style.unicodeBidi }
  })
  expect(resolved?.dir).toBe('rtl')
  expect(resolved?.unicodeBidi).toBe('isolate')
})
