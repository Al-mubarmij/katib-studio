/**
 * ONE FOLDER AND THE ADS WITH OTHER PEOPLE IN THEM (C9-11, ADR 0259 point 9, ADR 0236): two hand over while one of
 * them is offline, and both are kept; one brings the sheet in while the other rewrites the ad, and the refusal has
 * the words that went; an ad thrown away after it went out; and a commenter, who makes a
 * folder, keeps nothing and changes nothing.
 */
import { join } from 'node:path'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { APPROVED, dropFile, folderRecords, LANGUAGES, look, makeFolder, MESSAGE, openHandOff, REFUSED, SARA, sheet, sheetBack, treeRow, YUSUF, type Language } from './oneFolderSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
const inspector = (page: Page) => page.getByRole('complementary', { name: 'Properties' })
const ads = (page: Page) => page.getByRole('list', { name: 'Ads' }).getByRole('listitem')

async function open(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: Language): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB', acceptDownloads: true })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
  return page
}
async function shared(server: ShareStandIn, language: Language, role: 'editor' | 'commenter') {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const { project, documents } = folderRecords(language)
  const id = await server.createProject(ana, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}

for (const language of LANGUAGES) {
  test(`${language}: two people, one of them offline`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor')
    const [one, two] = [await open(browser, server, ana, id, language), await open(browser, server, basma, id, language)]

    // Apart, each gives the ads to Yusuf.
    await treeRow(two, 'A-1').click()
    server.cut(two.context())
    await openHandOff(one, YUSUF[language])
    await openHandOff(two, YUSUF[language])
    const folder = await makeFolder(one)
    const other = await makeFolder(two)
    // The names are the same, whoever made the sheet.
    expect(sheet(join(other.at, 'ads.csv'))).toEqual(sheet(join(folder.at, 'ads.csv')))
    server.restore(two.context())
    for (const page of [one, two]) {
      await treeRow(page, 'A-1').click()
      await openHandOff(page)
      await expect(page.getByRole('region', { name: 'What changed' }).getByLabel('Since').locator('option')).toHaveCount(2, { timeout: 30_000 })
    }

    // One brings the sheet back in while the other, offline, writes the refused ad again.
    server.cut(two.context())
    await treeRow(two, 'B-1').click()
    await two.locator('.ProseMirror p').first().click()
    await two.keyboard.press('End')
    await two.keyboard.insertText(' Not tomorrow.')
    await treeRow(one, 'Ads').click()
    await dropFile(one, one.locator('.fc-view'), 'results.csv', 'text/csv', sheetBack(join(folder.at, 'ads.csv'), language, { 'B-1-EN': [...REFUSED[language], '1,920', '12'], 'A-1-EN': [APPROVED[language], '', '4,140', '46'] }))
    await one.getByRole('button', { name: 'Keep changes' }).click()
    server.restore(two.context())
    await treeRow(two, 'Ads').click()
    for (const page of [one, two]) {
      await expect(ads(page).first()).toContainText(`Refused: ${REFUSED[language][1]}`, { timeout: 30_000 })
      await expect(ads(page).first()).toContainText('Out of coffee again? Not tomorrow.')
      await expect(ads(page).first()).toContainText('1,920')
      await ads(page).first().getByRole('button').click()
      // What was refused is what went out, not what stands there now.
      await expect(inspector(page).getByRole('region', { name: 'Refused words' })).toContainText('Out of coffee again?')
      await expect(inspector(page).getByRole('region', { name: 'Refused words' })).not.toContainText('Not tomorrow')
    }
    await look(one, `${language}-shared-ads`)

    // One thrown away leaves its name to nobody.
    await treeRow(one, 'A-1').click({ button: 'right' })
    await one.getByRole('menuitem', { name: /^(Move to trash|Delete "A-1")/ }).click()
    // 55: before it is forgotten, who has it.
    await expect(one.getByText(/to Trash/).filter({ hasText: `Given to` })).toContainText(YUSUF[language])
    await openHandOff(two)
    await expect(two.getByText(/^Gone:/)).toContainText('A-1', { timeout: 30_000 })
    const next = sheet(join((await makeFolder(two)).at, 'ads.csv'))
    const names = next.map((line) => Object.values(line)[0]!)
    expect(names).toEqual(['A-2-EN', 'A-2-AR', 'B-1-EN', 'B-1-AR'])
    await one.getByRole('menuitem', { name: 'File', exact: true }).click()
    await one.getByRole('menuitem', { name: 'Show deleted documents' }).click()
    await expect(one.getByText(new RegExp(`Given to .?${YUSUF[language]}`)).first()).toBeVisible()
  })

  test(`${language}: a commenter makes a folder, and changes nothing`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'commenter')
    const owner = await open(browser, server, ana, id, language)
    await openHandOff(owner, SARA[language])
    await makeFolder(owner)
    const page = await open(browser, server, basma, id, language)
    await openHandOff(page)
    await makeFolder(page)
    await expect(page.getByText(/^Kept as given/)).toHaveCount(0)
    await treeRow(page, 'Ads').click()
    await ads(page).first().getByRole('button').click()
    const refused = inspector(page).getByRole('checkbox', { name: 'Refused' })
    await refused.click({ force: true })
    await expect(refused).not.toBeChecked()
    await expect(ads(page).first()).not.toContainText('Refused')
    await treeRow(page, MESSAGE[language]).click()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
  })
}
