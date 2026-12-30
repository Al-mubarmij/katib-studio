/**
 * AN EPISODE HANDED OFF, AND THE SHOW'S OWN PAGES (P-3c, ADR 0238;
 * `reference/podcast-first-release-2026-12-25.md` §b): the folder of the open episode, what is
 * held back, why the show's pages have none; the cards those pages have; the episode's number
 * beside the idea it came from, and Start episode on a right-click. English and Arabic. The
 * phone's half is `phone-podcast-hand-off.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import type { StudioDocument } from '@katib/core'
import { newProject } from './helpers'
import { LANGUAGES, SHOW, STANDING, standingDocuments, writeSeason, writeShow, type ShowLanguage } from './podcastSeed'
import { readFolder } from './podcastFolder'
import { RUN, runDocuments } from './runOfShowSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
test.beforeEach(({ page }) => page.setDefaultTimeout(10_000))

const row = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const headings = (page: Page) => page.locator('.ProseMirror .pc-section .pc-heading-text')
const words = (page: Page, at: number) => page.locator('.ProseMirror .pc-section').nth(at).locator('p').first()
const handOff = (page: Page) => page.getByRole('banner').or(page.locator('body')).getByRole('button', { name: 'Hand off', exact: true }).first()
const view = (page: Page) => page.locator('.pb-view')
const box = (page: Page, name: string) => view(page).getByRole('checkbox', { name: new RegExp(`^${name}`) })
const WHY = 'Open an episode to hand it off.'

/** The run of show's episode, with a template that has words, a note, a comment and a break nobody titled. */
const documents = (language: ShowLanguage): StudioDocument[] =>
  runDocuments(language).map((document) => {
    if (document.id === 'template') return { ...document, sections: document.sections.map((section, at) => (at === 0 ? { ...section, body: STANDING[language].intro } : section)) }
    if (document.id !== 'interview') return document
    const sections = document.sections.map((section, at) => (at === 3 ? { ...section, title: '', soundCue: RUN[language].cues[1] } : at === 4 ? { ...section, mustSay: 'NEVER PRINTED' } : section))
    return { ...document, sections }
  })

async function openEpisode(page: Page, language: ShowLanguage): Promise<void> {
  await writeShow(page, language, () => documents(language))
  await page.getByText(SHOW[language].show, { exact: true }).first().click()
  await page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: RUN[language].episode }).click()
  await expect(headings(page).first()).toBeVisible()
}

for (const language of LANGUAGES) {
  const w = SHOW[language]
  const r = RUN[language]
  const rtl = language === 'ar'

  test(`${language}: the open episode's folder has its script and its run of show, and holds back what is the writer's`, async ({ page }) => {
    await openEpisode(page, language)
    await handOff(page).click()
    await expect(view(page).locator('.pb-head')).toContainText(`${w.show} · ${r.episode}`)
    await expect(view(page)).toContainText('1 document · 6 files')
    // The folder is of this episode: no list of documents, and nothing of a video's.
    await expect(view(page).getByText('Which documents')).toHaveCount(0)
    await expect(view(page)).not.toContainText(/packaging|thumbnail|edit needs/i)
    for (const name of ['Script', 'Run of show']) await expect(box(page, name)).toBeChecked()
    for (const name of ['Brief', 'Episode template']) await expect(box(page, name)).not.toBeChecked()
    await expect(view(page).getByText('Nothing here would stop the folder being written.')).toHaveCount(0)
    await shot(page, `${language}-hand-off`)
    const { violations } = await new AxeBuilder({ page }).include('.pb-view').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])

    const make = view(page).getByRole('button', { name: 'Make the folder' })
    const named = await view(page).locator('.pb-run__facts > span').innerText()
    const [sent] = await Promise.all([page.waitForEvent('download'), make.click()])
    const folder = await readFolder(sent)
    expect(folder.name).toContain(`${w.show} · ${r.episode} — `)
    expect([...folder.files.keys()].filter((path) => /working-notes/.test(path))).toEqual([])
    expect(folder.files.size).toBe(6)
    // The names on the screen are the names in the folder.
    expect(named).toBe(folder.name)
    const shown = await view(page).locator('.pb-item', { has: page.getByRole('checkbox', { checked: true }) }).locator('.pb-item__files bdi').allTextContents()
    expect(shown.sort()).toEqual([...folder.files.keys()].map((path) => path.split('/').at(-1)!).filter((name) => name !== 'start.html').sort())
    const [prompter, script, table, page2] = [folder.file(/teleprompter\.txt$/), folder.file(/script\.md$/), folder.file(/run-of-show\.csv$/), folder.file(/run-of-show\.html$/)]
    // Every part is in both, the break nobody titled by its own word, each cue under its part.
    const pause = rtl ? 'فاصل' : 'Break'
    expect(prompter).toContain(`[${pause}]\n[${r.cues[1]}]\n${r.tease}`)
    expect(script).toContain(`## ${pause}\n\n[${r.cues[1]}]`)
    for (const title of r.parts.filter((_, at) => at !== 3)) for (const file of [prompter, script, table, page2]) expect(file).toContain(title)
    // The table is the screen's.
    expect(table.split(/\r?\n/)[0]).toBe(rtl ? '\uFEFF"البداية","الفقرة","الصوت","كيف تقال","المدة","تبدأ قبل","الوعود","تُحذف أولًا"' : '\uFEFF"Starts","Part","Sound cue","Said","Length","Must start by","Promises","Cut first"')
    expect(page2).toMatch(rtl ? /النهاية المتوقعة .+ · .*المدة المطلوبة .+ · .*تزيد عليها / : /Planned end \d+:\d\d · Target 45:00 · Over by \d+:\d\d/)
    expect(page2).toContain(`<html lang="${language}"${rtl ? ' dir="rtl"' : ''}>`)
    for (const [path, content] of folder.files) expect(content, path).not.toContain('NEVER PRINTED')

    // Ticked, each is in its place.
    for (const name of ['Brief', 'Episode template']) await box(page, name).check()
    const [all] = await Promise.all([page.waitForEvent('download'), make.click()])
    const whole = await readFolder(all)
    expect([...whole.files.keys()].filter((path) => /working-notes.*\/.*(brief\.txt|episode-template\.md)$/.test(path))).toHaveLength(2)
    expect(whole.file(/episode-template\.md$/)).toContain(STANDING[language].intro)
    expect(whole.file(/brief\.txt$/)).toContain(w.promise)

    // The page to print, as somebody without the studio sees it.
    await page.setContent(page2)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    await expect(page.locator('tbody tr')).toHaveCount(9)
    await shot(page, `${language}-run-of-show-page`)
    await page.setContent(folder.file(/\/start\.html$/))
    await shot(page, `${language}-start-here`)
  })

  test(`${language}: the show's own pages have no folder and say so, and have no card about a recording`, async ({ page }) => {
    await openEpisode(page, language)
    const inspector = page.getByRole('region', { name: 'Takes', exact: true })
    await words(page, 0).click()
    await expect(inspector).toBeVisible()
    for (const label of ['Ideas', 'Questions', 'Episode template']) {
      await row(page, label).click()
      await expect(headings(page).first()).toBeVisible()
      await headings(page).first().click()
      await expect(handOff(page)).toHaveAttribute('aria-disabled', 'true')
      for (const name of ['Takes', 'Promises', 'Held beats']) await expect(page.getByRole('region', { name, exact: true }), `${name} on ${label}`).toHaveCount(0)
      await expect(page.getByRole('region', { name: 'Sources', exact: true })).toBeVisible()
    }
    await shot(page, `${language}-a-page-of-the-show`)
    await handOff(page).hover()
    await expect(page.getByRole('tooltip')).toHaveText(WHY)
    // The table of episodes shows none, so it has none to hand off either.
    await row(page, 'Episodes').click()
    await expect(page.getByRole('grid', { name: 'Episodes' })).toBeVisible()
    await expect(handOff(page)).toHaveAttribute('aria-disabled', 'true')
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await expect(page.getByRole('menuitem', { name: /^Hand off/ })).toHaveAttribute('aria-disabled', 'true')
  })

  test(`${language}: an idea is started from a right-click, and names its episode in the tree`, async ({ page }) => {
    await writeSeason(page, language, standingDocuments(language))
    await page.getByText(w.show, { exact: true }).first().click()
    await row(page, 'Ideas').click()
    await expect(headings(page)).toHaveText([...w.ideas])
    if (!(await row(page, w.ideas[1]).isVisible())) await row(page, 'Ideas').locator('.pt-twisty-hit').click()
    await row(page, w.ideas[1]).click({ button: 'right' })
    const starts = page.getByRole('menuitem', { name: /^Start episode: / })
    await expect(starts).toHaveText(['Start episode: Interview', 'Start episode: Conversation', 'Start episode: Solo'])
    await shot(page, `${language}-right-click-an-idea`)
    await starts.nth(2).click()
    await expect(page.getByRole('button', { name: 'Hand off', exact: true }).first()).not.toHaveAttribute('aria-disabled', 'true')
    // The idea's row has its episode's number, from the episode and from the page of ideas.
    await expect(row(page, w.ideas[1]).first()).toBeVisible()
    const idea = page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${w.ideas[1]}$`) }) }).filter({ hasText: 'Episode 9' })
    await expect(idea).toHaveCount(1)
    await row(page, 'Ideas').click()
    await expect(idea).toHaveCount(1)
    // The name keeps its room: the number beside it is read whole, or it is not shown (ADR 0243 point 8).
    expect(await idea.locator('.pt-label').evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
    expect(await idea.getByText('Episode 9', { exact: true }).evaluate((element) => {
      const [word, line] = [element, element.parentElement!].map((one) => one.getBoundingClientRect())
      return element.scrollWidth <= element.clientWidth && (word!.top >= line!.bottom - 1 || (word!.bottom <= line!.bottom && word!.right <= line!.right + 1 && word!.left >= line!.left - 1))
    })).toBe(true)
    await shot(page, `${language}-the-idea-names-its-episode`)
  })
}

test('a video keeps every card it had, and its folder is of the job', async ({ page }) => {
  await newProject(page)
  await words(page, 0).click()
  await expect(page.getByRole('region', { name: 'Takes', exact: true })).toBeVisible()
  await handOff(page).click()
  await expect(view(page).locator('.pb-head')).not.toContainText(' · ')
  await expect(box(page, 'Packaging text')).toBeVisible()
})

test('Help has a podcast from the idea to the published episode, in order', async ({ page }) => {
  await openEpisode(page, 'en')
  await page.getByRole('menuitem', { name: 'Help', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Studio help' }).first().click()
  await page.getByRole('navigation', { name: 'Help pages' }).getByRole('button', { name: /^A podcast’s episodes/ }).click()
  const article = page.getByRole('region', { name: 'Help article' })
  await expect(article.locator('ol > li')).toHaveCount(10)
  await expect(article.locator('ol > li').nth(8)).toHaveText('Hand it off.')
  await shot(page, 'help')
  await page.getByRole('navigation', { name: 'Help pages' }).getByRole('button', { name: /^The parts of an episode/ }).click()
  await expect(article).toContainText('Its folder has the script')
  await shot(page, 'help-parts')
})
