/**
 * The persistent formatting toolbar (F5; C-053) — order, wiring, the greyed state and
 * the APG Toolbar keyboard. `FormatMarkControls.test.tsx` covers the marks row itself;
 * this file covers what the toolbar adds around it.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FORMAT_MARK_WHY, SINGLE_SECTION_SELECTION_WHY } from '@/shared/commandFacts'
import { type BuiltContextMenu } from '../ContextMenu'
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
  overflowMenu?: () => BuiltContextMenu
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
        overflowMenu={props.overflowMenu}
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

/**
 * The overflow menu (ADR 0136): the toolbar as the action home in the evidenced form.
 * The stub plays the shell's part — in the app the rows come from the ONE command
 * registry via `buildToolbarOverflowMenu` (`app/contextMenus.ts`), whose contents and
 * parity are pinned by `contextMenus.test.ts`; here the question is the CONTROL: the
 * button's form, the open/close contract, and that a greyed row keeps its reason.
 */
describe('the "More actions" overflow (ADR 0136)', () => {
  function overflowStub(run = vi.fn()): { built: () => BuiltContextMenu; run: ReturnType<typeof vi.fn> } {
    const built = (): BuiltContextMenu => ({
      label: 'More actions',
      items: [
        { kind: 'action', id: 'edit.addOnScreenText', label: 'Add on-screen text', run },
        { kind: 'separator', id: 'sep-1' },
        {
          kind: 'action',
          id: 'edit.addPronunciation',
          label: 'Add pronunciation guide',
          disabled: true,
          disabledReason: 'Select the word at its first mention in the script first.',
          run: () => undefined,
        },
      ],
    })
    return { built, run }
  }

  it('sits last, after its own divider, and declares the menu it opens', () => {
    mount({
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
      overflowMenu: overflowStub().built,
    })
    const labels = buttons().map((b) => b.getAttribute('aria-label'))
    expect(labels[labels.length - 1]).toBe('More actions')
    expect(host!.querySelectorAll('.pc-toolbar-sep')).toHaveLength(3)
    const more = named('More actions')
    expect(more.getAttribute('aria-haspopup')).toBe('menu')
    expect(more.getAttribute('aria-expanded')).toBe('false')
    // Never greyed itself: the rows inside carry their own greyed states.
    expect(more.getAttribute('aria-disabled')).toBeNull()
  })

  it('does not render at all when the shell gave no rows — Link and Comment\'s own rule', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(buttons().map((b) => b.getAttribute('aria-label'))).not.toContain('More actions')
  })

  it('opens the shared ContextMenu with the shell\'s rows, greyed reasons intact', () => {
    mount({ overflowMenu: overflowStub().built })
    act(() => named('More actions').click())
    const menu = host!.querySelector('[role="menu"][aria-label="More actions"]')
    expect(menu).toBeTruthy()
    expect(named('More actions').getAttribute('aria-expanded')).toBe('true')
    const rows = [...menu!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')]
    expect(rows.map((r) => r.textContent)).toEqual(['Add on-screen text', 'Add pronunciation guide'])
    expect(menu!.querySelector('[role="separator"]')).toBeTruthy()
    const greyed = rows[1]!
    expect(greyed.getAttribute('aria-disabled')).toBe('true')
    expect(greyed.title).toBe('Select the word at its first mention in the script first.')
  })

  it('activating a live row runs it and closes the menu', () => {
    const stub = overflowStub()
    mount({ overflowMenu: stub.built })
    act(() => named('More actions').click())
    const row = [...host!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (r) => r.textContent === 'Add on-screen text',
    )!
    act(() => row.click())
    expect(stub.run).toHaveBeenCalledTimes(1)
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeNull()
    expect(named('More actions').getAttribute('aria-expanded')).toBe('false')
  })

  it('a greyed row does not fire', () => {
    mount({ overflowMenu: overflowStub().built })
    act(() => named('More actions').click())
    const greyed = [...host!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (r) => r.textContent === 'Add pronunciation guide',
    )!
    act(() => greyed.click())
    // Still open: ContextMenu refuses a disabled activation rather than closing.
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeTruthy()
  })

  it('a second press closes the menu instead of reopening it', () => {
    mount({ overflowMenu: overflowStub().built })
    const more = named('More actions')
    act(() => more.click())
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeTruthy()
    // A real press is mousedown (which ContextMenu's outside-close hears) then click.
    act(() => {
      more.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    act(() => more.click())
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeNull()
    expect(more.getAttribute('aria-expanded')).toBe('false')
  })

  it('Escape closes the menu', () => {
    mount({ overflowMenu: overflowStub().built })
    act(() => named('More actions').click())
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeNull()
  })

  it('joins the bar\'s own roving arrow order, and its menu rows stay out of it', () => {
    mount({
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
      overflowMenu: overflowStub().built,
    })
    const all = buttons()
    all[0]?.focus()
    act(() => {
      all[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    })
    expect(document.activeElement).toBe(named('More actions'))
    // Open the menu: the toolbar's single tab stop must not count the menu's rows.
    act(() => named('More actions').click())
    const inBar = buttons().filter((b) => b.closest('[role="menu"]') === null)
    expect(inBar.filter((b) => b.tabIndex === 0)).toHaveLength(1)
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
