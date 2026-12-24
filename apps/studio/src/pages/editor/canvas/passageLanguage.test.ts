/**
 * Each passage on the canvas says which language it is in (ADR 0240 §5), proved on a
 * REAL mounted `EditorView` the way `canvas.dom.test.ts` proves the rest of this folder:
 * the attribute in the DOM is what WCAG 2.2 SC 3.1.2 asks for, and a decoration that
 * never reached the page would pass every test of the set alone.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as KatibCore from '@katib/core'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { expectAxeClean } from '@/testA11y'
import { type CanvasChrome } from './chrome'
import { canvasPlugins } from './keymap'
import { passageLanguageKey, touchedTextblocks, type PassageLanguageSpec } from './passageLanguage'
import { docToProse, type CanvasSectionInput } from './sync'

// How many times the plugin asked core's rule, the real function underneath — the
// idiom `SmoothPage.integration.test.tsx` counts `canvasSignature` with (ADR 0153).
const asked = vi.hoisted(() => ({ calls: 0 }))
vi.mock('@katib/core', async (importOriginal) => {
  const actual = await importOriginal<typeof KatibCore>()
  return {
    ...actual,
    languageOfText: (...args: Parameters<typeof actual.languageOfText>) => {
      asked.calls += 1
      return actual.languageOfText(...args)
    },
  }
})

const ARABIC = 'كان المفاعل غير مستقر بالفعل، والاختبار قد تأجل مرارًا.'
const ENGLISH = 'The reactor was already unstable.'

let view: EditorView | null = null
let savedLang = ''
beforeEach(() => {
  savedLang = document.documentElement.lang
  // The studio's own page: `<html lang="en">` (apps/studio/index.html).
  document.documentElement.lang = 'en'
})
afterEach(() => {
  view?.destroy()
  view = null
  document.body.replaceChildren()
  document.documentElement.lang = savedLang
})

function mount(
  page: { title: string; sections: CanvasSectionInput[] },
  opts: { marker?: string; host?: HTMLElement; chrome?: Partial<CanvasChrome> } = {},
): EditorView {
  const mountEl = document.createElement('div')
  ;(opts.host ?? document.body).append(mountEl)
  if (opts.host && !opts.host.isConnected) document.body.append(opts.host)
  const marker = opts.marker
  const doc = docToProse(page, marker ? { marker: () => marker } : {})
  const chrome: { current: CanvasChrome } | undefined = opts.chrome
    ? {
        current: {
          find: null,
          focus: false,
          sections: new Map<string, never>(),
          handlers: { onAddAfter: () => undefined, onRemove: () => undefined, onPick: () => undefined },
          ...opts.chrome,
        },
      }
    : undefined
  view = new EditorView(mountEl, {
    state: EditorState.create({ doc, plugins: canvasPlugins(chrome) }),
    attributes: { class: 'pc-editor', 'aria-label': 'Manuscript' },
  })
  return view
}

const paragraphs = (editor: EditorView) => [...editor.dom.querySelectorAll<HTMLElement>('p.pc-para')]

/** Type `text` at the end of the paragraph holding `needle`, one transaction. */
function typeAtEndOf(editor: EditorView, needle: string, text: string): void {
  let at = -1
  editor.state.doc.descendants((node, pos) => {
    if (at === -1 && node.type.name === 'paragraph' && node.textContent.includes(needle)) at = pos + node.nodeSize - 1
    return at === -1
  })
  if (at === -1) throw new Error(`no paragraph holds ${needle}`)
  const tr = editor.state.tr.setSelection(TextSelection.create(editor.state.doc, at)).insertText(text)
  editor.dispatch(tr)
}

describe('the canvas marks each passage with its language (ADR 0240 §5)', () => {
  it('draws lang="ar" on an Arabic paragraph under an English page, and nothing on an English one', () => {
    const editor = mount({ title: 'Essay', sections: [{ id: 'a', title: 'Hook', body: `${ARABIC}\n\n${ENGLISH}` }] })
    const [arabic, english] = paragraphs(editor)
    expect(arabic?.getAttribute('lang')).toBe('ar')
    // The direction the schema draws is untouched beside it.
    expect(arabic?.getAttribute('dir')).toBe('auto')
    expect(english?.hasAttribute('lang')).toBe(false)
  })

  it('calls a mixed paragraph by the majority of its letters', () => {
    const editor = mount({
      title: 'Essay',
      sections: [{ id: 'a', title: 'Hook', body: `${ARABIC} RBMK\n\n${ENGLISH} مفاعل` }],
    })
    const [mostlyArabic, mostlyEnglish] = paragraphs(editor)
    expect(mostlyArabic?.getAttribute('lang')).toBe('ar')
    expect(mostlyEnglish?.hasAttribute('lang')).toBe(false)
  })

  it('follows the writing: English typed into an Arabic paragraph flips its lang on that transaction', () => {
    const editor = mount({ title: 'Essay', sections: [{ id: 'a', title: 'Hook', body: 'مرحبا' }] })
    expect(paragraphs(editor)[0]?.getAttribute('lang')).toBe('ar')
    typeAtEndOf(editor, 'مرحبا', ' and then a long English sentence follows it')
    expect(paragraphs(editor)[0]?.hasAttribute('lang')).toBe(false)
    typeAtEndOf(editor, 'follows it', ` ${ARABIC} ${ARABIC}`)
    expect(paragraphs(editor)[0]?.getAttribute('lang')).toBe('ar')
  })

  it('marks a heading’s text and never its <h2> or the role marker beside it', () => {
    const editor = mount({ title: 'Essay', sections: [{ id: 'a', role: 'hook', title: 'المقدمة', body: ENGLISH }] }, { marker: 'HOOK' })
    const heading = editor.dom.querySelector('h2.pc-heading')!
    expect(heading.hasAttribute('lang')).toBe(false)
    expect(heading.querySelector('.pc-marker')?.hasAttribute('lang')).toBe(false)
    // The marker inherits the page's own language: the nearest `lang` is `<html>`'s.
    expect(heading.querySelector('.pc-marker')?.closest('[lang]')).toBe(document.documentElement)
    const text = heading.querySelector('.pc-heading-text')!
    const marked = text.querySelector('[lang]')
    expect(marked?.getAttribute('lang')).toBe('ar')
    expect(marked?.textContent).toBe('المقدمة')
  })

  it('draws no line for the document\'s name, in either language (`titleOffPage.ts`)', () => {
    const arabicTitle = mount({ title: 'لماذا انفجر تشيرنوبل', sections: [{ id: 'a', title: 'Hook', body: ENGLISH }] })
    expect(arabicTitle.dom.querySelector('h1, .pc-title')).toBeNull()
    expect(arabicTitle.dom.textContent).not.toContain('تشيرنوبل')
    arabicTitle.destroy()
    const englishTitle = mount({ title: 'Why Chernobyl exploded', sections: [{ id: 'a', title: 'Hook', body: ENGLISH }] })
    expect(englishTitle.dom.querySelector('h1, .pc-title')).toBeNull()
    expect(englishTitle.dom.textContent).not.toContain('Chernobyl')
  })

  it('keeps the furniture inside a marked passage in the interface’s own language', () => {
    // A delivery marker and a breath mark stand INSIDE the Arabic paragraph, and a
    // promise badge inside the Arabic heading's text: each names itself in English, so
    // each says so rather than inheriting the passage's `ar`.
    const editor = mount(
      { title: 'Essay', sections: [{ id: 'a', title: 'المقدمة', body: ARABIC }] },
      {
        chrome: {
          shots: [{ id: 'row-1', sectionId: 'a', start: 4, end: 11, attached: true, delivery: 'To camera 2' }],
          breathMarks: [{ id: 'b1', sectionId: 'a', position: 3 }],
          promises: [{ sectionId: 'a', setups: 1, payoffs: 0 }],
        },
      },
    )
    const paragraph = paragraphs(editor)[0]!
    expect(paragraph.getAttribute('lang')).toBe('ar')
    for (const selector of ['.ed-delivery-marker', '.ed-breath-marker']) {
      const furniture = paragraph.querySelector(selector)
      expect(furniture, selector).not.toBeNull()
      expect(furniture?.closest('[lang]')?.getAttribute('lang'), selector).toBe('en')
    }
    const badge = editor.dom.querySelector('.pc-heading .pc-promise')
    expect(badge?.closest('[lang]')?.getAttribute('lang')).toBe('en')
    expect(editor.dom.querySelector('.pc-heading-text [lang="ar"]')?.textContent).toBe('المقدمة')
  })

  it('leaves a paragraph with no letters alone', () => {
    const editor = mount({ title: 'Essay', sections: [{ id: 'a', title: 'Hook', body: '00:12 — 1 2 3' }] })
    expect(paragraphs(editor)[0]?.hasAttribute('lang')).toBe(false)
  })

  it('under an Arabic page, marks the English passage instead', () => {
    const host = document.createElement('div')
    host.lang = 'ar'
    document.body.append(host)
    const editor = mount({ title: 'مقال', sections: [{ id: 'a', title: 'مقدمة', body: `${ARABIC}\n\n${ENGLISH}` }] }, { host })
    return Promise.resolve().then(() => {
      // The nearer `[lang]` around the editor wins over `<html lang>`, one rebuild later.
      expect(passageLanguageKey.getState(editor.state)?.inherited).toBe('ar')
      const [arabic, english] = paragraphs(editor)
      expect(arabic?.hasAttribute('lang')).toBe(false)
      expect(english?.getAttribute('lang')).toBe('en')
    })
  })
})

describe('the mark is drawn, never stored (ADR 0240 §5)', () => {
  const PAGE = { title: 'لماذا انفجر تشيرنوبل', sections: [{ id: 'a', title: 'المقدمة', body: `${ARABIC}\n\n${ENGLISH}` }] }

  it('changes nothing in the document, and adds no step', () => {
    const plain = EditorState.create({ doc: docToProse(PAGE) })
    const editor = mount(PAGE)
    expect(editor.state.doc.toJSON()).toEqual(plain.doc.toJSON())
    expect(JSON.stringify(editor.state.doc.toJSON())).not.toMatch(/"lang":"[^"]/)

    // A keystroke makes exactly the step the writer's key made, and no other.
    const tr = editor.state.tr.insertText('!', 2)
    expect(tr.steps).toHaveLength(1)
    editor.dispatch(tr)
    expect(editor.state.doc.toJSON()).toEqual(plain.apply(plain.tr.insertText('!', 2)).doc.toJSON())
  })

  it('never reaches the clipboard', () => {
    const editor = mount(PAGE)
    const { doc } = editor.state
    const slice = doc.slice(0, doc.content.size)
    const { dom, text } = editor.serializeForClipboard(slice)
    expect(dom.innerHTML).toContain('المقدمة')
    expect(dom.querySelector('[lang]')).toBeNull()
    expect(text).not.toContain('lang')
  })

  it('keeps the canvas axe-clean (ADR 0123)', async () => {
    const editor = mount(PAGE, { marker: 'HOOK' })
    await expectAxeClean(editor.dom.parentElement!)
  })
})

describe('typing re-reads only the paragraph it touched (ADR 0153)', () => {
  const LONG = {
    title: 'Essay',
    sections: Array.from({ length: 40 }, (_, s) => ({
      id: `s${s}`,
      title: `Section ${s}`,
      body: Array.from({ length: 10 }, (_, p) => (p % 2 ? ENGLISH : ARABIC)).join('\n\n'),
    })),
  }

  it('asks the rule once per block to open the page, and once per touched block per keystroke', () => {
    asked.calls = 0
    const editor = mount(LONG)
    // Positive control: opening the page read every textblock — the title, 40 headings
    // and 400 paragraphs.
    expect(asked.calls).toBeGreaterThanOrEqual(441)

    asked.calls = 0
    for (const letter of 'words') typeAtEndOf(editor, ENGLISH, letter)
    expect(asked.calls).toBe(5)

    // A caret move is no change to the writing, and re-reads nothing.
    asked.calls = 0
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 3)))
    expect(asked.calls).toBe(0)
  })

  it('a split re-reads the two halves, and the marks stay right on both', () => {
    const editor = mount({ title: 'Essay', sections: [{ id: 'a', title: 'Hook', body: `${ARABIC}\n\n${ENGLISH}` }] })
    let at = -1
    editor.state.doc.descendants((node, pos) => {
      if (at === -1 && node.type.name === 'paragraph') at = pos + 1 + 5
      return at === -1
    })
    const tr = editor.state.tr.split(at)
    expect(touchedTextblocks(tr)).toHaveLength(2)
    editor.dispatch(tr)
    const [first, second, third] = paragraphs(editor)
    expect(first?.getAttribute('lang')).toBe('ar')
    expect(second?.getAttribute('lang')).toBe('ar')
    expect(third?.hasAttribute('lang')).toBe(false)
    // Every mark in the set sits exactly on one block.
    const marks = passageLanguageKey.getState(editor.state)!.set.find()
    expect(marks.map((mark) => (mark.spec as PassageLanguageSpec).passageLanguage)).toEqual(['ar', 'ar'])
  })
})
