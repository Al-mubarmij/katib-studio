import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createScreenNote,
  createShotRow,
  deliverablesOf,
  emptyPackaging,
  premiereTimeText,
  setPremiereAt,
  editScreenNote,
  editShotRow,
  quoteCardsText,
  setShortPlanField,
  withDeliverables,
  type Deliverables,
  type Format,
  type StudioDocument,
  type Translation,
} from '@katib/core'
import {
  deliverableListNodes,
  deliverableNodesFor,
  findFormat,
  LONG_VIDEO_DELIVERABLES_PROFILE,
  YOUTUBE_PACKAGING_PROFILE,
} from '@katib/packs'
import { HelpLinkProvider } from '@/shared/helpLink'
import { expectAxeClean } from '@/testA11y'
import { DeliverablesView } from './DeliverablesView'
import { exportLabelsFor } from './exportLabels'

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
      // Wrapped in the real provider (PublishView.test.tsx's own idiom) — outside one,
      // HelpLink renders nothing, which would make "does the Head carry one" untestable.
      <HelpLinkProvider openHelp={() => {}}>
        <DeliverablesView
          document={document}
          format={null}
          profile={PROFILE}
          // The full list on purpose: these cases test a node's own fields, and scope
          // per Format is proven in `formatScope.test.ts` and by the overview case below.
          nodes={PROFILE.nodes}
          deliverables={deliverablesOf(document)}
          documentWord="script"
          ownWords={[]}
          packaging={null}
          packagingProfile={null}
          activeId={activeId}
          onEdit={() => {}}
          onEditScreenNote={() => {}}
          onSetScreenNoteHold={() => {}}
          onPullSourceQuote={() => {}}
          onRemoveScreenNote={() => {}}
          onEditShotRow={() => {}}
          onRemoveShotRow={() => {}}
          onLocateSection={() => {}}
          onLinkSourcePassage={() => {}}
          onOpenMaterial={() => {}}
          onAddTranslation={() => 't-new'}
          onRemoveTranslation={() => {}}
          onSetTranslationLanguage={() => {}}
          onSetTranslationRegister={() => {}}
          onSetTranslationNumerals={() => {}}
          onSetTranslationSection={() => {}}
          onMarkTranslationReviewed={() => {}}
          onSetTranslationNote={() => {}}
          onSetTranslatorNote={() => {}}
          onRemoveDoNotTranslate={() => {}}
          onOpenAnchoredRecords={() => {}}
          onOpen={() => {}}
          {...over}
        />
      </HelpLinkProvider>,
    )
  })
}

/** Type into a controlled field the React way (PackagingView.test.tsx's own idiom). */
function setValue(field: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value')
  if (!descriptor?.set) throw new Error('value setter is unavailable')
  act(() => {
    descriptor.set?.call(field, value)
    field.dispatchEvent(new Event('input', { bubbles: true }))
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
    // Every node but Shorts to cut, whose one row stands among the document's own rows
    // in the tree (ADR 0247): the list is never shown twice.
    const listed = deliverableListNodes(PROFILE.nodes)
    const rows = [...host.querySelectorAll('.dl-overview__row')]
    expect(rows).toHaveLength(listed.length)
    expect(listed.length).toBe(PROFILE.nodes.length - 1)
    expect(rows.map((row) => row.querySelector('.dl-overview__label')?.textContent)).toEqual(
      listed.map((node) => node.label),
    )
    act(() => (rows[0] as HTMLButtonElement).click())
    expect(onOpen).toHaveBeenCalledWith('deliverable.shot-list')
  })

  it('is axe-clean (ADR 0123)', async () => {
    render(doc(), null)
    await expectAxeClean(host)
  })

  // The other half of ADR 0169: the tree stops OFFERING a video-only node on a written
  // Format, and this page — the same list read a second way — has to agree with it, or
  // a Newsletter still sees the whole shoot from the Deliverables overview.
  it('lists only what THIS document has, on a written Format (ADR 0169)', () => {
    const newsletter = findFormat('format.newsletter') ?? null
    const nodes = deliverableNodesFor(PROFILE, newsletter)
    render(doc(), null, { format: newsletter, nodes })
    const labels = [...host.querySelectorAll('.dl-overview__label')].map(
      (label) => label.textContent,
    )
    expect(labels).toEqual(nodes.map((node) => node.label))
    for (const gone of ['Shot list', 'On-screen text', 'Quote cards', 'Captions']) {
      expect(labels).not.toContain(gone)
    }
    // And what a written Format DOES have is still there, so the filter is not "hide
    // everything on anything that isn't the script".
    expect(labels).toContain('Translations')
  })
})

/**
 * THE SHARED `Head`: title + HelpLink, no generated "For {document}" sentence, no
 * standing blurb paragraph (re-grounded 2026-08-21,
 * research/view-headers-and-standing-explainers.md — no tool surveyed prints either;
 * context is already ambient in the project bar and the tree, and the "How this works"
 * link is the ADR 0034 door to the explanation instead).
 */
describe('the shared Head', () => {
  it('is title + HelpLink — no "For {document}" sentence, no standing blurb', () => {
    render(doc(), 'deliverable.shot-list')
    const head = host.querySelector('.dl-head')!
    expect(head.querySelector('.dl-head__title')?.textContent).toBe('Shot list')
    expect(head.querySelector('.ed-help-link')).not.toBeNull()
    expect(head.textContent).not.toContain('For ')
    expect(head.textContent).not.toContain(doc().title)
    // The blurb paragraph is gone from the header entirely — no `.dl-head__blurb` at
    // all on a page reached through `Head` (Captions and Shorts draw their own copy of
    // the header and are covered by their own describe blocks below).
    expect(head.querySelector('.dl-head__blurb')).toBeNull()
  })

  it('the Overview page carries the same shape, and now has its own "How this works" link', () => {
    render(doc(), null)
    const head = host.querySelector('.dl-head')!
    expect(head.querySelector('.dl-head__title')?.textContent).toBe('Deliverables')
    expect(head.querySelector('.ed-help-link')).not.toBeNull()
    expect(head.textContent).not.toContain('For ')
    expect(head.querySelector('.dl-head__blurb')).toBeNull()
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
  it('draws NO section groups until a passage is marked — scenes populate on demand', () => {
    // No surveyed tool draws empty scene groups (research/shot-lists-av-scripts-and-
    // paper-edits.md, "UI and presentation"), and with delivery on the ROW (ADR 0058)
    // an empty banner has nothing left to carry. The empty state says how to mark.
    render(doc(), 'deliverable.shot-list')
    expect(host.querySelectorAll('.dl-shot-group')).toHaveLength(0)
    expect(host.querySelectorAll('[data-shot-row-id]')).toHaveLength(0)
    expect(host.textContent).not.toContain('No shots marked in this section yet.')
    expect(host.querySelector('.dl-empty')?.textContent).toContain('Nothing marked yet')
  })

  it('a sectionless script keeps its own honest empty state', () => {
    render(doc({ sections: [] }), 'deliverable.shot-list')
    expect(host.querySelector('.dl-empty')?.textContent).toBe('Your script has no sections yet.')
  })

  it('only sections that HAVE rows render as groups — never an empty banner between them', () => {
    const { document } = withShot(doc(), 's2', 0, 3) // only the SECOND section is marked
    render(document, 'deliverable.shot-list')
    const banners = [...host.querySelectorAll('.dl-shot-group__section')]
    expect(banners.map((el) => el.textContent)).toEqual(['Context'])
    expect(host.textContent).not.toContain('No shots marked in this section yet.')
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

  it('names the type column "Footage type", never "Shot type"; Start/End, Speaker and Delivery follow the passage', () => {
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list')
    const headers = [...host.querySelectorAll('.dl-table thead th')].map((th) => th.textContent)
    // Start/End (ADR 0089) sit right after the passage they time; who says it and how follow,
    // as the CSV orders them (ADR 0058; ADR 0257 VD-13).
    expect(headers).toEqual(['#', 'Passage', 'Start', 'End', 'Speaker', 'Delivery', 'Visual', 'Footage type', 'Source', 'Notes', 'Remove'])
    expect(headers).not.toContain('Shot type')
    expect(headers).not.toContain('Camera')
  })

  it('offers the pack’s footage vocabulary on a row, not a hardcoded one', () => {
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list')
    // The row's SECOND select is footage (its first is Delivery, ADR 0058).
    const footage = host.querySelectorAll('[data-shot-row-id] .dl-select')[1]
    const optionValues = [...(footage?.querySelectorAll('option') ?? [])].map((o) => o.value)
    expect(optionValues).toEqual(['', ...PROFILE.footageTypes.map((type) => type.id)])
  })

  it('states the DELIVERY per ROW with the pack’s own words, editing through the row seam', () => {
    // The trade keys delivery to the item, never the group (AV audio columns, rundown
    // PKG/VO/SOT — research/shot-lists-av-scripts-and-paper-edits.md §5), so the select
    // sits in the row like every other per-row fact and edits by ROW id.
    const onEditShotRow = vi.fn()
    const { document, rowId } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list', { onEditShotRow })
    const delivery = host.querySelector<HTMLSelectElement>('[data-shot-row-id] .dl-select')!
    expect(delivery.getAttribute('aria-label')).toBe('Delivery for this shot')
    expect([...delivery.querySelectorAll('option')].map((o) => o.textContent)).toContain(
      'To camera 2',
    )
    act(() => {
      delivery.value = 'delivery.to-camera-2'
      delivery.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(onEditShotRow).toHaveBeenCalledWith(rowId, 'delivery', 'delivery.to-camera-2')
  })

  it('heads the columns in the project\'s language where the pack has the words, and each head says its language (ADR 0243 §2)', () => {
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list', { language: 'ar' })
    const heads = [...host.querySelectorAll<HTMLElement>('.dl-table thead th')]
    // The pack's own Arabic shot-list words (`LONG_VIDEO_VOCAB_AR`, the ones its files
    // already carry); "#" is a sign and "Remove" is the interface's own word.
    expect(heads.map((th) => th.textContent)).toEqual([
      '#', 'المقطع', 'البداية', 'النهاية', 'المتحدث', 'الإلقاء', 'الصورة', 'نوع اللقطة', 'المصدر', 'ملاحظات', 'Remove',
    ])
    expect(heads.find((th) => th.textContent === 'المقطع')?.getAttribute('lang')).toBe('ar')
    expect(heads.find((th) => th.textContent === 'Remove')?.hasAttribute('lang')).toBe(false)

    // Automatic, both languages, or English: the heads are as they always were.
    render(document, 'deliverable.shot-list', { language: null })
    expect([...host.querySelectorAll('.dl-table thead th')].map((th) => th.textContent)[1]).toBe('Passage')
  })

  it('the Delivery column disappears when the production declares no vocabulary', () => {
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list', { profile: { ...PROFILE, deliveryMarks: [] } })
    const headers = [...host.querySelectorAll('.dl-table thead th')].map((th) => th.textContent)
    expect(headers).toEqual(['#', 'Passage', 'Start', 'End', 'Speaker', 'Visual', 'Footage type', 'Source', 'Notes', 'Remove'])
  })

  it('a production with no word for the Speaker has none on its rows, whatever a row holds (ADR 0257 VD-13)', () => {
    const { document } = withShot(doc(), 's1', 0, 3)
    document.deliverables!.shots![0]!.speaker = 'Sara'
    const { speaker: _speaker, ...shotColumns } = PROFILE.shotColumns
    render(document, 'deliverable.shot-list', { profile: { ...PROFILE, shotColumns } })
    const headers = [...host.querySelectorAll('.dl-table thead th')].map((th) => th.textContent)
    expect(headers).toEqual(['#', 'Passage', 'Start', 'End', 'Delivery', 'Visual', 'Footage type', 'Source', 'Notes', 'Remove'])
    expect(host.querySelector('.dl-shot-table')!.textContent).not.toContain('Sara')
    expect(host.querySelector<HTMLTableCellElement>('.dl-shot-group__head')!.colSpan).toBe(headers.length)
  })

  it('states each row’s estimated Start/End — a derived coverage span, honestly labelled', () => {
    // A 20-word body at the Format-less fallback pace gives the row a real, positive
    // coverage span, so both new cells carry the studio's own `~` estimate stamp
    // (`formatFrontTime`) rather than reading blank.
    const { document } = withShot(
      doc({
        sections: [
          { id: 's1', role: 'hook', title: 'Hook', body: 'The reactor was already unstable and nobody in the control room knew it yet.' },
          { id: 's2', title: 'Context', body: 'The test had been delayed. Nobody stopped it.' },
        ],
      }),
      's1',
      0,
      3,
    )
    render(document, 'deliverable.shot-list')
    const cells = [...host.querySelectorAll('[data-shot-row-id] td.dl-table__time')].map((td) => td.textContent)
    expect(cells).toHaveLength(2)
    expect(cells[0]).toMatch(/^~\d{2}:\d{2}$/)
    expect(cells[1]).toMatch(/^~\d{2}:\d{2}$/)
  })

  it('a shot whose section has no clock (an orphaned anchor) shows a dash, never a fabricated time', () => {
    // Marking a passage in s2 and then dropping s2 from the document leaves the row's
    // anchor pointing at a section `shotCoverage` can no longer find a clock for.
    let { document } = withShot(doc(), 's2', 0, 3)
    document = { ...document, sections: document.sections.filter((section) => section.id !== 's2') }
    render(document, 'deliverable.shot-list')
    const cells = [...host.querySelectorAll('[data-shot-row-id] td.dl-table__time')].map((td) => td.textContent)
    expect(cells).toEqual(['—', '—'])
  })

  it('the group banner carries the locator and NOTHING else — no control in a scene header', () => {
    // The 2026-08-21 pass found no tool documents an editable control in a scene
    // header (§4 of the corpus entry); the banner is for sorting, the work is the rows.
    const { document } = withShot(doc(), 's1', 0, 3)
    render(document, 'deliverable.shot-list')
    const banner = host.querySelector('.dl-shot-group__head')!
    expect(banner.querySelectorAll('select, input')).toHaveLength(0)
    expect(banner.querySelectorAll('button')).toHaveLength(1) // the locator alone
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

  it('states each norm’s own number as a plain fact, with the citation moved to Help (helpContent.test.ts)', () => {
    render(doc(), 'deliverable.captions')
    const facts = [...host.querySelectorAll('.dl-facts dd')].map((el) => el.textContent ?? '')
    expect(facts.some((text) => text.includes('42'))).toBe(true)
    expect(facts.some((text) => text.includes('160') && text.includes('180'))).toBe(true)
    // The "Netflix"/"BBC" citations that used to sit inline on each row are gone from
    // the view — they duplicated the Captions Help page's own facts (2026-08-21).
    const text = host.textContent ?? ''
    expect(text).not.toContain('Netflix')
    expect(text).not.toContain('BBC')
  })

  it('no longer prints the untimed-draft paragraph — the header stamp carries the fact, the explanation moved to Help', () => {
    render(doc(), 'deliverable.captions')
    expect(host.querySelector('.dl-warn')).toBeNull()
    expect(host.querySelector('.dl-head__stamp')?.textContent).toBe('Untimed draft')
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

  it('draws a crude placeholder frame, no caption and no image (direction 16, register row 45)', () => {
    render(withNote('lower-third'), 'deliverable.on-screen-text')
    expect(host.querySelector('.dl-frame__caption')).toBeNull()
    expect(host.querySelectorAll('.dl-frame img')).toHaveLength(0)
    expect(host.querySelector('.dl-frame__line1')?.textContent).toBe('Anatoly Dyatlov')
  })
})

describe('the handoff view', () => {
  /** A Format whose words are said out loud — what this page's Captions block needs. */
  const SPOKEN: Format = {
    id: 'format.long-video',
    family: 'long-video',
    label: 'Video script',
    lengthUnit: 'run-min',
    tempoWpm: 150,
    editorSurface: 'teleprompter',
    structureTemplate: [],
    timelineLanes: [],
    previewLenses: [],
    shipPresets: [],
    repurposeTargets: [],
    methodTags: [],
  }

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
    // Passes the spoken Format the Captions block belongs to (ADR 0156). Before that
    // decision this page derived captions for whatever document it was handed, so the
    // test read the stamp with no Format at all.
    render(assembled(), 'deliverable.handoff', { format: SPOKEN })
    const stamps = [...host.querySelectorAll('.dl-head__stamp')].map((el) => el.textContent)
    expect(stamps).toContain('Read only')
    expect(stamps).toContain('Untimed draft')
  })

  it('drops the Captions block for a Format whose words are never spoken (ADR 0156)', () => {
    // The page previews `editor-handoff.html`, and that file drops the block for these
    // Formats; a preview that disagreed with the file it previews would be worse than
    // none. Everything else the page gathers stays exactly where it was.
    for (const editorSurface of ['prose', 'post-composer'] as const) {
      render(assembled(), 'deliverable.handoff', { format: { ...SPOKEN, editorSurface } })
      const text = host.textContent ?? ''
      expect(text).not.toContain('Untimed draft')
      expect(text).toContain('The reactor was already unstable.')
      expect(text).toContain('Archive, control room')
    }
    // An unresolved Format reads as not spoken — the packet's own "when in doubt, no".
    render(assembled(), 'deliverable.handoff')
    expect(host.textContent ?? '').not.toContain('Untimed draft')
  })

  it('shows a quote card’s own authored words, never the script words it is anchored to (2026-09-25 fix)', () => {
    // Anchored to "reactor" (s1, offset 4–11) — the POSITION the card sits at — with its
    // own quote authored quite differently, the way a real quote card usually is (the
    // card cites an outside voice; the anchor is never that voice's words).
    let document = createScreenNote(assembled(), 's1', 4, 11, 'quote-card', {
      noteId: 'q1',
      anchorId: 'qa1',
      now: NOW,
    })
    document = editScreenNote(
      document,
      'q1',
      'quoteText',
      'Soviet engineers had never run this test before.',
    )
    render(document, 'deliverable.handoff')
    const text = host.textContent ?? ''
    expect(text).toContain('FULLSCREEN: “Soviet engineers had never run this test before.”')
    // The anchor's own captured words never stand in for the card's quote.
    expect(text).not.toContain('FULLSCREEN: “reactor”')
    // Agrees with the REAL exported file (`quoteCardsText`, deliverableExports.ts), not
    // a hand re-derivation of the same rule — the point of the fix is that the page and
    // the file say the same thing.
    const exported = quoteCardsText(document, exportLabelsFor(PROFILE))
    expect(exported.content).toContain('Soviet engineers had never run this test before.')
  })
})

/* ---- shorts: four words, an honest clock, and a drawing (ADR 0030) ----------- */

describe('the Shorts to cut view', () => {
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

  it('presents a short’s words as their true 3+1 shape — the opening line with the script, the upload words grouped', () => {
    render(marked(), 'deliverable.shorts')
    const labels = [...host.querySelectorAll('.dl-short .w-label')].map((el) => el.textContent)
    // Opening line first — it is a line of the short's own SCRIPT (it becomes the promoted
    // document's opening beat) — then the three upload words in the Packaging page's own
    // order for the same three facts (title → thumbnail text → description). ADR 0059; the
    // labels carry the A5 rename ("Hook"→"Opening line", "Caption"→"Description").
    expect(labels).toEqual(['Opening line', 'Title', 'Cover line', 'Description'])
    // R9: the caption carries hashtags on every platform researched, so a second
    // hashtag field would be a duplicate. Its absence is a decision.
    expect(labels).not.toContain('Hashtags')
    // The three upload words are ONE group (a scoped-down Packaging); the hook is NOT in
    // it. That split is the whole point of the regrouping.
    const packLabels = [...host.querySelectorAll('.dl-short__pack .w-label')].map(
      (el) => el.textContent,
    )
    expect(packLabels).toEqual(['Title', 'Cover line', 'Description'])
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

  it('draws nothing it does not have, and carries no drawing caption (direction 16, register row 45)', () => {
    render(marked(), 'deliverable.shorts', { format: FORMAT })
    const text = host.textContent ?? ''
    expect(text).not.toContain('A drawing, not the real thing')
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
    expect(text).toContain('No description yet')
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

  /** A card over "reactor" in s1, with a Material linked to those exact words. A4
   *  (ADR 0077) re-points the pull at the passage link's own captured quote, so the
   *  fixture varies the LINK's `material.quote` rather than a field on the Material. */
  function linked(quote = SAID): StudioDocument {
    const base = doc({
      materials: [
        { id: 'm1', title: 'INSAG-7 report', sources: [{ id: 's1', text: 'IAEA, 1992' }], body: 'x' },
      ],
      passageLinks: [
        {
          id: 'l1',
          material: { id: 'ma', materialId: 'm1', start: 0, end: 1, quote, prefix: '', suffix: '', state: 'attached' },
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

  it('offers the source pull when the linked passage has captured words', () => {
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

  it('offers the way to the SOURCE when the linked passage captured no words', () => {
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

describe('translations of the script, aligned by section and paragraph', () => {
  // Since LANG-011 a language is CHOSEN from the pack list, so a translation carries its
  // BCP 47 code beside the display name (the code is what gates the Arabic-only controls).
  const arabic: Translation = {
    id: 't1',
    code: 'ar',
    language: 'Arabic',
    sections: { s1: 'كان المفاعل غير مستقر.' },
  }
  const french: Translation = {
    id: 't2',
    code: 'fr',
    language: 'French',
    sections: { s1: 'Le réacteur était déjà instable.' },
  }

  /** The `<select>` inside the language row whose `w-label` reads `label`, or null. */
  function labelledSelect(label: string): HTMLSelectElement | null {
    for (const wrap of host.querySelectorAll('.dl-tr-lang-row__select')) {
      if (wrap.querySelector('.w-label')?.textContent === label) {
        return wrap.querySelector<HTMLSelectElement>('select')
      }
    }
    return null
  }

  it('empty state offers the add-a-language picker and says what goes here, no list, no grid yet', () => {
    render(doc(), 'deliverable.translations')
    // "Add a language" is a picker (a subtitle tool's own "Add language" dropdown), now sat
    // above the list in the shared actions bar — its placeholder option names the act.
    const add = host.querySelector<HTMLSelectElement>('.dl-tr-add')
    expect(add).not.toBeNull()
    expect(add?.closest('.dl-actions')).not.toBeNull()
    expect([...(add?.options ?? [])][0]?.textContent).toBe('Add a language…')
    expect(host.querySelector('.dl-empty')?.textContent).toContain('Add a language')
    expect(host.querySelector('.dl-tr-grid')).toBeNull()
    // No language rows and nothing to remove until a language exists.
    expect(host.querySelector('.dl-tr-langs')).toBeNull()
    expect(host.querySelector('.dl-tr-lang')).toBeNull()
  })

  // The languages already added show as a LIST — one row each, each naming its language,
  // clicking the name selects it for the grid below (LANG-011 list reshape, ADR 0075). The
  // shape every subtitle tool shows (YouTube Studio, Amara) and Pronunciation already ships
  // in this same view — no hidden one-at-a-time switcher.
  describe('the added languages are a list, one row each', () => {
    /** The `.dl-locator` name button text in each language row, in order. */
    function langNames(): string[] {
      return [...host.querySelectorAll('.dl-tr-lang .dl-tr-lang__name')].map((el) => el.textContent ?? '')
    }

    it('lists every added language as its own row, the first one current', () => {
      render(doc({ translations: [arabic, french] }), 'deliverable.translations')
      expect(host.querySelectorAll('.dl-tr-lang')).toHaveLength(2)
      expect(langNames()).toEqual(['Arabic', 'French'])
      // The first is the one the grid shows — marked current (`aria-current`), not hidden
      // behind a switcher. No Language `<select>` exists at all now.
      const names = [...host.querySelectorAll<HTMLButtonElement>('.dl-tr-lang__name')]
      expect(names[0]?.getAttribute('aria-current')).toBe('true')
      expect(names[1]?.getAttribute('aria-current')).toBeNull()
      expect(labelledSelect('Language')).toBeNull()
      expect(host.querySelectorAll('.dl-tr-grid__head-name')[0]?.textContent).toBe('Arabic')
    })

    it('clicking a language’s name selects it for the grid, and marks it current', () => {
      render(doc({ translations: [arabic, french] }), 'deliverable.translations')
      expect(host.querySelectorAll('.dl-tr-grid__head-name')[0]?.textContent).toBe('Arabic')
      const names = [...host.querySelectorAll<HTMLButtonElement>('.dl-tr-lang__name')]
      act(() => names[1]!.click())
      expect(host.querySelectorAll('.dl-tr-grid__head-name')[0]?.textContent).toBe('French')
      expect(names[1]?.getAttribute('aria-current')).toBe('true')
      expect(names[0]?.getAttribute('aria-current')).toBeNull()
    })

    it('one language is a single row that names itself — a plain button, never an input', () => {
      render(doc({ translations: [arabic] }), 'deliverable.translations')
      expect(host.querySelectorAll('.dl-tr-lang')).toHaveLength(1)
      const name = host.querySelector('.dl-tr-lang__name')
      // The language is CHOSEN now (LANG-011), so its name is a button that selects it, not
      // an editable field; Remove and Add still stand, and the grid still shows it.
      expect(name?.textContent).toBe('Arabic')
      expect(name?.tagName).toBe('BUTTON')
      expect(host.querySelector('.dl-tr-lang input')).toBeNull()
      expect(host.querySelectorAll('.dl-tr-grid__head-name')[0]?.textContent).toBe('Arabic')
    })

    it('picking a language in the add picker calls onAddTranslation with its code and name', () => {
      // The reveal (select the new language) is driven by the PROVIDER echoing back a
      // document that already carries the new translation; a unit test that only mocks
      // the callback cannot fabricate that round trip, so — like this behaviour
      // everywhere it already shipped — the reveal itself stays browser-verified. What a
      // unit test CAN pin is the door it walks through: choosing an option adds it by
      // BCP 47 code + display name, and languages already added drop out of the list.
      const onAddTranslation = vi.fn(() => 't2')
      render(doc({ translations: [arabic] }), 'deliverable.translations', { onAddTranslation })
      const add = host.querySelector<HTMLSelectElement>('.dl-tr-add')!
      const offered = [...add.options].map((o) => o.value)
      expect(offered).toContain('fr')
      expect(offered).not.toContain('ar') // already added
      act(() => {
        add.value = 'fr'
        add.dispatchEvent(new Event('change', { bubbles: true }))
      })
      expect(onAddTranslation).toHaveBeenCalledWith('fr', 'French')
    })

    it('each row’s Remove removes THAT row’s language, named in its accessible label', () => {
      const onRemoveTranslation = vi.fn()
      render(doc({ translations: [arabic, french] }), 'deliverable.translations', { onRemoveTranslation })
      const removes = [...host.querySelectorAll<HTMLButtonElement>('.dl-tr-lang__remove')]
      expect(removes).toHaveLength(2)
      // The button that removes a language sits on that language's own row, its accessible
      // label naming which — no more "which one does this remove?" (the reshape's reason).
      expect(removes[0]?.getAttribute('aria-label')).toBe('Remove Arabic')
      expect(removes[1]?.getAttribute('aria-label')).toBe('Remove French')
      act(() => removes[1]!.click())
      expect(onRemoveTranslation).toHaveBeenCalledWith('t2')
    })

    it('a free-text pre-picker language cannot be re-added — its name maps to a pack code', () => {
      // Footgun the list makes visible (ADR 0075, guard option 4): a translation authored
      // before the picker carries no code, but its name normalises (trim + collapse
      // whitespace + case-fold) to a pack label, so it is excluded from the add picker —
      // no second "Arabic" row (ADR 0008: nothing on disk is rewritten to do this).
      const legacy: Translation = { id: 't9', language: '  arabic ', sections: {} }
      render(doc({ translations: [legacy] }), 'deliverable.translations')
      const add = host.querySelector<HTMLSelectElement>('.dl-tr-add')
      const offered = [...(add?.options ?? [])].map((o) => o.value)
      expect(offered).not.toContain('ar')
    })
  })

  // Register + numerals (LANG-011, LEX-015) — Arabic-only, gated on the picked language's
  // code (the real condition), never on typed text.
  describe('register and numerals show only for an Arabic language', () => {
    it('an Arabic language shows the register and numeral selects, with a live numeral preview', () => {
      render(doc({ translations: [arabic] }), 'deliverable.translations')
      const register = labelledSelect('Register')
      expect(register).not.toBeNull()
      expect([...(register?.options ?? [])].map((o) => o.textContent)).toEqual([
        'Unspecified',
        ...PROFILE.arabicRegisters.map((option) => option.label),
      ])
      const numerals = host.querySelector<HTMLSelectElement>('.dl-tr-numerals select')
      expect(numerals).not.toBeNull()
      // Default is Western, so the preview reads the plain digits until a family is chosen.
      expect(host.querySelector('.dl-tr-numerals__preview')?.textContent).toBe('0123456789')
    })

    it('a non-Arabic language shows neither', () => {
      render(doc({ translations: [french] }), 'deliverable.translations')
      expect(labelledSelect('Register')).toBeNull()
      expect(host.querySelector('.dl-tr-numerals')).toBeNull()
    })

    it('an old free-text "Arabic" translation with no code still gates Arabic (tolerant migration)', () => {
      // ADR 0008: nothing on disk is rewritten, but the name maps to a pack language so
      // the Arabic-only controls still appear for a translation authored before the picker.
      const legacy: Translation = { id: 't9', language: 'Arabic', sections: {} }
      render(doc({ translations: [legacy] }), 'deliverable.translations')
      expect(labelledSelect('Register')).not.toBeNull()
      expect(host.querySelector('.dl-tr-numerals')).not.toBeNull()
    })

    it('choosing a register calls onSetTranslationRegister with the subtag', () => {
      const onSetTranslationRegister = vi.fn()
      render(doc({ translations: [arabic] }), 'deliverable.translations', { onSetTranslationRegister })
      const register = labelledSelect('Register')!
      act(() => {
        register.value = 'arz'
        register.dispatchEvent(new Event('change', { bubbles: true }))
      })
      expect(onSetTranslationRegister).toHaveBeenCalledWith('t1', 'arz')
    })

    it('choosing a numeral family calls onSetTranslationNumerals and previews the mapped digits', () => {
      const onSetTranslationNumerals = vi.fn()
      const numeralArabic: Translation = { ...arabic, numerals: 'arab' }
      render(doc({ translations: [numeralArabic] }), 'deliverable.translations', {
        onSetTranslationNumerals,
      })
      // Already on Arabic-Indic, so the preview shows those digits, not the Western ones.
      expect(host.querySelector('.dl-tr-numerals__preview')?.textContent).toBe('٠١٢٣٤٥٦٧٨٩')
      const numerals = host.querySelector<HTMLSelectElement>('.dl-tr-numerals select')!
      act(() => {
        numerals.value = 'arabext'
        numerals.dispatchEvent(new Event('change', { bubbles: true }))
      })
      expect(onSetTranslationNumerals).toHaveBeenCalledWith('t1', 'arabext')
    })
  })

  // YouTube's and every CAT grid's own shape: two column heads naming which side is
  // the script and which side is the language, a group row per section, tops-aligned
  // source/target pairs underneath.
  describe('the grid: column heads, section groups, and aligned pairs', () => {
    it('names the two columns — the script, and the selected language', () => {
      render(doc({ translations: [arabic] }), 'deliverable.translations')
      // The right-hand head's own NAME span (`.dl-tr-grid__head-name`) — the head
      // itself also carries the write-back hint (ADR 0079) beneath the name now, so
      // its whole textContent is no longer just the language.
      const names = [...host.querySelectorAll('.dl-tr-grid__head-name')].map((el) => el.textContent)
      expect([host.querySelector('.dl-tr-grid__head')?.textContent, ...names]).toEqual([
        'Original (the script)',
        'Arabic',
      ])
    })

    it('falls back to "Untitled language" as the right-hand head when the name is blank', () => {
      render(doc({ translations: [{ id: 't1', language: '', sections: {} }] }), 'deliverable.translations')
      const name = host.querySelector('.dl-tr-grid__head-name')
      expect(name?.textContent).toBe('Untitled language')
    })

    it('gives each script section its own group row, in script order', () => {
      render(doc({ translations: [arabic] }), 'deliverable.translations')
      // The title alone — the group row also carries the translator's-note button
      // (LEX-036), covered by its own describe block below.
      const groups = [...host.querySelectorAll('.dl-tr-group__title')].map((el) => el.textContent)
      expect(groups).toEqual(['Hook', 'Context'])
    })

    // The gap the owner's own test found: the section's ORIGINAL text was not shown
    // anywhere, so a translation was typed blind. Every editor and its source (Amara,
    // Netflix Hermes) pair the two — research/transcripts-captions-and-translation.md,
    // "Translation editing UI" — so each row now shows both, tops aligned.
    it('shows each section’s own words as the source, beside its input', () => {
      render(doc({ translations: [arabic] }), 'deliverable.translations')
      const sources = [...host.querySelectorAll('.dl-tr-source')].map((el) => el.textContent)
      expect(sources).toEqual(['The reactor was already unstable.', 'The test had been delayed. Nobody stopped it.'])
    })

    it('an empty section shows the standard "nothing written" sentence as its source', () => {
      render(
        doc({ sections: [{ id: 's1', title: 'Hook', body: '' }], translations: [arabic] }),
        'deliverable.translations',
      )
      const source = host.querySelector('.dl-tr-source')
      expect(source?.classList.contains('w-empty')).toBe(true)
      expect(source?.textContent).toBe('Nothing written in this section yet.')
    })

    it('the source is read-only text, never an editable control, and the target carries no placeholder', () => {
      render(doc({ translations: [arabic] }), 'deliverable.translations')
      const sources = [...host.querySelectorAll('.dl-tr-source')]
      expect(sources).toHaveLength(2)
      for (const source of sources) {
        expect(source.tagName).not.toBe('INPUT')
        expect(source.tagName).not.toBe('TEXTAREA')
        expect(source.getAttribute('contenteditable')).toBeNull()
      }
      // querySelectorAll with a role selector confirms none was dressed up as a control.
      expect(host.querySelectorAll('.dl-tr-source[role="textbox"]')).toHaveLength(0)
      for (const field of host.querySelectorAll<HTMLTextAreaElement>('.dl-tr-field')) {
        expect(field.getAttribute('placeholder')).toBeNull()
      }
    })
  })

  // A section can be a wall of text, so pairing it whole against one box is still
  // translating blind, only at a coarser grain — the owner's correction, mid-build, to
  // the pairing this whole feature exists for. The trade unit below a section is the
  // PARAGRAPH, exactly as the canvas itself cuts one: a blank line (`splitBody` /
  // `joinBody`, `../canvas/sync.ts`; ADR 0036 §4 for the soft break inside one).
  describe('paired by paragraph within a section, not by section as a whole', () => {
    it('a section with several paragraphs gets one source/target pair per paragraph', () => {
      const document = doc({
        sections: [
          {
            id: 's1',
            title: 'Hook',
            body: 'First paragraph.\n\nSecond paragraph.\n\nThird paragraph.',
          },
        ],
        translations: [{ id: 't1', language: 'Arabic', sections: {} }],
      })
      render(document, 'deliverable.translations')
      const sources = [...host.querySelectorAll('.dl-tr-source')].map((el) => el.textContent)
      expect(sources).toEqual(['First paragraph.', 'Second paragraph.', 'Third paragraph.'])
      expect(host.querySelectorAll('.dl-tr-field')).toHaveLength(3)
    })

    it('a single soft break (⇧⏎) inside one paragraph stays in its own row, not split into two', () => {
      // One '\n' is a line break INSIDE a paragraph (ADR 0036 §4); only a BLANK line is a
      // paragraph break. The row must show it, not cut on it.
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'Line one\nLine two.\n\nSecond paragraph.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: {} }],
      })
      render(document, 'deliverable.translations')
      const sources = [...host.querySelectorAll('.dl-tr-source')].map((el) => el.textContent)
      expect(sources).toEqual(['Line one\nLine two.', 'Second paragraph.'])
    })

    it('typing into one paragraph’s row preserves every other row exactly (join, not overwrite)', () => {
      const onSetTranslationSection = vi.fn()
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'One.\n\nTwo.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'Uno.\n\nDos.' } }],
      })
      render(document, 'deliverable.translations', { onSetTranslationSection })
      const fields = [...host.querySelectorAll<HTMLTextAreaElement>('.dl-tr-field')]
      expect(fields).toHaveLength(2)
      expect(fields.map((f) => f.value)).toEqual(['Uno.', 'Dos.'])
      setValue(fields[1]!, 'Dos, corregido.')
      expect(onSetTranslationSection).toHaveBeenCalledWith('t1', 's1', 'Uno.\n\nDos, corregido.', 'One.\n\nTwo.')
    })

    it('a round trip keeps an existing chunk’s own separator exactly, even a longer blank run, when a DIFFERENT row is edited', () => {
      const onSetTranslationSection = vi.fn()
      // Three newlines between the two paragraphs — a writer's own extra blank line.
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'One.\n\nTwo.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'Uno.\n\n\nDos.' } }],
      })
      render(document, 'deliverable.translations', { onSetTranslationSection })
      const fields = [...host.querySelectorAll<HTMLTextAreaElement>('.dl-tr-field')]
      setValue(fields[1]!, 'Dos nuevo.')
      // The `\n\n\n` separator between row 0 and row 1 survives, byte for byte.
      expect(onSetTranslationSection).toHaveBeenCalledWith('t1', 's1', 'Uno.\n\n\nDos nuevo.', 'One.\n\nTwo.')
    })

    it('a stored translation with an extra paragraph renders it as a normal row with an empty source cell — never silently dropped, no coined sentence', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'Only paragraph.' }],
        translations: [
          { id: 't1', language: 'Arabic', sections: { s1: 'Translated.\n\nLeftover from a longer script.' } },
        ],
      })
      render(document, 'deliverable.translations')
      // Only ONE real source paragraph — the extra row's source cell holds no text at all.
      const sources = [...host.querySelectorAll('.dl-tr-source')]
      expect(sources.map((el) => el.textContent)).toEqual(['Only paragraph.'])

      const cells = [...host.querySelectorAll('.dl-tr-cell')]
      const fields = [...host.querySelectorAll<HTMLTextAreaElement>('.dl-tr-field')]
      expect(fields.map((f) => f.value)).toEqual(['Translated.', 'Leftover from a longer script.'])
      // The second row's source cell (immediately before its target cell) is empty.
      const secondTargetIndex = cells.indexOf(fields[1]!.closest('.dl-tr-cell')!)
      expect(cells[secondTargetIndex - 1]?.textContent).toBe('')
      expect(fields[1]?.disabled).toBe(false)
      expect(fields[1]?.readOnly).toBe(false)
    })
  })

  // A translation's cells are in the translation's language, and the studio knows which:
  // the writer picked its code (ADR 0240 §5). The script rule is only the fallback, for a
  // translation from before the picker.
  describe('each cell says the translation’s own language (ADR 0240 §5)', () => {
    let savedLang = ''
    beforeEach(() => {
      savedLang = document.documentElement.lang
      document.documentElement.lang = 'en'
    })
    afterEach(() => {
      document.documentElement.lang = savedLang
    })
    const fieldLangs = () =>
      [...host.querySelectorAll<HTMLTextAreaElement>('.dl-tr-field')].map((field) => field.getAttribute('lang'))

    it('takes the code the writer picked, before a word is typed and whatever the script', () => {
      render(doc({ translations: [{ ...arabic, sections: {} }] }), 'deliverable.translations')
      expect(fieldLangs().length).toBeGreaterThan(0)
      expect(new Set(fieldLangs())).toEqual(new Set(['ar']))
    })

    it('marks a French translation French, which the script alone could never say', () => {
      render(doc({ translations: [french] }), 'deliverable.translations')
      expect(fieldLangs()[0]).toBe('fr')
    })

    it('uses only the primary subtag of a regional code', () => {
      render(doc({ translations: [{ ...arabic, code: 'ar-EG' }] }), 'deliverable.translations')
      expect(fieldLangs()[0]).toBe('ar')
    })

    it('falls back to the script for a translation with no code', () => {
      render(
        doc({
          sections: [{ id: 's1', title: 'Hook', body: 'One.\n\nTwo.' }],
          translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'كان المفاعل غير مستقر.\n\nDos.' } }],
        }),
        'deliverable.translations',
      )
      expect(fieldLangs()).toEqual(['ar', null])
    })
  })

  // Source-change staleness (LEX-035) — the shot list's own detached-warning span, reused
  // verbatim, plus a plain "Mark reviewed" button. No jargon, no colour, no dot.
  describe('source-change staleness: "Source changed — re-check"', () => {
    it('flags a section whose source changed since the translation’s fingerprint was captured, and not one that is unchanged', () => {
      const document = doc({
        sections: [
          { id: 's1', title: 'Hook', body: 'The hook, rewritten.' },
          { id: 's2', title: 'Context', body: 'The context.' },
        ],
        translations: [
          {
            id: 't1',
            language: 'Arabic',
            sections: { s1: 'الخطاف.', s2: 'السياق.' },
            // s1's fingerprint no longer matches its live source; s2's still does.
            reviewedSource: { s1: 'The hook.', s2: 'The context.' },
          },
        ],
      })
      render(document, 'deliverable.translations')
      const groups = [...host.querySelectorAll('.dl-tr-group')]
      expect(groups).toHaveLength(2)
      expect(groups[0]?.textContent).toContain('Source changed — re-check.')
      expect(groups[0]?.querySelector('button')?.textContent).toBe('Mark reviewed')
      // Never the gettext jargon, never a colour verdict — a plain reading-ink sentence.
      expect(groups[0]?.textContent).not.toContain('fuzzy')
      expect(groups[0]?.textContent).not.toContain('Needs editing')
      // s2's source has not moved — no warning, no "Mark reviewed" button, on the same
      // page (positive control: proves the flag is section-specific, not a page-wide
      // default). It still carries its two note buttons — the translator's note (LEX-036)
      // and the note on this language (ADR 0203) — each a different feature with its own
      // describe block below.
      expect(groups[1]?.textContent).not.toContain('Source changed')
      expect([...(groups[1]?.querySelectorAll('button') ?? [])].map((b) => b.textContent)).toEqual([
        'Add a note',
        'Add a note on the Arabic',
      ])
    })

    it('a translated section with no stored fingerprint shows no flag (tolerant migration)', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'The hook, rewritten since.' }],
        // A translation authored before LEX-035: text, but no reviewedSource at all.
        translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'الخطاف.' } }],
      })
      render(document, 'deliverable.translations')
      expect(host.querySelector('.dl-tr-group')?.textContent).not.toContain('Source changed')
    })

    it('clicking "Mark reviewed" calls onMarkTranslationReviewed with the language, section and current source', () => {
      const onMarkTranslationReviewed = vi.fn()
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'The hook, rewritten.' }],
        translations: [
          { id: 't1', language: 'Arabic', sections: { s1: 'الخطاف.' }, reviewedSource: { s1: 'The hook.' } },
        ],
      })
      render(document, 'deliverable.translations', { onMarkTranslationReviewed })
      const button = [...host.querySelectorAll('button')].find((b) => b.textContent === 'Mark reviewed')!
      act(() => button.click())
      expect(onMarkTranslationReviewed).toHaveBeenCalledWith('t1', 's1', 'The hook, rewritten.')
    })

    it('the warning never carries a colour class or a dot — the shot list’s own reading-ink span, reused', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'Changed.' }],
        translations: [
          { id: 't1', language: 'Arabic', sections: { s1: 'تم التغيير.' }, reviewedSource: { s1: 'Original.' } },
        ],
      })
      render(document, 'deliverable.translations')
      const warning = host.querySelector('.dl-warn')
      expect(warning).not.toBeNull()
      expect(warning?.classList.contains('w-note')).toBe(true)
      expect(warning?.classList.contains('w-note--loud')).toBe(true)
    })
  })

  // Marks survive translation (LEX-038) — a source paragraph's own already-anchored
  // records (a comment, a shot-list passage, a screen note, an exact source link),
  // read-only, so translating the line beside it doesn't hide the notes on it. No new
  // data: this only reads the shipped per-section queries. Reuses `.dl-locator` as the
  // handle and a `.w-stamp` count — PERSISTENT and CLICKABLE, never a hover icon.
  describe('marks survive translation: a paragraph’s own already-anchored records', () => {
    const COMMENT_ON_FIRST = {
      id: 'c1',
      anchor: {
        id: 'ca1', sectionId: 's1', start: 0, end: 5,
        quote: 'First', prefix: '', suffix: '', state: 'attached' as const,
      },
      body: 'Check this word.',
      state: 'open' as const,
      createdAt: NOW,
      updatedAt: NOW,
    }

    it('a mark shows on its own paragraph’s source cell, and not on another paragraph', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'First paragraph.\n\nSecond paragraph.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'الأول.\n\nالثاني.' } }],
        comments: [COMMENT_ON_FIRST],
      })
      render(document, 'deliverable.translations')
      const sourceCells = [...host.querySelectorAll('.dl-tr-source')].map((el) => el.closest('.dl-tr-cell'))
      expect(sourceCells).toHaveLength(2)
      expect(sourceCells[0]?.querySelector('.dl-tr-marks')?.textContent).toBe('1 mark')
      expect(sourceCells[1]?.querySelector('.dl-tr-marks')).toBeNull()
    })

    it('a section with no marks shows no locators', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'Plain paragraph, nothing marked.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'عادي.' } }],
      })
      render(document, 'deliverable.translations')
      expect(host.querySelector('.dl-tr-marks')).toBeNull()
    })

    it('the count badge counts every anchored kind touching the paragraph, not just one', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'Marked paragraph.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'مُعلَّم.' } }],
        comments: [COMMENT_ON_FIRST],
        passageLinks: [
          {
            id: 'l1',
            material: {
              id: 'ma', materialId: 'm1', start: 0, end: 5,
              quote: 'x', prefix: '', suffix: '', state: 'attached',
            },
            manuscript: {
              id: 'lb', sectionId: 's1', start: 0, end: 6,
              quote: 'Marked', prefix: '', suffix: '', state: 'attached',
            },
            createdAt: NOW,
          },
        ],
        deliverables: {
          screenNotes: [
            {
              id: 'n1',
              kind: 'lower-third',
              anchor: {
                id: 'na1', sectionId: 's1', start: 0, end: 6,
                quote: 'Marked', prefix: '', suffix: '', state: 'attached',
              },
              primary: '',
              secondary: '',
              createdAt: NOW,
            },
          ],
        },
      })
      render(document, 'deliverable.translations')
      // The comment (start 0-5) plus the source link and screen note (start 0-6) all
      // touch this one paragraph — three marks, none of them dropped or double-counted.
      expect(host.querySelector('.dl-tr-marks')?.textContent).toBe('3 marks')
    })

    it('a click hands the SAME records and pointer position to the shared onOpenAnchoredRecords route — no new navigation', () => {
      const onOpenAnchoredRecords = vi.fn()
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'Marked paragraph.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'مُعلَّم.' } }],
        comments: [{ ...COMMENT_ON_FIRST, anchor: { ...COMMENT_ON_FIRST.anchor, end: 6, quote: 'Marked' } }],
      })
      render(document, 'deliverable.translations', { onOpenAnchoredRecords })
      const button = host.querySelector<HTMLButtonElement>('.dl-tr-marks')!
      act(() => {
        button.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 12, clientY: 34 }))
      })
      expect(onOpenAnchoredRecords).toHaveBeenCalledWith([{ kind: 'comment', id: 'c1' }], { x: 12, y: 34 })
    })

    it('a detached anchor names no paragraph — its position is no longer known', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'Marked paragraph.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: { s1: 'مُعلَّم.' } }],
        comments: [{ ...COMMENT_ON_FIRST, anchor: { ...COMMENT_ON_FIRST.anchor, state: 'detached' } }],
      })
      render(document, 'deliverable.translations')
      expect(host.querySelector('.dl-tr-marks')).toBeNull()
    })
  })

  // Do-not-translate (LEX-037): a paragraph's kept-as-is phrases listed "keep verbatim"
  // beside its pair — a plain reference, removable here because the grid is the mark's home.
  describe('do-not-translate phrases are listed to keep verbatim, and removable', () => {
    const withDnt = (state: 'attached' | 'detached' = 'attached') =>
      doc({
        sections: [{ id: 's1', title: 'Hook', body: 'The new Nike shoes.' }],
        translations: [{ id: 't1', language: 'Arabic', sections: {} }],
        deliverables: {
          doNotTranslate: [
            {
              id: 'd1',
              anchor: { id: 'da1', sectionId: 's1', start: 8, end: 12, quote: 'Nike', prefix: '', suffix: '', state },
              createdAt: NOW,
            },
          ],
        },
      })

    it('lists a paragraph’s kept-as-is phrase beside its pair', () => {
      render(withDnt(), 'deliverable.translations')
      const dnt = host.querySelector('.dl-tr-dnt')
      expect(dnt?.textContent).toContain('keep verbatim:')
      expect(dnt?.textContent).toContain('Nike')
    })

    it('the remove control calls onRemoveDoNotTranslate with the mark id', () => {
      const onRemoveDoNotTranslate = vi.fn()
      render(withDnt(), 'deliverable.translations', { onRemoveDoNotTranslate })
      const remove = host.querySelector<HTMLButtonElement>('.dl-tr-dnt__remove')!
      act(() => remove.click())
      expect(onRemoveDoNotTranslate).toHaveBeenCalledWith('d1')
    })

    it('a detached mark lists nothing — its paragraph is no longer known', () => {
      render(withDnt('detached'), 'deliverable.translations')
      expect(host.querySelector('.dl-tr-dnt')).toBeNull()
    })
  })

  // The translator's note (LEX-036) — guidance about the SOURCE, so it shows on the
  // section group row regardless of which language is selected. Reuses the same
  // textarea translations already use, revealed by an "Add a note" button in
  // Pronunciation's own "Add a term" shape.
  describe('a translator’s note, one per section, shown regardless of the selected language', () => {
    it('"Add a note" reveals a plain textarea, labelled "Note for the translator"', () => {
      render(doc({ translations: [arabic] }), 'deliverable.translations')
      const group = host.querySelector('.dl-tr-group')!
      const add = [...group.querySelectorAll('button')].find((b) => b.textContent === 'Add a note')
      expect(add).not.toBeUndefined()
      expect(group.querySelector('.dl-tr-note-field')).toBeNull()
      act(() => add!.click())
      const field = group.querySelector<HTMLTextAreaElement>('.dl-tr-note-field')
      expect(field).not.toBeNull()
      expect(group.querySelector('.dl-tr-group__note-field .w-label')?.textContent).toBe(
        'Note for the translator',
      )
      expect(field?.getAttribute('dir')).toBe('auto')
    })

    it('a section that already carries a note shows the field open, with no "Add a note" button', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'The hook.' }],
        translations: [arabic],
        translatorNotes: { s1: 'Keep "reactor" untranslated.' },
      })
      render(document, 'deliverable.translations')
      const group = host.querySelector('.dl-tr-group')!
      const field = group.querySelector<HTMLTextAreaElement>('.dl-tr-note-field')
      expect(field?.value).toBe('Keep "reactor" untranslated.')
      expect([...group.querySelectorAll('button')].some((b) => b.textContent === 'Add a note')).toBe(false)
    })

    it('typing into the field calls onSetTranslatorNote with the section id and text', () => {
      const onSetTranslatorNote = vi.fn()
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'The hook.' }],
        translations: [arabic],
        translatorNotes: { s1: 'A start.' },
      })
      render(document, 'deliverable.translations', { onSetTranslatorNote })
      const field = host.querySelector<HTMLTextAreaElement>('.dl-tr-note-field')!
      setValue(field, 'A start. And more.')
      expect(onSetTranslatorNote).toHaveBeenCalledWith('s1', 'A start. And more.')
    })

    it('the note is unaffected by which language is selected — it belongs to the section, not the pair', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'The hook.' }],
        translations: [arabic, french],
        translatorNotes: { s1: 'Keep the brand name untranslated.' },
      })
      render(document, 'deliverable.translations')
      expect(host.querySelector<HTMLTextAreaElement>('.dl-tr-note-field')?.value).toBe(
        'Keep the brand name untranslated.',
      )
      // Select French by clicking its row's name (the reshape's list, not a switcher).
      const frenchName = [...host.querySelectorAll<HTMLButtonElement>('.dl-tr-lang__name')].find(
        (button) => button.textContent === 'French',
      )!
      act(() => frenchName.click())
      expect(host.querySelectorAll('.dl-tr-grid__head-name')[0]?.textContent).toBe('French')
      // The note is document-owned, not per-language — still there, unchanged.
      expect(host.querySelector<HTMLTextAreaElement>('.dl-tr-note-field')?.value).toBe(
        'Keep the brand name untranslated.',
      )
    })

    it('a second section with no note of its own shows its own "Add a note" button, independently', () => {
      const document = doc({
        sections: [
          { id: 's1', title: 'Hook', body: 'The hook.' },
          { id: 's2', title: 'Context', body: 'The context.' },
        ],
        translations: [arabic],
        translatorNotes: { s1: 'A note on the hook.' },
      })
      render(document, 'deliverable.translations')
      const groups = [...host.querySelectorAll('.dl-tr-group')]
      expect(groups).toHaveLength(2)
      expect(groups[0]?.querySelector('.dl-tr-note-field')).not.toBeNull()
      expect(groups[1]?.querySelector('.dl-tr-note-field')).toBeNull()
      expect([...groups[1]!.querySelectorAll('button')].some((b) => b.textContent === 'Add a note')).toBe(
        true,
      )
    })
  })

  // The transcreation note (ADR 0203) — what THIS language's version carries differently,
  // and why. The target-scoped segment comment Trados and memoQ both ship, drawn as the
  // SAME revealed textarea the translator's note above uses, directly beneath it.
  describe('a note on one language’s own version, beneath the note about the source', () => {
    const langNote = (root: ParentNode) =>
      root.querySelector<HTMLTextAreaElement>('.dl-tr-lang-note-field')

    it('"Add a note on the Arabic" reveals a textarea labelled for that language', () => {
      render(doc({ translations: [arabic] }), 'deliverable.translations')
      const group = host.querySelector('.dl-tr-group')!
      const add = [...group.querySelectorAll('button')].find(
        (b) => b.textContent === 'Add a note on the Arabic',
      )
      expect(add).not.toBeUndefined()
      expect(langNote(group)).toBeNull()
      act(() => add!.click())
      expect(langNote(group)).not.toBeNull()
      // Only THIS note opened — the one about the source is a separate reveal, so the
      // writer is not handed two empty boxes for pressing one button.
      expect(
        [...group.querySelectorAll('.dl-tr-group__note-field .w-label')].map((l) => l.textContent),
      ).toEqual(['Note on the Arabic'])
      expect(langNote(group)?.getAttribute('dir')).toBe('auto')
    })

    it('a language that already carries a note shows it open, with no button', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'Black Friday starts now.' }],
        translations: [{ ...arabic, notes: { s1: 'White Friday — the region’s own name.' } }],
      })
      render(document, 'deliverable.translations')
      const group = host.querySelector('.dl-tr-group')!
      expect(langNote(group)?.value).toBe('White Friday — the region’s own name.')
      expect(
        [...group.querySelectorAll('button')].some((b) => b.textContent?.startsWith('Add a note on')),
      ).toBe(false)
    })

    it('typing calls onSetTranslationNote with the language, the section and the text', () => {
      const onSetTranslationNote = vi.fn()
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'The hook.' }],
        translations: [{ ...arabic, notes: { s1: 'A start.' } }],
      })
      render(document, 'deliverable.translations', { onSetTranslationNote })
      setValue(langNote(host)!, 'A start. And why.')
      expect(onSetTranslationNote).toHaveBeenCalledWith('t1', 's1', 'A start. And why.')
    })

    it('follows the selected language — unlike the note about the source above it', () => {
      const document = doc({
        sections: [{ id: 's1', title: 'Hook', body: 'The hook.' }],
        translations: [
          { ...arabic, notes: { s1: 'The Arabic leads on the offer.' } },
          { ...french, notes: { s1: 'Le français garde le jeu de mots.' } },
        ],
        translatorNotes: { s1: 'Keep the brand name untranslated.' },
      })
      render(document, 'deliverable.translations')
      expect(langNote(host)?.value).toBe('The Arabic leads on the offer.')
      const frenchName = [...host.querySelectorAll<HTMLButtonElement>('.dl-tr-lang__name')].find(
        (button) => button.textContent === 'French',
      )!
      act(() => frenchName.click())
      expect(langNote(host)?.value).toBe('Le français garde le jeu de mots.')
      // The note ABOUT THE SOURCE did not move — that is the whole difference between them.
      expect(host.querySelector<HTMLTextAreaElement>('.dl-tr-note-field')?.value).toBe(
        'Keep the brand name untranslated.',
      )
    })
  })
})

describe('the Pronunciation row carries a stress hint and a Variant field (ADR 0073)', () => {
  function withTerm(): StudioDocument {
    return withDeliverables(doc(), { terms: [{ id: 't1', term: 'Chernobyl', respelling: '' }] })
  }

  it('teaches caps-for-stress in the respelling placeholder and offers a free-text Variant', () => {
    render(withTerm(), 'deliverable.pronunciation')
    const say = host.querySelector<HTMLInputElement>('input[aria-label="Say it like"]')
    expect(say?.placeholder).toBe('Say it like — chur-NOH-bil')
    const variant = host.querySelector<HTMLInputElement>('input[aria-label="Variant"]')
    expect(variant).not.toBeNull()
    expect(variant?.getAttribute('placeholder')).toBe('Variant (optional)')
  })

  it('puts the caret in the term just added', () => {
    let terms = withTerm()
    const onEdit = (change: (current: NonNullable<StudioDocument['deliverables']>) => NonNullable<StudioDocument['deliverables']>) => {
      terms = { ...terms, deliverables: change(terms.deliverables!) }
    }
    render(terms, 'deliverable.pronunciation', { onEdit })
    act(() => [...host.querySelectorAll('button')].find((button) => button.textContent === 'Add a term')!.click())
    render(terms, 'deliverable.pronunciation', { onEdit })
    expect(document.activeElement).toBe(host.querySelectorAll('input[aria-label="Term"]')[1])
  })

  it('writes the Variant field through onEdit under the term’s own field key', () => {
    const edits: string[] = []
    render(withTerm(), 'deliverable.pronunciation', {
      onEdit: (_change: unknown, tag?: string) => {
        if (tag) edits.push(tag)
      },
    })
    const variant = host.querySelector<HTMLInputElement>('input[aria-label="Variant"]')!
    setValue(variant, 'US')
    expect(edits).toContain('deliverables:term:t1:variant')
  })
})

/* ---- the teaser post (ADR 0144) --------------------------------------------- */

describe('the teaser post announces the episode, and invents nothing', () => {
  const teaserDoc = (teaser?: { picture: string; caption: string }): StudioDocument =>
    teaser ? withDeliverables(doc(), { teaser }) : doc()

  it('is DATA on the profile, not a hardcoded page — the node and its 1:1 frame', () => {
    // The feature-availability rule (ADR 0002): a project type that does not announce
    // its episodes carries neither the node nor the frame, and nothing in the view
    // knows either by heart.
    const node = PROFILE.nodes.find((candidate) => candidate.id === 'deliverable.teaser')
    expect(node?.label).toBe('Teaser post')
    // The aspect is YouTube's own Community-post spec — 1:1, "that's how images are
    // shown in the feed" (ADR 0144 addendum, correcting the 16:9 premiere-page figure
    // the teaser was first shipped with).
    expect(PROFILE.teaserFrame).toEqual({ aspectWidth: 1, aspectHeight: 1 })
    // And it stays ahead of the hand-off page, which gathers "everything above".
    const ids = PROFILE.nodes.map((candidate) => candidate.id)
    expect(ids.indexOf('deliverable.teaser')).toBeLessThan(ids.indexOf('deliverable.handoff'))
  })

  it('asks for exactly two written things — the picture in words, and the caption', () => {
    render(teaserDoc(), 'deliverable.teaser')
    const labels = [...host.querySelectorAll('.dl-teaser .w-label')].map((el) => el.textContent)
    // A community post has no title, no tags and no time field, so neither has this.
    expect(labels).toEqual(['Picture', 'Caption'])
  })

  it('writes each half through onEdit under its own field key', () => {
    const edits: string[] = []
    render(teaserDoc(), 'deliverable.teaser', {
      onEdit: (_change: unknown, tag?: string) => {
        if (tag) edits.push(tag)
      },
    })
    setValue(host.querySelector<HTMLInputElement>('.dl-teaser input')!, 'The control room still')
    setValue(host.querySelector<HTMLTextAreaElement>('.dl-teaser textarea')!, 'Friday, 7pm.')
    expect(edits).toEqual(['deliverables:teaser:picture', 'deliverables:teaser:caption'])
  })

  it('draws a 16:9 frame with the writer’s words in it, and carries no drawing caption (direction 16, register row 45)', () => {
    render(
      teaserDoc({ picture: 'The control room still', caption: 'New episode Friday. #chernobyl' }),
      'deliverable.teaser',
    )
    const plate = host.querySelector<HTMLElement>('.dl-tframe .dl-sframe__plate')
    expect(plate?.style.getPropertyValue('--dl-sframe-aspect')).toBe(
      `${PROFILE.teaserFrame?.aspectWidth} / ${PROFILE.teaserFrame?.aspectHeight}`,
    )
    expect(host.querySelector('.dl-sframe__cover')?.textContent).toContain('The control room still')
    expect(host.querySelector('.dl-sframe__caption')?.textContent).toContain('#chernobyl')
    expect(host.textContent).not.toContain('A drawing, not the real thing')
    // Never a picture, and no invented title or clock: the post has neither.
    expect(host.querySelectorAll('img')).toHaveLength(0)
    expect(host.querySelector('.dl-tframe .dl-sframe__title')).toBeNull()
    expect(host.querySelector('.dl-tframe .dl-sframe__badge')).toBeNull()
  })

  it('names its empty slots honestly rather than drawing a blank frame', () => {
    render(teaserDoc(), 'deliverable.teaser')
    const text = host.textContent ?? ''
    expect(text).toContain('No picture chosen yet')
    expect(text).toContain('No caption yet')
  })

  it('carries Arabic in both halves, isolated the way every other field is', () => {
    render(
      teaserDoc({ picture: 'لقطة من غرفة التحكم', caption: 'حلقة جديدة الجمعة ٧ مساءً' }),
      'deliverable.teaser',
    )
    const picture = host.querySelector<HTMLInputElement>('.dl-teaser input')!
    const caption = host.querySelector<HTMLTextAreaElement>('.dl-teaser textarea')!
    // `dir="auto"` is what lets an Arabic caption sit right-to-left in a left-to-right
    // page without the writer setting anything — the same rule every field here follows.
    expect(picture.getAttribute('dir')).toBe('auto')
    expect(caption.getAttribute('dir')).toBe('auto')
    expect(picture.value).toBe('لقطة من غرفة التحكم')
    expect(caption.value).toBe('حلقة جديدة الجمعة ٧ مساءً')
    // And the frame draws them isolated, so Arabic words next to English chrome cannot
    // reorder each other: the cover's words through the shared `Bidi` isolate (a `<bdi>`),
    // the caption's paragraph by its own `dir="auto"`. The paragraph never wraps its text
    // in a `<bdi>` as well: the browser skips a `<bdi>` when it resolves `dir="auto"`, so the
    // paragraph would read left-to-right around Arabic text and align it to the left.
    expect(host.querySelector('.dl-sframe__cover bdi')?.textContent).toBe('لقطة من غرفة التحكم')
    const frameCaption = host.querySelector('.dl-sframe__caption')!
    expect(frameCaption.getAttribute('dir')).toBe('auto')
    expect(frameCaption.querySelector('bdi')).toBeNull()
    expect(frameCaption.textContent).toBe('حلقة جديدة الجمعة ٧ مساءً')
  })

  it('says nothing about a premiere when the project type declares no destination', () => {
    render(teaserDoc(), 'deliverable.teaser')
    expect(host.querySelector('.dl-teaser__premiere')).toBeNull()
  })

  it('READS the premiere moment back from Packaging and never keeps a second copy', () => {
    const packaging = setPremiereAt(emptyPackaging(), '2026-09-04T19:00')
    render(teaserDoc(), 'deliverable.teaser', {
      packaging,
      packagingProfile: YOUTUBE_PACKAGING_PROFILE,
    })
    const line = host.querySelector('.dl-teaser__premiere')?.textContent ?? ''
    // The destination's own word for the field, then the moment as the reader's own
    // locale writes it. The page offers no control of its own.
    expect(line).toContain(YOUTUBE_PACKAGING_PROFILE.premiere?.label)
    expect(line).toContain(premiereTimeText('2026-09-04T19:00'))
    // The "· set on the Packaging page" pointer clause was cut studio-wide (direction
    // 16, register row 45, SPLIT verdict) — the honest value stays, the pointer goes.
    expect(line).not.toContain('set on the Packaging page')
    expect(host.querySelector('.dl-teaser input[type="datetime-local"]')).toBeNull()
  })

  it('is axe-clean (ADR 0123)', async () => {
    render(teaserDoc({ picture: 'A still', caption: 'Friday.' }), 'deliverable.teaser', {
      packaging: emptyPackaging(),
      packagingProfile: YOUTUBE_PACKAGING_PROFILE,
    })
    await expectAxeClean(host)
  })

  it('says the moment is not set rather than inventing one', () => {
    render(teaserDoc(), 'deliverable.teaser', {
      packaging: emptyPackaging(),
      packagingProfile: YOUTUBE_PACKAGING_PROFILE,
    })
    expect(host.querySelector('.dl-teaser__premiere')?.textContent).toContain('not set')
  })
})
