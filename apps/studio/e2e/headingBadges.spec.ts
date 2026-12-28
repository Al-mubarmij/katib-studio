/**
 * A section's badges (Setup, Held Beat) stand clear of its title, in either language: a badge reads
 * left to right, so its own "end" is the wrong side before an Arabic title.
 */
import { expect, test } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const NOW = '2026-12-20T09:00:00.000Z'

for (const [language, title] of [
  ['en', 'The flood'],
  ['ar', 'الفيضان'],
] as const) {
  test(`a section's badges stand clear of its title and of each other, ${language}`, async ({ page }) => {
    await openLibrary(page)
    await expect(page.locator('body')).not.toBeEmpty()
    await putRecord(page, 'documents', {
      id: 'badges', projectId: 'badges-project', title: 'Badges', formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
      sections: [
        { id: 's1', title, body: title },
        { id: 's2', title: title, body: title },
      ],
      heldBeats: [{ id: 'h1', sectionId: 's1', durationSeconds: 2, createdAt: NOW }],
      promises: [{ id: 'p1', setupSectionId: 's1', label: title, createdAt: NOW }],
    })
    await putRecord(page, 'projects', {
      id: 'badges-project', title: 'Badges', createdAt: NOW, updatedAt: NOW, documentIds: ['badges'], sharedMaterials: [],
      metadata: { projectTypeId: 'project.long-video' },
    })
    await reloadInLibrary(page)
    await page.locator('.project-card', { hasText: 'Badges' }).locator('.project-open').click()
    const heading = page.locator('.pc-section').first().locator('.pc-heading-text')
    await expect(heading.locator('.pc-promise')).toBeVisible()
    await expect(heading.locator('.pc-held-beat')).toBeVisible()

    const gaps = await heading.evaluate((element, words) => {
      const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      const range = document.createRange()
      while (walk.nextNode()) if (walk.currentNode.nodeValue?.includes(words)) range.selectNodeContents(walk.currentNode)
      const boxes = [range.getBoundingClientRect(), ...[...element.querySelectorAll('.pc-promise, .pc-held-beat')].map((badge) => badge.getBoundingClientRect())]
      boxes.sort((a, b) => a.left - b.left)
      return boxes.slice(1).map((box, index) => Math.round(box.left - boxes[index]!.right))
    }, title)
    await page.screenshot({ path: `${process.env.SHOTS ?? 'test-results'}/badges-${language}-${test.info().project.name}.png`, clip: { x: 230, y: 180, width: 900, height: 220 } })
    expect(gaps).toHaveLength(2)
    for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(8)
  })
}
