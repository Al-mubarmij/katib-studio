/**
 * The chooser's rows, resolved and worded (ADR 0054).
 *
 * What must hold: one row per resolvable record, worded EXACTLY as the Findings panel
 * words the same record — the shared `anchoredRecordRowLabel` — and a ref whose record
 * is gone silently dropped. Pure, so it is tested here directly (the house pattern per
 * `scrollSpy.ts`); the click that produces the refs is covered at the handler level in
 * `canvas/canvas.dom.test.ts`.
 */
import { describe, expect, it } from 'vitest'
import { type RangeAnchor, type StudioDocument } from '@katib/core'
import { anchoredChooserRows } from './anchoredRecords'
import { anchoredRecordRowLabel } from './FindingsPanel'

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
  it('words every kind exactly as Findings words the same record', () => {
    const rows = anchoredChooserRows(
      [
        { kind: 'comment', id: 'c1' },
        { kind: 'sourceLink', id: 'p1' },
        { kind: 'screenNote', id: 'n1' },
        { kind: 'shotRow', id: 's1' },
      ],
      DOC,
    )
    // The shared composition is the source of every label…
    expect(rows.map((row) => row.label)).toEqual([
      anchoredRecordRowLabel('comment', 'a hook line'),
      anchoredRecordRowLabel('sourceLink', 'hook'),
      anchoredRecordRowLabel('screenNote', 'a hook'),
      anchoredRecordRowLabel('shotRow', 'hook line'),
    ])
    // …and the positive control pins the words themselves: the Findings kind labels,
    // the snippet's own “…”, the studio's standing em-dash join.
    expect(rows[0]?.label).toBe('Comments — “a hook line”')
    expect(rows[1]?.label).toBe('Source links — “hook”')
    expect(rows[2]?.label).toBe('Screen notes — “a hook”')
    expect(rows[3]?.label).toBe('Shot list — “hook line”')
  })

  it('carries the record through, with a stable per-record row id', () => {
    const rows = anchoredChooserRows([{ kind: 'comment', id: 'c1' }], DOC)
    expect(rows).toEqual([
      { id: 'comment:c1', label: anchoredRecordRowLabel('comment', 'a hook line'), record: { kind: 'comment', id: 'c1' } },
    ])
  })

  it('drops a ref whose record is gone — a row naming nothing would be a lie', () => {
    const rows = anchoredChooserRows(
      [
        { kind: 'comment', id: 'missing' },
        { kind: 'shotRow', id: 's1' },
      ],
      DOC,
    )
    expect(rows.map((row) => row.id)).toEqual(['shotRow:s1'])
  })
})
