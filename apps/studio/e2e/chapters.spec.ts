/**
 * CHAPTERS (P-4a, ADR 0238, `patterns/chapters.md`; drawings 02 to 05): every part of an episode with
 * when it starts in the finished file. Estimated, typed, read from the editor's markers, shifted and
 * copied, in English and in Arabic. The phone's half is `phone-chapters.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { AUDACITY, chapterDocuments, chaptersOf, FROM_THE_CUT, LONG, longDocuments, paste, watchCopy } from './chaptersSeed'
import { LANGUAGES, SHOW, showProject, writeShow, type ShowLanguage } from './podcastSeed'
import { manuscript } from './rolesSeed'
import { readFolder } from './podcastFolder'
import { RUN } from './runOfShowSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInLimits, type StandInPerson } from './shareStandIn'

const SHOTS = process.env.PODCAST_SHOTS
/** In a theme, once its colours have finished changing. */
async function inTheme(page: Page, theme: 'paper' | 'ink'): Promise<void> {
  await page.evaluate((to) => document.documentElement.setAttribute('data-theme', to), theme)
  await page.waitForFunction(() => !document.getAnimations().some((each) => each instanceof CSSTransition && each.playState === 'running'))
}
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const headings = (page: Page) => page.locator('.ProseMirror .pc-section .pc-heading-text')
const table = (page: Page) => page.getByRole('grid', { name: 'Chapters' })
const rowOf = (page: Page, title: string) => table(page).locator('tbody tr').filter({ hasText: title })
const timeOf = (page: Page, title: string) => rowOf(page, title).getByRole('button', { name: new RegExp(`^Time of “${title}”`) })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const inspector = (page: Page) => page.locator('.ed-insp')
/** One column, row by row. */
const column = async (page: Page, at: number) => (await table(page).locator(`tbody tr > :nth-child(${at})`).allInnerTexts()).map((text) => text.trim())
const times = (page: Page) => column(page, 2)
const seconds = (time: string) => time.replace('≈', '').trim().split(':').reduce((sum, part) => sum * 60 + Number(part), 0)
const clean = async (page: Page, where: string) => {
  const { violations } = await new AxeBuilder({ page }).include(where).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
}

async function openView(page: Page, name: string): Promise<void> {
  await expect(page.getByRole('treeitem').first()).toBeVisible({ timeout: 30_000 })
  if (!(await treeRow(page, name).isVisible())) await treeRow(page, 'Episodes').locator('.pt-twisty-hit').click()
  await treeRow(page, name).click()
  await expect(headings(page).first()).toBeVisible()
  if ((await treeRow(page, 'Chapters').count()) === 0) await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').click()
  await treeRow(page, 'Chapters').click()
  await expect(table(page)).toBeVisible()
}
async function open(page: Page, language: ShowLanguage, documents = chapterDocuments(language)): Promise<void> {
  page.setDefaultTimeout(10_000)
  await writeShow(page, language, () => documents)
  await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await openView(page, RUN[language].episode)
}
async function type(page: Page, title: string, time: string): Promise<void> {
  await timeOf(page, title).click()
  await page.keyboard.type(time)
  await page.keyboard.press('Enter')
}
async function add(page: Page, title: string, time: string): Promise<void> {
  await button(page, 'New chapter…').click()
  const window = page.getByRole('dialog', { name: 'New chapter' })
  await window.getByRole('textbox', { name: 'Title' }).fill(title)
  await window.getByRole('textbox', { name: 'Time' }).fill(time)
  await page.keyboard.press('Enter')
  await expect(window).toHaveCount(0)
}

for (const language of LANGUAGES) {
  const w = RUN[language]
  const [intro, oven, costs, tease, read, night, branch, question, outro] = w.parts

  test(`${language}: the parts with their estimates, and a time typed moves the rest`, async ({ page }) => {
    await open(page, language)
    const first = await times(page)
    expect(first.slice(0, 5)).toEqual(['≈ 00:00', '≈ 00:45', '≈ 09:45', '', ''])
    // The break's own words, and none of its ads.
    expect(seconds(first[5]!) - seconds(first[2]!)).toBeLessThan(660 + 60 + 15)
    expect(seconds(first[6]!) - seconds(first[5]!)).toBe(600)
    await expect(page.locator('.ch-counts')).toHaveText(/^≈ 47:\d\d long · 7 chapters$/)
    await expect(button(page, 'Copy')).toHaveAttribute('aria-disabled', 'true')
    await button(page, 'Copy').hover()
    await expect(page.getByRole('tooltip')).toHaveText('Chapters need their times from the cut.')
    await page.mouse.move(4, 4)
    // A press on a row is its facts.
    await rowOf(page, oven).click({ position: { x: 500, y: 12 } })
    await expect(inspector(page).locator('.ed-insp-section-name')).toHaveText(oven)
    await expect(inspector(page)).toContainText('Longest title')
    await expect(inspector(page).getByRole('button', { name: 'Shift this and later…' })).toBeDisabled()
    await shot(page, `${language}-before-the-times`)
    await clean(page, '.ch-view')
    await clean(page, '.ed-insp')

    await type(page, oven, '1:12')
    const typed = await times(page)
    expect(typed[1]).toBe('01:12')
    expect(seconds(typed[2]!)).toBe(seconds(first[2]!) + 27)
    await expect(timeOf(page, oven)).toBeFocused()
    // Between two that are known the rest share the time there is.
    await type(page, night, '20:00')
    const between = await times(page)
    expect(seconds(between[2]!)).toBeLessThan(seconds(typed[2]!))
    expect(seconds(between[6]!)).toBe(1200 + 600)
    // The file's own end is the last of them.
    await page.locator('.ch-length').click()
    await page.keyboard.type('46:12')
    await page.keyboard.press('Enter')
    await expect(page.locator('.ch-counts')).toHaveText('46:12 long · 7 chapters')
    expect(seconds((await times(page))[8]!)).toBeGreaterThan(seconds(between[8]!))

    // Each is one step back.
    const undo = () => page.keyboard.press('ControlOrMeta+z')
    await rowOf(page, oven).focus()
    await undo()
    await expect(page.locator('.ch-counts')).toContainText('≈')
    await undo()
    await undo()
    await expect.poll(() => times(page)).toEqual(first)
  })

  test(`${language}: a time that cannot be is refused in its row, and the keyboard does it all`, async ({ page }) => {
    await open(page, language)
    await rowOf(page, intro).focus()
    await page.keyboard.press('ArrowDown')
    await expect(rowOf(page, oven)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(timeOf(page, oven)).toHaveText('00:45')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Tab')
    await expect(rowOf(page, costs).getByRole('checkbox')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(timeOf(page, costs)).toBeFocused()
    await page.keyboard.press('Enter')
    await page.keyboard.type('0:30')
    await page.keyboard.press('Enter')
    await expect(rowOf(page, costs)).toContainText('This is before the chapter above it.')
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.type('nine')
    await page.keyboard.press('Enter')
    await expect(rowOf(page, costs)).toContainText('Type a time like 8:30 or 1:05:00.')
    await shot(page, `${language}-refused`)
    await clean(page, '.ch-view')
    await page.keyboard.press('Escape')
    await expect(timeOf(page, costs)).toHaveText('≈ 09:45')
    await expect(timeOf(page, costs)).toBeFocused()
    // Space unticks it, and it has no time.
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Space')
    await expect(rowOf(page, costs).getByRole('checkbox')).not.toBeChecked()
    expect((await times(page))[2]).toBe('')
    await expect(page.locator('.ch-counts')).toContainText('6 chapters')
    await expect(inspector(page)).toContainText('Part')
  })

  test(`${language}: the editor's list is read in, each line beside its chapter, and copied out`, async ({ page }) => {
    await open(page, language)
    const copied = await watchCopy(page)
    await button(page, 'Times from the cut…').click()
    const window = page.getByRole('dialog', { name: 'Times from the cut' })
    await expect(window.getByRole('textbox', { name: 'Paste a list' })).toBeVisible()
    await shot(page, `${language}-paste-a-list`)
    await clean(page, '[role="dialog"]')
    await paste(page, 'Paste a list', 'no times here')
    await expect(window).toContainText('No times found in this list.')
    const choosing = page.waitForEvent('filechooser')
    await window.getByRole('button', { name: 'Choose a file…' }).click()
    await (await choosing).setFiles({ name: 'bakery-final-labels.txt', mimeType: 'text/plain', buffer: Buffer.from(AUDACITY) })
    await expect(window).toContainText('bakery-final-labels.txt · 8 markers')
    await expect(window).not.toContainText('No times found')
    const picks = window.getByRole('combobox')
    const chosen = () => picks.evaluateAll((all) => all.map((each) => (each as HTMLSelectElement).selectedOptions[0]!.textContent))
    expect(await chosen()).toEqual([intro, oven, costs, 'Not used', night, branch, question, outro])
    await window.getByRole('textbox', { name: 'Finished length' }).fill('46:12')
    await shot(page, `${language}-the-list-read-in`)
    await clean(page, '[role="dialog"]')
    // A chapter given to one line is taken from the other, and back.
    await window.getByRole('combobox', { name: 'Chapter at 19:48' }).selectOption(night)
    expect((await chosen()).slice(3, 5)).toEqual([night, 'Not used'])
    await window.getByRole('combobox', { name: 'Chapter at 22:31' }).selectOption(night)
    await window.getByRole('button', { name: 'Use these times' }).click()
    await expect(window).toHaveCount(0)
    expect(await times(page)).toEqual(FROM_THE_CUT)
    await expect(page.locator('.ch-counts')).toHaveText('46:12 long · 7 chapters')
    await expect(button(page, 'Keep these times')).toHaveCount(0)
    await rowOf(page, night).click({ position: { x: 500, y: 12 } })
    await expect(inspector(page)).toContainText('7 chapters in 46 minutes. Apple asks for 6 an hour at most.')
    await expect(inspector(page)).toContainText('are under 2 minutes.')
    await shot(page, `${language}-with-the-times`)
    await clean(page, '.ch-view')
    await clean(page, '.ed-insp')
    await button(page, 'Copy').click()
    await expect(page.getByText('Chapters copied.')).toBeVisible()
    expect((await copied()).split('\n')).toEqual(chaptersOf(language).map((title, at) => `${FROM_THE_CUT.filter(Boolean)[at]} ${title}`))

    // Something was put in front.
    await rowOf(page, costs).click({ position: { x: 500, y: 12 } })
    await inspector(page).getByRole('button', { name: 'Shift this and later…' }).click()
    const shift = page.getByRole('dialog', { name: 'Shift this and later' })
    await expect(shift.getByRole('textbox', { name: 'Shift by' })).toBeFocused()
    await page.keyboard.type('0:35')
    await shot(page, `${language}-shift`)
    await clean(page, '[role="dialog"]')
    await shift.getByRole('button', { name: 'Later' }).click()
    expect(await times(page)).toEqual(['00:00', '01:12', '10:40', '', '', '23:06', '32:25', '40:32', '46:06'])
    await expect(page.locator('.ch-counts')).toContainText('46:47 long')
    await expect(inspector(page).getByRole('button', { name: 'Shift this and later…' })).toBeFocused()
    await page.keyboard.press('ControlOrMeta+z')
    await expect.poll(() => times(page)).toEqual(FROM_THE_CUT)
    await page.keyboard.press('ControlOrMeta+z')
    expect((await times(page))[1]).toBe('≈ 00:45')
  })

  test(`${language}: a part cut or moved after its time is known keeps every other time`, async ({ page }) => {
    await open(page, language)
    await button(page, 'Keep these times').click()
    const kept = await times(page)
    await expect(button(page, 'Copy')).toBeFocused()
    // Moved, in the run of show: both times stay, and the row says which cannot be.
    const status = page.locator('.ed-statusbar')
    await treeRow(page, w.episode).click()
    await status.getByRole('button', { name: 'Run of show' }).click()
    const run = page.getByRole('grid', { name: 'Run of show' })
    await run.locator('tbody tr').filter({ hasText: costs }).focus()
    await page.keyboard.press('Alt+ArrowUp')
    await treeRow(page, 'Chapters').click()
    await expect(rowOf(page, oven)).toContainText('This is before the chapter above it.')
    expect(await times(page)).toEqual([kept[0], kept[2], kept[1], ...kept.slice(3)])
    await expect(button(page, 'Copy')).toHaveAttribute('aria-disabled', 'true')
    await shot(page, `${language}-out-of-order`)
    await clean(page, '.ch-view')
    // Put back, and another cut. The episode opens as it was left, as its run of show.
    await treeRow(page, w.episode).click()
    await run.locator('tbody tr').filter({ hasText: costs }).focus()
    await page.keyboard.press('Alt+ArrowDown')
    await page.getByRole('grid', { name: 'Cut first' }).getByRole('button', { name: `Cut “${branch}”` }).click()
    await treeRow(page, 'Chapters').click()
    expect(await times(page)).toEqual(kept.filter((_, at) => at !== 6))
    await expect(button(page, 'Copy')).not.toHaveAttribute('aria-disabled', 'true')
  })

  test(`${language}: two people set times at once, and each keeps the other's`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [ana, basma] = [server.person('ana'), server.person('basma')]
    const id = await shared(server, ana, basma, 'editor', language)
    const [one, two] = [await openShared(browser, server, ana, id, language), await openShared(browser, server, basma, id, language)]
    await Promise.all([type(one, oven, '1:12'), type(two, night, '22:31')])
    for (const page of [one, two]) {
      await expect(timeOf(page, oven)).toHaveText('01:12')
      await expect(timeOf(page, night)).toHaveText('22:31')
    }
    // The later of two on one row, on both pages.
    await type(one, costs, '10:05')
    await expect(timeOf(two, costs)).toHaveText('10:05')
    await type(two, costs, '10:15')
    for (const page of [one, two]) await expect(timeOf(page, costs)).toHaveText('10:15')
    await rowOf(two, question).getByRole('checkbox').click()
    await expect(rowOf(one, question).getByRole('checkbox')).not.toBeChecked()
    await expect(timeOf(one, oven)).toHaveText('01:12')
    // Each adds a chapter, and both are there on both pages.
    await Promise.all([add(one, 'Flour doubles', '12:20'), add(two, 'The first winter', '25:40')])
    for (const page of [one, two]) {
      await expect(timeOf(page, 'Flour doubles')).toHaveText('12:20')
      await expect(timeOf(page, 'The first winter')).toHaveText('25:40')
    }
    await Promise.all([one.context().close(), two.context().close()])
  })

  test(`${language}: an editor let into this episode alone has its chapters`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [ana, basma] = [server.person('ana'), server.person('basma')]
    const id = await shared(server, ana, basma, 'editor', language, true, { pages: { pages: ['interview'], folders: [] }, untilDay: null, timeZone: 'Asia/Riyadh' })
    const [one, two] = [await openShared(browser, server, ana, id, language), await openShared(browser, server, basma, id, language)]
    expect(await times(two)).toEqual(FROM_THE_CUT)
    await expect(two.locator('.ch-counts')).toContainText('46:12 long')
    await type(two, costs, '10:15')
    await add(two, 'Flour doubles', '12:20')
    await expect(timeOf(one, costs)).toHaveText('10:15')
    await expect(timeOf(one, 'Flour doubles')).toHaveText('12:20')
    await shot(two, `${language}-one-episode-alone`)
    await Promise.all([one.context().close(), two.context().close()])
  })

  for (const role of ['viewer', 'commenter'] as const)
    test(`${language}: a ${role} reads and copies it, and nothing in it can be changed`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [ana, basma] = [server.person('ana'), server.person('basma')]
      const id = await shared(server, ana, basma, role, language, true)
      const page = await openShared(browser, server, basma, id, language)
      const copied = await watchCopy(page)
      expect(await times(page)).toEqual(FROM_THE_CUT)
      const why = role === 'viewer' ? /view/i : /comment/i
      await rowOf(page, oven).click({ position: { x: 500, y: 12 } })
      const controls = [button(page, 'Times from the cut…'), button(page, 'New chapter…'), timeOf(page, oven), rowOf(page, oven).getByRole('checkbox'), page.locator('.ch-length'), inspector(page).getByRole('textbox', { name: 'Time' }), inspector(page).getByRole('button', { name: 'Shift this and later…' })]
      for (const control of controls) {
        await expect(control).toHaveAttribute('aria-disabled', 'true')
        await control.click({ force: true })
      }
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(table(page).getByRole('textbox')).toHaveCount(0)
      expect(await times(page)).toEqual(FROM_THE_CUT)
      await button(page, 'Times from the cut…').hover()
      await expect(page.getByRole('tooltip').filter({ hasText: why })).toBeVisible()
      await shot(page, `${language}-a-${role}`)
      await button(page, 'Copy').click()
      expect((await copied()).split('\n')).toHaveLength(7)
      await inspector(page).getByRole('button', { name: 'Open on the page' }).click()
      await expect(headings(page).first()).toBeVisible()
      await page.context().close()
    })
  void [tease, read]
}

test('a long Arabic episode with one time typed and its length', async ({ page }) => {
  await open(page, 'ar', longDocuments())
  await type(page, LONG[6]!, '١:٠٥:٢٠')
  await page.locator('.ch-length').click()
  await page.keyboard.type('2:02:10')
  await page.keyboard.press('Enter')
  const all = await times(page)
  expect(all[6]).toBe('01:05:20')
  expect(all.every((time) => /^(≈ )?0\d:\d\d:\d\d$/.test(time))).toBe(true)
  expect(all.map(seconds)).toEqual([...all.map(seconds)].sort((a, b) => a - b))
  await rowOf(page, LONG[6]!).click({ position: { x: 500, y: 12 } })
  await shot(page, 'ar-two-hours')
  await clean(page, '.ch-view')
  // The titles are read from the right, and the times are one column.
  const title = table(page).locator('.ch-name').nth(3)
  expect(await title.evaluate((element) => getComputedStyle(element).direction)).toBe('rtl')
  // It does not run off a narrow window with both panels open.
  await page.setViewportSize({ width: 1024, height: 768 })
  await shot(page, 'ar-narrow')
  expect(await page.locator('.ch-view').evaluate((view) => view.scrollWidth - view.clientWidth)).toBeLessThanOrEqual(0)
})

for (const language of LANGUAGES)
  test(`${language}: the whole job, from the finished file to what is pasted and what is uploaded`, async ({ page }) => {
    const w = RUN[language]
    const at = [0, 1, 2, 3, 5, 6, 7, 8]
    // Forty minutes, eight parts of which one is a break.
    await open(page, language, chapterDocuments(language).map((document) => (document.id === 'interview' ? { ...document, sections: document.sections.filter((_, each) => at.includes(each)) } : document)))
    const [intro, oven, costs, , night, branch, question, outro] = at.map((each) => w.parts[each]!)
    const copied = await watchCopy(page)
    // Down the list as each is heard, by the keyboard alone after the first press.
    await timeOf(page, oven!).click()
    for (const time of ['1:12', '8:40', '17:05', '24:31', '31:18', '38:50']) {
      await page.keyboard.type(time)
      await page.keyboard.press('Enter')
      await page.waitForTimeout(50)
      await page.keyboard.press('ArrowDown')
    }
    expect(await times(page)).toEqual(['00:00', '01:12', '08:40', '', '17:05', '24:31', '31:18', '38:50'])
    await page.locator('.ch-length').click()
    await page.keyboard.type('40:02')
    await page.keyboard.press('Enter')
    // One is renamed, on the page, where its title is.
    const renamed = language === 'ar' ? 'لماذا أغلقنا الفرع' : 'Why we closed the branch'
    await rowOf(page, branch!).click({ position: { x: 500, y: 12 } })
    await inspector(page).getByRole('button', { name: 'Open on the page' }).click()
    const heading = headings(page).filter({ hasText: branch })
    await expect(heading).toBeInViewport()
    await heading.click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.type(renamed)
    await treeRow(page, 'Chapters').click()
    await expect(timeOf(page, renamed)).toHaveText('24:31')
    // One is taken out, and one is added inside a part.
    await rowOf(page, question!).getByRole('checkbox').click()
    await button(page, 'New chapter…').click()
    const window = page.getByRole('dialog', { name: 'New chapter' })
    await expect(window.getByRole('textbox', { name: 'Title' })).toBeFocused()
    const flour = language === 'ar' ? 'الدقيق يتضاعف سعره' : 'Flour doubles'
    await page.keyboard.type(flour)
    await page.keyboard.press('Tab')
    await page.keyboard.type('12:20')
    await shot(page, `${language}-new-chapter`)
    await clean(page, '[role="dialog"]')
    await page.keyboard.press('Enter')
    await expect(window).toHaveCount(0)
    expect(await times(page)).toEqual(['00:00', '01:12', '08:40', '12:20', '', '17:05', '24:31', '', '38:50'])
    await expect(rowOf(page, flour)).toHaveAttribute('aria-selected', 'true')
    await shot(page, `${language}-the-job-done`)
    await inTheme(page, 'paper')
    await shot(page, `${language}-the-job-done-paper`)
    await clean(page, '.ch-view')
    await inTheme(page, 'ink')
    // The text for a description.
    const lines = [`00:00 ${intro}`, `01:12 ${oven}`, `08:40 ${costs}`, `12:20 ${flour}`, `17:05 ${night}`, `24:31 ${renamed}`, `38:50 ${outro}`]
    await button(page, 'Copy').click()
    await expect(page.getByText('Chapters copied.')).toBeVisible()
    expect((await copied()).split('\n')).toEqual(lines)
    // The files of the folder, opened.
    await button(page, 'Hand off').first().click()
    const view = page.locator('.pb-view')
    await expect(view.getByRole('checkbox', { name: /^Chapters/ })).toBeChecked()
    await view.getByRole('checkbox', { name: /^Chapters/ }).scrollIntoViewIfNeeded()
    await shot(page, `${language}-hand-off-with-chapters`)
    const [sent] = await Promise.all([page.waitForEvent('download'), view.getByRole('button', { name: 'Make the folder' }).click()])
    const folder = await readFolder(sent)
    const text = folder.file(/chapters\.txt$/)
    expect(text.trim().split('\n')).toEqual(lines.map((line) => `00:${line}`))
    const json = JSON.parse(folder.file(/chapters\.json$/)) as { version: string; podcastName: string; chapters: { startTime: number; title: string }[] }
    expect(json.version).toBe('1.2.0')
    expect(json.podcastName).toBe(SHOW[language].show)
    expect(json.chapters.map(({ startTime }) => startTime)).toEqual([0, 72, 520, 740, 1025, 1471, 2330])
    const psc = await page.evaluate((xml) => [...new DOMParser().parseFromString(xml, 'application/xml').documentElement.children].map((each) => [each.getAttribute('start'), each.getAttribute('title')].join(' ')), folder.file(/chapters\.psc$/))
    expect(psc).toEqual(lines.map((line) => `00:${line}`))
    // Episodes says how long it is.
    await treeRow(page, 'Episodes').click()
    await expect(page.getByRole('grid', { name: 'Episodes' }).locator('tbody tr').filter({ hasText: w.episode })).toContainText('40:02')
  })

test('it is an episode’s alone: the show’s pages have none, and an episode in progress has a part with no title', async ({ page }) => {
  await open(page, 'en', chapterDocuments('en').map((document) => (document.id === 'interview' ? { ...document, sections: document.sections.map((section, at) => (at === 2 ? { ...section, title: '' } : section)) } : document)))
  const untitled = table(page).locator('tbody tr').nth(2)
  await expect(untitled).toContainText('It is a chapter once it has a title.')
  await expect(untitled.getByRole('checkbox')).toBeDisabled()
  await treeRow(page, 'Episode template').click()
  await expect(headings(page).first()).toBeVisible()
  await expect(treeRow(page, 'Chapters')).toHaveCount(0)
})

async function shared(server: ShareStandIn, owner: StandInPerson, other: StandInPerson, role: 'viewer' | 'commenter' | 'editor', language: ShowLanguage, timed = false, limits?: StandInLimits): Promise<string> {
  const clock = FROM_THE_CUT.map((time) => (time ? seconds(time) : undefined))
  const documents = chapterDocuments(language).map((document) =>
    timed && document.id === 'interview' ? { ...document, cutSeconds: 2772, sections: document.sections.map((section, at) => (clock[at] === undefined ? section : { ...section, cutAt: clock[at] })) } : document,
  )
  const id = await server.createProject(owner, buildProjectSeed({ project: showProject(language), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, owner, other, role, false, limits)
  return id
}
async function openShared(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: ShowLanguage): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await openView(page, RUN[language].episode)
  return page
}
