import { describe, it, expect } from 'vitest'
import {
  briefTerms,
  findMustNotSay,
  findMustSay,
  findSuperlatives,
  runChecks,
  DECLARABLE_CHECKS,
  UNIVERSAL_CHECKS,
} from './checks'
import type { StudioDocument } from './document'
import type { CheckId, Format } from './types'

/**
 * THE COPY CHECKS AND THE SEAM THAT LETS THEM EXIST (ADR 0191).
 *
 * Two things are proved here. First, the checks themselves: a term the brief says must
 * appear and does not, a term it rules out and that does, and the five superlatives one
 * regulator publishes guidance for. Second — and this is the part that matters longest —
 * that `runChecks` no longer decides what a kind of writing is checked for. A Format
 * declares it, and a Format that declares nothing gets nothing.
 */

const SID = 'sec-1'
const TITLE = 'Opening'

function mkDoc(sections: StudioDocument['sections']): StudioDocument {
  return {
    id: 'doc',
    title: 'Piece',
    formatId: 'fmt',
    status: 'draft',
    sections,
    createdAt: '2026-09-04T00:00:00.000Z',
    updatedAt: '2026-09-04T00:00:00.000Z',
  }
}

function mkFormat(checkIds: readonly CheckId[] | undefined): Format {
  return {
    id: 'format.stub',
    family: 'stub',
    label: 'Stub',
    lengthUnit: 'words',
    editorSurface: 'prose',
    structureTemplate: [],
    timelineLanes: [],
    previewLenses: [],
    shipPresets: [],
    repurposeTargets: [],
    methodTags: [],
    ...(checkIds ? { checkIds } : {}),
  }
}

describe('briefTerms — one line, one term, and no syntax to learn', () => {
  it('reads a line as a term and drops the blanks', () => {
    expect(briefTerms('Prices include VAT\n\nOver 18s only\n')).toEqual([
      'Prices include VAT',
      'Over 18s only',
    ])
  })

  it('strips the list marker a person types by hand, in every shape', () => {
    expect(briefTerms('- Prices include VAT\n• Over 18s only\n1. Terms apply\n2) Ask a doctor')).toEqual([
      'Prices include VAT',
      'Over 18s only',
      'Terms apply',
      'Ask a doctor',
    ])
  })

  it('drops a separator row, which has no words to match on', () => {
    expect(briefTerms('Prices include VAT\n———\nOver 18s only')).toEqual([
      'Prices include VAT',
      'Over 18s only',
    ])
  })

  it('says a term once however many times it is written', () => {
    expect(briefTerms('Terms apply\nTerms apply')).toEqual(['Terms apply'])
  })

  it('reads Arabic lines the same way', () => {
    expect(briefTerms('- تُطبَّق الشروط\n\nللكبار فقط')).toEqual(['تُطبَّق الشروط', 'للكبار فقط'])
  })
})

describe('findMustSay — the line the brief asks for, and this document does not carry', () => {
  const doc = mkDoc([
    { id: SID, title: 'Prices include VAT', body: 'Book a table before Friday.', role: 'body' },
  ])

  it('says nothing when the line is in the writing', () => {
    expect(findMustSay(mkDoc([{ id: SID, title: TITLE, body: 'Prices include VAT.', role: 'body' }]), [
      'Prices include VAT',
    ])).toEqual([])
  })

  it('counts a heading as the document saying it', () => {
    expect(findMustSay(doc, ['Prices include VAT'])).toEqual([])
  })

  it('names the missing line and points at the brief, not at a place in the text', () => {
    const found = findMustSay(doc, ['Over 18s only'])
    expect(found).toHaveLength(1)
    expect(found[0]?.check).toBe('must-say')
    expect(found[0]?.sectionId).toBe('brief:must-say')
    expect(found[0]?.sectionTitle).toBe('Brief')
    expect(found[0]?.message).toBe('The must-say line "Over 18s only" does not appear in this document.')
    expect(found[0]?.snippet).toBe('Over 18s only')
  })

  it('reads Arabic through its own prefixes, the way every other check does', () => {
    const arabic = mkDoc([
      { id: SID, title: TITLE, body: 'نكتب هنا وتُطبَّق الشروط على كل حجز.', role: 'body' },
    ])
    expect(findMustSay(arabic, ['تطبق الشروط'])).toEqual([])
    expect(findMustSay(arabic, ['للكبار فقط'])).toHaveLength(1)
  })
})

describe('findMustNotSay — the term the brief rules out, standing in the copy', () => {
  it('reports every occurrence, in reading order, whichever term found it', () => {
    const text = 'A cure for winter. Nothing is guaranteed. A cure again.'
    const findings = findMustNotSay(SID, TITLE, text, ['guaranteed', 'cure'])
    expect(findings.map((f) => f.check)).toEqual(['must-not-say', 'must-not-say', 'must-not-say'])
    expect(findings[0]?.message).toContain('"cure"')
    expect(findings[1]?.message).toContain('"guaranteed"')
    expect(findings[2]?.message).toContain('"cure"')
  })

  it('says nothing when the brief rules nothing out', () => {
    expect(findMustNotSay(SID, TITLE, 'A cure for winter.', [])).toEqual([])
  })
})

describe('findSuperlatives — the five terms one regulator publishes guidance for', () => {
  it('finds each of them', () => {
    const text = 'The best coffee, our leading blend, the premier roast, our best-selling bag, the no. 1 choice, number one again.'
    expect(findSuperlatives(SID, TITLE, text)).toHaveLength(6)
  })

  it('leaves the verb alone — "leading to" is not a claim', () => {
    expect(findSuperlatives(SID, TITLE, 'A habit leading to better mornings.')).toEqual([])
  })

  it('states what it saw and nothing about what it means (ADR 0004)', () => {
    const found = findSuperlatives(SID, TITLE, 'The best coffee in town.')
    expect(found[0]?.message).toBe('The superlative "best" appears in "Opening".')
  })

  it('is silent in Arabic, because no authority publishes the list', () => {
    expect(findSuperlatives(SID, TITLE, 'أفضل قهوة في المدينة.')).toEqual([])
  })
})

describe('runChecks — the Format decides what runs (ADR 0191)', () => {
  const doc = mkDoc([
    {
      id: SID,
      title: TITLE,
      body: 'This is just really the best coffee. Nothing is guaranteed.',
      role: 'body',
    },
  ])
  const inputs = { mustSay: ['Over 18s only'], mustNotSay: ['guaranteed'] }

  it('runs only what the Format names', () => {
    const findings = runChecks(doc, { ...inputs, format: mkFormat(['filler']) })
    expect(new Set(findings.map((f) => f.check))).toEqual(new Set(['filler']))
  })

  it('runs nothing declarable for a Format that declares none', () => {
    const findings = runChecks(doc, { ...inputs, format: mkFormat(undefined) })
    expect(findings.filter((f) => (DECLARABLE_CHECKS as readonly string[]).includes(f.check))).toEqual([])
  })

  it('still runs the universal pair, which no Format may declare', () => {
    const arabic = mkDoc([{ id: SID, title: TITLE, body: 'قال‏لهــا شيئا , ثم مضى', role: 'body' }])
    const checks = runChecks(arabic, { format: mkFormat(undefined) }).map((f) => f.check)
    expect(checks.some((check) => (UNIVERSAL_CHECKS as readonly string[]).includes(check))).toBe(true)
  })

  it('with no Format named, nothing narrows the run', () => {
    const checks = new Set(runChecks(doc, inputs).map((f) => f.check))
    expect(checks.has('filler')).toBe(true)
    expect(checks.has('must-say')).toBe(true)
    expect(checks.has('must-not-say')).toBe(true)
    expect(checks.has('superlative')).toBe(true)
  })

  it('puts the missing must-say lines ahead of the walk, where they are about the whole document', () => {
    const findings = runChecks(doc, { ...inputs, format: mkFormat(['filler', 'must-say']) })
    expect(findings[0]?.check).toBe('must-say')
  })

  it('holds the two halves of the set apart', () => {
    for (const universal of UNIVERSAL_CHECKS) {
      expect((DECLARABLE_CHECKS as readonly string[]).includes(universal)).toBe(false)
    }
  })
})
