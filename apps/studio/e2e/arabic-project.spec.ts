/**
 * AN ARABIC PROJECT READS AS ARABIC, ON SCREEN (ADR 0243, proved as ADR 0246 asks).
 *
 * The job, from `reference/patterns/journeys/writing-a-project-in-arabic.md`: an Arabic
 * writer makes a project and sets it to Arabic, and every word the studio put on the page
 * is Arabic and reads right to left: the section titles, the markers and the document's
 * name, which the Navigator's row shows (the page draws no line for it, the owner's ruling of
 * 2026-09-26). The chrome stays English. And from `journeys/a-project-in-both-languages.md`: a
 * project in both languages keeps each line in its own direction, and the hand-off starts
 * on the project's language. (The page shows no placeholder in an empty paragraph or
 * heading, in either language: ADR 0242, as Word and Docs.)
 *
 * The section titles are Arabic's own structure for the piece, not the English list with
 * its words swapped (the owner's ruling, 2026-09-26): the pack declares it as data of its
 * own (`Format.structureIn`), and the owner chose it on 2026-09-26: «المقدمة», the
 * episode's points titled by the writer, «الخاتمة».
 *
 * What jsdom cannot see and this file measures, at the three sizes ADR 0246 names:
 *  · each line's direction, as the browser lays it out (`direction`, and which edge the
 *    line starts from);
 *  · the words on the page against their records (the pack's structure and the seed's
 *    own title, read through the lookups the app uses), and no English studio word left;
 *  · letters joined: no letter-spacing and no case change on any Arabic text;
 *  · the language menu in the menu font, not the status bar's;
 *  · nothing overlapping on a heading's line, and nothing leaving the window.
 *
 * Arabic is put in whole, with `insertText`: typing it key by key is
 * `arabicTyping.spec.ts`'s subject, not this file's.
 */
import { expect, test, type Page } from '@playwright/test'
import { roleWordIn, seedStructure, wordInLanguage } from '@katib/core'
import { LONG_VIDEO_VOCAB_AR, formatFor, landingSeed, projectTypeFor } from '@katib/packs'
import { newProject } from './helpers'

const ARABIC_LETTER = /\p{Script=Arabic}/u
const LATIN_LETTER = /\p{Script=Latin}/u

const VIDEO_SCRIPT = formatFor('format.long-video')

/** The words the studio puts on a new video project's page, in `language`, from their records. */
function pageWordsIn(language: string) {
  const seed = landingSeed(projectTypeFor('project.long-video'))
  if (!seed) throw new Error('the video type has no landing document')
  return {
    title: wordInLanguage({ label: seed.title, labels: seed.titleLabels }, language),
    sections: seedStructure(VIDEO_SCRIPT, language).map((part) => part.title),
    parts: seedStructure(VIDEO_SCRIPT, language),
    hookWord: roleWordIn(VIDEO_SCRIPT, 'hook', language) ?? '',
  }
}

const SIZES = [
  { name: '1280×720', width: 1280, height: 720, bothDocks: false },
  { name: '1315×837 with both docks open', width: 1315, height: 837, bothDocks: true },
  { name: '1440×900', width: 1440, height: 900, bothDocks: false },
] as const

async function openBothDocks(page: Page): Promise<void> {
  for (const name of ['Navigator', 'Properties']) {
    const toggle = page.locator('.ed-statusbar').getByRole('button', { name, exact: true })
    if ((await toggle.getAttribute('aria-pressed')) !== 'true') await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  }
}

/** File ▸ Language ▸ `row`, the one home the choice has. */
async function chooseInFileMenu(page: Page, row: string): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Language' }).click()
  await page.getByRole('menu', { name: 'Language' }).getByRole('menuitemcheckbox', { name: row, exact: true }).click()
}

const languageButton = (page: Page) => page.locator('.ed-statusbar .ed-statusbar-language')

/** Let the engine take a click's caret before the next key: a key sent at machine speed
 *  acts at the caret before it (as `sections.spec.ts` waits). */
const settle = (page: Page) => page.waitForTimeout(120)

/** Everything the page shows, measured where it is drawn. */
async function measurePage(page: Page) {
  return page.evaluate(() => {
    const arabic = /\p{Script=Arabic}/u
    const box = (el: Element | null) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }
    }
    const root = document.querySelector('.ProseMirror')!
    // The document's name, where it is shown: the open document's row in the Navigator.
    const title = document.querySelector<HTMLElement>('[role="tree"] [aria-current="page"] .pt-label')
    const lines = [...root.querySelectorAll<HTMLElement>('.pc-heading-line')].map((line) => {
      const text = line.querySelector<HTMLElement>('.pc-heading-text')!
      const marker = line.querySelector<HTMLElement>('.pc-marker')
      const tools = line.querySelector<HTMLElement>(':scope > :not(h2)')
      const h2 = line.querySelector('h2')!
      return {
        title: text.textContent ?? '',
        direction: getComputedStyle(line).direction,
        headingDirection: getComputedStyle(h2).direction,
        textDirection: getComputedStyle(text).direction,
        marker: marker
          ? {
              text: marker.textContent ?? '',
              lang: marker.closest('[lang]')?.getAttribute('lang') ?? '',
              letterSpacing: getComputedStyle(marker).letterSpacing,
              textTransform: getComputedStyle(marker).textTransform,
              box: box(marker),
            }
          : null,
        line: box(line),
        heading: box(h2),
        text: box(text),
        tools: box(tools),
      }
    })
    // Every word drawn in the page's own words (the headings with their role's word, the
    // paragraphs), apart from the tool rows, which are chrome.
    const words: string[] = []
    // Every element on the page holding Arabic text of its own, and how it is set.
    const spaced: string[] = []
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement!
      if (el.closest('.pc-heading-line h2, .pc-para')) words.push(node.textContent ?? '')
      if (!arabic.test(node.textContent ?? '')) continue
      const style = getComputedStyle(el)
      const spacing = style.letterSpacing
      if ((spacing !== 'normal' && spacing !== '0px') || style.textTransform !== 'none') {
        spaced.push(`${el.className || el.tagName}: “${node.textContent}” ${spacing} ${style.textTransform}`)
      }
    }
    return {
      htmlLang: document.documentElement.lang,
      title: title
        ? {
            text: title.textContent ?? '',
            direction: getComputedStyle(title).direction,
            letterSpacing: getComputedStyle(title).letterSpacing,
          }
        : null,
      lines,
      words,
      spaced,
      viewport: { width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth },
    }
  })
}

type Measured = Awaited<ReturnType<typeof measurePage>>
type Box = NonNullable<Measured['lines'][number]['line']>

const overlaps = (a: Box, b: Box) =>
  a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5

/** Nothing on a heading's line covers anything else on it, and nothing leaves the window. */
function expectLinesInPlace(measured: Measured): void {
  expect(measured.viewport.scrollWidth, 'the page scrolls sideways').toBeLessThanOrEqual(measured.viewport.width)
  for (const line of measured.lines) {
    const parts = [line.text, line.marker?.box ?? null, line.tools].filter((b): b is Box => b !== null && b.width > 0)
    for (let i = 0; i < parts.length; i++) {
      expect(parts[i]!.left, `“${line.title}” leaves the window`).toBeGreaterThanOrEqual(0)
      expect(parts[i]!.right, `“${line.title}” leaves the window`).toBeLessThanOrEqual(measured.viewport.width)
      for (let j = i + 1; j < parts.length; j++) {
        expect(overlaps(parts[i]!, parts[j]!), `two parts of “${line.title}”'s line overlap`).toBe(false)
      }
    }
  }
}

/** A line laid out right to left starts at its right edge: its words sit right of its tools. */
function expectRightToLeft(line: Measured['lines'][number]): void {
  expect(line.direction, `“${line.title}”'s line`).toBe('rtl')
  expect(line.headingDirection).toBe('rtl')
  expect(Math.abs(line.heading!.right - line.line!.right), 'the heading starts at the line’s right edge').toBeLessThan(2)
  if (line.tools && line.tools.width > 0) expect(line.text!.right).toBeGreaterThan(line.tools.right)
}

for (const size of SIZES) {
  test.describe(`at ${size.name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height } })

    test('a project set to Arabic names its script and seeds Arabic\'s own parts, every word Arabic and right to left', async ({
      page,
    }) => {
      await newProject(page)
      if (size.bothDocks) await openBothDocks(page)
      // Made in the language the New project window opens on before any choice: the device's
      // (the suite's browsers speak English).
      await expect(languageButton(page)).toHaveText('English')

      await chooseInFileMenu(page, 'Arabic')
      await expect(languageButton(page)).toHaveText('Arabic')

      // The owner's structure, as the pack declares it: never the English list translated.
      expect(VIDEO_SCRIPT.structureIn?.ar, 'the video script declares no Arabic structure').toBeDefined()
      const words = pageWordsIn('ar')
      expect(words.title).toMatch(ARABIC_LETTER)
      for (const part of words.parts) if (part.title) expect(part.title).toMatch(ARABIC_LETTER)
      await expect(page.getByRole('tree', { name: 'Project' }).locator('[aria-current="page"]')).toHaveText(`${words.title}Unsaved`)
      await expect(page.locator('.ProseMirror .pc-title')).toHaveCount(0)
      await expect(page.locator('.ProseMirror .pc-heading-text')).toHaveText(words.sections)
      const measured = await measurePage(page)

      // The chrome stays English: the page's own language, and the bars around it.
      expect(measured.htmlLang).toBe('en')
      await expect(page.locator('.ed-menubar')).not.toContainText(ARABIC_LETTER)
      await expect(page.locator('.ed-statusbar')).not.toContainText(ARABIC_LETTER)

      // Not one English word of the studio's is left on the page.
      expect(measured.words.filter((word) => LATIN_LETTER.test(word)), 'an English word on an Arabic page').toEqual([])

      // The document's name, right to left, letters joined, in its row.
      expect(measured.title?.text).toBe(words.title)
      expect(measured.title?.direction).toBe('rtl')
      expect(['normal', '0px']).toContain(measured.title?.letterSpacing)

      // Every named part on a right-to-left line; the episode's points wait, empty, for
      // the writer's title.
      for (const line of measured.lines) {
        if (line.title) expectRightToLeft(line)
      }
      expect(measured.lines.filter((line) => line.title === '')).toHaveLength(
        words.parts.filter((part) => part.title === '').length,
      )

      // Letters joined, everywhere on the page, and nothing out of place.
      expect(measured.spaced, 'Arabic set with letter-spacing or a case change').toEqual([])
      expectLinesInPlace(measured)
    })

    test('a part the writer names shows its role\'s Arabic word, and a point of the episode shows none', async ({ page }) => {
      await newProject(page)
      if (size.bothDocks) await openBothDocks(page)
      await chooseInFileMenu(page, 'Arabic')
      const words = pageWordsIn('ar')
      expect(words.hookWord).toMatch(ARABIC_LETTER)

      // The opening does the hook's job: named by the writer, its role's word stands beside
      // the name, Arabic, at the line's right end, letters joined.
      const hookAt = words.parts.findIndex((part) => part.role === 'hook')
      expect(hookAt, 'Arabic\'s structure has no part doing the hook\'s job').toBeGreaterThanOrEqual(0)
      await page.locator('.ProseMirror .pc-heading-text').nth(hookAt).click()
      await settle(page)
      await page.keyboard.press('Meta+a')
      await page.keyboard.insertText('لماذا انفجرت')
      await expect(page.locator('.ProseMirror .pc-marker')).toHaveText([words.hookWord])

      // A point of the episode is titled by what it says, so its role has no word.
      const pointAt = words.parts.findIndex((part) => part.title === '')
      expect(pointAt, 'Arabic\'s structure has no part for the writer to title').toBeGreaterThanOrEqual(0)
      const empty = await page
        .locator('.ProseMirror .pc-heading-text')
        .nth(pointAt)
        .evaluate((el) => {
          const box = el.getBoundingClientRect()
          return { x: box.left + 4, y: box.top + box.height / 2 }
        })
      await page.mouse.click(empty.x, empty.y)
      await settle(page)
      await page.keyboard.insertText('ما حدث في الليلة الأولى')
      await expect(page.locator('.ProseMirror .pc-heading-text').nth(pointAt)).toHaveText('ما حدث في الليلة الأولى')
      await expect(page.locator('.ProseMirror .pc-marker')).toHaveText([words.hookWord])

      const measured = await measurePage(page)
      const named = measured.lines[hookAt]!
      expect(named.title).toBe('لماذا انفجرت')
      expect(named.marker?.lang).toBe('ar')
      expect(['normal', '0px']).toContain(named.marker?.letterSpacing)
      expect(named.marker?.textTransform).toBe('none')
      expect(named.marker!.box!.right).toBeGreaterThan(named.text!.right)
      expectRightToLeft(named)
      const point = measured.lines[pointAt]!
      expect(point.marker).toBeNull()
      expectRightToLeft(point)
      expect(measured.words.filter((word) => LATIN_LETTER.test(word)), 'an English word on an Arabic page').toEqual([])
      expect(measured.spaced, 'Arabic set with letter-spacing or a case change').toEqual([])
      expectLinesInPlace(measured)
    })

    test('the language menu reads in the menu font, and names each choice once', async ({ page }) => {
      await newProject(page)
      if (size.bothDocks) await openBothDocks(page)
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      const fileRow = page.getByRole('menu', { name: 'File' }).getByRole('menuitem').first()
      const menuFont = await fileRow.evaluate((el) => getComputedStyle(el).fontFamily)
      await page.keyboard.press('Escape')

      await languageButton(page).click()
      const menu = page.getByRole('menu', { name: 'Language' })
      await expect(menu).toBeVisible()
      const rows = menu.getByRole('menuitemcheckbox')
      const labels = await rows.allTextContents()
      for (const label of labels) expect(label, 'a choice named with brackets inside brackets').not.toMatch(/\([^)]*\(/)
      for (const font of await rows.evaluateAll((els) => els.map((el) => getComputedStyle(el).fontFamily))) {
        expect(font).toBe(menuFont)
      }
      const statusFont = await page.locator('.ed-statusbar').evaluate((el) => getComputedStyle(el).fontFamily)
      expect(menuFont).not.toBe(statusFont)
      // The menu stays inside the window.
      const box = (await menu.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(size.width)
      expect(box.y + box.height).toBeLessThanOrEqual(size.height)
    })

    test('a project in both languages keeps each line in its own direction, and Arabic hands off in Arabic', async ({
      page,
    }) => {
      await newProject(page)
      if (size.bothDocks) await openBothDocks(page)

      // Both: the studio's words stay the pack's own, and the writing decides each line.
      await chooseInFileMenu(page, 'Arabic and English')
      await expect(languageButton(page)).toHaveText('Arabic and English')
      const english = pageWordsIn('en')
      await expect(page.locator('.ProseMirror .pc-heading-text')).toHaveText(english.sections)

      const bodies = page.locator('.ProseMirror .pc-para')
      await bodies.nth(0).click()
      await settle(page)
      await page.keyboard.insertText('هذه فقرة عربية كاملة تكتب من اليمين إلى اليسار.')
      await bodies.nth(1).click()
      await settle(page)
      await page.keyboard.insertText('This paragraph is English and runs left to right.')
      const lines = await bodies.evaluateAll((els) =>
        els.slice(0, 2).map((el) => ({
          direction: getComputedStyle(el).direction,
          lang: el.closest('[lang]')?.getAttribute('lang') ?? '',
          letterSpacing: getComputedStyle(el).letterSpacing,
        })),
      )
      expect(lines[0]).toMatchObject({ direction: 'rtl', lang: 'ar' })
      expect(['normal', '0px']).toContain(lines[0]!.letterSpacing)
      expect(lines[1]!.direction).toBe('ltr')
      expect(lines[1]!.lang).not.toBe('ar')

      // Arabic: the shot list's heads are the Arabic record's, and the hand-off starts on Arabic.
      await chooseInFileMenu(page, 'Arabic')
      await bodies.nth(0).click()
      await settle(page)
      await page.keyboard.press('Meta+a')
      await page.getByRole('menuitem', { name: 'Insert', exact: true }).click()
      await page.getByRole('menu', { name: 'Insert' }).getByRole('menuitem', { name: 'Add to shot list' }).click()
      // Deliverables starts closed (the tablet navigation design of 2026-10-16, §4).
      await page.getByRole('treeitem', { name: 'Deliverables' }).locator('.pt-twisty-hit').click()
      await page.getByRole('treeitem', { name: 'Shot list' }).click()
      // The column heads only: a row's own header holds the writer's passage.
      const heads = page.getByRole('main').locator('table thead th')
      const columns = LONG_VIDEO_VOCAB_AR.shotColumns
      if (!columns) throw new Error('the Arabic shot-list vocabulary names no columns')
      await expect(heads.filter({ hasText: columns.visual })).toHaveCount(1)
      const measuredHeads = await heads.evaluateAll((els) =>
        els
          .filter((el) => /\p{Script=Arabic}/u.test(el.textContent ?? ''))
          .map((el) => ({
            text: el.textContent ?? '',
            lang: el.closest('[lang]')?.getAttribute('lang') ?? '',
            letterSpacing: getComputedStyle(el).letterSpacing,
            textTransform: getComputedStyle(el).textTransform,
          })),
      )
      expect(measuredHeads.length).toBeGreaterThan(0)
      for (const head of measuredHeads) {
        expect(Object.values(columns)).toContain(head.text)
        expect(head.lang).toBe('ar')
        expect(['normal', '0px']).toContain(head.letterSpacing)
        expect(head.textTransform).toBe('none')
      }

      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: /^Hand off/ }).click()
      await expect(page.getByLabel('Delivery language').first()).toHaveValue(/^ar/)
    })
  })
}
