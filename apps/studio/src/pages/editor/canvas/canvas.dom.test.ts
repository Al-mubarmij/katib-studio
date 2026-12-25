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
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { redo, undo } from 'prosemirror-history'
import { AllSelection, EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { type StudioDocument, type TextMarkKind } from '@katib/core'
import { chromeSignature, type AnchoredRecordRef, type CanvasChrome } from './chrome'
import { FIND_CURRENT_CLASS, FIND_HIT_CLASS, matchRanges } from './find'
import { FOCUS_LIT_CLASS, FOCUS_ON_CLASS } from './focus'
import { canvasPlugins, canvasRedoDepth, canvasUndoDepth } from './keymap'
import { buildCanvasPatch, planCanvasPatch, type PatchSource } from './patch'
import { attrString } from './schema'
import { LIMIT_REASON_ID } from '@/shared/projectLimit'
import { docToProse, proseToSections, snapshotProse } from './sync'
import { firstBodyPos, nearestWritingPos, placeCaretNear } from './caret'
import {
  canvasChangeMeta,
  createCanvasHistoryHandle,
  focusSectionOn,
  handleCanvasPaste,
  markToggleTransaction,
  paragraphTransaction,
  readActiveMarks,
  readParagraphState,
  readCanvasBodySelection,
  readCanvasSelectionSpan,
  routeNativeHistoryInput,
} from './useProseCanvas'

/**
 * jsdom has no layout engine, so the nodes ProseMirror measures have no `getClientRects`
 * / `getBoundingClientRect`. Anything that measures — `splitBlock`'s `scrollIntoView`,
 * `coordsAtPos` — then throws "not a function" here rather than in a real browser. Hand
 * those calls flat zero-rects for the span of a describe so they are silent no-ops;
 * nothing in these tests reads real geometry. Returns a restore function.
 */
function stubLayoutGeometry(): () => void {
  const ZERO_RECT = {
    x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0, toJSON: () => ({}),
  } as DOMRect
  const NO_RECTS = Object.assign([] as DOMRect[], { item: () => null }) as unknown as DOMRectList
  const protos = [Element.prototype, Range.prototype] as unknown as Record<string, unknown>[]
  const saved = protos.map((proto) => ({
    proto,
    getClientRects: proto.getClientRects,
    getBoundingClientRect: proto.getBoundingClientRect,
  }))
  for (const proto of protos) {
    proto.getClientRects = () => NO_RECTS
    proto.getBoundingClientRect = () => ZERO_RECT
  }
  return () => {
    for (const entry of saved) {
      entry.proto.getClientRects = entry.getClientRects
      entry.proto.getBoundingClientRect = entry.getBoundingClientRect
    }
  }
}

/**
 * A REAL, differentiated rect on one element — for the click-resolution tests, which
 * need `.pc-section` and `.pc-para` boxes to sit at genuinely different vertical
 * positions rather than the flat zero `stubLayoutGeometry` hands out. Patches only the
 * one element, so it never leaks into another test's geometry.
 */
function stubRect(el: Element, rect: { top: number; bottom: number; left?: number; right?: number }): void {
  const left = rect.left ?? 0
  const right = rect.right ?? 300
  const full = {
    x: left, y: rect.top, top: rect.top, left, right, bottom: rect.bottom,
    width: right - left, height: rect.bottom - rect.top, toJSON: () => ({}),
  } as DOMRect
  Object.defineProperty(el, 'getBoundingClientRect', { configurable: true, value: () => full })
}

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

interface NativeHistoryCommands {
  undo: () => void
  redo: () => void
}

function mount(
  chrome: CanvasChrome,
  nativeHistory?: NativeHistoryCommands,
  onPaste?: (sectionId: string, text: string) => void,
): { view: EditorView; box: { current: CanvasChrome } } {
  const box = { current: chrome }
  const mountEl = document.createElement('div')
  document.body.append(mountEl)
  const editor = new EditorView(mountEl, {
    state: EditorState.create({ doc: docToProse(PAGE), plugins: canvasPlugins(box) }),
    attributes: { class: 'pc-editor' },
    handleDOMEvents: nativeHistory
      ? {
          beforeinput: (_view, event) =>
            routeNativeHistoryInput(event, nativeHistory.undo, nativeHistory.redo),
        }
      : undefined,
    handlePaste: (view, event) => handleCanvasPaste(view.state, event, onPaste),
  })
  view = editor
  return { view: editor, box }
}

/** A clipboard event with just the standards surface used by ProseMirror and the gate. */
function clipboardEvent(text: string): ClipboardEvent {
  const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent
  Object.defineProperty(event, 'clipboardData', {
    value: {
      getData: (type: string) => (type === 'text/plain' || type === 'Text' ? text : ''),
    },
  })
  return event
}

const onAddAfter = vi.fn()
const onRemove = vi.fn()
const onPick = vi.fn()
const handlers = { onAddAfter, onRemove, onPick }

const chromeWith = (over: Partial<CanvasChrome> = {}): CanvasChrome => ({
  find: null,
  focus: false,
  sections: new Map([
    ['a', { label: 'Hook', reel: true, takes: 3, sources: [], offLane: false }],
    ['b', { label: 'Turn', reel: false, takes: 0, sources: [], offLane: false }],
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

  it('shows the Short mark and the takes count only where they are true', () => {
    const { view: editor } = mount(chromeWith())
    const first = editor.dom.querySelector('[data-section-id="a"]')
    const second = editor.dom.querySelector('[data-section-id="b"]')
    // The chip's CLASS keeps the `reel` id; its WORD is "Short" (ADR 0030).
    expect(first?.querySelector('.ed-reel-chip')?.textContent).toBe('Short')
    expect(first?.querySelector('.ed-takes-chip')?.textContent).toBe('3 takes')
    expect(second?.querySelector('.ed-reel-chip')).toBeNull()
    expect(second?.querySelector('.ed-takes-chip')).toBeNull()
  })

  it('shows linked source count and titles, and selects the section when clicked', () => {
    const { view: editor } = mount(
      chromeWith({
        sections: new Map([
          [
            'a',
            {
              label: 'Hook',
              reel: false,
              takes: 0,
              sources: ['Interview notes', 'Untitled material'],
              offLane: false,
            },
          ],
        ]),
      }),
    )
    const source = editor.dom.querySelector<HTMLButtonElement>('.ed-source-chip')
    expect(source?.textContent).toBe('2 sources')
    expect(source?.getAttribute('aria-label')).toBe(
      'Hook is linked to 2 sources: Interview notes, Untitled material',
    )
    source?.click()
    expect(onPick).toHaveBeenCalledWith('a')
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

  it('keeps a commenter’s marks, and greys add, remove and the breath mark (ADR 0236 §1.8)', () => {
    onAddAfter.mockClear()
    onRemove.mockClear()
    const { view: editor } = mount(
      chromeWith({
        sections: new Map([['a', { label: 'Hook', reel: true, takes: 0, sources: [], offLane: false, canChange: false }]]),
        breathMarks: [{ id: 'breath', sectionId: 'a', position: 2 }],
      }),
    )
    const first = editor.dom.querySelector('[data-section-id="a"]')
    expect(first?.querySelector('.ed-reel-chip')?.textContent).toBe('Short')
    const tools = [...first!.querySelectorAll<HTMLElement>('.ed-section-tool')]
    expect(tools).toHaveLength(2)
    for (const tool of tools) {
      expect(tool.getAttribute('aria-disabled')).toBe('true')
      expect(tool.getAttribute('aria-describedby')).toBe(LIMIT_REASON_ID)
      tool.click()
    }
    expect(onAddAfter).not.toHaveBeenCalled()
    expect(onRemove).not.toHaveBeenCalled()
    const breath = first!.querySelector('.ed-breath-marker')!
    expect(breath.getAttribute('aria-label')).toBe('Breath mark')
    expect(breath.getAttribute('aria-disabled')).toBe('true')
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
          ['a', { label: 'Hook', reel: false, takes: 0, sources: [], offLane: false }],
          ['b', { label: 'Turn', reel: false, takes: 0, sources: [], offLane: true }],
        ]),
      }),
    )
    expect(editor.dom.querySelector('[data-section-id="a"]')?.className).not.toContain('is-off-lane')
    expect(editor.dom.querySelector('[data-section-id="b"]')?.className).toContain('is-off-lane')
  })
})

/**
 * THE MARKS LADDER, on the page (N1).
 *
 * One voice per anchored kind is a stylesheet question (`marks.css`, and
 * `marks.priority.test.ts` guards its order). What this covers is the half that lives in
 * code: all three kinds actually reach the page, the third one finally among them, and
 * View ▸ Marks hides exactly the kind it names and nothing else.
 */
describe('the marks the canvas draws', () => {
  const ANCHORS = {
    comments: [{ id: 'c1', sectionId: 'a', start: 2, end: 6, state: 'open' as const, attached: true }],
    passageLinks: [{ id: 'l1', sectionId: 'a', start: 0, end: 1, attached: true }],
    screenNotes: [{ id: 'n1', sectionId: 'b', start: 0, end: 5, attached: true }],
    shots: [{ id: 's1', sectionId: 'a', start: 7, end: 11, attached: true }],
  }

  it('draws a comment, a source link, a screen-note anchor AND a shot passage', () => {
    const { view: editor } = mount(chromeWith(ANCHORS))
    expect(editor.dom.querySelector('.pc-comment')).not.toBeNull()
    expect(editor.dom.querySelector('.pc-source-passage')).not.toBeNull()
    // The one that drew NOTHING before N1, though its record has always existed.
    expect(editor.dom.querySelector('.pc-screen-note')).not.toBeNull()
    // …and the one that drew nothing until ADR 0054, though ADR 0025's addendum had
    // already named the gap (B9(1)).
    expect(editor.dom.querySelector('.pc-shot-passage')).not.toBeNull()
  })

  it('draws nothing for a DETACHED anchor of any kind — it has no range left', () => {
    const { view: editor } = mount(
      chromeWith({
        comments: [{ ...ANCHORS.comments[0]!, attached: false }],
        passageLinks: [{ ...ANCHORS.passageLinks[0]!, attached: false }],
        screenNotes: [{ ...ANCHORS.screenNotes[0]!, attached: false }],
        shots: [{ ...ANCHORS.shots[0]!, attached: false }],
      }),
    )
    expect(editor.dom.querySelector('.pc-comment')).toBeNull()
    expect(editor.dom.querySelector('.pc-source-passage')).toBeNull()
    expect(editor.dom.querySelector('.pc-screen-note')).toBeNull()
    expect(editor.dom.querySelector('.pc-shot-passage')).toBeNull()
  })

  it('hides exactly the kind View ▸ Marks names, and leaves the others drawn', () => {
    const { view: editor, box } = mount(
      chromeWith({ ...ANCHORS, marks: { comments: false, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true } }),
    )
    expect(editor.dom.querySelector('.pc-comment')).toBeNull()
    expect(editor.dom.querySelector('.pc-source-passage')).not.toBeNull()
    expect(editor.dom.querySelector('.pc-screen-note')).not.toBeNull()
    expect(editor.dom.querySelector('.pc-shot-passage')).not.toBeNull()

    box.current = { ...box.current, marks: { comments: true, sourceLinks: false, screenNotes: false, shotPassages: false, doNotTranslate: false } }
    editor.dispatch(editor.state.tr)
    expect(editor.dom.querySelector('.pc-comment')).not.toBeNull()
    expect(editor.dom.querySelector('.pc-source-passage')).toBeNull()
    expect(editor.dom.querySelector('.pc-screen-note')).toBeNull()
    expect(editor.dom.querySelector('.pc-shot-passage')).toBeNull()
  })

  it('takes a change of what is SHOWN as a change worth redrawing', () => {
    const shown = chromeWith({ ...ANCHORS })
    const hidden = chromeWith({ ...ANCHORS, marks: { comments: false, sourceLinks: false, screenNotes: false, shotPassages: false, doNotTranslate: false } })
    expect(chromeSignature(shown)).not.toBe(chromeSignature(hidden))
  })

  /**
   * THE DELIVERY MARKER, per marked passage (`FR-U264`, ADR 0058). It rode the section
   * heading while delivery was per-section; now one marker stands at each shot row's
   * own anchor — placed from the SAME resolution the dashed underline draws from
   * (`matchRanges`), so marker and underline can never disagree about where a passage is.
   */
  it('stands one delivery marker at each marked passage that has one — not one per section', () => {
    const { view: editor } = mount(
      chromeWith({
        shots: [
          { id: 's1', sectionId: 'a', start: 7, end: 11, attached: true, delivery: 'To camera 2' },
          { id: 's2', sectionId: 'a', start: 16, end: 20, attached: true, delivery: 'Voice-over' },
          // A row with no delivery draws no marker — the underline still marks its range.
          { id: 's3', sectionId: 'b', start: 0, end: 5, attached: true },
        ],
      }),
    )
    const markers = [...editor.dom.querySelectorAll<HTMLElement>('.ed-delivery-marker')]
    expect(markers.map((el) => el.textContent)).toEqual(['To camera 2', 'Voice-over'])
    // Both stand INSIDE section a's own writing, at their passages — section b has none.
    for (const marker of markers) {
      expect(marker.closest('[data-section-id]')?.getAttribute('data-section-id')).toBe('a')
      expect(marker.closest('.pc-para')).not.toBeNull()
    }
    expect(editor.dom.querySelector('[data-section-id="b"] .ed-delivery-marker')).toBeNull()
  })

  /**
   * The marker carries a `dir` of its own, so an English mark standing at the start of
   * an Arabic passage cannot decide that paragraph's direction (owner report,
   * 2026-09-03). The canvas draws every paragraph `dir="auto"` (`schema.ts`), which
   * reads the first strong character in the paragraph's own text, and this widget is
   * inserted at the passage's START — so without a `dir` the mark WAS that character.
   *
   * jsdom has no bidi resolution and no layout, so this file can only prove the
   * ATTRIBUTE is there (HANDOFF constraint 7). That the attribute actually holds the
   * line is proven in a real browser by `e2e/rtl.spec.ts`, and was measured in Chromium
   * on 2026-09-03 against unmarked Arabic and English controls, both directions.
   */
  it('every delivery marker carries its own dir, whatever language its mark is in', () => {
    const { view: editor } = mount(
      chromeWith({
        shots: [
          { id: 's1', sectionId: 'a', start: 7, end: 11, attached: true, delivery: 'To camera 2' },
          { id: 's2', sectionId: 'a', start: 16, end: 20, attached: true, delivery: 'إلى الكاميرا 2' },
        ],
      }),
    )
    const markers = [...editor.dom.querySelectorAll<HTMLElement>('.ed-delivery-marker')]
    expect(markers).toHaveLength(2)
    // `auto`, not `ltr`: a delivery mark is pack DATA with a full Arabic catalogue
    // (`deliverablesVocab.ts`), so the mark reads in its own direction while the
    // paragraph keeps the writer's. The promise and Held Beat badges take `ltr` because
    // their words are hardcoded English.
    for (const marker of markers) expect(marker.getAttribute('dir')).toBe('auto')
  })

  it('a DETACHED row draws no marker — no range, no line to stand at', () => {
    const { view: editor } = mount(
      chromeWith({
        shots: [{ id: 's1', sectionId: 'a', start: 7, end: 11, attached: false, delivery: 'To camera 2' }],
      }),
    )
    expect(editor.dom.querySelector('.ed-delivery-marker')).toBeNull()
  })

  it('takes the marker press to its ROW — and never moves the caret', () => {
    const opened: string[] = []
    const { view: editor } = mount(
      chromeWith({
        handlers: { ...handlers, onOpenDelivery: (rowId) => opened.push(rowId) },
        shots: [{ id: 'row-9', sectionId: 'a', start: 7, end: 11, attached: true, delivery: 'To camera 2' }],
      }),
    )
    const marker = editor.dom.querySelector<HTMLElement>('.ed-delivery-marker')
    expect(marker).not.toBeNull()
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    marker?.dispatchEvent(event)
    expect(opened).toEqual(['row-9'])
    // Prevented, so reaching for the marker cannot throw the caret out of a sentence.
    expect(event.defaultPrevented).toBe(true)
  })

  it('a row’s delivery rides the redraw fingerprint, so changing the mark redraws it', () => {
    const before = chromeWith({ shots: [{ id: 's1', sectionId: 'a', start: 7, end: 11, attached: true, delivery: 'To camera 2' }] })
    const after = chromeWith({ shots: [{ id: 's1', sectionId: 'a', start: 7, end: 11, attached: true, delivery: 'Voice-over' }] })
    expect(chromeSignature(before)).not.toBe(chromeSignature(after))
  })

  /**
   * THE INLINE PRONUNCIATION GUIDE (ADR 0073) — a widget standing AFTER the anchored word,
   * built like the delivery marker (furniture beside the writing, never an underline rung).
   * "a hook line" — "hook" is offsets 2–6 of section a's first paragraph.
   */
  it('stands a pronunciation guide after each anchored word that has a respelling', () => {
    const { view: editor } = mount(
      chromeWith({
        pronunciation: [
          { id: 'p1', sectionId: 'a', start: 2, end: 6, attached: true, respelling: 'HUUK', variant: 'US' },
          // No respelling yet → nothing to show, so no widget.
          { id: 'p2', sectionId: 'a', start: 20, end: 24, attached: true, respelling: '' },
        ],
      }),
    )
    const guides = [...editor.dom.querySelectorAll<HTMLElement>('.ed-pronunciation-marker')]
    expect(guides.map((el) => el.textContent)).toEqual(['(HUUK)'])
    expect(guides[0]?.closest('[data-section-id]')?.getAttribute('data-section-id')).toBe('a')
    // The variety rides the tooltip, never the spoken line.
    expect(guides[0]?.getAttribute('aria-label')).toContain('[US]')
  })

  it('a DETACHED pronunciation anchor draws no guide — no range to stand at', () => {
    const { view: editor } = mount(
      chromeWith({
        pronunciation: [{ id: 'p1', sectionId: 'a', start: 2, end: 6, attached: false, respelling: 'HUUK' }],
      }),
    )
    expect(editor.dom.querySelector('.ed-pronunciation-marker')).toBeNull()
  })

  it('takes the guide press to its TERM — and never moves the caret', () => {
    const opened: string[] = []
    const { view: editor } = mount(
      chromeWith({
        handlers: { ...handlers, onOpenPronunciation: (termId) => opened.push(termId) },
        pronunciation: [{ id: 'term-7', sectionId: 'a', start: 2, end: 6, attached: true, respelling: 'HUUK' }],
      }),
    )
    const guide = editor.dom.querySelector<HTMLElement>('.ed-pronunciation-marker')
    expect(guide).not.toBeNull()
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    guide?.dispatchEvent(event)
    expect(opened).toEqual(['term-7'])
    expect(event.defaultPrevented).toBe(true)
  })

  it('a guide’s respelling and variant ride the redraw fingerprint', () => {
    const before = chromeWith({ pronunciation: [{ id: 'p1', sectionId: 'a', start: 2, end: 6, attached: true, respelling: 'HUUK' }] })
    const afterRespelling = chromeWith({ pronunciation: [{ id: 'p1', sectionId: 'a', start: 2, end: 6, attached: true, respelling: 'HOOK' }] })
    const afterVariant = chromeWith({ pronunciation: [{ id: 'p1', sectionId: 'a', start: 2, end: 6, attached: true, respelling: 'HUUK', variant: 'UK' }] })
    expect(chromeSignature(before)).not.toBe(chromeSignature(afterRespelling))
    expect(chromeSignature(before)).not.toBe(chromeSignature(afterVariant))
  })

  it('takes the marker press to the section it names, and never moves the caret', () => {
    const seen: string[] = []
    const box = { current: chromeWith({ handlers: { ...handlers, onEditRole: (id) => seen.push(id) } }) }
    const mountEl = document.createElement('div')
    document.body.append(mountEl)
    const editor = new EditorView(mountEl, {
      state: EditorState.create({
        // A role whose label differs from the title, so the marker earns its place.
        doc: docToProse(PAGE, { marker: (section) => (section.title === 'Turn' ? 'PAYOFF BEAT' : '') }),
        plugins: canvasPlugins(box),
      }),
      attributes: { class: 'pc-editor' },
    })
    view = editor
    const marker = editor.dom.querySelector('[data-section-id="b"] .pc-marker')
    expect(marker).not.toBeNull()
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    marker?.dispatchEvent(event)
    expect(seen).toEqual(['b'])
    // Prevented, so reaching for the marker cannot throw the caret out of a sentence.
    expect(event.defaultPrevented).toBe(true)
  })

  /**
   * THE PROMISE BADGE (ADR 0133 addendum; owner register issue 6, second half) — the
   * word Setup / Payoff standing in a marked section's heading. A widget at the
   * heading's CONTENT START, so it renders inside `.pc-heading-text` — in the heading
   * line beside the role marker's own home — which is exactly what the placement test
   * below pins.
   */
  it('shows Setup on a setup section, both words on a section that also pays off, and no counts', () => {
    const { view: editor } = mount(
      chromeWith({
        promises: [
          // Two setups still print the ONE word — the badge states a plain fact, never
          // a number or a score (ADR 0004).
          { sectionId: 'a', setups: 2, payoffs: 0 },
          { sectionId: 'b', setups: 1, payoffs: 1 },
        ],
      }),
    )
    const words = (sectionId: string) =>
      [...editor.dom.querySelectorAll<HTMLElement>(`[data-section-id="${sectionId}"] .pc-promise`)].map(
        (el) => el.textContent,
      )
    expect(words('a')).toEqual(['Setup'])
    expect(words('b')).toEqual(['Setup', 'Payoff'])
    // The placement itself: inside the heading line, in the heading's own text span.
    const badge = editor.dom.querySelector('[data-section-id="a"] .pc-promise')
    expect(badge?.closest('.pc-heading')).not.toBeNull()
    expect(badge?.parentElement?.classList.contains('pc-heading-text')).toBe(true)
  })

  it('a section with no promise mark shows no badge — and a new mark draws one', () => {
    const { view: editor, box } = mount(
      chromeWith({ promises: [{ sectionId: 'a', setups: 0, payoffs: 0 }] }),
    )
    expect(editor.dom.querySelector('.pc-promise')).toBeNull()
    box.current = { ...box.current, promises: [{ sectionId: 'a', setups: 1, payoffs: 0 }] }
    editor.dispatch(editor.state.tr)
    expect(editor.dom.querySelector('[data-section-id="a"] .pc-promise')?.textContent).toBe('Setup')
  })

  it('takes the badge press to its SECTION — and never moves the caret', () => {
    const opened: string[] = []
    const { view: editor } = mount(
      chromeWith({
        handlers: { ...handlers, onOpenPromises: (sectionId) => opened.push(sectionId) },
        promises: [{ sectionId: 'b', setups: 0, payoffs: 1 }],
      }),
    )
    const badge = editor.dom.querySelector<HTMLElement>('.pc-promise')
    expect(badge).not.toBeNull()
    // The plain accessible name the a11y gate holds the button to.
    expect(badge?.getAttribute('aria-label')).toBe('Payoff — open the Promises card')
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    badge?.dispatchEvent(event)
    expect(opened).toEqual(['b'])
    // Prevented, so reaching for the badge cannot throw the caret out of a sentence.
    expect(event.defaultPrevented).toBe(true)
  })

  it('the per-section promise counts ride the redraw fingerprint', () => {
    const before = chromeWith({ promises: [{ sectionId: 'a', setups: 1, payoffs: 0 }] })
    const afterSetup = chromeWith({ promises: [{ sectionId: 'a', setups: 2, payoffs: 0 }] })
    const afterPayoff = chromeWith({ promises: [{ sectionId: 'a', setups: 1, payoffs: 1 }] })
    expect(chromeSignature(before)).not.toBe(chromeSignature(afterSetup))
    expect(chromeSignature(before)).not.toBe(chromeSignature(afterPayoff))
  })

  /**
   * THE HELD BEAT BADGE (register row 49; extends the `.pc-marker`/`.pc-promise`
   * family the same way the promise badge above does) — a section holding one or more
   * Held Beats says so on its own heading, count-bearing because a section can hold
   * several beats in an order (unlike Promise's binary Setup/Payoff). Widget placement
   * mirrors the promise badge exactly (heading content start, `offset + 2`).
   */
  it('shows a count-bearing Held Beat badge, singular for one and counted for several', () => {
    const { view: editor } = mount(
      chromeWith({
        heldBeats: [
          { sectionId: 'a', count: 1 },
          { sectionId: 'b', count: 2 },
        ],
      }),
    )
    const badge = (sectionId: string) =>
      editor.dom.querySelector<HTMLElement>(`[data-section-id="${sectionId}"] .pc-held-beat`)
    expect(badge('a')?.textContent).toBe('Held Beat')
    expect(badge('b')?.textContent).toBe('Held Beats · 2')
    // The placement itself: inside the heading line, in the heading's own text span —
    // the same spot the promise badge stands, so the two read as one family.
    expect(badge('a')?.closest('.pc-heading')).not.toBeNull()
    expect(badge('a')?.parentElement?.classList.contains('pc-heading-text')).toBe(true)
  })

  it('a section with no Held Beats shows no badge — and one appears once a beat is added, disappears once the last is removed', () => {
    const { view: editor, box } = mount(chromeWith({ heldBeats: [{ sectionId: 'a', count: 0 }] }))
    expect(editor.dom.querySelector('.pc-held-beat')).toBeNull()

    box.current = { ...box.current, heldBeats: [{ sectionId: 'a', count: 1 }] }
    editor.dispatch(editor.state.tr)
    expect(editor.dom.querySelector('[data-section-id="a"] .pc-held-beat')?.textContent).toBe(
      'Held Beat',
    )

    box.current = { ...box.current, heldBeats: [{ sectionId: 'a', count: 0 }] }
    editor.dispatch(editor.state.tr)
    expect(editor.dom.querySelector('.pc-held-beat')).toBeNull()
  })

  it('takes the badge press to its SECTION, opening the Held Beats card — and never moves the caret', () => {
    const opened: string[] = []
    const { view: editor } = mount(
      chromeWith({
        handlers: { ...handlers, onOpenHeldBeats: (sectionId) => opened.push(sectionId) },
        heldBeats: [{ sectionId: 'b', count: 3 }],
      }),
    )
    const badge = editor.dom.querySelector<HTMLElement>('.pc-held-beat')
    expect(badge).not.toBeNull()
    // The plain accessible name the a11y gate holds the button to.
    expect(badge?.getAttribute('aria-label')).toBe('Held Beats · 3 — open the Held Beats card')
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    badge?.dispatchEvent(event)
    expect(opened).toEqual(['b'])
    // Prevented, so reaching for the badge cannot throw the caret out of a sentence.
    expect(event.defaultPrevented).toBe(true)
  })

  it('the per-section Held Beat counts ride the redraw fingerprint', () => {
    const before = chromeWith({ heldBeats: [{ sectionId: 'a', count: 1 }] })
    const after = chromeWith({ heldBeats: [{ sectionId: 'a', count: 2 }] })
    expect(chromeSignature(before)).not.toBe(chromeSignature(after))
  })

  /**
   * A Cmd/Ctrl+CLICK ON A MARKED RANGE reports the records under it (ADR 0139,
   * reversing ADR 0054's plain-click half: marked words are writing first, and the
   * record opens behind the LINK convention — Word's Ctrl+Click-to-follow, VS Code's
   * Ctrl/Cmd+Click go-to-definition). jsdom cannot drive ProseMirror's real mouse
   * pipeline, so these call the plugin's own `handleClick` prop with an
   * engine-resolved position — the handler level, which is exactly what the pipeline
   * would call. The pure resolution (`anchoredRecordsAt`) is covered beside it in
   * `rangeComments.test.ts`.
   */
  it('reports the record behind a Cmd/Ctrl-clicked mark, lands the caret and claims the chord', () => {
    const opened: { records: readonly AnchoredRecordRef[]; at: { x: number; y: number } }[] = []
    const { view: editor } = mount(
      chromeWith({
        ...ANCHORS,
        onOpenAnchoredRecords: (records, at) => opened.push({ records, at }),
      }),
    )
    const inComment = matchRanges(editor.state.doc, { sectionId: 'a', field: 'body', start: 2, end: 6 })[0]!
    // Cmd on a Mac — and Ctrl, the same chord's Windows/Linux half, must work too.
    const meta = new MouseEvent('click', { clientX: 12, clientY: 30, metaKey: true })
    const claimed = editor.someProp('handleClick', (f) => f(editor, inComment.from + 1, meta))
    // Claimed (CX-1): the same chord is ProseMirror's own select-the-node modifier, and
    // left unclaimed it goes on to select the whole paragraph, so the caret never lands
    // (ADR 0139). The handler lands the caret where the click resolved and claims it.
    expect(claimed).toBe(true)
    expect(editor.state.selection.empty).toBe(true)
    expect(editor.state.selection.head).toBe(inComment.from + 1)
    expect(opened).toEqual([{ records: [{ kind: 'comment', id: 'c1' }], at: { x: 12, y: 30 } }])
    editor.someProp('handleClick', (f) => f(editor, inComment.from + 1, new MouseEvent('click', { ctrlKey: true })))
    expect(opened).toHaveLength(2)
    // A chorded press on unmarked words reports nothing at all, and stays the engine's.
    const inPlainText = matchRanges(editor.state.doc, { sectionId: 'b', field: 'body', start: 6, end: 10 })[0]!
    expect(editor.someProp('handleClick', (f) => f(editor, inPlainText.from + 1, meta))).toBeFalsy()
    expect(opened).toHaveLength(2)
  })

  it('a PLAIN click on a marked range opens nothing — the caret is the whole answer', () => {
    // The exact reversal ADR 0139 records: before it, this plain click opened the
    // record; now marked words take an ordinary editing click like any other text.
    const opened: (readonly AnchoredRecordRef[])[] = []
    const { view: editor } = mount(
      chromeWith({ ...ANCHORS, onOpenAnchoredRecords: (records) => opened.push(records) }),
    )
    const inComment = matchRanges(editor.state.doc, { sectionId: 'a', field: 'body', start: 2, end: 6 })[0]!
    const claimed = editor.someProp('handleClick', (f) => f(editor, inComment.from + 1, new MouseEvent('click', { clientX: 12, clientY: 30 })))
    expect(claimed).toBeFalsy()
    expect(opened).toHaveLength(0)
  })

  it('reports EVERY record where marks stack, and none where a kind is hidden', () => {
    const opened: (readonly AnchoredRecordRef[])[] = []
    const stacked = {
      ...ANCHORS,
      // A shot passage over the SAME words as the comment — the stacked case.
      shots: [{ id: 's1', sectionId: 'a', start: 2, end: 6, attached: true }],
    }
    const { view: editor, box } = mount(
      chromeWith({ ...stacked, onOpenAnchoredRecords: (records) => opened.push(records) }),
    )
    const inBoth = matchRanges(editor.state.doc, { sectionId: 'a', field: 'body', start: 2, end: 6 })[0]!
    const event = new MouseEvent('click', { clientX: 0, clientY: 0, metaKey: true })
    editor.someProp('handleClick', (f) => f(editor, inBoth.from + 1, event))
    expect(opened[0]).toEqual([
      { kind: 'comment', id: 'c1' },
      { kind: 'shotRow', id: 's1' },
    ])
    // Hide comments (View ▸ Marks) and the same click sees only the shot passage: a
    // mark that is not drawn is not a click target either.
    box.current = { ...box.current, marks: { comments: false, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true } }
    editor.dispatch(editor.state.tr)
    editor.someProp('handleClick', (f) => f(editor, inBoth.from + 1, event))
    expect(opened[1]).toEqual([{ kind: 'shotRow', id: 's1' }])
  })

  it('leaves Shift, Alt and other buttons to the engine — extend-selection stays extend-selection', () => {
    const opened: (readonly AnchoredRecordRef[])[] = []
    const { view: editor } = mount(
      chromeWith({ ...ANCHORS, onOpenAnchoredRecords: (records) => opened.push(records) }),
    )
    const inComment = matchRanges(editor.state.doc, { sectionId: 'a', field: 'body', start: 2, end: 6 })[0]!
    // Shift refuses even WITH the chord held: Shift+click already extends the
    // selection (Pages' own documented meaning), and the chord must not collide.
    for (const init of [{ shiftKey: true }, { altKey: true }, { shiftKey: true, metaKey: true }, { altKey: true, ctrlKey: true }, { button: 1, metaKey: true }]) {
      editor.someProp('handleClick', (f) => f(editor, inComment.from + 1, new MouseEvent('click', init)))
    }
    expect(opened).toHaveLength(0)
  })

  it('every drawn mark wears the modifier hint as its native tooltip (ADR 0139)', () => {
    // Discoverability once plain click no longer opens: Word's own paired cue — the
    // standing tint plus a hover tooltip naming the chord, in the platform's own
    // spelling (the corpus's exact pair; which one renders depends on the host UA).
    const { view: editor } = mount(chromeWith(ANCHORS))
    const mark = editor.dom.querySelector('.pc-comment')
    expect(['⌘-click to open', 'Ctrl+click to open']).toContain(mark?.getAttribute('title'))
  })
})

/**
 * ONE undo, walked end to end on a real page (ADR 0014 stage 3).
 *
 * The pieces are tested apart from each other elsewhere — the routing rule in
 * `undoRoute.test.ts`, the patch in `patch.test.ts`. This is the one place they are put
 * together the way the writer meets them: type something, have the studio change the
 * page underneath (a take swapped in), then press ⌘Z and see the moves come back in the
 * order they were made.
 */
describe('typing, an outside change, and ⌘Z', () => {
  /** Where a section's first line ends — where a writer typing there would be. */
  function endOfFirstLine(editor: EditorView, id: string): number {
    let at = -1
    editor.state.doc.forEach((node, offset) => {
      if (at < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
        at = offset + 1 + node.child(0).nodeSize + 1 + node.child(1).content.size
      }
    })
    if (at < 0) throw new Error(`no section ${id}`)
    return at
  }

  const bodyOf = (editor: EditorView, id: string): string =>
    proseToSections(editor.state.doc).sections.find((s) => s.id === id)?.body ?? ''

  /** Put the selection at the start of an editable DOM node. */
  function selectNodeStart(editor: EditorView, selector: string): number {
    const node = editor.dom.querySelector(selector)
    if (!node) throw new Error(`no ${selector}`)
    const pos = editor.posAtDOM(node, 0)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.near(editor.state.doc.resolve(pos), 1)))
    return editor.state.selection.from
  }

  const withSwap = (hook: string, turn: string): PatchSource => ({
    title: PAGE.title,
    sections: [
      { id: 'a', title: 'Hook', body: hook },
      { id: 'b', title: 'Turn', body: turn },
    ],
  })

  it('does not claim the chord itself — ⌘Z belongs to the studio now', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(editor.state.tr.insertText(' more', endOfFirstLine(editor, 'a')))
    expect(canvasUndoDepth(editor.state)).toBe(1)

    editor.dom.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'z', metaKey: true, bubbles: true, cancelable: true }),
    )

    // Nothing happened here: the app's command registry runs undo, and it decides which
    // of the two ledgers the writer's last move is in.
    expect(canvasUndoDepth(editor.state)).toBe(1)
    expect(bodyOf(editor, 'a')).toContain('more')
  })

  it('observes one exact body paste and leaves normal ProseMirror insertion in charge', () => {
    const captured = vi.fn<(sectionId: string, text: string) => void>()
    const { view: editor } = mount(chromeWith(), undefined, captured)
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, endOfFirstLine(editor, 'a'))),
    )
    const text = 'Rainfall fell by a third across the delta'

    // The gate itself neither claims nor prevents the event.
    const observedOnly = clipboardEvent(text)
    expect(handleCanvasPaste(editor.state, observedOnly, captured)).toBe(false)
    expect(observedOnly.defaultPrevented).toBe(false)
    expect(captured).toHaveBeenCalledOnce()
    expect(captured).toHaveBeenCalledWith('a', text)

    // Through the actual EditorView prop, ProseMirror sees false, performs its ordinary
    // paste, and is the layer that eventually prevents the browser's duplicate insert.
    captured.mockClear()
    const actualPaste = clipboardEvent(text)
    editor.dom.dispatchEvent(actualPaste)
    expect(captured).toHaveBeenCalledOnce()
    expect(captured).toHaveBeenCalledWith('a', text)
    expect(bodyOf(editor, 'a')).toContain(text)
    expect(actualPaste.defaultPrevented).toBe(true)
  })

  it('does not attribute empty, title, heading, or cross-section paste selections', () => {
    const captured = vi.fn<(sectionId: string, text: string) => void>()
    const { view: editor } = mount(chromeWith())
    const text = 'Rainfall fell by a third across the delta'
    const observe = (value: string) => {
      const event = clipboardEvent(value)
      expect(handleCanvasPaste(editor.state, event, captured)).toBe(false)
      expect(event.defaultPrevented).toBe(false)
    }

    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, endOfFirstLine(editor, 'a'))),
    )
    observe('')

    // A caret put in the document's name stands at the first heading instead: the page
    // draws no line for the name (`titleOffPage.ts`).
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1)))
    expect(editor.state.selection.$from.parent.type.name).toBe('heading')
    observe(text)
    selectNodeStart(editor, '[data-section-id="a"] .pc-heading-text')
    observe(text)

    const from = selectNodeStart(editor, '[data-section-id="a"] .pc-para')
    const to = selectNodeStart(editor, '[data-section-id="b"] .pc-para')
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, from, to)))
    observe(text)

    expect(captured).not.toHaveBeenCalled()
  })

  it('identifies undo and redo transactions without mistaking new input for navigation', () => {
    const { view: editor } = mount(chromeWith())
    const typing = editor.state.tr.insertText(' more', endOfFirstLine(editor, 'a'))
    expect(canvasChangeMeta(typing)).toEqual({ historyNavigation: false })
    editor.dispatch(typing)

    let undoWasNavigation = false
    expect(
      undo(editor.state, (tr) => {
        undoWasNavigation = canvasChangeMeta(tr).historyNavigation
        editor.dispatch(tr)
      }),
    ).toBe(true)
    expect(undoWasNavigation).toBe(true)

    let redoWasNavigation = false
    expect(
      redo(editor.state, (tr) => {
        redoWasNavigation = canvasChangeMeta(tr).historyNavigation
        editor.dispatch(tr)
      }),
    ).toBe(true)
    expect(redoWasNavigation).toBe(true)
  })

  it('closes the typing group at a provider-owned branch boundary', () => {
    const { view: editor } = mount(chromeWith())
    const canvasHistory = createCanvasHistoryHandle({ current: editor }, { current: 0 }, { current: 0 }, () => false)
    editor.dispatch(editor.state.tr.insertText(' A', endOfFirstLine(editor, 'a')))
    expect(canvasUndoDepth(editor.state)).toBe(1)

    canvasHistory.startBranch()
    editor.dispatch(editor.state.tr.insertText(' B', endOfFirstLine(editor, 'a')))
    expect(canvasUndoDepth(editor.state)).toBe(2)

    undo(editor.state, (tr) => editor.dispatch(tr))
    expect(bodyOf(editor, 'a')).toContain(' A')
    expect(bodyOf(editor, 'a')).not.toContain(' B')
    expect(canvasRedoDepth(editor.state)).toBe(1)

    undo(editor.state, (tr) => editor.dispatch(tr))
    expect(bodyOf(editor, 'a')).toBe(PAGE.sections[0]?.body)
  })

  it('masks and refuses an abandoned ProseMirror redo branch', () => {
    const viewRef: { current: EditorView | null } = { current: null }
    const canvasHistory = createCanvasHistoryHandle(viewRef, { current: 0 }, { current: 0 }, () => false)
    const nativeHistory: NativeHistoryCommands = {
      undo: () => canvasHistory.undo(),
      redo: () => canvasHistory.redo(),
    }
    const { view: editor } = mount(chromeWith(), nativeHistory)
    viewRef.current = editor
    const original = bodyOf(editor, 'a')
    editor.dispatch(editor.state.tr.insertText(' A', endOfFirstLine(editor, 'a')))

    canvasHistory.undo()
    expect(bodyOf(editor, 'a')).toBe(original)
    expect(canvasRedoDepth(editor.state)).toBe(1)
    expect(canvasHistory.redoDepth()).toBe(1)

    canvasHistory.startBranch()
    expect(canvasHistory.redoDepth()).toBe(0)
    const nativeRedo = new InputEvent('beforeinput', {
      inputType: 'historyRedo',
      bubbles: true,
      cancelable: true,
    })
    editor.dom.dispatchEvent(nativeRedo)
    expect(nativeRedo.defaultPrevented).toBe(true)
    expect(bodyOf(editor, 'a')).toBe(original)
    // ProseMirror still owns the inaccessible event internally; the adapter simply
    // stops advertising or crossing it because a provider edit made it a stale branch.
    expect(canvasRedoDepth(editor.state)).toBe(1)
  })

  it('routes valid native undo and redo through the unified command seam', () => {
    const viewRef: { current: EditorView | null } = { current: null }
    const canvasHistory = createCanvasHistoryHandle(viewRef, { current: 0 }, { current: 0 }, () => false)
    const routed: string[] = []
    const nativeHistory: NativeHistoryCommands = {
      undo: () => {
        routed.push('undo')
        canvasHistory.undo()
      },
      redo: () => {
        routed.push('redo')
        canvasHistory.redo()
      },
    }
    const { view: editor } = mount(chromeWith(), nativeHistory)
    viewRef.current = editor
    const original = bodyOf(editor, 'a')
    editor.dispatch(editor.state.tr.insertText(' A', endOfFirstLine(editor, 'a')))
    const outsideInput = document.createElement('input')
    document.body.append(outsideInput)
    outsideInput.focus()

    const nativeUndo = new InputEvent('beforeinput', {
      inputType: 'historyUndo',
      bubbles: true,
      cancelable: true,
    })
    editor.dom.dispatchEvent(nativeUndo)
    expect(nativeUndo.defaultPrevented).toBe(true)
    expect(bodyOf(editor, 'a')).toBe(original)

    const nativeRedo = new InputEvent('beforeinput', {
      inputType: 'historyRedo',
      bubbles: true,
      cancelable: true,
    })
    editor.dom.dispatchEvent(nativeRedo)
    expect(nativeRedo.defaultPrevented).toBe(true)
    expect(bodyOf(editor, 'a')).toContain(' A')
    expect(routed).toEqual(['undo', 'redo'])
    outsideInput.remove()
  })

  it('walks back through the typing and the swaps in the order they happened, in the section typed in', () => {
    const { view: editor } = mount(chromeWith())
    const handle = createCanvasHistoryHandle({ current: editor }, { current: 0 }, { current: 0 }, (source, act) => {
      const tr = buildCanvasPatch(editor.state, planCanvasPatch(snapshotProse(editor.state.doc), source), {}, act)
      if (tr) editor.dispatch(tr)
      return tr !== null
    })
    const page = () => ({ a: bodyOf(editor, 'a'), b: bodyOf(editor, 'b'), caret: editor.state.selection.from })
    const type = (text: string) => {
      const at = endOfFirstLine(editor, 'a')
      const tr = editor.state.tr.setSelection(TextSelection.create(editor.state.doc, at))
      editor.dispatch(tr.insertText(text).setTime(Date.now() + 10_000 * (stood.length + 1)))
    }
    const swap = (hook: string, turn: string) => {
      handle.startBranch()
      expect(handle.land(withSwap(hook, turn) as StudioDocument, true)).toBe(true)
    }
    const stood: ReturnType<typeof page>[] = []
    const steps = [
      () => type(' one'),
      () => type(' two'),
      () => swap(bodyOf(editor, 'a').replace('hook', 'HOOK'), bodyOf(editor, 'b')),
      () => type(' three'),
      () => swap('a different take', 'and the other section with it'),
      () => type(' four'),
    ]
    for (const step of steps) {
      stood.push(page())
      step()
    }
    stood.push(page())
    expect(handle.undoDepth()).toBe(steps.length)

    // One position at a time, each page is the one that stood there, the caret included: the first
    // had none of the writer's own yet.
    for (let at = steps.length - 1; at >= 0; at -= 1) {
      expect(handle.goTo(at)).toBe(true)
      const { caret, ...words } = page()
      expect(words).toEqual({ a: stood[at]!.a, b: stood[at]!.b })
      if (at === 1) expect(caret).toBe(stood[at]!.caret)
    }
    for (let at = 1; at <= steps.length; at += 1) {
      handle.goTo(at)
      const { caret: _caret, ...words } = page()
      expect(words).toEqual({ a: stood[at]!.a, b: stood[at]!.b })
    }
    // Past the end there is nowhere to go, and it says so.
    expect(handle.goTo(steps.length + 3)).toBe(false)
  })
})

/**
 * Return inside a section body (settles the 2026-08-15 finding).
 *
 * A stress-test session reported that pressing Return in a section body did not start a
 * new paragraph — a second sentence ran straight into the first ("…tall.The tank…"). The
 * keymap unit tests exercise `splitBlock` as a pure command; they never send a real
 * `Enter` through a mounted view, so they could not tell a live regression from a testing
 * artifact. This does exactly that: a genuine keydown on the real EditorView with the
 * whole `canvasPlugins()` stack, then a check that the split both HAPPENED and SURVIVES
 * the round-trip out to the stored `{id, title, body}` the provider keeps.
 */
describe('Return inside a section body', () => {
  let restoreGeometry: (() => void) | null = null
  beforeAll(() => {
    restoreGeometry = stubLayoutGeometry()
  })
  afterAll(() => {
    restoreGeometry?.()
    restoreGeometry = null
  })

  /** The document position at a character offset inside a section's first body paragraph. */
  function bodyCaret(editor: EditorView, id: string, offset: number): number {
    let at = -1
    editor.state.doc.forEach((node, pos) => {
      if (at < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
        // section open (+1) · past the whole heading · paragraph open (+1) · offset
        at = pos + 1 + node.child(0).nodeSize + 1 + offset
      }
    })
    if (at < 0) throw new Error(`no section ${id}`)
    return at
  }

  /** How many body paragraphs a section currently holds. */
  function paragraphsIn(editor: EditorView, id: string): number {
    let count = -1
    editor.state.doc.forEach((node) => {
      if (count < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
        count = 0
        node.forEach((block) => {
          if (block.type.name === 'paragraph') count += 1
        })
      }
    })
    return count
  }

  const bodyOf = (editor: EditorView, id: string): string =>
    proseToSections(editor.state.doc).sections.find((s) => s.id === id)?.body ?? ''

  /** A real Enter, the way a keyboard delivers it — not `splitBlock` called by hand. */
  function pressEnter(editor: EditorView): void {
    editor.focus()
    editor.dom.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    )
  }

  it('starts a second paragraph at the end of a line, and the next sentence lands in it', () => {
    const { view: editor } = mount(chromeWith())
    // Section b is one paragraph, "third para". Put the caret at its very end and press
    // Return, exactly as a writer finishing a sentence would.
    const end = bodyCaret(editor, 'b', (PAGE.sections[1]?.body ?? '').length)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, end)))
    expect(paragraphsIn(editor, 'b')).toBe(1)

    pressEnter(editor)
    expect(paragraphsIn(editor, 'b')).toBe(2)

    // The next sentence lands in the NEW paragraph, so the stored body carries the blank
    // line between them instead of running the two sentences together.
    editor.dispatch(editor.state.tr.insertText('next sentence'))
    expect(bodyOf(editor, 'b')).toBe('third para\n\nnext sentence')
    // The section count never changed — Return makes a paragraph here, never a section.
    expect(editor.state.doc.childCount).toBe(3) // title + the same two sections
  })

  it('splits a paragraph in the middle, keeping both halves in the same section', () => {
    const { view: editor } = mount(chromeWith())
    const mid = bodyCaret(editor, 'b', 'third'.length) // between "third" and " para"
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, mid)))

    pressEnter(editor)
    expect(paragraphsIn(editor, 'b')).toBe(2)
    expect(bodyOf(editor, 'b')).toBe('third\n\n para')
    expect(editor.state.doc.childCount).toBe(3)
  })
})

/**
 * How far a selection reaches (ADR 0019), the gate the Edit-menu command, the persistent
 * toolbar's anchored group and the right-click menu all read their enabled state from.
 *
 * This used to also cover `bodySelectionRect`, the floating selection bar's own
 * anchor-rect measurement — removed with the bar itself (ADR 0055); nothing reads a
 * selection's screen coordinates any more.
 */
describe('how far a selection reaches (readCanvasSelectionSpan / readCanvasBodySelection)', () => {
  const SOURCE = { id: 'doc', ...PAGE }
  let restoreGeometry: (() => void) | null = null
  beforeAll(() => {
    restoreGeometry = stubLayoutGeometry()
  })
  afterAll(() => {
    restoreGeometry?.()
    restoreGeometry = null
  })

  /** A document position at a character offset inside a section's first body paragraph. */
  function bodyPos(editor: EditorView, id: string, offset: number): number {
    let at = -1
    editor.state.doc.forEach((node, pos) => {
      if (at < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
        at = pos + 1 + node.child(0).nodeSize + 1 + offset
      }
    })
    if (at < 0) throw new Error(`no section ${id}`)
    return at
  }

  /** A document position inside a section's HEADING — a title, never a place for a mark. */
  function headingTextPos(editor: EditorView, id: string): number {
    let at = -1
    editor.state.doc.forEach((node, pos) => {
      if (at < 0 && node.type.name === 'section' && attrString(node, 'id') === id) at = pos + 2
    })
    if (at < 0) throw new Error(`no section ${id}`)
    return at
  }

  /**
   * CHANGED BY N1. A cross-section selection used to be measured as nothing, so the
   * floating selection bar simply vanished and the writer was told nothing at all (QA 4).
   * It is now a real span with its own name, which is what lets the persistent toolbar's
   * anchored group and the right-click menu grey themselves with a reason instead of
   * disappearing.
   */
  it('calls a selection that spans two sections "cross" — real, but not anchorable', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(
      editor.state.tr.setSelection(
        TextSelection.create(editor.state.doc, bodyPos(editor, 'a', 2), bodyPos(editor, 'b', 2)),
      ),
    )
    expect(readCanvasSelectionSpan(editor.state, SOURCE)).toBe('cross')
    // …and it is still not a selection any of the three anchored actions may act on.
    expect(readCanvasBodySelection(editor.state, SOURCE)).toBeNull()
  })

  /**
   * CHANGED BY F5. A caret in a body paragraph used to be measured as 'none' — the
   * studio's own "a caret is not a selection" rule — and that is precisely what greyed
   * the whole formatting toolbar until the writer had words in hand. It is now 'caret':
   * a real place in the writing, enough for the six marks and for nothing else.
   *
   * What the old 'none' was protecting is asserted here directly, so widening the union
   * cannot quietly hand a caret to the anchored actions: `readCanvasBodySelection` still
   * returns null for one.
   */
  it('calls a single-section body selection what it is, and a body caret a caret', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(
      editor.state.tr.setSelection(
        TextSelection.create(editor.state.doc, bodyPos(editor, 'a', 2), bodyPos(editor, 'a', 6)),
      ),
    )
    expect(readCanvasSelectionSpan(editor.state, SOURCE)).toBe('single')

    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, bodyPos(editor, 'a', 2))),
    )
    expect(readCanvasSelectionSpan(editor.state, SOURCE)).toBe('caret')
    // …and it is still not something a comment or a passage link may anchor to, which is
    // what 'none' used to be doing for them.
    expect(readCanvasBodySelection(editor.state, SOURCE)).toBeNull()
  })

  it('calls the document title and a section heading nothing at all — nowhere to format', () => {
    const { view: editor } = mount(chromeWith())
    // Inside the document's own title node (the doc's first child).
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1)))
    expect(readCanvasSelectionSpan(editor.state, SOURCE)).toBe('none')
    // Inside a section HEADING, which is a title too and carries no marks either.
    const headingPos = headingTextPos(editor, 'a')
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, headingPos)))
    expect(readCanvasSelectionSpan(editor.state, SOURCE)).toBe('none')
  })
})

/**
 * THE SMOOTH PAGE (N1) — the two things that make the canvas one document to arrive in
 * and one page to click at, rather than a stack of blocks (ADR 0003, QA 9).
 */
describe('landing in the writing', () => {
  let restoreGeometry: (() => void) | null = null
  beforeAll(() => {
    restoreGeometry = stubLayoutGeometry()
  })
  afterAll(() => {
    restoreGeometry?.()
    restoreGeometry = null
  })

  it('puts the opening caret at the first BODY paragraph, never in a name', () => {
    const { view: editor } = mount(chromeWith())
    const at = firstBodyPos(editor.state.doc)
    expect(at).toBeGreaterThan(0)
    // The title is the document's first node and the heading its section's first child;
    // the caret has to clear both, or the next keystroke lands inside a name.
    const $at = editor.state.doc.resolve(at)
    expect($at.parent.type.name).toBe('paragraph')
    expect(attrString($at.node(1), 'id')).toBe('a')
  })

  it('lands in the FIRST section, whatever the caret did last', () => {
    const { view: editor } = mount(chromeWith())
    const first = firstBodyPos(editor.state.doc)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.near(editor.state.doc.resolve(editor.state.doc.content.size - 2), -1)))
    // Reading it again answers the same place: it is a fact about the document, not
    // about where the writer happens to be standing.
    expect(firstBodyPos(editor.state.doc)).toBe(first)
  })
})

/**
 * CLICKS RESOLVE INTO THE SECTION THEY LAND IN (C-012).
 *
 * `nearestWritingPos` used to scan every `.pc-para` in the WHOLE document by raw
 * vertical distance, with no section boundary at all — so a click that visually landed
 * inside one section's box (its heading gutter, say) could resolve into the PREVIOUS
 * section's last paragraph if that happened to be the closer paragraph by the numbers.
 * These rects are hand-placed so that exact case is reproduced: section b's own box
 * starts well above its own paragraph, and section a's last paragraph sits closer to the
 * click by raw distance alone — the fix has to notice the click is inside section b's
 * box and stop there.
 */
describe('clicking the page resolves into the section it lands in (C-012)', () => {
  function stubTwoSectionLayout(editor: EditorView): { sectionA: Element; sectionB: Element } {
    const sectionA = editor.dom.querySelector('[data-section-id="a"]')
    const sectionB = editor.dom.querySelector('[data-section-id="b"]')
    if (!sectionA || !sectionB) throw new Error('sections not found')
    const [paraA1, paraA2] = sectionA.querySelectorAll('.pc-para')
    const [paraB1] = sectionB.querySelectorAll('.pc-para')
    if (!paraA1 || !paraA2 || !paraB1) throw new Error('paragraphs not found')
    stubRect(sectionA, { top: 0, bottom: 100 })
    stubRect(paraA1, { top: 20, bottom: 50 })
    stubRect(paraA2, { top: 60, bottom: 90 })
    stubRect(sectionB, { top: 120, bottom: 250 })
    stubRect(paraB1, { top: 200, bottom: 240 })
    return { sectionA, sectionB }
  }

  function caretSectionId(editor: EditorView): string | null {
    return editor.dom.querySelector('.pc-section.is-caret')?.getAttribute('data-section-id') ?? null
  }

  it('a click inside section b’s own box lands in section b, even though section a’s last paragraph is numerically closer', () => {
    const { view: editor } = mount(chromeWith())
    stubTwoSectionLayout(editor)
    // y=130: inside section b's box [120,250], but only 40px past section a's last
    // paragraph (bottom 90) against 70px short of section b's own paragraph (top 200) —
    // the un-scoped algorithm would have picked section a here.
    expect(placeCaretNear(editor, 50, 130)).toBe(true)
    expect(caretSectionId(editor)).toBe('b')
    expect(editor.state.selection.$from.parent.textContent).toBe('third para')
  })

  it('a click in the true gap between two sections goes to the nearer edge', () => {
    const { view: editor } = mount(chromeWith())
    stubTwoSectionLayout(editor)
    // The gap runs from section a's bottom (100) to section b's top (120).
    expect(placeCaretNear(editor, 50, 105)).toBe(true) // 5px from a, 15px from b
    expect(caretSectionId(editor)).toBe('a')

    expect(placeCaretNear(editor, 50, 115)).toBe(true) // 5px from b, 15px from a
    expect(caretSectionId(editor)).toBe('b')
  })

  it('a click well above every section still resolves inside the nearest one', () => {
    const { view: editor } = mount(chromeWith())
    stubTwoSectionLayout(editor)
    expect(nearestWritingPos(editor, 50, -500)).not.toBeNull()
    expect(placeCaretNear(editor, 50, -500)).toBe(true)
    expect(caretSectionId(editor)).toBe('a')
  })

  it('a click level with a heading, out in the margin, is the heading’s; one above it is still the writing’s', () => {
    const { view: editor } = mount(chromeWith())
    const { sectionB } = stubTwoSectionLayout(editor)
    const heading = sectionB.querySelector('.pc-heading-text')!
    stubRect(heading, { top: 140, bottom: 170 })
    const asked = vi.spyOn(editor, 'posAtCoords').mockReturnValue({ pos: editor.posAtDOM(heading, 0), inside: -1 })
    expect(placeCaretNear(editor, 3, 155)).toBe(true)
    expect(asked).toHaveBeenCalled()
    expect(editor.state.selection.$from.parent.type.name).toBe('heading')
    expect(placeCaretNear(editor, 3, 130)).toBe(true)
    expect(editor.state.selection.$from.parent.textContent).toBe('third para')
  })
})

/**
 * ⌘A, SCOPED PROGRESSIVELY, END TO END (C-013).
 *
 * `navigator.platform` is empty under jsdom, so ProseMirror's `Mod-` resolves to
 * `Ctrl-`, not `Cmd-` — verified directly against this repo's own jsdom before writing
 * these (`typeof navigator != "undefined" && /Mac|iP(hone|[oa]d)/.test(navigator.platform)`
 * in prosemirror-keymap is false here). `ctrlKey: true` is therefore the real keystroke
 * these tests must send, mirroring the ⌘Z test above which deliberately does NOT rely on
 * this (it proves the canvas does not claim that chord at all).
 */
describe('⌘A in the manuscript, end to end (C-013)', () => {
  function headingCaret(editor: EditorView, id: string, offset: number): number {
    let at = -1
    editor.state.doc.forEach((node, pos) => {
      if (at < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
        at = pos + 1 + 1 + offset
      }
    })
    if (at < 0) throw new Error(`no section ${id}`)
    return at
  }

  function pressModA(editor: EditorView): void {
    editor.focus()
    editor.dom.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true, cancelable: true }),
    )
  }

  it('selects only the heading’s own text, and typing then replaces only the heading', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, headingCaret(editor, 'a', 2))),
    )
    pressModA(editor)
    expect(editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to)).toBe('Hook')

    editor.dispatch(editor.state.tr.insertText('X'))
    const after = proseToSections(editor.state.doc)
    expect(after.title).toBe(PAGE.title) // the title was never touched
    expect(after.sections.find((s) => s.id === 'a')?.title).toBe('X')
    expect(after.sections.find((s) => s.id === 'a')?.body).toBe(PAGE.sections[0]?.body) // the body untouched
    expect(after.sections.find((s) => s.id === 'b')).toEqual({
      id: 'b', title: 'Turn', body: PAGE.sections[1]?.body, marks: [], paragraphDirections: [],
    })
  })

  it('a second ⌘A, once the heading is already wholly selected, widens to the whole writing, never the name', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, headingCaret(editor, 'a', 2))),
    )
    pressModA(editor)
    expect(editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to)).toBe('Hook')

    pressModA(editor)
    expect(editor.state.selection).not.toBeInstanceOf(AllSelection)
    expect(editor.state.selection.from).toBe(editor.state.doc.child(0).nodeSize + 2)
    expect(editor.state.selection.to).toBe(editor.state.doc.content.size - 2)
  })
})

/**
 * A HEADING HAS EXITS (C-014). Enter already walks from a heading into its section's
 * first body paragraph (`enterMovesOn`); this is the same destination reached by
 * ArrowDown and Tab, which used to leave a heading only by luck (native movement across
 * the heading's flex row) or not at all (Tab carried focus out of the whole manuscript).
 */
describe('a heading has exits (C-014)', () => {
  let restoreGeometry: (() => void) | null = null
  beforeAll(() => {
    restoreGeometry = stubLayoutGeometry()
  })
  afterAll(() => {
    restoreGeometry?.()
    restoreGeometry = null
  })

  function headingCaret(editor: EditorView, id: string, offset: number): number {
    let at = -1
    editor.state.doc.forEach((node, pos) => {
      if (at < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
        at = pos + 1 + 1 + offset
      }
    })
    if (at < 0) throw new Error(`no section ${id}`)
    return at
  }

  function press(editor: EditorView, key: string): KeyboardEvent {
    editor.focus()
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    editor.dom.dispatchEvent(event)
    return event
  }

  it('ArrowDown from a heading lands at the start of that section’s first body paragraph', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, headingCaret(editor, 'a', 2))),
    )
    const event = press(editor, 'ArrowDown')
    expect(event.defaultPrevented).toBe(true)
    expect(editor.state.selection.$from.parent.type.name).toBe('paragraph')
    expect(attrString(editor.state.selection.$from.node(1), 'id')).toBe('a')
    expect(editor.state.selection.$from.parent.textContent).toBe('a hook line')
  })

  it('Tab from a heading reaches the same body paragraph, instead of leaving the manuscript', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, headingCaret(editor, 'b', 1))),
    )
    const event = press(editor, 'Tab')
    expect(event.defaultPrevented).toBe(true)
    expect(editor.state.selection.$from.parent.type.name).toBe('paragraph')
    expect(attrString(editor.state.selection.$from.node(1), 'id')).toBe('b')
    expect(editor.state.selection.$from.parent.textContent).toBe('third para')
  })

  it('leaves Tab unclaimed in a body paragraph — the keyboard’s way out of the manuscript stays', () => {
    const { view: editor } = mount(chromeWith())
    const at = firstBodyPos(editor.state.doc)
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, at)))
    const event = press(editor, 'Tab')
    expect(event.defaultPrevented).toBe(false)
  })
})

/**
 * ONE REVEAL MECHANISM (C-016). `focusSectionOn` is what `focusSection` (the hook) and
 * the add-section reveal effect both call; exported standalone so the reveal can be
 * asserted on a real `EditorView` without React. `HTMLElement.prototype.scrollIntoView`
 * does not exist in jsdom at all, so it is stubbed as a spy here (the same idiom
 * `MaterialsBesidePane.integration.test.tsx` uses) rather than left to throw.
 */
describe('one reveal mechanism (C-016)', () => {
  let scrollIntoViewSpy: ReturnType<typeof vi.fn>
  beforeEach(() => {
    scrollIntoViewSpy = vi.fn()
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoViewSpy,
    })
  })
  afterEach(() => {
    delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  })

  it('scrolls the section ELEMENT to the top of the view — the locator rows’ own mechanism — and puts the caret in its heading', () => {
    const { view: editor } = mount(chromeWith())
    focusSectionOn(editor, 'b')
    // The same call `scrollToSection` (EditorPage.tsx) makes on a real `.pc-section`.
    expect(scrollIntoViewSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(editor.state.selection.$from.parent.type.name).toBe('heading')
    expect(attrString(editor.state.selection.$from.node(1), 'id')).toBe('b')
  })

  it('with `least`, scrolls only as far as the heading needs, by the transaction, never the section to the top (ADR 0242 §4)', () => {
    const restore = stubLayoutGeometry()
    try {
      const { view: editor } = mount(chromeWith())
      const scrolled: boolean[] = []
      const dispatch = editor.dispatch.bind(editor)
      editor.dispatch = (tr) => {
        scrolled.push(tr.scrolledIntoView)
        dispatch(tr)
      }
      focusSectionOn(editor, 'b', { least: true })
      expect(scrollIntoViewSpy).not.toHaveBeenCalled()
      expect(scrolled).toEqual([true])
      expect(editor.state.selection.$from.parent.type.name).toBe('heading')
      expect(attrString(editor.state.selection.$from.node(1), 'id')).toBe('b')
    } finally {
      restore()
    }
  })

  it('does nothing for a section id that is not on the page', () => {
    const { view: editor } = mount(chromeWith())
    const before = editor.state.selection.from
    focusSectionOn(editor, 'not-a-real-id')
    expect(editor.state.selection.from).toBe(before)
    expect(scrollIntoViewSpy).not.toHaveBeenCalled()
  })
})

/**
 * AN EMPTY PARAGRAPH CAN BE REMOVED (C-017).
 *
 * An empty paragraph sitting between two written ones is an honest representation of the
 * stored body string (byte-identity — `splitBody`/`bodyParagraphs` are untouched by this
 * phase). The open question was whether Backspace and Delete can actually clear it away;
 * `keepSectionsWhole` / `keepSectionsWholeForward` already narrow their refusal to
 * exactly the heading boundary (section child index ≤ 1 / the section's last child), so
 * these prove — on a real `EditorView`, with real keydowns — that a MID-section empty
 * paragraph (index ≥ 2) was never actually caught by the guard, and only the heading
 * boundary itself still refuses.
 */
describe('an empty paragraph can be removed (C-017)', () => {
  let restoreGeometry: (() => void) | null = null
  beforeAll(() => {
    restoreGeometry = stubLayoutGeometry()
  })
  afterAll(() => {
    restoreGeometry?.()
    restoreGeometry = null
  })

  /** The position at a character offset inside a section's Nth child counting from the heading (0). */
  function paraCaret(editor: EditorView, id: string, childIndex: number, offset: number): number {
    let at = -1
    editor.state.doc.forEach((node, pos) => {
      if (at >= 0 || node.type.name !== 'section' || attrString(node, 'id') !== id) return
      let cursor = pos + 1
      for (let i = 0; i < childIndex; i += 1) cursor += node.child(i).nodeSize
      at = cursor + 1 + offset
    })
    if (at < 0) throw new Error(`no section ${id}`)
    return at
  }

  function paragraphsIn(editor: EditorView, id: string): number {
    let count = -1
    editor.state.doc.forEach((node) => {
      if (count < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
        count = 0
        node.forEach((block) => {
          if (block.type.name === 'paragraph') count += 1
        })
      }
    })
    return count
  }

  const bodyOf = (editor: EditorView, id: string): string =>
    proseToSections(editor.state.doc).sections.find((s) => s.id === id)?.body ?? ''

  function press(editor: EditorView, key: string): void {
    editor.focus()
    editor.dom.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  }

  /** Open a mid-section gap: Enter at the very start of section a's SECOND paragraph. */
  function makeMidSectionGap(editor: EditorView): void {
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, paraCaret(editor, 'a', 2, 0))),
    )
    press(editor, 'Enter')
  }

  it('Backspace at the start of an empty MID-SECTION paragraph joins it away, byte-identical minus one blank line', () => {
    const { view: editor } = mount(chromeWith())
    makeMidSectionGap(editor)
    const before = bodyOf(editor, 'a')
    expect(before).toBe('a hook line\n\n\n\nand a hook echo')
    expect(paragraphsIn(editor, 'a')).toBe(3)

    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, paraCaret(editor, 'a', 2, 0))),
    )
    press(editor, 'Backspace')

    expect(paragraphsIn(editor, 'a')).toBe(2)
    const after = bodyOf(editor, 'a')
    expect(after).toBe('a hook line\n\nand a hook echo')
    // Byte round trip: exactly one blank line ("\n\n") gone, nothing else touched.
    expect(before.length - after.length).toBe(2)
    expect(before).toBe(after.replace('\n\n', '\n\n\n\n'))
  })

  it('Delete at the end of the paragraph ABOVE an empty mid-section one does the same', () => {
    const { view: editor } = mount(chromeWith())
    makeMidSectionGap(editor)
    expect(paragraphsIn(editor, 'a')).toBe(3)

    editor.dispatch(
      editor.state.tr.setSelection(
        TextSelection.create(editor.state.doc, paraCaret(editor, 'a', 1, 'a hook line'.length)),
      ),
    )
    press(editor, 'Delete')

    expect(paragraphsIn(editor, 'a')).toBe(2)
    expect(bodyOf(editor, 'a')).toBe('a hook line\n\nand a hook echo')
  })

  it('still refuses Backspace at the boundary INTO the heading — the guard narrows, it does not vanish', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, paraCaret(editor, 'a', 1, 0))),
    )
    press(editor, 'Backspace')
    expect(paragraphsIn(editor, 'a')).toBe(2)
    expect(bodyOf(editor, 'a')).toBe(PAGE.sections[0]?.body)
  })
})

/**
 * PENDING FORMATTING AT A COLLAPSED CARET (F5) — press B, then write in bold.
 *
 * The owner's report was that the toolbar "doesn't function the standard way — you need
 * to highlight text before being able to press B, while in standard text-editor practice
 * you can make it B before you write." These are that behaviour, proved on a real
 * `EditorView` over a real document rather than on a mock, because the whole fix lives in
 * how ProseMirror's own `storedMarks` interacts with the schema's `inclusive` setting and
 * neither of those is visible from a component test.
 *
 * `markToggleTransaction` is exactly what the toolbar button and ⌘B/⌘I/⌘U all run —
 * one route, so proving it here proves both.
 */
describe('pending formatting at a collapsed caret (F5)', () => {
  let restoreGeometry: (() => void) | null = null
  beforeAll(() => {
    restoreGeometry = stubLayoutGeometry()
  })
  afterAll(() => {
    restoreGeometry?.()
    restoreGeometry = null
  })

  function open(sections: { id: string; title: string; body: string }[]): EditorView {
    const mountEl = document.createElement('div')
    document.body.append(mountEl)
    const editor = new EditorView(mountEl, {
      state: EditorState.create({
        doc: docToProse({ title: 'Essay', sections }),
        plugins: canvasPlugins(),
      }),
    })
    view = editor
    return editor
  }

  /** A document position at a character offset inside a section's first body paragraph. */
  function at(editor: EditorView, id: string, offset: number): number {
    let pos = -1
    editor.state.doc.forEach((node, nodePos) => {
      if (pos < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
        pos = nodePos + 1 + node.child(0).nodeSize + 1 + offset
      }
    })
    if (pos < 0) throw new Error(`no section ${id}`)
    return pos
  }

  function caret(editor: EditorView, id: string, offset: number): void {
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, at(editor, id, offset))),
    )
  }

  function select(editor: EditorView, id: string, from: number, to: number): void {
    editor.dispatch(
      editor.state.tr.setSelection(
        TextSelection.create(editor.state.doc, at(editor, id, from), at(editor, id, to)),
      ),
    )
  }

  /** Press one of the six controls — the same call the button and the key both make. */
  function toggle(editor: EditorView, kind: TextMarkKind, value?: string): boolean {
    const tr = markToggleTransaction(editor.state, kind, value)
    if (!tr) return false
    editor.dispatch(tr)
    return true
  }

  /**
   * Type ONE character at the caret, the way the browser really does it.
   *
   * ProseMirror's own `readDOMChange` reaches `tr.insertText(text, from, to)` for a
   * single-text-node change, and that call reads `state.storedMarks` before it consults
   * anything else — so this exercises the real input path's own mechanism rather than
   * standing in for it. A synthetic keydown could not be used: constraint 7 records that
   * synthetic keys do not reach ProseMirror at all.
   *
   * Each character is its own transaction, which matters: stored marks are cleared by the
   * very step that inserts the first one, so anything asserting a SECOND character is
   * asserting the `inclusive` half of the mechanism, not the stored-mark half.
   */
  function type(editor: EditorView, text: string): void {
    for (const char of text) {
      const pos = editor.state.selection.from
      editor.dispatch(editor.state.tr.insertText(char, pos, pos))
    }
  }

  function sectionOut(editor: EditorView, id: string) {
    return proseToSections(editor.state.doc).sections.find((section) => section.id === id)
  }

  const kinds = (editor: EditorView) => readActiveMarks(editor.state).map((mark) => mark.kind)

  it('1 — arms the mark, and the words typed next carry it, with the span beside the string', () => {
    const editor = open([{ id: 'b', title: 'Turn', body: 'third para' }])
    caret(editor, 'b', 0)
    expect(kinds(editor)).toEqual([])

    expect(toggle(editor, 'bold')).toBe(true)
    // Nothing has been written, so the document has not changed — the mark is PENDING.
    expect(sectionOut(editor, 'b')?.body).toBe('third para')
    expect(sectionOut(editor, 'b')?.marks).toEqual([])
    expect(kinds(editor)).toEqual(['bold'])

    type(editor, 'New ')
    expect(sectionOut(editor, 'b')?.body).toBe('New third para')
    expect(sectionOut(editor, 'b')?.marks).toEqual([{ kind: 'bold', start: 0, end: 4 }])
  })

  it('1b — keeps going past the FIRST character, which is what `inclusive` decides', () => {
    /*
     * The regression that made the whole feature useless. Stored marks are dropped by
     * `Transaction.addStep`, so they survive exactly one insertion; every character after
     * the first inherits through `ResolvedPos.marks()`, which honours `inclusive`. With
     * the `inclusive: false` this schema shipped in N7, "press B and type" produced ONE
     * bold character and then plain text.
     */
    const editor = open([{ id: 'b', title: 'Turn', body: '' }])
    caret(editor, 'b', 0)
    toggle(editor, 'bold')
    type(editor, 'bold words')
    expect(sectionOut(editor, 'b')?.body).toBe('bold words')
    expect(sectionOut(editor, 'b')?.marks).toEqual([{ kind: 'bold', start: 0, end: 10 }])
  })

  it('2 — reads as pressed inside an existing run, and turning it off there splits the run', () => {
    const editor = open([{ id: 'b', title: 'Turn', body: 'third para' }])
    select(editor, 'b', 0, 5)
    toggle(editor, 'bold')
    expect(sectionOut(editor, 'b')?.marks).toEqual([{ kind: 'bold', start: 0, end: 5 }])

    // The caret INSIDE the bold run reads as pressed — the standard behaviour.
    caret(editor, 'b', 2)
    expect(kinds(editor)).toEqual(['bold'])

    // Pressing it there turns the pending state off, and what is typed is unformatted.
    toggle(editor, 'bold')
    expect(kinds(editor)).toEqual([])
    type(editor, 'Z')
    expect(sectionOut(editor, 'b')?.body).toBe('thZird para')
    // The run really split, rather than the new character joining either half.
    expect(sectionOut(editor, 'b')?.marks).toEqual([
      { kind: 'bold', start: 0, end: 2 },
      { kind: 'bold', start: 3, end: 6 },
    ])
  })

  it('3 — is abandoned when the caret moves elsewhere, exactly as Word and AppKit do', () => {
    const editor = open([
      { id: 'a', title: 'Hook', body: 'a hook line' },
      { id: 'b', title: 'Turn', body: 'third para' },
    ])
    caret(editor, 'b', 0)
    toggle(editor, 'bold')
    expect(kinds(editor)).toEqual(['bold'])

    // Move the caret — within the same paragraph is enough.
    caret(editor, 'b', 4)
    expect(kinds(editor)).toEqual([])
    type(editor, 'X')
    expect(sectionOut(editor, 'b')?.marks).toEqual([])

    // And the same across a section boundary, which is the case a writer actually hits.
    caret(editor, 'a', 0)
    toggle(editor, 'italic')
    caret(editor, 'b', 0)
    expect(kinds(editor)).toEqual([])
    type(editor, 'Q')
    expect(sectionOut(editor, 'a')?.marks).toEqual([])
    expect(sectionOut(editor, 'b')?.marks).toEqual([])
  })

  it('4 — the pressed state follows the caret, and a second press takes the mark off again', () => {
    const editor = open([{ id: 'b', title: 'Turn', body: 'third para' }])
    caret(editor, 'b', 0)
    toggle(editor, 'bold')
    toggle(editor, 'italic')
    expect(kinds(editor)).toEqual(['bold', 'italic'])
    // Pressing Bold again with the pending state on takes it off and leaves italic alone.
    toggle(editor, 'bold')
    expect(kinds(editor)).toEqual(['italic'])
    type(editor, 'x')
    expect(sectionOut(editor, 'b')?.marks).toEqual([{ kind: 'italic', start: 0, end: 1 }])
  })

  it('5 — a swatch swaps at the caret rather than stacking two of the same kind', () => {
    const editor = open([{ id: 'b', title: 'Turn', body: '' }])
    caret(editor, 'b', 0)
    toggle(editor, 'highlight', 'green')
    expect(readActiveMarks(editor.state)).toEqual([{ kind: 'highlight', value: 'green' }])
    // A different swatch is a SWAP, not a removal and not a second highlight.
    toggle(editor, 'highlight', 'blue')
    expect(readActiveMarks(editor.state)).toEqual([{ kind: 'highlight', value: 'blue' }])
    type(editor, 'hi')
    expect(sectionOut(editor, 'b')?.marks).toEqual([
      { kind: 'highlight', start: 0, end: 2, value: 'blue' },
    ])
    // …and pressing the swatch that IS on takes it off.
    caret(editor, 'b', 2)
    toggle(editor, 'highlight', 'blue')
    expect(readActiveMarks(editor.state)).toEqual([])
  })

  it('6 — does all of it in Arabic, on the same offsets, leaving the body byte-identical', () => {
    const body = 'المفاعل كان يعمل'
    const editor = open([{ id: 'b', title: 'المقدمة', body }])
    // Offset 8 is the start of the second word — a real interior position in RTL text.
    caret(editor, 'b', 8)
    expect(toggle(editor, 'bold')).toBe(true)
    type(editor, 'جد')
    const out = sectionOut(editor, 'b')
    expect(out?.body).toBe('المفاعل جدكان يعمل')
    expect(out?.marks).toEqual([{ kind: 'bold', start: 8, end: 10 }])
    // The characters the offsets name are the ones that were typed — the whole point of
    // spans over a plain string surviving an RTL edit.
    expect(out?.body.slice(8, 10)).toBe('جد')
    // Everything the writer already had is untouched, byte for byte.
    expect(out?.body.replace('جد', '')).toBe(body)
  })

  it('7 — refuses where there is nothing to format: the document title and a heading', () => {
    const editor = open([{ id: 'b', title: 'Turn', body: 'third para' }])
    // Inside the document's own title node.
    editor.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1)))
    expect(markToggleTransaction(editor.state, 'bold')).toBeNull()
    expect(readActiveMarks(editor.state)).toEqual([])

    // Inside the SECTION heading, which is a title too.
    let headingPos = -1
    editor.state.doc.forEach((node, nodePos) => {
      if (headingPos < 0 && node.type.name === 'section') headingPos = nodePos + 2
    })
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, headingPos)),
    )
    expect(markToggleTransaction(editor.state, 'bold')).toBeNull()
    expect(readActiveMarks(editor.state)).toEqual([])
  })

  it('8 — leaves the SELECTION route exactly as it was, marks and scroll alike', () => {
    const editor = open([{ id: 'b', title: 'Turn', body: 'third para' }])
    select(editor, 'b', 6, 10)
    expect(toggle(editor, 'underline')).toBe(true)
    expect(sectionOut(editor, 'b')?.marks).toEqual([{ kind: 'underline', start: 6, end: 10 }])
    // A partly-marked selection still reads as "not marked", so one press covers it all.
    select(editor, 'b', 0, 10)
    expect(kinds(editor)).toEqual([])
    toggle(editor, 'underline')
    expect(sectionOut(editor, 'b')?.marks).toEqual([{ kind: 'underline', start: 0, end: 10 }])
    expect(kinds(editor)).toEqual(['underline'])
  })

  it('9 — strikethrough is the sixth mark, and coexists with underline on the same words', () => {
    // The canvas schema round trip: the span becomes a real `<s>` mark inside ProseMirror
    // and comes back out as the same span (ADR 0035 addendum). It carries no value, like
    // bold, and a run may hold both underline and strikethrough at once.
    const editor = open([{ id: 'b', title: 'Turn', body: 'third para' }])
    select(editor, 'b', 0, 5)
    expect(toggle(editor, 'strikethrough')).toBe(true)
    expect(sectionOut(editor, 'b')?.marks).toEqual([
      { kind: 'strikethrough', start: 0, end: 5 },
    ])
    // Underline over the same words — both survive, neither replaces the other. They
    // come back in the declared kind order (underline before strikethrough).
    toggle(editor, 'underline')
    expect(sectionOut(editor, 'b')?.marks).toEqual([
      { kind: 'underline', start: 0, end: 5 },
      { kind: 'strikethrough', start: 0, end: 5 },
    ])
    // Pressing strikethrough again there reads as pressed, and takes only it off.
    caret(editor, 'b', 2)
    expect(kinds(editor)).toEqual(['underline', 'strikethrough'])
    toggle(editor, 'strikethrough')
    expect(kinds(editor)).toEqual(['underline'])
  })
})

/**
 * PARAGRAPH DIRECTION, PRESSED ON A REAL PAGE (ADR 0175).
 *
 * The unit tests above prove the storage; this proves the press. Both the toolbar's two
 * buttons and the Edit menu's two rows come through
 * `paragraphTransaction`/`readParagraphState`, so what those two
 * answer IS what the writer gets.
 */
describe('setting a paragraph’s direction on the page', () => {
  const caretIn = (editor: EditorView, text: string) => {
    let at = -1
    editor.state.doc.descendants((node, pos) => {
      if (at === -1 && node.isText && node.text === text) at = pos + 1
    })
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, at)),
    )
  }

  it('sets the paragraph the caret sits in, and leaves its neighbour on auto', () => {
    const { view: editor } = mount(chromeWith())
    caretIn(editor, 'and a hook echo')
    editor.dispatch(paragraphTransaction(editor.state, { dir: 'rtl' })!)

    const section = proseToSections(editor.state.doc).sections.find((s) => s.id === 'a')!
    expect(section.paragraphDirections).toEqual([{ start: 13, end: 28, dir: 'rtl' }])
    expect(section.body.slice(13, 28)).toBe('and a hook echo')
    // Not one character of the writing moved.
    expect(section.body).toBe(PAGE.sections[0]!.body)
  })

  it('reports back what the caret’s paragraph carries, so the buttons can draw pressed', () => {
    const { view: editor } = mount(chromeWith())
    caretIn(editor, 'and a hook echo')
    expect(readParagraphState(editor.state)).toMatchObject({ dir: null, available: true })
    editor.dispatch(paragraphTransaction(editor.state, { dir: 'ltr' })!)
    expect(readParagraphState(editor.state)).toMatchObject({ dir: 'ltr', available: true })
    caretIn(editor, 'a hook line')
    expect(readParagraphState(editor.state)).toMatchObject({ dir: null, available: true })
  })

  it('clears back to auto, leaving the paragraph exactly as it started', () => {
    const { view: editor } = mount(chromeWith())
    caretIn(editor, 'third para')
    editor.dispatch(paragraphTransaction(editor.state, { dir: 'rtl' })!)
    editor.dispatch(paragraphTransaction(editor.state, { dir: '' })!)
    expect(proseToSections(editor.state.doc).sections.find((s) => s.id === 'b')!
      .paragraphDirections).toEqual([])
  })

  it('makes no transaction at all when the paragraph is already set that way', () => {
    const { view: editor } = mount(chromeWith())
    caretIn(editor, 'third para')
    editor.dispatch(paragraphTransaction(editor.state, { dir: 'rtl' })!)
    expect(paragraphTransaction(editor.state, { dir: 'rtl' })).toBeNull()
  })

  it('sets every paragraph a selection touches, the way Word does', () => {
    const { view: editor } = mount(chromeWith())
    editor.dispatch(editor.state.tr.setSelection(new AllSelection(editor.state.doc)))
    editor.dispatch(paragraphTransaction(editor.state, { dir: 'rtl' })!)
    const sections = proseToSections(editor.state.doc).sections
    expect(sections[0]!.paragraphDirections).toHaveLength(2)
    expect(sections[1]!.paragraphDirections).toHaveLength(1)
    // Mixed is no single answer, so neither button draws pressed — but they are set.
    expect(readParagraphState(editor.state).dir).toBe('rtl')
  })

  it('greys where there is no paragraph in reach — a heading is not one', () => {
    const { view: editor } = mount(chromeWith())
    let heading = -1
    editor.state.doc.descendants((node, pos) => {
      if (heading === -1 && node.type.name === 'heading') heading = pos + 1
    })
    editor.dispatch(
      editor.state.tr.setSelection(TextSelection.create(editor.state.doc, heading)),
    )
    expect(readParagraphState(editor.state)).toMatchObject({ dir: null, available: false })
  })
})
