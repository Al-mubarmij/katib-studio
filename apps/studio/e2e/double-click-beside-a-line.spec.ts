/**
 * A DOUBLE-CLICK BESIDE THE END OF A LINE SELECTS ITS LAST WORD (ADR 0003).
 *
 * Chromium and WebKit select the break after the line there, so the next letter typed joined the
 * next paragraph, or the next part's title and words, to this one (`canvas/caret.ts`,
 * `takeLastWordOfLine`). What it must not change is checked beside it: a word double-clicked, a
 * triple click, a drag from part to part and Select all.
 */
import { expect, test, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary } from './library'

test.use({ serviceWorkers: 'block' })

const NOW = '2026-12-20T09:00:00.000Z'
const WORK = {
  en: {
    title: 'The flood',
    sections: [['The night', 'The river rose.\n\nNobody slept\nuntil dawn'], ['The day', 'They saw it.\n\nThey left (all of them)'], ['The evening', 'It fell.']],
    // What a double-click takes beside each line, headings among them.
    ends: ['night', '.', 'slept', 'dawn', 'day', '.', ')', 'evening', '.'],
  },
  ar: {
    title: 'الفيضان',
    sections: [['الليل', 'ارتفع النهر.\n\nلم ينم أحد\nحتى الفجر'], ['النهار', 'رأوا الماءَ.\n\nعادوا (كلهم)'], ['المساء', 'انحسر الماء؟']],
    ends: ['الليل', '.', 'أحد', 'الفجر', 'النهار', '.', ')', 'المساء', '؟'],
  },
} as const
type Lang = keyof typeof WORK

const blocks = (page: Page) => page.locator('.pc-heading-text, .pc-para')
const words = (page: Page) => blocks(page).allInnerTexts()
const selected = (page: Page) => page.evaluate(() => getSelection()!.toString())
const whole = (page: Page) => page.evaluate(() => [...document.querySelectorAll('.pc-heading-text, .pc-para')].filter((block) => getSelection()!.containsNode(block, true)).length)

async function open(page: Page, lang: Lang): Promise<void> {
  const { title, sections } = WORK[lang]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'flood', projectId: 'flood-project', title, formatId: 'format.long-video', status: 'draft', notes: '',
    createdAt: NOW, updatedAt: NOW, sections: sections.map(([name, body], i) => ({ id: `s${i}`, title: name, body })),
  })
  await putRecord(page, 'projects', {
    id: 'flood-project', title, createdAt: NOW, updatedAt: NOW, documentIds: ['flood'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', language: [lang] },
  })
  await openLibrary(page)
  await page.getByText(title, { exact: true }).first().click()
  await blocks(page).first().waitFor()
  await page.waitForTimeout(600)
}

/** Each line of the page, by where its last letter is drawn. */
const lineEnds = (page: Page, lang: Lang) =>
  page.evaluate((rtl) => {
    const out: { x: number; y: number }[] = []
    for (const block of document.querySelectorAll('.pc-heading-text, .pc-para')) {
      const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) {
        if (!(walk.currentNode as Text).data.trim()) continue
        const range = document.createRange()
        range.selectNodeContents(walk.currentNode)
        const box = range.getBoundingClientRect()
        out.push({ x: rtl ? box.left : box.right, y: (box.top + box.bottom) / 2 })
      }
    }
    return out
  }, lang === 'ar')

for (const lang of ['en', 'ar'] as const) {
  const { ends, sections } = WORK[lang]
  const out = lang === 'ar' ? -1 : 1

  test(`${lang}: beside every line a double-click takes its last word, and the page keeps its parts`, async ({ page }) => {
    await open(page, lang)
    const before = await words(page)
    const lines = await lineEnds(page, lang)
    expect(lines).toHaveLength(ends.length)
    for (const [at, line] of lines.entries()) {
      for (const away of [24, 120]) {
        await page.waitForTimeout(600)
        await page.mouse.dblclick(line.x + out * away, line.y)
        await expect.poll(() => selected(page), `line ${at}, ${away} away`).toBe(ends[at])
        expect(await whole(page), `line ${at}: one block`).toBe(1)
      }
    }
    // What is typed next goes into this line and nothing else moves: the last line of a part.
    await page.waitForTimeout(600)
    await page.mouse.dblclick(lines[3]!.x + out * 40, lines[3]!.y)
    await expect.poll(() => selected(page)).toBe(ends[3])
    await page.keyboard.type('zz')
    await expect.poll(() => words(page)).toEqual(before.map((text, at) => (at === 2 ? text.replace(ends[3], 'zz') : text)))
    // And at an empty paragraph, where there is no word to take.
    await page.keyboard.press('Enter')
    const empty = blocks(page).nth(3)
    await expect(empty).toHaveText('')
    await page.waitForTimeout(600)
    const box = (await empty.boundingBox())!
    await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForTimeout(100)
    await page.keyboard.type('yy')
    await expect(empty).toHaveText('yy')
    await expect(page.locator('.pc-section')).toHaveCount(sections.length)
  })

  test(`${lang}: a word, a paragraph, a drag across parts and Select all are as they were`, async ({ page, browserName }) => {
    await open(page, lang)
    const [first] = await lineEnds(page, lang)
    const body = blocks(page).nth(1)
    const paragraph = await body.innerText()
    const wordAt = (n: number, word: string) =>
      blocks(page).nth(n).evaluate((block, word) => {
        const text = document.createTreeWalker(block, NodeFilter.SHOW_TEXT).nextNode() as Text
        const range = document.createRange()
        range.setStart(text, text.data.indexOf(word))
        range.setEnd(text, text.data.indexOf(word) + word.length)
        const box = range.getBoundingClientRect()
        return { left: box.left, right: box.right, x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 }
      }, word)
    const second = paragraph.split(' ')[1]!.replace('.', '')
    const inside = await wordAt(1, second)
    await page.mouse.dblclick(inside.x, inside.y)
    await expect.poll(async () => (await selected(page)).trim()).toBe(second)

    await page.waitForTimeout(600)
    await page.mouse.click((await lineEnds(page, lang))[1]!.x + out * 40, inside.y, { clickCount: 3 })
    await expect.poll(async () => (await selected(page)).trim()).toBe(paragraph)

    // From a word of the first part to a word of the second. Words that are selected would be
    // carried by the drag, so the caret stands elsewhere first.
    await page.waitForTimeout(600)
    await page.mouse.click(first!.x - out * 6, first!.y)
    const from = await wordAt(1, second)
    const to = await wordAt(4, sections[1][1].split(' ')[0]!)
    await page.waitForTimeout(600)
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(from.x, from.y + 20, { steps: 4 })
    await page.mouse.move(to.x, to.y, { steps: 8 })
    await page.mouse.up()
    await expect.poll(() => whole(page)).toBeGreaterThanOrEqual(4)

    // A double-click held and dragged back from beside the line takes the words it passes.
    if (browserName !== 'firefox') {
      await page.waitForTimeout(600)
      const beside = (await lineEnds(page, lang))[1]!
      const start = await wordAt(1, paragraph.split(' ')[0]!)
      await page.mouse.click(beside.x + out * 40, beside.y)
      await page.mouse.move(beside.x + out * 40, beside.y)
      await page.mouse.down({ clickCount: 2 })
      await page.mouse.move(start.x, start.y, { steps: 8 })
      await page.mouse.up({ clickCount: 2 })
      await expect.poll(async () => (await selected(page)).trim()).toContain(paragraph)
    }

    await page.waitForTimeout(600)
    await page.mouse.click(inside.x, inside.y)
    await page.waitForTimeout(100)
    await page.keyboard.press('ControlOrMeta+a')
    await expect.poll(async () => (await selected(page)).trim()).toContain(paragraph)
  })
}
