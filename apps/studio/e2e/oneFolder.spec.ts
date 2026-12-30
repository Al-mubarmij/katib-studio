/**
 * ONE FOLDER, WHAT CHANGED SINCE, AND THE AD SHEET OUT AND BACK, AT THE DESK (C9-11, ADR 0259 point 9): jobs 37,
 * 39, 41, 50, 60, 62, 63, 64, 65 and 68 of `reference/copywriting-studio/08-one-real-job.md`, each to its real
 * end: the folder is unpacked by the computer, its pages opened in a browser of their own and its sheets read by
 * Python. The phone's walk is `phone-one-folder.spec.ts`, the tablet's `tablet-one-folder.spec.ts`, two people's
 * `oneFolderShared.spec.ts`.
 * Records: `reference/patterns/what-changed-since.md`, `an-ad-sheet-out-and-back.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { APPROVED, CARD, dropFile, expectAtTheirOwnEdge, IDEAS, LANGUAGES, look, lookAt, makeFolder, MESSAGE, openFile, openFolder, openHandOff, PRICE, REFUSED, SARA, sheet, sheetBack, treeRow, UNTIL, words, YUSUF } from './oneFolderSeed'

test.use({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } })

const inspector = (page: Page) => page.getByRole('complementary', { name: 'Properties' })
const HEADS = {
  en: { key: 'Key', en: 'English', ar: 'Arabic', name: 'Name', subject: 'Subject', second: 'Preview text', hour: 'Hour', to: 'Goes to', leads: 'Leads to' },
  ar: { key: 'المفتاح', en: 'الإنجليزية', ar: 'العربية', name: 'الاسم', subject: 'سطر الموضوع', second: 'السطر الثاني', hour: 'الساعة', to: 'تصل إلى', leads: 'الرابط' },
} as const

for (const language of LANGUAGES) {
  const h = HEADS[language]
  test.describe(language, () => {
    test('jobs 37, 60, 62, 64, 68 and 63: Sara builds from one folder, then from what changed in it', async ({ page }) => {
      test.setTimeout(150_000)
      await openFolder(page, language)
      await openHandOff(page, SARA[language])
      await expect(page.getByRole('heading', { name: 'What changed' })).toHaveCount(0)
      const one = await makeFolder(page)
      await expect(page.getByText(`Kept as given to ${SARA[language]}`)).toBeVisible()

      // 37: one folder at one level, and a page that opens it.
      expect(one.files.filter((file) => !file.includes('/'))).toEqual(['ads.csv', 'emails.csv', 'pages.html', 'start.html', 'strings.csv', 'strings.json'])
      const start = await openFile(page, join(one.at, 'start.html'))
      await expect(start.getByText(SARA[language])).toBeVisible()
      const links = await start.locator('a[href]').evaluateAll((all) => all.map((one) => decodeURI(one.getAttribute('href')!)))
      expect(links.length).toBeGreaterThan(5)
      for (const link of links) expect(existsSync(join(one.at, link)), link).toBe(true)
      // Nothing in the first one is a change, and what is not in it is said by name alone.
      await expect(start.locator('del, ins')).toHaveCount(0)
      expect(await start.locator('body').innerText()).not.toMatch(/changed|\bnew\b|ما تغيّر|تغيّر منذ|جديد|\byou\b/i)
      await lookAt(start, `${language}-folderone`)
      await start.getByRole('link', { name: 'pages.html' }).click()
      // Each language stands its own way, for the eye and for a paste (62).
      const arabic = start.getByText('ما نحمّصها إلا إذا طلبتها.', { exact: true }).first()
      expect(await arabic.evaluate((node) => getComputedStyle(node).direction)).toBe('rtl')
      expect(await arabic.evaluate((node) => (node.closest('[dir]') as HTMLElement).dir)).toBe('rtl')
      const english = start.getByText("Your coffee hasn't been roasted yet.", { exact: true }).first()
      expect(await english.evaluate((node) => getComputedStyle(node).direction)).toBe('ltr')
      await lookAt(start, `${language}-pages`)

      // 60: the strings by the site's own names, both languages beside each other, and a sum is only words.
      const strings = sheet(join(one.at, 'strings.csv'))
      const string = (rows: Record<string, string>[], key: string) => rows.find((row) => row[h.key] === key)
      expect(string(strings, 'skip_week')).toMatchObject({ [h.en]: 'Skip this week', [h.ar]: 'تخطَّ هذا الأسبوع' })
      expect(string(strings, 'order_line')![h.ar]).toBe('طلبك {number} يصلك {date}، والمجموع 89 ريالًا (شامل الضريبة).')
      expect(string(strings, 'resume')![h.en]).toMatch(/^[\t']=1\+1$/)
      const json = JSON.parse(words(join(one.at, 'strings.json'))) as Record<string, Record<string, string>>
      expect(json.resume).toEqual({ en: '=1+1', ar: 'ابدأ من جديد' })
      // The emails as a mailer takes them.
      const emails = sheet(join(one.at, 'emails.csv'))
      expect(emails.map((row) => [row[h.subject], row[h.hour], row[h.to]])).toEqual([['فتحنا في الرياض', '10:00', 'The list, 2,300 people'], ['الظهر آخر ساعة', '10:00', 'The list, 2,300 people']])

      // 64: a text asked for at night.
      await treeRow(page, CARD.title).click()
      await page.locator('.ed-add-section').click()
      await page.keyboard.insertText(CARD.refused[0])
      await page.keyboard.press('Enter')
      await page.waitForTimeout(80)
      await page.keyboard.insertText(CARD.refused[1])
      await page.keyboard.press('ControlOrMeta+s')

      // 63: the price was another, and Sara has it as it was.
      await treeRow(page, 'Facts').click()
      await page.locator('.fc-fact').first().click()
      for (const [name, now] of [['English', PRICE.now.en], ['Arabic', PRICE.now.ar]] as const) {
        await page.getByRole('textbox', { name, exact: true }).fill(now)
        await page.getByRole('textbox', { name, exact: true }).press('Enter')
      }
      const held = page.getByRole('region', { name: 'Handed over as it was' })
      await expect(held.locator('li')).toHaveText(new RegExp(`${SARA[language]}.*8 places`))
      await page.getByRole('button', { name: 'Replace all' }).click()
      await expect(page.getByText(/places replaced/).first()).toBeVisible()
      // The pages are right, and her folder is as it was.
      await expect(held.locator('li')).toHaveCount(1)
      await look(page, `${language}-fact-held`)

      // 68: the next one says what is another, before she sends it and to whoever opens it.
      await openHandOff(page)
      await expect(page.getByLabel('For', { exact: true })).toHaveValue(SARA[language])
      const changed = page.getByRole('region', { name: 'What changed' })
      await expect(changed).toContainText(CARD.refused[0])
      await expect(changed.locator('del').first()).toBeVisible()
      await look(page, `${language}-hand-off`)
      const two = await makeFolder(page)
      expect(two.name).not.toBe(one.name)
      const again = await openFile(page, join(two.at, 'start.html'))
      await expect(again.getByText(CARD.refused[1])).toBeVisible()
      await expect(again.locator('del').first()).toBeVisible()
      expect((await again.locator('del').allInnerTexts()).join(' ')).toContain('89')
      expect((await again.locator('ins').allInnerTexts()).join(' ')).toContain('92')
      await lookAt(again, `${language}-foldertwo`)
      // Every name is as it was, and the new one is there.
      const after = sheet(join(two.at, 'strings.csv'))
      expect(after.map((row) => row[h.key]).filter((key) => key !== CARD.refused[0])).toEqual(strings.map((row) => row[h.key]))
      expect(string(after, CARD.refused[0])![h.en]).toBe(CARD.refused[1])

      // Nobody has the old price now; and the last one taken back, she has it again.
      await treeRow(page, 'Facts').click()
      await page.locator('.fc-fact').first().click()
      await expect(page.getByRole('region', { name: /^92/ })).toBeVisible()
      await expect(held).toHaveCount(0)
    })

    test('jobs 42 and 47 in the folder: an email that was sent, an ad that runs, and words with a last day', async ({ page }) => {
      test.setTimeout(150_000)
      await openFolder(page, language, {}, true)
      const opens = async (name: string) => {
        await treeRow(page, name).click()
        await expect(inspector(page).getByRole('radiogroup', { name: 'Status' }).or(inspector(page).getByText('Draft', { exact: true })).first()).toBeVisible()
      }
      await opens('We open')
      await inspector(page).getByText('Sent', { exact: true }).click()
      await expect(page.locator('.wt-line')).toBeVisible()
      await page.locator('.ProseMirror p').first().click()
      await page.keyboard.press('End')
      await page.keyboard.type(' x', { delay: 50 })
      await expect(page.locator('.wt-line')).toContainText('Changed since it was sent')
      await opens('A-1')
      await inspector(page).getByText('Published', { exact: true }).click()
      await expect(page.locator('.wt-line')).toBeVisible()
      await page.keyboard.press('ControlOrMeta+s')

      await openHandOff(page, SARA[language])
      const { at } = await makeFolder(page)
      const said = { en: { sent: 'Sent', changed: 'Changed since it was sent', runs: 'Published', status: 'Status' }, ar: { sent: 'أُرسلت', changed: 'تغيّرت بعد إرسالها', runs: 'نُشر', status: 'الحالة' } }[language]
      const pages = await openFile(page, join(at, 'pages.html'))
      await expect(pages.getByText(new RegExp(`^${said.sent}`)).first()).toBeVisible()
      await expect(pages.getByText(new RegExp(said.changed)).first()).toBeVisible()
      await expect(pages.getByText(new RegExp(`^${said.runs}`)).first()).toBeVisible()
      const place = pages.locator('body')
      await expect(place).toContainText(UNTIL.now)
      await expect(place).toContainText(UNTIL.words)
      await lookAt(pages, `${language}-gone-out-pages`)
      expect(sheet(join(at, 'emails.csv')).map((row) => row[said.status])).toEqual([expect.stringContaining(said.sent), ''])
      expect(sheet(join(at, 'ads.csv')).map((row) => row[said.status])).toEqual([said.runs, said.runs, '', '', '', ''])
      expect(Object.values(sheet(join(at, 'strings.csv')).find((row) => row[h.key] === 'skip_week')!).join(' ')).toContain(UNTIL.words)

      // The next one says which went since.
      await opens('A-2')
      await inspector(page).getByText('Published', { exact: true }).click()
      await openHandOff(page)
      const changed = page.getByRole('region', { name: 'What changed' })
      await expect(changed).toContainText('A-2')
      await expect(changed).toContainText('Published')
      await look(page, `${language}-gone-out-hand-off`)
      const again = await openFile(page, join((await makeFolder(page)).at, 'start.html'))
      await expect(again.locator('ins').filter({ hasText: said.runs }).first()).toBeVisible()
      await lookAt(again, `${language}-gone-out-start`)

      await treeRow(page, 'Ads').click()
      const row = page.getByRole('list', { name: 'Ads' }).getByRole('listitem').filter({ hasText: 'A-1-EN' })
      await expect(row).toContainText('Published')
      await row.getByRole('button').click()
      await expect(inspector(page)).toContainText('Published')
      await look(page, `${language}-gone-out-ads`)
    })

    test('jobs 39, 65 and 50: the ads out by their names, and back with what was refused, spent and sold', async ({ page }) => {
      test.setTimeout(150_000)
      await openFolder(page, language)
      await openHandOff(page, YUSUF[language])
      const { at } = await makeFolder(page)
      // 39: a row for each, by a name that comes back.
      const ads = sheet(join(at, 'ads.csv'))
      expect(ads.map((row) => row[h.name])).toEqual(['A-1-EN', 'A-1-AR', 'A-2-EN', 'A-2-AR', 'B-1-EN', 'B-1-AR'])
      expect(ads[5]![h.leads]).toBe('https://rawa.example/b-1')
      expect(Object.values(ads[5]!)).toContain(IDEAS[language][1])

      // 65: the sheet back, let go on the project. Nothing of it is taken yet.
      const said = sheetBack(join(at, 'ads.csv'), language, {
        'A-1-EN': [APPROVED[language], '', '4,140', '46'], 'A-1-AR': [APPROVED[language], '', '2,310', '33'], 'A-2-EN': [APPROVED[language], '', '', ''], 'B-1-EN': [APPROVED[language], '', '1,920', '12'], 'B-1-AR': [...REFUSED[language], '', ''],
      }).replace('"A-2-AR"', '"Z-9-AR"')
      writeFileSync(join(at, 'back.csv'), said)
      await treeRow(page, 'Ads').click()
      const list = page.getByRole('list', { name: 'Ads' }).getByRole('listitem')
      await expect(list).toHaveCount(6)
      await expectAtTheirOwnEdge(list.filter({ hasText: 'A-1-AR' }), true)
      await expectAtTheirOwnEdge(list.filter({ hasText: 'A-1-EN' }), false)
      await treeRow(page, MESSAGE[language]).click()
      await dropFile(page, page.locator('.ProseMirror').first(), 'results.csv', 'text/csv', said)
      await expect(page.getByRole('heading', { name: 'results.csv' })).toBeVisible()
      const news = page.getByRole('list', { name: 'Changes' }).getByRole('listitem')
      await expect(news.first()).toContainText('B-1-AR')
      await expect(news.first()).toContainText(`Refused: ${REFUSED[language][1]}`)
      await expect(news).toHaveCount(4)
      await expect(page.getByText(/^Not in this project:/)).toContainText('Z-9-AR')
      await expect(page.getByText(/^Not in this sheet:/)).toContainText('A-2-AR')
      await look(page, `${language}-sheet-back`)
      await page.getByRole('button', { name: 'Keep changes' }).click()

      // The one that needs somebody is first, with why; what the others cost and sold stands by their words.
      await expect(list.first()).toContainText(`Refused: ${REFUSED[language][1]}`)
      await expect(list.first()).toContainText('صداع الصباح؟')
      await expect(list.filter({ hasText: 'A-1-EN' })).toContainText('4,140')
      await expect(list.filter({ hasText: 'A-1-EN' })).toContainText('46')
      await list.first().getByRole('button').click()
      await expect(inspector(page).getByRole('checkbox', { name: 'Refused' })).toBeChecked()
      await expect(inspector(page).getByRole('region', { name: 'Refused words' })).toContainText('صداع الصباح؟')
      await look(page, `${language}-ads`)

      // Another figure typed by hand.
      await inspector(page).getByRole('combobox', { name: 'New figure' }).fill('Seen')
      await inspector(page).getByRole('textbox', { name: 'Seen' }).fill('41,000')
      await inspector(page).getByRole('textbox', { name: 'Seen' }).press('Enter')
      await expect(list.first()).toContainText('41,000')

      // The words of an ad are never the sheet's: they stand as she wrote them.
      await inspector(page).getByRole('button', { name: 'Open' }).click()
      await expect(page.locator('.ProseMirror').first()).toContainText('Out of coffee again?')
      await expect(inspector(page).getByText('B-1-AR')).toBeVisible()
      await look(page, `${language}-ad-open`)

      // Accepted since: no longer first, and the refused words are still known.
      await treeRow(page, 'Ads').click()
      await list.first().getByRole('button').click()
      await inspector(page).getByRole('checkbox', { name: 'Refused' }).uncheck()
      await expect(list.first()).toContainText('A-1-EN')
      await expect(inspector(page).getByRole('region', { name: 'Refused words' })).toContainText('صداع الصباح؟')
      // A sheet that is of no ad here is a material, as any file was.
      await treeRow(page, MESSAGE[language]).click()
      await dropFile(page, page.locator('.ProseMirror').first(), 'prices.csv', 'text/csv', 'Cup,Price\r\nLatte,14')
      await expect(page.getByText('Latte').first()).toBeVisible()
    })
  })
}
