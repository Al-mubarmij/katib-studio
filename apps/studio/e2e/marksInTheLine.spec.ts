/**
 * The marks that stand in a line of the writing (ADR 0073, ADR 0091): the pronunciation guide after a
 * word and the breath mark at a place. The comma after a mark keeps to its line at every width, and
 * the mark's gap is on the side of the word it follows, in English and in Arabic.
 */
import { expect, test, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

const NOW = '2026-12-24T09:00:00.000Z'
const WORDS = {
  en: { body: 'We went down to the harbour with Szczecin, and the whole town came out to see it.', word: 'Szczecin', respelling: 'SHCHEH-cheen' },
  ar: { body: 'نزلنا إلى الميناء مع شتشيتسين، وخرجت المدينة كلها لتراه من بعيد في ذلك اليوم.', word: 'شتشيتسين', respelling: 'SHCHEH-cheen' },
} as const

async function openWith(page: Page, language: 'en' | 'ar', marks: 'guide' | 'breath') {
  const { body, word, respelling } = WORDS[language]
  const start = body.indexOf(word)
  const end = start + word.length
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'marks-one', projectId: 'marks-project', title: 'Marks', formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: [{ id: 'one-s1', title: 'Opening', body }],
    ...(marks === 'breath'
      ? { breathMarks: [{ id: 'b1', sectionId: 'one-s1', position: end }] }
      : {
          deliverables: {
            terms: [{
              id: 't1', term: word, respelling,
              anchor: { id: 't1-a', sectionId: 'one-s1', start, end, quote: word, prefix: body.slice(Math.max(0, start - 32), start), suffix: body.slice(end, end + 32), state: 'attached' },
            }],
          },
        }),
  })
  await putRecord(page, 'projects', { id: 'marks-project', title: 'Marks', createdAt: NOW, updatedAt: NOW, documentIds: ['marks-one'], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video' } })
  await reloadInLibrary(page)
  await page.locator('.project-card').first().click()
  await expect(page.locator(marks === 'guide' ? '.ed-pronunciation-marker' : '.ed-breath-marker')).toHaveCount(1)
}

/** At each width of the paragraph: is the comma on the mark's line, and how wide is the gap on the
 *  word's side, where the mark and the word share a line. */
const measure = (page: Page, selector: string, rtl: boolean) =>
  page.evaluate(
    ({ selector, rtl }) => {
      const mark = document.querySelector<HTMLElement>(selector)!
      const paragraph = mark.closest<HTMLElement>('.pc-para')!
      const texts = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
      const before: Text[] = []
      let after: Text | null = null
      while (texts.nextNode()) {
        const text = texts.currentNode as Text
        if (mark.contains(text) || text.data === '') continue
        if (text.compareDocumentPosition(mark) & Node.DOCUMENT_POSITION_FOLLOWING) before.push(text)
        else after ??= text
      }
      const letter = (text: Text, at: number) => {
        const range = document.createRange()
        range.setStart(text, at)
        range.setEnd(text, at + 1)
        return range.getBoundingClientRect()
      }
      const word = before.at(-1)!
      const lost: number[] = []
      const gaps: number[] = []
      for (let width = 220; width <= 640; width += 3) {
        paragraph.style.width = `${width}px`
        const box = mark.getBoundingClientRect()
        const comma = letter(after!, 0)
        if (comma.top > box.bottom - 2) lost.push(width)
        const last = letter(word, word.data.length - 1)
        if (last.bottom > box.top + 2 && box.bottom > last.top + 2) gaps.push(rtl ? last.left - box.right : box.left - last.right)
      }
      paragraph.style.width = ''
      return { comma: after!.data[0], lost, narrowest: Math.min(...gaps), widest: Math.max(...gaps), seen: gaps.length }
    },
    { selector, rtl },
  )

for (const language of ['en', 'ar'] as const) {
  for (const marks of ['guide', 'breath'] as const) {
    test(`${language}: the ${marks} stands beside its word, and the comma stays with it at every width`, async ({ page }) => {
      await openWith(page, language, marks)
      const found = await measure(page, marks === 'guide' ? '.ed-pronunciation-marker' : '.ed-breath-marker', language === 'ar')
      expect(found.comma).toBe(language === 'ar' ? '،' : ',')
      expect(found.lost).toEqual([])
      expect(found.seen).toBeGreaterThan(20)
      // The box starts after its own gap, so the space between the word and the mark is that gap.
      expect(found.narrowest).toBeGreaterThan(1)
      expect(found.widest).toBeLessThan(8)
    })
  }
}
