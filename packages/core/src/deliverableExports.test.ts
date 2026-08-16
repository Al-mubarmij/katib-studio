import { describe, expect, it } from 'vitest'
import { CSV_BOM } from './csv'
import {
  captionsText,
  onScreenTextCsv,
  pronunciationCsv,
  quoteCardsText,
  shortsCsv,
  shotListCsv,
  shotListHtml,
  type DeliverableExportLabels,
} from './deliverableExports'
import { createScreenNote, editScreenNote, withDeliverables, type StudioDocument } from './document'
import {
  addPronunciationTerm,
  deliverablesOf,
  setPronunciationField,
  setShortPlanField,
  setShotRowField,
  type Deliverables,
} from './documentDeliverables'
import { exportMenuEntries } from './export'

const NOW = '2026-08-16T00:00:00.000Z'

/** The words a pack supplies. Held here so the test asserts wiring, not pack content. */
const LABELS: DeliverableExportLabels = {
  shotColumns: {
    ordinal: '#',
    section: 'Section',
    visual: 'Visual',
    footageType: 'Footage type',
    source: 'Source',
    notes: 'Notes',
  },
  footageTypeLabel: (id) => (id === 'footage.archival' ? 'Archival' : id),
  screenNoteLabels: (kind) =>
    kind === 'lower-third'
      ? { label: 'Lower third', primaryLabel: 'Name', secondaryLabel: 'Role', scriptCue: 'LOWER THIRD' }
      : { label: 'Quote card', primaryLabel: 'Speaker', secondaryLabel: 'Source', scriptCue: 'FULLSCREEN' },
  captions: {
    charactersPerLine: 42,
    linesPerCaption: 2,
    untimedNote: 'This is an untimed draft.',
    handoffNote: 'Hand this to a service that times a transcript.',
  },
}

function doc(partial: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Why Chernobyl Exploded',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: 's1', role: 'hook', title: 'Hook', body: 'The reactor was already unstable.' },
      { id: 's2', title: 'Context', body: 'The test had been delayed.' },
    ],
    createdAt: NOW,
    updatedAt: NOW,
    ...partial,
  }
}

function edit(document: StudioDocument, change: (current: Deliverables) => Deliverables): StudioDocument {
  return withDeliverables(document, change(deliverablesOf(document)))
}

describe('the shot list CSV', () => {
  it('has a quoted header row and one quoted row per section', () => {
    const file = shotListCsv(doc(), LABELS)
    const lines = file.content.split('\r\n')
    expect(lines[0]).toBe(`${CSV_BOM}"#","Section","Visual","Footage type","Source","Notes"`)
    expect(lines[1]).toBe('"1","Hook","","","",""')
    expect(lines[2]).toBe('"2","Context","","","",""')
    expect(file.mime).toBe('text/csv;charset=utf-8')
  })

  it('writes the footage type’s LABEL, not its internal id', () => {
    const document = edit(doc(), (d) => setShotRowField(d, 's1', 'footageType', 'footage.archival'))
    expect(shotListCsv(document, LABELS).content).toContain('"Archival"')
    expect(shotListCsv(document, LABELS).content).not.toContain('footage.archival')
  })

  it('survives a comma, a quote and a formula in the writer’s own words', () => {
    let document = edit(doc(), (d) => setShotRowField(d, 's1', 'visual', 'Wide, then push in'))
    document = edit(document, (d) => setShotRowField(d, 's1', 'source', 'He said "no"'))
    document = edit(document, (d) => setShotRowField(d, 's1', 'notes', '-- ask the producer'))
    const content = shotListCsv(document, LABELS).content
    expect(content).toContain('"Wide, then push in"')
    expect(content).toContain('"He said ""no"""')
    expect(content).toContain('"\t-- ask the producer"')
  })

  it('leads with the BOM so Arabic opens as Arabic in a spreadsheet', () => {
    const document = edit(doc(), (d) => setShotRowField(d, 's1', 'visual', 'لقطة أرشيفية لغرفة التحكم'))
    const file = shotListCsv(document, LABELS)
    expect(file.content.startsWith(CSV_BOM)).toBe(true)
    expect(file.content).toContain('"لقطة أرشيفية لغرفة التحكم"')
  })

  it('names the file from an ASCII slug even when the title is Arabic', () => {
    expect(shotListCsv(doc({ title: 'لماذا انفجرت' }), LABELS).filename).toBe('untitled-shot-list.csv')
    expect(shotListCsv(doc(), LABELS).filename).toBe('why-chernobyl-exploded-shot-list.csv')
  })
})

describe('the shot list HTML view', () => {
  it('is a readable table with escaped cells and per-cell direction', () => {
    const document = edit(doc(), (d) => setShotRowField(d, 's1', 'notes', '<script>alert(1)</script>'))
    const html = shotListHtml(document, LABELS).content
    expect(html).toContain('<th scope="col">Visual</th>')
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>alert')
    expect(html).toContain('<td dir="auto">')
  })
})

describe('the caption file', () => {
  it('says in its own body that it is untimed, and carries no timecodes', () => {
    const file = captionsText(doc(), LABELS)
    expect(file.content).toContain('UNTIMED CAPTION DRAFT')
    expect(file.content).toContain('This is an untimed draft.')
    expect(file.content).not.toContain('-->')
    expect(file.content).not.toContain('WEBVTT')
    expect(file.filename).toBe('why-chernobyl-exploded-captions-untimed.txt')
  })

  it('separates its header from the first caption with a blank line', () => {
    const blocks = captionsText(doc(), LABELS).content.split('\n\n')
    expect(blocks[1]).toBe('The reactor was already unstable.')
  })

  it('is empty when there is no prose, rather than a header with nothing under it', () => {
    const empty = doc({ sections: [{ id: 's1', title: 'Hook', body: '' }] })
    expect(captionsText(empty, LABELS).content).toBe('')
  })
})

describe('on-screen text and quote cards', () => {
  function withNotes(): StudioDocument {
    let document = createScreenNote(doc(), 's1', 4, 11, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    document = editScreenNote(document, 'n1', 'primary', 'Anatoly Dyatlov')
    document = editScreenNote(document, 'n1', 'secondary', 'Deputy chief engineer')
    document = createScreenNote(document, 's2', 4, 8, 'quote-card', {
      noteId: 'n2',
      anchorId: 'a2',
      now: NOW,
    })
    return editScreenNote(document, 'n2', 'primary', 'Dyatlov')
  }

  it('the on-screen-text CSV carries the two lines and the anchor state', () => {
    const content = onScreenTextCsv(withNotes(), LABELS).content
    expect(content).toContain('"#","Script line","Name","Role","Anchor"')
    expect(content).toContain('"reactor","Anatoly Dyatlov","Deputy chief engineer","attached"')
  })

  it('the on-screen-text CSV holds only lower thirds, not quote cards', () => {
    const lines = onScreenTextCsv(withNotes(), LABELS).content.split('\r\n')
    // Header, the one lower third, and the trailing terminator — the quote card is not
    // in this file even though both kinds share one storage array.
    expect(lines).toHaveLength(3)
    expect(lines[1]).toContain('"reactor"')
  })

  it('the quote-card list prints the exact quote from the script', () => {
    const content = quoteCardsText(withNotes(), LABELS).content
    expect(content).toContain('1. “test”')
    expect(content).toContain('Speaker: Dyatlov')
  })

  it('the quote-card list warns when its quote no longer matches the script', () => {
    const document = withNotes()
    const record = deliverablesOf(document)
    const detached = {
      ...record,
      screenNotes: record.screenNotes?.map((note) =>
        note.id === 'n2' ? { ...note, anchor: { ...note.anchor, state: 'detached' as const } } : note,
      ),
    }
    const content = quoteCardsText(withDeliverables(document, detached), LABELS).content
    expect(content).toContain('no longer matches the script')
  })

  it('is empty when nothing has been marked', () => {
    expect(quoteCardsText(doc(), LABELS).content).toBe('')
  })
})

describe('pronunciation and shorts', () => {
  it('the pronunciation CSV writes term, respelling and IPA', () => {
    let document = edit(doc(), (d) => addPronunciationTerm(d, 't1'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'term', 'Pripyat'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'respelling', 'PRIP-yat'))
    const content = pronunciationCsv(document).content
    expect(content).toContain('"Term","Say it like","IPA"')
    expect(content).toContain('"Pripyat","PRIP-yat",""')
  })

  it('the shorts CSV serializes only the marked candidates, with their hook and caption', () => {
    const marked = doc({
      sections: [
        { id: 's1', title: 'Hook', body: 'One.' },
        { id: 's2', title: 'The 2 a.m. test', body: 'Two.', reel: true },
      ],
    })
    let document = edit(marked, (d) => setShortPlanField(d, 's2', 'hook', 'It was already too late.'))
    document = edit(document, (d) => setShortPlanField(d, 's2', 'caption', 'The 30 seconds that mattered.'))
    const lines = shortsCsv(document).content.split('\r\n')
    expect(lines[0]).toBe(`${CSV_BOM}"#","Section","Hook","Caption","Script"`)
    expect(lines[1]).toBe('"2","The 2 a.m. test","It was already too late.","The 30 seconds that mattered.","Two."')
    expect(lines).toHaveLength(3) // header, one row, trailing terminator
  })
})

describe('the manuscript exports are untouched', () => {
  it('no deliverable serializer joins the Export menu', () => {
    const ids = exportMenuEntries(null).map((entry) => entry.id)
    expect(ids.some((id) => id.includes('shot-list') || id.includes('captions-untimed'))).toBe(false)
  })
})
