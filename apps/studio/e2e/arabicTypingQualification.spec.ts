/**
 * THE ARABIC TYPING QUALIFICATION, AT THE DESK (VD-1, ADR 0257; grounding §11).
 *
 * The writer's job: type, move, select, delete, copy and paste Arabic and mixed lines on the
 * page and get what the browser's own text field gives. Every case runs in a plain textarea
 * first, the positive control, then in an empty paragraph of an Arabic project's page, and the
 * page must match the textarea after every step (`typingQualification.ts`). Four cases reach
 * past the paragraph's end, where a textarea has nothing, and take a plain editable page as
 * the control instead (`GOES_ON`). In Chromium,
 * Firefox and WebKit, at 1280 by 720 with a mouse; the phone's half is
 * `phone-arabic-typing.spec.ts`.
 *
 *  1. Typing each line three ways: an Arabic keyboard a key at a time, a word at a time as an
 *     input method commits it, and, in Chromium, a composition growing letter by letter.
 *  2. The arrows across each line, a letter and a word at a time (⌥←/⌥→), its two ends (⌘←/⌘→)
 *     and Home and End.
 *  3. Backspace and Delete over each line, a character and a word at a time (⌥⌫): marks on a
 *     letter, Lam-Alef, tatweel, ZWNJ.
 *  4. Selecting: a double-click on each word, a triple-click, ⇧ and ⌥⇧ with the arrows.
 *  5. A mark typed after its letter, with the caret moved back into a word.
 *  6. Undo and redo of a typed line.
 *  7. Copy and paste: within the page, from the page into plain text and back, and a paste in
 *     from Word.
 *  8. A quote taken from a material into the page reads back as the source's words.
 *  9. A composition with Bold on (Chromium), the emulated half of HANDOFF 7's device check.
 *
 * The line's direction is in every record: the page's paragraph is `dir="auto"`, as the
 * textarea is.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'
import {
  LINES,
  SETTLE,
  openControl,
  openPlainPage,
  pageField,
  pageSetting,
  paragraphAtCaret,
  qualify,
  typeInto,
  wordMiddles,
  type Field,
  type LineName,
  type Way,
} from './typingQualification'

type Control = Exclude<Field['kind'], 'the page'>

/** File ▸ Language ▸ Arabic, the one home the choice has (as `arabic-project.spec.ts`). */
async function openArabicPage(
  page: Page,
  kind: Control = 'a plain textarea',
): Promise<{ control: Field; studio: Field }> {
  await newProject(page)
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Language' }).click()
  await page.getByRole('menu', { name: 'Language' }).getByRole('menuitemcheckbox', { name: 'Arabic', exact: true }).click()
  await expect(page.locator('.ed-statusbar .ed-statusbar-language')).toHaveText('Arabic')
  // The first section's paragraph, empty, as a writer starts.
  await page.locator('.ProseMirror .pc-para').first().click()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.waitForTimeout(SETTLE)
  const index = await paragraphAtCaret(page)
  expect(index, 'the caret is in a paragraph').toBeGreaterThanOrEqual(0)
  await expect(page.locator('.ProseMirror .pc-para').nth(index)).toHaveText('')
  const setting = await pageSetting(page)
  const control =
    kind === 'a plain page' ? await openPlainPage(page, { ...setting, index }) : await openControl(page, setting)
  await page.bringToFront()
  await page.locator('.ProseMirror .pc-para').nth(index).click()
  await page.waitForTimeout(SETTLE)
  return { control, studio: pageField(page, index) }
}

/** Runs the case in the control (brought to the front), then on the page. */
async function check(page: Page, body: Parameters<typeof qualify>[2], kind?: Control): Promise<void> {
  const { control, studio } = await openArabicPage(page, kind)
  await control.page.bringToFront()
  const wrapped: typeof body = async (run) => {
    await run.page.bringToFront()
    if (!run.isControl) await run.field.select(0)
    await body(run)
  }
  await qualify(control, studio, wrapped)
}

const NAMES = Object.keys(LINES) as LineName[]

/**
 * The cases whose keys go past the end of the paragraph with another below it, by engine, line
 * and case. A textarea has nothing below, so there the control is a plain editable page with
 * the studio's paragraphs and none of its code (`openPlainPage`). Each was measured with no
 * studio code at all on 2026-12-22: the engine itself does this on a page.
 */
const GOES_ON: Readonly<Record<string, string>> = {
  'firefox · Arabic, then English and digits · arrows':
    'A word move left (⌥←) over «يوم 12» stops at 25 on any editable page, and at 27 in a textarea.',
  'firefox · English, then Arabic · arrows':
    'The right arrow at the line\'s right end goes to the next paragraph; a textarea has none.',
  'webkit · Arabic punctuation and digits · arrows':
    'A word move left from «و456.» passes the full stop to the end of the next word, which is below; a textarea with a second line does the same.',
  'webkit · Arabic punctuation and digits · select':
    'A word extension (⌥⇧←) past «و456.» reaches to the same place.',
}

type CaseKind = 'arrows' | 'select'
const controlFor = (browserName: string, name: LineName, kind: CaseKind): Control =>
  GOES_ON[`${browserName} · ${name} · ${kind}`] ? 'a plain page' : 'a plain textarea'

test.describe('the Arabic typing qualification, at the desk', () => {
  // Every step waits for the engine, in two fields: some cases press a few hundred keys.
  test.beforeEach(() => test.setTimeout(300_000))

  for (const name of NAMES) {
    const line = LINES[name]

    test(`${name}: typed three ways`, async ({ page, browserName }) => {
      const ways: Way[] = browserName === 'chromium' ? ['keys', 'words', 'composition'] : ['keys', 'words']
      await check(page, async (run) => {
        for (const way of ways) {
          await run.type(line, way)
          // The caret stands after the last letter: the next key goes on from there.
          await run.type('!', 'keys')
          await run.select(0, line.length + 1)
          await run.press('Backspace')
        }
      })
    })

    test(`${name}: the arrows, a letter, a word and a line at a time`, async ({ page, browserName }) => {
      await check(page, async (run) => {
        await run.type(line, 'keys')
        const [right, left] = run.ends(line)
        await run.walk('ArrowRight')
        await run.walkFrom(left, 'ArrowLeft')
        await run.walkFrom(right, 'ArrowRight')
        // On from where the keys left the caret. A caret put by a script at a seam between
        // Arabic and English has no side of the seam, and Firefox moves from it by the side
        // it guesses; the keys always leave it on one.
        await run.walkFrom(right, 'Alt+ArrowRight')
        await run.walkFrom(left, 'Alt+ArrowLeft')
        await run.walkFrom(right, 'Alt+ArrowRight')
        if (run.besideAPage) await run.select(0)
        await run.press('Meta+ArrowLeft')
        await run.press('Meta+ArrowRight')
        await run.press('Meta+ArrowLeft')
        await run.press('Home')
        await run.press('End')
      }, controlFor(browserName, name, 'arrows'))
    })

    test(`${name}: Backspace and Delete, a character and a word at a time`, async ({ page }) => {
      await check(page, async (run) => {
        await run.type(line, 'keys')
        await run.walk('Backspace')
        await run.type(line, 'words')
        await run.select(0)
        await run.walk('Delete')
        await run.type(line, 'words')
        await run.walk('Alt+Backspace')
        await run.type(line, 'words')
        await run.select(0)
        await run.walk('Alt+Delete')
      })
    })

    test(`${name}: a double-click on each word and a triple-click`, async ({ page }) => {
      await check(page, async (run) => {
        await run.type(line, 'words')
        for (const at of wordMiddles(line)) await run.click(at, 2)
        await run.click(wordMiddles(line)[0]!, 3)
      })
    })

    test(`${name}: the arrows with Shift, a letter, a word and a line at a time`, async ({ page, browserName }) => {
      await check(page, async (run) => {
        await run.type(line, 'words')
        // Each extension walks to the line's edge and back, never past it.
        await run.select(line.length)
        await run.walk('Shift+ArrowRight')
        await run.walk('Shift+ArrowLeft')
        await run.select(line.length)
        await run.walk('Alt+Shift+ArrowRight')
        await run.walk('Alt+Shift+ArrowLeft')
        await run.select(0)
        await run.walk('Alt+Shift+ArrowLeft')
        await run.walk('Alt+Shift+ArrowRight')
        await run.select(line.length)
        await run.press('Meta+Shift+ArrowLeft')
        await run.press('Meta+Shift+ArrowRight')
      }, controlFor(browserName, name, 'select'))
    })
  }

  test('no delete takes a heading or another section with it, a character, a word or a line at a time', async ({
    page,
  }) => {
    // WebKit's word delete ends past the punctuation: before the last full stop of a section
    // it took the heading below, and undo did not give it back (found here, 2026-12-22).
    const { studio } = await openArabicPage(page)
    const line = LINES['Arabic punctuation and digits']
    const blocks = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('.ProseMirror .pc-para, .ProseMirror :is(h1, h2, h3, h4, h5, h6)')].map(
          (block) => `${block.tagName} ${block.textContent}`,
        ),
      )
    const press = async (key: string, times: number) => {
      for (let i = 0; i < times; i++) {
        await page.keyboard.press(key)
        await page.waitForTimeout(SETTLE)
      }
    }
    await page.bringToFront()
    await studio.select(0)
    await typeInto(page, `«${line}`, 'words')
    // A pause, so an undo takes back a delete and not the typing before it.
    await page.waitForTimeout(700)
    const whole = await blocks()
    const at = whole.indexOf(`P «${line}`)
    expect(at, 'the heading above, then the line').toBe(1)
    const others = whole.filter((_, index) => index !== at)
    const end = line.length + 1

    for (const [key, from, left] of [
      ['Alt+Delete', end - 1, `«${line.slice(0, -1)}`],
      ['Delete', end - 1, `«${line.slice(0, -1)}`],
      ['Alt+Backspace', 1, line],
      ['Meta+Backspace', 1, line],
      ['Backspace', 1, line],
    ] as const) {
      await studio.select(from)
      await page.waitForTimeout(700)
      await press(key, 4)
      const now = await blocks()
      expect(now[at], `${key}: the paragraph loses its own characters only`).toBe(`P ${left}`)
      expect(now.filter((_, index) => index !== at), `${key}: every heading and section stands`).toEqual(others)
      for (let i = 0; i < 6 && (await blocks())[at] !== whole[at]; i++) await press('Meta+z', 1)
      expect(await blocks(), `${key}: undo gives the line back`).toEqual(whole)
    }

    // From the heading: at its end, and past its last mark.
    const heading = page.locator('.ProseMirror :is(h1, h2, h3, h4, h5, h6)').first()
    const caretInHeading = (from: number) =>
      heading.evaluate((element, offset) => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        getSelection()!.collapse(walker.nextNode(), offset)
      }, from)
    const title = whole[0]!.split(' ')[1]!
    for (const key of ['Delete', 'Alt+Delete']) {
      await caretInHeading(title.length)
      await page.waitForTimeout(SETTLE)
      await press(key, 3)
      expect(await blocks(), `${key} at the heading's end takes nothing`).toEqual(whole)
    }

    // The control: two paragraphs of one section still join, as in any editor.
    await studio.select(end)
    await page.keyboard.press('Enter')
    await typeInto(page, 'سطر', 'words')
    expect((await blocks()).length).toBe(whole.length + 1)
    await press('Home', 1)
    await studio.select(end)
    await press('Alt+Delete', 1)
    expect((await blocks()).length, 'two paragraphs of one section join').toBe(whole.length)
  })

  test('a mark typed after its letter, at the end and with the caret moved back into a word', async ({ page }) => {
    await check(page, async (run) => {
      await run.type('كتب', 'keys')
      await run.type('َ', 'keys')
      // One letter back into the word, then a shadda and a fatha on the letter before the caret.
      await run.press('ArrowRight')
      await run.press('ArrowRight')
      await run.type('ّ', 'keys')
      await run.type('َ', 'keys')
      await run.press('ArrowLeft')
      await run.type('ُ', 'keys')
    })
  })

  test('undo takes a typed line back, and redo puts it back', async ({ page }) => {
    // How much one undo takes back is each history's own: Chromium's textarea takes back the
    // whole typed run, Firefox's the run after its first letter, and the page what was
    // typed since the last pause, as Word and Docs do (prosemirror-history's 500 ms). So the
    // page is held to its own earlier states: an undo returns exactly the words it had, every
    // mark on its letter, and a redo exactly the words it lost. The textarea's own steps are
    // printed beside them.
    const { control, studio } = await openArabicPage(page)
    const line = LINES.tashkeel
    const steps = async (field: typeof studio) => {
      await field.page.bringToFront()
      if (field.kind === 'the page') await field.select(0)
      const seen: string[] = []
      const step = async (key: string) => {
        await field.page.keyboard.press(key)
        await field.page.waitForTimeout(SETTLE * 2)
        seen.push((await field.read()).text)
      }
      await typeInto(field.page, line, 'keys')
      seen.push((await field.read()).text)
      await step('Meta+z')
      await step('Meta+Shift+z')
      for (let i = 0; i < 12; i++) {
        await field.page.keyboard.press('Backspace')
        await field.page.waitForTimeout(SETTLE)
      }
      await field.page.waitForTimeout(SETTLE)
      seen.push((await field.read()).text)
      await step('Meta+z')
      return seen
    }
    console.log(`THE TEXTAREA'S UNDO ${JSON.stringify(await steps(control))}`)
    const seen = await steps(studio)
    const deleted = seen[3]!
    expect(line.startsWith(deleted) && deleted.length < line.length, 'Backspace took the line\'s end').toBe(true)
    expect(seen, 'typed, undone, redone, twelve Backspaces, undone').toEqual([line, '', line, deleted, line])
  })

  test('copy and paste within the page gives back the same characters', async ({ page }) => {
    await check(page, async (run) => {
      run.lines = 1
      await run.type(LINES['Arabic, then English and digits'], 'words')
      await run.type(` ${LINES.tashkeel}`, 'words')
      const length = (await run.field.read()).text.length
      await run.select(0, length)
      await run.page.keyboard.press('Meta+c')
      await run.select(length)
      await run.page.keyboard.press('Enter')
      await run.page.waitForTimeout(SETTLE)
      await run.page.keyboard.press('Meta+v')
      await run.page.waitForTimeout(SETTLE * 3)
      run.lines = 2
      await run.snap('pasted on a new line')
      const state = await run.field.read(2)
      const [first, second] = state.text.split('\n')
      expect(second, 'the paste is the copied line, character for character').toBe(first)
      expect(second!.normalize('NFC')).toBe(first!.normalize('NFC'))
    })
  })

  test('copied from the page into plain text, and from plain text into the page, the characters are the same', async ({
    page,
  }) => {
    const { control, studio } = await openArabicPage(page)
    const text = `${LINES.tashkeel} ${LINES.ZWNJ} ${LINES['Arabic, then English and digits']}`

    // The control first: textarea to textarea, so a failure below is the page's, not the clipboard's.
    await control.page.bringToFront()
    await typeInto(control.page, text, 'words')
    await control.select(0, text.length)
    await control.page.keyboard.press('Meta+c')
    await control.select(text.length)
    await control.page.keyboard.press('Enter')
    await control.page.keyboard.press('Meta+v')
    await control.page.waitForTimeout(SETTLE * 3)
    expect((await control.read()).text, 'textarea to textarea').toBe(`${text}\n${text}`)

    // The page into the textarea.
    await page.bringToFront()
    await studio.select(0)
    await typeInto(page, text, 'words')
    expect((await studio.read()).text).toBe(text)
    await studio.select(0, text.length)
    await page.waitForTimeout(SETTLE)
    await page.keyboard.press('Meta+c')
    await control.page.bringToFront()
    await control.select(0, text.length * 2 + 1)
    await control.page.keyboard.press('Meta+v')
    await control.page.waitForTimeout(SETTLE * 3)
    expect((await control.read()).text, 'the page to plain text').toBe(text)

    // The textarea into the page, on an empty line after the first.
    await control.select(0, text.length)
    await control.page.keyboard.press('Meta+c')
    await page.bringToFront()
    await studio.select(text.length)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(SETTLE)
    await page.keyboard.press('Meta+v')
    await page.waitForTimeout(SETTLE * 3)
    expect((await studio.read(2)).text, 'plain text to the page').toBe(`${text}\n${text}`)
  })

  test('a paste from Word lands as its words, one paragraph for each of Word\'s, each in its direction', async ({
    page,
  }) => {
    // What Word for Mac puts on the clipboard for two Arabic paragraphs, the second with an
    // English word: its HTML (the `MsoNormal` paragraphs, `dir=RTL`, `lang=AR-SA` runs, Word's
    // namespaces and conditional comment) and its plain text, lines ended with CR LF.
    const paragraphs = ['هذه فقرة من وورد.', 'فيها كلمة Word بالإنجليزية.']
    const html =
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" ' +
      'xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><meta name=ProgId content=Word.Document>' +
      '<meta name=Generator content="Microsoft Word 15"><!--[if gte mso 9]><xml><w:WordDocument><w:View>Normal</w:View>' +
      '</w:WordDocument></xml><![endif]--><style><!-- p.MsoNormal {margin:0cm; font-size:12.0pt; ' +
      'font-family:"Calibri",sans-serif;} --></style></head><body lang=EN-US style="tab-interval:36.0pt">' +
      '<!--StartFragment--><p class=MsoNormal dir=RTL style="text-align:right;direction:rtl;unicode-bidi:embed">' +
      `<span lang=AR-SA style="font-family:Arial,sans-serif">${paragraphs[0]}</span><span dir=LTR><o:p></o:p></span></p>` +
      '<p class=MsoNormal dir=RTL style="text-align:right;direction:rtl;unicode-bidi:embed"><span lang=AR-SA ' +
      'style="font-family:Arial,sans-serif">فيها كلمة </span><span dir=LTR>Word</span><span lang=AR-SA ' +
      'style="font-family:Arial,sans-serif"> بالإنجليزية.</span></p><!--EndFragment--></body></html>'
    const plain = paragraphs.join('\r\n')
    await check(page, async (run) => {
      // Word's copy, made in the control's page: a copy there writes Word's two flavours to
      // the system's clipboard, as Word does.
      await copyAsWord(run.isControl ? run.page : controlPageOf(run.page), html, plain)
      await run.page.bringToFront()
      if (!run.isControl) await run.field.select(0)
      run.lines = 2
      await run.page.keyboard.press('Meta+v')
      await run.page.waitForTimeout(SETTLE * 4)
      await run.snap('pasted from Word')
    })
  })

  test('a quote taken from a material reads back as the source\'s words', async ({ page }) => {
    const quote = 'إِنَّ الكِتَابَةَ صَنْعَةٌ تُتْقَنُ بِالمِرَانِ'
    const source = [
      'قال الكاتب في مقابلته الأخيرة كلاما عن صنعته.',
      `ثم قال: ${quote}، وسكت قليلا قبل أن يكمل حديثه عن الكتب.`,
    ]
    const { control, studio } = await openArabicPage(page)
    // The material: the Navigator's "+" ▸ Paste text, as `materials.spec.ts` adds one.
    await page.locator('[data-materials-branch]').hover()
    await page.getByRole('button', { name: 'Add material' }).click()
    await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
    const pane = page.locator('#mr-pane')
    await expect(pane.getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
    await page.keyboard.insertText(source[0]!)
    await page.keyboard.press('Enter')
    await page.keyboard.insertText(source[1]!)
    await page.keyboard.press('Escape')
    await expect(pane.locator('.mr-page--editing')).toHaveCount(0)

    // The control: the quote copied from the source's own reading page into plain text.
    await dragAcross(page, '#mr-pane .mr-page', quote)
    await page.keyboard.press('Meta+c')
    await control.page.bringToFront()
    await control.page.keyboard.press('Meta+v')
    await control.page.waitForTimeout(SETTLE * 3)
    expect((await control.read()).text, 'copied from the source').toBe(quote)

    // The page: the caret in the writer's paragraph, the quote taken in, then copied out.
    await page.bringToFront()
    await studio.select(0)
    await dragAcross(page, '#mr-pane .mr-page', quote)
    await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
    const passage = page.locator('.ProseMirror .pc-source-passage')
    await expect(passage).toHaveText(quote)
    expect((await studio.read()).text, 'the quote in the page').toBe(quote)
    await studio.select(0, quote.length)
    await page.keyboard.press('Meta+c')
    await control.page.bringToFront()
    await control.select(0, quote.length)
    await control.page.keyboard.press('Meta+v')
    await control.page.waitForTimeout(SETTLE * 3)
    expect((await control.read()).text, 'copied from the page').toBe(quote)
  })

  test('a composition with Bold on comes out whole, in bold', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium lets a test drive an input method (CDP Input.imeSetComposition).')
    await check(page, async (run) => {
      await run.press('Meta+b')
      await run.type(LINES.arabic, 'composition')
      await run.type(' ', 'composition')
      await run.type(LINES.tashkeel, 'composition')
      if (!run.isControl) {
        await expect(run.page.locator('.ProseMirror strong').first()).toHaveText(`${LINES.arabic} ${LINES.tashkeel}`)
      }
    })
  })
})

/** The textarea's page, from the studio's page: the other page of the same context. */
function controlPageOf(studio: Page): Page {
  const other = studio.context().pages().find((candidate) => candidate !== studio)
  if (!other) throw new Error('the control page is gone')
  return other
}

/** Puts `html` and `plain` on the system's clipboard as one copy, the way Word writes both. */
async function copyAsWord(page: Page, html: string, plain: string): Promise<void> {
  await page.bringToFront()
  const keep = await page.evaluate(
    ({ html, plain }) => {
      const field = document.querySelector('textarea')!
      const was = [field.selectionStart, field.selectionEnd] as const
      const words = document.createElement('p')
      words.textContent = 'Word'
      document.body.append(words)
      const range = document.createRange()
      range.selectNodeContents(words)
      getSelection()!.removeAllRanges()
      getSelection()!.addRange(range)
      document.addEventListener(
        'copy',
        (event) => {
          event.clipboardData!.setData('text/html', html)
          event.clipboardData!.setData('text/plain', plain)
          event.preventDefault()
          words.remove()
        },
        { once: true },
      )
      return was
    },
    { html, plain },
  )
  await page.keyboard.press('Meta+c')
  await page.waitForTimeout(SETTLE)
  await page.evaluate(([start, end]) => {
    const field = document.querySelector('textarea')!
    field.focus()
    field.setSelectionRange(start, end)
  }, keep)
}

/** A mouse drag across `words` in `container` (as `materials.spec.ts` selects in a source). */
async function dragAcross(page: Page, container: string, words: string): Promise<void> {
  const ends = await page.evaluate(
    ({ container, words }) => {
      const root = document.querySelector(container)!
      const text = root.textContent ?? ''
      const start = text.indexOf(words)
      const end = start + words.length
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let offset = 0
      let first: DOMRect | null = null
      let last: DOMRect | null = null
      for (let at = walker.nextNode(); at; at = walker.nextNode()) {
        const length = at.textContent!.length
        const range = document.createRange()
        if (!first && start < offset + length) {
          range.setStart(at, start - offset)
          range.setEnd(at, start - offset + 1)
          first = range.getClientRects()[0] ?? null
        }
        if (!last && end - 1 < offset + length) {
          range.setStart(at, end - 1 - offset)
          range.setEnd(at, end - offset)
          const rects = range.getClientRects()
          last = rects[rects.length - 1] ?? null
        }
        offset += length
      }
      const rtl = getComputedStyle(root).direction === 'rtl'
      if (!first || !last) return null
      return {
        from: { x: rtl ? first.right - 0.5 : first.left + 0.5, y: first.top + first.height / 2 },
        to: { x: rtl ? last.left + 0.5 : last.right - 0.5, y: last.top + last.height / 2 },
      }
    },
    { container, words },
  )
  expect(ends, `the words "${words}" are on screen`).not.toBeNull()
  await page.mouse.move(ends!.from.x, ends!.from.y)
  await page.mouse.down()
  await page.mouse.move(ends!.to.x, ends!.to.y, { steps: 12 })
  await page.mouse.up()
  await page.waitForTimeout(SETTLE * 2)
}
