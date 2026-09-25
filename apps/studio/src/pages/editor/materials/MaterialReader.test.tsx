/**
 * The research reading surface, its full view, and the read-beside pane's accordion
 * (ADR 0031, reworked as an accordion of every material by ADR 0040, made fully
 * editable and given the usage filter and Add material by its second addendum).
 *
 * What these pin is the ADRs' promises, not the pixels: `MaterialView`'s reading and
 * editing behaviour is unchanged; the pane shows EVERY material as an independently
 * collapsible section, mirroring `NavigatorDock`'s `DockSection` APG markup exactly; an
 * expanded section shows its FULL body (the 0px regression this guards) and is EDITABLE
 * — the same field stack `MaterialView` uses; both mounts complete an ADR 0020 link
 * from a selection through the SAME code; the pending target is stated once, at the
 * pane's own header, in the same words the dock banner used; starting a link while
 * exactly one section is expanded puts the caret in it; and the pane's own header now
 * carries the usage filter and "Add material" the dock's Materials section used to
 * (that section is gone outright, not merely a list any more).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tooltipTextOf } from '@/testTooltip'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { type MarkedPassage, type MaterialItem, type MaterialPassageLink } from '@katib/core'
import {
  MaterialView,
  ReadBesidePane,
  materialName,
  type ReadBesidePaneProps,
} from './MaterialReader'

const MATERIAL: MaterialItem = {
  id: 'm1',
  title: 'INSAG-7 report',
  sources: [{ id: 's1', text: 'IAEA, 1992' }],
  body: 'The commission found a positive void coefficient at low power.',
}

const MATERIAL_B: MaterialItem = {
  id: 'm2',
  title: 'Interview transcript',
  sources: [],
  body: 'Operators described a warning that came too late.',
}

const LINK: MaterialPassageLink = {
  id: 'l1',
  material: { id: 'ma', materialId: 'm1', start: 4, end: 14, quote: 'commission', prefix: '', suffix: '', state: 'attached' },
  manuscript: { id: 'mb', sectionId: 's1', start: 0, end: 8, quote: 'reactor', prefix: '', suffix: '', state: 'attached' },
  createdAt: '2026-08-17T00:00:00.000Z',
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  // The pane's expanded bodies auto-grow (`useAutoGrow`, the 0px fix's own seam), which
  // needs the same shared `ResizeObserver` and `document.fonts.ready` hooks every
  // growable field in this codebase does — jsdom implements neither.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  act(() => {
    root = createRoot(host)
  })
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

const NOOP = () => undefined
const shared = {
  material: MATERIAL,
  documentWord: 'script',
  onEdit: NOOP,
  passageLinks: [] as MaterialPassageLink[],
  markedPassages: [] as MarkedPassage[],
  keywordSuggestions: [] as string[],
  onMarkPassage: NOOP,
  onUnmarkPassage: NOOP,
  onInsertPassage: NOOP,
  insertUnavailableReason: null,
  passageTarget: null,
  onCancelPassageTarget: NOOP,
  onLinkPassage: () => null,
  onJumpPassage: NOOP,
  onUnlinkPassage: NOOP,
  onAddSource: NOOP,
  onEditSource: NOOP,
  onRemoveSource: NOOP,
  onMoveSource: NOOP,
}

const body = (): HTMLTextAreaElement => host.querySelector<HTMLTextAreaElement>('.mr-text')!

function paneProps(overrides: Partial<ReadBesidePaneProps> = {}): ReadBesidePaneProps {
  return {
    documentWord: 'script',
    materials: [MATERIAL, MATERIAL_B],
    expandedIds: new Set<string>(),
    onToggleExpanded: NOOP,
    onEdit: NOOP,
    passageLinksFor: () => [],
    markedPassagesFor: () => [],
    keywordSuggestions: [],
    onMarkPassage: NOOP,
    onUnmarkPassage: NOOP,
    onInsertPassage: NOOP,
    insertUnavailableReason: null,
    passageTarget: null,
    onCancelPassageTarget: NOOP,
    onLinkPassage: () => null,
    onJumpPassage: NOOP,
    onUnlinkPassage: NOOP,
    onAddSource: NOOP,
    onEditSource: NOOP,
    onRemoveSource: NOOP,
    onMoveSource: NOOP,
    onClose: NOOP,
    onOpenFull: NOOP,
    usage: { materials: [], used: 0, unused: 0 },
    onAddMaterial: NOOP,
    focusToken: 0,
    revealId: null,
    onRevealed: NOOP,
    onResizeStart: NOOP,
    resizerValue: 416,
    resizerMin: 288,
    resizerMax: 640,
    onResizerChange: NOOP,
    ...overrides,
  }
}

const renderPane = (overrides: Partial<ReadBesidePaneProps> = {}) => {
  act(() => {
    root.render(<ReadBesidePane {...paneProps(overrides)} />)
  })
}

/** The heading button for one material, the way a screen reader would find it. */
const toggleFor = (materialId: string): HTMLButtonElement =>
  host.querySelector<HTMLButtonElement>(`#mr-pane-${materialId}-toggle`)!
const regionFor = (materialId: string): HTMLElement =>
  host.querySelector<HTMLElement>(`#mr-pane-${materialId}-region`)!
/** The material's own name, read OR being renamed — the toggle no longer carries the
 *  text (it split from the name so the name could become an inline-editable field). */
const nameFor = (materialId: string): HTMLElement =>
  host.querySelector<HTMLElement>(`#mr-pane-${materialId}-name`)!

describe('a Material gets a real reading surface', () => {
  it('shows the body and every recorded field, and the body is editable', () => {
    act(() => {
      root.render(
        <MaterialView {...shared} onReadBeside={NOOP} besideOpen={false} focusToken={0} />,
      )
    })
    expect(body().value).toContain('positive void coefficient')
    expect(body().readOnly).toBe(false)
    // ONE labelled field left on the stack (ADR 0170): Title. The single Source line
    // and P5's six Sourcing/Rights facts are gone — a material's sources are a list
    // below the body now, with its own heading rather than a field label.
    const labels = [...host.querySelectorAll('.mr-field__label')].map((el) => el.textContent)
    expect(labels).toEqual(['Title'])
    expect(host.querySelector('.mr-sources__title')?.textContent).toBe('Sources')
  })

  // The 2026-08-21 audit's (k): the full page used to carry its OWN "Read beside the
  // script" / "Stop reading beside the script" toggle beside Title — a second, look-alike
  // control for the exact state the masthead's Materials chip already tracks. Google
  // Docs and Notion each use exactly ONE control that opens and closes; ADR 0039 ("one
  // word, one thing") turned back on this feature says the same. The capability itself
  // is NOT gone — it keeps three routes, none of which are this page: the bottom bar's
  // Materials toggle (`EditorPage.tsx`'s masthead chip), `View ▸ Read beside` (the
  // `view.readBesideMaterial` command, `app/commands.ts`), and the material's own row in
  // the project tree's context menu (`app/contextMenus.ts`'s `tree-material` entry).
  it('carries no "Read beside" control of its own any more — three routes remain, elsewhere', () => {
    act(() => {
      root.render(
        <MaterialView {...shared} onReadBeside={NOOP} besideOpen={false} focusToken={0} />,
      )
    })
    expect(host.querySelector('.mr-head__beside')).toBeNull()
    expect(
      [...host.querySelectorAll('button')].some((b) => /read beside/i.test(b.textContent ?? '')),
    ).toBe(false)

    act(() => {
      root.render(<MaterialView {...shared} onReadBeside={NOOP} besideOpen focusToken={0} />)
    })
    expect(
      [...host.querySelectorAll('button')].some((b) => /reading beside/i.test(b.textContent ?? '')),
    ).toBe(false)
  })
})

describe('the placeholder only ever hints at an EMPTY body, in both mounts', () => {
  // A walkthrough found `placeholder="This source has no text yet."` still sitting on
  // the attribute at 15,000 characters — a browser never renders it over real text, but
  // assistive tech can still surface it, contradicting the value it is reading.
  it('carries no placeholder on the full page once the body holds text', () => {
    act(() => {
      root.render(<MaterialView {...shared} onReadBeside={NOOP} besideOpen={false} focusToken={0} />)
    })
    expect(body().hasAttribute('placeholder')).toBe(false)
  })

  it('shows the empty-body hint on the full page only when the body is actually empty', () => {
    act(() => {
      root.render(
        <MaterialView {...shared} material={{ ...MATERIAL, body: '' }} onReadBeside={NOOP} besideOpen={false} focusToken={0} />,
      )
    })
    expect(body().placeholder).toBe('Paste the research document here.')
  })

  it('carries no placeholder in the pane once the body holds text', () => {
    renderPane({ expandedIds: new Set(['m1']) })
    expect(body().hasAttribute('placeholder')).toBe(false)
  })

  it('shows the SAME editable hint in the pane as the full page (ADR 0040 second addendum: one field stack, two mounts)', () => {
    renderPane({ materials: [{ ...MATERIAL, body: '' }], expandedIds: new Set(['m1']) })
    expect(body().placeholder).toBe('Paste the research document here.')
  })
})

describe('what the dock card also did, carried onto the full page (ADR 0040 Addendum)', () => {
  it('lists which sections this source feeds, jumps to one and unlinks it — the old "Linked to:" chips', () => {
    const jump = vi.fn()
    const unlink = vi.fn()
    act(() => {
      root.render(
        <MaterialView
          {...shared}
          onReadBeside={NOOP}
          besideOpen={false}
          focusToken={0}
          sectionLinks={[{ linkId: 'l1', sectionId: 's1', title: 'Cold open' }]}
          onJumpSection={jump}
          onUnlinkSection={unlink}
        />,
      )
    })
    expect(host.querySelector('.mr-section-links__title')?.textContent).toBe('Linked to 1 section')
    const [open, remove] = host.querySelectorAll<HTMLButtonElement>(
      '.mr-section-link__open, .mr-section-link__remove',
    )
    expect(open!.textContent).toBe('Cold open')
    act(() => open!.click())
    expect(jump).toHaveBeenCalledWith('s1')
    act(() => remove!.click())
    expect(unlink).toHaveBeenCalledWith('l1')
  })

  it('says nothing when the source feeds no section yet', () => {
    act(() => {
      root.render(
        <MaterialView {...shared} onReadBeside={NOOP} besideOpen={false} focusToken={0} />,
      )
    })
    expect(host.querySelector('.mr-section-links')).toBeNull()
  })

  it('re-pins a DETACHED source endpoint from the body\'s own live selection ("Reattach source")', () => {
    const repin = vi.fn()
    const detachedLink: MaterialPassageLink = {
      ...LINK,
      material: { ...LINK.material, state: 'detached' },
    }
    act(() => {
      root.render(
        <MaterialView
          {...shared}
          passageLinks={[detachedLink]}
          onReadBeside={NOOP}
          besideOpen={false}
          focusToken={0}
          onRepinPassage={repin}
        />,
      )
    })
    const reattach = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent === 'Reattach source',
    )!
    expect(reattach.disabled).toBe(true)

    body().setSelectionRange(4, 14)
    act(() => {
      body().focus()
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      body().dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    expect(reattach.disabled).toBe(false)
    act(() => reattach.click())
    expect(repin).toHaveBeenCalledWith('l1', 'm1', 4, 14)
  })

  it('offers no "Reattach source" when the caller does not wire the route (the pane\'s own accordion)', () => {
    const detachedLink: MaterialPassageLink = {
      ...LINK,
      material: { ...LINK.material, state: 'detached' },
    }
    renderPane({ expandedIds: new Set(['m1']), passageLinksFor: (id) => (id === 'm1' ? [detachedLink] : []) })
    expect(
      [...host.querySelectorAll('button')].some((b) => b.textContent === 'Reattach source'),
    ).toBe(false)
  })
})

describe('the pane is an accordion of every material (ADR 0040)', () => {
  it('renders one section per material, in project order', () => {
    renderPane()
    const headings = [...host.querySelectorAll('.mr-pane-section__name')].map((b) => b.textContent)
    expect(headings).toEqual(['INSAG-7 report', 'Interview transcript'])
  })

  it('shows the FULL body text when expanded — the 0px regression this guards', () => {
    const longBody = Array.from({ length: 5000 }, (_, i) => 'abcdefghij'[i % 10]).join('')
    renderPane({
      materials: [{ ...MATERIAL, body: longBody }],
      expandedIds: new Set(['m1']),
    })
    const textarea = host.querySelector<HTMLTextAreaElement>('.mr-text')!
    expect(textarea.value).toBe(longBody)
    expect(textarea.value).toHaveLength(5000)
    expect(regionFor('m1').hidden).toBe(false)
  })

  it('keeps a collapsed section\'s region genuinely hidden', () => {
    renderPane({ expandedIds: new Set() })
    expect(regionFor('m1').hidden).toBe(true)
    expect(regionFor('m2').hidden).toBe(true)
  })

  it('expands several sections at once, independently', () => {
    renderPane({ expandedIds: new Set(['m1', 'm2']) })
    expect(regionFor('m1').hidden).toBe(false)
    expect(regionFor('m2').hidden).toBe(false)
    // Both bodies are real, independent textareas.
    const textareas = [...host.querySelectorAll<HTMLTextAreaElement>('.mr-text')]
    expect(textareas.map((t) => t.value)).toEqual([MATERIAL.body, MATERIAL_B.body])
  })

  it('toggles a section through the same callback the dock button and the menu use', () => {
    const onToggleExpanded = vi.fn()
    renderPane({ onToggleExpanded })
    act(() => toggleFor('m2').click())
    expect(onToggleExpanded).toHaveBeenCalledWith('m2')
  })

  it('says so, with a way to add one, when there are no materials at all (ADR 0040 second addendum)', () => {
    const onAddMaterial = vi.fn()
    renderPane({ materials: [], onAddMaterial })
    expect(host.querySelector('.mr-pane-section')).toBeNull()
    expect(host.textContent).toContain(
      'No materials yet — research you add appears here to read beside the script.',
    )
    const add = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.getAttribute('aria-label') === 'Add material',
    )!
    act(() => add.click())
    expect(onAddMaterial).toHaveBeenCalled()
  })
})

describe('APG accordion semantics, mirrored from NavigatorDock\'s DockSection', () => {
  it('the heading button carries aria-expanded and aria-controls, inside a real heading', () => {
    renderPane({ expandedIds: new Set(['m1']) })
    const button = toggleFor('m1')
    expect(button.closest('h3')).not.toBeNull()
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-controls')).toBe('mr-pane-m1-region')
    expect(toggleFor('m2').getAttribute('aria-expanded')).toBe('false')
  })

  it('the region names its controlling button via aria-labelledby', () => {
    renderPane({ expandedIds: new Set(['m1']) })
    const region = regionFor('m1')
    expect(region.getAttribute('role')).toBe('region')
    expect(region.getAttribute('aria-labelledby')).toBe('mr-pane-m1-toggle')
  })

  it('renders the title bidi-isolated, and falls back to the writer\'s own "Untitled material"', () => {
    renderPane({ materials: [{ ...MATERIAL, title: '   ' }] })
    const name = nameFor('m1')
    expect(name.querySelector('bdi')).not.toBeNull()
    expect(name.textContent).toBe('Untitled material')
    // The toggle button's OWN accessible name carries the same fact, off screen —
    // it lost its visible text when the name became renameable beside it.
    expect(toggleFor('m1').textContent).toBe('')
    expect(toggleFor('m1').getAttribute('aria-label')).toBe('Untitled material')
  })

  // The 2026-08-21 audit's (a): "used/unused with no way to change it makes no sense"
  // was standard confirming the MECHANISM (Zotero's citation status and Final Cut's
  // Used/Unused filter are both exactly this derived, never hand-set shape) — the real
  // gap was that nothing SAID so. The fix reuses the Help glossary's own sentence
  // verbatim, not an invented one.
  it('says the mark is derived, in the Help glossary\'s own words, verbatim', () => {
    renderPane()
    const stamp = host.querySelector<HTMLElement>('.mr-pane-section__usage')!
    expect(stamp.title).toBe(
      'The Materials panel filters to what you have drawn on and what you have not, with a count.',
    )
  })
})

describe('the pane is EDITABLE (ADR 0040 second addendum)', () => {
  it('offers the field set the full page does, MINUS Title — one title in the pane', () => {
    // Collapsed sections stay mounted (only their region is `hidden`), so a single
    // material keeps this query unambiguous rather than picking up a second, hidden
    // copy of the same labels.
    renderPane({ materials: [MATERIAL], expandedIds: new Set(['m1']) })
    for (const textarea of host.querySelectorAll<HTMLTextAreaElement>('.mr-text')) {
      expect(textarea.readOnly).toBe(false)
    }
    // The 2026-08-21 audit's (c): the field stack's own Title row used to repeat the
    // accordion header's own name right below it. The header is now the one place the
    // pane reads AND renames the title, so the field stack omits its copy here.
    const labels = [...host.querySelectorAll('.mr-field__label')].map((el) => el.textContent)
    expect(labels).toEqual([])
    expect(host.querySelector('.mr-sources__title')?.textContent).toBe('Sources')
    expect(host.querySelector('#mr-pane-m1-title')).toBeNull()
  })

  // The audit's (c)/(e): renaming in the pane now happens on the accordion header
  // itself, through the studio's OWN shipped inline-rename (`useInlineRename` —
  // `ProjectBar.tsx`'s exact double-click shape), writing through the same
  // `onEdit(id, { title })` route the field used to.
  it('renames through the accordion header\'s own double-click, the same title route the field used', () => {
    const onEdit = vi.fn()
    renderPane({ expandedIds: new Set(['m1']), onEdit })
    const name = nameFor('m1')
    expect(name.tagName).not.toBe('INPUT')

    act(() => {
      name.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    const input = nameFor('m1') as HTMLInputElement
    expect(input.tagName).toBe('INPUT')
    expect(input.value).toBe('INSAG-7 report')

    const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
    act(() => {
      descriptor.set?.call(input, 'A renamed source')
      input.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'A renamed source' }))
    })
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }))
    })

    expect(onEdit).toHaveBeenCalledWith('m1', { title: 'A renamed source' })
  })

  it('opens the rename field EMPTY for an untitled material, never pre-filled with the fallback text', () => {
    const onEdit = vi.fn()
    renderPane({ materials: [{ ...MATERIAL, title: '' }], expandedIds: new Set(['m1']), onEdit })
    act(() => {
      nameFor('m1').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    const input = nameFor('m1') as HTMLInputElement
    expect(input.value).toBe('')

    // Clicking away without typing keeps the blank title as-is — it must NOT commit
    // the literal words "Untitled material" as if the writer had typed them.
    act(() => {
      input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
    })
    expect(onEdit).not.toHaveBeenCalled()
  })

  it('types into the body and it reaches onEdit, exactly like the full page', () => {
    const onEdit = vi.fn()
    renderPane({ expandedIds: new Set(['m1']), onEdit })
    const textarea = body()
    const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!
    act(() => {
      descriptor.set?.call(textarea, 'Updated reading')
      textarea.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'Updated reading' }))
    })
    expect(onEdit).toHaveBeenCalledWith('m1', { body: 'Updated reading' })
  })

  // ADR 0170: a material's sources are a LIST, below the body, in the shape
  // `research/many-sources-on-one-research-item.md` transcribes — GOV.UK's "Add
  // another" stack with a per-row Remove, and Zotero's Move Up/Move Down rather than a
  // drag handle. These pin the four acts and the ORDER, which is the whole point.
  const MANY: MaterialItem = {
    ...MATERIAL,
    sources: [
      { id: 's1', text: 'IAEA, INSAG-7, 1992' },
      { id: 's2', text: 'https://example.org/report' },
      { id: 's3', text: 'مقابلة، ١٢ مايو' },
    ],
  }
  const sourceInputs = (): HTMLInputElement[] => [
    ...host.querySelectorAll<HTMLInputElement>('.mr-source__input'),
  ]
  const act_ = (label: string): HTMLButtonElement =>
    host.querySelector<HTMLButtonElement>(`.mr-source__actions [aria-label="${label}"]`)!

  it('renders every source a material records, in its own order', () => {
    renderPane({ materials: [MANY], expandedIds: new Set(['m1']) })
    expect(sourceInputs().map((input) => input.value)).toEqual([
      'IAEA, INSAG-7, 1992',
      'https://example.org/report',
      'مقابلة، ١٢ مايو',
    ])
  })

  it('puts the sources BELOW the body, never above it (the reading-surface convention)', () => {
    renderPane({ materials: [MANY], expandedIds: new Set(['m1']) })
    const region = regionFor('m1')
    const text = region.querySelector('.mr-text')!
    const sources = region.querySelector('.mr-sources')!
    expect(text.compareDocumentPosition(sources) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('types into one source row, and only that row’s id reaches onEditSource', () => {
    const onEditSource = vi.fn()
    renderPane({ materials: [MANY], expandedIds: new Set(['m1']), onEditSource })
    const inputDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
    const second = sourceInputs()[1]!
    act(() => {
      inputDescriptor.set?.call(second, 'A new citation')
      second.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'A new citation' }))
    })
    expect(onEditSource).toHaveBeenCalledWith('m1', 's2', 'A new citation')
  })

  it('adds another source from the one button after the last row', () => {
    const onAddSource = vi.fn()
    renderPane({ materials: [MANY], expandedIds: new Set(['m1']), onAddSource })
    const add = host.querySelector<HTMLButtonElement>('.mr-sources__add')!
    expect(add.textContent).toBe('Add another source')
    act(() => add.click())
    expect(onAddSource).toHaveBeenCalledWith('m1')
  })

  it('offers Add another source even when the material records none yet', () => {
    renderPane({ materials: [MATERIAL_B], expandedIds: new Set(['m2']) })
    expect(host.querySelector('.mr-sources__add')).not.toBeNull()
    expect(sourceInputs()).toHaveLength(0)
  })

  it('removes one row by its own id', () => {
    const onRemoveSource = vi.fn()
    renderPane({ materials: [MANY], expandedIds: new Set(['m1']), onRemoveSource })
    act(() => act_('Remove source 2 of 3').click())
    expect(onRemoveSource).toHaveBeenCalledWith('m1', 's2')
  })

  it('moves a row up and down, and disables the move that would fall off the end', () => {
    const onMoveSource = vi.fn()
    renderPane({ materials: [MANY], expandedIds: new Set(['m1']), onMoveSource })
    act(() => act_('Move source 2 of 3 up').click())
    expect(onMoveSource).toHaveBeenCalledWith('m1', 's2', -1)
    act(() => act_('Move source 2 of 3 down').click())
    expect(onMoveSource).toHaveBeenCalledWith('m1', 's2', 1)
    expect(act_('Move source 1 of 3 up').disabled).toBe(true)
    expect(act_('Move source 3 of 3 down').disabled).toBe(true)
    expect(act_('Move source 1 of 3 down').disabled).toBe(false)
  })

  it('names each row by its position, so a screen reader can tell one from the next', () => {
    renderPane({ materials: [MANY], expandedIds: new Set(['m1']) })
    expect(sourceInputs().map((input) => input.getAttribute('aria-label'))).toEqual([
      'Source 1 of 3',
      'Source 2 of 3',
      'Source 3 of 3',
    ])
  })

  // ADR 0170 retired ADR 0080's six Sourcing/Rights fields from this panel. Nothing a
  // writer typed is lost — the migration carries each into the sources list — but the
  // FIELDS are gone, and this is what says so.
  it('no longer renders the Sourcing and Rights fields', () => {
    renderPane({ materials: [MANY], expandedIds: new Set(['m1']) })
    for (const id of [
      '#mr-pane-m1-acquisition',
      '#mr-pane-m1-access-limits',
      '#mr-pane-m1-unknowns',
      '#mr-pane-m1-licence-source',
      '#mr-pane-m1-licence-note',
      '#mr-pane-m1-expires-on',
    ]) {
      expect(host.querySelector(id)).toBeNull()
    }
    expect(host.textContent).not.toContain('Rights')
  })

  it('keeps the full page and the pane\'s own DOM ids apart, so a global lookup cannot focus the wrong mount', () => {
    renderPane({ expandedIds: new Set(['m1']) })
    expect(host.querySelector('#mr-pane-m1-source-s1')).not.toBeNull()
    expect(host.querySelector('#mv-m1-source-s1')).toBeNull()
  })

  it('says what it is, and offers the way out', () => {
    const close = vi.fn()
    renderPane({ onClose: close })
    expect(host.querySelector('.mr-pane__title')?.textContent).toBe('Materials')
    const closeButton = host.querySelector<HTMLButtonElement>('.mr-pane__close')!
    expect(closeButton.getAttribute('aria-label')).toBe('Close the materials pane')
    act(() => closeButton.click())
    expect(close).toHaveBeenCalled()
  })

  it('opens the full page through the existing "Open in full" route', () => {
    const openFull = vi.fn()
    renderPane({ expandedIds: new Set(['m1']), onOpenFull: openFull })
    act(() => {
      ;[...host.querySelectorAll<HTMLButtonElement>('button')]
        .find((b) => b.textContent === 'Open in full')!
        .click()
    })
    expect(openFull).toHaveBeenCalledWith('m1')
  })
})

describe('the pane\'s header: usage filter and Add material (ADR 0040 second addendum)', () => {
  const usage = {
    materials: [
      { materialId: 'm1', title: 'INSAG-7 report', sectionIds: ['s1'], used: true },
      { materialId: 'm2', title: 'Interview transcript', sectionIds: [], used: false },
    ],
    used: 1,
    unused: 1,
  }

  it('states each accordion header\'s used/unused mark — moved off the dock\'s own rows', () => {
    renderPane({ usage })
    const headings = [...host.querySelectorAll('.mr-pane-section__heading')]
    expect(headings[0]?.querySelector('.mr-pane-section__usage')?.textContent).toBe('Used')
    expect(headings[1]?.querySelector('.mr-pane-section__usage')?.textContent).toBe('Unused')
  })

  // ADR 0080's expiry stamp beside a row went with the Rights fields it read (ADR
  // 0166): a stamp for a field nothing writes any more would state a fact that can
  // never change.
  it('shows no expiry stamp, now that nothing records one', () => {
    renderPane({ usage })
    expect(host.querySelector('.mr-pane-section__expiry')).toBeNull()
  })

  it('filters which sections render, All · Used · Unused, with radio semantics', () => {
    renderPane({ usage })
    // A REAL native radio per option (accessibility audit fix) — `role="radio"` no
    // longer exists to select on; `type="radio"` and its own `checked` state do.
    const radios = [...host.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
    expect(radios.map((r) => r.value)).toEqual(['all', 'used', 'unused'])
    expect(radios.map((r) => r.checked)).toEqual([true, false, false])

    act(() => radios.find((r) => r.value === 'used')!.click())
    expect(
      [...host.querySelectorAll('.mr-pane-section__name')].map((b) => b.textContent),
    ).toEqual(['INSAG-7 report'])

    act(() => radios.find((r) => r.value === 'unused')!.click())
    expect(
      [...host.querySelectorAll('.mr-pane-section__name')].map((b) => b.textContent),
    ).toEqual(['Interview transcript'])

    act(() => radios.find((r) => r.value === 'all')!.click())
    expect(
      [...host.querySelectorAll('.mr-pane-section__name')].map((b) => b.textContent),
    ).toEqual(['INSAG-7 report', 'Interview transcript'])
  })

  it('says so plainly when the filter has nothing to show', () => {
    // One material, marked used, so the "Unused" filter has nothing to show.
    renderPane({
      materials: [MATERIAL],
      usage: {
        materials: [{ materialId: 'm1', title: 'INSAG-7 report', sectionIds: ['s1'], used: true }],
        used: 1,
        unused: 0,
      },
    })
    act(() => {
      ;[...host.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
        .find((r) => r.value === 'unused')!
        .click()
    })
    expect(host.querySelector('.mr-pane__filter-empty')?.textContent).toBe('Every source is used.')
  })

  it('offers no filter at all with zero materials — nothing to filter', () => {
    renderPane({ materials: [], usage: { materials: [], used: 0, unused: 0 } })
    expect(host.querySelector('[role="radiogroup"]')).toBeNull()
  })

  // Icon-only now (the 2026-08-21 audit's (b)) — the tree's own `+` idiom
  // (`ProjectTree.tsx`'s `.pt-add-btn`), so "Add material" lives in `aria-label`/`title`
  // rather than on screen.
  it('carries an icon-only "Add material" header action that creates and reveals a new source', () => {
    const onAddMaterial = vi.fn()
    renderPane({ onAddMaterial })
    const add = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.getAttribute('aria-label') === 'Add material',
    )!
    expect(tooltipTextOf(add)).toBe('Add material')
    expect(add.textContent).toBe('')
    act(() => add.click())
    expect(onAddMaterial).toHaveBeenCalled()
  })

  it('the empty state carries its OWN icon-only "Add material" button too, replacing "Open Materials"', () => {
    const onAddMaterial = vi.fn()
    renderPane({ materials: [], onAddMaterial })
    const buttons = [...host.querySelectorAll<HTMLButtonElement>('button')].filter(
      (b) => b.getAttribute('aria-label') === 'Add material',
    )
    // The header's own button (always present) plus the empty state's own.
    expect(buttons).toHaveLength(2)
    act(() => buttons[1]!.click())
    expect(onAddMaterial).toHaveBeenCalled()
    expect([...host.querySelectorAll('button')].some((b) => b.textContent === 'Open Materials')).toBe(false)
  })
})

describe('linking stays ADR 0020, completed from wherever you are reading', () => {
  const target = { sectionId: 's1', start: 0, end: 8, quote: 'reactor' }

  it('states the pending target ONCE, at the pane\'s own header, in the dock banner\'s words', () => {
    renderPane({ passageTarget: target, expandedIds: new Set(['m1', 'm2']) })
    // One instance for the whole pane, not one per section.
    expect(host.querySelectorAll('.mr-target')).toHaveLength(1)
    expect(host.querySelector('.mr-target__label')?.textContent).toBe('Linking from the script')
    expect(host.querySelector('.mr-target__quote')?.textContent).toContain('reactor')
  })

  it('shows a compact "Link selection" button under each expanded body, not the full banner', () => {
    renderPane({ passageTarget: target, expandedIds: new Set(['m1', 'm2']) })
    const buttons = [...host.querySelectorAll<HTMLButtonElement>('.mr-body__link')]
    expect(buttons).toHaveLength(2)
    expect(buttons.every((b) => b.textContent === 'Link selection')).toBe(true)
    // The full banner's own action row never renders inside the pane's bodies.
    expect(host.querySelectorAll('.mr-target__actions')).toHaveLength(0)
  })

  it('enables the compact button only for a real grapheme-safe selection, and passes it on', () => {
    const link = vi.fn(() => 'new-link')
    renderPane({ passageTarget: target, expandedIds: new Set(['m1']), onLinkPassage: link })
    const button = host.querySelector<HTMLButtonElement>('.mr-body__link')!
    expect(button.disabled).toBe(true)

    // The idiom the shipped passage tests use: React's select plugin listens for
    // `selectionchange` on the document plus a key/mouse event, not for a raw `select`.
    body().setSelectionRange(4, 14)
    act(() => {
      body().focus()
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      body().dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    expect(button.disabled).toBe(false)
    act(() => button.click())
    expect(link).toHaveBeenCalledWith('m1', 4, 14)
  })

  it('refuses a collapsed selection — a link needs words, not a caret', () => {
    const link = vi.fn(() => null)
    renderPane({ passageTarget: target, expandedIds: new Set(['m1']), onLinkPassage: link })
    body().setSelectionRange(6, 6)
    act(() => {
      body().focus()
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      body().dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    expect(host.querySelector<HTMLButtonElement>('.mr-body__link')!.disabled).toBe(true)
  })

  it('takes the caret when exactly one section is expanded and a link starts', () => {
    renderPane({ passageTarget: target, expandedIds: new Set(['m1']), focusToken: 0 })
    expect(document.activeElement).not.toBe(body())
    act(() => {
      root.render(
        <ReadBesidePane
          {...paneProps({ passageTarget: target, expandedIds: new Set(['m1']), focusToken: 1 })}
        />,
      )
    })
    expect(document.activeElement).toBe(body())
  })

  it('steals no caret when several sections are expanded — there is no single "the" surface', () => {
    renderPane({ passageTarget: target, expandedIds: new Set(['m1', 'm2']), focusToken: 0 })
    act(() => {
      root.render(
        <ReadBesidePane
          {...paneProps({
            passageTarget: target,
            expandedIds: new Set(['m1', 'm2']),
            focusToken: 1,
          })}
        />,
      )
    })
    for (const textarea of host.querySelectorAll<HTMLTextAreaElement>('.mr-text')) {
      expect(document.activeElement).not.toBe(textarea)
    }
  })

  it('shows each link with both quotes and both endpoint states', () => {
    renderPane({
      expandedIds: new Set(['m1']),
      passageLinksFor: (id) => (id === 'm1' ? [LINK] : []),
    })
    const row = host.querySelector('.mr-link')!
    expect(row.textContent).toContain('commission')
    expect(row.textContent).toContain('reactor')
    expect(host.querySelector('.mr-link__state')?.textContent).toBe(
      'Source attached · Script attached',
    )
  })
})

describe('a source is never shown by its id', () => {
  it('names an untitled Material in the writer’s own words', () => {
    expect(materialName({ ...MATERIAL, title: '   ' })).toBe('Untitled material')
    expect(materialName(MATERIAL)).toBe('INSAG-7 report')
  })
})
