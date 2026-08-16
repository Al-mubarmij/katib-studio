import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createScreenNote,
  deliverablesOf,
  editScreenNote,
  setShotRowField,
  withDeliverables,
  type Deliverables,
  type StudioDocument,
} from '@katib/core'
import { LONG_VIDEO_DELIVERABLES_PROFILE } from '@katib/packs'
import { DeliverablesView } from './DeliverablesView'

const NOW = '2026-08-16T00:00:00.000Z'
const PROFILE = LONG_VIDEO_DELIVERABLES_PROFILE

function doc(partial: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Why Chernobyl Exploded',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: 's1', role: 'hook', title: 'Hook', body: 'The reactor was already unstable.' },
      { id: 's2', title: 'Context', body: 'The test had been delayed. Nobody stopped it.' },
    ],
    createdAt: NOW,
    updatedAt: NOW,
    ...partial,
  }
}

let host: HTMLDivElement
let root: Root

function render(document: StudioDocument, activeId: string | null, over: Partial<Parameters<typeof DeliverablesView>[0]> = {}) {
  act(() => {
    root.render(
      <DeliverablesView
        document={document}
        format={null}
        profile={PROFILE}
        deliverables={deliverablesOf(document)}
        activeId={activeId}
        onEdit={() => {}}
        onEditScreenNote={() => {}}
        onRemoveScreenNote={() => {}}
        onLocateSection={() => {}}
        onOpen={() => {}}
        {...over}
      />,
    )
  })
}

beforeEach(() => {
  host = window.document.createElement('div')
  window.document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('the Deliverables overview', () => {
  it('lists every output the project type declares, and opens one', () => {
    const onOpen = vi.fn()
    render(doc(), null, { onOpen })
    const rows = [...host.querySelectorAll('.dl-overview__row')]
    expect(rows).toHaveLength(PROFILE.nodes.length)
    expect(rows.map((row) => row.querySelector('.dl-overview__label')?.textContent)).toEqual(
      PROFILE.nodes.map((node) => node.label),
    )
    act(() => (rows[0] as HTMLButtonElement).click())
    expect(onOpen).toHaveBeenCalledWith('deliverable.shot-list')
  })
})

describe('the shot list', () => {
  it('has one row per section, in order, including an empty one', () => {
    render(doc({ sections: [...doc().sections, { id: 's3', title: 'CTA', body: '' }] }), 'deliverable.shot-list')
    const rows = [...host.querySelectorAll('.dl-table tbody tr')]
    expect(rows).toHaveLength(3)
    expect(rows.map((row) => row.querySelector('.dl-table__section')?.textContent)).toEqual([
      'Hook',
      'Context',
      'CTA',
    ])
  })

  it('names the type column "Footage type", never "Shot type"', () => {
    render(doc(), 'deliverable.shot-list')
    const headers = [...host.querySelectorAll('.dl-table thead th')].map((th) => th.textContent)
    expect(headers).toEqual(['#', 'Section', 'Visual', 'Footage type', 'Source', 'Notes'])
    expect(headers).not.toContain('Shot type')
  })

  it('offers the pack’s footage vocabulary, not a hardcoded one', () => {
    render(doc(), 'deliverable.shot-list')
    const options = [...(host.querySelector('.dl-select')?.querySelectorAll('option') ?? [])]
    expect(options.map((option) => option.value)).toEqual([
      '',
      ...PROFILE.footageTypes.map((type) => type.id),
    ])
  })

  it('a section name is a LOCATOR — it jumps to the writing, it does not open a copy', () => {
    const onLocateSection = vi.fn()
    render(doc(), 'deliverable.shot-list', { onLocateSection })
    act(() => (host.querySelector('.dl-locator') as HTMLButtonElement).click())
    expect(onLocateSection).toHaveBeenCalledWith('s1')
  })

  it('types into a cell through the one edit door, coalesced per field', () => {
    const onEdit = vi.fn()
    render(doc(), 'deliverable.shot-list', { onEdit })
    const input = host.querySelector('.dl-table tbody .dl-input') as HTMLInputElement
    act(() => {
      // React listens on its own value setter, so assigning `.value` directly would not
      // fire onChange. Going through the prototype descriptor is the standard way to
      // simulate real typing in a controlled input.
      const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
      descriptor?.set?.call(input, 'Archive of the control room')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onEdit.mock.calls[0]?.[1]).toBe('deliverables:shot:s1:visual')
  })
})

describe('the caption node', () => {
  it('says "Untimed draft" in its own header', () => {
    render(doc(), 'deliverable.captions')
    expect(host.querySelector('.dl-head__stamp')?.textContent).toBe('Untimed draft')
  })

  it('draws no timecode and offers no WebVTT or SRT anywhere on the page', () => {
    render(doc(), 'deliverable.captions')
    const text = host.textContent ?? ''
    expect(text).not.toContain('-->')
    expect(text).not.toContain('WEBVTT')
    expect(text).not.toMatch(/\d\d:\d\d:\d\d[.,]\d\d\d/)
  })

  it('states the norms with the body that published them', () => {
    render(doc(), 'deliverable.captions')
    const text = host.textContent ?? ''
    expect(text).toContain('Netflix')
    expect(text).toContain('BBC')
  })

  it('renders one row per derived caption', () => {
    render(doc(), 'deliverable.captions')
    // Three sentences across the two sections.
    expect(host.querySelectorAll('.dl-cue')).toHaveLength(3)
  })
})

describe('on-screen text and quote cards', () => {
  function withNote(kind: 'lower-third' | 'quote-card'): StudioDocument {
    const made = createScreenNote(doc(), 's1', 4, 11, kind, {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    return editScreenNote(made, 'n1', 'primary', 'Anatoly Dyatlov')
  }

  it('labels the two slots with the pack’s words, per kind', () => {
    render(withNote('lower-third'), 'deliverable.on-screen-text')
    const labels = [...host.querySelectorAll('.dl-labelled > span')].map((el) => el.textContent)
    expect(labels).toEqual(['Name', 'Role'])

    render(withNote('quote-card'), 'deliverable.quote-cards')
    const cardLabels = [...host.querySelectorAll('.dl-labelled > span')].map((el) => el.textContent)
    expect(cardLabels).toEqual(['Speaker', 'Source'])
  })

  it('shows the exact quote from the script, and never as an editable field', () => {
    render(withNote('lower-third'), 'deliverable.on-screen-text')
    expect(host.querySelector('.dl-quote')?.textContent).toContain('reactor')
    const values = [...host.querySelectorAll('input')].map((input) => input.value)
    expect(values).not.toContain('reactor')
  })

  it('each kind shows only its own entries, though both share one record', () => {
    const both = createScreenNote(withNote('lower-third'), 's2', 4, 8, 'quote-card', {
      noteId: 'n2',
      anchorId: 'a2',
      now: NOW,
    })
    render(both, 'deliverable.on-screen-text')
    expect(host.querySelectorAll('.dl-note-card')).toHaveLength(1)
    render(both, 'deliverable.quote-cards')
    expect(host.querySelectorAll('.dl-note-card')).toHaveLength(1)
  })

  it('says plainly when the words it was pinned to are gone', () => {
    const document = withNote('lower-third')
    const record = deliverablesOf(document)
    const detached: Deliverables = {
      ...record,
      screenNotes: record.screenNotes?.map((note) => ({
        ...note,
        anchor: { ...note.anchor, state: 'detached' as const },
      })),
    }
    render(withDeliverables(document, detached), 'deliverable.on-screen-text')
    expect(host.querySelector('.dl-warn--inline')?.textContent).toContain('no longer in the script')
  })

  it('draws a frame that says it is a drawing, and holds no image', () => {
    render(withNote('lower-third'), 'deliverable.on-screen-text')
    expect(host.querySelector('.dl-frame__caption')?.textContent).toContain('never a file')
    expect(host.querySelectorAll('.dl-frame img')).toHaveLength(0)
    expect(host.querySelector('.dl-frame__line1')?.textContent).toBe('Anatoly Dyatlov')
  })
})

describe('the handoff view', () => {
  function assembled(): StudioDocument {
    let document = createScreenNote(doc(), 's1', 4, 11, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    document = editScreenNote(document, 'n1', 'primary', 'Anatoly Dyatlov')
    document = editScreenNote(document, 'n1', 'secondary', 'Deputy chief engineer')
    return withDeliverables(
      document,
      setShotRowField(deliverablesOf(document), 's1', 'visual', 'Archive, control room'),
    )
  }

  it('offers NOTHING to type into or click — it cannot change the draft', () => {
    render(assembled(), 'deliverable.handoff')
    expect(host.querySelectorAll('input, textarea, select, button')).toHaveLength(0)
  })

  it('assembles the script with what goes over it, in the screenplay form', () => {
    render(assembled(), 'deliverable.handoff')
    const text = host.textContent ?? ''
    expect(text).toContain('The reactor was already unstable.')
    expect(text).toContain('Archive, control room')
    expect(text).toContain('LOWER THIRD: “Anatoly Dyatlov — Deputy chief engineer”')
  })

  it('labels its captions untimed as loudly as their own view does', () => {
    render(assembled(), 'deliverable.handoff')
    const stamps = [...host.querySelectorAll('.dl-head__stamp')].map((el) => el.textContent)
    expect(stamps).toContain('Read only')
    expect(stamps).toContain('Untimed draft')
  })
})
