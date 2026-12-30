/**
 * THE CAMPAIGN'S TUTORIAL, OPENED AND WORKED IN (ADR 0034 addendum 6): Help names both tutorials, this one opens on
 * The message as a project of the writer's own, and each thing it leaves to be mended can be mended by the acts a
 * writer has. What it holds is counted in `campaignTutorialPerformsAtBirth.test.tsx`; a phone's walk is
 * `phone-campaign-tutorial.spec.ts`. `SHOTS=1` keeps the pictures.
 */
import { expect, test, type Page } from '@playwright/test'
import { ASKED, BORN, CHANGED, kept, OPEN, PROJECT, ROAST_DAY, shot, writeOver, writing } from './campaignTutorialHelpers'
import { openLibrary, reloadInLibrary } from './library'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const tree = (page: Page) => page.getByRole('tree', { name: 'Project' })
const row = (page: Page, name: string | RegExp) => tree(page).getByRole('treeitem', { name }).first()
/** A row of the project's own: an open post has its feed where the tree was, and the Navigator's button brings it back. */
async function toRow(page: Page, name: RegExp): Promise<void> {
  if (!(await row(page, name).isVisible())) await page.getByRole('button', { name: 'Navigator', exact: true }).click()
  await row(page, name).click()
}
const inspector = (page: Page) => page.getByRole('complementary', { name: 'Properties' })
const main = (page: Page) => page.getByRole('main')
const day = (page: Page, date: string) => main(page).locator(`[data-day="2027-03-${date}"]`).first()

async function openPage(page: Page, folder: string, title: string): Promise<void> {
  const wanted = tree(page).getByRole('treeitem').filter({ hasText: title }).first()
  if (!(await wanted.isVisible())) {
    await row(page, new RegExp(`^${folder}`)).focus()
    await page.keyboard.press('ArrowRight')
  }
  // The tree may still be taking in the project's own rows: a press that came too early is made again.
  await expect(async () => {
    await wanted.click()
    await expect(wanted).toHaveAttribute('aria-selected', 'true', { timeout: 1000 })
  }).toPass()
}

test('opened from Help, by name: a Campaign of the writer’s own, on The message, with nothing to undo', async ({ page }) => {
  page.setDefaultTimeout(12_000)
  await page.clock.setSystemTime(BORN)
  await openLibrary(page)
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByRole('dialog', { name: 'New project' }).getByRole('button', { name: 'Create' }).click()
  await expect(writing(page)).toBeVisible()
  await page.getByRole('menuitem', { name: 'Help' }).click()
  await expect(page.getByRole('menuitem', { name: /tutorial project$/ })).toHaveText(['Open the YouTube video tutorial project', OPEN])
  await page.getByRole('menuitem', { name: OPEN }).click()

  await expect(writing(page)).toContainText('We roast your coffee after you order it.')
  await expect(page.getByText('Making the tutorial project…')).toHaveCount(0)
  await shot(page, 'first-screen')
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await expect(page.getByRole('menuitem', { name: /^Undo/ })).toBeDisabled()
  await page.keyboard.press('Escape')
  expect((await kept(page)).pages).toBe(56)

  // Again: a second one, and the first is as it was.
  const first = await kept(page)
  const openOn = () => page.evaluate(() => localStorage.getItem('katib.leftAt'))
  const was = await openOn()
  await page.getByRole('menuitem', { name: 'Help' }).click()
  await page.getByRole('menuitem', { name: OPEN }).click()
  await expect.poll(async () => (await kept(page)).pages).toBe(56 + 55)
  await expect.poll(openOn).not.toBe(was)
  // Page by page: a browser keeps them by their ids, and the second one's fall anywhere among the first's.
  const now = (await kept(page)).words
  for (const page of JSON.parse(first.words) as unknown[]) expect(now).toContain(JSON.stringify(page))
  await reloadInLibrary(page)
  await expect(page.getByRole('button', { name: new RegExp(`^Open ${PROJECT}`) })).toHaveCount(2)
})

test('the things it leaves to be mended are mended, and each instrument shows them', async ({ page }) => {
  test.setTimeout(120_000)
  page.setDefaultTimeout(12_000)
  await page.clock.setSystemTime(BORN)
  await openLibrary(page)
  await expect(page.getByRole('button', { name: 'New project' })).toBeVisible()
  await page.keyboard.press('ControlOrMeta+k')
  await page.keyboard.type('campaign tutorial')
  await page.getByRole('option', { name: OPEN }).click()
  await expect(writing(page)).toContainText('We roast your coffee after you order it.')

  // 1. The line that Lina approved goes back.
  await openPage(page, 'Landing page', 'صفحة الافتتاح')
  const roast = writing(page).locator('[data-section-id]').filter({ hasText: 'يوم التحميص' })
  const notes = page.locator('.an-note')
  await expect(roast).toContainText(ROAST_DAY.now)
  await expect(inspector(page).getByRole('region', { name: 'Answers' })).toContainText('10 of 13 approved')
  await notes.first().getByRole('button', { name: 'Compare' }).click()
  await roast.scrollIntoViewIfNeeded()
  await shot(page, 'arabic-page')
  await notes.first().getByRole('button', { name: 'Put back' }).click()
  await expect(roast).toContainText(ROAST_DAY.was)
  await expect(notes).toHaveCount(2)
  await expect(inspector(page).getByRole('region', { name: 'Answers' })).toContainText('11 of 13 approved')

  // The Arabic with the English beside it.
  await page.getByRole('button', { name: 'Side by side', exact: true }).click()
  await expect(page.getByRole('region', { name: /^English: / })).toContainText('Opening page')
  await shot(page, 'arabic-beside-english')
  await page.getByRole('button', { name: 'Side by side', exact: true }).click()

  // 2. The price: one place still says 89, and the page is open at it.
  await toRow(page, /^Facts/)
  await shot(page, 'facts')
  await page.locator('.fc-fact').filter({ hasText: '109 riyals' }).first().click()
  const still = main(page).getByRole('region', { name: /^Still 89/ })
  await expect(still.getByRole('listitem')).toHaveCount(1)
  await expect(main(page).getByText('Ignored', { exact: true })).toHaveCount(4)
  await shot(page, 'the-price')
  await still.getByRole('button', { name: /^Open/ }).click()
  await expect(writing(page)).toContainText('بـ89 ريالًا')
  await writeOver(page, '89 ريالًا', '109 ريالات')
  await toRow(page, /^Facts/)
  await expect(page.locator('.fc-fact').filter({ hasText: '109 riyals' }).first()).not.toContainText('Still 89')

  // 3 and 4. What waits: Hala's change to Dana's post, and three questions for others.
  await toRow(page, /^Catch up/)
  const others = main(page).getByRole('region', { name: 'From others' })
  await expect(others.getByRole('listitem')).toHaveCount(3)
  for (const words of ASKED) await expect(others).toContainText(words)
  await shot(page, 'catch-up')
  await main(page).getByRole('region', { name: 'For you' }).getByRole('listitem').getByRole('button').first().click()
  await expect(writing(page)).toContainText('طازة كل يوم')
  await writeOver(page, 'طازة كل يوم', 'محمّصة كل أربعاء')
  await page.getByRole('tab', { name: 'Comments' }).click()
  await page.locator('.ed-comment').filter({ hasText: 'is wrong twice' }).getByRole('button', { name: 'Resolve' }).click()
  await toRow(page, /^Catch up/)
  await expect(main(page).getByRole('region', { name: 'For you' })).toHaveCount(0)

  // 5. What changed since Sara's folder.
  await page.getByRole('button', { name: 'Hand off', exact: true }).click()
  await expect(main(page).getByLabel('For', { exact: true })).toHaveValue('Sara')
  const changed = main(page).getByRole('region', { name: 'What changed' })
  for (const title of CHANGED) await expect(changed).toContainText(title)
  await expect(changed.locator('del').first()).toBeVisible()
  await shot(page, 'hand-off')

  // 6. The two days left open, and the mails in their order.
  await toRow(page, /^Calendar/)
  for (const [date, note] of [['24', 'Left open: what the first customers write.'], ['26', 'Left open.']] as const) {
    await expect(day(page, date)).toContainText(note)
    await expect(day(page, date).locator('[data-post]')).toHaveCount(0)
  }
  await shot(page, 'calendar')
  await toRow(page, /^Sequence/)
  await expect(main(page)).toContainText('Day 21')

  // An email in its inbox, in each language.
  for (const [title, name] of [['البريد 3: فتحنا', 'arabic'], ['Email 3: we are open', 'english']] as const) {
    if (!(await row(page, /^Emails/).isVisible())) await page.getByRole('button', { name: 'Navigator', exact: true }).click()
    if (name === 'arabic') await openPage(page, 'Emails', title)
    else await tree(page).locator('.pt-pair').filter({ has: page.locator('[aria-pressed="true"]') }).getByRole('button', { name: 'English' }).click()
    const preview = page.locator('.ed-statusbar').getByRole('button', { name: 'Preview', exact: true })
    if ((await preview.getAttribute('aria-pressed')) !== 'true') await preview.click()
    await expect(page.getByRole('complementary', { name: 'Inbox' })).toContainText('لينا من روا')
    await shot(page, `email-${name}`)
  }
  await page.keyboard.press('ControlOrMeta+s')
  await expect
    .poll(async () => {
      const { words } = await kept(page)
      return [words.includes(ROAST_DAY.was), words.includes('بـ89 ريالًا'), words.includes('طازة كل يوم')]
    })
    .toEqual([true, false, false])
})
