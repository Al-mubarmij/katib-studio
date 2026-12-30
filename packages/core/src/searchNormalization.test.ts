import { describe, expect, it } from 'vitest'
import {
  arabicLetterCounts,
  arabicScriptShare,
  cutAtWord,
  findSearchSpans,
  foldedText,
  normalizeSearchText,
  rawSpanForNormalizedRange,
} from './searchNormalization'

describe('search-only mapped normalization', () => {
  it.each([
    ['آمان', 'امان'],
    ['أمان', 'امان'],
    ['إمان', 'امان'],
    ['ٱمان', 'امان'],
    ['إِنْسَان', 'انسان'],
    ['١٢٣ ۴۵۶ 789', '123 456 789'],
    ['A⁧إِنْسَان⁩ 42', 'aانسان 42'],
  ])('normalizes %j to %j', (raw, expected) => {
    expect(normalizeSearchText(raw).text).toBe(expected)
  })

  it('reads the same by itself as it does with its way back', () => {
    const marks = String.fromCodePoint(0x64b, 0x651, 0x670, 0x640, 0x200f, 0x2067, 0x301)
    const pieces = ['آأإٱا', 'ة ه ى ي', 'é e\u0301 İ Σ ΌΣΟΣ', '١٢٣ ۴۵۶', '👩‍👩‍👧 🇸🇩', 'किताब', 'ا\u0653 و\u0654', '한국 \u1112\u1161\u11ab', marks]
    for (const one of pieces) {
      for (const other of pieces) {
        const raw = [...one].flatMap((character, n) => [character, [...other][n % [...other].length]]).join('') + other
        expect(foldedText(raw)).toBe(normalizeSearchText(raw).text)
      }
    }
  })

  it('makes Latin case optional without changing Arabic equivalences', () => {
    expect(normalizeSearchText('ABC إِنْسَان').text).toBe('abc انسان')
    expect(normalizeSearchText('ABC إِنْسَان', { caseSensitive: true }).text).toBe(
      'ABC انسان',
    )
  })

  it('uses locale-neutral Unicode lowercase across scripts', () => {
    expect(normalizeSearchText('ΑΛΦΑ ПРИВЕТ').text).toBe('αλφα привет')
    expect(findSearchSpans('ΟΣ', 'ος')).toEqual([{ start: 0, end: 2 }])
    expect(normalizeSearchText('ΑΛΦΑ ПРИВЕТ', { caseSensitive: true }).text).toBe(
      'ΑΛΦΑ ПРИВЕТ',
    )
  })

  it('preserves ZWJ/ZWNJ and meaning-bearing Arabic letters', () => {
    // Tatweel used to sit in this list. It does not belong: it is the one Arabic
    // character with no sound and no meaning behind it (see the tatweel test below).
    const raw = 'هةىؤئ\u200d\u200c'
    expect(normalizeSearchText(raw).text).toBe(raw)
    expect(findSearchSpans('كت\u200cاب', 'كتاب')).toEqual([])
  })

  it('folds tatweel away, so an elongated word matches the plain one', () => {
    // Microsoft's own definition of the elongation this character carries: it "doesn't
    // affect the sound or the meaning of the word, just the appearance" — which is why
    // Word's Arabic Find matches "characters with or without kashidas", and why the
    // studio's own Arabic-correct matcher now does too (ADR 0163).
    expect(normalizeSearchText('الكـــتاب').text).toBe('الكتاب')
    expect(findSearchSpans('قرأت الكـتـاب أمس', 'الكتاب')).toEqual([{ start: 5, end: 13 }])
    // The span maps back to the writer's own characters, tatweel included, so a Replace
    // over the match can never leave half an elongation behind.
    expect('قرأت الكـتـاب أمس'.slice(5, 13)).toBe('الكـتـاب')
    // A lone tatweel normalizes to nothing at all, the same way a lone bidi control does.
    expect(normalizeSearchText('\u0640').text).toBe('')
  })

  it('does not perform compatibility or meaning-changing folds', () => {
    expect(normalizeSearchText('ﬁ').text).toBe('ﬁ')
    expect(findSearchSpans('ﬁ ة ى', 'fi')).toEqual([])
    expect(findSearchSpans('ﬁ ة ى', 'ه')).toEqual([])
    expect(findSearchSpans('ﬁ ة ى', 'ي')).toEqual([])
  })

  it('maps a folded match to the complete original UTF-16 graphemes', () => {
    const raw = '🎬 ⁧إِنْسَان⁩ ۴٢'
    const [span] = findSearchSpans(raw, 'انسان 42')
    expect(span).toEqual({ start: 4, end: raw.length })
    expect(raw.slice(span?.start, span?.end)).toBe('إِنْسَان⁩ ۴٢')
  })

  it('expands a partial lowercase-expansion match to its complete source grapheme', () => {
    const raw = 'xİy'
    expect(normalizeSearchText(raw).text).toBe('xi̇y')
    expect(findSearchSpans(raw, 'i')).toEqual([{ start: 1, end: 2 }])
    expect(findSearchSpans(raw, '̇')).toEqual([{ start: 1, end: 2 }])
    expect(findSearchSpans('İİ', 'i')).toEqual([{ start: 0, end: 1 }, { start: 1, end: 2 }])
  })

  it('will not return a span that starts or ends inside a grapheme or surrogate pair', () => {
    const mapped = normalizeSearchText('👩🏽‍💻 إِ')
    expect(rawSpanForNormalizedRange(mapped, 1, 2)).toBeNull()
    expect(findSearchSpans('😀', '\ude00')).toEqual([])
    expect(findSearchSpans('👩🏽‍💻', '👩')).toEqual([])
    expect(findSearchSpans('😀 إِ', '😀 ا')).toEqual([{ start: 0, end: 5 }])
  })

  it('is idempotent', () => {
    const once = normalizeSearchText('A⁧إِنْسَان⁩ ۴٢').text
    expect(normalizeSearchText(once).text).toBe(once)
  })

  it('keeps seeded mapping invariants: monotone, bounded and surrogate-safe', () => {
    let state = 0x5eed1234
    const next = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      return state
    }
    const atoms = ['إِ', 'آ', 'بّ', '۴', '٢', 'A', 'z', '😀', '👩🏽‍💻', '⁧', '⁩', '‌', ' ']

    for (let sample = 0; sample < 100; sample += 1) {
      let raw = ''
      const count = 1 + (next() % 30)
      for (let index = 0; index < count; index += 1) raw += atoms[next() % atoms.length]
      const mapped = normalizeSearchText(raw)
      expect(mapped.rawStarts).toHaveLength(mapped.text.length)
      expect(mapped.rawEnds).toHaveLength(mapped.text.length)

      let previousStart = 0
      let previousEnd = 0
      for (let index = 0; index < mapped.text.length; index += 1) {
        const start = mapped.rawStarts[index]
        const end = mapped.rawEnds[index]
        expect(start).toBeDefined()
        expect(end).toBeDefined()
        if (start === undefined || end === undefined) continue
        expect(start).toBeGreaterThanOrEqual(previousStart)
        expect(end).toBeGreaterThanOrEqual(previousEnd)
        expect(start).toBeGreaterThanOrEqual(0)
        expect(end).toBeLessThanOrEqual(raw.length)
        expect(end).toBeGreaterThan(start)
        expect(start === 0 || !/[\uD800-\uDBFF]/u.test(raw[start - 1] ?? '') || !/[\uDC00-\uDFFF]/u.test(raw[start] ?? '')).toBe(true)
        expect(end === raw.length || !/[\uD800-\uDBFF]/u.test(raw[end - 1] ?? '') || !/[\uDC00-\uDFFF]/u.test(raw[end] ?? '')).toBe(true)
        previousStart = start
        previousEnd = end
      }
      expect(normalizeSearchText(mapped.text).text).toBe(mapped.text)
    }
  })
})

/* ------------------------------------------------------------------------- *
 * The Arabic-script share (ADR 0042 §2) — a mechanical codepoint fact, and
 * ONLY that: these tests never touch a duration or a word count.
 * ------------------------------------------------------------------------- */
describe('arabicScriptShare', () => {
  it('is 0 for empty or letterless text — no evidence of Arabic is the honest default', () => {
    expect(arabicScriptShare('')).toBe(0)
    expect(arabicScriptShare('   123 — 456!  ')).toBe(0)
  })

  it('is 1 for text that is entirely Arabic-script letters', () => {
    expect(arabicScriptShare('مرحبا بالعالم')).toBe(1)
  })

  it('is 0 for text with no Arabic-script letters at all', () => {
    expect(arabicScriptShare('Hello, world!')).toBe(0)
  })

  it('counts LETTERS only, on both sides — digits, punctuation and spaces are invisible to it', () => {
    // Two Arabic letters, two Latin letters: 0.5, unaffected by the digits or the space
    // sitting between them.
    expect(arabicScriptShare('مر 42 ab')).toBe(0.5)
  })

  it('is the honest fraction for a mixed script, whichever side is larger', () => {
    // السلام = 6 Arabic letters, abcd = 4 Latin letters: 6/10 = 0.6 (a codepoint tally,
    // not a word count).
    expect(arabicScriptShare('السلام abcd')).toBeCloseTo(0.6, 10)
  })
})

/**
 * `arabicLetterCounts` (ADR 0131) — the `{letters, arabicLetters}` pair `arabicScriptShare`
 * is now a thin ratio over, exposed so a caller holding several pieces of text (a
 * manuscript's own sections) can sum the COUNTS and divide once instead of joining the
 * pieces into one string first. It also carries a bounded, content-keyed cache so asking
 * about the SAME text twice does not re-scan it — both are proved directly here.
 */
describe('arabicLetterCounts (ADR 0131)', () => {
  it('is exactly what arabicScriptShare divides — the same fraction, recovered from the counts', () => {
    for (const text of ['', '   123 — 456!  ', 'مرحبا بالعالم', 'Hello, world!', 'مر 42 ab', 'السلام abcd']) {
      const { letters, arabicLetters } = arabicLetterCounts(text)
      const expectedShare = letters === 0 ? 0 : arabicLetters / letters
      expect(arabicScriptShare(text)).toBe(expectedShare)
    }
  })

  it('summing counts across pieces and dividing once is a DIFFERENT (and correct) number from averaging each piece\'s own share', () => {
    // Piece A: a long, all-Arabic phrase (its own share is 1.0). Piece B: a short,
    // all-English phrase (its own share is 0.0). Because A has far more letters than
    // B, the ratio of the SUMS sits well above 0.5 — genuinely "predominantly Arabic".
    // Naively averaging the two per-piece shares would give (1.0 + 0.0) / 2 = 0.5
    // instead, the WRONG, length-blind number an average produces.
    // `documentIsPredominantlyArabic` (document.ts) sums counts for exactly this reason.
    const a = 'السلام عليكم ورحمة الله وبركاته اجمعين يا اصدقاء'
    const b = 'hi there!' // 7 Latin letters
    const countsA = arabicLetterCounts(a)
    const countsB = arabicLetterCounts(b)
    expect(countsA.letters).toBe(countsA.arabicLetters) // A is all-Arabic
    expect(countsB.arabicLetters).toBe(0) // B is all-Latin
    const totalLetters = countsA.letters + countsB.letters
    const totalArabic = countsA.arabicLetters + countsB.arabicLetters
    const ratioOfSums = totalArabic / totalLetters
    const averageOfShares = (arabicScriptShare(a) + arabicScriptShare(b)) / 2
    expect(ratioOfSums).toBeGreaterThan(0.5)
    expect(averageOfShares).not.toBe(ratioOfSums)
  })

  it('the cache never confuses two different strings, even interleaved past its bound', () => {
    const arabic = 'مرحبا بالعالم'
    const english = 'hello world'
    const expectedArabic = arabicLetterCounts(arabic)
    const expectedEnglish = arabicLetterCounts(english)
    for (let i = 0; i < 320; i += 1) arabicLetterCounts(`filler ${i} نص`)
    expect(arabicLetterCounts(arabic)).toEqual(expectedArabic)
    expect(arabicLetterCounts(english)).toEqual(expectedEnglish)
  })
})

describe('words cut to a room (ADR 0243 point 3)', () => {
  it('end at the end of a word', () => {
    expect(cutAtWord('النص الكامل للحلقة الأولى عن فيضان النيل', 24)).toBe('النص الكامل للحلقة…')
    expect(cutAtWord('The full script of the first episode', 24)).toBe('The full script of the…')
    expect(cutAtWord('  one\n two ', 24)).toBe('one two')
  })
  it('count letters, and not the marks on them', () => {
    const marked = 'ذَهَبَ الوَلَدُ إلى البَيْتِ'
    expect(marked.length).toBeGreaterThan(24)
    expect(cutAtWord(marked, 24)).toBe(marked)
  })
  it('cut one word that is longer than the room between two letters', () => {
    expect(cutAtWord('مُ'.repeat(30), 5)).toBe(`${'مُ'.repeat(5)}…`)
  })
})
