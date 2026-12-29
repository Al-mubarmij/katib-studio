/**
 * WHAT THE TUTORIAL CAMPAIGN COULD NOT HOLD, AT THE DESK (C9-14, ADR 0259), on its own words and in both
 * languages: the old price said on purpose, two facts with one number, a condition asked only where the fact is
 * said, the landing page's words for a search and for a link, whom an email goes to, and two threads that are one
 * in two languages. The phone's walk is `phone-price-said-twice.spec.ts`, a tablet's
 * `tablet-price-said-twice.spec.ts`, two people's `priceSaidTwiceShared.spec.ts`.
 *
 * Records: `reference/patterns/a-fact-and-its-places.md`, `a-page-in-a-search-and-as-a-link.md`,
 * `a-page-in-the-other-language.md`.
 */
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { factButton, inspector, main, menu, noViolations, notice, places, root, select, storedDocuments, tree } from './factsHelpers'
import { listPrice, look, openNight, PAGES, price, PRICE, LANGUAGES } from './priceSaidTwiceSeed'
import { makeFolder, openFile, openHandOff, sheet } from './oneFolderSeed'

test.use({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } })

const facts = async (page: Page, name: string) => {
  await root(page, 'Facts').click()
  await factButton(page, name).click()
}
/** What the open page is asked for by the checks. */
const asked = async (page: Page) => {
  await menu(page, 'View')
  await page.getByRole('menuitem', { name: /^Review writing/ }).click()
  const shelf = page.getByRole('region', { name: 'Shelf' })
  await shelf.getByRole('button', { name: /^Run( again)?$/ }).first().click()
  await page.waitForTimeout(600)
  return shelf.locator('.ed-findings-row').filter({ hasText: /must.say/iu })
}

for (const language of LANGUAGES) {
  const email = PAGES[language === 'ar' ? 'emailAr' : 'emailEn']!
  const told = PRICE.told[language]

  test.describe(language, () => {
    test('a price standing in twelve places, and one that says the old one on purpose', async ({ page }) => {
      await openNight(page, language)
      await facts(page, PRICE.name)
      for (const [name, words] of [['Arabic', PRICE.now.ar], ['English', PRICE.now.en]] as const) {
        await main(page).getByRole('textbox', { name, exact: true }).fill(words)
        await main(page).getByRole('textbox', { name, exact: true }).press('Enter')
      }
      const still = places(page, /^Still/)
      const passed = places(page, /^Not changed/)
      // Twelve to put right on ten pages, and the third email in each language, which says it was 89.
      await expect(still.getByRole('listitem')).toHaveCount(15)
      const mine = still.getByRole('listitem').filter({ hasText: told })
      await expect(mine).toHaveCount(1)
      await look(page, `${language}-still`)
      await noViolations(page, 'main')
      await mine.getByRole('button', { name: /^Ignore:/ }).click()
      await expect(still.getByRole('listitem')).toHaveCount(14)
      await expect(passed.getByRole('listitem').filter({ hasText: told })).toContainText('Ignored')
      await expect(passed).toContainText('Sent')
      const other = language === 'ar' ? 'en' : 'ar'
      await still.getByRole('listitem').filter({ hasText: PRICE.told[other] }).getByRole('button', { name: /^Ignore:/ }).click()
      await expect(still.getByRole('listitem')).toHaveCount(13)
      await look(page, `${language}-ignored`)
      await still.getByRole('button', { name: 'Replace all' }).click()
      await expect(notice(page, /^13 places replaced in 10 pages\./)).toBeVisible()
      await expect(still).toHaveCount(0)
      // It says what it passed over, and why, for as long as it is so.
      await expect(passed.getByRole('listitem')).toHaveCount(3)
      await look(page, `${language}-replaced`)
      await page.keyboard.press('ControlOrMeta+s')
      const kept = await storedDocuments(page)
      expect(kept[email.id]).toContain(`${told}`)
      expect(kept['landing-en']).toContain('109 riyals a month')
      expect(kept['ad-ar']).toContain('109 ريالات في الشهر')
      // Nothing waits in the list of facts, and the page it is on says nothing of it.
      await root(page, 'Facts').click()
      await expect(factButton(page, PRICE.name)).not.toContainText('Still')
      await tree(page, email.title).click()
      await page.locator('.ProseMirror').getByText(told).first().click()
      await expect(inspector(page).getByRole('region', { name: 'Facts', exact: true })).toContainText(PRICE.name)
      await expect(inspector(page).getByRole('region', { name: 'Facts', exact: true })).not.toContainText('Said as it was')
      // Taken back, here after a fresh start.
      await page.reload()
      await facts(page, PRICE.name)
      await passed.getByRole('listitem').filter({ hasText: told }).getByRole('button', { name: /^Restore:/ }).click()
      await expect(still.getByRole('listitem')).toHaveCount(1)
      await expect(still).toContainText(told)
    })

    test('the same place in Find in project, which passes over it and says so', async ({ page }) => {
      await openNight(page, language, { facts: [price(true)] })
      await facts(page, PRICE.name)
      await places(page, /^Still/).getByRole('listitem').filter({ hasText: told }).getByRole('button', { name: /^Ignore:/ }).click()
      await menu(page, 'Edit', 'Find in project')
      await page.getByRole('textbox', { name: 'Find', exact: true }).fill('89')
      await page.getByRole('textbox', { name: 'Replace with' }).fill(PRICE.now[language])
      const at = page.locator('.fp-row').filter({ hasText: told })
      await expect(at).toHaveCount(1)
      // It has no tick, says why, and may still be ticked.
      await expect(at).toContainText('Ignored')
      await expect(at.getByRole('checkbox')).not.toBeChecked()
      await expect(at.getByRole('checkbox')).toBeEnabled()
      await at.scrollIntoViewIfNeeded()
      await look(page, `${language}-find`)
    })

    test('two facts with one number', async ({ page }) => {
      await openNight(page, language, {
        facts: [price(true), listPrice()],
        change: ({ emailAr, emailEn }) => {
          emailAr!.sections[1]!.body += ` ومن كان في قائمة الانتظار فسعره ${PRICE.list.ar}.`
          emailEn!.sections[1]!.body += ` The waiting list pays ${PRICE.list.en}.`
        },
      })
      await facts(page, PRICE.listName)
      const now = places(page, /^89/)
      // What went out before there was a waiting list's price says everybody's.
      await expect(now).toContainText(email.title)
      await expect(now).not.toContainText(PAGES.told!.title)
      // Words that both may be saying are under both, until one is said to be it: linked, they are that one's only.
      const landing = PAGES[language === 'ar' ? 'landingAr' : 'landingEn']!
      const words = language === 'ar' ? '89 ريالًا في الشهر' : '89 riyals a month'
      await expect(now).toContainText(landing.title)
      await look(page, `${language}-two-facts`)
      await tree(page, landing.title).click()
      await select(page, page.locator('.ProseMirror').first(), words)
      await menu(page, 'Edit', 'Link to a fact', PRICE.name)
      await expect(notice(page, `Linked to “${PRICE.name}”.`)).toBeVisible()
      await facts(page, PRICE.name)
      await expect(main(page)).toContainText(landing.title)
      await facts(page, PRICE.listName)
      await expect(main(page)).toContainText(email.title)
      await expect(main(page)).not.toContainText(landing.title)
    })

    test('a condition is asked in the language the fact is said in, and let go in one press', async ({ page }) => {
      await openNight(page, language, { facts: [price()], change: ({ opening }) => { opening!.sections[0]!.body = opening!.sections[0]!.body.replace('، شامل التوصيل والضريبة', '') } })
      await tree(page, 'Calendar').or(root(page, 'Calendar')).first().focus()
      await page.keyboard.press('ArrowRight')
      await tree(page, PAGES.opening!.title).click()
      const rows = await asked(page)
      await expect(rows).toHaveCount(1)
      await expect(rows).toContainText('شامل التوصيل والضريبة')
      await look(page, `${language}-condition`)
      await page.getByRole('region', { name: 'Shelf' }).getByRole('listitem').filter({ hasText: /must.say/iu }).getByRole('button', { name: /^Ignore/ }).click()
      await expect(rows).toHaveCount(0)
      await page.keyboard.press('ControlOrMeta+s')
      await expect(page.locator('.ed-statusbar')).toContainText('Saved')
      // For good: the checks run again, and after a fresh start.
      await page.reload()
      await expect(page.locator('.ProseMirror')).toContainText('فتحنا في الرياض')
      await expect(await asked(page)).toHaveCount(0)
    })

    test('the page in a search and as a link, from the editor to the folder', async ({ page }) => {
      test.setTimeout(120_000)
      const landing = PAGES[language === 'ar' ? 'landingAr' : 'landingEn']!
      await openNight(page, language, { facts: [] })
      await tree(page, landing.title).click()
      const preview = page.getByRole('complementary', { name: 'Search and sharing' })
      await menu(page, 'View')
      await page.getByRole('menuitemcheckbox', { name: 'Preview', exact: true }).click()
      await expect(preview).toContainText('Nothing written yet')
      const put = async (part: string, words: string) => {
        await menu(page, 'Insert')
        await page.getByRole('menuitem', { name: 'Part of the page' }).click()
        await page.getByRole('menuitem', { name: part, exact: true }).click()
        await page.waitForTimeout(300)
        await page.keyboard.insertText(words)
      }
      await put('SEO title', PRICE.search[language])
      await put('Meta description', PRICE.under[language])
      await expect(preview.getByRole('region', { name: 'Shared link' })).toContainText(PRICE.search[language])
      await put('Alt text', PRICE.alt[language])
      await look(page, `${language}-search`)
      await noViolations(page, '.sent')
      await preview.getByRole('region', { name: 'Search result, phone' }).getByRole('button').click()
      await page.keyboard.press('ControlOrMeta+s')
      await openHandOff(page)
      const { at } = await makeFolder(page)
      const strings = sheet(join(at, 'strings.csv')).map((row) => Object.values(row))
      const row = (words: string) => strings.find((cells) => cells.includes(words))
      expect(row(PRICE.search[language])).toBeDefined()
      expect(row(PRICE.under[language])).toBeDefined()
      expect(row(PRICE.alt[language])).toBeDefined()
      const pages = await openFile(page, join(at, 'pages.html'))
      await expect(pages.getByText(PRICE.search[language])).toBeVisible()
    })

    test('whom an email goes to, in Properties and in the sheet', async ({ page }) => {
      await openNight(page, language, { facts: [] })
      await tree(page, email.title).click()
      const field = inspector(page).getByRole('textbox', { name: 'Goes to', exact: true })
      await field.fill(PRICE.goesTo[language])
      await field.press('Enter')
      await page.keyboard.press('ControlOrMeta+s')
      await openHandOff(page, 'Yusuf')
      const first = await makeFolder(page)
      expect(sheet(join(first.at, 'emails.csv')).map((row) => Object.values(row)).find((row) => row.includes(email.title))).toContain(PRICE.goesTo[language])
      await tree(page, email.title).click()
      await field.fill(PRICE.list[language])
      await field.press('Enter')
      await page.keyboard.press('ControlOrMeta+s')
      await openHandOff(page)
      const changed = page.getByRole('region', { name: 'What changed' })
      await expect(changed).toContainText(email.title)
      await expect(changed).toContainText('Goes to')
      await look(page, `${language}-goes-to`)
    })

    test('two threads that are one in two languages', async ({ page }) => {
      await openNight(page, language, { facts: [] })
      await root(page, 'Calendar').focus()
      await page.keyboard.press('ArrowRight')
      await tree(page, PAGES.threadAr!.title).click()
      // The page it opens has come to rest: a menu closes when anything under it moves.
      await expect(page.locator('.ProseMirror')).toContainText('الرياض ما ينقصها قهوة')
      await page.waitForTimeout(600)
      const row = page.getByRole('button', { name: /^Other language/ })
      await row.scrollIntoViewIfNeeded()
      await page.waitForTimeout(200)
      await row.click()
      await page.getByRole('menuitem', { name: PAGES.threadEn!.title }).click()
      await look(page, `${language}-tied`)
      await page.getByRole('button', { name: 'Side by side', exact: true }).click()
      await page.waitForTimeout(500)
      await look(page, `${language}-beside`)
      await noViolations(page, '.ed-column')
    })
  })
}
