/**
 * The session-recovery banner's own slot, in a real browser (G20, 2026-08-27;
 * OPEN-QUESTIONS §B7c, owner register row 40). jsdom has no layout engine (HANDOFF
 * constraint 7, blindness 6), so where `.ed-banner` lands relative to the formatting
 * toolbar can only be proven here — `editorBanner.test.tsx` pins the CSS mechanism
 * (no more `position: absolute` / z-index), this pins the real-browser outcome.
 *
 * The failure the first test pins: `.ed-banner` used to be an absolutely-positioned
 * overlay covering the formatting toolbar while it showed (the owner flagged it
 * directly — no real editor covers its own toolbar). It is now a normal-flow row BELOW
 * the toolbar (`ProseCanvas.tsx` renders it right after `FormattingToolbar`), so the
 * toolbar never moves and is never covered.
 *
 * The failure the second test pins (register found-item F5; ADR 0041, second
 * addendum): the banner rode ONLY inside the manuscript's wrapper, which is `hidden`
 * while a project view — Brief, Packaging, Deliverables — fills the middle, so a
 * writer sitting on a project view was never told there was work to restore. Word's
 * Document Recovery pane, Word/Excel's AutoRecover bar and VS Code's session restore
 * are all window-level, never scoped to one content view, and the banner's own words
 * state a project-wide fact. The same `crashBanner` value now also renders as the
 * first row inside `.ed-project-stage`, which occupies only the stage grid cell — so
 * the chrome around it (project bar, Navigator, status bar) never moves when the
 * banner mounts or leaves, the exact discipline of C-021.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'
import { reloadInLibrary } from './library'

/** Arrange a pending crash-restore and land back in the editor with the banner due.
 *
 * This app has no router to carry "which project is open" across a reload, so a
 * real crash cannot be simulated by reloading alone. Read the document `newProject`
 * + the edit already wrote to the durable store, the same low-level seam
 * `crashBackup.test.ts` and `StudioProvider.test.tsx`'s own crash-restore tests use.
 */
async function reopenWithPendingRestore(page: Page): Promise<void> {
  const doc = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      // No version: the database opens at whatever version the app made it. A version
      // named here goes stale the next time the schema moves (`db.ts`, DB_VERSION), and
      // asking for less than the app's own is a VersionError.
      const req = indexedDB.open('katib-studio')
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'))
    })
    const all = await new Promise<Array<{ id: string; updatedAt: string }>>((resolve, reject) => {
      const req = db.transaction('documents', 'readonly').objectStore('documents').getAll()
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'))
    })
    return all[0]
  })
  expect(doc).toBeTruthy()
  const { id, updatedAt } = doc!

  // Seed a crash backup newer than the saved document. `StudioProvider.tsx`'s own
  // availability check compares ONLY `backedUpAt` against the saved `updatedAt`
  // (`found.backedUpAt > doc.updatedAt`) — `found.doc` is read only if "Restore" is
  // clicked, which these tests never do, so a minimal payload is enough and honest.
  await page.evaluate(
    ({ id, updatedAt }) => {
      const backedUpAt = new Date(new Date(updatedAt).getTime() + 60_000).toISOString()
      localStorage.setItem(`katib.backup.${id}`, JSON.stringify({ doc: { id, updatedAt }, backedUpAt }))
    },
    { id, updatedAt },
  )

  // No router means a reload always lands on the Library; reopen the same project —
  // the natural way a writer meets this banner after a real crash.
  await reloadInLibrary(page)
  await page.getByRole('button', { name: 'Open YouTube video' }).click()
}

const bannerOn = (page: Page) =>
  page.getByRole('status').filter({ hasText: 'Unsaved changes from a previous session' })

test('the recovery banner pushes the manuscript down and never covers the formatting toolbar', async ({
  page,
}) => {
  await newProject(page)
  await typeInCanvas(page, 'A line written just before the crash.')
  await reopenWithPendingRestore(page)

  const banner = bannerOn(page)
  await expect(banner).toBeVisible()

  // The formatting toolbar stays visible AND hit-testable while the banner shows —
  // the exact regression the old overlay shape produced.
  const toolbar = page.getByRole('toolbar', { name: 'Formatting' })
  await expect(toolbar).toBeVisible()
  const addComment = page.getByRole('button', { name: 'Add comment' })
  await expect(addComment).toBeVisible()

  const toolbarBox = await toolbar.boundingBox()
  const bannerBox = await banner.boundingBox()
  const commentBox = await addComment.boundingBox()
  expect(toolbarBox).not.toBeNull()
  expect(bannerBox).not.toBeNull()
  expect(commentBox).not.toBeNull()

  // The toolbar's bottom edge sits at or above the banner's top edge — never overlapping.
  expect(toolbarBox!.y + toolbarBox!.height).toBeLessThanOrEqual(bannerBox!.y + 1)

  // And the toolbar's own button is really clickable at its own coordinates — the
  // point an old z-index overlay would have intercepted.
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.getAttribute('aria-label') ?? '',
    [commentBox!.x + commentBox!.width / 2, commentBox!.y + commentBox!.height / 2] as const,
  )
  expect(hit).toBe('Add comment')
})

test('the recovery banner shows and works on a project view too, and the chrome holds still', async ({
  page,
}) => {
  await newProject(page)
  await typeInCanvas(page, 'A line written just before the crash.')
  await reopenWithPendingRestore(page)

  // The banner is on the manuscript first — the state a writer is in when they
  // switch to a project view before deciding what to do with the found work.
  await expect(bannerOn(page)).toBeVisible()

  // Open Packaging from the status bar. Before the fix this is where the banner
  // vanished: it rode only inside the manuscript's hidden wrapper, so it left the
  // accessibility tree the moment a project view took the middle (the recorded red
  // run of this test, all three engines).
  await page
    .locator('.ed-statusbar')
    .getByRole('button', { name: 'Packaging', exact: true })
    .click()
  await expect(page.getByRole('main', { name: 'Packaging' })).toBeVisible()

  const banner = bannerOn(page)
  await expect(banner).toBeVisible()
  const restore = banner.getByRole('button', { name: 'Restore' })
  const dismiss = banner.getByRole('button', { name: 'Dismiss' })
  await expect(restore).toBeVisible()
  await expect(restore).toBeEnabled()
  await expect(dismiss).toBeVisible()

  // The banner sits below the project bar, inside the stage cell — never over the
  // chrome (the C-021 discipline, same shape as the toolbar assertion above).
  const topbarBox = await page.locator('.ed-topbar').boundingBox()
  const bannerBox = await banner.boundingBox()
  expect(topbarBox).not.toBeNull()
  expect(bannerBox).not.toBeNull()
  expect(topbarBox!.y + topbarBox!.height).toBeLessThanOrEqual(bannerBox!.y + 1)

  // Dismiss is really operable from here — and when the banner leaves, only the
  // stage's own content may move: the project bar, the Navigator and the status bar
  // hold their exact boxes (C-021 was a Save click landing on Duplicate during
  // exactly such a shift).
  const chrome = ['.ed-topbar', '.ed-dock--left', '.ed-statusbar'] as const
  const before = await Promise.all(chrome.map((sel) => page.locator(sel).boundingBox()))
  await dismiss.click()
  await expect(bannerOn(page)).toHaveCount(0)
  await expect(page.getByRole('main', { name: 'Packaging' })).toBeVisible()
  const after = await Promise.all(chrome.map((sel) => page.locator(sel).boundingBox()))
  expect(after).toEqual(before)
})
