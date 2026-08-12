import { beforeEach, describe, expect, it } from 'vitest'
import { addTakeForSection, emptyTakes, keptTakesFor, type Section } from '@katib/core'
import { clearTakes, lostTakesMessage, readTakes, writeTakes } from './takesStore'

function section(id: string, title = 'Hook', body = 'a line'): Section {
  return { id, title, body }
}

/** One document's takes, with a single alternate filed against `s1`. */
function oneTake() {
  return addTakeForSection(emptyTakes(), section('s1'), {
    now: '2026-08-12T10:00:00.000Z',
    mint: (() => {
      let n = 0
      return () => `id${(n += 1)}`
    })(),
  })
}

describe('takesStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('reads back what was written, per document', () => {
    writeTakes('doc-a', oneTake())
    const back = readTakes('doc-a')
    const anchorId = back.anchors[0]?.id ?? ''
    expect(keptTakesFor(back, anchorId).map((t) => t.text)).toEqual(['a line'])
    // A different document is untouched.
    expect(readTakes('doc-b')).toEqual(emptyTakes())
  })

  it('reads an unknown document as nothing yet', () => {
    expect(readTakes('never-seen')).toEqual(emptyTakes())
  })

  it('reads garbled stored data as nothing yet instead of throwing', () => {
    localStorage.setItem('katib.takes.v1', '{ not json')
    expect(readTakes('doc-a')).toEqual(emptyTakes())
    localStorage.setItem('katib.takes.v1', JSON.stringify({ 'doc-a': { anchors: 'oops' } }))
    expect(readTakes('doc-a')).toEqual(emptyTakes())
  })

  it('clears one document without touching the others', () => {
    writeTakes('doc-a', oneTake())
    writeTakes('doc-b', oneTake())
    clearTakes('doc-a')
    expect(readTakes('doc-a')).toEqual(emptyTakes())
    expect(readTakes('doc-b').takes).toHaveLength(1)
  })
})

describe('lostTakesMessage', () => {
  it('reads naturally for one and for many', () => {
    expect(lostTakesMessage(1)).toBe(
      '1 take lost its place — its text is kept in Takes for this document.',
    )
    expect(lostTakesMessage(3)).toBe(
      '3 takes lost their place — their text is kept in Takes for this document.',
    )
  })
})
