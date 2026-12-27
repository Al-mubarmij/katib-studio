import { beforeEach, describe, expect, it } from 'vitest'
import { type RangeComment, type Section } from '@katib/core'
import {
  appendCut,
  clearCuts,
  cutsByRow,
  listCuts,
  makeCut,
  previewOf,
  removeCut,
  type Cut,
} from './cutsStore'

function section(id: string, title = 'Hook', body = ''): Section {
  return { id, title, body }
}

function cut(docId: string, cutAt: string, sectionId = `${docId}-s`): Cut {
  return {
    id: `${docId}-${cutAt}`,
    docId,
    section: section(sectionId),
    title: 'Hook',
    preview: '',
    cutAt,
  }
}

describe('cutsStore (the "nothing is lost" tray for removed sections)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('lists newest first after appending in chronological order', () => {
    appendCut(cut('a', '2026-01-01T00:00:00.000Z'))
    appendCut(cut('a', '2026-01-02T00:00:00.000Z'))
    appendCut(cut('a', '2026-01-03T00:00:00.000Z'))

    const list = listCuts('a')
    expect(list.map((c) => c.cutAt)).toEqual([
      '2026-01-03T00:00:00.000Z',
      '2026-01-02T00:00:00.000Z',
      '2026-01-01T00:00:00.000Z',
    ])
  })

  it('returns an empty array for a document with no cuts', () => {
    expect(listCuts('nope')).toEqual([])
  })

  it('deeply preserves range comments with their removed Section', () => {
    const source = section('s', 'Hook', 'Arabic مرحبًا')
    const comment: RangeComment = {
      id: 'comment', body: 'راجع', state: 'open', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
      anchor: { id: 'anchor', sectionId: 's', start: 7, end: 13, quote: 'مرحبًا', prefix: 'Arabic ', suffix: '', state: 'attached' },
    }
    const made = makeCut('doc', source, '2026-01-01T00:00:00.000Z', 0, [], [comment])
    source.body = 'changed'
    comment.body = 'changed'
    expect(made.section.body).toBe('Arabic مرحبًا')
    expect(made.comments?.[0]?.body).toBe('راجع')
  })

  it('keeps cuts for different documents isolated from each other', () => {
    appendCut(cut('a', '2026-01-01T00:00:00.000Z'))
    appendCut(cut('b', '2026-01-01T00:00:00.000Z'))
    appendCut(cut('b', '2026-01-02T00:00:00.000Z'))

    expect(listCuts('a')).toHaveLength(1)
    expect(listCuts('b')).toHaveLength(2)
    expect(listCuts('a').every((c) => c.docId === 'a')).toBe(true)
    expect(listCuts('b').every((c) => c.docId === 'b')).toBe(true)
  })

  it('caps at 50 cuts per document, dropping the oldest first', () => {
    for (let i = 0; i < 55; i++) {
      const iso = new Date(2026, 0, 1, 0, 0, i).toISOString()
      appendCut(cut('a', iso, `a-s${i}`))
    }
    const list = listCuts('a')
    expect(list).toHaveLength(50)
    const newestIso = new Date(2026, 0, 1, 0, 0, 54).toISOString()
    const droppedIso = new Date(2026, 0, 1, 0, 0, 0).toISOString()
    expect(list[0]?.cutAt).toBe(newestIso)
    expect(list.some((c) => c.cutAt === droppedIso)).toBe(false)
  })

  it('removes a single cut by id, leaving the rest untouched', () => {
    const c1 = cut('a', '2026-01-01T00:00:00.000Z')
    const c2 = cut('a', '2026-01-02T00:00:00.000Z')
    appendCut(c1)
    appendCut(c2)

    removeCut(c1.id)

    const list = listCuts('a')
    expect(list).toHaveLength(1)
    expect(list[0]?.id).toBe(c2.id)
  })

  it('removing an unknown cut id is a harmless no-op', () => {
    appendCut(cut('a', '2026-01-01T00:00:00.000Z'))
    expect(() => removeCut('missing-id')).not.toThrow()
    expect(listCuts('a')).toHaveLength(1)
  })

  it('clears all cuts for one document without touching others', () => {
    appendCut(cut('a', '2026-01-01T00:00:00.000Z'))
    appendCut(cut('b', '2026-01-01T00:00:00.000Z'))

    clearCuts('a')

    expect(listCuts('a')).toEqual([])
    expect(listCuts('b')).toHaveLength(1)
  })

  it('clearing a document with no cuts is a harmless no-op', () => {
    expect(() => clearCuts('nope')).not.toThrow()
    expect(listCuts('nope')).toEqual([])
  })

  it('previewOf collapses whitespace and caps long bodies with an ellipsis', () => {
    expect(previewOf('  a   b\n\nc  ')).toBe('a b c')
    const long = 'x'.repeat(200)
    const preview = previewOf(long)
    expect(preview).toHaveLength(121) // 120 chars + the ellipsis
    expect(preview.endsWith('…')).toBe(true)
  })

  it('makeCut snapshots title + preview and deep-clones the section', () => {
    const src = section('s1', 'Opening', 'The quick   brown fox')
    const made = makeCut('doc-1', src, '2026-01-01T00:00:00.000Z', 0)

    expect(made.docId).toBe('doc-1')
    expect(made.title).toBe('Opening')
    expect(made.preview).toBe('The quick brown fox')
    expect(made.cutAt).toBe('2026-01-01T00:00:00.000Z')
    expect(made.section).toEqual(src)
    expect(made.section).not.toBe(src) // a clone, so later edits can't mutate the cut

    // Mutating the source afterwards leaves the stored cut untouched.
    src.body = 'changed'
    expect(made.section.body).toBe('The quick   brown fox')
  })

  it('appends a cut built by makeCut and reads it back', () => {
    const made = makeCut('doc-1', section('s1', 'Scene', 'Body text'), '2026-02-02T00:00:00.000Z', 0)
    appendCut(made)
    const list = listCuts('doc-1')
    expect(list).toHaveLength(1)
    expect(list[0]?.id).toBe(made.id)
    expect(list[0]?.preview).toBe('Body text')
  })
})

/* ---- a Cut remembers WHERE it was (N10) --------------------------------------- */

describe('a row of a table in the Cuts list (ADR 0258)', () => {
  it('is one line with the words of all its parts, each other Cut a line of its own', () => {
    const part = (id: string, body: string, cutAt: string, atIndex: number): Cut => ({ ...cut('film', cutAt, id), id, section: section(id, 'Shot 2', body), preview: body, atIndex })
    // The newest first, as the store keeps them: a row's last part was cut last.
    const listed = cutsByRow([part('c2', 'Two minutes left.', 'T2', 5), part('b2', '', 'T2', 4), part('a2', 'Hala stands.', 'T2', 3), part('x', 'Alone.', 'T1', 0)])
    expect(listed.map(({ id, section: { body } }) => [id, body])).toEqual([['a2', 'Hala stands.\n\nTwo minutes left.'], ['x', 'Alone.']])
    expect(listed[0]!.preview).toContain('Hala stands.')
  })
})

describe('a Cut’s recorded position', () => {
  it('records the index it was cut from, so restoring puts it back there', () => {
    const cut = makeCut('doc-1', { id: 's2', title: 'Turn', body: 'two' }, '2026-08-18T00:00:00.000Z', 1)
    expect(cut.atIndex).toBe(1)
  })

  it('records nothing when no position is given, and carries no residue', () => {
    // The same residue-free posture every optional record here takes: absent, not zero,
    // because 0 is a real index and would mean "put it at the top".
    const cut = makeCut('doc-1', { id: 's1', title: 'Hook', body: 'one' }, '2026-08-18T00:00:00.000Z', undefined)
    expect('atIndex' in cut).toBe(false)
  })

  it('keeps 0 as a real index rather than dropping it', () => {
    const cut = makeCut('doc-1', { id: 's1', title: 'Hook', body: 'one' }, '2026-08-18T00:00:00.000Z', 0)
    expect(cut.atIndex).toBe(0)
  })
})
