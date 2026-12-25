/**
 * A SECTION'S HEADING LINE, IN THE DIRECTION OF ITS OWN TITLE (ADR 0242 §1 to §3), on a real
 * editor in jsdom.
 *
 * jsdom lays nothing out, so what is asserted here is what the browser lays out FROM: the
 * `dir` on the heading and its line, the order of the title and the tool row in the DOM, and
 * that an empty title carries no word of its own. The stylesheet's half (no gutter, no rule, the tools in flow) is
 * guarded in `marks.priority.test.ts`, which reads the CSS itself.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { type CanvasChrome } from './chrome'
import { headingDirection, lineDirectionKey } from './headingLine'
import { canvasPlugins } from './keymap'
import { headingMarkersPlugin } from './headingMarkers'
import { docToProse } from './sync'

let view: EditorView | null = null
afterEach(() => {
  view?.destroy()
  view = null
  document.body.innerHTML = ''
})

const handlers = { onAddAfter: vi.fn(), onRemove: vi.fn(), onPick: vi.fn(), onEditRole: vi.fn() }

function chromeFor(ids: readonly string[], over: Partial<CanvasChrome> = {}): CanvasChrome {
  return {
    find: null,
    focus: false,
    sections: new Map(ids.map((id) => [id, { label: id, reel: false, takes: 0, sources: [], offLane: false }])),
    handlers,
    ...over,
  }
}

type Section = { id: string; title: string; body: string; role?: string; paragraphDirections?: { start: number; end: number; dir: 'rtl' | 'ltr' }[] }

type MarkerRule = (s: { role?: string; title: string }) => string

function mount(sections: Section[], options: { marker?: MarkerRule; chrome?: CanvasChrome; shared?: string; live?: MarkerRule } = {}) {
  const box = { current: options.chrome ?? chromeFor(sections.map((s) => s.id)) }
  const host = document.createElement('div')
  document.body.append(host)
  const plugins = canvasPlugins(box)
  const live = options.live
  const extra =
    options.shared !== undefined
      ? [headingMarkersPlugin(() => () => options.shared ?? '')]
      : live
        ? [headingMarkersPlugin(() => live)]
        : []
  const editor = new EditorView(host, {
    state: EditorState.create({ doc: docToProse({ title: 'Piece', sections }, { marker: options.marker }), plugins: [...plugins, ...extra] }),
  })
  view = editor
  return { editor, box }
}

const sectionEl = (editor: EditorView, id: string) => editor.dom.querySelector<HTMLElement>(`[data-section-id="${id}"]`)!
const headingOf = (editor: EditorView, id: string) => sectionEl(editor, id).querySelector<HTMLElement>('h2.pc-heading')!
const titleOf = (editor: EditorView, id: string) => sectionEl(editor, id).querySelector<HTMLElement>('.pc-heading-text')!

/** The document position of a section's heading content start. */
function headingStart(editor: EditorView, id: string): number {
  let at = -1
  editor.state.doc.forEach((node, offset) => {
    if (node.attrs.id === id) at = offset + 2
  })
  return at
}

/** Press a control the way a browser does: pointer down, up, then the click, at its place. */
function press(target: Element): void {
  const at = { bubbles: true, cancelable: true, clientX: 10, clientY: 10, button: 0 }
  target.dispatchEvent(new MouseEvent('mousedown', at))
  target.dispatchEvent(new MouseEvent('mouseup', at))
  target.dispatchEvent(new MouseEvent('click', at))
}

describe('the heading takes the direction of its own title (ADR 0242 §1)', () => {
  it('an Arabic title makes the heading and its line right to left; an English one left to right', () => {
    const { editor } = mount([
      { id: 'a', title: 'المقدمة', body: 'نص' },
      { id: 'b', title: 'Context', body: 'Some words' },
    ])
    expect(headingOf(editor, 'a').getAttribute('dir')).toBe('rtl')
    expect(headingOf(editor, 'a').closest('.pc-heading-line')?.getAttribute('dir')).toBe('rtl')
    expect(headingOf(editor, 'b').getAttribute('dir')).toBe('ltr')
  })

  it('an Arabic title over English words stays right to left, and the reverse', () => {
    const { editor } = mount([
      { id: 'a', title: 'السياق', body: 'An English paragraph' },
      { id: 'b', title: 'Context', body: 'فقرة عربية' },
    ])
    expect(headingOf(editor, 'a').dir).toBe('rtl')
    expect(headingOf(editor, 'b').dir).toBe('ltr')
  })

  it('a title with no letter reads past the digits to nothing, and takes the first paragraph’s direction', () => {
    const { editor } = mount([
      { id: 'a', title: '', body: 'بداية القسم' },
      { id: 'b', title: '2026', body: 'بداية القسم' },
      { id: 'c', title: '', body: 'Start here' },
    ])
    expect(headingOf(editor, 'a').dir).toBe('rtl')
    expect(headingOf(editor, 'b').dir).toBe('rtl')
    expect(headingOf(editor, 'c').dir).toBe('ltr')
  })

  it('a first paragraph the writer set to right to left gives an empty title that direction (ADR 0175)', () => {
    const { editor } = mount([{ id: 'a', title: '', body: 'Brand 2026', paragraphDirections: [{ start: 0, end: 10, dir: 'rtl' }] }])
    expect(headingOf(editor, 'a').dir).toBe('rtl')
  })

  it('follows the title as it is typed', () => {
    const { editor } = mount([{ id: 'a', title: '', body: '' }])
    const at = headingStart(editor, 'a')
    editor.dispatch(editor.state.tr.insertText('ال', at))
    expect(headingOf(editor, 'a').dir).toBe('rtl')
    expect(titleOf(editor, 'a').textContent).toBe('ال')
    editor.dispatch(editor.state.tr.insertText('Hook ', at))
    expect(headingOf(editor, 'a').dir).toBe('ltr')
  })

  it('reads the rule off the document alone: the title, then the first paragraph, else none', () => {
    const { editor } = mount([
      { id: 'a', title: '', body: '' },
      { id: 'b', title: '', body: 'نص' },
      { id: 'c', title: 'Hook', body: 'نص' },
    ])
    expect(headingDirection(editor.state.doc.child(1))).toBeNull()
    expect(headingDirection(editor.state.doc.child(2))).toBe('rtl')
    expect(headingDirection(editor.state.doc.child(3))).toBe('ltr')
  })
})

describe('a line with no letters runs as the lines round it (ADR 0242 §1)', () => {
  const lines = (editor: EditorView, id: string) => [...sectionEl(editor, id).querySelectorAll<HTMLElement>('.pc-para')].map((p) => p.style.direction || p.dir)
  const documentRuns = (editor: EditorView, way: 'rtl' | 'ltr') => editor.dispatch(editor.state.tr.setMeta(lineDirectionKey, way))

  it('an empty title and an empty paragraph take the document’s direction, told to the page', () => {
    const { editor } = mount([{ id: 'a', title: '', body: '' }])
    expect(headingOf(editor, 'a').dir).toBe('ltr')
    expect(lines(editor, 'a')).toEqual(['auto'])
    documentRuns(editor, 'rtl')
    expect(headingOf(editor, 'a').dir).toBe('rtl')
    expect(titleOf(editor, 'a').dir).toBe('rtl')
    expect(lines(editor, 'a')).toEqual(['rtl'])
  })

  it('a number alone and an empty paragraph go with the one before them, and an Arabic title', () => {
    const { editor } = mount([
      { id: 'a', title: 'Hook', body: 'نص\n\n1986.\n\nEnglish\n\n1987.' },
      { id: 'b', title: 'المقدمة', body: '' },
    ])
    expect(lines(editor, 'a')).toEqual(['auto', 'rtl', 'auto', 'auto'])
    expect(lines(editor, 'b')).toEqual(['rtl'])
  })

  it('the words then typed take their own direction, over nothing left behind', () => {
    const { editor } = mount([{ id: 'a', title: '', body: '' }])
    documentRuns(editor, 'rtl')
    const words = headingStart(editor, 'a') + 2
    editor.dispatch(editor.state.tr.insertText('English', words))
    expect(lines(editor, 'a')).toEqual(['auto'])
    expect(headingOf(editor, 'a').dir).toBe('ltr')
  })

  it('leaves the direction a writer set on a paragraph (ADR 0175)', () => {
    const { editor } = mount([{ id: 'a', title: '', body: '1986.', paragraphDirections: [{ start: 0, end: 5, dir: 'ltr' }] }])
    documentRuns(editor, 'rtl')
    expect(lines(editor, 'a')).toEqual(['ltr'])
  })
})

describe('the tool row stands in the heading line, after the title (ADR 0242 §1)', () => {
  it('follows the title in the DOM, in the same line, outside the heading itself', () => {
    const { editor } = mount([{ id: 'a', title: 'المقدمة', body: 'نص' }])
    const tools = sectionEl(editor, 'a').querySelector<HTMLElement>('.ed-section-tools')!
    const title = titleOf(editor, 'a')
    expect(title.compareDocumentPosition(tools) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(tools.parentElement?.classList.contains('pc-heading-line')).toBe(true)
    // Outside the <h2>, so the heading's name is its role's word and its title, not the
    // names of the buttons beside it.
    expect(tools.closest('h2')).toBeNull()
    expect(headingOf(editor, 'a').querySelector('button[aria-label^="Add section"]')).toBeNull()
  })

  it('keeps its buttons working and the caret where it was', () => {
    handlers.onAddAfter.mockClear()
    const { editor } = mount([{ id: 'a', title: 'Hook', body: 'one line' }])
    const caret = headingStart(editor, 'a') + 4 + 2
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, caret)))
    const add = sectionEl(editor, 'a').querySelector<HTMLButtonElement>('button[aria-label="Add section after a"]')!
    press(add)
    expect(handlers.onAddAfter).toHaveBeenCalledWith('a')
    expect(editor.state.selection.head).toBe(caret)
  })

  it('stays the same element while the writer types, and is drawn again when what it shows changes', () => {
    const chrome = chromeFor(['a'])
    const { editor, box } = mount([{ id: 'a', title: 'Hook', body: 'one line' }], { chrome })
    const before = sectionEl(editor, 'a').querySelector('.ed-section-tools')
    editor.dispatch(editor.state.tr.insertText('x', headingStart(editor, 'a') + 4))
    expect(sectionEl(editor, 'a').querySelector('.ed-section-tools')).toBe(before)
    box.current = { ...chrome, sections: new Map([['a', { label: 'Hookx', reel: false, takes: 3, sources: [], offLane: false }]]) }
    editor.dispatch(editor.state.tr.setMeta('chrome', true))
    expect(sectionEl(editor, 'a').querySelector('.ed-takes-chip')?.textContent).toBe('3 takes')
    expect(sectionEl(editor, 'a').querySelectorAll('.ed-section-tools')).toHaveLength(1)
  })
})

describe('what a type of project says after a title (ADR 0238)', () => {
  it('stands between the title and the tools, outside the heading, and answers its own press', () => {
    const go = vi.fn()
    const build = (words: string) => () => {
      const button = document.createElement('button')
      button.className = 'note'
      button.textContent = words
      button.addEventListener('click', go)
      return button
    }
    let words = 'From notes'
    const chrome = chromeFor(['a', 'b'], { own: { key: words, heading: (id) => (id === 'a' ? { key: words, build: build(words) } : null) } })
    const { editor } = mount([{ id: 'a', title: 'Hook', body: 'one line' }, { id: 'b', title: 'Beat', body: 'two' }], { chrome })
    const note = sectionEl(editor, 'a').querySelector<HTMLElement>('.note')!
    expect([...note.parentElement!.children].map((element) => element.className.split(' ')[0])).toEqual(['pc-heading', 'note', 'ed-section-tools'])
    expect(sectionEl(editor, 'b').querySelector('.note')).toBeNull()
    press(note)
    expect(go).toHaveBeenCalledOnce()

    editor.dispatch(editor.state.tr.insertText('x', headingStart(editor, 'a')))
    expect(sectionEl(editor, 'a').querySelector('.note')).toBe(note)
    words = 'From notes · 8:00'
    editor.dispatch(editor.state.tr.setMeta('chrome', true))
    expect([...sectionEl(editor, 'a').querySelectorAll('.note')].map((element) => element.textContent)).toEqual([words])
  })
})

describe('an empty heading stays empty (SX-1: no source draws a word in it)', () => {
  it('carries no placeholder, on the title or the role before it, before or after the writer types', () => {
    const { editor } = mount([
      { id: 'a', title: '', body: 'نص', role: 'hook' },
      { id: 'b', title: 'Context', body: 'words' },
    ], { marker: (s) => (s.role && s.title !== 'Hook' ? 'Hook' : '') })
    expect(editor.dom.querySelectorAll('[data-placeholder]')).toHaveLength(0)
    expect(titleOf(editor, 'a').textContent).toBe('')
    editor.dispatch(editor.state.tr.insertText('ا', headingStart(editor, 'a')))
    expect(editor.dom.querySelectorAll('[data-placeholder]')).toHaveLength(0)
  })

  it('stands at the start of the line’s direction when the title has no letter of its own', () => {
    const { editor } = mount([{ id: 'a', title: '', body: 'نص عربي' }])
    expect(titleOf(editor, 'a').dir).toBe('rtl')
  })
})

describe('the role’s word on the heading (ADR 0242 §3)', () => {
  it('still opens the role from the page', () => {
    handlers.onEditRole.mockClear()
    const { editor } = mount([{ id: 'a', title: 'The open', body: 'words', role: 'hook' }], { marker: () => 'Hook' })
    const marker = sectionEl(editor, 'a').querySelector('.pc-marker')!
    press(marker)
    expect(handlers.onEditRole).toHaveBeenCalledWith('a')
  })

  it('follows the title as the writer types it: shown from the letter that makes it theirs', () => {
    // The page's own rule: the word shows only when the title says something else.
    const rule: MarkerRule = (s) => (s.role && s.title.trim() !== 'Hook' ? 'Hook' : '')
    const { editor } = mount([{ id: 'a', title: 'Hook', body: 'words', role: 'hook' }], { marker: rule, live: rule })
    const shown = () => sectionEl(editor, 'a').querySelector('.pc-marker')?.textContent ?? ''
    expect(shown()).toBe('')
    const title = titleOf(editor, 'a')
    const end = headingStart(editor, 'a') + 4
    editor.dispatch(editor.state.tr.insertText('s', end))
    expect(shown()).toBe('Hook')
    expect(titleOf(editor, 'a')).toBe(title)
    editor.dispatch(editor.state.tr.delete(end, end + 1))
    expect(shown()).toBe('')
  })

  it('on a shared page, is drawn from its decoration and changed in place, keeping the title', () => {
    const { editor } = mount([{ id: 'a', title: 'The open', body: 'words', role: 'hook' }], { shared: 'Hook' })
    expect(sectionEl(editor, 'a').querySelector('.pc-marker')?.textContent).toBe('Hook')
    const title = titleOf(editor, 'a')
    editor.dispatch(editor.state.tr.insertText('!', headingStart(editor, 'a') + 8))
    expect(titleOf(editor, 'a')).toBe(title)
    expect(title.textContent).toBe('The open!')
  })
})
