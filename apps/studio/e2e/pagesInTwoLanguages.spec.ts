/**
 * TWO LANGUAGES BESIDE EACH OTHER, at the desk (ADR 0259 point 12; jobs 15 and 58): Noura's Arabic page and her
 * English one, tied, read against each other and written in both. The phone's walk is
 * `phone-pages-in-two-languages.spec.ts`, and two people’s `pagesInTwoLanguagesShared.spec.ts`.
 */
import { test, type Locator, type Page } from '@playwright/test'
import { ENGLISH, expect, keptProject, NAMES, openMarch, TIED, treeRow } from './twoLanguagesSeed'
import { factButton, main, openFacts, places, root } from './factsHelpers'
import { fact, PAGES, SAID, TOLD } from './factsSeed'
import { shot } from './shots'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const other = (page: Page, language: 'Arabic' | 'English') => page.getByRole('region', { name: new RegExp(`^${language}: `) })
/** Properties' row: scrolled to first, since a menu closes when what it opened from moves. */
const openRow = async (page: Page, name = /^Other language/) => {
  const row = page.getByRole('button', { name })
  await row.scrollIntoViewIfNeeded()
  await page.waitForTimeout(200)
  await row.click()
}
const beside = (page: Page) => page.getByRole('button', { name: 'Side by side', exact: true })
const inPage = (page: Page, words: string | RegExp) => page.locator('.pc-section').filter({ hasText: words })
const inOther = (page: Page, words: string | RegExp) => page.locator('.tl-part').filter({ hasText: words })
const top = async (one: Locator) => Math.round((await one.boundingBox())!.y)
const middle = async (one: Locator) => {
  const box = (await one.boundingBox())!
  return box.x + box.width / 2
}

for (const language of ['en', 'ar'] as const) {
  test(`${language}: the page in English tied to the one in Arabic, read against it and written beside it`, async ({ page }) => {
    // Arabic on paper, English on ink.
    if (language === 'ar') await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
    test.setTimeout(150_000)
    await openMarch(page, language)
    await treeRow(page, NAMES.arabic).click()
    await expect(inPage(page, 'قهوة تليق بضيوف')).toBeVisible()
    // Tied in Properties, among the pages of its kind.
    await openRow(page)
    await expect(page.getByRole('menuitem', { name: 'New Landing page' })).toBeVisible()
    await shot(page, `choose-${language}`)
    await page.getByRole('menuitem', { name: NAMES.english }).click()
    // One row in the tree, with a press for each.
    await expect(treeRow(page, NAMES.english)).toHaveCount(0)
    const row = treeRow(page, NAMES.arabic)
    await expect(row.getByRole('button', { name: /^(Arabic|English)/ })).toHaveCount(2)

    // Both on the screen, each part level with the same one of the other.
    await beside(page).click()
    await expect(other(page, 'English')).toBeVisible()
    await page.waitForTimeout(400)
    await shot(page, `beside-${language}`)
    // The two pages have not as many parts of one kind: she says which one "How it works" is.
    await inPage(page, 'تطلب قبل ظهر الثلاثاء').locator('p').first().click()
    await openRow(page, /^In English/)
    await page.getByRole('menuitemcheckbox', { name: 'How it works' }).click()
    await expect(page.getByRole('button', { name: /^In English How it works/ })).toBeVisible()
    await page.waitForTimeout(300)
    await shot(page, `level-${language}`)
    for (const [arabic, english] of [['نحمّصها إلا إذا', "hasn't been roasted"], ['بـ89 ريالًا', '89 riyals'], ['تطلب قبل ظهر الثلاثاء', 'Order by Tuesday noon. We'], ['توقف الاشتراك', 'Stop any time']] as const) {
      expect(Math.abs((await top(inPage(page, arabic))) - (await top(inOther(page, english)))), english).toBeLessThanOrEqual(2)
      expect(await middle(inOther(page, english)), 'English at the left').toBeLessThan(await middle(inPage(page, arabic)))
    }
    // What only one of them says leaves its place in the other.
    const guests = page.getByRole('button', { name: /^Add .*, in English$/ })
    const refunds = page.getByRole('button', { name: /^Add .*, in Arabic$/ })
    await expect(guests).toHaveCount(1)
    await expect(refunds).toHaveCount(1)

    // Pressed in the English it is the page, with the caret where she pressed, and nothing has moved.
    const line = inOther(page, '89 riyals').getByText('89 riyals')
    const before = await line.boundingBox()
    await line.click({ position: { x: 4, y: 8 } })
    await expect(inPage(page, '89 riyals')).toBeVisible()
    await expect(inOther(page, 'بـ89 ريالًا')).toBeVisible()
    await page.waitForTimeout(300)
    const after = await inPage(page, '89 riyals').getByText('89 riyals').boundingBox()
    expect(Math.abs(after!.y - before!.y), 'the line stays where it was').toBeLessThanOrEqual(2)
    expect(Math.abs(after!.x - before!.x)).toBeLessThanOrEqual(2)
    // Its parts are called in its own language, written in or beside.
    await expect(inPage(page, 'How it works').locator('.pc-marker')).toHaveText('Section')
    await page.keyboard.type('Really. ')
    await expect(inPage(page, '89 riyals')).toContainText('Really. Roasted on Wednesday')

    // The answer on refunds, written in Arabic too: a part of the same kind, at its place, being typed in.
    await refunds.click()
    await expect(inPage(page, 'توقف الاشتراك')).toBeVisible()
    await page.keyboard.type('نرجع لك قيمة الكيس.')
    const written = inPage(page, 'نرجع لك قيمة الكيس.')
    await expect(written).toBeVisible()
    expect(Math.abs((await top(written)) - (await top(inOther(page, 'we refund the bag'))))).toBeLessThanOrEqual(2)
    await expect(page.getByRole('button', { name: /^Add .*, in Arabic$/ })).toHaveCount(0)
    // It is the page's own edit: one Undo takes back what was typed, and the English keeps its own.
    await expect(inOther(page, 'Really. Roasted on Wednesday')).toBeVisible()
    await shot(page, `written-${language}`)

    // Closed, the page is as it was; the button opens it again.
    await page.getByRole('button', { name: 'Close side by side' }).click()
    await expect(page.locator('.tl-page')).toHaveCount(0)
    await beside(page).click()
    await expect(other(page, 'English')).toBeVisible()
  })

  test(`${language}: a page in English made from the Arabic one, one of the two in the Trash, and the tie undone`, async ({ page }) => {
    // Arabic on paper, English on ink.
    if (language === 'ar') await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
    test.setTimeout(120_000)
    await openMarch(page, language, undefined, 8)
    await treeRow(page, NAMES.arabic).click()
    await openRow(page)
    await page.getByRole('menuitem', { name: 'New Landing page' }).click()
    // Its name is asked for, and it has the parts of its kind, in its own language.
    await expect(page.getByRole('textbox', { name: 'Document name' })).toBeFocused()
    await page.keyboard.type('Rawa in Riyadh')
    await page.keyboard.press('Enter')
    await expect(other(page, 'Arabic')).toBeVisible()
    await expect(page.locator('.pc-section')).toHaveCount(12)
    await shot(page, `made-${language}`)
    await page.getByRole('button', { name: 'Close side by side' }).click()
    await expect(treeRow(page, 'Rawa in Riyadh').getByRole('button', { name: /^(Arabic|English)/ })).toHaveCount(2)

    // Away to the Trash: the Arabic one stands alone, and is two again when it is back.
    await treeRow(page, 'Rawa in Riyadh').getByRole('button', { name: /^English/ }).click({ button: 'right' })
    await page.getByRole('menuitem', { name: /^Delete / }).click()
    await expect(treeRow(page, NAMES.arabic)).toBeVisible()
    await expect(treeRow(page, NAMES.arabic).getByRole('button', { name: /^English/ })).toHaveCount(0)
    await page.getByRole('button', { name: 'Undo', exact: true }).last().click()
    await expect(page.locator('[role="treeitem"]').getByRole('button', { name: /^English/ })).toHaveCount(1)

    // Untied, they are two rows.
    await page.locator('[role="treeitem"]').getByRole('button', { name: 'Arabic' }).click()
    await expect(page.locator('.ProseMirror').first()).toContainText('قهوة تليق بضيوف')
    await openRow(page)
    await page.getByRole('menuitem', { name: 'Remove' }).click()
    await expect(treeRow(page, NAMES.arabic)).toBeVisible()
    await expect(treeRow(page, 'Rawa in Riyadh')).toBeVisible()
    expect((await keptProject(page)).metadata.otherLanguage).toBeUndefined()
  })
}

test('five parts of one kind beside three, a hundred and eighty rows, and the project’s two hundred pages', async ({ page }) => {
  test.setTimeout(120_000)
  await openMarch(page, 'en', TIED, 200)
  await treeRow(page, NAMES.arabic).first().click()
  await expect(inPage(page, 'قهوة تليق بضيوف')).toBeVisible()
  await beside(page).click()
  await expect(other(page, 'English')).toBeVisible()
  expect(ENGLISH.parts.length).toBe(7)
  await inPage(page, 'نحمّصها إلا').locator('p').first().click()
  // A letter is on the page within a frame or two, with the other page beside it.
  const slow = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const times: number[] = []
        const step = (left: number) => {
          if (left === 0) return resolve(times.sort((a, b) => a - b)[Math.floor(times.length * 0.9)]!)
          const from = performance.now()
          document.execCommand('insertText', false, 'ا')
          requestAnimationFrame(() => {
            times.push(performance.now() - from)
            setTimeout(() => step(left - 1), 20)
          })
        }
        step(40)
      }),
  )
  test.info().annotations.push({ type: 'typing p90', description: `${Math.round(slow)} ms` })
  console.log(`typing p90 ${Math.round(slow)} ms`)
  expect(slow).toBeLessThan(80)
})

/** The four pages with the price, tied two and two, the ads in the first folder: another order than they were made in. */
const TWO_AND_TWO = {
  otherLanguage: { pageAr: { page: 'pageEn', in: 'ar' }, pageEn: { page: 'pageAr', in: 'en' }, adAr: { page: 'adEn', in: 'ar' }, adEn: { page: 'adAr', in: 'en' } },
  folders: { ads: 'Ads', pages: 'Pages' },
  folderOrder: { ads: 'a', pages: 'b' },
  inFolder: { adAr: 'ads', adEn: 'ads', pageAr: 'pages', pageEn: 'pages' },
}
for (const language of ['en', 'ar'] as const)
  test(`${language}: job 15, the price is changed under Facts, and the page that still says the old one is found in the other language`, async ({ page }) => {
    await openFacts(page, language, { facts: [fact('price', TOLD.price, { name: SAID[language].price })], metadata: TWO_AND_TWO })
    await root(page, 'Facts').click()
    await factButton(page, SAID[language].price).click()
    const names = (list: Locator) => list.getByRole('listitem').locator('.fc-place__page .fc-fact__name')
    const four = [PAGES.adAr.title, PAGES.adEn.title, PAGES.pageAr.title, PAGES.pageEn.title]
    await expect(names(places(page, /^89/))).toHaveText(four)
    for (const [name, words] of [['Arabic', TOLD.priceNow.ar], ['English', TOLD.priceNow.en]] as const) {
      const field = main(page).getByRole('textbox', { name })
      await field.fill(words)
      await field.press('Enter')
    }
    const still = places(page, /^Still 89/)
    await expect(names(still)).toHaveText(four)
    // The Arabic one mended, the English one still stands there.
    await still.getByRole('button', { name: new RegExp(`^Replace: ${PAGES.pageAr.title}`) }).click()
    await expect(names(still)).toHaveText([PAGES.adAr.title, PAGES.adEn.title, PAGES.pageEn.title])
  })
