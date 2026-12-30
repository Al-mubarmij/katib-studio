/**
 * A hand-off table on an Arabic page starts at the right (ADR 0101 §3). The page's own
 * direction orders the columns, so this asks each engine where it puts them: the real page
 * from the real builder, measured as drawn.
 */
import { expect, test, type Page } from '@playwright/test'
import { tablePage } from '@katib/core'

const HEADER = ['#', 'Section', 'Notes']
const page_ = (code: string, dir: 'ltr' | 'rtl') =>
  tablePage({
    documentTitle: 'Episode',
    pageTitle: 'Shot list',
    note: '',
    header: HEADER,
    rows: [['1', 'مقدمة', 'x']],
    ltrColumns: [0],
    language: { code, dir },
  })

/** The words of a row's cells, from the left of the screen. */
const fromTheLeft = (page: Page, row: string) =>
  page.locator(`${row} > *`).evaluateAll((cells) =>
    cells
      .map((cell) => ({ x: cell.getBoundingClientRect().x, text: cell.textContent }))
      .sort((a, b) => a.x - b.x)
      .map(({ text }) => text),
  )

test('an Arabic page’s table starts at the right, an English one at the left', async ({ page }) => {
  await page.setContent(page_('ar', 'rtl'))
  expect(await fromTheLeft(page, 'thead tr')).toEqual([...HEADER].reverse())
  expect(await fromTheLeft(page, 'tbody tr')).toEqual(['x', 'مقدمة', '1'])
  // The number's own direction follows its column, not its place on the screen.
  await expect(page.locator('td bdi[dir="ltr"]')).toHaveText('1')

  await page.setContent(page_('en', 'ltr'))
  expect(await fromTheLeft(page, 'thead tr')).toEqual(HEADER)
})
