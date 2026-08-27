/**
 * The session-recovery banner's own slot, in a real browser (G20, 2026-08-27;
 * OPEN-QUESTIONS §B7c, owner register row 40). jsdom has no layout engine (HANDOFF
 * constraint 7, blindness 6), so where `.ed-banner` lands relative to the formatting
 * toolbar can only be proven here — `editorBanner.test.ts` pins the CSS mechanism
 * (no more `position: absolute` / z-index), this pins the real-browser outcome.
 *
 * The failure this pins: `.ed-banner` used to be an absolutely-positioned overlay
 * covering the formatting toolbar while it showed (the owner flagged it directly —
 * no real editor covers its own toolbar). It is now a normal-flow row BELOW the
 * toolbar (`ProseCanvas.tsx` renders it right after `FormattingToolbar`), so the
 * toolbar never moves and is never covered.
 */
import { expect, test } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

test('the recovery banner pushes the manuscript down and never covers the formatting toolbar', async ({
  page,
}) => {
  await newProject(page)
  await typeInCanvas(page, 'A line written just before the crash.')

  // This app has no router to carry "which project is open" across a reload, so a
  // real crash cannot be simulated by reloading alone. Read the document `newProject`
  // + the edit above already wrote to the durable store, the same low-level seam
  // `crashBackup.test.ts` and `StudioProvider.test.tsx`'s own crash-restore tests use.
  const doc = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open('katib-studio', 3)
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
  // clicked, which this test never does, so a minimal payload is enough and honest.
  await page.evaluate(
    ({ id, updatedAt }) => {
      const backedUpAt = new Date(new Date(updatedAt).getTime() + 60_000).toISOString()
      localStorage.setItem(`katib.backup.${id}`, JSON.stringify({ doc: { id, updatedAt }, backedUpAt }))
    },
    { id, updatedAt },
  )

  // No router means a reload always lands on the Library; reopen the same project —
  // the natural way a writer meets this banner after a real crash.
  await page.reload()
  await page.getByRole('button', { name: 'Open YouTube video' }).click()

  const banner = page.getByRole('status').filter({ hasText: 'Unsaved changes from a previous session' })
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
