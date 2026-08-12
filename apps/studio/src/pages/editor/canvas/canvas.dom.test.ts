/**
 * The canvas actually drawn, once (ADR 0014 stage 2).
 *
 * The other tests in this folder are arithmetic: given a document and a match, which
 * positions? This one is the sanity check that the arithmetic reaches the page — a real
 * editor mounted over a real document, and then the three things stage 2 promised:
 * every section carries its tool row, find paints on the writing, and Focus marks the
 * page. If any of those silently stopped rendering, every unit test above would still
 * pass, which is exactly why this exists.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { type CanvasChrome } from './chrome'
import { FIND_CURRENT_CLASS, FIND_HIT_CLASS } from './find'
import { FOCUS_LIT_CLASS, FOCUS_ON_CLASS } from './focus'
import { canvasPlugins } from './keymap'
import { docToProse } from './sync'

const PAGE = {
  title: 'Essay',
  sections: [
    { id: 'a', title: 'Hook', body: 'a hook line\n\nand a hook echo' },
    { id: 'b', title: 'Turn', body: 'third para' },
  ],
}

let view: EditorView | null = null
afterEach(() => {
  view?.destroy()
  view = null
})

function mount(chrome: CanvasChrome): { view: EditorView; box: { current: CanvasChrome } } {
  const box = { current: chrome }
  const mountEl = document.createElement('div')
  document.body.append(mountEl)
  const editor = new EditorView(mountEl, {
    state: EditorState.create({ doc: docToProse(PAGE), plugins: canvasPlugins(box) }),
    attributes: { class: 'pc-editor' },
  })
  view = editor
  return { view: editor, box }
}

const onAddAfter = vi.fn()
const onRemove = vi.fn()
const onPick = vi.fn()
const handlers = { onAddAfter, onRemove, onPick }

const chromeWith = (over: Partial<CanvasChrome> = {}): CanvasChrome => ({
  find: null,
  focus: false,
  sections: new Map([
    ['a', { label: 'Hook', reel: true, takes: 3, offLane: false }],
    ['b', { label: 'Turn', reel: false, takes: 0, offLane: false }],
  ]),
  handlers,
  ...over,
})

describe('the page the writer sees', () => {
  it('draws one section per section, each with its own tool row', () => {
    const { view: editor } = mount(chromeWith())
    const sections = editor.dom.querySelectorAll('.pc-section')
    expect(sections).toHaveLength(2)
    for (const section of sections) {
      expect(section.querySelector('.ed-section-tools')).not.toBeNull()
    }
    expect(editor.dom.querySelector('[data-section-id="a"]')).not.toBeNull()
  })

  it('shows the reel mark and the takes count only where they are true', () => {
    const { view: editor } = mount(chromeWith())
    const first = editor.dom.querySelector('[data-section-id="a"]')
    const second = editor.dom.querySelector('[data-section-id="b"]')
    expect(first?.querySelector('.ed-reel-chip')?.textContent).toBe('Reel')
    expect(first?.querySelector('.ed-takes-chip')?.textContent).toBe('3 takes')
    expect(second?.querySelector('.ed-reel-chip')).toBeNull()
    expect(second?.querySelector('.ed-takes-chip')).toBeNull()
  })

  it('runs the studio’s own actions from the tool row', () => {
    const { view: editor } = mount(chromeWith())
    const first = editor.dom.querySelector('[data-section-id="a"]')
    const buttons = first?.querySelectorAll<HTMLButtonElement>('.ed-section-tool')
    expect(buttons).toHaveLength(2)
    buttons?.[0]?.click()
    expect(onAddAfter).toHaveBeenCalledWith('a')
    buttons?.[1]?.click()
    expect(onRemove).toHaveBeenCalledWith('a')
    first?.querySelector<HTMLButtonElement>('.ed-takes-chip')?.click()
    expect(onPick).toHaveBeenCalledWith('a')
  })

  it('paints find matches on the writing, with one of them current', () => {
    const { view: editor, box } = mount(chromeWith())
    expect(editor.dom.querySelectorAll(`.${FIND_HIT_CLASS}`)).toHaveLength(0)

    box.current = chromeWith({
      find: {
        matches: [
          { sectionId: 'a', field: 'body', start: 2, end: 6 },
          { sectionId: 'a', field: 'body', start: 19, end: 23 },
        ],
        current: 1,
      },
    })
    // The nudge the studio gives the editor when the chrome changes: an empty
    // transaction, nothing touched, decorations recomputed.
    editor.dispatch(editor.state.tr)

    const hits = editor.dom.querySelectorAll(`.${FIND_HIT_CLASS}`)
    expect(hits).toHaveLength(2)
    for (const hit of hits) expect(hit.textContent).toBe('hook')
    const current = editor.dom.querySelectorAll(`.${FIND_CURRENT_CLASS}`)
    expect(current).toHaveLength(1)
  })

  it('marks the page for the Focus lens only while the lens is on', () => {
    const { view: editor, box } = mount(chromeWith())
    expect(editor.dom.classList.contains(FOCUS_ON_CLASS)).toBe(false)
    expect(editor.dom.querySelectorAll(`.${FOCUS_LIT_CLASS}`)).toHaveLength(0)

    box.current = chromeWith({ focus: true })
    editor.dispatch(editor.state.tr)
    expect(editor.dom.classList.contains(FOCUS_ON_CLASS)).toBe(true)
    // Exactly ONE block is lit, and it is the one the caret is in — paragraph grain,
    // which is the whole point of doing this on a document instead of on text boxes.
    const lit = editor.dom.querySelectorAll(`.${FOCUS_LIT_CLASS}`)
    expect(lit).toHaveLength(1)

    const paragraph = editor.dom.querySelectorAll('.pc-para')[1]
    expect(paragraph).toBeDefined()
    editor.dispatch(
      editor.state.tr.setSelection(
        TextSelection.near(editor.state.doc.resolve(editor.posAtDOM(paragraph as Node, 0))),
      ),
    )
    const moved = editor.dom.querySelectorAll(`.${FOCUS_LIT_CLASS}`)
    expect(moved).toHaveLength(1)
    expect(moved[0]).toBe(paragraph)
  })

  it('marks the section holding the caret, so its tool row shows while you type', () => {
    const { view: editor } = mount(chromeWith())
    // Nothing is marked until the caret is actually in a section.
    expect(editor.dom.querySelector('.pc-section.is-caret')).toBeNull()

    const second = editor.state.doc.child(2) // title · section a · section b
    let at = 0
    editor.state.doc.forEach((node, offset) => {
      if (node === second) at = offset
    })
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.near(editor.state.doc.resolve(at + 1), 1)),
    )
    expect(editor.dom.querySelector('.pc-section.is-caret')?.getAttribute('data-section-id')).toBe(
      'b',
    )
  })

  it('dims a section that is outside a soloed lane', () => {
    const { view: editor } = mount(
      chromeWith({
        sections: new Map([
          ['a', { label: 'Hook', reel: false, takes: 0, offLane: false }],
          ['b', { label: 'Turn', reel: false, takes: 0, offLane: true }],
        ]),
      }),
    )
    expect(editor.dom.querySelector('[data-section-id="a"]')?.className).not.toContain('is-off-lane')
    expect(editor.dom.querySelector('[data-section-id="b"]')?.className).toContain('is-off-lane')
  })
})
