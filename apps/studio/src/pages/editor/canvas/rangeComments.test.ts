import { describe, expect, it } from 'vitest'
import { EditorState, TextSelection } from 'prosemirror-state'
import { DecorationSet } from 'prosemirror-view'
import { anchoredMarkDecorations, anchoredRecordsAt, chromePlugin, type CanvasChrome } from './chrome'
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
      { id: 'c1', sectionId: 'a', start: 4, end: 10, state: 'open', attached: true },
      { id: 'c2', sectionId: 'a', start: 0, end: 3, state: 'resolved', attached: true },
      { id: 'c3', sectionId: 'b', start: 0, end: 5, state: 'open', attached: false },
    ]) })
    const state = EditorState.create({ doc, plugins: [plugin] })
    const set = plugin.props.decorations?.call(plugin, state) as DecorationSet | null | undefined
    // Each spec names ITS comment (ADR 0054) — `{ comment: true }` could say a comment
    // was here but never which card to open.
    expect(set?.find(undefined, undefined, (spec: Record<string, unknown>) => spec.comment === 'c1')).toHaveLength(1)
    // A resolved comment leaves the page with its card (ADR 0237 C-4; the comments
    // record's row 15: Resolve "takes the card out of the margin"); it stays in the list.
    expect(set?.find(undefined, undefined, (spec: Record<string, unknown>) => spec.comment === 'c2')).toHaveLength(0)
    expect(set?.find(undefined, undefined, (spec: Record<string, unknown>) => spec.comment === 'c3')).toHaveLength(0)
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

/**
 * WHAT A POSITION MEANS on marked words (ADR 0054): `anchoredRecordsAt` is the pure
 * middle of the click — the plugin's `handleClick` only resolves the press to a
 * position and asks this. Tested directly, the house pattern per `scrollSpy.ts`,
 * because jsdom cannot click through ProseMirror.
 */
describe('anchoredRecordsAt', () => {
  /** All four kinds stacked over the same six characters of section a. */
  const stackedChrome = (): CanvasChrome => {
    const configured = chrome([{ id: 'c1', sectionId: 'a', start: 4, end: 10, state: 'open', attached: true }])
    configured.passageLinks = [{ id: 'p1', sectionId: 'a', start: 4, end: 10, attached: true }]
    configured.screenNotes = [{ id: 'n1', sectionId: 'a', start: 4, end: 10, attached: true }]
    configured.shots = [{ id: 's1', sectionId: 'a', start: 4, end: 10, attached: true }]
    return configured
  }

  it('collects every kind covering the position, each with its record id', () => {
    const doc = docToProse(source)
    const set = DecorationSet.create(doc, anchoredMarkDecorations(doc, stackedChrome()))
    const [range] = matchRanges(doc, { sectionId: 'a', field: 'body', start: 4, end: 10 })
    expect(anchoredRecordsAt(set, range!.from + 1)).toEqual([
      { kind: 'comment', id: 'c1' },
      { kind: 'sourceLink', id: 'p1' },
      { kind: 'screenNote', id: 'n1' },
      { kind: 'shotRow', id: 's1' },
    ])
  })

  it('answers nothing outside every mark, and nothing for a kind that is hidden', () => {
    const doc = docToProse(source)
    const shown = DecorationSet.create(doc, anchoredMarkDecorations(doc, stackedChrome()))
    const [other] = matchRanges(doc, { sectionId: 'b', field: 'body', start: 0, end: 5 })
    expect(anchoredRecordsAt(shown, other!.from + 1)).toEqual([])
    // Hide two kinds: what is not drawn is not reported — the click sees the page.
    const partly = stackedChrome()
    partly.marks = { comments: false, sourceLinks: true, screenNotes: false, shotPassages: true, doNotTranslate: true }
    const partlySet = DecorationSet.create(doc, anchoredMarkDecorations(doc, partly))
    const [range] = matchRanges(doc, { sectionId: 'a', field: 'body', start: 4, end: 10 })
    expect(anchoredRecordsAt(partlySet, range!.from + 1)).toEqual([
      { kind: 'sourceLink', id: 'p1' },
      { kind: 'shotRow', id: 's1' },
    ])
  })

  it('reports a record once even where its anchor decorates several ranges', () => {
    // Section a's body has a paragraph break, so a range spanning it becomes TWO
    // decorations of one record; a press at their seam must not say the record twice.
    const doc = docToProse(source)
    const configured = chrome([{ id: 'c1', sectionId: 'a', start: 0, end: 14, state: 'open', attached: true }])
    const set = DecorationSet.create(doc, anchoredMarkDecorations(doc, configured))
    const ranges = matchRanges(doc, { sectionId: 'a', field: 'body', start: 0, end: 14 })
    expect(ranges.length).toBeGreaterThan(1)
    expect(anchoredRecordsAt(set, ranges[0]!.to)).toEqual([{ kind: 'comment', id: 'c1' }])
  })
})
