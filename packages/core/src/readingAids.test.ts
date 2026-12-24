/** The guide's words, found where they are written, shown and said (ADR 0257 VD-11). */
import { describe, expect, it } from 'vitest'
import { guideOf, guideSaidIn, guideSpeaks, readingAidsIn, withAids } from './readingAids'
import { stripArabicDiacritics } from './arabicText'

const LIST = new Set(['وسائل', 'فعلي', 'فعالي', 'كل', 'لبنان', 'كتب', 'بحر'])
const stems = { has: (word: string) => LIST.has(word) }
const guide = (pairs: Record<string, string> | [string, string][], names: string[] = [], list: typeof stems | undefined = stems) =>
  guideOf((Array.isArray(pairs) ? pairs : Object.entries(pairs)).map(([term, respelling], i) => ({ id: `t${i}`, term, respelling })), names, list)
const shown = (text: string, of: ReturnType<typeof guide>, hide = false) =>
  withAids(text, 0, readingAidsIn(text, of, hide), (rest) => (hide ? stripArabicDiacritics(rest) : rest))

const SUDAN = guide({ السودان: 'السُّودَان' })
const KHARTOUM = guide({ الخرطوم: 'الخُرْطُوم' })
const DONGOLA = guide({ دنقلا: 'دُنْقُلَا' })

describe('a term in its vocalised form', () => {
  it('is shown at every appearance, twice in one line, and the rest is as written', () => {
    expect(shown('الخرطوم مدينة. هذه الخرطوم.', KHARTOUM)).toBe('الخُرْطُوم مدينة. هذه الخُرْطُوم.')
    expect(shown('ذهب الولد', KHARTOUM)).toBe('ذهب الولد')
  })
  it('changes no letter', () => {
    for (const text of ['والخرطوم وبالخرطوم', 'للسودان والسودان', 'الخـرطوم']) {
      for (const of of [KHARTOUM, SUDAN]) expect(stripArabicDiacritics(shown(text, of))).toBe(text)
    }
  })
  it.each(['و', 'ف', 'ب', 'ك', 'ل', 'وب', 'فل'])('keeps %s joined to its front as it was written', (lead) => {
    expect(shown(`${lead}دنقلا`, DONGOLA)).toBe(`${lead}دُنْقُلَا`)
    expect(shown(`${lead}َدنقلا`, DONGOLA)).toBe(`${lead}َدُنْقُلَا`)
  })
  it('takes ال in front, and the article’s own shadda stands', () => {
    const market = guide({ سوق: 'سُوق' })
    expect(shown('السوق والسوق بالسوق للسوق', market)).toBe('السُوق والسُوق بالسُوق للسُوق')
    expect(shown('السّوق', market).normalize('NFC')).toBe('السُّوق'.normalize('NFC'))
  })
  it('reads لل as ل and an article that lost its alef', () => {
    expect(shown('للسودان وللسودان', SUDAN)).toBe('للسُّودَان وللسُّودَان')
    expect(shown('لسودان', SUDAN)).toBe('لسودان')
  })
  it('takes a term of two words, and the longest term first', () => {
    const city = guide({ 'أم درمان': 'أُمّ دُرْمَان', درمان: 'دَرْمَان' })
    expect(shown('في أم  درمان وأم درمان', city)).toBe('في أُمّ  دُرْمَان وأُمّ دُرْمَان')
  })
  it('keeps a tatweel, with each mark on the letter before it', () => {
    expect(shown('الخـرطوم', KHARTOUM)).toBe('الخُـرْطُوم')
  })
})

describe('left as written', () => {
  it('a longer word that holds the term', () => {
    expect(shown('السودانيون سودانية المسودان', SUDAN)).toBe('السودانيون سودانية المسودان')
  })
  it('a word that only looks like the term with a letter joined to it', () => {
    expect(shown('وسام كريم بسام', guide({ سام: 'سَام', ريم: 'رِيم' }))).toBe('وسام كريم بسام')
    expect(shown('كريم حسن', guide({ 'ريم حسن': 'رِيم حَسَن' }))).toBe('كريم حسن')
    expect(shown('وسائل', guide({ سائل: 'سَائِل' }))).toBe('وسائل')
    expect(shown('وليام', guide({ ليام: 'لِيَام' }, ['وليام']))).toBe('وليام')
    expect(shown('وكلها', guide({ لها: 'لَهَا' }))).toBe('وكلها')
    expect(shown('فعليا وعليا', guide({ عليا: 'عُلْيَا' }))).toBe('فعليا وعُلْيَا')
    expect(shown('فعالية', guide({ عالية: 'عَالِيَة' }))).toBe('فعالية')
  })
  it('a joined word where the word list has not come', () => {
    expect(shown('ودنقلا دنقلا', guideOf([{ id: 't', term: 'دنقلا', respelling: 'دُنْقُلَا' }]))).toBe('ودنقلا دُنْقُلَا')
  })
  it('a word whose letters differ, by a hamza or a last letter', () => {
    expect(shown('اسوان', guide({ أسوان: 'أَسْوَان' }))).toBe('اسوان')
  })
  it('a respelling in other letters, or with no marks', () => {
    expect(readingAidsIn('Chernobyl الخرطوم', guide({ Chernobyl: 'chur-NOH-bil', الخرطوم: 'al-khar-TOOM' }), false)).toEqual([])
    expect(guide({ الخرطوم: 'الخرطوم' }).words).toEqual([])
  })
  it('one word the guide gives two readings', () => {
    expect(shown('علم', guide([['علم', 'عِلْم'], ['علم', 'عَلَم']]))).toBe('علم')
  })
})

describe('the marks the writer typed on the page', () => {
  const book = guide({ كتاب: 'كِتَاب' })
  it('another reading is another word', () => {
    expect(shown('كُتّاب', book)).toBe('كُتّاب')
    expect(shown('كُتّاب', book, true)).toBe('كتاب')
    expect(shown('كُتاب', book)).toBe('كُتاب')
    expect(shown('عَلم', guide({ علم: 'عَلَّم' }))).toBe('عَلَّم')
    expect(shown('عَلَم', guide({ علم: 'عَلَّم' }))).toBe('عَلَم')
  })
  it('a part of the guide’s are filled in, and more than the guide’s stand', () => {
    expect(shown('كِتاب', book)).toBe('كِتَاب')
    expect(shown('كِتَاب', guide({ كتاب: 'كِتاب' }))).toBe('كِتَاب')
    expect(shown('كِتَاب', guide({ كتاب: 'كِتاب' }), true)).toBe('كِتاب')
  })
  it('a case ending written there stands, and goes where diacritics are hidden', () => {
    expect(shown('كتابٌ', book)).toBe('كِتَابٌ')
    expect(shown('كتابٌ', guide({ كتاب: 'كِتَابُ' }))).toBe('كِتَابٌ')
    expect(shown('كتابٌ جديدٌ', book, true)).toBe('كِتَاب جديد')
  })
})

describe('withAids', () => {
  it('gives each piece of a word cut by its formatting its own marks', () => {
    const text = 'في الخرطوم أمس'
    const aids = readingAidsIn(text, KHARTOUM, false)
    const pieces = [text.slice(0, 6), text.slice(6, 8), text.slice(8)]
    let at = 0
    const out = pieces.map((piece) => withAids(piece, (at += piece.length) - piece.length, aids, (rest) => rest))
    expect(out).toEqual(['في الخُ', 'رْطُ', 'وم أمس'])
  })
})

describe('what a voice says', () => {
  const said = (text: string, language: 'ar' | 'en', of: ReturnType<typeof guide>) => guideSaidIn(text, language, of).map((part) => [text.slice(part.start, part.end), part.text])
  it('is the vocalised form, each mark over its letter and the last over the word’s end', () => {
    expect(said('زار الخرطوم.', 'ar', KHARTOUM)).toEqual([['الخرطوم', 'الخُرْطُوم']])
    expect(guideSaidIn('كتابٌ', 'ar', guide({ كتاب: 'كِتَاب' }))[0]).toEqual({ start: 0, end: 5, text: 'كِتَابٌ', from: [0, 0, 1, 1, 2, 3, 4] })
  })
  it('is a respelling in the letters its voice reads, and nothing for the other voice', () => {
    const names = guide({ Chernobyl: 'chur-NOH-bil' })
    expect(said('Chernobyl burned.', 'en', names)).toEqual([['Chernobyl', 'chur-NOH-bil']])
    expect(said('مدينة Chernobyl القديمة', 'ar', names)).toEqual([])
    expect(said('مدينة Chernobyl القديمة', 'ar', guide({ Chernobyl: 'تشيرنوبل' }))).toEqual([['Chernobyl', 'تشيرنوبل']])
    expect(said('الخرطوم', 'ar', guide({ الخرطوم: 'al-khar-TOOM' }))).toEqual([])
  })
  it('takes a capital the sentence gave, and no letter small for a capital', () => {
    expect(said('Market. market.', 'en', guide({ market: 'MAR-kit' }))).toEqual([['Market', 'MAR-kit'], ['market', 'MAR-kit']])
    expect(said('polish the Polish', 'en', guide({ Polish: 'POH-lish' }))).toEqual([['Polish', 'POH-lish']])
  })
  it('points each spoken word at the word it stands for, or at the whole term', () => {
    expect(guideSaidIn('New Cairo', 'en', guide({ 'New Cairo': 'noo KY-roh' }))[0]!.from).toEqual([0, 0, 2, 2, 4, 4, 4, 4, 4, 8])
    expect(guideSaidIn('Cairo', 'en', guide({ Cairo: 'KY roh' }))[0]!.from).toEqual([0, 4, 4, 0, 0, 4])
  })
  it('says ال once', () => {
    const doubled = guide({ قوقل: 'الجوجل' })
    expect(said('القوقل', 'ar', doubled)).toEqual([])
    expect(said('للقوقل', 'ar', guide({ القوقل: 'الجوجل' }))).toEqual([['لقوقل', 'لجوجل']])
  })
})

it('tells whether the guide holds Arabic', () => {
  expect(guideSpeaks([])).toBeNull()
  expect(guideSpeaks([{ id: 'a', term: 'x', respelling: '' }])).toBeNull()
  expect(guideSpeaks([{ id: 'a', term: 'x', respelling: 'eks' }])).toBe('other')
  expect(guideSpeaks([{ id: 'a', term: 'ريم', respelling: 'رِيم' }])).toBe('arabic')
})
