/**
 * WHAT THE CLIENT SENT, at the desk (C9-3, ADR 0259 point 4; jobs 5, 6, 7 and 61): a spreadsheet of 214
 * reviews opens as a table, is narrowed and sorted, and its words are marked, linked and found; a call plays
 * from its own words, and from the writing.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { adsFile, picture, putCampaign, reviewsFile, SENT, SENT_LANGUAGES, soundFile, workbook } from './clientSent'
import { linksOf, materialsOf, menu, pageRow, stored, writing } from './oldMaterialsHelpers'
import { findInProject } from './priceNightSeed'
import { dragAcross } from './wordsInASource'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const pane = (page: Page) => page.locator('#mr-pane')
const violations = async (page: Page, within: string) => {
  await page.waitForTimeout(350)
  return (await new AxeBuilder({ page }).include(within).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html} ${nodes[0]?.failureSummary}`)
}
/** The project's tree, which gives its room to the pane beside the writing. */
async function branchOf(page: Page) {
  const branch = page.locator('[data-materials-branch]')
  if (await branch.isVisible()) return branch
  const close = page.getByRole('button', { name: 'Close the materials pane' })
  if (await close.isVisible()) await close.click()
  else await page.locator('.ed-statusbar').getByRole('button', { name: 'Navigator', exact: true }).click()
  await expect(branch).toBeVisible()
  return branch
}
async function send(page: Page, name: string, buffer: Buffer, mimeType = ''): Promise<void> {
  await branchOf(page)
  await page.locator('[data-materials-branch]').hover()
  await page.getByRole('button', { name: 'Add material' }).click()
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'From a file…' }).click()
  await (await chooser).setFiles({ name, mimeType, buffer })
}
/** A material's row in the project's tree. */
const row = async (page: Page, name: string) => {
  const branch = await branchOf(page)
  if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
  return page.locator('[data-tree-material-id]', { hasText: name })
}
const openCampaign = async (page: Page, project: string, title: string) => {
  await page.locator('.project-card', { hasText: project }).locator('.project-open').click()
  await pageRow(page, title).click()
}
const grid = (page: Page) => page.getByRole('grid')

for (const language of SENT_LANGUAGES) {
  const w = SENT[language]
  test(`${language}: 214 reviews are read as a table`, async ({ page }) => {
    test.setTimeout(150_000)
    await putCampaign(page, language)
    await openCampaign(page, w.project, w.page)
    await send(page, w.reviews, reviewsFile(language), 'text/csv')
    await expect(pane(page).getByRole('grid')).toBeVisible()
    await picture(page, `${language}-1-beside-the-writing`)
    await (await row(page, w.reviews.slice(0, 6))).click()
    await expect(page.locator('.mr-view').getByRole('grid')).toBeVisible()
    await expect(page.locator('.mr-table__count')).toHaveText('214 rows')
    for (const name of w.columns) await expect(grid(page).getByRole('columnheader', { name })).toBeVisible()

    // The ones with one and two stars, together.
    await page.getByRole('button', { name: new RegExp(`^${w.columns[2]}`) }).first().click()
    const values = page.getByRole('dialog', { name: w.columns[2] })
    await expect(values.getByRole('checkbox')).toHaveCount(5)
    for (const star of w.stars.slice(0, 2)) await values.getByRole('checkbox', { name: new RegExp(`^${star}`) }).check()
    await expect(page.locator('.mr-table__count')).toHaveText('31 of 214 rows')
    expect(await violations(page, '.mr-view')).toEqual([])
    await picture(page, `${language}-2-which-stars`)
    await page.keyboard.press('Escape')
    await picture(page, `${language}-3-one-and-two-stars`)
    // The headings stay while the rows go by.
    const heading = grid(page).getByRole('columnheader', { name: w.columns[3] })
    const stood = (await heading.boundingBox())!.y
    await grid(page).locator('tbody tr').last().scrollIntoViewIfNeeded()
    expect(Math.abs((await heading.boundingBox())!.y - stood)).toBeLessThan(200)
    await expect(heading).toBeInViewport()
    await page.getByRole('button', { name: new RegExp(`^${w.columns[2]}`) }).first().click()
    await values.getByRole('button', { name: 'Clear' }).click()
    await page.keyboard.press('Escape')
    await expect(page.locator('.mr-table__count')).toHaveText('214 rows')

    // Sorted by the stars, up, down, and as the file has them.
    const stars = grid(page).getByRole('columnheader', { name: w.columns[2] })
    await stars.getByRole('button').click()
    await expect(stars).toHaveAttribute('aria-sort', 'ascending')
    await expect(grid(page).locator('tbody tr').first()).toContainText(w.stars[0])
    await stars.getByRole('button').click()
    await expect(stars).toHaveAttribute('aria-sort', 'descending')
    await stars.getByRole('button').click()
    await expect(stars).not.toHaveAttribute('aria-sort', /./)

    // JOB 61. Rana's words are found from the project, and her row is read whole.
    await pageRow(page, w.page).click()
    await findInProject(page)
    await page.getByRole('textbox', { name: 'Find', exact: true }).fill(w.find)
    const found = page.getByRole('region', { name: 'Materials', exact: true }).locator('.fp-row')
    await expect(found).toHaveCount(1)
    await found.locator('.fp-row__go').click()
    await page.locator('.ed-insp').getByRole('button', { name: 'Open' }).click()
    await expect(page.locator('.mr-page__found')).toHaveText(w.find)
    await expect(page.locator('.mr-page__found')).toBeInViewport()
    await expect(grid(page).locator('tr', { has: page.locator('.mr-page__found') })).toContainText(w.ranaName)
    await picture(page, `${language}-4-found-in-its-row`)

    // Into the writing beside it, linked; and from there to her row again.
    await pageRow(page, w.page).click()
    await writing(page).locator('.pc-para').first().click()
    await page.keyboard.press('End')
    await page.waitForTimeout(100)
    await (await row(page, w.reviews.slice(0, 6))).click({ button: 'right' })
    await page.locator('.ed-menu-item', { hasText: /^Read .* beside/ }).click()
    await pane(page).locator('td', { hasText: w.ranaSaid }).scrollIntoViewIfNeeded()
    await dragAcross(page, '#mr-pane .mr-table__grid', w.ranaSaid)
    const acts = page.locator('.mr-selection-acts')
    await expect(acts).toBeVisible()
    await picture(page, `${language}-5-her-words-selected`)
    await acts.getByRole('button', { name: /into the writing/ }).click()
    await expect(writing(page).locator('.pc-source-passage')).toHaveText(w.ranaSaid)
    await page.keyboard.press('ControlOrMeta+s')
    await expect.poll(async () => { const now = await stored(page); return linksOf(now.documents, materialsOf(now)) }).toEqual([expect.stringContaining(`“${w.ranaSaid}” in “${w.ranaSaid}” · attached attached`)])
    await pane(page).locator('.mr-table').evaluate((table) => { table.closest('.mr-pane__body, .mr-view, .mr-pane')!.scrollTop = 0 })
    await writing(page).locator('.pc-source-passage').click()
    await page.locator('.ed-insp').getByRole('button', { name: /^Go to source for source/ }).click()
    await expect(pane(page).locator('.mr-page__found').first()).toBeInViewport()

    // JOB 5. A review marked with what it is about, and opened from the Keywords page.
    await pane(page).locator('td', { hasText: w.lateWord }).first().scrollIntoViewIfNeeded()
    await dragAcross(page, '#mr-pane .mr-table__grid', w.lateWord)
    await acts.getByRole('button', { name: 'Keyword' }).click()
    await page.getByPlaceholder('Keyword…').last().fill(w.keyword)
    await page.keyboard.press('Enter')
    await expect.poll(async () => (await stored(page)).documents.flatMap(({ markedPassages = [] }) => markedPassages.map(({ material, keywords }) => [material.quote, ...keywords]))).toEqual([])
    await page.keyboard.press('ControlOrMeta+s')
    await expect.poll(async () => (await stored(page)).documents.flatMap(({ markedPassages = [] }) => markedPassages.map(({ material, keywords }) => [material.quote, ...keywords]))).toEqual([[w.lateWord, w.keyword]])
    // The Keywords page counts it, and opens it at its row.
    await branchOf(page)
    await page.locator('.pt-tree').getByRole('treeitem', { name: 'Keywords' }).click()
    await expect(page.getByRole('textbox', { name: `Keyword: ${w.keyword}` })).toBeVisible()
    await picture(page, `${language}-5b-the-keywords-page`)
    await page.getByRole('button', { name: /^Go to this passage: / }).click()
    await expect(page.locator('.mr-page__found').first()).toHaveText(w.lateWord)
    await expect(page.locator('.mr-page__found').first()).toBeInViewport()
    // The filter is nobody's record.
    const kept = materialsOf(await stored(page))
    expect(kept).toHaveLength(1)
    expect(kept[0]!.file!.table).toBe(0)
    expect(kept[0]!.body.split('\n')).toHaveLength(215)
    expect(kept[0]!.body).toContain(w.oddSeen)
  })

  test(`${language}: last year's ads, sorted by what a subscriber cost`, async ({ page }) => {
    await putCampaign(page, language)
    await openCampaign(page, w.project, w.page)
    await send(page, w.ads, adsFile(language))
    const table = pane(page).getByRole('grid')
    await expect(table).toBeVisible()
    await table.getByRole('columnheader', { name: w.adColumns[2] }).getByRole('button').click()
    await expect(table.locator('tbody tr').first()).toContainText(w.ad2)
    await table.getByRole('columnheader', { name: w.adColumns[2] }).getByRole('button').click()
    await expect(table.locator('tbody tr').first()).toContainText(w.ad)
    await picture(page, `${language}-6-ads-by-cost`)
    // By the keyboard: into the table, to a cell, its words selected.
    await table.locator('[tabindex="0"]').first().focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect.poll(() => page.evaluate(() => getSelection()?.toString())).not.toBe('')
    // JOB 7. The ad goes into her notes, with the lesson after it, and leads back to its row and its numbers.
    await writing(page).locator('.pc-para').first().click()
    await page.keyboard.press('End')
    await page.waitForTimeout(100)
    await pane(page).locator('td', { hasText: w.ad2 }).scrollIntoViewIfNeeded()
    // Back at its own side: a drag begun against the edge of a box scrolled sideways moves the box in Chromium,
    // on a plain page too, and its end is then not where it was measured.
    await page.locator('#mr-pane .mr-pane__body').evaluate((scroller) => { scroller.scrollLeft = 0 })
    await dragAcross(page, '#mr-pane .mr-table__grid', w.ad2)
    await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
    const quoted = writing(page).locator('.pc-source-passage')
    await expect(quoted).toHaveText(w.ad2)
    await page.keyboard.type(' 3.8, Jordan, 2026')
    await quoted.click()
    await page.locator('.ed-insp').getByRole('button', { name: /^Go to source for source/ }).click()
    const lit = pane(page).locator('.mr-page__found').first()
    await expect(lit).toHaveText(w.ad2)
    await expect(table.locator('tr', { has: page.locator('.mr-page__found') })).toContainText('3.8')
    await picture(page, `${language}-6b-an-ad-and-its-numbers`)
  })

  test(`${language}: a call plays from its words`, async ({ page, browserName }) => {
    test.setTimeout(120_000)
    await putCampaign(page, language)
    await openCampaign(page, w.project, w.page)
    await send(page, 'call.m4a', soundFile('call.m4a'), 'audio/x-m4a')
    const player = page.getByRole('group', { name: 'Recording' })
    await expect(player).toBeVisible()
    await picture(page, `${language}-7-a-call-with-no-words`)
    // Noura types what was said.
    await pane(page).locator('.mr-page__transcript').click()
    for (const [at, line] of w.transcript.entries()) {
      if (at > 0) await page.keyboard.press('Enter')
      await page.keyboard.insertText(line)
    }
    // What she can do with words is there while she types, as when she reads.
    await dragAcross(page, '#mr-pane .mr-page', w.said)
    await expect(page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ })).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('.mr-selection-acts')).toHaveCount(0)
    await page.keyboard.press('Escape')
    const times = pane(page).locator('.mr-time')
    await expect(times).toHaveText(['13:52', '14:20', '14:31'])
    await times.nth(1).click()
    await expect(player.getByRole('button', { name: 'Pause' })).toBeVisible()
    await expect(player.locator('.mr-player__time').first()).toHaveText(/14:2[0-5]/)
    await expect(pane(page).locator('.mr-spoken')).toContainText(w.said)
    await picture(page, `${language}-8-the-line-being-said`)
    expect(await violations(page, '#mr-pane')).toEqual([])
    // The keys, with nothing being typed.
    await times.nth(1).focus()
    await page.keyboard.press('k')
    await expect(player.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
    await page.keyboard.press('j')
    await expect(player.locator('.mr-player__time').first()).toHaveText(/14:1\d/)
    await player.getByRole('combobox', { name: 'Speed' }).selectOption('1.5')
    // Her sentence goes to the page, and is heard from there.
    await writing(page).locator('.pc-para').first().click()
    await page.keyboard.press('End')
    await page.waitForTimeout(100)
    await dragAcross(page, '#mr-pane .mr-page', w.said)
    await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
    const said = writing(page).locator('.pc-source-passage')
    await expect(said).toHaveText(w.said)
    await page.getByRole('button', { name: 'Close the materials pane' }).click()
    await said.click()
    const hear = page.locator('.ed-insp').getByRole('button', { name: /^Play from 14:20/ })
    await expect(hear).toBeVisible()
    await picture(page, `${language}-9-heard-from-the-writing`)
    await hear.click()
    await expect(player.getByRole('button', { name: 'Pause' })).toBeVisible()
    await expect(player.locator('.mr-player__time').first()).toHaveText(/14:2\d/)
    // On its own page the same sound goes on, and its length is beside its name.
    await pane(page).getByRole('button', { name: 'Open in full' }).click()
    await expect(await row(page, 'call')).toContainText(/25:0[67]/)
    await expect(page.locator('.mr-view').getByRole('button', { name: 'Pause' })).toBeVisible()
    // The words stand under the name and the player, not at the page's edge.
    const box = async (selector: string) => (await page.locator(`.mr-view > ${selector}`).boundingBox())!
    const [words, line] = [await box('.mr-page'), await box('.mr-player')]
    const [at, under] = language === 'ar' ? [words.x + words.width, line.x + line.width] : [words.x, line.x]
    expect(Math.abs(at - under)).toBeLessThan(1)
    await picture(page, `${language}-10-its-own-page`)
    expect(await violations(page, '.mr-view')).toEqual([])
    await expect.poll(async () => materialsOf(await stored(page)).map(({ file }) => Math.round(file!.seconds!))).toEqual([1507])
    void browserName
  })
}

test('every kind a phone sends plays, and one that does not says so', async ({ page }) => {
  const w = SENT.en
  await putCampaign(page, 'en')
  await openCampaign(page, w.project, w.page)
  const player = page.getByRole('group', { name: 'Recording' })
  for (const [name, length] of [['voice.mp3', /0:0[78]/], ['voice.wav', /0:0[78]/], ['voice-note.opus', /4:1[12]/]] as const) {
    await send(page, name, soundFile(name))
    await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText(name)
    await expect(player.locator('.mr-player__time').last(), name).toHaveText(length)
    await player.getByRole('button', { name: 'Play', exact: true }).click()
    await expect(player.getByRole('button', { name: 'Pause' }), name).toBeVisible()
    await expect(player.locator('.mr-player__time').first(), name).toHaveText('0:02')
    // A voice note's end is there to be heard, in a browser that takes it for a shorter one too.
    if (name.endsWith('.opus')) {
      await player.getByRole('slider', { name: 'Position' }).fill('200')
      await expect(player.locator('.mr-player__time').first(), name).toHaveText(/3:2[2-9]/)
      await expect(player.getByRole('button', { name: 'Pause' }), name).toBeVisible()
    }
    await player.getByRole('button', { name: 'Pause' }).click()
  }
  await send(page, 'broken.mp3', Buffer.from('not a sound at all'))
  await expect(pane(page)).toContainText('This browser cannot play this kind of recording.')
  await picture(page, 'en-11-a-kind-it-cannot-play')
})

test('a table that cannot be read says why, and is kept', async ({ page }) => {
  await putCampaign(page, 'en')
  await openCampaign(page, SENT.en.project, SENT.en.page)
  await send(page, 'long.csv', Buffer.from(Array.from({ length: 100_000 }, (_, at) => `${at},a`).join('\n')))
  await expect(pane(page)).toContainText('This table is over 10,000 rows, 100 columns or 1 MB of text.')
  await picture(page, 'en-12-a-table-too-long')
  await pane(page).getByRole('button', { name: /^More actions/ }).click()
  await expect(page.getByRole('menuitem', { name: 'Download' })).toBeVisible()
  await page.keyboard.press('Escape')
  await send(page, 'locked.xlsx', Buffer.concat([Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), Buffer.alloc(600), Buffer.from('EncryptedPackage', 'utf16le')]))
  await expect(pane(page)).toContainText('This file has a password.')
  await send(page, 'damaged.xlsx', adsFile('en').subarray(0, 700))
  await expect(pane(page)).toContainText('This file could not be read.')
})

for (const many of [1_000, 10_000])
  test(`${many} rows are narrowed and scrolled at once`, async ({ page, browserName }) => {
    test.setTimeout(120_000)
    await putCampaign(page, 'en')
    await openCampaign(page, SENT.en.project, SENT.en.page)
    const words = 'The coffee was good and it came on the day they said it would come.'
    await send(page, 'many.xlsx', workbook([['Date', 'Stars', 'Review'], ...Array.from({ length: many - 1 }, (_, at) => [`day ${at % 90}`, (at % 5) + 1, `${words} ${at}`])]))
    const times: Record<string, number> = {}
    const took = async (what: string, act: () => Promise<unknown>) => {
      const from = Date.now()
      await act()
      times[what] = Date.now() - from
    }
    await expect(pane(page).getByRole('grid')).toBeVisible({ timeout: 30_000 })
    await took('open', async () => {
      await (await row(page, 'many')).click()
      await expect(page.locator('.mr-view .mr-table__count')).toBeVisible()
    })
    await page.getByRole('button', { name: /^Stars/ }).first().click()
    await took('narrow', async () => {
      await page.getByRole('checkbox', { name: /^1/ }).check()
      await expect(page.locator('.mr-table__count')).toHaveText(`${(many / 5).toLocaleString('en')} of ${(many - 1).toLocaleString('en')} rows`)
    })
    await page.keyboard.press('Escape')
    await took('sort', async () => {
      await grid(page).getByRole('columnheader', { name: 'Date' }).getByRole('button').click()
      await expect(grid(page).getByRole('columnheader', { name: 'Date' })).toHaveAttribute('aria-sort', 'ascending')
    })
    // A thousand pixels at a time, as a wheel goes, and the longest frame of it.
    const longest = await page.evaluate(async () => {
      let scroller: HTMLElement = document.querySelector('.mr-table')!
      while (scroller && !(scroller.scrollHeight > scroller.clientHeight + 10 && /auto|scroll/.test(getComputedStyle(scroller).overflowY))) scroller = scroller.parentElement!
      let last = performance.now()
      let most = 0
      for (let at = 0; at < 60; at += 1) {
        scroller.scrollTop += 1000
        await new Promise(requestAnimationFrame)
        most = Math.max(most, performance.now() - last)
        last = performance.now()
      }
      return Math.round(most)
    })
    console.log(`${browserName} ${many}: ${JSON.stringify({ ...times, longest })}`)
    expect(times.narrow).toBeLessThan(2_000)
    expect(await grid(page).locator('tbody tr').count()).toBeLessThan(1_200)
  })
void menu
