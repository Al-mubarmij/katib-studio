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
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { type MaterialItem, type MaterialPassageLink } from '@katib/core'
import {
  MaterialView,
  ReadBesidePane,
  materialName,
  type ReadBesidePaneProps,
} from './MaterialReader'

const MATERIAL: MaterialItem = {
  id: 'm1',
  title: 'INSAG-7 report',
  source: 'IAEA, 1992',
  body: 'The commission found a positive void coefficient at low power.',
  quotation: 'Eight rods remained where fifteen were required.',
  rights: 'Quoted under fair dealing',
}

const MATERIAL_B: MaterialItem = {
  id: 'm2',
  title: 'Interview transcript',
  source: '',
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
  onEdit: NOOP,
  passageLinks: [] as MaterialPassageLink[],
  passageTarget: null,
  onCancelPassageTarget: NOOP,
  onLinkPassage: () => null,
  onJumpPassage: NOOP,
  onUnlinkPassage: NOOP,
}

const body = (): HTMLTextAreaElement => host.querySelector<HTMLTextAreaElement>('.mr-text')!

function paneProps(overrides: Partial<ReadBesidePaneProps> = {}): ReadBesidePaneProps {
  return {
    materials: [MATERIAL, MATERIAL_B],
    expandedIds: new Set<string>(),
    onToggleExpanded: NOOP,
    onEdit: NOOP,
    passageLinksFor: () => [],
    passageTarget: null,
    onCancelPassageTarget: NOOP,
    onLinkPassage: () => null,
    onJumpPassage: NOOP,
    onUnlinkPassage: NOOP,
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

describe('a Material gets a real reading surface', () => {
  it('shows the body and every recorded field, and the body is editable', () => {
    act(() => {
      root.render(
        <MaterialView {...shared} onReadBeside={NOOP} besideOpen={false} focusToken={0} />,
      )
    })
    expect(body().value).toContain('positive void coefficient')
    expect(body().readOnly).toBe(false)
    const labels = [...host.querySelectorAll('.mr-field__label')].map((el) => el.textContent)
    expect(labels).toEqual(['Title', 'Source', 'Direct quotation', 'Rights'])
  })

  it('carries a VISIBLE way into the pane, and says which state it is in', () => {
    const readBeside = vi.fn()
    act(() => {
      root.render(
        <MaterialView {...shared} onReadBeside={readBeside} besideOpen={false} focusToken={0} />,
      )
    })
    const button = host.querySelector<HTMLButtonElement>('.mr-head__beside')!
    expect(button.textContent).toBe('Read beside the script')
    expect(button.getAttribute('aria-pressed')).toBe('false')
    act(() => button.click())
    expect(readBeside).toHaveBeenCalledWith('m1')

    act(() => {
      root.render(
        <MaterialView {...shared} onReadBeside={readBeside} besideOpen focusToken={0} />,
      )
    })
    const pressed = host.querySelector<HTMLButtonElement>('.mr-head__beside')!
    expect(pressed.textContent).toBe('Stop reading beside the script')
    expect(pressed.getAttribute('aria-pressed')).toBe('true')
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
    expect(body().placeholder).toBe('Paste the research document here — it can be as long as it needs to be.')
  })

  it('carries no placeholder in the pane once the body holds text', () => {
    renderPane({ expandedIds: new Set(['m1']) })
    expect(body().hasAttribute('placeholder')).toBe(false)
  })

  it('shows the SAME editable hint in the pane as the full page (ADR 0040 second addendum: one field stack, two mounts)', () => {
    renderPane({ materials: [{ ...MATERIAL, body: '' }], expandedIds: new Set(['m1']) })
    expect(body().placeholder).toBe('Paste the research document here — it can be as long as it needs to be.')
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
    const headings = [...host.querySelectorAll('.mr-pane-section__toggle')].map((b) => b.textContent)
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
      (b) => b.textContent === 'Add material',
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
    const button = toggleFor('m1')
    expect(button.querySelector('bdi')).not.toBeNull()
    expect(button.textContent).toBe('Untitled material')
  })
})

describe('the pane is EDITABLE (ADR 0040 second addendum)', () => {
  it('offers the SAME field set the full page does, once expanded', () => {
    // Collapsed sections stay mounted (only their region is `hidden`), so a single
    // material keeps this query unambiguous rather than picking up a second, hidden
    // copy of the same four labels.
    renderPane({ materials: [MATERIAL], expandedIds: new Set(['m1']) })
    for (const textarea of host.querySelectorAll<HTMLTextAreaElement>('.mr-text')) {
      expect(textarea.readOnly).toBe(false)
    }
    const labels = [...host.querySelectorAll('.mr-field__label')].map((el) => el.textContent)
    expect(labels).toEqual(['Title', 'Source', 'Direct quotation', 'Rights'])
  })

  it('types into the Title field and it reaches onEdit — the manuscript is not the only editable surface any more', () => {
    const onEdit = vi.fn()
    renderPane({ expandedIds: new Set(['m1']), onEdit })
    const title = host.querySelector<HTMLInputElement>('#mr-pane-m1-title')!
    const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
    act(() => {
      descriptor.set?.call(title, 'A renamed source')
      title.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'A renamed source' }))
    })
    expect(onEdit).toHaveBeenCalledWith('m1', { title: 'A renamed source' })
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

  it('types into Source, Direct quotation and Rights, and each reaches onEdit', () => {
    const onEdit = vi.fn()
    renderPane({ expandedIds: new Set(['m1']), onEdit })
    const inputDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
    const areaDescriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!

    const source = host.querySelector<HTMLInputElement>('#mr-pane-m1-source')!
    act(() => {
      inputDescriptor.set?.call(source, 'A new citation')
      source.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'A new citation' }))
    })
    expect(onEdit).toHaveBeenCalledWith('m1', { source: 'A new citation' })

    const quotation = host.querySelector<HTMLTextAreaElement>('#mr-pane-m1-quotation')!
    act(() => {
      areaDescriptor.set?.call(quotation, 'Exact words')
      quotation.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'Exact words' }))
    })
    expect(onEdit).toHaveBeenCalledWith('m1', { quotation: 'Exact words' })

    const rights = host.querySelector<HTMLInputElement>('#mr-pane-m1-rights')!
    act(() => {
      inputDescriptor.set?.call(rights, 'CC BY 4.0')
      rights.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'CC BY 4.0' }))
    })
    expect(onEdit).toHaveBeenCalledWith('m1', { rights: 'CC BY 4.0' })
  })

  it('keeps the full page and the pane\'s own DOM ids apart, so a global lookup cannot focus the wrong mount', () => {
    renderPane({ expandedIds: new Set(['m1']) })
    expect(host.querySelector('#mr-pane-m1-title')).not.toBeNull()
    expect(host.querySelector('#mv-m1-title')).toBeNull()
  })

  it('says what it is, and offers the way out', () => {
    const close = vi.fn()
    renderPane({ onClose: close })
    expect(host.querySelector('.mr-pane__title')?.textContent).toBe('Materials')
    const closeButton = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent === 'Close',
    )!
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

  it('filters which sections render, All · Used · Unused, with radio semantics', () => {
    renderPane({ usage })
    // A REAL native radio per option (accessibility audit fix) — `role="radio"` no
    // longer exists to select on; `type="radio"` and its own `checked` state do.
    const radios = [...host.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
    expect(radios.map((r) => r.value)).toEqual(['all', 'used', 'unused'])
    expect(radios.map((r) => r.checked)).toEqual([true, false, false])

    act(() => radios.find((r) => r.value === 'used')!.click())
    expect(
      [...host.querySelectorAll('.mr-pane-section__toggle')].map((b) => b.textContent),
    ).toEqual(['INSAG-7 report'])

    act(() => radios.find((r) => r.value === 'unused')!.click())
    expect(
      [...host.querySelectorAll('.mr-pane-section__toggle')].map((b) => b.textContent),
    ).toEqual(['Interview transcript'])

    act(() => radios.find((r) => r.value === 'all')!.click())
    expect(
      [...host.querySelectorAll('.mr-pane-section__toggle')].map((b) => b.textContent),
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

  it('carries an "Add material" header action that creates and reveals a new source', () => {
    const onAddMaterial = vi.fn()
    renderPane({ onAddMaterial })
    const add = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent === 'Add material',
    )!
    act(() => add.click())
    expect(onAddMaterial).toHaveBeenCalled()
  })

  it('the empty state carries its OWN "Add material" button too, replacing "Open Materials"', () => {
    const onAddMaterial = vi.fn()
    renderPane({ materials: [], onAddMaterial })
    const buttons = [...host.querySelectorAll<HTMLButtonElement>('button')].filter(
      (b) => b.textContent === 'Add material',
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
