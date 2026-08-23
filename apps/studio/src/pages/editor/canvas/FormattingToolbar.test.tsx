/**
 * The persistent formatting toolbar (F5; C-053) — order, wiring, the greyed state and
 * the APG Toolbar keyboard. `FormatMarkControls.test.tsx` covers the marks row itself;
 * this file covers what the toolbar adds around it.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FORMAT_MARK_WHY, SINGLE_SECTION_SELECTION_WHY } from '@/shared/commandFacts'
import { FormattingToolbar } from './FormattingToolbar'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

const LIVE = { enabled: true, whyDisabled: '' }
/**
 * The marks' own gate. Its sentence CHANGED in F5 — a caret in the writing is now enough
 * to press Bold, so "Select some words first." became untrue — and it is imported rather
 * than written out, because a fixture that quotes a constant is a copy that can drift.
 */
const NOWHERE_TO_FORMAT = { enabled: false, whyDisabled: FORMAT_MARK_WHY }
/** The ANCHORED gate, which really does still need words. Deliberately a different one. */
const NO_SELECTION = { enabled: false, whyDisabled: SINGLE_SECTION_SELECTION_WHY }
const CROSS_SECTION = {
  enabled: false,
  whyDisabled: 'These need words inside one section — this selection crosses a section break.',
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(props: {
  marks?: { enabled: boolean; whyDisabled: string }
  anchored?: { enabled: boolean; whyDisabled: string }
  onLinkSourcePassage?: () => void
  onAddComment?: () => void
  emphasisAllowed?: boolean
}) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <FormattingToolbar
        activeMarks={[]}
        onToggleMark={() => undefined}
        onLinkSourcePassage={props.onLinkSourcePassage}
        onAddComment={props.onAddComment}
        marks={props.marks ?? LIVE}
        anchored={props.anchored ?? LIVE}
        emphasisAllowed={props.emphasisAllowed}
      />,
    ),
  )
}

function buttons(): HTMLButtonElement[] {
  return [...host!.querySelectorAll<HTMLButtonElement>('button')]
}

function named(name: string): HTMLButtonElement {
  return buttons().find((b) => b.getAttribute('aria-label') === name)!
}

describe('the standard toolbar — B I U │ Highlight▾ Colour▾ │ Link · Comment (F5)', () => {
  it('renders the research base\'s own order: the seven marks, then Link, then Comment', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Bold',
      'Italic',
      'Underline',
      'Strikethrough',
      'Emphasis mark',
      'Highlight',
      'Choose a highlight colour',
      'Text colour',
      'Choose a text colour',
      'Link source passage',
      'Add comment',
    ])
  })

  it('draws BOTH dividers: after the plain marks, and before Link', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(host!.querySelectorAll('.pc-toolbar-sep')).toHaveLength(2)
  })

  it('is a real WAI-ARIA toolbar, named apart from the marks group inside it', () => {
    mount({})
    const toolbar = host!.querySelector('[role="toolbar"]')
    expect(toolbar?.getAttribute('aria-label')).toBe('Formatting')
    expect(host!.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Text style')
  })

  it('Link runs edit.linkSourcePassage\'s own route, Comment runs Add comment\'s', () => {
    const onLinkSourcePassage = vi.fn()
    const onAddComment = vi.fn()
    mount({ onLinkSourcePassage, onAddComment })
    act(() => named('Link source passage').click())
    act(() => named('Add comment').click())
    expect(onLinkSourcePassage).toHaveBeenCalledTimes(1)
    expect(onAddComment).toHaveBeenCalledTimes(1)
  })

  it('drops Link when the page has no route for it, without leaving a dead slot', () => {
    mount({ onAddComment: () => undefined })
    expect(buttons().map((b) => b.getAttribute('aria-label'))).not.toContain('Link source passage')
  })
})

describe('a greyed button says why, and stays reachable (ADR 0047)', () => {
  it('greys with aria-disabled and never with the native attribute', () => {
    mount({
      marks: NO_SELECTION,
      anchored: NO_SELECTION,
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
    })
    for (const btn of buttons()) {
      expect(btn.getAttribute('aria-disabled')).toBe('true')
      expect(btn.disabled).toBe(false)
      expect(btn.title.length).toBeGreaterThan(0)
    }
  })

  it('a greyed Link and Comment do not fire', () => {
    const onLinkSourcePassage = vi.fn()
    const onAddComment = vi.fn()
    mount({ anchored: NO_SELECTION, onLinkSourcePassage, onAddComment })
    act(() => named('Link source passage').click())
    act(() => named('Add comment').click())
    expect(onLinkSourcePassage).not.toHaveBeenCalled()
    expect(onAddComment).not.toHaveBeenCalled()
  })

  it('states the name (and its key) when live, and the condition\'s own sentence when greyed', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    // Link has no key in the registry; Add comment has ⌥⌘M, and the tooltip prints it.
    expect(named('Link source passage').title).toBe('Link source passage')
    expect(named('Add comment').title.startsWith('Add comment — ')).toBe(true)
    expect(named('Add comment').getAttribute('aria-keyshortcuts')).toBeTruthy()

    mount({ anchored: CROSS_SECTION, onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(named('Link source passage').title).toBe(CROSS_SECTION.whyDisabled)
    expect(named('Add comment').title).toBe(CROSS_SECTION.whyDisabled)
  })

  /*
   * F5's final item. A caret in the writing arms all seven marks, so the two gates now
   * disagree in the OTHER direction too: with only a caret the marks are live while Link
   * and Comment are greyed. Before this, the marks greyed alongside them and the writer
   * had to select something before ⌘B or the B button would do anything at all.
   */
  it('keeps the seven marks LIVE at a bare caret, while Link and Comment stay greyed', () => {
    mount({
      marks: LIVE,
      anchored: NO_SELECTION,
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
    })
    for (const name of [
      'Bold',
      'Italic',
      'Underline',
      'Strikethrough',
      'Emphasis mark',
      'Highlight',
      'Text colour',
    ]) {
      expect(named(name).getAttribute('aria-disabled')).toBeNull()
    }
    expect(named('Link source passage').getAttribute('aria-disabled')).toBe('true')
    expect(named('Add comment').getAttribute('aria-disabled')).toBe('true')
    // …and each greyed one says the condition it actually failed, which is about WORDS.
    expect(named('Add comment').title).toBe(SINGLE_SECTION_SELECTION_WHY)
  })

  it('says where to put the cursor when there is nowhere in the writing to format', () => {
    mount({ marks: NOWHERE_TO_FORMAT, anchored: NO_SELECTION })
    // The marks' own sentence, not the anchored one — two conditions, two sentences.
    expect(named('Bold').title).toBe(FORMAT_MARK_WHY)
    expect(named('Bold').title).not.toBe(SINGLE_SECTION_SELECTION_WHY)
    // It must not ask for a selection any more: a caret is enough, so saying "select"
    // would send the writer to do something the studio no longer needs.
    expect(named('Bold').title).not.toMatch(/select/i)
  })

  it('greys Link and Comment on THEIR command\'s rule, not the marks\' wider one', () => {
    // A selection crossing a section break: every mark still works (each section keeps
    // its own spans), but a comment and a passage link are single-Section by their models.
    mount({
      marks: LIVE,
      anchored: CROSS_SECTION,
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
    })
    expect(named('Bold').getAttribute('aria-disabled')).toBeNull()
    expect(named('Highlight').getAttribute('aria-disabled')).toBeNull()
    expect(named('Link source passage').getAttribute('aria-disabled')).toBe('true')
    expect(named('Add comment').getAttribute('aria-disabled')).toBe('true')
  })

  it('threads emphasisAllowed through to the marks row (ADR 0091)', () => {
    mount({ marks: LIVE, emphasisAllowed: false })
    expect(named('Emphasis mark').getAttribute('aria-disabled')).toBe('true')
    expect(named('Bold').getAttribute('aria-disabled')).toBeNull()
  })
})

describe('the APG Toolbar keyboard: one tab stop, arrows inside', () => {
  function arrow(from: HTMLElement, key: string) {
    act(() => {
      from.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    })
  }

  it('puts exactly one control in the tab order', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(buttons().filter((b) => b.tabIndex === 0)).toHaveLength(1)
    expect(buttons()[0]?.tabIndex).toBe(0)
  })

  it('moves focus with the arrows, wrapping at both ends', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    const all = buttons()
    all[0]?.focus()
    arrow(all[0]!, 'ArrowRight')
    expect(document.activeElement).toBe(all[1])
    arrow(all[1]!, 'ArrowLeft')
    expect(document.activeElement).toBe(all[0])
    arrow(all[0]!, 'ArrowLeft')
    expect(document.activeElement).toBe(all[all.length - 1])
  })

  it('Home and End reach the ends, and the tab stop follows the keyboard', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    const all = buttons()
    all[0]?.focus()
    arrow(all[0]!, 'End')
    expect(document.activeElement).toBe(all[all.length - 1])
    expect(buttons().filter((b) => b.tabIndex === 0)).toEqual([all[all.length - 1]])
    arrow(all[all.length - 1]!, 'Home')
    expect(document.activeElement).toBe(all[0])
  })

  it('keeps greyed buttons in the arrow order — ADR 0047\'s own rule for menus', () => {
    mount({
      marks: NO_SELECTION,
      anchored: NO_SELECTION,
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
    })
    const all = buttons()
    expect(all).toHaveLength(11)
    all[0]?.focus()
    arrow(all[0]!, 'End')
    expect(document.activeElement).toBe(named('Add comment'))
  })
})
