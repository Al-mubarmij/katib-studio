/**
 * A TAP BESIDE A LINE PUTS THE CARET AT THAT LINE'S END (ADR 0003, ADR 0247).
 *
 * WebKit moves a tapped caret to the edge of a word. At the end of a right-to-left line on a
 * page that keeps its spaces it takes the next line's first word instead, so a tap in the
 * empty space after a short Arabic line landed in the next paragraph, or in the next section
 * (`canvas/caret.ts`, `keepTapOnItsLine`). Every case here is a finger's tap on the page as a
 * writer sees it, in Arabic and in English, in the phone's two engines.
 */
import { expect, test, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openStudio } from './phoneHelpers'
import { openLibrary } from './library'

test.use({ serviceWorkers: 'block' })

const NOW = '2026-12-20T09:00:00.000Z'
const WORK = {
  ar: {
    title: 'الفيضان',
    sections: [
      ['الليل', 'ارتفع النهر.\n\nلم ينم أحد.'],
      ['النهار', 'رأوا الماء.\n\nوقف الناس على الضفة ينظرون إلى الماء وهو يغطي الحقول والبيوت القريبة، ولم يتكلم أحد منهم حتى غابت الشمس.\n\nعادوا.'],
      ['المساء', 'انحسر الماء.'],
    ],
  },
  en: {
    title: 'The flood',
    sections: [
      ['The night', 'The river rose.\n\nNobody slept.'],
      ['The day', 'They saw it.\n\nPeople stood on the bank and watched the water cover the fields and the houses closest to the river, and none of them spoke until sunset.\n\nThey left.'],
      ['The evening', 'It fell.'],
    ],
  },
} as const
type Lang = keyof typeof WORK

async function open(page: Page, lang: Lang): Promise<void> {
  const { title, sections } = WORK[lang]
  await openStudio(page)
  await putRecord(page, 'documents', {
    id: 'flood', projectId: 'flood-project', title, formatId: 'format.long-video', status: 'draft', notes: '',
    createdAt: NOW, updatedAt: NOW, sections: sections.map(([name, body], i) => ({ id: `s${i}`, title: name, body })),
  })
  await putRecord(page, 'projects', {
    id: 'flood-project', title, createdAt: NOW, updatedAt: NOW, documentIds: ['flood'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', language: [lang] },
  })
  await openLibrary(page)
  await page.getByText(title, { exact: true }).first().tap()
  await page.locator('.phone-project-screen .phone-item').filter({ hasText: title }).first().tap()
  await page.locator('.pc-para').first().waitFor()
  await page.waitForTimeout(600)
}

interface Line { block: number; from: number; to: number; left: number; right: number; y: number }

/** Every line of words on the page: whose block, which letters, and where it is drawn. */
const lines = (page: Page): Promise<Line[]> =>
  page.evaluate(() => {
    const out: { block: number; from: number; to: number; left: number; right: number; y: number }[] = []
    document.querySelectorAll('.pc-heading-text, .pc-para').forEach((block, index) => {
      const text = document.createTreeWalker(block, NodeFilter.SHOW_TEXT).nextNode()
      if (!(text instanceof Text)) return
      let line: { block: number; from: number; to: number; left: number; right: number; y: number } | null = null
      for (let at = 0; at < text.length; at++) {
        if (/\s/.test(text.data[at]!)) continue
        const range = document.createRange()
        range.setStart(text, at)
        range.setEnd(text, at + 1)
        const box = range.getBoundingClientRect()
        const y = (box.top + box.bottom) / 2
        if (!line || Math.abs(line.y - y) > box.height / 2) out.push((line = { block: index, from: at, to: at + 1, left: box.left, right: box.right, y }))
        line.to = at + 1
        line.left = Math.min(line.left, box.left)
        line.right = Math.max(line.right, box.right)
      }
    })
    return out
  })

const caret = (page: Page): Promise<{ block: number; offset: number }> =>
  page.evaluate(() => {
    const { anchorNode, anchorOffset } = getSelection()!
    const at = anchorNode instanceof Element ? anchorNode : anchorNode?.parentElement
    const block = at?.closest('.pc-heading-text, .pc-para')
    if (!anchorNode || !block) return { block: -1, offset: -1 }
    const before = document.createRange()
    before.setStart(block, 0)
    before.setEnd(anchorNode, anchorOffset)
    return { block: [...document.querySelectorAll('.pc-heading-text, .pc-para')].indexOf(block), offset: before.toString().length }
  })

async function tap(page: Page, x: number, y: number): Promise<{ block: number; offset: number }> {
  // Each tap is the first one: the keyboard is away, as when the writer comes back to the page.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await page.waitForTimeout(550)
  await page.touchscreen.tap(x, y)
  await page.waitForTimeout(200)
  return caret(page)
}

for (const lang of ['ar', 'en'] as const) {
  test(`a tap beside a line, beside a heading and between parts, in ${lang === 'ar' ? 'Arabic' : 'English'}`, async ({ page }) => {
    test.setTimeout(120_000)
    await open(page, lang)
    const drawn = await lines(page)
    const width = page.viewportSize()!.width
    const headings = await page.locator('.pc-heading-text, .pc-para').evaluateAll((all) => all.map((el) => el.matches('.pc-heading-text')))
    const lastOf = (block: number) => drawn.filter((line) => line.block === block).at(-1)!
    for (const line of drawn) {
      const name = `block ${line.block}, letters ${line.from} to ${line.to}`
      const room = lang === 'ar' ? line.left : width - line.right
      // Where a heading ends stands its own ⋮, so a tap beside one is close to its words.
      const away = headings[line.block] ? 24 : Math.max(8, room - 28)
      if (room > 30) {
        // Twice, since the second tap finds the caret where the first one put it.
        for (const time of ['first', 'second']) {
          const end = await tap(page, lang === 'ar' ? line.left - away : line.right + away, line.y)
          // A line broken at a space ends on either side of the space.
          const breaks = drawn.some((next) => next.block === line.block && next.from > line.from)
          expect.soft([line.to, breaks ? line.to + 1 : line.to], `${name}: the line's end, the ${time} tap`).toContain(end.block === line.block ? end.offset : `in block ${end.block}`)
        }
      }
      const start = await tap(page, lang === 'ar' ? width - 3 : 3, line.y)
      expect.soft(start, `${name}: the line's start`).toEqual({ block: line.block, offset: line.from })
    }
    // The gap under a part's last line belongs to the writing it is nearest to.
    for (const [block, isHeading] of headings.entries()) {
      if (!isHeading || block === 0) continue
      const above = lastOf(block - 1)
      const box = (await page.locator('.pc-heading-text, .pc-para').nth(block - 1).boundingBox())!
      for (const x of [28, width - 80]) {
        const got = await tap(page, x, box.y + box.height + 6)
        expect.soft(got, `the gap above part ${block}, at ${x}`).toEqual({ block: above.block, offset: above.to })
      }
    }
  })

  test(`two quick taps beside a line stay in it, in ${lang === 'ar' ? 'Arabic' : 'English'}`, async ({ page }) => {
    await open(page, lang)
    const before = await page.locator('.pc-heading-text, .pc-para').allInnerTexts()
    const width = page.viewportSize()!.width
    for (const line of (await lines(page)).filter(({ left, right }) => (lang === 'ar' ? left : width - right) > 80)) {
      await page.waitForTimeout(600)
      const x = lang === 'ar' ? line.left - 24 : line.right + 24
      await page.touchscreen.tap(x, line.y)
      await page.waitForTimeout(60)
      await page.touchscreen.tap(x, line.y)
      await page.waitForTimeout(200)
      const reached = await page.evaluate(() => [...document.querySelectorAll('.pc-heading-text, .pc-para')].flatMap((block, at) => (getSelection()!.containsNode(block, true) ? [at] : [])))
      expect.soft(reached, `block ${line.block}, letters ${line.from} to ${line.to}`).toEqual([line.block])
    }
    expect(await page.locator('.pc-heading-text, .pc-para').allInnerTexts()).toEqual(before)
  })
}
