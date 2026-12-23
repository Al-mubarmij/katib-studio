import { describe, expect, it } from 'vitest'
import { countMatches, findMatches } from './findReplace'
import { replaceAll } from './editsInPlace'
import { type StudioDocument } from './document'

/** A small two-section document to search over. Titles AND bodies carry matches. */
function makeDoc(): StudioDocument {
  return {
    id: 'doc-1',
    title: 'The Budget Piece',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: 's1', title: 'Budget', body: 'The budget is tight. Budget again.' },
      { id: 's2', title: 'Wrap up', body: 'No mention here.' },
    ],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  }
}

describe('countMatches', () => {
  it('counts across section titles AND bodies, case-insensitively by default', () => {
    // Title "Budget" (1) + body "budget"/"Budget" (2) in s1 = 3.
    expect(countMatches(makeDoc(), 'budget')).toBe(3)
  })

  it('honours case sensitivity when asked', () => {
    // Only the lowercase "budget" in s1's body matches exactly.
    expect(countMatches(makeDoc(), 'budget', { caseSensitive: true })).toBe(1)
  })

  it('returns 0 for an empty query', () => {
    expect(countMatches(makeDoc(), '')).toBe(0)
  })

  it('returns 0 when nothing matches', () => {
    expect(countMatches(makeDoc(), 'zebra')).toBe(0)
  })

  it('treats the query as literal text, not a pattern', () => {
    const doc: StudioDocument = {
      ...makeDoc(),
      sections: [{ id: 's1', title: 'Price', body: 'It costs $5 and $5 more.' }],
    }
    expect(countMatches(doc, '$5')).toBe(2)
  })
})

describe('findMatches', () => {
  it('returns every match in reading order — each section title, then its body', () => {
    const matches = findMatches(makeDoc(), 'budget')
    // s1 title "Budget" (1), then s1 body "budget"/"Budget" (2); s2 has none.
    expect(matches).toEqual([
      { sectionId: 's1', field: 'title', start: 0, end: 6 },
      { sectionId: 's1', field: 'body', start: 4, end: 10 },
      { sectionId: 's1', field: 'body', start: 21, end: 27 },
    ])
  })

  it('agrees with countMatches on the total', () => {
    const doc = makeDoc()
    expect(findMatches(doc, 'budget')).toHaveLength(countMatches(doc, 'budget'))
  })

  it('honours case sensitivity', () => {
    const matches = findMatches(makeDoc(), 'budget', { caseSensitive: true })
    // Only the lowercase "budget" in s1's body.
    expect(matches).toEqual([{ sectionId: 's1', field: 'body', start: 4, end: 10 }])
  })

  it('returns no matches for an empty query or when nothing matches', () => {
    expect(findMatches(makeDoc(), '')).toEqual([])
    expect(findMatches(makeDoc(), 'zebra')).toEqual([])
  })

  it('treats the query as literal text, not a pattern', () => {
    const doc: StudioDocument = {
      ...makeDoc(),
      sections: [{ id: 's1', title: 'Price', body: 'It costs $5 and $5 more.' }],
    }
    expect(findMatches(doc, '$5')).toEqual([
      { sectionId: 's1', field: 'body', start: 9, end: 11 },
      { sectionId: 's1', field: 'body', start: 16, end: 18 },
    ])
  })

  it('returns mapped raw UTF-16 spans for Arabic matches after emoji and controls', () => {
    const raw = '🎬 ⁧إِنْسَان ۴٢⁩'
    const source: StudioDocument = {
      ...makeDoc(),
      sections: [{ id: 's1', title: 'إِنْسَان', body: raw }],
    }
    const matches = findMatches(source, 'انسان 42')
    expect(matches).toEqual([{ sectionId: 's1', field: 'body', start: 4, end: raw.length - 1 }])
    expect(raw.slice(matches[0]?.start, matches[0]?.end)).toBe('إِنْسَان ۴٢')
  })
})

describe('replaceAll', () => {
  it('replaces every occurrence and reports the count', () => {
    const { doc, count } = replaceAll(makeDoc(), 'budget', 'plan')
    expect(count).toBe(3)
    expect(doc.sections[0]?.title).toBe('plan')
    expect(doc.sections[0]?.body).toBe('The plan is tight. plan again.')
    // Untouched section is left exactly as it was.
    expect(doc.sections[1]?.body).toBe('No mention here.')
  })

  it('keeps surrounding text casing; only the matched spans change', () => {
    const { doc } = replaceAll(makeDoc(), 'budget', 'PLAN')
    expect(doc.sections[0]?.body).toBe('The PLAN is tight. PLAN again.')
  })

  it('replaces only exact-case matches in case-sensitive mode', () => {
    const { doc, count } = replaceAll(makeDoc(), 'budget', 'plan', { caseSensitive: true })
    expect(count).toBe(1)
    expect(doc.sections[0]?.title).toBe('Budget') // capital-B title untouched
    expect(doc.sections[0]?.body).toBe('The plan is tight. Budget again.')
  })

  it('is a no-op on an empty query (unchanged doc, count 0)', () => {
    const original = makeDoc()
    const { doc, count } = replaceAll(original, '', 'plan')
    expect(count).toBe(0)
    expect(doc).toBe(original)
  })

  it('is pure — it never mutates the input document', () => {
    const original = makeDoc()
    const snapshot = JSON.stringify(original)
    const { doc } = replaceAll(original, 'budget', 'plan')
    expect(JSON.stringify(original)).toBe(snapshot) // input unchanged
    expect(doc).not.toBe(original) // a new document is returned
    expect(doc.sections[0]).not.toBe(original.sections[0]) // changed section is new
  })

  it('keeps find/count/replace in parity over folded Arabic raw spans', () => {
    const source: StudioDocument = {
      ...makeDoc(),
      sections: [{ id: 's1', title: 'أمان', body: '😀 إِمَان ١٢ · ٱمان ۱۲' }],
    }
    const query = 'امان 12'
    const matches = findMatches(source, query)
    const counted = countMatches(source, query)
    const replaced = replaceAll(source, query, 'مطابق')
    expect(matches).toHaveLength(2)
    expect(counted).toBe(matches.length)
    expect(replaced.count).toBe(matches.length)
    expect(replaced.doc.sections[0]?.body).toBe('😀 مطابق · مطابق')
  })

  it('applies match-case only to Latin while retaining Arabic folding', () => {
    const source: StudioDocument = {
      ...makeDoc(),
      sections: [{ id: 's1', title: '', body: 'ABC إِنسان · abc أنسان' }],
    }
    expect(countMatches(source, 'abc انسان')).toBe(2)
    expect(countMatches(source, 'abc انسان', { caseSensitive: true })).toBe(1)
    expect(replaceAll(source, 'abc انسان', 'X', { caseSensitive: true }).doc.sections[0]?.body).toBe(
      'ABC إِنسان · X',
    )
  })

  it.each([
    ['Greek', 'ΑΛΦΑ', 'αλφα'],
    ['Cyrillic', 'ПРИВЕТ', 'привет'],
  ])('keeps Unicode-wide %s find/count/replace parity', (_script, upper, lower) => {
    const source: StudioDocument = {
      ...makeDoc(),
      sections: [{ id: 's1', title: '', body: `${upper} · ${lower}` }],
    }
    expect(findMatches(source, lower)).toHaveLength(2)
    expect(countMatches(source, lower)).toBe(2)
    expect(countMatches(source, lower, { caseSensitive: true })).toBe(1)
    const replaced = replaceAll(source, lower, 'matched')
    expect(replaced.count).toBe(2)
    expect(replaced.doc.sections[0]?.body).toBe('matched · matched')
  })

  it('replaces a partial lowercase expansion as one complete original grapheme', () => {
    const source: StudioDocument = {
      ...makeDoc(),
      sections: [{ id: 's1', title: '', body: 'A İ B İ' }],
    }
    const matches = findMatches(source, 'i')
    expect(matches).toEqual([
      { sectionId: 's1', field: 'body', start: 2, end: 3 },
      { sectionId: 's1', field: 'body', start: 6, end: 7 },
    ])
    expect(countMatches(source, 'i')).toBe(matches.length)
    const replaced = replaceAll(source, 'i', 'x')
    expect(replaced.count).toBe(matches.length)
    expect(replaced.doc.sections[0]?.body).toBe('A x B x')
    expect(countMatches(source, 'i', { caseSensitive: true })).toBe(0)
  })
})
