import { describe, expect, it } from 'vitest'
import { EditorState, TextSelection } from 'prosemirror-state'
import { type DecorationSet } from 'prosemirror-view'
import { chromePlugin, type CanvasChrome } from './chrome'
import { matchRanges } from './find'
import { docToProse } from './sync'
import { readCanvasBodySelection } from './useProseCanvas'

const source = {
  id: 'doc', title: 'Title',
  sections: [
    { id: 'a', title: 'One', body: 'قبل مرحبًا\n\nبعد' },
    { id: 'b', title: 'Two', body: 'other' },
  ],
}

const chrome = (comments: CanvasChrome['comments']): CanvasChrome => ({
  find: null, focus: false, sections: new Map(),
  handlers: { onAddAfter: () => undefined, onRemove: () => undefined, onPick: () => undefined },
  comments,
})

describe('canvas range comments', () => {
  it('maps pointer/keyboard text selections to one Section body UTF-16 range', () => {
    const doc = docToProse(source)
    const [range] = matchRanges(doc, { sectionId: 'a', field: 'body', start: 4, end: 10 })
    expect(range).toBeDefined()
    const state = EditorState.create({ doc, selection: TextSelection.create(doc, range!.from, range!.to) })
    expect(readCanvasBodySelection(state, source)).toEqual({ sectionId: 'a', start: 4, end: 10, quote: 'مرحبًا' })
  })

  it('rejects collapsed, title, and cross-Section selections', () => {
    const doc = docToProse(source)
    expect(readCanvasBodySelection(EditorState.create({ doc }), source)).toBeNull()
    const title = EditorState.create({ doc, selection: TextSelection.create(doc, 1, 3) })
    expect(readCanvasBodySelection(title, source)).toBeNull()
    const first = matchRanges(doc, { sectionId: 'a', field: 'body', start: 4, end: 10 })[0]!
    const second = matchRanges(doc, { sectionId: 'b', field: 'body', start: 0, end: 5 })[0]!
    const cross = EditorState.create({ doc, selection: TextSelection.create(doc, first.from, second.to) })
    expect(readCanvasBodySelection(cross, source)).toBeNull()
  })

  it('rejects a body selection that splits an emoji grapheme', () => {
    const emojiSource = { id: 'emoji', title: 'Title', sections: [{ id: 'a', title: 'One', body: 'a👩🏽‍💻b' }] }
    const doc = docToProse(emojiSource)
    const [whole] = matchRanges(doc, { sectionId: 'a', field: 'body', start: 1, end: 8 })
    expect(whole).toBeDefined()
    const split = EditorState.create({
      doc,
      selection: TextSelection.create(doc, whole!.from, whole!.from + 1),
    })
    expect(readCanvasBodySelection(split, emojiSource)).toBeNull()
  })

  it('decorates attached open/resolved comments and omits detached comments', () => {
    const doc = docToProse(source)
    const plugin = chromePlugin({ current: chrome([
      { sectionId: 'a', start: 4, end: 10, state: 'open', attached: true },
      { sectionId: 'a', start: 0, end: 3, state: 'resolved', attached: true },
      { sectionId: 'b', start: 0, end: 5, state: 'open', attached: false },
    ]) })
    const state = EditorState.create({ doc, plugins: [plugin] })
    const set = plugin.props.decorations?.call(plugin, state) as DecorationSet | null | undefined
    expect(set?.find(undefined, undefined, (spec: Record<string, unknown>) => spec.comment === true)).toHaveLength(2)
  })

  it('decorates attached exact source pointers distinctly and omits detached endpoints', () => {
    const doc = docToProse(source)
    const configured = chrome([])
    configured.passageLinks = [
      { id: 'p1', sectionId: 'a', start: 4, end: 10, attached: true },
      { id: 'p2', sectionId: 'b', start: 0, end: 5, attached: false },
    ]
    const plugin = chromePlugin({ current: configured })
    const state = EditorState.create({ doc, plugins: [plugin] })
    const set = plugin.props.decorations?.call(plugin, state) as DecorationSet | null | undefined
    expect(set?.find(undefined, undefined, (spec: Record<string, unknown>) => spec.passageLink === 'p1')).toHaveLength(1)
    expect(set?.find(undefined, undefined, (spec: Record<string, unknown>) => spec.passageLink === 'p2')).toHaveLength(0)
  })
})
