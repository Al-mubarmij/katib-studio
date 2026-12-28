/**
 * AN INTERVIEW'S QUESTIONS, AND THE SHOW'S, ON THE DESK (P-2a, ADR 0238, drawings 06 and 07): each
 * question numbered on the page and nowhere else, the show's questions beside the episode, one put
 * in by a press and by a drag, where each was asked, and one kept from here. The phone's half is
 * `phone-questions.spec.ts`; the show is `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { expectGreyed } from './greyed'
import { ASKING, askingDocuments, LANGUAGES, longDocument, seasonProject, SHOW, showProject, writeSeason, type ShowLanguage } from './podcastSeed'
import { putRecord } from './libraryLoadHelpers'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { carry } from './sourceDragSeed'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const menuitem = (page: Page, name: string) => page.getByRole('menuitem', { name, exact: true })
const questions = (page: Page) => page.locator('.ProseMirror .ep-question')
const question = (page: Page, words: string) => questions(page).filter({ hasText: words })
/** Each question's number as it is drawn, in the order of the page. */
const numbers = (page: Page) => questions(page).evaluateAll((all) => all.map((one) => one.getAttribute('data-number')))
const texts = (page: Page) => questions(page).evaluateAll((all) => all.map((one) => (one as HTMLElement).innerText))
const pane = (page: Page) => page.getByRole('complementary', { name: 'Questions' })
const row = (page: Page, words: string) => pane(page).getByRole('listitem').filter({ hasText: words })
const insert = (page: Page, words: string) => row(page, words).getByRole('button', { name: `Insert “${words}”` })
const first = (text: string) => text.split('\n')[0]!
/** "Asked in 1, 2" without the comma, which the style draws, and with the title each number is read out with. */
const askedIn = (language: ShowLanguage, ...numbers: number[]) => `Asked in ${numbers.map((number) => `${number} ${ASKING[language].before[number - 1]}`).join('')}`
const undo = async (page: Page) => {
  await menuitem(page, 'Edit').click()
  await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: /^Undo/ }).click()
}
const title = (page: Page, words: string) => page.getByText(words, { exact: true }).first()
/** A document of the show, from the tree, which the pane's room was taken from. */
const inTree = async (page: Page, words: string) => {
  const beside = pane(page).getByRole('button', { name: 'Close the questions pane' })
  if (await beside.count()) await beside.click()
  await page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${words}$`) }) }).first().click()
}
/** The caret after a question's last words; keys at a machine's speed act where it was. */
async function toEndOf(page: Page, words: string) {
  const line = question(page, words)
  const { width, height } = (await line.boundingBox())!
  // Its last line, which is short: the space between two questions is under it.
  await line.click({ position: { x: width / 2, y: height - 16 } })
  await page.waitForTimeout(80)
  const arabic = await line.evaluate((one) => getComputedStyle(one).direction === 'rtl')
  await page.keyboard.press(process.platform === 'darwin' ? (arabic ? 'Meta+ArrowLeft' : 'Meta+ArrowRight') : 'End')
  await page.waitForTimeout(80)
}
const openPane = async (page: Page) => {
  await menuitem(page, 'View').click()
  await page.getByRole('menuitemcheckbox', { name: 'Questions beside the episode' }).click()
  await expect(pane(page)).toBeVisible()
}
async function openEpisode(page: Page, language: ShowLanguage) {
  await writeSeason(page, language, askingDocuments(language))
  await title(page, SHOW[language].show).click()
  await page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: ASKING[language].title }).click()
  await expect(questions(page)).toHaveCount(4)
}

for (const language of LANGUAGES) {
  const w = ASKING[language]
  const [one, two, three, four] = w.own
  const [, paid, price, away] = w.bank.map(first) as [string, string, string, string]
  const rtl = language === 'ar'

  test(`${language}: every question has its number at the side the script starts from, and nowhere else`, async ({ page }) => {
    await openEpisode(page, language)
    expect(await numbers(page)).toEqual(['1', '2', '3', '4'])
    // In one column, the question in the other language too, clear of the words.
    const column = await questions(page).evaluateAll((all, right) =>
      all.map((one) => {
        const drawn = getComputedStyle(one, '::before')
        const box = one.getBoundingClientRect()
        const range = document.createRange()
        range.selectNodeContents(one)
        const lines = [...range.getClientRects()]
        const at = right ? parseFloat(drawn.right) : parseFloat(drawn.left)
        return { at, room: Math.round(right ? box.right - Math.max(...lines.map((line) => line.right)) : Math.min(...lines.map((line) => line.left)) - box.left), width: parseFloat(drawn.width) }
      }), rtl)
    for (const { at, room, width } of column) {
      expect(at).toBe(0)
      expect(room).toBeGreaterThan(width + 6)
    }
    // The line under the first is set in from the question's own side.
    const under = page.locator('.ep-under--start')
    await expect(under).toHaveText([w.under])
    const [line, box] = [(await under.boundingBox())!, (await question(page, one).boundingBox())!]
    const text = await under.evaluate((el, right) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      const rect = range.getBoundingClientRect()
      return right ? rect.right : rect.left
    }, rtl)
    expect(rtl ? box.x + box.width - text : text - box.x).toBeGreaterThan(50)
    expect(line.y).toBeGreaterThan(box.y)

    // Not in the text, what is copied, or what is found.
    expect(await texts(page)).toEqual([`${one}\n${w.under}`, two, three, four])
    await question(page, three).click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.press('ControlOrMeta+a')
    expect(await page.evaluate(() => getSelection()!.toString())).not.toMatch(/(^|\n)\s*\d/)
    await page.keyboard.press('ControlOrMeta+f')
    await page.getByRole('textbox', { name: /find/i }).first().fill('3')
    await expect(page.locator('.ed-find-count')).toHaveText('No results')
    await page.keyboard.press('Escape')

    // One put between others takes its number, and an empty line has none.
    await toEndOf(page, one)
    await page.keyboard.press('Enter')
    await expect(questions(page)).toHaveCount(5)
    expect(await numbers(page)).toEqual(['1', null, '2', '3', '4'])
    await page.keyboard.type('x')
    await expect.poll(() => numbers(page)).toEqual(['1', '2', '3', '4', '5'])
    await page.waitForTimeout(80)
    await page.keyboard.press('Shift+Enter')
    await page.keyboard.type('y')
    await expect(under).toHaveText([w.under, 'y'])
    expect(await numbers(page)).toEqual(['1', '2', '3', '4', '5'])
    const { violations } = await new AxeBuilder({ page }).include('.ProseMirror').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
  })

  test(`${language}: a question goes in where the caret is, and one Undo takes back its words and its use`, async ({ page }) => {
    await openEpisode(page, language)
    await toEndOf(page, one)
    await openPane(page)
    await expect(pane(page).getByRole('heading', { level: 3 })).toHaveText(w.themes)
    await expect(row(page, one)).toContainText('In this episode')
    await expect(row(page, one).getByRole('button')).toHaveCount(0)
    await expect(row(page, paid)).toContainText('Not asked yet')
    await expect(row(page, price)).toContainText(askedIn(language, 1, 2))
    await shot(page, `${language}-questions-beside`)

    await insert(page, price).click()
    await expect.poll(() => texts(page)).toEqual([`${one}\n${w.under}`, w.bank[2], two, three, four])
    await expect(row(page, price)).toContainText(`In this episode${askedIn(language, 1, 2)}`)
    // The caret is after it, so the next goes in there.
    expect(await page.evaluate(() => document.activeElement?.classList.contains('ProseMirror'))).toBe(true)
    await insert(page, away).click()
    await expect.poll(() => texts(page).then((all) => all[2])).toBe(away)
    await shot(page, `${language}-two-put-in`)
    await undo(page)
    await expect(row(page, away)).toContainText('Not asked yet')
    await undo(page)
    await expect(row(page, price)).not.toContainText('In this episode')
    await expect(insert(page, price)).toBeVisible()
    expect(await texts(page)).toEqual([`${one}\n${w.under}`, two, three, four])
    // In a topic's title, it goes last in that topic.
    await page.locator('.ProseMirror .pc-section h2 .pc-heading-text', { hasText: w.topics[1] }).click()
    await insert(page, away).click()
    await expect.poll(() => texts(page)).toEqual([`${one}\n${w.under}`, two, three, four, away])
    await undo(page)
    await expect(row(page, away)).toContainText('Not asked yet')
    const { violations } = await new AxeBuilder({ page }).include('.mr-pane').withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
  })

  test(`${language}: a question is dragged between two others, and only where questions go`, async ({ page }) => {
    await openEpisode(page, language)
    await openPane(page)
    const between = page.locator('[data-source-drop="between"]')
    const lift = async (words: string) => {
      const box = (await row(page, words).locator('.qb-question').boundingBox())!
      const at = { x: rtl ? box.x + box.width - 20 : box.x + 20, y: box.y + box.height / 2 }
      await page.mouse.move(at.x, at.y)
      await page.mouse.down()
      await page.mouse.move(at.x + 6, at.y + 6, { steps: 3 })
      await page.waitForTimeout(300)
    }
    const upperHalf = async (words: string) => {
      const box = (await question(page, words).boundingBox())!
      return { x: box.x + box.width / 2, y: box.y + 4 }
    }
    // The intro is not a list of questions.
    await lift(price)
    const intro = (await page.locator('.ProseMirror .pc-section').first().locator('p').first().boundingBox())!
    await carry(page, { x: intro.x + 40, y: intro.y + intro.height / 2 })
    await expect(between).toHaveCount(0)
    await carry(page, await upperHalf(three))
    await expect(between).toBeVisible()
    const line = (await between.boundingBox())!
    const [above, below] = [(await question(page, two).boundingBox())!, (await question(page, three).boundingBox())!]
    expect(line.y).toBeGreaterThanOrEqual(above.y + above.height - 3)
    expect(line.y).toBeLessThanOrEqual(below.y + 3)
    await shot(page, `${language}-the-line-between`)
    await page.mouse.up()
    await expect(between).toHaveCount(0)
    await expect.poll(() => texts(page)).toEqual([`${one}\n${w.under}`, two, w.bank[2], three, four])
    expect(await numbers(page)).toEqual(['1', '2', '3', '4', '5'])
    await expect(row(page, price)).toContainText('In this episode')
    await undo(page)
    await expect.poll(() => texts(page)).toEqual([`${one}\n${w.under}`, two, three, four])
    await expect(insert(page, price)).toBeVisible()
  })

  test(`${language}: worded for this guest it is still asked, deleted it is not, and each number is a way there`, async ({ page }) => {
    await openEpisode(page, language)
    await openPane(page)
    await question(page, four).click()
    await insert(page, price).click()
    await expect(row(page, price)).toContainText('In this episode')
    await toEndOf(page, price)
    await page.keyboard.type(' x')
    await expect(question(page, `${w.bank[2].split('\n')[1]} x`)).toHaveCount(1)
    const box = (await question(page, price).boundingBox())!
    await question(page, price).dblclick({ position: { x: rtl ? box.width - 60 : 60, y: 14 } })
    await page.keyboard.type('zz')
    await expect(row(page, price)).toContainText('In this episode')
    // The whole question, selected and deleted.
    const own = questions(page).nth(4)
    await own.click()
    await page.waitForTimeout(80)
    await page.keyboard.press('ControlOrMeta+a')
    await page.waitForTimeout(80)
    await page.keyboard.press('Backspace')
    await expect(insert(page, price)).toBeVisible()

    await row(page, price).getByRole('button', { name: `2 ${w.before[1]}` }).click()
    await expect(page.locator('.ProseMirror .pc-section h2 .pc-heading-text').nth(1)).toHaveText(w.topics[0])
    await expect(questions(page)).toHaveCount(1)
    await expect(question(page, price)).toBeInViewport()
    // The pane is still there, and says so of the episode now open.
    await expect(row(page, price)).toContainText(`In this episode${askedIn(language, 1)}`)
  })

  test(`${language}: a question written here is kept with the show's`, async ({ page }) => {
    await openEpisode(page, language)
    await toEndOf(page, three)
    await openPane(page)
    await menuitem(page, 'Edit').click()
    await menuitem(page, 'Add to Questions').hover()
    await expect(page.getByRole('menu', { name: 'Add to Questions' }).getByRole('menuitem')).toHaveText([...w.themes, 'New theme'])
    await shot(page, `${language}-add-to-questions`)
    await menuitem(page, w.themes[1]).click()
    await expect(page.getByText('Added to')).toBeVisible()
    await expect(row(page, three)).toContainText(`In this episode${askedIn(language, 1)}`)
    // Worded for this guest since, it is still that question.
    await toEndOf(page, three)
    await page.keyboard.type(' x')
    await expect(row(page, three)).toContainText('In this episode')
    await inTree(page, 'Questions')
    await expect(page.locator('.ProseMirror .pc-section').nth(1).locator('p')).toHaveText([w.bank[2].replace('\n', ''), away, three])
    // The page of themes is not an episode: no numbers, no pane.
    await expect(questions(page)).toHaveCount(0)
    await menuitem(page, 'View').click()
    await expect(page.getByRole('menuitemcheckbox', { name: 'Questions beside the episode' })).toHaveCount(0)
  })

  for (const role of ['viewer', 'commenter'] as const)
    test(`${language}: a ${role} reads the numbers and the questions, and adds none`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [ana, reader] = [server.person('ana'), server.person('basma')]
      const documents = askingDocuments(language)
      const id = await server.createProject(ana, buildProjectSeed({ project: seasonProject(language, documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
      await server.share(id, ana, reader, role)
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: rtl ? 'ar-SA' : 'en-GB' })
      server.signIn(context, reader)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: w.title }).click({ timeout: 30_000 })
      await expect(questions(page)).toHaveCount(4)
      expect(await numbers(page)).toEqual(['1', '2', '3', '4'])
      await question(page, one).click()
      await openPane(page)
      await expect(row(page, price)).toContainText(askedIn(language, 1, 2))
      await expectGreyed(insert(page, price), role)
      await expect(row(page, price)).not.toHaveAttribute('draggable', 'true')
      await menuitem(page, 'Edit').click()
      await expect(menuitem(page, 'Add to Questions')).toHaveAttribute('aria-disabled', 'true')
      if (role === 'viewer') await shot(page, `${language}-a-viewer`)
      await context.close()
    })
}

/** The questions' words without what is drawn among them: another person's caret, the browser's own break. */
const written = (page: Page) =>
  questions(page).evaluateAll((all) =>
    all.map((one) => {
      const copy = one.cloneNode(true) as HTMLElement
      for (const drawn of copy.querySelectorAll('.people-caret, .ProseMirror-trailingBreak')) drawn.remove()
      for (const line of copy.querySelectorAll('br')) line.replaceWith('\n')
      return copy.textContent
    }),
  )

test('two people in one topic: one adds a question while the other types in the next', async ({ browser, baseURL }) => {
  const w = ASKING.en
  const server = new ShareStandIn(baseURL)
  const people = [server.person('ana'), server.person('basma')] as const
  const documents = askingDocuments('en')
  const id = await server.createProject(people[0], buildProjectSeed({ project: seasonProject('en', documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, people[0], people[1], 'editor')
  const pages = await Promise.all(
    people.map(async (person) => {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: 'en-GB' })
      server.signIn(context, person)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: w.title }).click({ timeout: 30_000 })
      await expect(questions(page)).toHaveCount(4)
      return page
    }),
  )
  const [ana, basma] = pages as [Page, Page]
  await toEndOf(ana, w.own[0])
  await openPane(ana)
  await openPane(basma)
  await toEndOf(basma, w.own[2])
  const price = first(w.bank[2])
  await Promise.all([basma.keyboard.type(' And who swept it, the first morning?', { delay: 40 }), insert(ana, price).click()])
  const told = [`${w.own[0]}\n${w.under}`, w.bank[2], w.own[1], `${w.own[2]} And who swept it, the first morning?`, w.own[3]]
  for (const page of pages) {
    // The other person's caret and name stand in the page; the words are read without them.
    await expect.poll(() => written(page), { timeout: 20_000 }).toEqual(told)
    expect(await numbers(page)).toEqual(['1', '2', '3', '4', '5'])
    await expect(row(page, price)).toContainText('In this episode')
  }
  // Undo is each person's own.
  await undo(ana)
  await expect(insert(basma, price)).toBeVisible({ timeout: 20_000 })
  await expect(questions(basma)).toHaveCount(4)
  await expect(question(basma, 'And who swept it')).toHaveCount(1)
  for (const page of pages) await page.context().close()
})

test('Solo has no questions, a show with none can write one, and the project\'s numerals are the numbers\'', async ({ page }) => {
  const documents = askingDocuments('ar')
  const solo = { ...documents.at(-1)!, id: 'alone', title: 'Alone', formatId: 'format.podcast-solo', episodeNumber: 4 }
  const all = [...documents.map((one) => (one.id === 'questions' ? { ...one, sections: [{ id: 'theme-0', title: '', body: '' }] } : one)), solo]
  await writeSeason(page, 'ar', all)
  const project = seasonProject('ar', all)
  await putRecord(page, 'projects', { ...project, metadata: { ...project.metadata, numerals: 'arab' } })
  await reloadInLibrary(page)
  await title(page, SHOW.ar.show).click()
  await page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: ASKING.ar.title }).click()
  await expect.poll(() => numbers(page)).toEqual(['١', '٢', '٣', '٤'])
  await openPane(page)
  await expect(pane(page)).toContainText('No questions yet.')
  await shot(page, 'ar-no-questions-yet')
  await inTree(page, 'Alone')
  await expect(page.locator('.ProseMirror .pc-section')).toHaveCount(4)
  await expect(questions(page)).toHaveCount(0)
  await expect(pane(page)).toHaveCount(0)
  await menuitem(page, 'View').click()
  await expect(page.getByRole('menuitemcheckbox', { name: /^Materials beside/ })).toBeVisible()
  await expect(page.getByRole('menuitemcheckbox', { name: 'Questions beside the episode' })).toHaveCount(0)
})

test('with several seasons, each episode is named by its season too', async ({ page }) => {
  await writeSeason(page, 'en', askingDocuments('en').map((one) => (one.id === 'ask-1' ? one : one.id === 'ask-2' ? { ...one, season: 2, episodeNumber: 1 } : { ...one, ...(one.id === 'now' && { season: 2, episodeNumber: 2 }) })))
  await title(page, SHOW.en.show).click()
  await page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: ASKING.en.title }).click()
  await openPane(page)
  const price = row(page, first(ASKING.en.bank[2]))
  await expect(price.locator('.ed-link')).toHaveText(ASKING.en.before.map((name, at) => `S${at + 1} E1 ${name}`))
  await price.locator('.ed-link').first().focus()
  await page.keyboard.press('Enter')
  await expect(questions(page)).toHaveCount(2)
  await expect(questions(page).nth(1)).toBeInViewport()
})

/** A key's own cost: what the page did for it, script, style and layout together. The three pages
 *  take turns, so what else the Mac does falls on each alike; Solo is the interview's words with no
 *  numbers. Chromium counts it, and `QUESTIONS_TIMING` asks for it. */
test('the cost of a key in a long interview, beside a video and a Solo of the same words', async ({ context, browserName }) => {
  test.skip(!process.env.QUESTIONS_TIMING || browserName !== 'chromium', 'a measurement')
  test.setTimeout(300_000)
  const kinds = ['video', 'interview', 'solo'] as const
  const names = ['TaskDuration', 'ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration'] as const
  const pages = []
  for (const kind of kinds) {
    const page = await context.newPage()
    const long = { ...longDocument(kind === 'video' ? 'video' : 'interview'), ...(kind === 'solo' && { formatId: 'format.podcast-solo' }) }
    const own = { id: `long-${kind}`, projectId: `long-project-${kind}` }
    const project = { ...showProject('en'), id: own.projectId, title: `A long ${kind}`, documentIds: [own.id] }
    await openLibrary(page)
    await expect(page.locator('body')).not.toBeEmpty()
    await putRecord(page, 'documents', { ...long, ...own, title: `A long ${kind}` })
    await putRecord(page, 'projects', kind === 'video' ? { ...project, metadata: { projectTypeId: 'project.long-video', language: ['en'] } } : project)
    await reloadInLibrary(page)
    await title(page, `A long ${kind}`).click()
    if (kind !== 'video') await page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: `A long ${kind}` }).click()
    await page.locator('.ProseMirror p').nth(34).click()
    const cdp = await context.newCDPSession(page)
    await cdp.send('Performance.enable')
    const spent = async () => {
      const { metrics } = await cdp.send('Performance.getMetrics')
      return names.map((name) => metrics.find((metric) => metric.name === name)!.value * 1000)
    }
    pages.push({ kind, page, spent, runs: names.map((): number[] => []) })
  }
  for (let round = 0; round < 14; round += 1)
    for (const { page, spent, runs } of pages) {
      await page.bringToFront()
      await page.waitForTimeout(400)
      const before = await spent()
      for (let key = 0; key < 20; key += 1) {
        await page.keyboard.press('a')
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0))))
      }
      const after = await spent()
      // The first two rounds warm the page up.
      if (round > 1) runs.forEach((all, at) => all.push((after[at]! - before[at]!) / 20))
    }
  for (const { kind, page, runs } of pages) {
    const middle = runs.map((all, at) => `${names[at]} ${[...all].sort((a, b) => a - b)[all.length >> 1]!.toFixed(1)} (least ${Math.min(...all).toFixed(1)})`)
    console.log(`KEY ${kind}: ${middle.join(' · ')} ms; ${await page.locator('.ProseMirror p').count()} paragraphs, ${await questions(page).count()} numbered`)
  }
})
