import { describe, expect, it } from 'vitest'
import {
  arabicScriptShare,
  findSearchSpans,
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
    const raw = 'هـةىؤئ‍‌'
    expect(normalizeSearchText(raw).text).toBe(raw)
    expect(findSearchSpans('كت‌اب', 'كتاب')).toEqual([])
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
