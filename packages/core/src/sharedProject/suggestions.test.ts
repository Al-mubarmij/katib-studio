import { describe, expect, it } from 'vitest'
import type { Node as PMNode } from 'prosemirror-model'
import { EditorState, TextSelection, type Transaction } from 'prosemirror-state'
import { canvasSchema } from '../canvasSchema'
import {
  documentWithoutSuggestions,
  onlySuggestionsBy,
  pageSuggestions,
  plainTransaction,
  readSuggestion,
  settleSuggestions,
  suggestionsBy,
  suggestionValue,
  suggestTransaction,
  type Suggester,
} from './suggestions'

const { nodes } = canvasSchema
const SARA: Suggester = { id: 'u-sara', name: 'Sara' }
const OMAR: Suggester = { id: 'u-omar', name: 'Omar' }
const NOW = '2026-10-16T09:00:00.000Z'

function manuscript(...paragraphs: string[]): PMNode {
  return nodes.doc.create(null, [
    nodes.title.create(null, canvasSchema.text('Episode')),
    nodes.section.create({ id: 's1' }, [
      nodes.heading.create(null, canvasSchema.text('Cold open')),
      ...paragraphs.map((text) => nodes.paragraph.create(null, text ? canvasSchema.text(text) : null)),
    ]),
  ])
}

/** The position of the `index`th character of paragraph `p` (0-based) in a one-section manuscript. */
function at(doc: PMNode, p: number, index: number): number {
  let found = -1
  let seen = 0
  doc.descendants((node, pos) => {
    if (found >= 0) return false
    if (node.type.name === 'paragraph') {
      if (seen === p) found = pos + 1 + index
      seen += 1
      return false
    }
    return true
  })
  if (found < 0) throw new Error('no such paragraph')
  return found
}

let counter = 0
const ids = () => `sg${(counter += 1)}`

function suggest(state: EditorState, make: (state: EditorState) => Transaction, me: Suggester = SARA): EditorState {
  const out = suggestTransaction(state, make(state), me, NOW, ids)
  if (!out) throw new Error('refused')
  return state.apply(out)
}

function paragraphsOf(doc: PMNode): string[] {
  const out: string[] = []
  doc.descendants((node) => {
    if (node.type.name === 'paragraph') {
      out.push(node.textContent)
      return false
    }
    return true
  })
  return out
}

function stateOf(doc: PMNode, caret: number): EditorState {
  return EditorState.create({ doc, selection: TextSelection.create(doc, caret) })
}

describe('suggesting: typing', () => {
  it('marks typed text as an insertion by its author, and the document as it stands is unchanged', () => {
    const doc = manuscript('Three things changed.')
    let state = stateOf(doc, at(doc, 0, 5))
    state = suggest(state, (s) => s.tr.insertText('big '))
    expect(paragraphsOf(state.doc)).toEqual(['Threebig  things changed.'])
    const [one] = pageSuggestions(state.doc)
    expect(one).toMatchObject({ by: SARA.id, name: 'Sara', added: 'big ', removed: '', at: NOW })
    expect(documentWithoutSuggestions(state.doc).eq(doc)).toBe(true)
    expect(onlySuggestionsBy(doc, state.doc, SARA.id)).toBe(true)
    expect(onlySuggestionsBy(doc, state.doc, OMAR.id)).toBe(false)
  })

  it('typing on at the end of one\'s own insertion joins it, keeping its time', () => {
    const doc = manuscript('Three things.')
    let state = stateOf(doc, at(doc, 0, 5))
    state = suggest(state, (s) => s.tr.insertText(' big'))
    state = suggest(state, (s) => s.tr.insertText('ger'), SARA)
    const list = pageSuggestions(state.doc)
    expect(list).toHaveLength(1)
    expect(list[0]!.added).toBe(' bigger')
    expect(state.selection.from).toBe(at(state.doc, 0, 12))
  })

  it('works on Arabic text the same way', () => {
    const doc = manuscript('ثلاثة أشياء تغيّرت.')
    let state = stateOf(doc, at(doc, 0, 5))
    state = suggest(state, (s) => s.tr.insertText(' كبيرة'))
    expect(pageSuggestions(state.doc)[0]!.added).toBe(' كبيرة')
    expect(documentWithoutSuggestions(state.doc).eq(doc)).toBe(true)
  })

  it('another person typing inside a suggestion makes a suggestion of their own', () => {
    const doc = manuscript('One two.')
    let state = stateOf(doc, at(doc, 0, 3))
    state = suggest(state, (s) => s.tr.insertText(' and a half'))
    // Omar types inside Sara's insertion: the page's own text inherits her mark mid-run.
    const inside = at(state.doc, 0, 7)
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, inside)))
    state = suggest(state, (s) => s.tr.insertText('X'), OMAR)
    const list = pageSuggestions(state.doc)
    expect(list.map((one) => [one.by, one.added])).toEqual([
      [SARA.id, ' and a half'],
      [OMAR.id, 'X'],
    ])
  })
})

describe('suggesting: deleting', () => {
  it('Backspace marks the character as deleted and puts the caret before it', () => {
    const doc = manuscript('Hello world.')
    let state = stateOf(doc, at(doc, 0, 5))
    state = suggest(state, (s) => s.tr.delete(at(s.doc, 0, 4), at(s.doc, 0, 5)))
    expect(paragraphsOf(state.doc)).toEqual(['Hello world.'])
    expect(pageSuggestions(state.doc)[0]).toMatchObject({ removed: 'o', added: '' })
    expect(state.selection.from).toBe(at(state.doc, 0, 4))
    // A second Backspace joins the same suggestion.
    state = suggest(state, (s) => s.tr.delete(at(s.doc, 0, 3), at(s.doc, 0, 4)))
    expect(pageSuggestions(state.doc)).toHaveLength(1)
    expect(pageSuggestions(state.doc)[0]!.removed).toBe('lo')
  })

  it('a selection typed over is one replacement', () => {
    const doc = manuscript('The cat sat.')
    let state = stateOf(doc, at(doc, 0, 4))
    state = suggest(state, (s) => s.tr.setSelection(TextSelection.create(s.doc, at(s.doc, 0, 4), at(s.doc, 0, 7))).insertText('dog'))
    expect(paragraphsOf(state.doc)).toEqual(['The catdog sat.'])
    expect(pageSuggestions(state.doc)).toEqual([expect.objectContaining({ removed: 'cat', added: 'dog' })])
  })

  it('deleting one\'s own suggested text removes it', () => {
    const doc = manuscript('Hello.')
    let state = stateOf(doc, at(doc, 0, 5))
    state = suggest(state, (s) => s.tr.insertText(' there'))
    state = suggest(state, (s) => s.tr.delete(at(s.doc, 0, 8), at(s.doc, 0, 11)))
    expect(pageSuggestions(state.doc)[0]!.added).toBe(' th')
    state = suggest(state, (s) => s.tr.delete(at(s.doc, 0, 5), at(s.doc, 0, 8)))
    expect(pageSuggestions(state.doc)).toEqual([])
    expect(state.doc.eq(doc)).toBe(true)
  })

  it('deleting someone else\'s suggested text suggests its deletion, and deleting deleted text does nothing', () => {
    const doc = manuscript('Hello.')
    let state = stateOf(doc, at(doc, 0, 5))
    state = suggest(state, (s) => s.tr.insertText(' there'))
    state = suggest(state, (s) => s.tr.delete(at(s.doc, 0, 5), at(s.doc, 0, 11)), OMAR)
    expect(pageSuggestions(state.doc).map((one) => [one.by, one.added, one.removed])).toEqual([
      [SARA.id, ' there', ''],
      [OMAR.id, '', ' there'],
    ])
    state = suggest(state, (s) => s.tr.delete(at(s.doc, 0, 5), at(s.doc, 0, 11)), SARA)
    // Sara's own text goes, Omar's suggestion over it with it.
    expect(pageSuggestions(state.doc)).toEqual([])
    expect(state.doc.eq(doc)).toBe(true)
    // Deleting what is already marked as deleted changes nothing.
    let marked = stateOf(doc, at(doc, 0, 5))
    marked = suggest(marked, (s) => s.tr.delete(at(s.doc, 0, 0), at(s.doc, 0, 5)), OMAR)
    const again = suggest(marked, (s) => s.tr.delete(at(s.doc, 0, 0), at(s.doc, 0, 5)), SARA)
    expect(again.doc.eq(marked.doc)).toBe(true)
  })
})

describe('suggesting: paragraphs', () => {
  it('Enter suggests a new paragraph; rejecting it puts the paragraph back whole', () => {
    const doc = manuscript('First half. Second half.')
    let state = stateOf(doc, at(doc, 0, 12))
    state = suggest(state, (s) => s.tr.split(s.selection.from))
    expect(paragraphsOf(state.doc)).toEqual(['First half. ', 'Second half.'])
    expect(pageSuggestions(state.doc)[0]!.added).toBe('¶')
    expect(documentWithoutSuggestions(state.doc).eq(doc)).toBe(true)
    expect(onlySuggestionsBy(doc, state.doc, SARA.id)).toBe(true)
    const rejected = state.apply(settleSuggestions(state.tr, null, false))
    expect(rejected.doc.eq(doc)).toBe(true)
    const accepted = state.apply(settleSuggestions(state.tr, null, true))
    expect(paragraphsOf(accepted.doc)).toEqual(['First half. ', 'Second half.'])
    expect(pageSuggestions(accepted.doc)).toEqual([])
  })

  it('Backspace at a paragraph\'s start suggests joining it; accepting joins', () => {
    const doc = manuscript('One.', 'Two.')
    let state = stateOf(doc, at(doc, 1, 0))
    state = suggest(state, (s) => s.tr.join(at(s.doc, 1, 0) - 1))
    expect(paragraphsOf(state.doc)).toEqual(['One.', 'Two.'])
    expect(pageSuggestions(state.doc)[0]!.removed).toBe('¶')
    expect(onlySuggestionsBy(doc, state.doc, SARA.id)).toBe(true)
    const accepted = state.apply(settleSuggestions(state.tr, null, true))
    expect(paragraphsOf(accepted.doc)).toEqual(['One.Two.'])
    expect(state.apply(settleSuggestions(state.tr, null, false)).doc.eq(doc)).toBe(true)
  })
})

describe('accept and reject', () => {
  it('accepting a replacement keeps the new words; rejecting keeps the old', () => {
    const doc = manuscript('The cat sat.')
    let state = stateOf(doc, at(doc, 0, 4))
    state = suggest(state, (s) => s.tr.setSelection(TextSelection.create(s.doc, at(s.doc, 0, 4), at(s.doc, 0, 7))).insertText('dog'))
    const [one] = pageSuggestions(state.doc)
    const accepted = state.apply(settleSuggestions(state.tr, new Set([one!.id]), true))
    expect(paragraphsOf(accepted.doc)).toEqual(['The dog sat.'])
    expect(accepted.doc.eq(manuscript('The dog sat.'))).toBe(true)
    const rejected = state.apply(settleSuggestions(state.tr, new Set([one!.id]), false))
    expect(rejected.doc.eq(doc)).toBe(true)
  })

  it('settles only the suggestions named', () => {
    const doc = manuscript('A b c.')
    let state = stateOf(doc, at(doc, 0, 1))
    state = suggest(state, (s) => s.tr.insertText('1'))
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, at(state.doc, 0, 6))))
    state = suggest(state, (s) => s.tr.insertText('2'), OMAR)
    const [first, second] = pageSuggestions(state.doc)
    const next = state.apply(settleSuggestions(state.tr, new Set([second!.id]), true))
    expect(pageSuggestions(next.doc).map((one) => one.id)).toEqual([first!.id])
  })
})

describe('the check', () => {
  it('refuses a plain edit, formatting and another person\'s suggestion', () => {
    const doc = manuscript('Plain words.')
    const state = stateOf(doc, at(doc, 0, 5))
    expect(onlySuggestionsBy(doc, state.tr.insertText('x').doc, SARA.id)).toBe(false)
    expect(onlySuggestionsBy(doc, state.tr.addMark(at(doc, 0, 0), at(doc, 0, 5), canvasSchema.marks.bold.create()).doc, SARA.id)).toBe(false)
    const forged = canvasSchema.marks.insertion.create({ value: suggestionValue({ id: 'x', by: OMAR.id, name: 'Omar', at: NOW }) })
    const asOmar = state.tr.insert(at(doc, 0, 5), canvasSchema.text('x', [forged])).doc
    expect(onlySuggestionsBy(doc, asOmar, SARA.id)).toBe(false)
    expect(onlySuggestionsBy(doc, asOmar, OMAR.id)).toBe(true)
  })

  it('refuses a suggestion mark in a heading or the title', () => {
    const doc = manuscript('Words.')
    const mark = canvasSchema.marks.insertion.create({ value: suggestionValue({ id: 'x', by: SARA.id, name: 'Sara', at: NOW }) })
    const inHeading = EditorState.create({ doc }).tr.insert(13, canvasSchema.text('!', [mark])).doc
    expect(onlySuggestionsBy(doc, inHeading, SARA.id)).toBe(false)
  })

  it('the rewrite refuses formatting, the title and headings', () => {
    const doc = manuscript('Words here.')
    const state = stateOf(doc, at(doc, 0, 2))
    expect(suggestTransaction(state, state.tr.addMark(at(doc, 0, 0), at(doc, 0, 3), canvasSchema.marks.bold.create()), SARA, NOW, ids)).toBeNull()
    expect(suggestTransaction(state, state.tr.insertText('x', 2, 2), SARA, NOW, ids)).toBeNull()
    expect(suggestTransaction(state, state.tr.insertText('x', 13, 13), SARA, NOW, ids)).toBeNull()
  })

  it('reads its value back, and nothing else', () => {
    expect(readSuggestion(suggestionValue({ id: 'a', by: 'b', name: 'C', at: NOW }))).toEqual({ id: 'a', by: 'b', name: 'C', at: NOW })
    expect(readSuggestion('[1,2]')).toBeNull()
    expect(readSuggestion('nope')).toBeNull()
    expect(suggestionsBy('b')({ id: 'a', by: 'b', name: '', at: '' })).toBe(true)
  })
})

describe('editing in a shared project', () => {
  it('words an editor types inside a suggestion are their own, not the suggestion\'s', () => {
    const doc = manuscript('One two.')
    let state = stateOf(doc, at(doc, 0, 3))
    state = suggest(state, (s) => s.tr.insertText(' and a half'))
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, at(state.doc, 0, 7))))
    const raw = state.tr.insertText('X')
    const next = state.apply(plainTransaction(state, raw))
    expect(pageSuggestions(next.doc)[0]!.added).toBe(' and a half')
    expect(paragraphsOf(next.doc)).toEqual(['One andX a half two.'])
  })

  it('a suggested new paragraph stays with its boundary through an editor\'s Enter and Backspace', () => {
    const doc = manuscript('First half. Second half.')
    let state = stateOf(doc, at(doc, 0, 12))
    state = suggest(state, (s) => s.tr.split(s.selection.from))
    // The editor presses Enter inside the first half: ProseMirror copies its `split` to both halves.
    state = state.apply(plainTransaction(state, state.tr.split(at(state.doc, 0, 6))))
    expect(paragraphsOf(state.doc)).toEqual(['First ', 'half. ', 'Second half.'])
    expect(paragraphsOf(documentWithoutSuggestions(state.doc))).toEqual(['First ', 'half. Second half.'])
    // And Backspace joins their own two back: the suggestion is still there, once.
    state = state.apply(plainTransaction(state, state.tr.join(at(state.doc, 1, 0) - 1)))
    expect(paragraphsOf(state.doc)).toEqual(['First half. ', 'Second half.'])
    expect(documentWithoutSuggestions(state.doc).eq(doc)).toBe(true)
    expect(pageSuggestions(state.doc)).toHaveLength(1)
  })
})
