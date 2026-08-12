/**
 * The Focus lens, checked (ADR 0014 stage 2 · ADR 0013).
 *
 * Two promises are being pinned here. The first is the point of the lens: the paragraph
 * holding the caret stays lit and nothing else does — PARAGRAPH grain, not section
 * grain, which is what the old canvas could never do. The second is the safety rule: the
 * page must never go all-dim. A lens that can leave a writer staring at unreadable text
 * is a lens that gets switched off forever, so every odd caret position is tested to see
 * that SOMETHING is still lit.
 */
import { describe, expect, it } from 'vitest'
import { type Node as PMNode } from 'prosemirror-model'
import { chromeSignature, caretSectionPos, type CanvasChrome } from './chrome'
import { litBlockAt } from './focus'
import { docToProse } from './sync'

const PAGE = {
  title: 'Essay',
  sections: [
    { id: 'a', title: 'Hook', body: 'first para\n\nsecond para' },
    { id: 'b', title: 'Turn', body: 'third para' },
  ],
}

/** Every block that can hold a caret, in reading order. */
function blocks(pmDoc: PMNode): { name: string; pos: number; node: PMNode }[] {
  const out: { name: string; pos: number; node: PMNode }[] = []
  pmDoc.descendants((node, pos) => {
    if (!node.isTextblock) return true
    out.push({ name: node.type.name, pos, node })
    return false
  })
  return out
}

describe('which block stays lit', () => {
  const pmDoc = docToProse(PAGE)
  const all = blocks(pmDoc)

  it('is the paragraph the caret is in — not the whole section', () => {
    const second = all.find((b) => b.node.textContent === 'second para')
    expect(second).toBeDefined()
    if (!second) return
    const lit = litBlockAt(pmDoc, second.pos + 3)
    expect(lit).toEqual({ from: second.pos, to: second.pos + second.node.nodeSize, name: 'paragraph' })
    // The paragraph above it, in the SAME section, is NOT lit — the point of the lens.
    const first = all.find((b) => b.node.textContent === 'first para')
    expect(lit?.from).not.toBe(first?.pos)
  })

  it('follows the caret into a heading and into the document’s own title', () => {
    for (const name of ['title', 'heading'] as const) {
      const block = all.find((b) => b.name === name)
      expect(block).toBeDefined()
      if (!block) continue
      expect(litBlockAt(pmDoc, block.pos + 1)?.name).toBe(name)
    }
  })

  it('lights the first block rather than nothing when the caret is at position 0', () => {
    const lit = litBlockAt(pmDoc, 0)
    expect(lit).not.toBeNull()
    expect(lit?.name).toBe('title')
  })

  it('never goes all-dim, wherever the position lands', () => {
    for (let pos = -5; pos <= pmDoc.content.size + 5; pos += 1) {
      expect(litBlockAt(pmDoc, pos)).not.toBeNull()
    }
  })

  it('survives a position that is not a number at all', () => {
    expect(litBlockAt(pmDoc, Number.NaN)).not.toBeNull()
  })
})

describe('the caret’s section', () => {
  const pmDoc = docToProse(PAGE)

  it('is the section the caret is inside, as a document position', () => {
    const paragraph = blocks(pmDoc).find((b) => b.node.textContent === 'third para')
    expect(paragraph).toBeDefined()
    if (!paragraph) return
    const at = caretSectionPos(pmDoc, paragraph.pos + 1)
    expect(pmDoc.nodeAt(at)?.type.name).toBe('section')
    expect(pmDoc.nodeAt(at)?.attrs.id).toBe('b')
  })

  it('is nowhere when the caret is in the document’s own title', () => {
    expect(caretSectionPos(pmDoc, 1)).toBe(-1)
  })
})

describe('the redraw summary', () => {
  const handlers = { onAddAfter: () => {}, onRemove: () => {}, onPick: () => {} }
  const base: CanvasChrome = { find: null, focus: false, sections: new Map(), handlers }

  it('changes when the lens is switched, so the page repaints', () => {
    expect(chromeSignature(base)).not.toBe(chromeSignature({ ...base, focus: true }))
  })

  it('changes when the current match moves', () => {
    const matches = [{ sectionId: 'a', field: 'body' as const, start: 0, end: 4 }]
    const one = { ...base, find: { matches, current: 0 } }
    const two = { ...base, find: { matches, current: 1 } }
    expect(chromeSignature(one)).not.toBe(chromeSignature(two))
  })

  it('changes when a take is recorded, so the chip appears', () => {
    const info = { label: 'Hook', reel: false, takes: 0, sources: [], offLane: false }
    const before = { ...base, sections: new Map([['a', info]]) }
    const after = { ...base, sections: new Map([['a', { ...info, takes: 3 }]]) }
    expect(chromeSignature(before)).not.toBe(chromeSignature(after))
  })

  it('changes when a source link or title changes, so the source chip refreshes', () => {
    const info = { label: 'Hook', reel: false, takes: 0, sources: ['Notes'], offLane: false }
    const before = { ...base, sections: new Map([['a', info]]) }
    const after = {
      ...base,
      sections: new Map([['a', { ...info, sources: ['Renamed notes', 'Interview'] }]]),
    }
    expect(chromeSignature(before)).not.toBe(chromeSignature(after))
  })

  it('stays the same when nothing the page shows has changed', () => {
    const info = { label: 'Hook', reel: true, takes: 2, sources: [], offLane: false }
    expect(chromeSignature({ ...base, sections: new Map([['a', info]]) })).toBe(
      chromeSignature({ ...base, sections: new Map([['a', { ...info }]]) }),
    )
  })
})
