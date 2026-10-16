/**
 * The find arithmetic, checked (ADR 0014 stage 2).
 *
 * The search counts CHARACTERS in a section's stored strings; the editor counts
 * POSITIONS in a document, where every paragraph costs two of its own and the blank
 * line between two paragraphs is a boundary rather than text. Getting that conversion
 * wrong doesn't crash anything — it quietly highlights the wrong words, which is worse.
 * So the decisive test here is the round trip: take a real match from the real search,
 * map it, and read the text back out of the editor's document. It must be the query.
 */
import { describe, expect, it } from 'vitest'
import { findMatches, type StudioDocument } from '@katib/core'
import { EditorState, type Transaction } from 'prosemirror-state'
import { DecorationSet } from 'prosemirror-view'
import { suggestTransaction } from '@katib/core/sharedProject/suggestions'
import {
  findDecorations,
  matchRanges,
  FIND_CURRENT_CLASS,
  FIND_HIT_CLASS,
  type CanvasMatch,
} from './find'
import { docToProse } from './sync'

const SUGGESTER = { id: 'cam', name: 'Cam' }
let suggestionIds = 0

/** The page after this change, made as Cam's suggestion, as Suggesting makes it (S-17). */
function suggested(state: EditorState, change: (tr: Transaction) => void): EditorState {
  const tr = state.tr
  change(tr)
  const made = suggestTransaction(state, tr, SUGGESTER, '2026-10-16T10:00:00.000Z', () => `s${(suggestionIds += 1)}`)
  if (!made) throw new Error('not suggested')
  return state.apply(made)
}

const PAGE = {
  title: 'Essay',
  sections: [
    // Two paragraphs with the ordinary blank line between them…
    { id: 'a', title: 'The hook', body: 'a hook line\n\nand a hook echo' },
    // …and one where the writer left THREE blank lines, which the stored body keeps.
    { id: 'b', title: 'Turn', body: 'hook again\n\n\n\nlast hook' },
  ],
}

/** The studio document the real search reads, built from the same words. */
function studioDoc(): StudioDocument {
  return {
    id: 'doc',
    title: PAGE.title,
    formatId: 'essay',
    status: 'draft',
    sections: PAGE.sections.map((s) => ({ ...s })),
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('mapping a match onto the document', () => {
  it('lands on the query itself — every match, checked against the real search', () => {
    const pmDoc = docToProse(PAGE)
    const matches = findMatches(studioDoc(), 'hook')
    // Six: two in the first body, one in its title, two in the second body, and the
    // second title has none — a mix of fields, paragraphs and separator widths.
    expect(matches.length).toBeGreaterThan(4)
    for (const match of matches) {
      const ranges = matchRanges(pmDoc, match)
      expect(ranges).toHaveLength(1)
      const range = ranges[0]
      if (!range) continue
      expect(pmDoc.textBetween(range.from, range.to)).toBe('hook')
    }
  })

  it('uses raw mapped offsets after emoji, Arabic diacritics and bidi controls', () => {
    const body = '🎬 ⁧إِنْسَان ۴٢⁩ نهاية'
    const source = studioDoc()
    source.sections = [{ id: 'arabic', title: 'مقدمة', body }]
    const pmDoc = docToProse(source)
    const [match] = findMatches(source, 'انسان 42')
    expect(match).toBeDefined()
    if (!match) return
    const [range] = matchRanges(pmDoc, match)
    expect(range).toBeDefined()
    if (!range) return
    expect(pmDoc.textBetween(range.from, range.to)).toBe('إِنْسَان ۴٢')
  })

  it('counts an unusual blank run exactly, not as one paragraph break', () => {
    const pmDoc = docToProse(PAGE)
    // "last hook" sits after FOUR newlines, so the naive two-newline assumption would
    // put this highlight two characters early.
    const match: CanvasMatch = { sectionId: 'b', field: 'body', start: 19, end: 23 }
    const range = matchRanges(pmDoc, match)[0]
    expect(range).toBeDefined()
    if (!range) return
    expect(pmDoc.textBetween(range.from, range.to)).toBe('hook')
  })

  it('maps a heading match into the heading, not the body below it', () => {
    const pmDoc = docToProse(PAGE)
    const range = matchRanges(pmDoc, { sectionId: 'a', field: 'title', start: 4, end: 8 })[0]
    expect(range).toBeDefined()
    if (!range) return
    expect(pmDoc.textBetween(range.from, range.to)).toBe('hook')
    expect(pmDoc.resolve(range.from).parent.type.name).toBe('heading')
  })

  it('draws a match that spans a blank line in each paragraph it touches', () => {
    const pmDoc = docToProse(PAGE)
    // "line\n\nand" — a real hit in the stored string, an impossible single box on the
    // page, so it is drawn as the two stretches it really covers.
    const ranges = matchRanges(pmDoc, { sectionId: 'a', field: 'body', start: 7, end: 16 })
    expect(ranges).toHaveLength(2)
    expect(ranges.map((r) => pmDoc.textBetween(r.from, r.to))).toEqual(['line', 'and'])
  })

  it('says nothing at all for a section the page no longer has', () => {
    const pmDoc = docToProse(PAGE)
    expect(matchRanges(pmDoc, { sectionId: 'gone', field: 'body', start: 0, end: 4 })).toEqual([])
  })

  it('says nothing for an empty match rather than drawing a zero-width box', () => {
    const pmDoc = docToProse(PAGE)
    expect(matchRanges(pmDoc, { sectionId: 'a', field: 'body', start: 3, end: 3 })).toEqual([])
  })

  it('never runs past the end of a block, even if the search is a step behind', () => {
    const pmDoc = docToProse(PAGE)
    // The writer deleted the tail a frame ago; the match still points at where it was.
    const ranges = matchRanges(pmDoc, { sectionId: 'a', field: 'title', start: 4, end: 400 })
    expect(ranges).toHaveLength(1)
    const range = ranges[0]
    if (!range) return
    expect(pmDoc.textBetween(range.from, range.to)).toBe('hook')
  })
})

describe('what gets painted', () => {
  const pmDoc = docToProse(PAGE)
  const matches = findMatches(studioDoc(), 'hook')

  const isCurrent = (spec: unknown) => (spec as { current?: boolean }).current === true

  it('marks every hit, and tells the current one apart', () => {
    const set = findDecorations(pmDoc, matches, 1)
    expect(set).toBeInstanceOf(DecorationSet)
    const found = set.find()
    expect(found).toHaveLength(matches.length)
    expect(found.filter((d) => isCurrent(d.spec))).toHaveLength(1)
  })

  it('paints nothing when there is nothing to find', () => {
    expect(findDecorations(pmDoc, [], -1)).toBe(DecorationSet.empty)
  })

  it('paints every hit quietly when none is current', () => {
    const found = findDecorations(pmDoc, matches, -1).find()
    expect(found).toHaveLength(matches.length)
    expect(found.some((d) => isCurrent(d.spec))).toBe(false)
  })

  it('carries the two class names in the code, not hidden in a stylesheet', () => {
    expect(FIND_HIT_CLASS).toBe('pc-find-hit')
    expect(FIND_CURRENT_CLASS).toBe('pc-find-current')
  })
})

describe('a match beside suggested edits (S-17)', () => {
  it('steps over suggested words before it, and lands on the query in the writing', () => {
    const state = EditorState.create({ doc: docToProse(PAGE) })
    // Cam suggests a word at the start of the first paragraph of section a.
    let at = -1
    state.doc.forEach((node, offset) => {
      if (node.type.name === 'section' && node.attrs.id === 'a') at = offset + 1 + node.child(0).nodeSize + 1
    })
    const after = suggested(state, (tr) => tr.insertText('hook ', at))
    const doc = studioDoc()
    const found = findMatches(doc, 'hook').filter((match) => match.sectionId === 'a' && match.field === 'body')
    expect(found.length).toBe(2)
    for (const match of found) {
      const [range] = matchRanges(after.doc, match)
      expect(after.doc.textBetween(range!.from, range!.to)).toBe('hook')
      expect(after.doc.rangeHasMark(range!.from, range!.to, after.schema.marks.insertion!)).toBe(false)
    }
  })
})
