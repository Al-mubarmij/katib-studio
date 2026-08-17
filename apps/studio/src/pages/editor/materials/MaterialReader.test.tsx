/**
 * The research reading surface and the read-beside pane (ADR 0031, N4).
 *
 * What these pin is the ADR's promises, not the pixels: the pane is READ-ONLY so the
 * manuscript stays the only editable canvas; both mounts complete an ADR 0020 link from
 * a selection through the SAME code the dock uses; the pending target is stated in the
 * same words; and starting a link while a surface is showing puts the caret in it.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { type MaterialItem, type MaterialPassageLink } from '@katib/core'
import { MaterialView, ReadBesidePane, materialName } from './MaterialReader'

const MATERIAL: MaterialItem = {
  id: 'm1',
  title: 'INSAG-7 report',
  source: 'IAEA, 1992',
  body: 'The commission found a positive void coefficient at low power.',
  quotation: 'Eight rods remained where fifteen were required.',
  rights: 'Quoted under fair dealing',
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
  host = document.createElement('div')
  document.body.appendChild(host)
  act(() => {
    root = createRoot(host)
  })
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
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

describe('the companion pane is read-only', () => {
  it('cannot be typed into — the manuscript stays the only editable canvas', () => {
    act(() => {
      root.render(
        <ReadBesidePane {...shared} onClose={NOOP} onOpenFull={NOOP} focusToken={0} />,
      )
    })
    expect(body().readOnly).toBe(true)
    expect(body().value).toContain('positive void coefficient')
    // No field of the record is offered for editing here.
    expect(host.querySelectorAll('input')).toHaveLength(0)
    expect(host.querySelectorAll('textarea:not([readonly])')).toHaveLength(0)
  })

  it('says what it is, and offers the way out and the way to the full view', () => {
    const close = vi.fn()
    const openFull = vi.fn()
    act(() => {
      root.render(
        <ReadBesidePane {...shared} onClose={close} onOpenFull={openFull} focusToken={0} />,
      )
    })
    expect(host.querySelector('.mr-pane__note')?.textContent).toContain('Reading only')
    expect(host.querySelector('.mr-pane__title')?.textContent).toContain('INSAG-7 report')
    act(() => host.querySelector<HTMLButtonElement>('.mr-pane__close')!.click())
    expect(close).toHaveBeenCalled()
    act(() => {
      ;[...host.querySelectorAll<HTMLButtonElement>('button')]
        .find((b) => b.textContent === 'Open in full')!
        .click()
    })
    expect(openFull).toHaveBeenCalledWith('m1')
  })
})

describe('linking stays ADR 0020, completed from wherever you are reading', () => {
  const target = { sectionId: 's1', start: 0, end: 8, quote: 'reactor' }

  it('states the pending target in the same words the dock banner uses', () => {
    act(() => {
      root.render(
        <ReadBesidePane
          {...shared}
          passageTarget={target}
          onClose={NOOP}
          onOpenFull={NOOP}
          focusToken={0}
        />,
      )
    })
    expect(host.querySelector('.mr-target__label')?.textContent).toBe('Linking from the script')
    expect(host.querySelector('.mr-target__quote')?.textContent).toContain('reactor')
  })

  it('offers the link only for a real grapheme-safe selection, and passes it on', () => {
    const link = vi.fn(() => 'new-link')
    act(() => {
      root.render(
        <ReadBesidePane
          {...shared}
          passageTarget={target}
          onLinkPassage={link}
          onClose={NOOP}
          onOpenFull={NOOP}
          focusToken={0}
        />,
      )
    })
    const button = [...host.querySelectorAll<HTMLButtonElement>('.mr-target__actions button')][0]!
    expect(button.textContent).toBe('Link selection')
    expect(button.disabled).toBe(true)

    // The idiom the shipped passage tests use: React's select plugin listens for
    // `selectionchange` on the document plus a key/mouse event, not for a raw `select`.
    body().setSelectionRange(4, 14)
    act(() => {
      body().focus()
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      body().dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    const armed = [...host.querySelectorAll<HTMLButtonElement>('.mr-target__actions button')][0]!
    expect(armed.disabled).toBe(false)
    act(() => armed.click())
    expect(link).toHaveBeenCalledWith('m1', 4, 14)
  })

  it('refuses a collapsed selection — a link needs words, not a caret', () => {
    const link = vi.fn(() => null)
    act(() => {
      root.render(
        <ReadBesidePane
          {...shared}
          passageTarget={target}
          onLinkPassage={link}
          onClose={NOOP}
          onOpenFull={NOOP}
          focusToken={0}
        />,
      )
    })
    body().setSelectionRange(6, 6)
    act(() => {
      body().focus()
      document.dispatchEvent(new Event('selectionchange', { bubbles: true }))
      body().dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'ArrowRight' }))
    })
    expect([...host.querySelectorAll<HTMLButtonElement>('.mr-target__actions button')][0]!.disabled).toBe(true)
  })

  it('takes the caret when a link is started while it is showing', () => {
    act(() => {
      root.render(
        <ReadBesidePane
          {...shared}
          passageTarget={target}
          onClose={NOOP}
          onOpenFull={NOOP}
          focusToken={0}
        />,
      )
    })
    expect(document.activeElement).not.toBe(body())
    act(() => {
      root.render(
        <ReadBesidePane
          {...shared}
          passageTarget={target}
          onClose={NOOP}
          onOpenFull={NOOP}
          focusToken={1}
        />,
      )
    })
    expect(document.activeElement).toBe(body())
  })

  it('shows each link with both quotes and both endpoint states', () => {
    act(() => {
      root.render(
        <ReadBesidePane
          {...shared}
          passageLinks={[LINK]}
          onClose={NOOP}
          onOpenFull={NOOP}
          focusToken={0}
        />,
      )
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
