/** Whose words a return from offline would take out (C9-1, ADR 0259), from the steps alone. */
import { EditorState } from 'prosemirror-state'
import type { Node as PMNode } from 'prosemirror-model'
import type { Step } from 'prosemirror-transform'
import { describe, expect, it } from 'vitest'
import { canvasSchema } from '../canvasSchema'
import { wordsLost, type StepSince } from './wordsLost'

const section = (id: string, text: string) =>
  canvasSchema.node('section', { id }, [canvasSchema.node('heading', null, canvasSchema.text(id)), canvasSchema.node('paragraph', null, text ? canvasSchema.text(text) : [])])
const START = canvasSchema.node('doc', null, [canvasSchema.node('title'), section('a', 'one two three'), section('b', 'four')])

const find = (doc: PMNode, text: string): number => {
  let at = -1
  doc.descendants((node, pos) => {
    if (at < 0 && node.isText && node.text!.includes(text)) at = pos + node.text!.indexOf(text)
  })
  if (at < 0) throw new Error(`no "${text}" on the page`)
  return at
}

/** Edits on `doc`: each takes the words out and puts others in; an empty `out` adds after `after`. */
function edit(doc: PMNode, ...edits: { out?: string; after?: string; put?: string }[]): { doc: PMNode; steps: Step[] } {
  const tr = EditorState.create({ doc }).tr
  for (const { out = '', after = '', put = '' } of edits) {
    const from = out ? find(tr.doc, out) : find(tr.doc, after) + after.length
    tr.insertText(put, from, from + out.length)
  }
  return { doc: tr.doc, steps: [...tr.steps] }
}

const by = (author: string | null, steps: readonly Step[]): StepSince[] => steps.map((step) => ({ step, author }))

describe('wordsLost', () => {
  it('names each person whose words go, once', () => {
    const sami = edit(START, { after: 'one ', put: 'S1 ' }, { after: 'two ', put: 'S2 ' })
    const huda = edit(sami.doc, { after: 'three', put: ' H' })
    const since = [...by('sami', sami.steps), ...by('huda', huda.steps)]
    expect(wordsLost(huda.doc, since, edit(huda.doc, { out: 'one S1 two S2 three H', put: 'new' }).steps, 'noura')).toEqual(['sami', 'huda'])
    expect(wordsLost(huda.doc, since, edit(huda.doc, { out: 'S2 ' }).steps, 'noura')).toEqual(['sami'])
  })

  it('names nobody for words that were there before, for spaces, or for words already gone', () => {
    const sami = edit(START, { after: 'one', put: '  ' }, { after: 'four', put: ' five' }, { out: ' five' })
    const since = by('sami', sami.steps)
    expect(wordsLost(sami.doc, since, edit(sami.doc, { out: 'one   two three', put: 'x' }).steps, 'noura')).toEqual([])
    expect(wordsLost(sami.doc, since, edit(sami.doc, { out: 'four' }).steps, 'noura')).toEqual([])
  })

  it('leaves out what the returning person wrote inside somebody else’s words', () => {
    const sami = edit(START, { after: 'four', put: ' Sami' })
    const mine = edit(sami.doc, { after: 'Sa', put: 'NNN' })
    const since = [...by('sami', sami.steps), ...by('noura', mine.steps)]
    expect(wordsLost(mine.doc, since, edit(mine.doc, { out: 'NNN' }).steps, 'noura')).toEqual([])
    expect(wordsLost(mine.doc, since, edit(mine.doc, { out: 'mi' }).steps, 'noura')).toEqual(['sami'])
  })

  it('follows words into a section moved since, and does not take the moved section for new words', () => {
    const sami = edit(START, { after: 'two', put: ' SAMI' })
    const moved = EditorState.create({ doc: sami.doc }).tr
    const at = sami.doc.child(0).nodeSize
    const node = sami.doc.child(1)
    moved.insert(sami.doc.content.size, node).delete(at, at + node.nodeSize)
    const since = [...by('sami', sami.steps), ...by('huda', moved.steps)]
    expect(moved.doc.childCount).toBe(3)
    expect(wordsLost(moved.doc, since, edit(moved.doc, { out: 'SAMI' }).steps, 'noura')).toEqual(['sami'])
    expect(wordsLost(moved.doc, since, edit(moved.doc, { out: 'one' }).steps, 'noura')).toEqual([])
    expect(wordsLost(moved.doc, since, edit(moved.doc, { out: 'four' }).steps, 'noura')).toEqual([])
  })
})
