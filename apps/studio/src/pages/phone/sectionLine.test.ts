/**
 * A HEADING'S SMALL LINE ON A PHONE (the phone design's §6.3; P1C), on a real editor in jsdom.
 *
 * jsdom lays nothing out, so what is asserted here is what the browser lays out from: the
 * words the line says and their order, that the desk's tool row and badges are not drawn on a
 * phone, that a heading with nothing to say keeps only its ⋯, and that the ⋯ hands the
 * section and itself to the page. The sizes (two lines, 59px; the ⋯ only on the caret's
 * section) are measured in a real browser, `e2e/phone-document.spec.ts`.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { type CanvasChrome } from '@/pages/editor/canvas/chrome'
import { canvasPlugins } from '@/pages/editor/canvas/keymap'
import { type SectionToolsInfo } from '@/pages/editor/canvas/sectionTools'
import { PHONE_SECTION_LINE, sectionLineKey, sectionLineWords } from './sectionLine'
import { docToProse } from '@/pages/editor/canvas/sync'

let view: EditorView | null = null
afterEach(() => {
  view?.destroy()
  view = null
  document.body.innerHTML = ''
})

const info = (over: Partial<SectionToolsInfo> = {}): SectionToolsInfo => ({ label: 'Where the word starts', reel: false, takes: 0, sources: [], offLane: false, ...over })
const none = { setup: false, payoff: false, heldBeats: 0 }

describe('the words of the small line', () => {
  it('says the role, the promise tags, then the facts, in the desk’s own words', () => {
    const words = sectionLineWords(info({ roleWord: 'Hook', reel: true, sources: ['a'], takes: 2, capLine: '6 characters left of 30.' }), {
      setup: true,
      payoff: true,
      heldBeats: 1,
    })
    expect(words).toEqual({ role: 'Hook', tags: ['Setup', 'Payoff'], facts: ['Short', '1 source', '2 takes', 'Held Beat', '6 characters left of 30.'] })
  })

  it('counts the plural in words, and says nothing it has not got', () => {
    expect(sectionLineWords(info({ sources: ['a', 'b'] }), { ...none, heldBeats: 3 }).facts).toEqual(['2 sources', '3 Held Beats'])
    expect(sectionLineWords(info(), none)).toEqual({ role: '', tags: [], facts: [] })
  })

  it('redraws when a word changes and not before', () => {
    const one = sectionLineKey('s', info({ roleWord: 'Hook', takes: 1 }), none)
    expect(sectionLineKey('s', info({ roleWord: 'Hook', takes: 1 }), none)).toBe(one)
    expect(sectionLineKey('s', info({ roleWord: 'Hook', takes: 2 }), none)).not.toBe(one)
    expect(sectionLineKey('s', info({ roleWord: 'Hook', takes: 1 }), { ...none, setup: true })).not.toBe(one)
  })
})

type Section = { id: string; title: string; body: string }

function mount(sections: Section[], chrome: Partial<CanvasChrome>) {
  const box = {
    current: {
      find: null,
      focus: false,
      phone: true,
      phoneLine: PHONE_SECTION_LINE,
      sections: new Map(sections.map((section) => [section.id, info({ label: section.title })])),
      handlers: { onAddAfter: vi.fn(), onRemove: vi.fn(), onPick: vi.fn(), onEditRole: vi.fn(), onOpenSectionMenu: vi.fn() },
      ...chrome,
    } as CanvasChrome,
  }
  const host = document.createElement('div')
  document.body.append(host)
  view = new EditorView(host, { state: EditorState.create({ doc: docToProse({ title: 'Piece', sections }), plugins: canvasPlugins(box) }) })
  return { editor: view, box }
}

const sectionEl = (editor: EditorView, id: string) => editor.dom.querySelector<HTMLElement>(`[data-section-id="${id}"]`)!

describe('the heading on a phone', () => {
  it('draws the small line in the heading’s line, and none of the desk’s chips, “+” or “×”', () => {
    const { editor } = mount([{ id: 'a', title: 'A word you already know', body: 'Every morning.' }], {
      sections: new Map([['a', info({ label: 'A word you already know', roleWord: 'Hook', takes: 2 })]]),
    })
    const line = sectionEl(editor, 'a').querySelector('.pc-heading-line .ed-section-line')
    expect(line?.querySelector('.ed-section-line__words')?.textContent).toBe('Hook · 2 takes')
    expect(line?.querySelector('.ed-section-line__role')?.textContent).toBe('Hook')
    expect(sectionEl(editor, 'a').querySelectorAll('.ed-section-tools')).toHaveLength(1)
    expect(sectionEl(editor, 'a').querySelectorAll('.ed-section-tools button')).toHaveLength(1)
  })

  it('a heading with nothing to say keeps only its ⋯, named for its title', () => {
    const { editor } = mount([{ id: 'a', title: 'Context', body: 'Words.' }], {})
    const line = sectionEl(editor, 'a').querySelector('.ed-section-line')
    expect(line?.classList.contains('ed-section-line--bare')).toBe(true)
    expect(line?.querySelector('.ed-section-line__words')).toBeNull()
    const more = line?.querySelector('button.ed-section-more')
    expect(more?.getAttribute('aria-label')).toBe('More actions for “Context”')
    expect(more?.getAttribute('aria-haspopup')).toBe('menu')
  })

  it('an Arabic role word says its language', () => {
    const { editor } = mount([{ id: 'a', title: 'قهوة', body: 'نص' }], {
      sections: new Map([['a', info({ label: 'قهوة', roleWord: 'الخاتمة' })]]),
    })
    expect(sectionEl(editor, 'a').querySelector('.ed-section-line__role')?.getAttribute('lang')).toBe('ar')
  })

  it('the ⋯ hands the page its section and itself, so the menu goes back to it', () => {
    const { editor, box } = mount([{ id: 'a', title: 'Context', body: 'Words.' }], {})
    const more = sectionEl(editor, 'a').querySelector<HTMLButtonElement>('button.ed-section-more')!
    more.click()
    expect(box.current.handlers.onOpenSectionMenu).toHaveBeenCalledWith('a', more)
  })

  it('without the page’s menu, the line draws no ⋯', () => {
    const { editor } = mount([{ id: 'a', title: 'Context', body: 'Words.' }], {
      handlers: { onAddAfter: vi.fn(), onRemove: vi.fn(), onPick: vi.fn(), onEditRole: vi.fn() },
    })
    expect(sectionEl(editor, 'a').querySelector('.ed-section-more')).toBeNull()
  })

  it('until the line’s code arrives, a phone heading draws its title alone, never the desk’s row', () => {
    const { editor } = mount([{ id: 'a', title: 'Context', body: 'Words.' }], { phoneLine: undefined })
    expect(sectionEl(editor, 'a').querySelector('.ed-section-tools')).toBeNull()
    expect(sectionEl(editor, 'a').querySelector('.pc-heading-text')?.textContent).toBe('Context')
  })
})
