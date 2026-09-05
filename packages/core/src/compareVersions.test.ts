import { describe, expect, it } from 'vitest'
import { compareVersions, MAX_VERSION_DIFF_CELLS, type DocumentVersion, type StudioDocument } from './index'
import { changeSummary, versionPanelFrom } from './compareVersions'

function documentWith(sections: StudioDocument['sections']): StudioDocument {
  return { id: 'doc', title: 'Piece', formatId: 'test', status: 'draft', sections, createdAt: '2026-01-01', updatedAt: '2026-01-01' }
}
function version(id: string, sections: StudioDocument['sections']): DocumentVersion {
  return { id, docId: 'doc', label: id, createdAt: `2026-01-0${id === 'A' ? 1 : 2}`, wordCount: 0, note: '', snapshot: documentWith(sections) }
}

function reconstruct(parts: NonNullable<ReturnType<typeof comparedBody>>['parts'], side: 'before' | 'after'): string {
  return parts.filter((part) => part.kind !== (side === 'before' ? 'addition' : 'deletion')).map((part) => part.text).join('')
}
function comparedBody(result: ReturnType<typeof compareVersions>) {
  if (result.kind !== 'comparison') throw new Error('comparison expected')
  const body = result.changedSections[0]?.body
  if (!body) throw new Error('body difference expected')
  return body
}

describe('compareVersions', () => {
  it('aligns sections by stable id and reports additions, removals, title and body edits', () => {
    const result = compareVersions(
      version('A', [{ id: 'same', title: 'Old title', body: 'before words' }, { id: 'gone', title: 'Gone', body: 'old' }]),
      version('B', [{ id: 'added', title: 'New', body: 'new' }, { id: 'same', title: 'New title', body: 'after words' }]),
    )
    expect(result.kind).toBe('comparison')
    if (result.kind !== 'comparison') return
    expect(result.addedSections.map((section) => section.id)).toEqual(['added'])
    expect(result.removedSections.map((section) => section.id)).toEqual(['gone'])
    expect(result.changedSections).toHaveLength(1)
    expect(result.changedSections[0]?.title?.parts.map((part) => part.kind)).toContain('addition')
    expect(result.changedSections[0]?.body?.parts.map((part) => part.kind)).toContain('deletion')
  })

  it('keeps Arabic, digits, and directionally mixed text exact', () => {
    const result = compareVersions(version('A', [{ id: 's', title: 'مشهد ١٢', body: 'قال: رقم 42.' }]), version('B', [{ id: 's', title: 'مشهد 12', body: 'قال: رقم ٤٢.' }]))
    expect(result.kind).toBe('comparison')
    if (result.kind !== 'comparison') return
    expect(result.changedSections[0]?.title?.parts).toEqual(expect.arrayContaining([
      { kind: 'deletion', text: '١٢' }, { kind: 'addition', text: '12' },
    ]))
    expect(result.changedSections[0]?.body?.parts).toEqual(expect.arrayContaining([
      { kind: 'deletion', text: '42' }, { kind: 'addition', text: '٤٢' },
    ]))
  })

  it('keeps emoji graphemes whole and reconstructs both original sides exactly', () => {
    const before = 'Start 👩🏽‍💻 end'
    const after = 'Start 👨🏻‍🚀 end'
    const result = compareVersions(version('A', [{ id: 's', title: 'Title', body: before }]), version('B', [{ id: 's', title: 'Title', body: after }]))
    const body = comparedBody(result)
    expect(body.parts).toEqual(expect.arrayContaining([
      { kind: 'deletion', text: '👩🏽‍💻' }, { kind: 'addition', text: '👨🏻‍🚀' },
    ]))
    expect(reconstruct(body.parts, 'before')).toBe(before)
    expect(reconstruct(body.parts, 'after')).toBe(after)
  })

  it('keeps combining-mark graphemes whole and reconstructs both original sides exactly', () => {
    const before = 'Cafe\u0301 is here'
    const after = 'Cafe\u0300 is here'
    const result = compareVersions(version('A', [{ id: 's', title: 'Title', body: before }]), version('B', [{ id: 's', title: 'Title', body: after }]))
    const body = comparedBody(result)
    expect(body.parts).toEqual(expect.arrayContaining([
      { kind: 'deletion', text: 'e\u0301' }, { kind: 'addition', text: 'e\u0300' },
    ]))
    expect(reconstruct(body.parts, 'before')).toBe(before)
    expect(reconstruct(body.parts, 'after')).toBe(after)
  })

  it('returns an empty change list for unchanged and reordered sections', () => {
    const a = version('A', [{ id: 'one', title: 'One', body: 'First' }, { id: 'two', title: 'Two', body: 'Second' }])
    const b = version('B', [{ id: 'two', title: 'Two', body: 'Second' }, { id: 'one', title: 'One', body: 'First' }])
    const result = compareVersions(a, b)
    expect(result).toMatchObject({ kind: 'comparison', addedSections: [], removedSections: [], changedSections: [] })
  })

  it('fails closed for duplicate or malformed stable ids', () => {
    const duplicate = compareVersions(version('A', [{ id: 'same', title: '', body: '' }, { id: 'same', title: '', body: '' }]), version('B', []))
    const malformed = compareVersions(version('A', [{ id: ' ', title: '', body: '' }]), version('B', []))
    expect(duplicate).toMatchObject({ kind: 'unsafe' })
    expect(malformed).toMatchObject({ kind: 'unsafe' })
  })

  it('fails closed before an oversized quadratic diff is allocated', () => {
    const chars = Math.ceil(Math.sqrt(MAX_VERSION_DIFF_CELLS))
    const result = compareVersions(version('A', [{ id: 's', title: 'a'.repeat(chars), body: '' }]), version('B', [{ id: 's', title: 'b'.repeat(chars), body: '' }]))
    expect(result).toMatchObject({ kind: 'unsafe', reason: expect.stringContaining('too large') })
  })
})

describe('the change summary a deck prints (ADR 0198)', () => {
  it('counts what changed, and nothing it does not hold', () => {
    const before = version('A', [
      { id: 's1', title: 'Proposition', body: 'one two' },
      { id: 's2', title: 'Proof', body: 'three' },
    ])
    const after = version('B', [
      { id: 's1', title: 'Proposition', body: 'one two three' },
      { id: 's3', title: 'Boilerplate', body: 'four' },
    ])
    expect(changeSummary(compareVersions(before, after))).toEqual({
      addedSections: 1,
      removedSections: 1,
      changedSections: 1,
      wordsBefore: before.wordCount,
      wordsAfter: after.wordCount,
    })
  })

  it('returns nothing at all when the comparison could not be made', () => {
    const duplicated = version('A', [
      { id: 's1', title: 'One', body: '' },
      { id: 's1', title: 'One again', body: '' },
    ])
    const comparison = compareVersions(duplicated, version('B', [{ id: 's1', title: 'One', body: '' }]))
    expect(comparison.kind).toBe('unsafe')
    expect(changeSummary(comparison)).toBeNull()
  })
})

describe('the panel a handed-off folder prints (ADR 0198)', () => {
  /** Two saves of the same document, the second edited and named by the writer. */
  function saved() {
    const first = version('A', [{ id: 's1', title: 'Proposition', body: 'one two' }])
    const second: DocumentVersion = {
      ...version('B', [
        { id: 's1', title: 'Proposition', body: 'one two three' },
        { id: 's2', title: 'Proof', body: 'four' },
      ]),
      label: 'Second round',
      note: 'Took the discount out of the headline.',
    }
    return { first, second }
  }

  it('names the round, carries the writer\'s own note, and counts what changed since the save before', () => {
    const { first, second } = saved()
    expect(versionPanelFrom([second, first], 'B', false)).toEqual({
      label: 'Second round',
      number: 2,
      total: 2,
      savedAt: second.createdAt,
      note: 'Took the discount out of the headline.',
      unsaved: false,
      since: {
        number: 1,
        addedSections: 1,
        removedSections: 0,
        changedSections: 1,
        wordsBefore: first.wordCount,
        wordsAfter: second.wordCount,
      },
    })
  })

  it('drops the "since" line for the first save, which has nothing before it', () => {
    const { first, second } = saved()
    const panel = versionPanelFrom([second, first], 'A', false)
    expect(panel?.number).toBe(1)
    expect(panel?.since).toBeUndefined()
  })

  it('carries NO label for a version the writer never named, so no ISO string is printed', () => {
    const auto = version('A', [{ id: 's1', title: 'One', body: '' }])
    const unnamed: DocumentVersion = { ...auto, label: auto.createdAt }
    expect(versionPanelFrom([unnamed], 'A', false)?.label).toBeUndefined()
  })

  it('says the writing moved on when the caller says it did, and nothing when it did not', () => {
    const { first, second } = saved()
    expect(versionPanelFrom([second, first], 'B', true)?.unsaved).toBe(true)
    expect(versionPanelFrom([second, first], 'B', false)?.unsaved).toBe(false)
  })

  it('is null for a version that is not among them, so a caller prints no panel at all', () => {
    const { first } = saved()
    expect(versionPanelFrom([first], 'nobody', false)).toBeNull()
  })
})
