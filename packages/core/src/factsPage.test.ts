import { describe, expect, it } from 'vitest'
import { answerers, pageAnswersOntoDocument } from './answers'
import type { StudioDocument } from './document'
import { factsOnPage, shownAt } from './factPlaces'
import { newFact, pageOfFact, sayFact, settleFact, withCommentsOf, type Fact } from './projectFacts'
import { ignorePlace } from './ignoredPlaces'
import { asksOfFacts, claimsToReview, factsPageHtml, placesShown, sentenceRound, type FactsPage } from './factsPage'
import { pageCommentsOntoDocument } from './pageComments'

const NOW = '2026-03-01T00:00:00.000Z'
const cancel: Fact = {
  ...sayFact(newFact('ألغِ متى شئت', 'ar', { id: 'cancel', now: NOW, wordingId: 'a' }), 'en', 'Cancel any time', { id: 'b', now: NOW }),
  condition: 'قبل ظهر الثلاثاء',
  proof: { id: 'p', materialId: 'm', start: 0, end: 5, quote: 'خطوة واحدة في الحساب', prefix: 'SECRET-PREFIX', suffix: 'SECRET-SUFFIX', state: 'attached' },
}
const doc: StudioDocument = {
  id: 'page', title: 'الصفحة، العربية', formatId: '', status: 'draft', createdAt: '', updatedAt: '',
  sections: [{ id: 's', title: 'SECRET-PART', body: 'سطر قبله.\nالاشتراك شهري. وألغِ متى شئت. ولا رسوم.\nوألغِ متى شئت.' }],
}
const input = (facts: readonly Fact[], over: Partial<FactsPage> = {}): FactsPage => ({
  project: 'روا في الرياض', from: 'نورة', language: { code: 'ar', dir: 'rtl' },
  facts: facts.map((fact) => ({ fact, places: factsOnPage(doc, [fact]).map((place) => ({ page: doc.title, place })) })), ...over,
})

describe('facts sent as a page', () => {
  it('runs the word before a sender the page\'s way, though the name is in other letters', () => {
    expect(factsPageHtml(input([cancel], { from: 'Noura' }))).toContain('</bdi> · من <bdi dir="ltr" lang="en">Noura</bdi></p>')
  })
  it('has each fact in both languages, its condition, its proof and the sentence round it, each marked for an answer', () => {
    const html = factsPageHtml(input([cancel, { ...cancel, id: 'other' }]))
    for (const words of ['ادعاءان للمراجعة', '1 من 2', '2 من 2', 'Cancel any time', 'فقط إذا', 'قبل ظهر الثلاثاء', 'الإثبات', 'خطوة واحدة في الحساب', 'الصفحة، العربية']) expect(html).toContain(words)
    expect(html).toContain('و<mark>ألغِ متى شئت</mark>')
    // Neither the line before nor the sentence after.
    expect(html).not.toContain('سطر قبله')
    expect(html).not.toContain('ولا رسوم')
    expect(html.match(/data-answer=/g)).toHaveLength(2)
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toMatch(/<pre class="script said" dir="ltr" lang="en">Cancel any time/)
  })

  it('gives each line of a condition in two languages the way it runs', () => {
    const html = factsPageHtml(input([{ ...cancel, condition: '214 عميلًا في الأردن\n214 customers in Jordan' }]))
    expect(html).toContain('<span dir="auto" style="display:block">214 عميلًا في الأردن\n</span><span dir="auto" style="display:block">214 customers in Jordan</span>')
    // One language, or a line with no letters beside it, is one text.
    expect(factsPageHtml(input([{ ...cancel, condition: 'قبل ظهر الثلاثاء\n12:00' }]))).toContain('>قبل ظهر الثلاثاء\n12:00</pre>')
  })

  it('shows the places that still say it as it was, and not one that does on purpose', () => {
    const price = sayFact(newFact('89 riyals', 'en', { id: 'price', now: NOW, wordingId: 'a' }), 'en', '109 riyals', { id: 'b', now: '2026-03-02T00:00:00.000Z' })
    const said = { ...doc, sections: [{ id: 's', title: '', body: 'Now 109 riyals.\nOnly 89 riyals.\nIt was 89 riyals.' }] }
    const [, , last] = factsOnPage(said, [price])
    const shown = placesShown(factsOnPage(ignorePlace(said, price.id, shownAt(last!)), [price]), price)
    expect(shown.map(({ line }) => line)).toEqual(['Now 109 riyals.', 'Only 89 riyals.'])
  })

  it('carries nothing of a fact but what is sent', () => {
    const full = { ...settleFact(cancel, 'settled', { by: 'SECRET-BY', on: '2026-03-02', now: NOW }), name: 'SECRET-NAME', source: 'SECRET-SOURCE', why: 'SECRET-WHY', 'wording:old': { language: 'ar' as const, words: 'SECRET-OLD', at: '2025-01-01' }, comments: [{ id: 'c', body: 'SECRET-COMMENT', state: 'open' as const, createdAt: NOW, updatedAt: NOW, anchor: { id: 'x', sectionId: '', start: 0, end: 1, quote: 'SECRET-QUOTE', prefix: '', suffix: '', state: 'detached' as const } }] }
    expect(factsPageHtml(input([full]))).not.toContain('SECRET')
  })

  it('an answer lands on its fact and covers the words it was given for; a comment lands on them too', () => {
    const asks = asksOfFacts([{ ...cancel, id: 'first' }, cancel])
    expect(asks[1]).toMatchObject({ on: '2', documentId: 'cancel', covers: [{ body: 'Cancel any time' }, { body: 'ألغِ متى شئت' }, { body: 'قبل ظهر الثلاثاء' }] })
    const origin = { id: 'link', forWhom: 'المحامي' }
    const page = pageAnswersOntoDocument(pageOfFact(cancel), origin, asks, [{ id: 'one', on: '2', said: 'approved', body: '', authorName: 'المحامي', authorDir: 'rtl', createdAt: NOW }])
    const answered = withCommentsOf(cancel, pageCommentsOntoDocument(page, origin, [{ id: 'two', sectionId: 'cancel/en', start: 0, end: 6, quote: 'Cancel', prefix: '', suffix: ' any time', body: 'Stop?', authorName: 'المحامي', authorDir: 'rtl', createdAt: NOW }]).document)
    expect(answered.comments).toHaveLength(2)
    expect(answered.comments![0]!.fromSentPage).toEqual(origin)
    expect(answerers(pageOfFact(answered))).toMatchObject([{ name: 'المحامي', approved: 3 }])
    // Said another way: that yes is not a yes to it.
    expect(answerers(pageOfFact(sayFact(answered, 'ar', 'ألغِ في أي وقت', { id: 'c', now: '2026-03-04T00:00:00.000Z' })))).toMatchObject([{ approved: 2 }])
  })

  it('counts them in good Arabic', () => {
    expect([1, 2, 3, 11, 100].map((count) => claimsToReview(count, true))).toEqual(['ادعاء واحد للمراجعة', 'ادعاءان للمراجعة', '3 ادعاءات للمراجعة', '11 ادعاءً للمراجعة', '100 ادعاء للمراجعة'])
    expect([1, 2].map((count) => claimsToReview(count, false))).toEqual(['1 claim to review', '2 claims to review'])
  })

  it('takes every sentence the words run over', () => {
    expect(sentenceRound({ line: 'One. Two three. Four.', shown: { at: 9, end: 20 } })).toEqual({ text: 'Two three. Four.', at: 4, end: 15 })
  })
})
