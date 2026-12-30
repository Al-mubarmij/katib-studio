import { describe, expect, it } from 'vitest'
import type { Section, StudioDocument } from './document'
import { addFact, changeFact, newFact, sayFact, linkToFact, nameOfFact, type Fact } from './projectFacts'
import { canSayNow, factChanges, factsOnPage, findFacts, saysNow } from './factPlaces'
import { changePage, searchedBrief, searchedPage } from './projectPlaces'

const T = (day: number) => `2026-01-${String(day).padStart(2, '0')}T09:00:00.000Z`
let n = 0
const fact = (id: string, words: string, other?: string): Fact => {
  const one = newFact(words, 'en', { id, now: T(1), wordingId: `${id}-1` })
  return other ? sayFact(one, /\p{Script=Arabic}/u.test(other) ? 'ar' : 'en', other, { id: `${id}-2`, now: T(1) }) : one
}
const page = (...bodies: string[]): StudioDocument =>
  ({ id: `d${(n += 1)}`, title: 'Page', formatId: 'f', status: 'draft', createdAt: T(1), updatedAt: T(1), sections: bodies.map((body, i): Section => ({ id: `s${i}`, title: '', body })) }) as StudioDocument
/** The words each line shows for the facts found in it. */
const shown = (facts: readonly Fact[], ...lines: string[]) =>
  factsOnPage(page(lines.join('\n')), facts).map(({ line, shown: at, fact: { id } }) => `${id}: ${line.slice(at.at, at.end)}`)
const only = (f: Fact, line: string) => shown([f], line).map((one) => one.slice(f.id.length + 2))

describe('a price in all its writings (ADR 0259 point 5)', () => {
  const price = fact('price', '89 ريالًا', '89 riyals')
  it.each([
    ['العضوية بسعر 89 ريالًا في الشهر.', ['89 ريالًا']],
    ['العضوية بسعر ٨٩ ريالا شهريًا.', ['٨٩ ريالا']],
    ['العضوية بـ٨٩.', ['٨٩']],
    ['العضوية بـ89 فقط', ['89']],
    ['و89 ريالًا سعوديًا', ['89 ريالًا سعوديًا']],
    ['تدفع تسعة وثمانين ريالًا كل شهر', ['تسعة وثمانين ريالًا']],
    ['٨٩ ر.س', ['٨٩ ر.س']],
    ['It costs 89 riyals a month.', ['89 riyals']],
    ['SAR 89 a month', ['SAR 89']],
    ['89 SAR, all in', ['89 SAR']],
    ['Eighty-nine riyals a month', ['Eighty-nine riyals']],
    ['89 Saudi riyals', ['89 Saudi riyals']],
    ['Membership: 89 a month', ['89']],
    ['89', ['89']],
    ['the 89-riyal plan', ['89-riyal']],
  ])('is it: %s', (line, words) => expect(only(price, line)).toEqual(words))
  it.each([
    '890 riyals', '1,089 riyals', '89.5 riyals', '1890', '٨٩٠ ريالًا', 'on 12/89', '89/12', '89:30', '#89', 'A89', '89%', '89 cups', '89 كوبًا', '89 دولارًا', '$89', '89 dirhams', 'page 89', 'الصفحة 89', 'تسعة وثمانين كوبًا', 'model Q-89', '89 يومًا',
  ])('is never it: %s', (line) => expect(only(price, line)).toEqual([]))
  it('is found from one language alone', () => {
    expect(only(fact('p', '89 ريالًا'), 'SAR 89 a month and 89 riyals')).toEqual(['SAR 89', '89 riyals'])
    expect(only(fact('p', '89 riyals a month'), 'بـ 89 ريالًا')).toEqual(['89 ريالًا'])
  })
  it('a number of anything but money that goes on is looked for whole', () => {
    const days = fact('d', '30 days to change your mind')
    expect(only(days, 'You have 30 days to change your mind.')).toEqual(['30 days to change your mind'])
    expect(only(days, 'Delivered in 30 days')).toEqual([])
    expect(only(fact('d', '30 يومًا'), 'within 30 days, or ٣٠ يوماً')).toEqual(['30 days', '٣٠ يوماً'])
  })
})

describe('a fact in words', () => {
  const roast = fact('r', 'محمّصة هذا الأسبوع', 'Roasted this week')
  it.each([
    ['قهوة محمصة هذا الأسبوع', ['محمصة هذا الأسبوع']],
    ['القهوة المُحَمَّصة هذا الاسبوع.', ['مُحَمَّصة هذا الاسبوع']],
    ['بمحمّصة هذا الأسبوع', ['محمّصة هذا الأسبوع']],
    ['roasted this week, sent on Sunday', ['roasted this week']],
  ])('is it: %s', (line, words) => expect(only(roast, line)).toEqual(words))
  it.each(['roasted this weekend', 'unroasted this week', 'محمصة هذا الأسبوعي'])('is no longer word: %s', (line) => expect(only(roast, line)).toEqual([]))
  it('takes للعرض for العرض', () => expect(only(fact('o', 'العرض الأول'), 'ينتهي الوقت للعرض الأول')).toEqual(['للعرض الأول']))
})

describe('two facts at one place', () => {
  it('goes to the one that says more, and to both where they say the same', () => {
    const month = fact('month', '89 riyals a month')
    const price = fact('price', '89 riyals')
    expect(shown([price, month], '89 riyals a month', 'only 89 riyals')).toEqual(['month: 89 riyals a month', 'price: 89 riyals', 'month: 89 riyals'].sort((a, b) => (a.includes('month:') && a.includes('a month') ? -1 : b.includes('a month') ? 1 : 0)))
  })
})

describe('a fact that changed', () => {
  const changed = sayFact(sayFact(fact('price', '89 ريالًا', '89 riyals'), 'ar', '109 ريالات', { id: 'x', now: T(3) }), 'en', '109 riyals', { id: 'y', now: T(3) })
  const now = (f: Fact, line: string) => factsOnPage(page(line), [f]).map(saysNow)
  it.each([
    ['بسعر 89 ريالًا في الشهر', 'بسعر 109 ريالات في الشهر'],
    ['بسعر ٨٩ ريالا شهريًا', 'بسعر ١٠٩ ريالات شهريًا'],
    ['بـ٨٩ فقط', 'بـ١٠٩ فقط'],
    ['89 ريالًا سعوديًا', '109 ريالات سعودية'],
    ['SAR 89 a month', 'SAR 109 a month'],
    ['89 riyals', '109 riyals'],
    ['Eighty-nine riyals a month', 'One hundred and nine riyals a month'],
  ])('%s says it again as %s', (line, after) => expect(now(changed, line)).toEqual([after]))
  it('says which places are as it was and which as it is', () => {
    const places = factsOnPage(page('89 riyals', '109 riyals', '١٠٩ ريالات'), [changed])
    expect(places.map(({ old }) => old)).toEqual([true, false, false])
    expect(places.map(canSayNow)).toEqual([true, false, false])
  })
  it('puts words for words, in the capitals of the place', () => {
    const roast = sayFact(fact('r', 'roasted this week', 'محمّصة هذا الأسبوع'), 'en', 'roasted every Sunday', { id: 'x', now: T(3) })
    expect(now(roast, 'Roasted this week, sent on Sunday')).toEqual(['Roasted every Sunday, sent on Sunday'])
    // It is said in Arabic as it was.
    expect(factsOnPage(page('محمصة هذا الأسبوع'), [roast]).map(({ old }) => old)).toEqual([false])
  })
  it('writes the new words after ل as Arabic does', () => {
    const name = sayFact(fact('n', 'نسخة البداية'), 'ar', 'التحميصة الأولى', { id: 'x', now: T(3) })
    expect(now(name, 'ولنسخة البداية بطاقة')).toEqual(['وللتحميصة الأولى بطاقة'])
  })
  it('puts another coin with its number', () => {
    const coin = sayFact(fact('p', '89 riyals'), 'en', '25 dollars', { id: 'x', now: T(3) })
    expect(now(coin, 'Only 89 riyals a month')).toEqual(['Only 25 dollars a month'])
    // In Arabic it was never said, so what it is there is for the writer.
    expect(now(coin, 'بـ 89 ريالًا')).toEqual([null])
  })
  it('is changed on the page as Find changes it, and taken back', () => {
    const doc = page('بسعر 89 ريالًا في الشهر. و٨٩ ريالا بعده.', 'SAR 89')
    const { held, done, missed } = changePage(doc, { id: doc.id, texts: factChanges(factsOnPage(doc, [changed])) })
    expect(held.sections.map(({ body }) => body)).toEqual(['بسعر 109 ريالات في الشهر. و١٠٩ ريالات بعده.', 'SAR 109'])
    expect([done.texts.length, missed]).toEqual([2, 0])
  })
  it('finds it in the Brief and in what is written beside a page', () => {
    expect(findFacts(searchedBrief({ mandatories: '89 riyals a month' }), [changed]).map(({ old }) => old)).toEqual([true])
    const doc = { ...page('x'), packaging: { description: 'SAR 89' } } as unknown as StudioDocument
    expect(findFacts(searchedPage(doc), [changed]).map(({ text }) => text.kind)).toEqual(['description'])
  })
})

describe('a passage linked to a fact', () => {
  const line = 'أقل من 3 ريالات للفنجان'
  const price = fact('price', '89 ريالًا')
  const linked = linkToFact(page(`${line}. وأكثر.`), { sectionId: 's0', start: 0, end: line.length }, 'price', { id: 'k', now: T(2) })
  it('stands with its words, and is behind once the fact changed', () => {
    expect(factsOnPage(linked, [price]).map(({ found, old, link }) => [found, old, link])).toEqual([[line, false, 'k']])
    const [place] = factsOnPage(linked, [sayFact(price, 'ar', '109 ريالات', { id: 'x', now: T(3) })])
    expect([place!.old, saysNow(place!)]).toEqual([true, null])
    // Another language for it changes nothing it says.
    expect(factsOnPage(linked, [sayFact(price, 'en', '89 riyals', { id: 'x', now: T(3) })])[0]!.old).toBe(false)
  })
  it('is nowhere once its fact is gone, and is there again with it', () => {
    expect(factsOnPage(linked, [fact('other', '5 riyals')])).toEqual([])
    expect(factsOnPage(linked, [price])).toHaveLength(1)
  })
})

it('sixty facts over forty pages are found within a frame or two once the pages were read', () => {
  const facts = Array.from({ length: 60 }, (_, i) => fact(`f${i}`, `${100 + i} riyals a month`, `${100 + i} ريالًا في الشهر`))
  const pages = Array.from({ length: 40 }, (_, p) => page(...Array.from({ length: 12 }, (_, s) => `Line ${s} of ${p}. It costs ${100 + ((p * s) % 90)} riyals a month, and the coffee is roasted every Sunday. العضوية بسعر ${100 + s} ريالًا في الشهر.\n`.repeat(3))))
  for (const doc of pages) factsOnPage(doc, facts)
  const again = facts.map((one, i) => (i === 3 ? { ...one, why: 'x' } : one))
  const start = performance.now()
  const found = pages.reduce((sum, doc) => sum + factsOnPage(doc, again).length, 0)
  const took = performance.now() - start
  console.log(`40 pages, 60 facts: ${Math.round(took)} ms, ${found} places`)
  expect(took).toBeLessThan(2500)
})

it('one of a project changes and nothing else', () => {
  const project = addFact(addFact({} as { facts?: Fact[] }, fact('a', 'one')), fact('b', 'two'))
  const next = changeFact(project, 'b', (one) => sayFact(one, 'en', 'three', { id: 'x', now: T(2) }))
  expect(next.facts!.map(nameOfFact)).toEqual(['one', 'three'])
  expect(next.facts![0]).toBe(project.facts![0])
  expect(changeFact(project, 'b', (one) => one)).toBe(project)
})
