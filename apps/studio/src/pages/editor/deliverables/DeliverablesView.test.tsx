import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createScreenNote,
  createShotRow,
  deliverablesOf,
  editScreenNote,
  editShotRow,
  setShortPlanField,
  withDeliverables,
  type Deliverables,
  type Format,
  type StudioDocument,
  type Translation,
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
        onPullSourceQuote={() => {}}
        onRemoveScreenNote={() => {}}
        onEditShotRow={() => {}}
        onRemoveShotRow={() => {}}
        onSetSectionDelivery={() => {}}
        onLocateSection={() => {}}
        onLinkSourcePassage={() => {}}
        onOpenMaterial={() => {}}
        onAddTranslation={() => 't-new'}
        onRemoveTranslation={() => {}}
        onSetTranslationLanguage={() => {}}
        onSetTranslationSection={() => {}}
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

/** Mark a passage as a shot row over a document (ADR 0025 addendum). */
let shotSeq = 0
function withShot(
  document: StudioDocument,
  sectionId: string,
  start: number,
  end: number,
  fields: Partial<Record<'visual' | 'footageType' | 'source' | 'notes', string>> = {},
): { document: StudioDocument; rowId: string } {
  shotSeq += 1
  const rowId = `sh-${shotSeq}`
  let next = createShotRow(document, sectionId, start, end, { rowId, anchorId: `sha-${shotSeq}`, now: NOW })
  for (const [field, value] of Object.entries(fields)) {
    next = editShotRow(next, rowId, field as 'visual', value)
  }
  return { document: next, rowId }
}

describe('the shot list', () => {
  it('groups by section (delivery per section) with no passage rows until a mark is added', () => {
    render(doc(), 'deliverable.shot-list')
    // Both sections show as groups (delivery is per-section), but no passage rows yet.
    expect(host.querySelectorAll('.dl-shot-group')).toHaveLength(2)
    expect(host.querySelectorAll('[data-shot-row-id]')).toHaveLength(0)
  })

  it('adds one row per mark, in script order — never one-per-section', () => {
    // Two marks in s1 and one in s2; s1 before s2, and within s1 the earlier mark first.
    let document = doc()
    ;({ document } = withShot(document, 's2', 0, 3)) // marked first, but s2 comes second
    ;({ document } = withShot(document, 's1', 4, 11)) // "reactor" (later in s1)
    ;({ document } = withShot(document, 's1', 0, 3)) // "The" (earlier in s1)
    render(document, 'deliverable.shot-list')
    const passages = [...host.querySelectorAll('.dl-table__passage')].map((el) => el.textContent)
    expect(passages).toHaveLength(3)
    expect(passages[0]).toContain('The')
    expect(passages[1]).toContain('reactor')
    expect(passages[2]).toContain('The')
    // Still two section groups: the two passages nest under s1's group, not two s1 groups.
    expect(host.querySelectorAll('.dl-shot-group')).toHaveLength(2)
  })

  it('names the type column "Footage type", never "Shot type"; the passage leads', () => {
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list')
    const headers = [...host.querySelectorAll('.dl-table thead th')].map((th) => th.textContent)
    expect(headers).toEqual(['#', 'Passage', 'Visual', 'Footage type', 'Source', 'Notes', 'Remove'])
    expect(headers).not.toContain('Shot type')
    expect(headers).not.toContain('Camera')
  })

  it('offers the pack’s footage vocabulary on a row, not a hardcoded one', () => {
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list')
    // The row's footage select (a passage row carries `data-shot-row-id`; the section
    // banner's delivery select does not).
    const footage = host.querySelector('[data-shot-row-id] .dl-select')
    const optionValues = [...(footage?.querySelectorAll('option') ?? [])].map((o) => o.value)
    expect(optionValues).toEqual(['', ...PROFILE.footageTypes.map((type) => type.id)])
  })

  it('states the DELIVERY per section, and nothing when the pack declares none', () => {
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list')
    const delivery = host.querySelector('.dl-shot-group__delivery select')
    expect([...(delivery?.querySelectorAll('option') ?? [])].map((o) => o.textContent)).toContain(
      'To camera 2',
    )
    // A production with no delivery vocabulary shows no per-section delivery control.
    render(document, 'deliverable.shot-list', { profile: { ...PROFILE, deliveryMarks: [] } })
    expect(host.querySelector('.dl-shot-group__delivery')).toBeNull()
  })

  it('the section banner is a LOCATOR — it jumps to the writing, it does not open a copy', () => {
    const onLocateSection = vi.fn()
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list', { onLocateSection })
    act(() => (host.querySelector('.dl-shot-group__section') as HTMLButtonElement).click())
    expect(onLocateSection).toHaveBeenCalledWith('s1')
  })

  it('types into a cell through the shot-row edit door, by row id', () => {
    const onEditShotRow = vi.fn()
    const { document, rowId } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list', { onEditShotRow })
    const input = host.querySelector('.dl-table tbody .dl-input') as HTMLInputElement
    act(() => {
      const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
      descriptor?.set?.call(input, 'Archive of the control room')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(onEditShotRow).toHaveBeenCalledTimes(1)
    expect(onEditShotRow).toHaveBeenCalledWith(rowId, 'visual', 'Archive of the control room')
  })

  it('removes a shot row by its id', () => {
    const onRemoveShotRow = vi.fn()
    const { document, rowId } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list', { onRemoveShotRow })
    act(() => (host.querySelector('.dl-shot-remove') as HTMLButtonElement).click())
    expect(onRemoveShotRow).toHaveBeenCalledWith(rowId)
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
    // Scoped to the card's OWN two slots (direct children), because a quote card also
    // carries its authored-quote field inside `.dl-quote-edit` (de-personalization #5),
    // whose "The quote" label is the studio's and not the pack's.
    const slotLabels = () =>
      [...host.querySelectorAll('.dl-note-card__fields > .dl-labelled > span')].map(
        (el) => el.textContent,
      )
    render(withNote('lower-third'), 'deliverable.on-screen-text')
    expect(slotLabels()).toEqual(['Name', 'Role'])

    render(withNote('quote-card'), 'deliverable.quote-cards')
    expect(slotLabels()).toEqual(['Speaker', 'Source'])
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
    document = createShotRow(document, 's1', 4, 11, { rowId: 'shot-1', anchorId: 'shot-a1', now: NOW }) // "reactor"
    return editShotRow(document, 'shot-1', 'visual', 'Archive, control room')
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

/* ---- shorts: four words, an honest clock, and a drawing (ADR 0030) ----------- */

describe('the Shorts export view', () => {
  const FORMAT: Format = {
    id: 'format.long-video',
    family: 'long-video',
    label: 'Video script',
    lengthUnit: 'run-min',
    tempoWpm: 150,
    editorSurface: 'teleprompter',
    structureTemplate: [],
    timelineLanes: ['sections'],
    previewLenses: [],
    shipPresets: [],
    repurposeTargets: [],
    methodTags: [],
  }

  function marked(): StudioDocument {
    const document = doc({
      sections: [
        { id: 's1', role: 'hook', title: 'Hook', body: 'The reactor was already unstable.', reel: true },
        { id: 's2', title: 'Context', body: 'The test had been delayed. Nobody stopped it.' },
      ],
    })
    let value = deliverablesOf(document)
    value = setShortPlanField(value, 's1', 'title', 'The 2 a.m. test')
    value = setShortPlanField(value, 's1', 'hook', 'It was already too late.')
    value = setShortPlanField(value, 's1', 'coverLine', 'The clock on the wall.')
    value = setShortPlanField(value, 's1', 'caption', 'The 30 seconds that mattered. #shorts')
    return withDeliverables(document, value)
  }

  it('offers all four of a short’s words, and no hashtag field of its own', () => {
    render(marked(), 'deliverable.shorts')
    const labels = [...host.querySelectorAll('.dl-short .w-label')].map((el) => el.textContent)
    expect(labels).toEqual(['Title', 'Hook', 'Cover line', 'Caption'])
    // R9: the caption carries hashtags on every platform researched, so a second
    // hashtag field would be a duplicate. Its absence is a decision.
    expect(labels).not.toContain('Hashtags')
  })

  it('states each marked short’s OWN estimated duration as m:ss', () => {
    render(marked(), 'deliverable.shorts', { format: FORMAT })
    const clock = host.querySelector('.dl-short__clock')?.textContent ?? ''
    expect(clock).toMatch(/^\d+:\d{2}$/)
    expect(clock).not.toBe('0:00')
  })

  it('draws a 9:16 frame for the selected short, with its words in place', () => {
    render(marked(), 'deliverable.shorts', { format: FORMAT })
    const frame = host.querySelector('.dl-sframe')
    expect(frame).not.toBeNull()
    expect(host.querySelector('.dl-sframe__cover')?.textContent).toContain('The clock on the wall.')
    expect(host.querySelector('.dl-sframe__title')?.textContent).toContain('The 2 a.m. test')
    expect(host.querySelector('.dl-sframe__caption')?.textContent).toContain('#shorts')
    // The aspect comes from the PACK, never from the component.
    const plate = host.querySelector<HTMLElement>('.dl-sframe__plate')
    expect(plate?.style.getPropertyValue('--dl-sframe-aspect')).toBe(
      `${PROFILE.shortFrame.aspectWidth} / ${PROFILE.shortFrame.aspectHeight}`,
    )
  })

  it('says it is a drawing, and draws nothing it does not have', () => {
    render(marked(), 'deliverable.shorts', { format: FORMAT })
    const text = host.textContent ?? ''
    expect(text).toContain('A drawing, not the real thing')
    // No image anywhere — the plate and the two chrome bars are plainly placeholders,
    // and they are hidden from the accessibility tree because they mean nothing.
    expect(host.querySelectorAll('img')).toHaveLength(0)
    expect(host.querySelector('.dl-sframe__ground')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.dl-sframe__chrome')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('names its empty slots honestly rather than drawing a blank frame', () => {
    const bare = doc({
      sections: [{ id: 's1', title: 'Hook', body: 'One.', reel: true }],
    })
    render(bare, 'deliverable.shorts', { format: FORMAT })
    const text = host.textContent ?? ''
    expect(text).toContain('No title yet')
    expect(text).toContain('No cover line yet')
    expect(text).toContain('No caption yet')
  })

  it('says in the writer’s own word what is missing when nothing is marked', () => {
    render(doc(), 'deliverable.shorts')
    expect(host.querySelector('.dl-empty')?.textContent).toContain('Mark a section as a Short')
    expect(host.querySelector('.dl-sframe')).toBeNull()
  })
})

/* ---- a quote card's one authored field and source pull (de-personalization #5) --- */

describe('a quote card carries an outside voice, with a source pull', () => {
  const SAID = 'Eight rods remained where fifteen were required.'

  /** A card over "reactor" in s1, with a Material linked to those exact words. */
  function linked(quotation = SAID): StudioDocument {
    const base = doc({
      materials: [
        { id: 'm1', title: 'INSAG-7 report', source: 'IAEA, 1992', body: 'x', quotation },
      ],
      passageLinks: [
        {
          id: 'l1',
          material: { id: 'ma', materialId: 'm1', start: 0, end: 1, quote: 'x', prefix: '', suffix: '', state: 'attached' },
          manuscript: { id: 'mb', sectionId: 's1', start: 0, end: 20, quote: 'y', prefix: '', suffix: '', state: 'attached' },
          createdAt: NOW,
        },
      ],
    })
    return createScreenNote(base, 's1', 4, 11, 'quote-card', {
      noteId: 'n1', anchorId: 'a1', now: NOW,
    })
  }

  const field = () => host.querySelector<HTMLTextAreaElement>('.dl-quote-edit__field')
  const pullText = () => host.querySelector('.dl-quote-edit__pull')?.textContent ?? ''
  const pullButtons = () =>
    [...host.querySelectorAll('.dl-quote-edit__pull button')].map((button) => button.textContent)

  it('gives ONE editable quote field, empty for a new card — the writer authors it', () => {
    render(linked(), 'deliverable.quote-cards')
    const box = field()!
    expect(box.readOnly).toBe(false)
    expect(box.disabled).toBe(false)
    expect(box.value).toBe('')
    // The three-state chooser is gone: no radiogroup naming three texts (ADR 0032 undone).
    expect(host.querySelector('[role="radiogroup"]')).toBeNull()
  })

  it('offers the source pull when a linked Material records a quotation', () => {
    render(linked(), 'deliverable.quote-cards')
    expect(pullButtons()).toContain('Pull the source’s exact words')
    expect(pullText()).toContain('INSAG-7 report')
  })

  it('offers the way to LINK when nothing is linked yet', () => {
    render(
      createScreenNote(doc(), 's1', 4, 11, 'quote-card', { noteId: 'n1', anchorId: 'a1', now: NOW }),
      'deliverable.quote-cards',
    )
    expect(pullText()).toContain('Link these words to a source passage')
    expect(pullButtons()).toContain('Link source passage')
  })

  it('offers the way to the SOURCE when the link records no quotation', () => {
    render(linked('   '), 'deliverable.quote-cards')
    expect(pullText()).toContain('records no direct quotation')
    expect(pullButtons()).toContain('Open the source')
  })

  it('draws ONE preview — the card’s words and a picture SLOT, never a file', () => {
    const authored = editScreenNote(linked(), 'n1', 'quoteText', 'The reactor was untested.')
    render(authored, 'deliverable.quote-cards')
    expect(host.querySelectorAll('.dl-preview')).toHaveLength(1)
    // The preview names WHERE the card sits by the highlighted passage (the position)…
    expect(host.querySelector('.dl-preview__for')?.textContent).toContain('reactor')
    // …and draws WHAT it says — the authored words, not the script's.
    expect(host.querySelector('.dl-frame__quote')?.textContent).toContain('The reactor was untested.')
    expect(host.querySelector('.dl-frame__slot')).not.toBeNull()
    expect(host.querySelectorAll('.dl-frame img')).toHaveLength(0)
  })
})

/* ---- translations, and captions per language (de-personalization #6) --------- */

describe('translations of the script, aligned by section', () => {
  const arabic: Translation = {
    id: 't1',
    language: 'Arabic',
    sections: { s1: 'كان المفاعل غير مستقر.' },
  }

  it('empty state offers a language and says what goes here', () => {
    render(doc(), 'deliverable.translations')
    expect([...host.querySelectorAll('button')].map((b) => b.textContent)).toContain('Add a language')
    expect(host.querySelector('.dl-empty')?.textContent).toContain('Add a language')
    expect(host.querySelector('.dl-tr')).toBeNull()
  })

  it('lists a language and gives one editor per section, aligned to the script', () => {
    render(doc({ translations: [arabic] }), 'deliverable.translations')
    const name = host.querySelector<HTMLInputElement>('.dl-tr-name')
    expect(name?.value).toBe('Arabic')
    // One textarea per script section, in section order, holding this language's text.
    const fields = [...host.querySelectorAll<HTMLTextAreaElement>('.dl-tr-field')]
    expect(fields).toHaveLength(2)
    expect(fields[0]?.value).toBe('كان المفاعل غير مستقر.')
    expect(fields[1]?.value).toBe('')
    // The section titles name each editor.
    expect(host.querySelector('.dl-tr-sections')?.textContent).toContain('Hook')
    expect(host.querySelector('.dl-tr-sections')?.textContent).toContain('Context')
  })

  it('captions gain a language switcher only once a translation exists', () => {
    render(doc(), 'deliverable.captions')
    expect(host.querySelector('.dl-lang')).toBeNull()

    render(doc({ translations: [arabic] }), 'deliverable.captions')
    const select = host.querySelector<HTMLSelectElement>('.dl-lang__select')
    expect(select).not.toBeNull()
    const options = [...(select?.options ?? [])].map((o) => o.textContent)
    expect(options).toEqual(['Original (the script)', 'Arabic'])
  })
})
