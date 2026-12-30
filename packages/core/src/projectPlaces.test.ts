import { describe, expect, it } from 'vitest'
import { addRangeComment, updateSection, type StudioDocument } from './document'
import { keepTake } from './lineTakes'
import { withAnswer } from './answers'
import type { Format } from './types'
import {
  becomes,
  BRIEF,
  canReplace,
  canTick,
  changePage,
  changesAt,
  finderFor,
  makeChanges,
  placesIn,
  putAt,
  rowOfPlace,
  searchedBrief,
  searchedCuts,
  searchedMaterials,
  searchedPage,
  textsOf,
  theWayBack,
  undone,
  writingsOf,
  type Finder,
  type Place,
} from './projectPlaces'

const DAY = '2026-03-04T10:00:00.000Z'
const page = (sections: StudioDocument['sections'], more: Partial<StudioDocument> = {}): StudioDocument => ({ id: 'page', formatId: 'format.post', status: 'draft', title: 'A post', createdAt: DAY, updatedAt: DAY, sections, ...more })
const said = (...bodies: string[]) => page(bodies.map((body, i) => ({ id: `s${i}`, title: '', body })))
const find = (doc: StudioDocument, words: string, format: Pick<Format, 'structureTemplate'> | null = null) => placesIn(searchedPage(doc), finderFor(words)!, format)
const at = (places: readonly Place[]) => places.map(({ text, found }) => `${text.kind}: ${found}`)
/** Every tickable place replaced, as the writer's Replace does it. */
const replaced = (doc: StudioDocument, words: string, to: string, saidFor: Record<string, string> = {}) => {
  const finder = finderFor(words)!
  const changes = changesAt(find(doc, words).filter((place) => canReplace(place) && !place.inLonger), (place) => putAt(place, finder, to, saidFor))
  return makeChanges(doc, changes)
}
const words = (doc: StudioDocument) => doc.sections.map(({ body }) => body)

const ON_IT = { id: 'x', sectionId: 's1', start: 3, end: 9, quote: 'ريالًا', prefix: '٨٩ ', suffix: '', state: 'attached' as const }

it('puts a name with an article after ل as Arabic writes it', () => {
  expect(words(replaced(said('ولنسخة البداية بطاقة'), 'نسخة البداية', 'التحميصة الأولى').held)).toEqual(['وللتحميصة الأولى بطاقة'])
})

describe('every text a page holds is searched', () => {
  const full = page(
    [
      { id: 's0', title: 'About 89', body: 'It is 89.', meaning: 'Says 89', handoffNote: 'Make 89 big', mustSay: '89 a month', soundCue: '89 bells' },
      { id: 's1', title: '', body: '٨٩ ريالًا' },
    ],
    {
      title: '89 a month',
      materials: [{ id: 'm', title: 'Prices 89', body: 'The box is 89.', sources: [] }],
      packaging: { titles: [{ id: 't', text: 'Only 89' }], thumbnailTexts: [{ id: 'h', text: '89!' }], description: 'From 89', tags: '89', pinnedComment: '89 here', chapterLabels: { s0: 'The 89' }, sponsor: { brand: '89 Coffee' } },
      deliverables: {
        shots: [{ id: 'v', anchor: ON_IT, visual: 'sign: 89', footageType: '', source: '', notes: '', createdAt: DAY }],
        screenNotes: [{ id: 'n', kind: 'lower-third', anchor: ON_IT, primary: '89 SAR', secondary: '', createdAt: DAY }, { id: 'q', kind: 'quote-card', anchor: ON_IT, primary: 'Mona', secondary: '', quoteText: '89 a month', createdAt: DAY }],
        shorts: { s0: { title: '', hook: '89?', coverLine: '', caption: '' } },
        teaser: { picture: '', caption: 'for 89' },
      },
      translations: [{ id: 'tr', language: 'English', sections: { s1: '89 riyals' }, notes: { s1: 'keep 89' }, createdAt: DAY, updatedAt: DAY } as never],
      comments: [{ id: 'c', anchor: { id: 'a', sectionId: 's1', start: 0, end: 2, quote: '٨٩', prefix: '', suffix: ' ريالًا', state: 'attached' }, body: 'is it 89?', state: 'open', createdAt: DAY, updatedAt: DAY, replies: [{ id: 'r', body: '89 it is', createdAt: DAY, updatedAt: DAY } as never] }],
    },
  )
  it('in the order it is read, each by what it is', () => {
    expect(at(find(full, '89'))).toEqual([
      'title: 89', 'heading: 89', 'words: 89', 'meaning: 89', 'handoffNote: 89', 'mustSay: 89', 'soundCue: 89', 'words: ٨٩', 'comment: 89', 'comment: 89',
      'titleOption: 89', 'thumbnailText: 89', 'description: 89', 'tags: 89', 'pinnedComment: 89', 'chapter: 89', 'sponsor: 89', 'shot: 89', 'onScreen: 89', 'quoteCard: 89', 'short: 89', 'teaser: 89',
      'translation: 89', 'translationNote: 89',
    ])
  })
  it('the project’s materials once each, and what was cut from a page: found, and never ticked', () => {
    const materials = placesIn(searchedMaterials([...full.materials!, { id: 'e', title: 'Empty', sources: [], body: '' }]), finderFor('89')!, null)
    const cuts = placesIn(searchedCuts('page', [{ id: 'c1', title: 'Headline', section: { body: 'قهوتك تنتظر طلبك' } }, { id: 'c2', title: 'تنتظر', section: { body: '' } }]), finderFor('تنتظر')!, null)
    expect(materials.map(({ pageId, text, line }) => [pageId, text.of, line])).toEqual([['the-materials', 'Prices 89', 'Prices 89'], ['the-materials', 'Prices 89', 'The box is 89.']])
    expect(cuts.map(({ pageId, text, line }) => [pageId, text.of, line])).toEqual([['page', 'Headline', 'قهوتك تنتظر طلبك'], ['page', 'تنتظر', 'تنتظر']])
    expect([...materials, ...cuts].filter(canTick)).toEqual([])
  })
  it('a line’s other takes are found and never replaced, and the one that is told once, on the page (ADR 0262)', () => {
    let minted = 0
    const stamp = { mintId: () => `k${(minted += 1)}`, at: DAY }
    const joke = page([{ id: 'j', title: 'النت', body: 'أمي بتتصل. وأمشي أعيد تشغيل الراوتر.' }])
    const kept = keepTake(joke, 'j', 11, joke.sections[0]!.body.length, stamp)!
    const two = updateSection(kept.doc, 'j', { body: 'أمي بتتصل. وأمشي أشغل الحب.' })
    expect(find(two, 'أشغل').map(({ text }) => text.kind)).toEqual(['words'])
    expect(find(two, 'الراوتر').map((place) => [place.text.kind, place.text.sectionId, place.line, canTick(place)])).toEqual([['take', 'j', 'وأمشي أعيد تشغيل الراوتر.', false]])
    expect(find(two, 'النت').map(({ text }) => text.kind)).toEqual(['heading'])
    expect(placesIn(searchedCuts('page', [{ id: 'c', title: 'النت', section: two.sections[0]! }]), finderFor('الراوتر')!, null).map(({ text, line }) => [text.kind, line])).toEqual([['cut', 'وأمشي أعيد تشغيل الراوتر.']])
  })
  it('a comment is found and never replaced; everything else is, and nothing beside it moves', () => {
    expect(find(full, '89').filter((place) => !canReplace(place)).map(({ text }) => text.kind)).toEqual(['comment', 'comment'])
    const { held, missed } = replaced(full, '89', '95')
    expect(at(find(held, '89'))).toEqual(['comment: 89', 'comment: 89'])
    expect(missed).toBe(0)
    expect(find(held, '95')).toHaveLength(22)
    expect(held.sections[1]!.body).toBe('٩٥ ريالًا')
    expect(held.translations![0]!.sections).toEqual({ s1: '95 riyals' })
    // The way back is the page as it was, to the last field.
    const { held: back } = makeChanges(held, theWayBack(changesAt(find(full, '89').filter(canReplace), (place) => putAt(place, finderFor('89')!, '95', {}))))
    expect(back).toEqual(full)
  })
  it('the Brief is searched beside the pages', () => {
    expect(placesIn(searchedBrief({ price: '89 SAR a month', tone: '' }), finderFor('89')!, null)).toMatchObject([{ pageId: BRIEF, text: { of: 'price' } }])
    expect(makeChanges({ fields: { price: '89 SAR' } }, changesAt(placesIn(searchedBrief({ price: '89 SAR' }), finderFor('89')!, null), () => '109')).held).toEqual({ fields: { price: '109 SAR' } })
  })
  it('an answer\'s words are found nowhere', () => {
    const doc = withAnswer(said('It is 89.'), { said: 'approved', on: { page: true } }, { commentId: 'c', anchorId: 'a', now: DAY, author: { id: 'l', name: 'Lina' } })
    expect(JSON.stringify(doc.comments)).toContain('89')
    expect(at(find(doc, '89'))).toEqual(['words: 89'])
  })
  it('every kind of text is one that a page holds', () => expect(textsOf(said(''))).toMatchObject([{ kind: 'title' }]))
})

describe('the words are matched as Find matches them', () => {
  it('Arabic by its letters, digits by their value, the line and the place in it', () => {
    const doc = said('أول سطر\nالاشتِـراك بـ٨٩ ريالًا')
    expect(find(doc, 'الاشتراك')).toMatchObject([{ found: 'الاشتِـراك', line: 'الاشتِـراك بـ٨٩ ريالًا', at: 0, start: 8 }])
    expect(find(doc, '89')).toMatchObject([{ found: '٨٩', at: 13 }])
    expect(finderFor('  ')).toBeNull()
    expect(finderFor('ـ')).toBeNull()
  })
  it('a number inside a longer one is found and stands apart, and is changed alone when it is asked for', () => {
    const doc = said('In 1890, for 89.5 or 1,089 or 89,000. For 89.')
    expect(find(doc, '89').map(({ inLonger }) => inLonger === true)).toEqual([true, true, true, true, false])
    expect(words(replaced(doc, '89', '95').held)).toEqual(['In 1890, for 89.5 or 1,089 or 89,000. For 95.'])
  })
  it('the word for its kind over a part is not the writer\'s', () => {
    const format = { structureTemplate: [{ role: 'caption', label: 'Caption', labels: { ar: 'الكابشن' } }] } as Pick<Format, 'structureTemplate'>
    const doc = page([{ id: 'a', role: 'caption', title: 'Caption', body: 'a caption' }, { id: 'b', role: 'caption', title: 'Caption for Eid', body: '' }])
    expect(at(find(doc, 'caption', format))).toEqual(['words: caption', 'heading: Caption'])
  })
  it('no more than is asked for', () => expect(placesIn(searchedPage(said('a a a', 'a a a')), finderFor('a')!, null, 4)).toHaveLength(4))
  it('an exact quote is found, and keeps its source\'s words', () => {
    const doc = page([{ id: 's0', title: '', body: 'He said “89 it is”. Now 89.' }], {
      passageLinks: [{ id: 'l', exact: true, createdAt: DAY, material: { id: 'x', materialId: 'm', start: 0, end: 8, quote: '89 it is', prefix: '', suffix: '', state: 'attached' }, manuscript: { id: 'y', sectionId: 's0', start: 9, end: 17, quote: '89 it is', prefix: '', suffix: '', state: 'attached' } } as never],
    })
    expect(find(doc, '89').map(({ quoted }) => quoted === true)).toEqual([true, false])
    expect(words(replaced(doc, '89', '95').held)).toEqual(['He said “89 it is”. Now 95.'])
  })
  it('a line linked to a passage that holds the words rests on them, is held with the rest, and has nothing to replace', () => {
    const doc = page([{ id: 's0', title: '', body: 'سطر\nأقل من 3 ريالات للفنجان، وأحلى.' }], {
      passageLinks: [{ id: 'l', createdAt: DAY, material: { id: 'x', materialId: 'm', start: 0, end: 9, quote: '89 ريالًا لثلاثين كوبًا', prefix: '', suffix: '', state: 'attached' }, manuscript: { id: 'y', sectionId: 's0', start: 4, end: 27, quote: 'x', prefix: '', suffix: '', state: 'attached' } } as never],
    })
    const [place] = find(doc, '89')
    expect(place).toMatchObject({ found: 'أقل من 3 ريالات للفنجان', line: 'أقل من 3 ريالات للفنجان، وأحلى.', at: 0, restsOn: '89 ريالًا لثلاثين كوبًا' })
    expect([canTick(place!), canReplace(place!), putAt(place!, finderFor('89')!, '109', {})]).toEqual([true, false, null])
    expect(find(doc, 'nothing')).toEqual([])
  })
})

describe('the night the price changes', () => {
  const doc = said('الصندوق بـ89 ريالًا.', '89 ريالًا في الشهر', 'اشترك بـ ٨٩ ريالا سعوديا', 'SAR 89 a month', 'بتسعة وثمانين ريالًا بس', 'Only eighty-nine riyals.')
  const finder = finderFor('89') as Finder
  it('the noun changes with its number wherever it is written, in digits and in words', () => {
    expect(words(replaced(doc, '89', '109').held)).toEqual([
      'الصندوق بـ109 ريالات.',
      '109 ريالات في الشهر',
      'اشترك بـ ١٠٩ ريالات سعودية',
      'SAR 109 a month',
      'بمئة وتسعة ريالات بس',
      'Only one hundred and nine riyals.',
    ])
    expect(words(replaced(doc, '89', '95').held)).toEqual(['الصندوق بـ95 ريالًا.', '95 ريالًا في الشهر', 'اشترك بـ ٩٥ ريالا سعوديا', 'SAR 95 a month', 'بخمسة وتسعين ريالًا بس', 'Only ninety-five riyals.'])
  })
  it('the writer types the new words whole, and the noun goes in once', () => {
    expect(words(replaced(doc, '89', '109 ريالات').held)[1]).toBe('109 ريالات في الشهر')
    expect(words(replaced(doc, '89', '109 ريالات').held)[2]).toBe('اشترك بـ ١٠٩ ريالات سعودية')
    expect(words(replaced(doc, '89 ريالًا', '109 ريالات').held)[1]).toBe('109 ريالات في الشهر')
    // Other words are only words.
    expect(becomes(find(said('89 ريالًا'), '89')[0]!, finder, '109 بدل')).toBe('109 بدل ريالًا')
  })
  it('each way it is written is shown once with what it becomes, and only where more than the number changes', () => {
    expect(writingsOf(find(doc, '89'), finder, '109').map(({ text, places, becomes: to }) => [text, places, to])).toEqual([
      ['89 ريالًا', 2, '109 ريالات'],
      ['٨٩ ريالا سعوديا', 1, '١٠٩ ريالات سعودية'],
      ['تسعة وثمانين ريالًا', 1, 'مئة وتسعة ريالات'],
      ['eighty-nine', 1, 'one hundred and nine'],
    ])
    expect(writingsOf(find(doc, '89'), finder, '95').map(({ text }) => text)).toEqual(['تسعة وثمانين ريالًا', 'eighty-nine'])
    expect(writingsOf(find(doc, '89'), finder, 'free')).toEqual([])
  })
  it('what the writer says for one way goes everywhere it is written so, and nothing said leaves it', () => {
    const [first] = writingsOf(find(doc, '89'), finder, '109')
    const own = words(replaced(doc, '89', '109', { [first!.key]: '109 ريال' }).held)
    expect(own.slice(0, 2)).toEqual(['الصندوق بـ109 ريال.', '109 ريال في الشهر'])
    expect(words(replaced(doc, '89', '109', { [first!.key]: ' ' }).held).slice(0, 4)).toEqual([...words(doc).slice(0, 2), 'اشترك بـ ١٠٩ ريالات سعودية', 'SAR 109 a month'])
  })
  it('a number in words begins a sentence as the old one did', () => {
    const begins = said('Eighty-nine riyals, and eighty-nine cups.')
    expect(words(replaced(begins, '89', '109').held)).toEqual(['One hundred and nine riyals, and one hundred and nine cups.'])
    const { key } = writingsOf(find(begins, '89'), finder, '109')[0]!
    expect(words(replaced(begins, '89', '109', { [key]: 'a hundred and nine' }).held)).toEqual(['A hundred and nine riyals, and a hundred and nine cups.'])
  })
  it('one and two are left for the writer to say', () => {
    expect(writingsOf(find(said('89 ريالًا', 'تسعة وثمانين ريالًا'), '89'), finder, '2')).toMatchObject([{ becomes: '' }])
  })
  it('a word in a longer word is not the number', () => expect(find(said('خمسة، والخمسةعشر، وخمسة'), '5').map(({ start }) => start)).toEqual([0, 19]))
  it('words that are no number are only replaced', () => {
    expect(words(replaced(said('قهوة الشتاء'), 'الشتاء', 'الربيع').held)).toEqual(['قهوة الربيع'])
    expect(writingsOf(find(doc, 'SAR'), finderFor('SAR')!, '109')).toEqual([])
  })
})

describe('what somebody else wrote since stays', () => {
  const doc = said('الصندوق بـ89 ريالًا. ثلاثون فنجانًا. الشحن بـ89.')
  const finder = finderFor('89')!
  const changes = changesAt(find(doc, '89'), (place) => putAt(place, finder, '109', {}))
  const now = (body: string) => ({ ...doc, sections: [{ ...doc.sections[0]!, body }] })
  it('a place moved along is replaced where it is now', () => {
    const { held, missed } = makeChanges(now(`جديد! ${doc.sections[0]!.body}`), changes)
    expect([missed, words(held)]).toEqual([0, ['جديد! الصندوق بـ109 ريالات. ثلاثون فنجانًا. الشحن بـ109.']])
  })
  it('a place whose words changed is left and counted, and the rest are replaced', () => {
    const { held, missed, done } = makeChanges(now(doc.sections[0]!.body.replace('89 ريالًا', '99 ريالًا')), changes)
    expect([missed, words(held), done[0]!.places.length]).toEqual([1, ['الصندوق بـ99 ريالًا. ثلاثون فنجانًا. الشحن بـ109.'], 1])
  })
  it('a part that is gone is counted, and nothing is made in its place', () => {
    const gone = { ...doc, sections: [] }
    expect(makeChanges(gone, changes)).toEqual({ held: gone, done: [], missed: 2, usual: [] })
  })
  it('taking it back takes back only the replacing', () => {
    const { held, done } = makeChanges(doc, changes)
    const theirs = { ...held, sections: [{ ...held.sections[0]!, body: held.sections[0]!.body.replace('ثلاثون', 'أربعون') }] }
    expect(words(makeChanges(theirs, theWayBack(done)).held)).toEqual([doc.sections[0]!.body.replace('ثلاثون', 'أربعون')])
    // And again, and back again.
    const back = theWayBack(done)
    expect(words(makeChanges(makeChanges(held, back).held, theWayBack(back)).held)).toEqual(words(held))
  })
  it('a comment on the words, and bold on them, stay on the new ones', () => {
    const noted = addRangeComment(doc, 's0', 10, 12, 'sure?', { commentId: 'c', anchorId: 'a', now: DAY })
    const bold = { ...noted, sections: [{ ...noted.sections[0]!, marks: [{ kind: 'bold', start: 10, end: 19 }] as never }] }
    const { held } = makeChanges(bold, changes)
    expect(held.comments![0]!.anchor).toMatchObject({ state: 'attached', start: 10, end: 13, quote: '109' })
    expect(held.sections[0]!.marks).toMatchObject([{ start: 10, end: 20 }])
  })
})

it('a page is held, and goes back to the stage it was at while nobody has moved it since', () => {
  const doc = { ...said('x'), episodeStage: 'queued' }
  const { held, done } = changePage(doc, { id: 'page', texts: [], stage: { from: 'queued', to: 'hold' } })
  expect(held.episodeStage).toBe('hold')
  expect(changePage(held, undone(done)).held).toEqual(doc)
  expect(changePage({ ...held, episodeStage: 'published' }, undone(done))).toMatchObject({ held: { episodeStage: 'published' }, done: { texts: [] } })
  // One that never had a stage is at the first, and is without one again.
  const fresh = said('x')
  const put = changePage(fresh, { id: 'page', texts: [], stage: { from: undefined, to: 'hold' } })
  expect('episodeStage' in changePage(put.held, undone(put.done)).held).toBe(false)
})

it('a comment on a whole number stays on it when the new one ends as the old one begins', () => {
  const noted = addRangeComment(said('بـ89 ريالًا'), 's0', 2, 4, 'sure?', { commentId: 'c', anchorId: 'a', now: DAY })
  expect(replaced(noted, '89', '95').held.comments![0]!.anchor).toMatchObject({ state: 'attached', start: 2, end: 4, quote: '95' })
})

it('finds a count’s question, sentence and piles, and its examples, which are other people’s words', () => {
  const doc = {
    ...said('Of these flats, one gives a price.'),
    title: 'Do flats give a price?',
    piles: [{ id: 'p', name: 'Flats' }],
    counted: [{ id: 'a', pile: 'p', text: 'Bright flat, 2,100', answer: 'yes' }, { id: 'b', pile: 'p', text: 'Menu: flats', aside: true }],
  } as StudioDocument
  const places = find(doc, 'flat')
  expect(places.map(({ text }) => [text.kind, text.of, canTick({ text } as never)])).toEqual([['title', undefined, true], ['words', undefined, true], ['pile', undefined, true], ['example', 'Flats', false]])
  const { held } = replaced(doc, 'Flats', 'Houses')
  expect(held.piles![0]!.name).toBe('Houses')
  expect(held.counted).toEqual(doc.counted)
})

it('finds the name of a pile that was counted again and leaves it, whenever the list of places was made', () => {
  const december = { id: 'p', name: 'Flats', day: '2026-12-26' }
  const before = { ...said('x'), title: 'Price?', piles: [december] } as StudioDocument
  const { held, done } = replaced(before, 'Flats', 'Houses')
  const again = (doc: StudioDocument) => ({ ...doc, piles: [...doc.piles!, { id: 'q', name: 'Flats', day: '2027-01-27', follows: 'p' }] }) as StudioDocument
  expect(find(again(before), 'Flats').map((place) => canTick(place))).toEqual([false, true])
  expect(replaced(again(before), 'Flats', 'Houses').held.piles!.map(({ name }) => name)).toEqual(['Flats', 'Houses'])
  // Taken back after the new count began: the closed one keeps the name it was closed with.
  expect(changePage(again(held), undone({ id: 'page', texts: done })).held.piles![0]!.name).toBe('Houses')
})

it('says which numbered row a place is in', () => {
  const format = { structureTemplate: [{ role: 'seen', label: 'Seen', rows: { many: 'Shots', count: ['shot', 'shots'], across: { roles: ['said'], one: 'Shot' } } }, { role: 'said', label: 'Said' }, { role: 'caption', label: 'Caption' }] } as Pick<Format, 'structureTemplate'>
  const doc = page([{ id: 'a', role: 'seen', title: '', body: 'x' }, { id: 'b', role: 'said', title: '', body: 'x' }, { id: 'c', role: 'seen', title: '', body: '' }, { id: 'd', role: 'said', title: '', body: '89' }, { id: 'e', role: 'caption', title: '', body: '89' }])
  expect(find(doc, '89', format).map((place) => rowOfPlace(place, doc.sections, format))).toEqual(['shot 2', null])
})

it('two hundred pages, a long podcast among them, answer in the time between two letters', () => {
  const line = 'الاشتراك بـ89 ريالًا في الشهر، والتوصيل علينا. Thirty cups, roasted the day you order. '
  const pages = Array.from({ length: 200 }, (_, i) => ({ ...said(...Array.from({ length: i === 0 ? 400 : 6 }, () => (i % 20 === 0 ? line : line.replace('89', '45')).repeat(4))), id: `p${i}` }))
  const run = (typed: string) => pages.reduce((count, doc) => count + placesIn(searchedPage(doc), finderFor(typed)!, null, 1000).length, 0)
  run('8')
  const from = performance.now()
  expect(run('89')).toBeGreaterThan(200)
  expect(performance.now() - from).toBeLessThan(400)
})
