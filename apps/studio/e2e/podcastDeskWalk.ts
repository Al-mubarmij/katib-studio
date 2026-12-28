/**
 * A PODCAST'S JOURNEY, WALKED WHOLE WITH THE DESK'S PANELS (P-3c, ADR 0238): every row of
 * `reference/patterns/journeys/a-podcast-episode.md`, from New project with nothing in the studio
 * to an episode published, each a named step; then the same show after a reload, and from its
 * project file on a second device. By a mouse and keys on the desk (`aPodcastEpisode.spec.ts`) and
 * by a finger on a tablet (`tablet-a-podcast-episode.spec.ts`). Not a `.spec` file.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type Locator, type Page } from '@playwright/test'
import { readFolder } from './podcastFolder'
import { SHOW, type ShowLanguage } from './podcastSeed'
import { step, WALK, wrongIn } from './podcastWalk'
import { sidebarHead, topBar } from './tabletHelpers'
import { openLibrary } from './library'

const SHOTS = process.env.PODCAST_SHOTS

export async function walkTheShow(page: Page, browser: Browser, language: ShowLanguage, touch = false): Promise<void> {
  const w = WALK[language]
  const { show, template } = SHOW[language]
  const own = test.info().project.use
  page.setDefaultTimeout(10_000)
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })

  const shot = async (name: string) => {
    if (touch) expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${name}: nothing is wider than the tablet`).toBe(0)
    if (!SHOTS) return
    mkdirSync(SHOTS, { recursive: true })
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-walk-${language}-${name}.png` })
  }
  const press = (where: Locator, at?: { x: number; y: number }) => (touch ? where.tap({ position: at }) : where.click({ position: at }))
  const tree = (on: Page, label: string) => on.getByRole('treeitem').filter({ has: on.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
  const part = (on: Page, at: number) => on.locator('.ProseMirror .pc-section').nth(at)
  const titles = (on: Page) => on.locator('.ProseMirror .pc-section .pc-heading-text')
  /** A title's whole line, which a writer presses where nothing is written on it yet. */
  const title = (at: number) => part(page, at).locator('.pc-heading-line')
  const words = (on: Page, at: number) => part(on, at).locator('p').first()
  const line = (on: Page, at: number) => part(on, at).locator('.pc-heading-note')
  const status = page.locator('.ed-statusbar')
  const episodes = (on: Page) => on.getByRole('grid', { name: 'Episodes' })
  const run = page.getByRole('grid', { name: 'Run of show' })
  const guest = (on: Page) => on.locator('.ed-insp-row').filter({ has: on.locator('.ed-insp-key', { hasText: /^Guest$/ }) }).getByRole('button')
  const handOff = page.getByRole('button', { name: 'Hand off', exact: true }).first()
  /** The caret where a writer presses, then what they type; keys at a machine's speed act where it was. */
  const type = async (where: Locator, text: string) => {
    await press(where)
    await page.waitForTimeout(200)
    await page.keyboard.type(text)
  }
  const underTitle = async (text: string) => {
    await page.keyboard.press('Enter')
    await page.waitForTimeout(touch ? 300 : 80)
    await page.keyboard.type(text)
  }
  /** A row of the desk's menu bar; the type's own rows stand in the tablet's More itself. */
  const command = async (menu: string, name: string | RegExp, grouped = false) => {
    if (touch) await press(topBar(page).getByRole('button', { name: 'More', exact: true }))
    if (!touch || grouped) await press(page.getByRole('menuitem', { name: menu, exact: true }).first())
    await press(page.getByRole('menuitem', { name }).or(page.getByRole('menuitemcheckbox', { name })).first())
  }
  const save = async () => {
    if (touch) {
      // The bar has Save while there is something to save, and a busy machine draws it late; the Brief
      // is kept as it is typed, and has none.
      const button = topBar(page).getByRole('button', { name: 'Save', exact: true })
      const offered = await button.waitFor({ timeout: 2000 }).then(() => true, () => false)
      if (offered) await press(button)
      await expect(button).toHaveCount(0)
      // Save goes as the writing starts, and the page is written some milliseconds after: a walk that
      // leaves at a machine's speed would leave before it.
      await page.waitForTimeout(300)
      return
    }
    await page.keyboard.press('ControlOrMeta+s')
    await expect(status).toContainText(/Saved/)
  }
  const openEpisode = async () => {
    if (!(await tree(page, 'Episodes').locator('..').getByRole('treeitem', { level: 2 }).filter({ hasText: w.idea[0] }).first().isVisible())) await press(tree(page, 'Episodes').locator('.pt-twisty-hit'))
    await press(page.getByRole('treeitem', { level: 2 }).filter({ hasText: w.idea[0] }).first())
  }

  await step(1, async () => {
    await openLibrary(page)
    await press(page.getByRole('button', { name: 'New project' }).first())
    const window_ = page.getByRole('dialog', { name: 'New project' })
    await expect(window_.getByRole('radio')).toHaveCount(4)
    await press(window_.locator('label.np-choice').filter({ hasText: /^Podcast$/ }))
    await window_.locator('.np-language__select').selectOption({ label: language === 'ar' ? 'Arabic' : 'English' })
    await shot('01-new-project')
    await press(window_.getByRole('button', { name: 'Create' }))
    await expect(page.locator('.tv-title')).toBeVisible()
    await expect(page.getByRole('button', { name: 'New episode' }).first()).toBeVisible()
    await expect(handOff).toHaveAttribute('aria-disabled', 'true')
    // The columns a narrow page keeps fill it, before there is a row in it.
    const ends = await page.locator('.ep-table').evaluate((table) => Math.abs(table.getBoundingClientRect().right - Math.max(...[...table.querySelectorAll('th')].map((th) => th.getBoundingClientRect().right))))
    expect(ends).toBeLessThan(2)
    await shot('01-the-show')
    if (touch) {
      await press(sidebarHead(page).getByRole('button', { name: 'More' }))
      await press(page.getByRole('menuitem', { name: 'Rename…' }))
    } else await page.locator('.ed-topbar .ed-project-name').dblclick()
    const field = page.getByRole('textbox', { name: 'Project name' })
    await field.fill(show)
    await field.press('Enter')
    await press(tree(page, 'Brief'))
    await page.getByRole('textbox', { name: 'What the show is' }).fill(w.about)
    await page.getByRole('textbox', { name: 'What the show is' }).blur()
    // Back is to the episodes the show opened on, and not to a page nobody has opened.
    await expect(page.getByRole('button', { name: 'Back to “Episodes”' })).toBeVisible()
    await save()
    await shot('01-the-brief')
  })

  await step(2, async () => {
    await press(tree(page, 'Episode template'))
    await expect(titles(page)).toHaveText([...template])
    await type(words(page, 0), w.intro)
    await type(words(page, 2), w.outro)
    await type(words(page, 3), w.told)
    await press(words(page, 0))
    // The Inspector follows the caret; keys at a machine's speed act on the part it left.
    await page.waitForTimeout(300)
    await page.getByRole('textbox', { name: 'Sound cue' }).fill(w.cue)
    await page.getByRole('spinbutton', { name: 'Runtime target' }).fill('20')
    await page.keyboard.press('Enter')
    await save()
    await shot('02-the-template')
  })

  await step(3, async () => {
    await press(tree(page, 'Ideas'))
    await type(title(0), w.idea[0])
    await underTitle(w.idea[1])
    await expect(words(page, 0)).toHaveText(w.idea[1])
    await save()
    await shot('03-an-idea')
  })

  await step(4, async () => {
    await press(page.locator('.ed-insp-row').filter({ hasText: 'Episode' }).getByRole('button', { name: 'Start episode' }))
    await shot('04-start-episode')
    await press(page.getByRole('menuitem', { name: 'Interview', exact: true }))
    await expect(titles(page)).toHaveCount(4)
    await expect(words(page, 0)).toHaveText(w.intro)
    await expect(words(page, 1)).toHaveText(w.idea[1])
    await expect(words(page, 3)).toHaveText(w.outro)
    await expect(page.getByRole('treeitem').filter({ hasText: w.idea[0] }).filter({ hasText: 'Episode 1' })).toHaveCount(1)
    await expect(page.getByRole('treeitem', { selected: true })).toContainText(w.idea[0])
    await type(title(1), w.topics[0])
    await type(title(2), w.topics[1])
    await save()
    await shot('04-the-episode')
  })

  await step(5, async () => {
    await expect(guest(page)).toHaveText('Choose a guest')
    await guest(page).scrollIntoViewIfNeeded()
    await page.waitForTimeout(200)
    await press(guest(page))
    await press(page.getByRole('menu', { name: 'Guest' }).getByRole('menuitem', { name: 'New guest' }))
    await expect(titles(page)).toHaveCount(4)
    await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLInputElement).value ?? document.activeElement?.tagName)).toBe('Untitled guest')
    await page.waitForTimeout(80)
    await page.keyboard.type(w.guest)
    await page.keyboard.press('Enter')
    await expect(tree(page, w.guest)).toBeVisible()
    for (const [at, text] of [[0, w.who], [2, w.line], [3, w.leaveOut]] as const) await type(words(page, at), text)
    await save()
    await shot('05-the-guests-page')
    await press(page.locator('.ed-insp-row').filter({ has: page.locator('.ed-insp-key', { hasText: /^Episodes$/ }) }).getByRole('button'))
    await expect(titles(page).nth(1)).toHaveText(w.topics[0])
    await expect(guest(page)).toContainText(w.guest)
    await press(title(1))
    // The line goes in after the part the Inspector names, whether the press put the caret in it
    // or, on the small line beside a title, only picked it.
    await expect(page.locator('.ed-insp-section-name')).toHaveText(w.topics[0])
    await command('View', 'Guest beside the episode')
    const beside = page.getByRole('complementary', { name: w.guest })
    await expect(beside).toContainText(w.who)
    await press(beside.getByRole('button', { name: `Insert “${w.line}”` }))
    await expect(titles(page)).toHaveCount(5)
    await expect(titles(page).nth(2)).toHaveText(w.line)
    await shot('05-the-guest-beside')
    await press(beside.getByRole('button', { name: 'Close the guest pane' }))
    await save()
  })

  await step(6, async () => {
    await press(tree(page, 'Questions'))
    await type(title(0), w.theme[0])
    await underTitle(w.theme[1])
    await save()
    await shot('06-the-shows-questions')
    await openEpisode()
    await expect(titles(page).nth(1)).toHaveText(w.topics[0])
    await type(words(page, 3), w.question)
    await command('View', 'Questions beside the episode')
    const pane = page.getByRole('complementary', { name: 'Questions' })
    await press(pane.getByRole('button', { name: `Insert “${w.theme[1]}”` }))
    await expect(page.locator('.ProseMirror .ep-question')).toHaveText([w.idea[1], '', w.question, w.theme[1]])
    await shot('06-the-questions')
    await press(pane.getByRole('button', { name: 'Close the questions pane' }))
    await save()
  })

  await step(7, async () => {
    for (const [at, minutes] of [[1, '9'], [2, '4'], [3, '12:30']] as const) {
      await press(line(page, at))
      await expect(page.getByRole('textbox', { name: 'Length' })).toBeFocused()
      await page.keyboard.type(minutes)
      await page.keyboard.press('Enter')
    }
    for (const [at, reads] of [[1, '9:00'], [2, '4:00'], [3, '12:30']] as const) await expect(line(page, at)).toHaveText(`From notes · ${reads}`)
    await save()
    await shot('07-the-lengths')
  })

  await step(8, async () => {
    await press(title(1))
    await page.waitForTimeout(200)
    await command('Insert', /^Add break after "/)
    await expect(titles(page)).toHaveCount(6)
    // The break has no title of its own: its words are the tease, and it is still in the folder.
    await type(words(page, 2), w.tease)
    await page.getByRole('textbox', { name: 'Ads', exact: true }).fill('1:30')
    await page.getByRole('textbox', { name: 'Ads', exact: true }).press('Enter')
    await press(title(2))
    await page.waitForTimeout(200)
    await command('Insert', /^Add sponsor read after "/)
    await expect(titles(page)).toHaveCount(7)
    await page.waitForTimeout(200)
    await page.keyboard.type(w.sponsor[0])
    const card = page.getByRole('region', { name: 'Must say' })
    await card.getByRole('textbox', { name: 'Must say' }).fill(w.sponsor[2])
    await type(words(page, 3), w.sponsor[1])
    await expect(card.getByRole('img', { name: 'In the read', exact: true })).toBeVisible()
    await save()
    await shot('08-the-break-and-the-read')
  })

  const runOfShow = () => (touch ? command('View', 'Run of show', true) : press(status.getByRole('button', { name: 'Run of show' })))
  await step(9, async () => {
    await runOfShow()
    await expect(run.locator('tbody tr')).toHaveCount(7)
    await expect(page.locator('.rs-facts')).toContainText('Over by')
    await shot('09-over')
    await press(run.locator('tbody tr').filter({ hasText: w.topics[1] }), { x: touch ? 70 : 20, y: 20 })
    await page.getByRole('combobox', { name: 'If it runs long' }).selectOption('Cut 1st')
    await press(page.getByRole('grid', { name: 'Cut first' }).getByRole('button', { name: `Cut “${w.topics[1]}”` }))
    await expect(page.locator('.rs-facts')).toContainText('Under by')
    await expect(run.locator('tbody tr')).toHaveCount(6)
    await save()
    await shot('09-under')
    await runOfShow()
  })

  await step(10, async () => {
    const sheet = tree(page, 'Guest’s sheet')
    if ((await sheet.count()) === 0) await press(tree(page, 'Deliverables').locator('.pt-twisty-hit'))
    await press(sheet)
    const paper = page.locator('.gs-paper')
    await expect(paper.getByRole('listitem')).toHaveText([w.topics[0], w.line])
    await expect(paper).toContainText(w.told)
    for (const name of ['Print', 'Download Word', 'Send a page…']) await expect(page.getByRole('button', { name, exact: true })).toBeEnabled()
    await shot('10-the-guests-sheet')
  })

  await step(11, async () => {
    await press(handOff)
    await expect(page.locator('.pb-head')).toContainText(`${show} · ${w.idea[0]}`)
    await expect(page.locator('.pb-view').getByRole('checkbox', { name: /^Guest’s sheet/ })).toBeChecked()
    await shot('11-hand-off')
    const [download] = await Promise.all([page.waitForEvent('download'), press(page.getByRole('button', { name: 'Make the folder' }))])
    expect(wrongIn(await readFolder(download), language, show)).toEqual([])
    await shot('11-the-folder-made')
  })

  await step(12, async () => {
    await press(tree(page, 'Episodes'))
    const stage = episodes(page).locator('tr[data-reorder-row]').first().getByRole('combobox')
    await stage.selectOption({ label: 'Recorded' })
    await stage.selectOption({ label: 'Published' })
    await expect(page.locator('.tv-view')).toContainText('1 published')
    await save()
    await shot('12-published')
  })

  /** The show as it was left: its facts, its pages, its lengths and what was cut. */
  const asItWas = async (on: Page) => {
    await press(on.getByText(show, { exact: true }).first())
    await expect(episodes(on).locator('tr[data-reorder-row]')).toHaveCount(1)
    await expect(episodes(on).locator('tr[data-reorder-row]')).toContainText(w.guest)
    await expect(episodes(on).getByRole('combobox')).toHaveValue('published')
    await press(episodes(on).getByRole('button', { name: w.idea[0] }))
    await expect(titles(on)).toHaveCount(6)
    await expect(words(on, 0)).toHaveText(w.intro)
    await expect(line(on, 1)).toHaveText('From notes · 9:00')
    await expect(words(on, 2)).toHaveText(w.tease)
    await expect(titles(on).nth(3)).toHaveText(w.sponsor[0])
    await expect(titles(on).nth(4)).toHaveText(w.line)
    await expect(part(on, 0).getByRole('button', { name: /^Sound cue: / })).toHaveText(w.cue)
    await press(titles(on).nth(3))
    await expect(on.getByRole('region', { name: 'Must say' })).toContainText(w.sponsor[2])
    await press(tree(on, 'Cuts'))
    await expect(on.locator('.ed-cuts-item').filter({ hasText: w.topics[1] })).toContainText(w.question)
    for (const [name, texts] of [['Episode template', [w.intro, w.outro, w.told]], ['Questions', [w.theme[1]]], [w.guest, [w.who, w.line, w.leaveOut]]] as const) {
      if (!(await tree(on, name).isVisible())) await press(tree(on, 'Guests').locator('.pt-twisty-hit'))
      await press(tree(on, name))
      for (const text of texts) await expect(on.locator('.ProseMirror')).toContainText(text)
    }
    await press(tree(on, 'Brief'))
    await expect(on.getByRole('textbox', { name: 'What the show is' })).toHaveValue(w.about)
  }
  await test.step('after a reload, it is as it was left', async () => {
    await openLibrary(page)
    await asItWas(page)
  })
  await test.step('from its project file on a second device, the same', async () => {
    const download = page.waitForEvent('download')
    if (touch) {
      await press(sidebarHead(page).getByRole('button', { name: 'More' }))
      await press(page.getByRole('menuitem', { name: /Download a copy/ }))
    } else await command('File', /Download a copy/)
    const saved = await (await download).path()
    const context = await browser.newContext({ ...(touch && own), viewport: page.viewportSize(), serviceWorkers: 'block' })
    const second = await context.newPage()
    second.setDefaultTimeout(10_000)
    await second.addInitScript(() => void delete (window as unknown as Record<string, unknown>).showOpenFilePicker)
    await second.goto(new URL('/', page.url()).href)
    await second.getByRole('button', { name: /Add a Project Copy/ }).click()
    await second.locator('input[type="file"][accept=".ktb"]').setInputFiles(saved)
    await asItWas(second)
    await context.close()
  })
}
