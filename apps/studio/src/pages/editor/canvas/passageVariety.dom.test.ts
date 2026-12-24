/** What a paragraph keeps of its Arabic and "Do not check" on the real page (ADR 0257 VD-18), beside
 *  its direction: through typing, Enter, Backspace, a copy, a paste, a foreign paste and Undo. */
import { afterEach, describe, expect, it } from 'vitest'
import { undo } from 'prosemirror-history'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { bodyPointPosition } from './find'
import { canvasPlugins } from './keymap'
import { passageLanguageKey } from './passageLanguage'
import { docToProse, proseToSections } from './sync'
import { handleCanvasPaste, paragraphTransaction, readParagraphState } from './useProseCanvas'

const EGYPTIAN = 'روحنا قريه جنب النيل'
const STANDARD = 'زرنا قرية في الجنوب'
const ENGLISH = 'We went down the river'
const TOLD = { start: 0, end: EGYPTIAN.length, dir: 'rtl' as const, lang: 'arz', unchecked: true as const }

// jsdom has no layout, and Enter scrolls to the caret.
for (const proto of [Element.prototype, Range.prototype]) {
  Object.assign(proto, { getClientRects: () => [], getBoundingClientRect: () => ({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }) })
}

let view: EditorView
afterEach(() => {
  view.destroy()
  document.body.innerHTML = ''
})

function open(body = `${EGYPTIAN}\n\n${STANDARD}`, paragraphDirections: (typeof TOLD)[] = [TOLD]) {
  view = new EditorView(document.body.appendChild(document.createElement('div')), {
    state: EditorState.create({ doc: docToProse({ title: 'T', sections: [{ id: 's', title: 'One', body, paragraphDirections }] }), plugins: canvasPlugins() }),
    handlePaste: (pasteView, event) => handleCanvasPaste(pasteView.state, event),
  })
}
const select = (from: number, to = from) => {
  const at = (offset: number) => bodyPointPosition(view.state.doc, 's', offset)!
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at(from), at(to))))
}
const press = (key: string, keyCode: number) => view.dom.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, keyCode, bubbles: true, cancelable: true }))
const type = (text: string) => view.dispatch(view.state.tr.insertText(text))
const pasteHtml = (html: string, text: string) => {
  const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent
  Object.defineProperty(event, 'clipboardData', { value: { getData: (kind: string) => (kind === 'text/html' ? html : kind.startsWith('text') || kind === 'Text' ? text : '') } })
  view.dom.dispatchEvent(event)
}
const copy = () => {
  const { dom, text } = view.serializeForClipboard(view.state.selection.content())
  return [dom.innerHTML, text] as const
}
/** Each paragraph's own first word, and what is said of it. */
const said = () => {
  const section = proseToSections(view.state.doc).sections[0]!
  return section.paragraphDirections.map(({ start, end, ...settings }) => [section.body.slice(start, end), settings])
}
const { start: _start, end: _end, ...ALL } = TOLD

describe('a paragraph keeps what was said of it', () => {
  it('while it is typed in, and Enter at its end carries it on, as Pages carries a direction', () => {
    open()
    select(EGYPTIAN.length)
    type(' امبارح')
    press('Enter', 13)
    type('ورجعنا')
    expect(said()).toEqual([[`${EGYPTIAN} امبارح`, ALL], ['ورجعنا', ALL]])
  })
  it('on both halves of a paragraph divided in the middle, and on one joined to it from below', () => {
    open()
    select(5)
    press('Enter', 13)
    expect(said().map(([, settings]) => settings)).toEqual([ALL, ALL])
    press('Backspace', 8)
    expect(said()).toEqual([[EGYPTIAN, ALL]])
    // The standard paragraph joined to its end becomes part of it; the other way round, it takes the standard's.
    select(EGYPTIAN.length + 2)
    press('Backspace', 8)
    expect(said()).toEqual([[`${EGYPTIAN}${STANDARD}`, ALL]])
  })
  it('when it is copied: into an empty paragraph with what was said, into other words without', () => {
    open(`${EGYPTIAN}\n\n${STANDARD}`)
    select(0, EGYPTIAN.length)
    const [html, text] = copy()
    // The copy says the language to the program that takes it (HTML's own `lang`).
    expect(html).toContain('lang="arz"')
    select(EGYPTIAN.length + 2 + STANDARD.length)
    press('Enter', 13)
    pasteHtml(html, text)
    expect(said()).toEqual([[EGYPTIAN, ALL], [EGYPTIAN, ALL]])
    select(EGYPTIAN.length + 2)
    pasteHtml(html, text)
    expect(said()).toEqual([[EGYPTIAN, ALL], [EGYPTIAN, ALL]])
  })
  it('when several are pasted, each its own', () => {
    open()
    select(0, EGYPTIAN.length + 2 + STANDARD.length)
    const [html, text] = copy()
    select(EGYPTIAN.length + 2 + STANDARD.length)
    press('Enter', 13)
    pasteHtml(html, text)
    expect(said()).toEqual([[EGYPTIAN, ALL], [EGYPTIAN, ALL]])
    expect(proseToSections(view.state.doc).sections[0]!.body).toBe([EGYPTIAN, STANDARD, EGYPTIAN, STANDARD].join('\n\n'))
  })
  it('and takes nothing said of a paragraph from another program', () => {
    open(STANDARD, [])
    select(STANDARD.length)
    press('Enter', 13)
    pasteHtml('<p dir="rtl" lang="ar-EG" spellcheck="false">واحد</p><p dir="ltr">اثنان</p>', 'واحد\n\nاثنان')
    expect(said()).toEqual([])
    expect(proseToSections(view.state.doc).sections[0]!.body).toBe([STANDARD, 'واحد', 'اثنان'].join('\n\n'))
  })
})

describe('the setting itself', () => {
  it('says which Arabic of the Arabic paragraphs a selection touches, and Do not check of them all', () => {
    const body = `${EGYPTIAN}\n\n${ENGLISH}\n\n${STANDARD}`
    open(body, [])
    select(3, body.length - 3)
    view.dispatch(paragraphTransaction(view.state, { lang: 'arz' })!)
    expect(said()).toEqual([[EGYPTIAN, { lang: 'arz' }], [STANDARD, { lang: 'arz' }]])
    expect(readParagraphState(view.state)).toEqual({ dir: null, lang: 'arz', unchecked: false, arabic: true, available: true })
    expect(paragraphTransaction(view.state, { lang: 'arz' })).toBeNull()
    view.dispatch(paragraphTransaction(view.state, { unchecked: true })!)
    expect(said().map(([words]) => words)).toEqual([EGYPTIAN, ENGLISH, STANDARD])
    // Undo takes them back one at a time.
    undo(view.state, view.dispatch)
    expect(said()).toEqual([[EGYPTIAN, { lang: 'arz' }], [STANDARD, { lang: 'arz' }]])
    undo(view.state, view.dispatch)
    expect(said()).toEqual([])
  })
  it('ticks nothing over paragraphs that differ, and has no Arabic to say on an English one', () => {
    open()
    select(0, EGYPTIAN.length + 5)
    expect(readParagraphState(view.state)).toMatchObject({ dir: null, lang: '', unchecked: false })
    view.destroy()
    open(ENGLISH, [])
    select(2)
    expect(readParagraphState(view.state)).toMatchObject({ arabic: false, available: true })
    expect(paragraphTransaction(view.state, { lang: 'arz' })).toBeNull()
  })
})

describe('what the browser is told', () => {
  // The page keeps saying `ar`, which its Arabic type goes by (`:lang(ar)` does not match `arz`).
  it('to check no spelling in a paragraph in a dialect, or in one not to be checked', () => {
    open()
    const [told, standard] = view.dom.querySelectorAll('p')
    expect([told!.lang, told!.getAttribute('spellcheck')]).toEqual(['ar', 'false'])
    expect(told!.dataset.lang).toBe('arz')
    expect([standard!.lang, standard!.getAttribute('spellcheck')]).toEqual(['ar', null])
    select(3)
    view.dispatch(paragraphTransaction(view.state, { lang: '', unchecked: false })!)
    const now = view.dom.querySelector('p')!
    expect([now.lang, now.getAttribute('spellcheck'), now.dataset.lang]).toEqual(['ar', null, undefined])
    // A script in a dialect says it for every Arabic paragraph that does not say otherwise.
    view.dispatch(view.state.tr.setMeta(passageLanguageKey, { script: 'apc' }))
    expect([...view.dom.querySelectorAll('p')].map((one) => one.getAttribute('spellcheck'))).toEqual(['false', 'false'])
    select(3)
    view.dispatch(paragraphTransaction(view.state, { lang: 'ar' })!)
    expect([...view.dom.querySelectorAll('p')].map((one) => one.getAttribute('spellcheck'))).toEqual([null, 'false'])
  })
})
