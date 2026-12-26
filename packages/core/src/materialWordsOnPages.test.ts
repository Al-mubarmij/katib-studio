import { describe, expect, it } from 'vitest'
import type { StudioDocument } from './document'
import { placesOfWords, wordsOfMaterials } from './materialWordsOnPages'

const page = (id: string, bodies: string[], over: Partial<StudioDocument> = {}) =>
  ({ id, title: id, sections: bodies.map((body, index) => ({ id: `${id}-s${index}`, title: '', body })), ...over }) as unknown as StudioDocument
const maha = { id: 'maha', title: 'Maha', sources: [], body: 'I sold from home for six years. Then I opened the shop, and nobody came.' }
const link = (documentId: string, start: number, quote: string) => ({
  id: `l-${documentId}`,
  material: { id: 'a', materialId: 'maha', start: 0, end: 4, quote, prefix: '', suffix: '', state: 'attached' },
  manuscript: { id: 'b', sectionId: `${documentId}-s0`, start, end: start + quote.length, quote, prefix: '', suffix: '', state: 'attached' },
})

describe("where a material's words stand (C9-4)", () => {
  it('names a linked quote however short, and pasted words with other marks, on every page', () => {
    const pages = [
      page('landing', ['Her words: nobody came.'], { materials: [maha], passageLinks: [link('landing', 11, 'nobody came')] as never }),
      page('email', ['Nothing here.', '“I sold from home, for six years!” she says.']),
    ]
    const words = wordsOfMaterials(pages, new Set(['maha']))
    const places = placesOfWords(pages, words)
    expect(places.map((place) => [place.documentId, place.sectionId, place.words])).toEqual([
      ['landing', 'landing-s0', 'nobody came'],
      ['email', 'email-s1', 'I sold from home, for six years'],
    ])
    // Found again once the material and its links are gone, and no longer once the writer took them out.
    const after = [page('landing', ['So her words: nobody came.']), page('email', ['', 'She sold from home.'])]
    expect(placesOfWords(after, words).map((place) => place.words)).toEqual(['nobody came'])
  })

  it('finds Arabic words without their diacritics, and one place for sentences that follow each other', () => {
    const material = { ...maha, body: 'اشتغلتُ من البيت ستَّ سنين كاملة. ثم فتحت المحل ولم يأتِ أحد في الشهر الأول.' }
    const pages = [page('ar', ['قالت: اشتغلت من البيت ست سنين كاملة. ثم فتحت المحل ولم يأت أحد في الشهر الأول. وهذا كلامي أنا.'], { materials: [material] })]
    const places = placesOfWords(pages, wordsOfMaterials(pages, new Set(['maha'])))
    expect(places.map(({ words }) => words)).toEqual(['اشتغلت من البيت ست سنين كاملة. ثم فتحت المحل ولم يأت أحد في الشهر الأول'])
  })

  it('leaves four words in a row alone', () => {
    const pages = [page('one', ['Then I opened the window.'], { materials: [maha] })]
    expect(placesOfWords(pages, wordsOfMaterials(pages, new Set(['maha'])))).toEqual([])
  })
})
