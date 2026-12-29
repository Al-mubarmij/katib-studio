/**
 * A PHRASE PLANTED ON PURPOSE, ON THE DESK (VD-16, ADR 0257). The record is
 * `reference/patterns/a-phrase-planted-on-purpose.md`; a phone's checks are `phone-motifs.spec.ts`;
 * the project is `motifsSeed.ts`.
 *
 *  · Markers ▸ Mark as motif on selected words lists every use with its time, how long after the last
 *    it comes and its section, an Arabic phrase with its article and without; a use goes to its words;
 *    a phrase that is a motif already shows the one it is;
 *  · no rule, no finding; a rule broken is one finding for the use that breaks it, with the fact and
 *    the rule; a dismissed one stays dismissed; Ignore all is the whole motif;
 *  · Echo leaves the motif's words and keeps a repeat that is not marked;
 *  · the Motifs lane's ticks are the list's uses, each at its time;
 *  · a use written away is gone from the list and back with it; Remove, and one Undo;
 *  · in a project file and out of it; a file from before it has none;
 *  · a shared project: it travels with its rules, each person undoes their own, a viewer's acts are greyed.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { MOTIF, secondsOf, writeMotifProject, type MotifLanguage } from './motifsSeed'
import { selectedWords } from './namesPageSeed'
import { caretBefore } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD16_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const shelf = (page: Page) => page.getByRole('region', { name: 'Shelf' })
const chip = (page: Page, name: string) => shelf(page).getByRole('group', { name: 'Filter findings' }).getByRole('button', { name: new RegExp(`^${name}`) })
const card = (page: Page) => page.getByRole('region', { name: 'Motifs' })
const motif = (page: Page) => card(page).locator('[data-motif-id]')
const uses = (scope: Locator) => scope.getByRole('button', { name: /^Go to ~/ })
const field = (scope: Locator, name: 'At least' | 'At most') => scope.getByRole('textbox', { name })
const named = (scope: Locator): Promise<(string | null)[]> => uses(scope).evaluateAll((all) => all.map((each) => each.getAttribute('aria-label')))

async function open(page: Page, language: MotifLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: MOTIF[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await expect(page.getByRole('region', { name: 'Promises' })).toBeVisible()
  // The page a writer opens has settled by the time they select in it.
  await page.waitForTimeout(400)
}
async function start(page: Page, language: MotifLanguage, extra?: object): Promise<void> {
  await writeMotifProject(page, language, extra)
  await open(page, language)
}
async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
const undo = (page: Page) => menu(page, 'Edit', /^Undo/)
const review = (page: Page) => menu(page, 'View', /^Review writing/)
const runAgain = (page: Page) => shelf(page).getByRole('button', { name: 'Run again' }).click()

async function markWords(page: Page, words: string): Promise<void> {
  await caretBefore(page, words, true)
  await menu(page, 'Markers', /^Mark as motif/)
  // The menu gives the cursor back to the page, and in the frame after, once more.
  await expect(page.locator('.ProseMirror').first()).toBeFocused()
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
}
async function rule(scope: Locator, name: 'At least' | 'At most', value: string): Promise<void> {
  await field(scope, name).fill(value)
  await field(scope, name).press('Enter')
}
async function saved(page: Page, press: () => Promise<void>, path: string): Promise<string> {
  const download = page.waitForEvent('download')
  await press()
  await (await download).saveAs(path)
  return path
}
const noPicker = (page: Page) =>
  page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    delete (window as unknown as Record<string, unknown>).showOpenFilePicker
  })

// The update notice stands in the one place a notice has, over the act's own "Show uses".
test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  const words = MOTIF[language]

  test.describe(`a phrase planted on purpose, desk, ${language === 'en' ? 'English' : 'Arabic'}`, () => {
    test('marking lists every use with its time, its gap and its section; a use goes to its words; it holds after a reload', async ({ page }) => {
      await start(page, language)
      await expect(card(page)).toHaveCount(0)
      await markWords(page, words.phrase)
      await expect(page.getByText('Marked as a motif, with 3 uses.')).toBeVisible()
      await expect(page.locator('.ProseMirror').first()).toBeFocused()
      await page.getByRole('button', { name: 'Show uses' }).click()
      await expect(motif(page)).toHaveCount(1)
      await expect(motif(page).locator('summary')).toContainText(`“${words.phrase}” 3 uses`)
      await expect(uses(motif(page))).toHaveCount(3)
      const names = (await named(motif(page))) as string[]
      expect(names.map((name) => name.split(', ')[1])).toEqual([words.sections[0], words.sections[0], words.sections[1]])
      const at = names.map(secondsOf)
      expect(at[0]).toBeLessThan(at[1]!)
      expect(at[2]).toBeGreaterThan(at[1]! + 25)
      const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} later`
      const rows = motif(page).locator('ol > li')
      await expect(rows.nth(0)).not.toContainText('later')
      await expect(rows.nth(1)).toContainText(clock(at[1]! - at[0]!))
      await expect(rows.nth(2)).toContainText(clock(at[2]! - at[1]!))
      await motif(page).scrollIntoViewIfNeeded()
      // Everything in the card keeps to it.
      const past = await card(page).evaluate((root) => {
        const { left, right } = root.getBoundingClientRect()
        return [...root.querySelectorAll('*')].filter((part) => part.getBoundingClientRect().right > right + 0.5 || part.getBoundingClientRect().left < left - 0.5).map((part) => part.outerHTML.slice(0, 80))
      })
      expect(past).toEqual([])
      await shot(page, `${language}-list`)

      for (const [index, stands] of words.uses.entries()) {
        await uses(motif(page)).nth(index).click()
        await expect.poll(async () => (await selectedWords(page)).words).toBe(stands)
      }
      await shot(page, `${language}-use`)

      // A use of it, marked again, is the same motif.
      await menu(page, 'Markers', /^Mark as motif/)
      await expect(motif(page)).toHaveCount(1)

      await rule(motif(page), 'At least', '90')
      await expect(field(motif(page), 'At least')).toHaveValue('1:30')
      await page.keyboard.press('ControlOrMeta+s')
      await expect(page.getByText(/Saved/).first()).toBeVisible()
      await reloadInLibrary(page)
      await open(page, language)
      expect(await named(motif(page))).toEqual(names)
      await expect(field(motif(page), 'At least')).toHaveValue('1:30')
    })

    test('no rule, no finding; a rule broken is one finding, and one dismissed stays so', async ({ page }) => {
      await start(page, language)
      await markWords(page, words.phrase)
      await review(page)
      await expect(shelf(page).getByRole('button', { name: 'Run again' })).toBeVisible()
      await expect(chip(page, 'Echo')).toBeVisible()
      await expect(chip(page, 'Motifs')).toHaveCount(0)
      const gaps = ((await named(motif(page))) as string[]).map(secondsOf)

      await rule(motif(page), 'At least', '0:20')
      await runAgain(page)
      await expect(chip(page, 'Motifs')).toHaveText('Motifs1')
      await chip(page, 'Motifs').click()
      const row = shelf(page).locator('.ed-findings-item').filter({ hasText: 'Your rule is' })
      const gap = gaps[1]! - gaps[0]!
      await expect(row).toHaveCount(1)
      await expect(row).toContainText(`Comes back about 0:${String(gap).padStart(2, '0')} after its last use. Your rule is at least 0:20 apart.`)
      await expect(row).toContainText(words.second)
      await shot(page, `${language}-finding`)
      await row.locator('.ed-findings-row').click()
      await expect.poll(async () => (await selectedWords(page)).words).toBe(words.second)

      await row.getByRole('button', { name: 'Ignore this finding' }).click()
      await runAgain(page)
      await expect(row).toHaveCount(0)
      // Another rule broken by another use is a finding of its own; the one set aside is not back.
      await rule(motif(page), 'At most', '2')
      await runAgain(page)
      await expect(row).toHaveCount(1)
      await expect(row).toContainText('This is use 3. Your rule is at most 2 times.')
      await rule(motif(page), 'At most', '1')
      await rule(motif(page), 'At least', '9:00')
      await runAgain(page)
      await expect(row).toHaveCount(1)
      await expect(row).toContainText('Your rule is at least 9:00 apart. This is use 3. Your rule is at most 1 time.')
      await row.getByRole('button', { name: /Ignore all/ }).click()
      await runAgain(page)
      await expect(row).toHaveCount(0)
    })

    test('a rule is read as it is typed, and what is no such number is not kept', async ({ page }) => {
      await start(page, language, { motifs: [{ id: 'm1', phrase: words.phrase, createdAt: '2026-12-20T09:00:00.000Z' }] })
      const least = field(motif(page), 'At least')
      for (const [typed, shown] of [['1:05', '1:05'], ['٤٥', '0:45'], ['soon', '0:45'], ['1:75', '0:45'], ['', '']] as const) {
        await least.fill(typed)
        await least.press('Enter')
        await expect(least).toHaveValue(shown)
      }
      const most = field(motif(page), 'At most')
      await most.fill('4')
      await most.blur()
      await expect(most).toHaveValue('4')
      await most.fill('9')
      await most.press('Escape')
      await expect(most).toHaveValue('4')
      await undo(page)
      await expect(most).toHaveValue('')
    })

    test('Echo leaves the motif and keeps the rest', async ({ page }) => {
      await start(page, language)
      await review(page)
      await chip(page, 'Echo').click()
      const echo = (word: string) => shelf(page).locator('.ed-findings-item').filter({ hasText: `“${word}”` }).or(shelf(page).locator('.ed-findings-item').filter({ hasText: `"${word}"` }))
      await expect(echo(words.repeated)).toHaveCount(1)
      // Said twice close together in one form alone in English; in Arabic each form is its own word.
      if (language === 'en') await expect(echo(words.motifWord)).toHaveCount(1)
      const before = await shelf(page).locator('.ed-findings-item').count()
      await markWords(page, words.phrase)
      await runAgain(page)
      await expect(echo(words.motifWord)).toHaveCount(0)
      await expect(echo(words.repeated)).toHaveCount(1)
      expect(await shelf(page).locator('.ed-findings-item').count()).toBe(before - (language === 'en' ? 2 : 0))
    })

    test('the lane’s ticks are the list’s uses, each at its time', async ({ page }) => {
      await start(page, language)
      await page.keyboard.press('ControlOrMeta+j')
      await shelf(page).getByRole('tab', { name: 'Rhythm' }).click()
      const lane = shelf(page).locator('[data-timeline-lane="motifs"]')
      await expect(lane).toContainText('No motifs marked yet.')
      await markWords(page, words.phrase)
      await markWords(page, words.other)
      await expect(motif(page)).toHaveCount(2)
      const lines = lane.getByRole('group')
      await expect(lines).toHaveCount(2)
      await motif(page).nth(1).locator('summary').click()
      expect(await named(lines.first())).toEqual(await named(motif(page).first()))
      expect(await named(lines.nth(1))).toEqual(await named(motif(page).nth(1)))
      const [at, total] = [((await named(lines.first())) as string[]).map(secondsOf), await uses(lines.nth(1)).first().getAttribute('aria-label')]
      expect(secondsOf(total!)).toBeGreaterThan(at[2]!)
      // Left to right in either language, and a tick stands as far along as its time does.
      const middle = await uses(lines.first()).evaluateAll((all) => all.map((tick) => {
        const bar = tick.parentElement!.getBoundingClientRect()
        const box = tick.getBoundingClientRect()
        return (box.left + box.width / 2 - bar.left - 12) / (bar.width - 24)
      }))
      expect(middle[1]! / middle[2]!).toBeCloseTo(at[1]! / at[2]!, 1)
      for (const box of await uses(lines.first()).evaluateAll((all) => all.map((tick) => tick.getBoundingClientRect().toJSON() as DOMRect))) {
        expect(box.width).toBeGreaterThanOrEqual(24)
        expect(box.height).toBeGreaterThanOrEqual(24)
      }
      await lane.scrollIntoViewIfNeeded()
      await shot(page, `${language}-lane`)
      await uses(lines.first()).nth(2).click()
      await expect.poll(async () => (await selectedWords(page)).words).toBe(words.uses[2])
    })

    test('a use written away goes and comes back; Remove takes the motif off, and one Undo brings it back with its rule', async ({ page }) => {
      await start(page, language)
      await markWords(page, words.phrase)
      await expect(uses(motif(page))).toHaveCount(3)
      await caretBefore(page, words.second, true)
      await page.keyboard.press('Backspace')
      await expect(uses(motif(page))).toHaveCount(2)
      await expect(motif(page).locator('summary')).toContainText('2 uses')
      await undo(page)
      await expect(uses(motif(page))).toHaveCount(3)
      await rule(motif(page), 'At most', '3')
      await motif(page).getByRole('button', { name: /^Remove the motif/ }).click()
      await expect(card(page)).toHaveCount(0)
      await undo(page)
      await expect(uses(motif(page))).toHaveCount(3)
      await expect(field(motif(page), 'At most')).toHaveValue('3')
    })

    test('in a project file and out of it; a file from before it opens with none', async ({ page, browser, baseURL }, info) => {
      await noPicker(page)
      await start(page, language)
      await markWords(page, words.phrase)
      await rule(motif(page), 'At least', '0:20')
      const names = await named(motif(page))
      const file = await saved(page, () => menu(page, 'File', /Download a copy/), info.outputPath('project.ktb'))
      const older = info.outputPath('older.ktb')
      writeFileSync(older, JSON.stringify(JSON.parse(readFileSync(file, 'utf8')), (key, value: unknown) => (key === 'motifs' ? undefined : value)))
      for (const [path, count] of [[file, 1], [older, 0]] as const) {
        const context = await browser.newContext({ baseURL: baseURL!, viewport: { width: 1440, height: 900 } })
        const fresh = await context.newPage()
        await noPicker(fresh)
        await openLibrary(fresh)
        await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
        const input = fresh.locator('input[type="file"][accept=".ktb"]')
        await input.waitFor({ state: 'attached' })
        await input.setInputFiles(path)
        await expect(fresh.getByText(/Imported 1 document/)).toBeVisible()
        await open(fresh, language)
        await expect(fresh.locator('.ProseMirror').first()).toContainText(words.second)
        await expect(motif(fresh)).toHaveCount(count)
        if (count) {
          expect(await named(motif(fresh))).toEqual(names)
          await expect(field(motif(fresh), 'At least')).toHaveValue('0:20')
        }
        await context.close()
      }
    })

    test('a shared project: it travels with its rules, and one Undo is its maker’s; a viewer’s acts are greyed', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      const [owner, editor, viewer] = ['maya', 'lina', 'omar'].map((name) => server.person(name)) as [StandInPerson, StandInPerson, StandInPerson]
      const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.sections[0], body: words.bodies.join('\n\n') }, { project: 'project-vd16', document: 'doc-vd16' }))
      await server.share(id, owner, editor, 'editor')
      await server.share(id, owner, viewer, 'viewer')
      const desk = async (person: StandInPerson): Promise<Page> => {
        const context = await browser.newContext({ viewport: { width: 1680, height: 960 }, ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(words.second)
        return page
      }
      const [mine, theirs, watching] = [await desk(owner), await desk(editor), await desk(viewer)]
      await markWords(mine, words.phrase)
      for (const page of [theirs, watching]) await expect(uses(motif(page))).toHaveCount(3)
      await rule(motif(theirs), 'At least', '0:20')
      await expect(field(motif(mine), 'At least')).toHaveValue('0:20')
      await markWords(theirs, words.other)
      for (const page of [mine, watching]) await expect(motif(page)).toHaveCount(2)

      // The viewer reads the uses and the rule; the fields, Remove and Mark as motif are greyed.
      await expect(field(motif(watching).first(), 'At least')).toHaveValue('0:20')
      await expectGreyed(card(watching).getByRole('textbox'))
      await expectGreyed(card(watching).getByRole('button', { name: /^Remove/ }))
      await caretBefore(watching, words.repeated, true)
      await watching.getByRole('menuitem', { name: 'Markers', exact: true }).click()
      await expect(watching.getByRole('menuitem', { name: /^Mark as motif/ })).toHaveAttribute('aria-disabled', 'true')
      await watching.keyboard.press('Escape')
      await shot(watching, `${language}-viewer`)

      // A use someone else writes is there for everyone.
      await caretBefore(theirs, words.repeated)
      await theirs.keyboard.insertText(`${words.phrase} `)
      for (const page of [mine, theirs, watching]) await expect(motif(page).first().locator('summary')).toContainText('4 uses')

      // Taken off by its maker, it is off for all; their Undo brings it back and leaves the other's.
      await motif(mine).first().getByRole('button', { name: /^Remove the motif/ }).click()
      for (const page of [theirs, watching]) await expect(motif(page)).toHaveCount(1)
      await undo(mine)
      for (const page of [mine, theirs, watching]) await expect(motif(page)).toHaveCount(2)
      server.close()
      for (const page of [mine, theirs, watching]) await page.context().close()
    })
  })
}

test('a format that is not timed has no motifs: the row is greyed and says why', async ({ page }) => {
  await writeMotifProject(page, 'en', { formatId: 'format.article' })
  await page.locator('.project-card', { hasText: MOTIF.en.project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await page.waitForTimeout(400)
  await caretBefore(page, MOTIF.en.phrase, true)
  await page.getByRole('menuitem', { name: 'Markers', exact: true }).click()
  const row = page.getByRole('menu', { name: 'Markers' }).getByRole('menuitem', { name: /^Mark as motif/ })
  await expect(row).toHaveAttribute('aria-disabled', 'true')
  await row.hover()
  await expect(page.getByRole('tooltip')).toHaveText('This format does not use motifs.')
})
