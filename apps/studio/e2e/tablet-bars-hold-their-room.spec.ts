/** The bars hold their room on a tablet (`barsHoldTheirRoom.ts`): the sidebar's list and the page. */
import { expect, test } from '@playwright/test'
import { expectNeverMoved, slowBars, watchTop } from './barsHoldTheirRoom'
import { MAHA, writeOwnProject } from './deleteForGoodHelpers'
import { TABLET } from './tabletHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const)
  for (const [size, viewport] of [['on its side', TABLET.landscape11], ['upright', TABLET.portrait11]] as const)
    test(`${language}, ${size}: the sidebar's rows stand still while the bars arrive, and a tap opens the one it was meant for`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await slowBars(page)
      await writeOwnProject(page, language)
      const docked = size === 'on its side'
      await watchTop(page, docked ? '[data-materials-branch]' : '.ProseMirror')
      await page.locator('.project-card', { hasText: MAHA[language].project }).locator('.project-open').tap()
      if (docked) await page.locator('[data-materials-branch]').tap()
      await expectNeverMoved(page, ['.phone-bar', ...(docked ? ['.tablet-sidebar-head'] : [])])
      if (docked) await expect(page.locator('[data-tree-material-id]')).toHaveCount(3)
    })
