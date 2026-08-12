import { describe, expect, it } from 'vitest'
import { countMatches, replaceAll } from './findReplace'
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
})
