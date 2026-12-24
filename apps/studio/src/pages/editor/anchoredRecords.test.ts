/**
 * The chooser's rows, resolved and worded (ADR 0054, corrected same-day).
 *
 * What must hold: one row per resolvable record, worded by the record's OWN KIND — the
 * owner's day-one find pinned below: two screen notes of different kinds over one range
 * must read as two DIFFERENT rows, which the first cut's category wording ("Screen
 * notes" for both) could not do. A ref whose record is gone is silently dropped. Pure,
 * so it is tested here directly (the house pattern per `scrollSpy.ts`); the click that
 * produces the refs is covered at the handler level in `canvas/canvas.dom.test.ts`.
 */
import { describe, expect, it } from 'vitest'
import { type RangeAnchor, type StudioDocument } from '@katib/core'
import { anchoredChooserRows, type AnchoredRecordKindLabels } from './anchoredRecords'

const anchor = (id: string, sectionId: string, quote: string): RangeAnchor => ({
  id,
  sectionId,
  start: 0,
  end: quote.length,
  quote,
  prefix: '',
  suffix: '',
  state: 'attached',
})

/** The pack's own words, as EditorPage supplies them. */
const LABELS: AnchoredRecordKindLabels = {
  comment: 'Comment',
  sourcePassage: 'Source passage',
  sourceNeed: 'Needs a source',
  onScreenText: 'On-screen text',
  quoteCard: 'Quote card',
  shotList: 'Shot list',
  doNotTranslate: 'Keep as-is',
}

const DOC: StudioDocument = {
  id: 'doc',
  title: 'Piece',
  formatId: 'test',
  status: 'draft',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  sections: [{ id: 'a', title: 'Hook', body: 'a hook line' }],
  comments: [
    {
      id: 'c1',
      anchor: anchor('rc1', 'a', 'a hook line'),
      body: 'Tighten this',
      state: 'open',
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    },
  ],
  passageLinks: [
    {
      id: 'p1',
      material: { id: 'ma1', materialId: 'm1', start: 0, end: 4, quote: 'note', prefix: '', suffix: '', state: 'attached' },
      manuscript: anchor('rp1', 'a', 'hook'),
      createdAt: '2026-01-01',
    },
  ],
  deliverables: {
    screenNotes: [
      {
        id: 'n1',
        kind: 'lower-third',
        anchor: anchor('rn1', 'a', 'a hook'),
        primary: '',
        secondary: '',
        createdAt: '2026-01-01',
      },
      {
        id: 'n2',
        kind: 'quote-card',
        anchor: anchor('rn2', 'a', 'a hook'),
        primary: '',
        secondary: '',
        createdAt: '2026-01-01',
      },
    ],
    shots: [
      {
        id: 's1',
        anchor: anchor('rs1', 'a', 'hook line'),
        visual: '',
        footageType: '',
        source: '',
        notes: '',
        createdAt: '2026-01-01',
      },
    ],
  },
}

describe('anchoredChooserRows', () => {
  it('words every row by the record"s own kind, in the caller"s pack words', () => {
    const rows = anchoredChooserRows(
      [
        { kind: 'comment', id: 'c1' },
        { kind: 'sourceLink', id: 'p1' },
        { kind: 'screenNote', id: 'n1' },
        { kind: 'shotRow', id: 's1' },
      ],
      DOC,
      LABELS,
    )
    expect(rows.map((row) => row.label)).toEqual([
      'Comment — “a hook line”',
      'Source passage — “hook”',
      'On-screen text — “a hook”',
      'Shot list — “hook line”',
    ])
  })

  it('two screen notes of different kinds read as two DIFFERENT rows — the owner"s find', () => {
    // The first cut worded both by their Findings category ("Screen notes"), so an
    // on-screen text stacked with a quote card produced two identical rows and the
    // chooser could not do the one job it exists for. The kind is the word.
    const rows = anchoredChooserRows(
      [
        { kind: 'screenNote', id: 'n1' },
        { kind: 'screenNote', id: 'n2' },
      ],
      DOC,
      LABELS,
    )
    expect(rows.map((row) => row.label)).toEqual([
      'On-screen text — “a hook”',
      'Quote card — “a hook”',
    ])
    expect(rows[0]?.label).not.toBe(rows[1]?.label)
  })

  it('display-trims the quote — a stored trailing space is not a menu row"s typo', () => {
    const doc: StudioDocument = {
      ...DOC,
      comments: [
        {
          id: 'c2',
          anchor: anchor('rc2', 'a', 'a hook line '),
          body: '',
          state: 'open',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      ],
    }
    const rows = anchoredChooserRows([{ kind: 'comment', id: 'c2' }], doc, LABELS)
    expect(rows[0]?.label).toBe('Comment — “a hook line”')
    // The anchor itself is untouched — the trim is display-only.
    expect(doc.comments?.[0]?.anchor.quote).toBe('a hook line ')
  })

  it('carries the record through, with a stable per-record row id', () => {
    const rows = anchoredChooserRows([{ kind: 'comment', id: 'c1' }], DOC, LABELS)
    expect(rows).toEqual([
      { id: 'comment:c1', label: 'Comment — “a hook line”', record: { kind: 'comment', id: 'c1' } },
    ])
  })

  it('drops a ref whose record is gone — a row naming nothing would be a lie', () => {
    const rows = anchoredChooserRows(
      [
        { kind: 'comment', id: 'missing' },
        { kind: 'shotRow', id: 's1' },
      ],
      DOC,
      LABELS,
    )
    expect(rows.map((row) => row.id)).toEqual(['shotRow:s1'])
  })
})
