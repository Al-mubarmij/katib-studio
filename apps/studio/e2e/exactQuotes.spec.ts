/**
 * EXACT QUOTES, ON THE DESK (VD-5, ADR 0257; ADR 0246, the checks first). The record is
 * `reference/patterns/an-exact-quote-against-its-source.md`.
 *
 * The job: keep a passage quoted from a source word for word, be told when it has drifted, and put
 * the source's words back, or say the change was meant. Read off the screen, in an English project
 * and an Arabic one, in the desk's three engines:
 *
 *  · words put in from a material are an exact quote; one letter typed in them is one finding, whose
 *    row goes to them; Restore, and one step of Undo;
 *  · Mark as edited holds after a save and a reload, until the words change again;
 *  · a link unmarked is not checked, and a project from before the mark opens with nothing new;
 *  · Replace all, an Arabic operation, Change all, a job-wide rename and the prompter's Hide
 *    diacritics leave the quote; Include quotes does not;
 *  · the source edited since, and deleted; the mark in a project file and in a shared project, where
 *    a suggestion is no change and a viewer sees no act;
 *  · all of it from the keyboard.
 *
 * The phone's checks are `phone-exact-quotes.spec.ts`; the project is `exactQuotesSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectGreyed } from './greyed'
import { CHANGED, EDITED, QUOTES, RESTORE, firstParagraph, paragraphText, quotedDocument, writeQuotesProject, type QuotesLanguage, type QuotesOptions } from './exactQuotesSeed'
import { expectReadsFromTheLeft, selectedWords, storedJob } from './namesPageSeed'
import { caretBefore } from './readAloudEngine'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary, reloadInLibrary } from './library'

const SHOTS = process.env.VD5_SHOTS

async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${SHOTS}/desk-${test.info().project.name}-${name}.png` })
}

const shelf = (page: Page) => page.getByRole('region', { name: 'Shelf' })
const chip = (page: Page, name: string) => shelf(page).getByRole('group', { name: 'Filter findings' }).getByRole('button', { name: new RegExp(`^${name}`) })
const changed = (page: Page) => shelf(page).locator('.ed-findings-item').filter({ hasText: 'no longer matches its source' })
const act = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true })
const sources = (page: Page) => page.getByRole('region', { name: 'Sources' })
const linkCard = (page: Page, id: string) => sources(page).locator(`[data-passage-link-id="${id}"]`)
const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
const tabKey = (page: Page) => (page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab')

async function open(page: Page, language: QuotesLanguage): Promise<void> {
  await page.locator('.project-card', { hasText: QUOTES[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}
const undo = (page: Page) => menu(page, 'Edit', /^Undo/)
const review = (page: Page) => menu(page, 'View', /^Review writing/)
const runAgain = (page: Page) => shelf(page).getByRole('button', { name: 'Run again' }).click()

async function start(page: Page, language: QuotesLanguage, options?: QuotesOptions): Promise<void> {
  await writeQuotesProject(page, language, options)
  await open(page, language)
}

/** One letter typed inside a word of the quote, as a slip does. */
const LETTER = { en: 'x', ar: 'ن' } as const
const slipped = (language: QuotesLanguage, text: string) => {
  const { word } = QUOTES[language]
  return text.replace(word, word[0] + LETTER[language] + word.slice(1))
}
async function slip(page: Page, language: QuotesLanguage): Promise<void> {
  await caretBefore(page, QUOTES[language].word.slice(1))
  await page.keyboard.insertText(LETTER[language])
}

/** A material opened from the Navigator, whose branch is closed until pressed. */
async function openMaterial(page: Page, title: string): Promise<Locator> {
  const branch = page.locator('[data-materials-branch]')
  if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
  await page.locator('[data-tree-material-id]').filter({ hasText: title }).first().click()
  const text = page.locator('.mr-page').first()
  await expect(text).toBeVisible()
  return text
}

async function save(page: Page): Promise<void> {
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.getByText(/Saved/).first()).toBeVisible()
}

/** Take the first words of the quote out, by hand. */
async function trim(page: Page, language: QuotesLanguage): Promise<void> {
  await caretBefore(page, QUOTES[language].trim, true)
  await page.keyboard.press('Backspace')
}

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of ['en', 'ar'] as const) {
  const words = QUOTES[language]

  test.describe(`exact quotes, desk, ${language === 'en' ? 'an English project' : 'an Arabic project'}`, () => {
    test('one letter typed in a quote is one finding; it goes to the words, Restore puts them back, and one Undo takes that back', async ({ page }) => {
      await start(page, language)
      await review(page)
      await expect(chip(page, 'All')).toBeVisible()
      await expect(changed(page)).toHaveCount(0)
      await slip(page, language)
      await runAgain(page)
      await expect(chip(page, 'Exact quotes')).toHaveText('Exact quotes1')
      await expect(changed(page)).toHaveCount(1)
      await expect(changed(page)).toContainText(CHANGED)
      await expect(changed(page)).toContainText(words.section)
      await expectReadsFromTheLeft(changed(page).locator('.ed-findings-msg'))
      await expect(changed(page).locator('del')).toHaveText(words.word)
      await expect(changed(page).locator('ins')).toHaveText(slipped(language, words.word))
      await chip(page, 'Exact quotes').click()
      await changed(page).scrollIntoViewIfNeeded()
      await expect(changed(page).getByRole('button', { name: 'Ignore' })).toHaveCount(0)
      expect(await page.evaluate(() => document.scrollingElement!.scrollWidth <= window.innerWidth)).toBe(true)
      await shot(page, `${language}-finding`)

      await changed(page).locator('.ed-findings-row').click()
      await expect.poll(async () => (await selectedWords(page)).words).toBe(slipped(language, words.quote))

      await act(changed(page), RESTORE).click()
      await expect(changed(page)).toHaveCount(0)
      expect(await paragraphText(page)).toBe(firstParagraph(language))
      await undo(page)
      await expect.poll(() => paragraphText(page)).toBe(slipped(language, firstParagraph(language)))
      await runAgain(page)
      await expect(changed(page)).toHaveCount(1)
    })

    test('a quote that is the whole of its section, and a word joined to its end', async ({ page }) => {
      await start(page, language, { body: words.quote })
      await review(page)
      await slip(page, language)
      await runAgain(page)
      await expect(changed(page)).toHaveCount(1)
      await act(changed(page), RESTORE).click()
      await expect.poll(() => paragraphText(page)).toBe(words.quote)
      const para = page.locator('.ProseMirror .pc-para').first()
      await para.click()
      await page.waitForTimeout(100)
      // To the end by the selection: the key for it is not the same in every browser here.
      await para.evaluate((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        range.collapse(false)
        const selection = getSelection()!
        selection.removeAllRanges()
        selection.addRange(range)
      })
      await page.waitForTimeout(100)
      await page.keyboard.insertText(LETTER[language])
      await expect.poll(() => paragraphText(page)).toBe(words.quote + LETTER[language])
      await runAgain(page)
      await expect(changed(page).locator('ins')).toHaveText(words.word + LETTER[language])
    })

    test('a quote over two lines and two paragraphs is its source’s until one of them changes', async ({ page }) => {
      const quote = `${words.old.source},\n${words.quote}\n\n${words.later}`
      await start(page, language, { quote })
      await caretBefore(page, `${words.section} `)
      await page.keyboard.insertText(LETTER[language])
      await caretBefore(page, ` ${words.second.title}`)
      await page.keyboard.insertText(` ${LETTER[language]}`)
      await expect(page.locator('.ProseMirror .pc-para')).toHaveCount(2)
      await review(page)
      await expect(shelf(page).getByRole('button', { name: 'Run again' })).toBeVisible()
      await expect(changed(page)).toHaveCount(0)
      await slip(page, language)
      await runAgain(page)
      await expect(changed(page)).toHaveCount(1)
      await act(changed(page), RESTORE).click()
      await runAgain(page)
      await expect(changed(page)).toHaveCount(0)
      await expect(page.locator('.ProseMirror .pc-para')).toHaveCount(2)
    })

    test('Mark as edited holds after a save and a reload, until the words change again', async ({ page }) => {
      await start(page, language)
      await trim(page, language)
      await review(page)
      await expect(changed(page).locator('del')).toHaveText(words.trim)
      await act(changed(page), EDITED).click()
      await expect(changed(page)).toHaveCount(0)
      await save(page)
      await reloadInLibrary(page)
      await open(page, language)
      await review(page)
      await expect(chip(page, 'All')).toBeVisible()
      await expect(changed(page)).toHaveCount(0)
      await expect(chip(page, 'Exact quotes')).toHaveCount(0)
      await slip(page, language)
      await runAgain(page)
      await expect(changed(page)).toHaveCount(1)
      await act(changed(page), RESTORE).click()
      await expect.poll(() => paragraphText(page)).toBe(firstParagraph(language))
    })

    test('the mark on the link: off, it is not checked; on again, it is; the Inspector shows the difference and has the acts', async ({ page }) => {
      await start(page, language)
      await slip(page, language)
      const card = linkCard(page, 'quote')
      const mark = card.getByRole('checkbox', { name: /^Exact quote/ })
      await expect(mark).toBeChecked()
      await expect(linkCard(page, 'old').getByRole('checkbox', { name: /^Exact quote/ })).not.toBeChecked()
      await expect(linkCard(page, 'old').locator('del, ins')).toHaveCount(0)
      await expect(card.locator('del')).toHaveText(words.word)
      await expect(card.locator('ins')).toHaveText(slipped(language, words.word))
      await card.scrollIntoViewIfNeeded()
      await shot(page, `${language}-inspector`)
      await review(page)
      await expect(changed(page)).toHaveCount(1)
      await mark.click()
      await expect(mark).not.toBeChecked()
      await expect(card.locator('del')).toHaveCount(0)
      await expect(card.getByRole('button', { name: new RegExp(`^${RESTORE}`) })).toHaveCount(0)
      await runAgain(page)
      await expect(changed(page)).toHaveCount(0)
      await mark.click()
      await runAgain(page)
      await expect(changed(page)).toHaveCount(1)
      await card.getByRole('button', { name: new RegExp(`^${RESTORE}`) }).click()
      await expect.poll(() => paragraphText(page)).toBe(firstParagraph(language))
      await expect(card.locator('del')).toHaveCount(0)
    })

    test('words put in from a material are an exact quote', async ({ page }) => {
      await start(page, language)
      const phrase = language === 'en' ? 'nobody told the office' : 'لا يخبر أحدًا'
      await caretBefore(page, words.old.page)
      const text = await openMaterial(page, words.material)
      await text.evaluate((root, wanted) => {
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        let node = walk.nextNode()!
        while (!node.textContent!.includes(wanted)) node = walk.nextNode()!
        const at = node.textContent!.indexOf(wanted)
        const range = document.createRange()
        range.setStart(node, at)
        range.setEnd(node, at + wanted.length)
        const selection = getSelection()!
        selection.removeAllRanges()
        selection.addRange(range)
        root.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
        root.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
      }, phrase)
      await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
      await treeRow(page, words.project).first().click()
      await expect(page.locator('.ProseMirror').first()).toContainText(phrase)
      const card = sources(page).locator('.ed-comment').filter({ hasText: `Source: “${phrase}”` })
      await expect(card.getByRole('checkbox', { name: /^Exact quote/ })).toBeChecked()
      await caretBefore(page, phrase.slice(1))
      await page.keyboard.insertText(LETTER[language])
      await review(page)
      await expect(changed(page)).toHaveCount(1)
    })

    test('a project from before the mark opens with nothing new', async ({ page }) => {
      await start(page, language, { exact: false })
      await slip(page, language)
      await review(page)
      await expect(chip(page, 'All')).toBeVisible()
      await expect(chip(page, 'Exact quotes')).toHaveCount(0)
      await expect(changed(page)).toHaveCount(0)
      await expect(linkCard(page, 'quote').getByRole('checkbox', { name: /^Exact quote/ })).not.toBeChecked()
    })

    test('Replace all leaves the quote until quotes are included, one Undo each; Replace at one place works', async ({ page }) => {
      await start(page, language)
      await menu(page, 'Edit', /^Find and replace/)
      const bar = page.getByRole('search', { name: 'Find and replace' })
      await bar.getByRole('textbox', { name: 'Find in document' }).fill(words.find)
      await expect(bar.getByRole('button', { name: 'Include quotes' })).toHaveCount(0)
      await bar.getByRole('button', { name: 'Show replace' }).click()
      await bar.getByRole('textbox', { name: 'Replace with' }).fill(words.replacement)
      const include = bar.getByRole('button', { name: 'Include quotes' })
      await expect(include).toHaveAttribute('aria-pressed', 'false')
      await shot(page, `${language}-find`)
      const before = await paragraphText(page)
      await bar.getByRole('button', { name: 'Replace all' }).click()
      const outside = words.before + words.quote + words.after.replace(words.find, words.replacement)
      await expect.poll(() => paragraphText(page)).toBe(outside)
      // Only the quote's own are left, and Replace all has nothing to do.
      await expect(bar.getByRole('button', { name: 'Replace all' })).toBeDisabled()
      await expect(bar.getByRole('button', { name: 'Replace', exact: true })).toBeEnabled()
      await undo(page)
      await expect.poll(() => paragraphText(page)).toBe(before)
      await include.click()
      await expect(include).toHaveAttribute('aria-pressed', 'true')
      await bar.getByRole('button', { name: 'Replace all' }).click()
      const quote = language === 'en' ? words.quote.replace(words.find, words.replacement) : words.quote.replace('الجـداول', words.replacement)
      await expect.poll(() => paragraphText(page)).toBe(words.before + quote + words.after.replace(words.find, words.replacement))
      await undo(page)
      await expect.poll(() => paragraphText(page)).toBe(before)
      // The place the writer stands on is theirs to change, quote or not.
      await include.click()
      await bar.getByRole('button', { name: 'Replace', exact: true }).click()
      await expect.poll(() => paragraphText(page)).toBe(words.before + quote + words.after)
    })

    test('Change all and a rename across the job leave the names in quotes', async ({ page }) => {
      await start(page, language)
      await review(page)
      await shelf(page).getByRole('button', { name: /different forms/ }).click()
      await expect(shelf(page).locator('.ed-forms__place')).toHaveCount(1)
      await act(shelf(page), `Change all to “${words.listed}”`).click()
      await expect.poll(() => paragraphText(page)).toBe(words.before.replace(words.form, words.listed) + words.quote + words.after)
      await undo(page)

      await treeRow(page, 'Names and terms').click()
      await page.getByRole('button', { name: `Open ${words.listed}`, exact: true }).click()
      const field = page.getByRole('textbox', { name: 'Word or name' })
      await field.fill(words.renamed)
      await field.blur()
      await page.getByRole('button', { name: `Rename in every document: ${words.renamed}` }).click()
      await expect(page.locator('.tm-result .ed-findings-kind')).not.toHaveCount(0)
      await save(page)
      const [first, second] = (await storedJob(page)).text
      expect(first).toContain(words.quote)
      expect(first).toContain(words.renamed)
      expect(second).toBe(`${words.second.title}\n${words.second.before}${words.later}${words.second.after.replace(words.listed, words.renamed)}`)
    })

    test('the source edited since, and then deleted: what is true is said, and only Mark as edited is offered', async ({ page }) => {
      await start(page, language)
      await slip(page, language)
      await openMaterial(page, words.material)
      await page.getByRole('button', { name: `More actions for ${words.material}` }).first().click()
      await page.getByRole('menuitem', { name: 'Edit', exact: true }).last().click()
      const field = page.getByRole('textbox', { name: /the source’s text/ })
      await field.fill(words.source.replace(words.word, ''))
      await page.keyboard.press('Escape')
      await treeRow(page, words.project).first().click()
      await review(page)
      await expect(changed(page)).toContainText('This quote no longer matches its source, and the source has changed since.')
      await expect(act(changed(page), RESTORE)).toHaveCount(0)
      await expect(act(changed(page), EDITED)).toBeVisible()
      await shot(page, `${language}-source-edited`)

      await openMaterial(page, words.material)
      await page.getByRole('button', { name: `More actions for ${words.material}` }).first().click()
      await page.getByRole('menuitem', { name: `Remove "${words.material}"` }).click()
      await treeRow(page, words.project).first().click()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
      await runAgain(page)
      await expect(changed(page)).toContainText('This quote no longer matches its source, which is no longer in this project.')
      await expect(act(changed(page), RESTORE)).toHaveCount(0)
      await act(changed(page), EDITED).click()
      await expect(changed(page)).toHaveCount(0)
    })

    test('a quote card whose words are not the source’s says so', async ({ page }) => {
      await start(page, language)
      await caretBefore(page, words.quote, true)
      await menu(page, 'Insert', /^Add quote card/)
      await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').click()
      await treeRow(page, 'Quote cards').click()
      const field = page.getByRole('textbox', { name: 'The words on the card' })
      await expect(field).toBeVisible()
      await expect(page.getByText(CHANGED)).toHaveCount(0)
      await page.getByRole('button', { name: 'Pull the source’s exact words' }).click()
      await expect(field).toHaveValue(words.quote)
      await expect(page.getByText(CHANGED)).toHaveCount(0)
      await field.fill(slipped(language, words.quote))
      const said = page.locator('.dl-quote-edit .w-note').filter({ hasText: CHANGED })
      await expect(said.locator('del')).toHaveText(words.word)
      await shot(page, `${language}-card`)
      await page.getByRole('button', { name: 'Pull the source’s exact words' }).click()
      await expect(said).toHaveCount(0)
    })

    test('the mark goes out in a project file and comes back in', async ({ page, browser, baseURL }, info) => {
      await page.addInitScript(() => {
        delete (window as unknown as Record<string, unknown>).showSaveFilePicker
      })
      await start(page, language)
      const download = page.waitForEvent('download')
      await menu(page, 'File', /Download a copy/)
      const file = info.outputPath('project.ktb')
      await (await download).saveAs(file)
      const elsewhere = await browser.newContext({ baseURL: baseURL!, viewport: { width: 1280, height: 720 } })
      const fresh = await elsewhere.newPage()
      await fresh.addInitScript(() => {
        delete (window as unknown as Record<string, unknown>).showOpenFilePicker
      })
      await openLibrary(fresh)
      await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
      const input = fresh.locator('input[type="file"][accept=".ktb"]')
      await input.waitFor({ state: 'attached' })
      await input.setInputFiles(file)
      await expect(fresh.getByText(/Imported 2 documents/)).toBeVisible()
      await open(fresh, language)
      await slip(fresh, language)
      await review(fresh)
      await expect(changed(fresh)).toHaveCount(1)
      await act(changed(fresh), RESTORE).click()
      await expect.poll(() => paragraphText(fresh)).toBe(firstParagraph(language))
      await elsewhere.close()
    })

    test('from the keyboard alone: the row, Mark as edited, and the mark itself', async ({ page }) => {
      await start(page, language)
      await slip(page, language)
      await review(page)
      await expect(changed(page)).toHaveCount(1)
      await shelf(page).getByRole('button', { name: 'Run again' }).focus()
      const focused = () => page.evaluate(() => document.activeElement?.textContent ?? '')
      for (let i = 0; i < 80 && !(await focused()).includes(CHANGED); i += 1) await page.keyboard.press(tabKey(page))
      expect(await focused()).toContain(CHANGED)
      await page.keyboard.press(tabKey(page))
      expect(await focused()).toBe(RESTORE)
      await page.keyboard.press(tabKey(page))
      expect(await focused()).toBe(EDITED)
      await page.keyboard.press('Enter')
      await expect(changed(page)).toHaveCount(0)
      const mark = linkCard(page, 'quote').getByRole('checkbox', { name: /^Exact quote/ })
      await linkCard(page, 'quote').getByRole('button', { name: /^Unlink/ }).focus()
      await page.keyboard.press(tabKey(page))
      await expect(mark).toBeFocused()
      await page.keyboard.press('Space')
      await expect(mark).not.toBeChecked()
    })

    test('a shared project: a suggestion is no change until accepted, a viewer’s acts are greyed, and another person’s letter is a change', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      const [owner, commenter, viewer] = ['maya', 'lina', 'omar'].map((name) => server.person(name)) as [StandInPerson, StandInPerson, StandInPerson]
      const ids = { project: 'project-vd5', document: 'doc-vd5' }
      const parts = quotedDocument(language, 's1')
      const id = await server.createProject(owner, projectSeed({ project: words.project, document: words.project, heading: words.section, body: parts.sections[0]!.body }, ids, { materials: parts.materials, passageLinks: parts.passageLinks }))
      await server.share(id, owner, commenter, 'commenter')
      await server.share(id, owner, viewer, 'viewer')
      const desk = async (person: StandInPerson): Promise<Page> => {
        const context = await browser.newContext({ viewport: { width: 1680, height: 960 }, ...STAND_IN_BROWSER })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await page.goto(`/?project=${id}`)
        await expect(page.locator('.ProseMirror').first()).toContainText(words.quote)
        return page
      }
      const [mine, theirs, watching] = [await desk(owner), await desk(commenter), await desk(viewer)]

      // The commenter's letter is a suggestion: the owner's quote still holds.
      await slip(theirs, language)
      await expect(mine.locator('.pc-ins')).toHaveText(LETTER[language])
      await review(mine)
      await expect(chip(mine, 'All')).toBeVisible()
      await expect(changed(mine)).toHaveCount(0)

      // Accepted, it is a change, on the owner's page and on the viewer's, its acts greyed.
      const card = mine.locator('.ed-suggestion').first()
      await card.locator('.ed-suggestion-line').click()
      await expect(card).toHaveClass(/is-picked/)
      await mine.waitForTimeout(500)
      await card.getByRole('button', { name: 'Accept' }).click()
      await expect(mine.locator('.pc-ins')).toHaveCount(0)
      await runAgain(mine)
      await expect(changed(mine)).toHaveCount(1)
      await expect(watching.locator('.pc-ins')).toHaveCount(0)
      await expect.poll(() => paragraphText(watching)).toBe(slipped(language, firstParagraph(language)))
      await review(watching)
      await expect(async () => {
        await runAgain(watching)
        await expect(changed(watching)).toHaveCount(1, { timeout: 500 })
      }).toPass({ timeout: 10_000 })
      await expect(changed(watching).locator('ins')).toHaveText(slipped(language, words.word))
      await expectGreyed(act(changed(watching), RESTORE))
      await expectGreyed(act(changed(watching), EDITED))
      await expectGreyed(watching.getByRole('checkbox', { name: /^Exact quote/ }))
      await shot(watching, `${language}-viewer`)

      // Restored by the owner, it reaches the viewer, and the mark is still on the link.
      await act(changed(mine), RESTORE).click()
      await expect.poll(() => paragraphText(watching)).toBe(firstParagraph(language))
      await runAgain(watching)
      await expect(changed(watching)).toHaveCount(0)
      await slip(mine, language)
      await expect.poll(() => paragraphText(watching)).toBe(slipped(language, firstParagraph(language)))
      await runAgain(watching)
      await expect(changed(watching)).toHaveCount(1)
      server.close()
      for (const page of [mine, theirs, watching]) await page.context().close()
    })
  })
}

test('an Arabic quote keeps its diacritics in the prompter and its tatweel after Remove tatweel, and the rest do not', async ({ page }) => {
  const words = QUOTES.ar
  await start(page, 'ar')
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: 'Arabic', exact: true }).click()
  await page.getByRole('menu', { name: 'Arabic' }).getByRole('menuitem', { name: 'Remove tatweel' }).click()
  await expect.poll(() => paragraphText(page)).toBe(words.before.replace('ـ', '') + words.quote + words.after)
  await undo(page)
  await expect.poll(() => paragraphText(page)).toBe(firstParagraph('ar'))

  await page.getByRole('button', { name: 'Teleprompter' }).click()
  const stage = page.locator('.tp-scroll')
  await expect(stage).toContainText('مُبكّرًا')
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page.getByRole('radiogroup', { name: 'Diacritics' }).getByText('Hide', { exact: true }).click()
  await expect(stage).toContainText('مبكرا')
  await expect(stage).not.toContainText('مُبكّرًا')
  await expect(stage).toContainText(words.quote)
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await expect(page.getByRole('radiogroup', { name: 'Diacritics' })).toHaveCount(0)
  await stage.evaluate((element) => element.scrollTo(0, element.scrollHeight / 4))
  await shot(page, 'ar-prompter')
})
