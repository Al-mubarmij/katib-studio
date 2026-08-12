import { describe, expect, it } from 'vitest'
import { type Section } from './document'
import {
  addTakeForSection,
  anchorForSection,
  chooseTakeForSection,
  cutTake,
  cutTakesFor,
  emptyTakes,
  ensureAnchor,
  keptTakesFor,
  lostTakes,
  reanchorTakes,
  restoreTake,
  sectionAnchorText,
  takePreview,
  type DocTakes,
} from './takes'

/** A deterministic id source: m1, m2, m3, … in call order. */
function counter(prefix = 'm'): () => string {
  let n = 0
  return () => `${prefix}${(n += 1)}`
}

function section(id: string, title: string, body = ''): Section {
  return { id, title, body }
}

/** A stamp with a fixed clock and a fresh deterministic id source. */
function stamp(now = '2026-08-12T10:00:00.000Z', prefix = 'm') {
  return { now, mint: counter(prefix) }
}

describe('takePreview', () => {
  it('keeps the first non-blank line, whitespace collapsed', () => {
    expect(takePreview('\n\n  The   hook   line \nsecond line')).toBe('The hook line')
  })

  it('caps a long line', () => {
    const preview = takePreview('x'.repeat(200))
    expect(preview.endsWith('…')).toBe(true)
    expect(preview.length).toBe(91)
  })

  it('is empty for blank text', () => {
    expect(takePreview('   \n\n ')).toBe('')
  })
})

describe('sectionAnchorText', () => {
  it('joins the heading and the prose', () => {
    expect(sectionAnchorText({ title: 'Hook', body: 'Once upon a time.' })).toBe(
      'Hook\n\nOnce upon a time.',
    )
  })

  it('still has something to match on when the body is empty', () => {
    expect(sectionAnchorText({ title: 'Hook', body: '' })).toBe('Hook')
    expect(sectionAnchorText({ title: '', body: 'text' })).toBe('text')
  })
})

describe('ensureAnchor', () => {
  it('mints one anchor for a section and reuses it after that', () => {
    const s = section('s1', 'Hook', 'body')
    const mint = counter()
    const first = ensureAnchor(emptyTakes(), s, mint)
    expect(first.anchorId).toBe('m1')
    const second = ensureAnchor(first.next, s, mint)
    expect(second.anchorId).toBe('m1')
    // Nothing changed, so the same object comes back (no hollow undo step, no write).
    expect(second.next).toBe(first.next)
    expect(second.next.anchors).toHaveLength(1)
  })

  it('refreshes the needle when the section text has moved on', () => {
    const mint = counter()
    const before = ensureAnchor(emptyTakes(), section('s1', 'Hook', 'old'), mint)
    const after = ensureAnchor(before.next, section('s1', 'Hook', 'new'), mint)
    expect(after.next).not.toBe(before.next)
    expect(after.next.anchors[0]?.text).toBe('Hook\n\nnew')
  })
})

describe('addTakeForSection ("Add take")', () => {
  it('files the current body as an alternate and leaves the live body alone', () => {
    const s = section('s1', 'Hook', 'the first attempt')
    const next = addTakeForSection(emptyTakes(), s, stamp())

    const anchorId = anchorForSection(next, 's1')?.id
    expect(anchorId).toBeDefined()
    const list = keptTakesFor(next, anchorId ?? '')
    expect(list).toHaveLength(1)
    expect(list[0]?.text).toBe('the first attempt')
    expect(list[0]?.preview).toBe('the first attempt')
    expect(list[0]?.createdAt).toBe('2026-08-12T10:00:00.000Z')
    // The section itself is untouched — this file never edits the document.
    expect(s.body).toBe('the first attempt')
  })

  it('lists takes newest first', () => {
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'one'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    takes = addTakeForSection(takes, section('s1', 'Hook', 'two'), {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''
    expect(keptTakesFor(takes, anchorId).map((t) => t.text)).toEqual(['two', 'one'])
  })

  it('does nothing for a blank body', () => {
    const takes = emptyTakes()
    expect(addTakeForSection(takes, section('s1', 'Hook', '   \n '), stamp())).toBe(takes)
  })

  it('does nothing when the same text is already filed here', () => {
    const once = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'same'), stamp())
    expect(addTakeForSection(once, section('s1', 'Hook', 'same'), stamp())).toBe(once)
  })
})

describe('chooseTakeForSection ("Use this take")', () => {
  it('swaps: the take becomes the body, the body becomes a take — nothing is lost', () => {
    const before = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'attempt one'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    const anchorId = anchorForSection(before, 's1')?.id ?? ''
    const takeId = keptTakesFor(before, anchorId)[0]?.id ?? ''

    // The writer has since rewritten the live body, and now wants attempt one back.
    const live = section('s1', 'Hook', 'attempt two')
    const swapped = chooseTakeForSection(before, takeId, live, {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })

    expect(swapped?.body).toBe('attempt one')
    const after = swapped?.next ?? emptyTakes()
    const list = keptTakesFor(after, anchorId)
    expect(list).toHaveLength(1)
    expect(list[0]?.text).toBe('attempt two')
  })

  it('re-points the anchor at the text that is now live', () => {
    const before = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'attempt one'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    const anchorId = anchorForSection(before, 's1')?.id ?? ''
    const takeId = keptTakesFor(before, anchorId)[0]?.id ?? ''
    const swapped = chooseTakeForSection(before, takeId, section('s1', 'Hook', 'attempt two'), {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })
    expect(swapped?.next.anchors[0]?.text).toBe('Hook\n\nattempt one')
  })

  it('files nothing when the outgoing body was blank', () => {
    const before = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'written'), stamp())
    const anchorId = anchorForSection(before, 's1')?.id ?? ''
    const takeId = keptTakesFor(before, anchorId)[0]?.id ?? ''
    const swapped = chooseTakeForSection(before, takeId, section('s1', 'Hook', ''), {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })
    expect(swapped?.body).toBe('written')
    expect(keptTakesFor(swapped?.next ?? emptyTakes(), anchorId)).toHaveLength(0)
  })

  it('returns null for an unknown take', () => {
    expect(chooseTakeForSection(emptyTakes(), 'nope', section('s1', 'Hook'), stamp())).toBeNull()
  })

  it('a take whose section is gone can be used in another one, and lands under it', () => {
    // A take filed against s1, which is then deleted: the take is lost.
    const filed = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'the orphaned line'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    const elsewhere = section('s2', 'Outro', 'nothing here resembles the hook at all')
    const orphaned = reanchorTakes(filed, [elsewhere], counter('z')).next
    const takeId = lostTakes(orphaned)[0]?.id ?? ''

    const used = chooseTakeForSection(orphaned, takeId, elsewhere, {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })

    expect(used?.body).toBe('the orphaned line')
    const after = used?.next ?? emptyTakes()
    // Nothing is orphaned any more, and the outgoing body is filed under s2's own anchor.
    expect(lostTakes(after)).toEqual([])
    const s2Anchor = anchorForSection(after, 's2')?.id ?? ''
    expect(keptTakesFor(after, s2Anchor).map((t) => t.text)).toEqual([
      'nothing here resembles the hook at all',
    ])
  })
})

describe('cutTake / restoreTake (removed takes are kept, never deleted)', () => {
  it('moves a take out of the list without losing its words', () => {
    const before = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'draft line'), stamp())
    const anchorId = anchorForSection(before, 's1')?.id ?? ''
    const takeId = keptTakesFor(before, anchorId)[0]?.id ?? ''

    const after = cutTake(before, takeId)
    expect(keptTakesFor(after, anchorId)).toHaveLength(0)
    expect(cutTakesFor(after, anchorId).map((t) => t.text)).toEqual(['draft line'])

    const back = restoreTake(after, takeId)
    expect(keptTakesFor(back, anchorId).map((t) => t.text)).toEqual(['draft line'])
    expect(cutTakesFor(back, anchorId)).toHaveLength(0)
  })

  it('does nothing for an unknown id', () => {
    const takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'x'), stamp())
    expect(cutTake(takes, 'nope')).toBe(takes)
    expect(restoreTake(takes, 'nope')).toBe(takes)
  })
})

describe('reanchorTakes — the re-pinning pass (open + save)', () => {
  /** A document with one take filed against section `s1`. */
  function withOneTake(): { takes: DocTakes; anchorId: string; takeId: string } {
    const takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'the first attempt'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''
    const takeId = keptTakesFor(takes, anchorId)[0]?.id ?? ''
    return { takes, anchorId, takeId }
  }

  it('(1) identity: a section still here by id keeps its takes, however much it changed', () => {
    const { takes, anchorId } = withOneTake()
    // The whole point of takes: the writer rewrote the section from scratch.
    const result = reanchorTakes(
      takes,
      [section('s1', 'Hook', 'a completely different opening, nothing like the last one')],
      counter('z'),
    )
    expect(result.kept).toBe(1)
    expect(result.rebound).toBe(0)
    expect(result.lost).toEqual([])
    expect(result.lostTakeCount).toBe(0)
    const anchor = result.next.anchors.find((a) => a.id === anchorId)
    expect(anchor?.sectionId).toBe('s1')
    // The needle was refreshed to what is live now.
    expect(anchor?.text).toContain('a completely different opening')
  })

  it('(2) exact text: takes follow their words into a document with all-new ids', () => {
    const { takes, anchorId, takeId } = withOneTake()
    // A duplicated / imported document: same words, brand-new section ids.
    const result = reanchorTakes(takes, [section('fresh-1', 'Hook', 'the first attempt')], counter('z'))
    expect(result.kept).toBe(0)
    expect(result.rebound).toBe(1)
    expect(result.lost).toEqual([])
    expect(result.next.anchors.find((a) => a.id === anchorId)?.sectionId).toBe('fresh-1')
    expect(keptTakesFor(result.next, anchorId).map((t) => t.id)).toEqual([takeId])
  })

  it('(3) similarity: a light rewrite plus a new id still re-pins', () => {
    const { takes, anchorId } = withOneTake()
    const result = reanchorTakes(takes, [section('fresh-1', 'Hook', 'the first attempt!')], counter('z'))
    expect(result.rebound).toBe(1)
    expect(result.next.anchors.find((a) => a.id === anchorId)?.sectionId).toBe('fresh-1')
  })

  it('(4) mint: a brand-new section is counted, and no anchor is stored for it', () => {
    const { takes } = withOneTake()
    const result = reanchorTakes(
      takes,
      [
        section('s1', 'Hook', 'the first attempt'),
        section('s2', 'Context', 'a section that has never had a take'),
      ],
      counter('z'),
    )
    expect(result.minted).toBe(1)
    expect(result.next.anchors).toHaveLength(1)
  })

  it('LOST: a section that is gone is reported out loud, and its takes are kept', () => {
    const { takes, anchorId, takeId } = withOneTake()
    const result = reanchorTakes(
      takes,
      [section('s2', 'Outro', 'nothing here resembles the hook in the slightest')],
      counter('z'),
    )

    expect(result.lost.map((a) => a.id)).toEqual([anchorId])
    expect(result.newlyLost.map((a) => a.id)).toEqual([anchorId])
    expect(result.lostTakeCount).toBe(1)
    // Nothing is deleted: the take is still there, and still listed as lost.
    expect(result.next.takes.map((t) => t.id)).toEqual([takeId])
    expect(lostTakes(result.next).map((t) => t.id)).toEqual([takeId])
    // The needle is kept, so the section coming back can re-pin it.
    expect(result.next.anchors[0]?.text).toBe('Hook\n\nthe first attempt')
    expect(result.next.anchors[0]?.sectionId).toBeNull()
  })

  it('LOST is reported ONCE: a second pass on the same gap is not loud again', () => {
    const { takes } = withOneTake()
    const gone = [section('s2', 'Outro', 'nothing here resembles the hook in the slightest')]
    const first = reanchorTakes(takes, gone, counter('z'))
    const second = reanchorTakes(first.next, gone, counter('z'))

    expect(first.lostTakeCount).toBe(1)
    expect(second.lostTakeCount).toBe(0)
    expect(second.lost).toHaveLength(1) // still flagged in the list, just not shouted about
  })

  it('a lost anchor re-pins when its section comes back', () => {
    const { takes, anchorId } = withOneTake()
    const gone = reanchorTakes(
      takes,
      [section('s2', 'Outro', 'nothing here resembles the hook in the slightest')],
      counter('z'),
    )
    const back = reanchorTakes(
      gone.next,
      [
        section('s2', 'Outro', 'nothing here resembles the hook in the slightest'),
        section('s1', 'Hook', 'the first attempt'),
      ],
      counter('z'),
    )
    expect(back.rebound).toBe(1)
    expect(back.lost).toEqual([])
    expect(back.next.anchors.find((a) => a.id === anchorId)?.sectionId).toBe('s1')
  })

  it('a cut take on a lost anchor is not counted in the loud notice', () => {
    const { takes, takeId } = withOneTake()
    const parked = cutTake(takes, takeId)
    const result = reanchorTakes(
      parked,
      [section('s2', 'Outro', 'nothing here resembles the hook in the slightest')],
      counter('z'),
    )
    expect(result.lost).toHaveLength(1)
    expect(result.lostTakeCount).toBe(0)
  })

  it('two anchors never fight over the same section', () => {
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'alpha'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    takes = addTakeForSection(takes, section('s2', 'Hook', 'alpha'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('b'),
    })
    // Both anchors hold the identical needle "Hook\n\nalpha"; only one section is left.
    const result = reanchorTakes(takes, [section('s1', 'Hook', 'alpha')], counter('z'))
    const placed = result.next.anchors.filter((a) => a.sectionId !== null)
    expect(placed).toHaveLength(1)
    expect(placed[0]?.sectionId).toBe('s1')
    expect(result.lostTakeCount).toBe(1)
  })

  it('hands back the same object when the pass moves nothing', () => {
    const { takes } = withOneTake()
    const sections = [section('s1', 'Hook', 'the first attempt')]
    const result = reanchorTakes(takes, sections, counter('z'))
    expect(result.next).toBe(takes)
  })

  it('does nothing loud for a document with no takes at all', () => {
    const nothing = emptyTakes()
    const result = reanchorTakes(nothing, [section('s1', 'Hook', 'x')], counter('z'))
    expect(result.next).toBe(nothing)
    expect(result.lostTakeCount).toBe(0)
    expect(result.minted).toBe(1)
    expect(result.next.anchors).toEqual([])
  })
})
