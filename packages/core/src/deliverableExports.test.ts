import { describe, expect, it } from 'vitest'
import { CSV_BOM } from './csv'
// P10 item 3 (ADR 0094): a plain-text export has no DOM to isolate a mixed-direction
// run in, so the writer's free text is wrapped in these Unicode isolate control
// characters at export time (`bidiIsolate.ts`'s `isolateAuto`). Held here as plain
// constants so an assertion below reads as documentation, not a mystery character.
const FSI = '⁨'
const PDI = '⁩'
import {
  captionsText,
  editorHandoffHtml,
  onScreenTextCsv,
  onScreenTextHtml,
  pronunciationCsv,
  quoteCardsHtml,
  quoteCardsText,
  shortDuration,
  shortEnd,
  shortPosition,
  shortsCsv,
  shortsHtml,
  shotListCsv,
  shotListHtml,
  type DeliverableExportLabels,
} from './deliverableExports'
import { type HandoffSpans } from './derivedSpans'
import { DEFAULT_PUBLISH_CHROME, DEFAULT_PUBLISH_LANGUAGE, type PublishChrome, type PublishLanguage } from './publishChrome'
import {
  createScreenNote,
  createShotRow,
  editScreenNote,
  editShotRow,
  reelRuntimeMinutes,
  sectionFrontTimeSeconds,
  sectionPlayableRuntimeMinutes,
  withDeliverables,
  type StudioDocument,
} from './document'
import {
  addPronunciationTerm,
  deliverablesOf,
  setPronunciationField,
  setShortPlanField,
  type Deliverables,
} from './documentDeliverables'
import { exportMenuEntries } from './exportPresets'
import { ARABIC_SPEAKING_BAND } from './pace'
import { formatFrontTime } from './packaging'
import { paceBasis } from './targets'
import { type Format } from './types'

const NOW = '2026-08-16T00:00:00.000Z'

/** The words a pack supplies. Held here so the test asserts wiring, not pack content. */
const LABELS: DeliverableExportLabels = {
  shotColumns: {
    ordinal: '#',
    section: 'Section',
    passage: 'Passage',
    start: 'Start',
    end: 'End',
    visual: 'Visual',
    footageType: 'Footage type',
    source: 'Source',
    notes: 'Notes',
    delivery: 'Delivery',
  },
  footageTypeLabel: (id) => (id === 'footage.archival' ? 'Archival' : id),
  deliveryMarkLabel: (id) => (id === 'delivery.to-camera-2' ? 'To camera 2' : id),
  hasDeliveryMarks: true,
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
  shortColumns: {
    ordinal: '#',
    section: 'Section',
    title: 'Title',
    hook: 'Hook',
    coverLine: 'Cover line',
    caption: 'Caption',
    duration: 'Estimated duration',
    position: 'Appears at',
    end: 'Ends at',
    script: 'Script',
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

/** Mark a passage as a shot row and set its hand-typed fields (ADR 0025 addendum) —
 *  `delivery` among them, per-row since ADR 0058. */
let shotSeq = 0
function shot(
  document: StudioDocument,
  sectionId: string,
  start: number,
  end: number,
  fields: Partial<Record<'visual' | 'footageType' | 'source' | 'notes' | 'delivery', string>> = {},
): StudioDocument {
  shotSeq += 1
  const rowId = `sh-${shotSeq}`
  let next = createShotRow(document, sectionId, start, end, {
    rowId, anchorId: `sha-${shotSeq}`, now: NOW,
  })
  for (const [field, value] of Object.entries(fields)) {
    next = editShotRow(next, rowId, field as 'visual', value)
  }
  return next
}

/**
 * A `HandoffSpans` with only the entries a test cares about. The real one comes from
 * `handoffSpans` (`derivedSpans.ts`), proved in its own tests; what these prove is what
 * each FILE does with a clock it was given — including being given none.
 */
function spansOf(over: Partial<HandoffSpans> = {}): HandoffSpans {
  return { shots: new Map(), lowerThirds: new Map(), quoteCards: new Map(), sections: new Map(), ...over }
}

describe('the shot list CSV', () => {
  it('has a quoted header row, then one quoted row per marked passage', () => {
    // No clock passed, so no Start/End columns at all (ADR 0172); an unmarked script
    // contributes no rows.
    expect(shotListCsv(doc(), LABELS).content).toBe(
      `${CSV_BOM}"#","Section","Passage","Delivery","Visual","Footage type","Source","Notes"\r\n`,
    )
    const document = shot(doc(), 's1', 0, 3) // "The"
    const file = shotListCsv(document, LABELS)
    const lines = file.content.split('\r\n')
    expect(lines[0]).toBe(
      `${CSV_BOM}"#","Section","Passage","Delivery","Visual","Footage type","Source","Notes"`,
    )
    expect(lines[1]).toBe('"1","Hook","The","","","","",""')
    expect(file.mime).toBe('text/csv;charset=utf-8')
    // Given a clock, the two columns appear — with the Passage still ahead of them.
    const timed = shotListCsv(document, LABELS, spansOf()).content.split('\r\n')
    expect(timed[0]).toBe(
      `${CSV_BOM}"#","Section","Passage","Start","End","Delivery","Visual","Footage type","Source","Notes"`,
    )
  })

  it('writes the footage type’s LABEL, not its internal id', () => {
    const document = shot(doc(), 's1', 0, 3, { footageType: 'footage.archival' })
    expect(shotListCsv(document, LABELS).content).toContain('"Archival"')
    expect(shotListCsv(document, LABELS).content).not.toContain('footage.archival')
  })

  it('writes each ROW’s own delivery label — two rows of two modes inside one section', () => {
    // Delivery is per-row (`FR-U264`, ADR 0058): the value in a cell is that passage's
    // own mark, never its section's repeated — a section genuinely can switch modes
    // mid-way, which is the whole trade case for the row grain.
    let document = shot(doc(), 's1', 0, 3, { delivery: 'delivery.to-camera-2' })
    document = shot(document, 's1', 4, 11, { delivery: 'delivery.voice-over' })
    const lines = shotListCsv(document, LABELS).content.split('\r\n')
    expect(lines[1]).toContain('"To camera 2"')
    // An id the label map does not know prints itself — the pack lookup's own rule.
    expect(lines[2]).toContain('"delivery.voice-over"')
  })

  it('a row with no delivery leaves its cell empty — nothing is inherited from anywhere', () => {
    const document = shot(doc(), 's1', 0, 3, { visual: 'Control room' })
    const lines = shotListCsv(document, LABELS).content.split('\r\n')
    expect(lines[1]).toBe('"1","Hook","The","","Control room","","",""')
  })

  it('no clock supplied means no Start/End columns — never two permanently empty cells', () => {
    // The shape the packet shipped for two weeks (ADR 0172): ADR 0089 added the columns,
    // the pipeline could not reach the deriver, and every row printed blank. A reader
    // cannot tell that from a bug, so the columns now come and go with the clock.
    const document = shot(doc(), 's1', 0, 3)
    const content = shotListCsv(document, LABELS).content
    expect(content).not.toContain('"Start"')
    expect(content).not.toContain('"End"')
  })

  it('reads each row’s DERIVED coverage span from the spans passed in — never re-derives it', () => {
    // The map is keyed by the shot row's own id, exactly as `handoffSpans` produces it.
    const document = shot(doc(), 's1', 0, 3, { visual: 'Control room' })
    const rowId = (deliverablesOf(document).shots ?? [])[0]!.id
    const spans = spansOf({ shots: new Map([[rowId, { start: 9, duration: 5 }]]) })
    const lines = shotListCsv(document, LABELS, spans).content.split('\r\n')
    // formatFrontTime's own `~` estimate label — an estimate over an estimated pace,
    // never a measured runtime (ADR 0004/0051); end is the derived start + duration.
    expect(lines[1]).toBe('"1","Hook","The","~00:09","~00:14","","Control room","","",""')
  })

  it('a row with no matching span (an orphaned anchor) SAYS so, rather than going blank', () => {
    // ADR 0172: an empty cell in a timed table reads as "zero" or as a bug. The word is
    // the one the anchor column beside it already prints.
    const document = shot(doc(), 's1', 0, 3)
    const spans = spansOf({ shots: new Map([['some-other-row-id', { start: 9, duration: 5 }]]) })
    const lines = shotListCsv(document, LABELS, spans).content.split('\r\n')
    expect(lines[1]).toBe('"1","Hook","The","detached","detached","","","","",""')
  })

  it('survives a comma, a quote and a formula in the writer’s own words', () => {
    const document = shot(doc(), 's1', 0, 3, {
      visual: 'Wide, then push in',
      source: 'He said "no"',
      notes: '-- ask the producer',
    })
    const content = shotListCsv(document, LABELS).content
    expect(content).toContain('"Wide, then push in"')
    expect(content).toContain('"He said ""no"""')
    expect(content).toContain('"\t-- ask the producer"')
  })

  it('leads with the BOM so Arabic opens as Arabic in a spreadsheet', () => {
    const document = shot(doc(), 's1', 0, 3, { visual: 'لقطة أرشيفية لغرفة التحكم' })
    const file = shotListCsv(document, LABELS)
    expect(file.content.startsWith(CSV_BOM)).toBe(true)
    expect(file.content).toContain('"لقطة أرشيفية لغرفة التحكم"')
  })

  it('names the file from the title, and an Arabic title stays Arabic (ADR 0243 §5)', () => {
    expect(shotListCsv(doc({ title: 'لماذا انفجرت' }), LABELS).filename).toBe('لماذا-انفجرت-shot-list.csv')
    expect(shotListCsv(doc(), LABELS).filename).toBe('why-chernobyl-exploded-shot-list.csv')
  })
})

describe('the shot list HTML view', () => {
  it('is a readable table with escaped cells and per-cell direction', () => {
    const document = shot(doc(), 's1', 0, 3, { notes: '<script>alert(1)</script>' })
    const html = shotListHtml(document, LABELS).content
    expect(html).toContain('<th scope="col">Visual</th>')
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>alert')
    expect(html).toContain('<td dir="auto">')
  })

  it('carries Start/End columns, typed LTR like the ordinal even in an Arabic table', () => {
    const document = shot(doc(), 's1', 0, 3)
    const rowId = (deliverablesOf(document).shots ?? [])[0]!.id
    const html = shotListHtml(document, LABELS, spansOf({ shots: new Map([[rowId, { start: 9, duration: 5 }]]) }))
      .content
    expect(html).toContain('<th scope="col">Start</th>')
    expect(html).toContain('<th scope="col">End</th>')
    expect(html).toContain('<td class="num"><bdi dir="ltr">~00:09</bdi></td>')
    expect(html).toContain('<td class="num"><bdi dir="ltr">~00:14</bdi></td>')
  })
})

/* ---- the packet's own delivery language (ADR 0101) ------------------------------- */

// A synthetic RTL language + chrome, held local to this test rather than the real
// Arabic catalog (`@katib/packs`'s `PUBLISH_CHROME_AR`) — core must not depend on
// packs, and what THIS file needs to prove is the MECHANISM (dir/lang attributes,
// column order, digit localization), not one language's specific wording. The real
// catalog's own wiring is exercised end to end in `PublishView.test.tsx`.
const RTL_LANGUAGE: PublishLanguage = { code: 'ar', dir: 'rtl' }
const RTL_CHROME: PublishChrome = {
  ...DEFAULT_PUBLISH_CHROME,
  code: 'ar',
  dir: 'rtl',
  shotList: { pageTitle: 'قائمة اللقطات', note: 'ملاحظة تجريبية' },
  onScreenText: { ...DEFAULT_PUBLISH_CHROME.onScreenText, anchoredLineHeader: 'سطر مرتبط' },
}

describe('the packet chrome catalog and RTL tables (ADR 0101)', () => {
  it('a caller that mentions no language at all gets exactly the same bytes as before', () => {
    // The default-parameter path (no 4th/5th argument) and the explicit English path
    // (`DEFAULT_PUBLISH_LANGUAGE`/`DEFAULT_PUBLISH_CHROME`) must be the SAME bytes —
    // this is the byte-identical guarantee ADR 0101 makes for English packets.
    const document = shot(doc(), 's1', 0, 3, { visual: 'Control room' })
    const bare = shotListHtml(document, LABELS).content
    const explicit = shotListHtml(document, LABELS, undefined, DEFAULT_PUBLISH_LANGUAGE, DEFAULT_PUBLISH_CHROME).content
    expect(bare).toBe(explicit)
    expect(bare).toContain('<html lang="en">')
    expect(bare).not.toContain('dir="rtl"')
  })

  it('an RTL language sets lang/dir on the page and pulls its title/note from chrome, not a literal', () => {
    const document = shot(doc(), 's1', 0, 3)
    const html = shotListHtml(document, LABELS, undefined, RTL_LANGUAGE, RTL_CHROME).content
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toContain('قائمة اللقطات')
    expect(html).toContain('ملاحظة تجريبية')
    // English pageTitle/note strings are gone entirely for this language. (The quoted
    // words track the chrome catalog's own note, rewritten in ADR 0027's round-two pass.)
    expect(html).not.toContain('The shot list: one row per marked passage')
  })

  it('keeps the cells in their own order on an Arabic page: its direction puts the first at the right (ADR 0101 §3)', () => {
    const document = shot(doc(), 's1', 0, 3, { visual: 'Control room' })
    const html = shotListHtml(document, LABELS, spansOf(), RTL_LANGUAGE, RTL_CHROME).content
    const headerRow = html.match(/<thead><tr>(.*?)<\/tr><\/thead>/)?.[1] ?? ''
    const headers = [...headerRow.matchAll(/<th scope="col">(.*?)<\/th>/g)].map((match) => match[1])
    // Every engine starts a right-to-left table at the right (`e2e/packetTables.spec.ts`), so
    // cells reversed here would read left to right.
    expect(headers).toEqual([
      '#',
      'Section',
      'Passage',
      'Start',
      'End',
      'Delivery',
      'Visual',
      'Footage type',
      'Source',
      'Notes',
    ])
  })

  it('localizes ordinal and timecode digits to Arabic-Indic for the "ar" language (LEX-015)', () => {
    const document = shot(doc(), 's1', 0, 3)
    const rowId = (deliverablesOf(document).shots ?? [])[0]!.id
    const html = shotListHtml(
      document,
      LABELS,
      spansOf({ shots: new Map([[rowId, { start: 9, duration: 5 }]]) }),
      RTL_LANGUAGE,
      RTL_CHROME,
    ).content
    // ordinal "1" -> "١" (U+0661); the derived ~00:09/~00:14 timecodes localize too.
    // Still typed dir="ltr" (a digit run's own order, not its glyphs, is what that
    // attribute governs).
    expect(html).toContain('<td class="num"><bdi dir="ltr">١</bdi></td>')
    expect(html).toContain('<td class="num"><bdi dir="ltr">~٠٠:٠٩</bdi></td>')
    expect(html).toContain('<td class="num"><bdi dir="ltr">~٠٠:١٤</bdi></td>')
    expect(html).not.toMatch(/<td class="num"><bdi dir="ltr">1<\/bdi><\/td>/)
  })

  it('on-screen text: chrome supplies the "#"/"Anchored line"/"Anchor" headers and the attached/detached words', () => {
    let document = createScreenNote(doc(), 's1', 0, 3, 'lower-third', { noteId: 'n1', anchorId: 'a1', now: NOW })
    document = editScreenNote(document, 'n1', 'primary', 'Dr. Legasov')
    const html = onScreenTextHtml(document, LABELS, RTL_LANGUAGE, RTL_CHROME).content
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toContain('سطر مرتبط')
    // `RTL_CHROME` spreads the ENGLISH default and overrides two fields, so its
    // `attached` is still the English word — and on an Arabic page a Latin-script cell
    // is now marked `lang="en"` (WCAG 2.2 SC 3.1.2, ADR 0164). The real
    // `PUBLISH_CHROME_AR.attached` is 'مرتبط' and carries no mark, because its script
    // already agrees with the page.
    expect(html).toContain(`<td dir="auto" lang="en">${RTL_CHROME.attached}</td>`)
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

  it('isolates the document title in the header line (P10 item 3, ADR 0094)', () => {
    const file = captionsText(doc(), LABELS)
    const lines = file.content.split('\n')
    expect(lines[0]).toBe(`${FSI}Why Chernobyl Exploded${PDI} — UNTIMED CAPTION DRAFT`)
  })

  it('marks its header as instructions with a language-neutral bracket, never translated (C-083.11)', () => {
    const file = captionsText(doc(), LABELS)
    const lines = file.content.split('\n')
    expect(lines).toContain('[INSTRUCTIONS]')
    // The marker comes right after the title line and before the pack's own English
    // instructional sentences — legible before a word of the English is.
    expect(lines[1]).toBe('[INSTRUCTIONS]')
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
    document = editScreenNote(document, 'n2', 'primary', 'Dyatlov')
    // The card's own words — an outside voice the writer authored, not the script's
    // (de-personalization #5). The anchor at s2[4..8] just marks WHERE it appears.
    return editScreenNote(document, 'n2', 'quoteText', 'The reactor was in a state no one had tested.')
  }

  it('the on-screen-text CSV carries the two lines and the anchor state', () => {
    const content = onScreenTextCsv(withNotes(), LABELS).content
    // "Anchored line" — not the old, ambiguous "Script line" (C-081 sub-defect 2): this
    // column holds the ONE anchored passage this row is pinned to, not a claim about
    // the script as a whole.
    expect(content).toContain('"#","Anchored line","Name","Role","Anchor"')
    expect(content).toContain('"reactor","Anatoly Dyatlov","Deputy chief engineer","attached"')
  })

  it('the on-screen-text CSV holds only lower thirds, not quote cards', () => {
    const lines = onScreenTextCsv(withNotes(), LABELS).content.split('\r\n')
    // Header, the one lower third, and the trailing terminator — the quote card is not
    // in this file even though both kinds share one storage array.
    expect(lines).toHaveLength(3)
    expect(lines[1]).toContain('"reactor"')
  })

  it('the quote-card list prints the card’s authored words, not the script’s', () => {
    const content = quoteCardsText(withNotes(), LABELS).content
    // The visible curly quote marks stay OUTSIDE the isolate; the writer's own run is
    // inside it (P10 item 3, ADR 0094) — so a mixed Arabic+English quote cannot reorder
    // wrongly when this .txt file is opened outside the studio.
    expect(content).toContain(`1. “${FSI}The reactor was in a state no one had tested.${PDI}”`)
    expect(content).toContain(`Speaker: ${FSI}Dyatlov${PDI}`)
    // The old three-state "which words" statement is gone (de-personalization #5).
    expect(content).not.toContain('Showing the')
  })

  it('isolates the Source line for both a written source and a linked Material (P10 item 3, ADR 0094)', () => {
    // A written source (`note.secondary`) is wrapped once, at the point quoteCardsText
    // composes the line — sourceLookup never sees it.
    const written = editScreenNote(withNotes(), 'n2', 'secondary', 'Deposition transcript')
    expect(quoteCardsText(written, LABELS).content).toContain(
      `Source: ${FSI}Deposition transcript${PDI}`,
    )
    // A Material's title/source is wrapped once by sourceLookup itself — the shared
    // choke point the grounding spec names, reused by the HTML paths too — and the
    // composed "title — source" string is then wrapped again by quoteCardsText's own
    // line, the same as the written case. Nesting an isolate inside another isolate is
    // valid (UAX #9) and inert: the inner boundary still decides the run's direction.
    const linked = {
      ...withNotes(),
      materials: [{ id: 'm1', title: 'INSAG-7', sources: [{ id: 's1', text: 'IAEA, 1992' }], body: '' }],
      passageLinks: [
        {
          id: 'l1',
          material: {
            id: 'ma',
            materialId: 'm1',
            start: 0,
            end: 5,
            quote: 'x',
            prefix: '',
            suffix: '',
            state: 'attached' as const,
          },
          manuscript: {
            id: 'mb',
            sectionId: 's2',
            start: 0,
            end: 20,
            quote: 'y',
            prefix: '',
            suffix: '',
            state: 'attached' as const,
          },
          createdAt: NOW,
        },
      ],
    }
    expect(quoteCardsText(linked, LABELS).content).toContain(
      `Source: ${FSI}${FSI}INSAG-7${PDI} — ${FSI}IAEA, 1992${PDI}${PDI}`,
    )
  })

  it('does not double the writer’s own quote marks (C-083.7)', () => {
    let document = createScreenNote(doc(), 's2', 4, 8, 'quote-card', { noteId: 'n2', anchorId: 'a2', now: NOW })
    document = editScreenNote(document, 'n2', 'quoteText', '"Already quoted, straight marks."')
    // The writer's own marks are part of their authored run, so they travel INSIDE the
    // isolate here — there is no code-added punctuation to keep outside it.
    expect(quoteCardsText(document, LABELS).content).toContain(
      `1. ${FSI}"Already quoted, straight marks."${PDI}`,
    )
    // Curly quotes typed by the writer are recognized too, both directions.
    let curly = createScreenNote(doc(), 's2', 4, 8, 'quote-card', { noteId: 'n3', anchorId: 'a3', now: NOW })
    curly = editScreenNote(curly, 'n3', 'quoteText', '“Already curly-quoted.”')
    expect(quoteCardsText(curly, LABELS).content).toContain(`1. ${FSI}“Already curly-quoted.”${PDI}`)
    // Text with no quote marks at all still gets the studio's own curly wrap, unchanged —
    // marks outside the isolate, same as the first test above.
    expect(quoteCardsText(withNotes(), LABELS).content).toContain(
      `1. “${FSI}The reactor was in a state no one had tested.${PDI}”`,
    )
  })

  it('the quote-card list warns when the line it was pinned to is no longer in the script', () => {
    const document = withNotes()
    const record = deliverablesOf(document)
    const detached = {
      ...record,
      screenNotes: record.screenNotes?.map((note) =>
        note.id === 'n2' ? { ...note, anchor: { ...note.anchor, state: 'detached' as const } } : note,
      ),
    }
    const content = quoteCardsText(withDeliverables(document, detached), LABELS).content
    expect(content).toContain('no longer in the script')
  })

  it('is empty when nothing has been marked', () => {
    expect(quoteCardsText(doc(), LABELS).content).toBe('')
  })

  it('the handed-off page carries a Captions block only for a Format whose words are spoken (ADR 0156)', () => {
    const script = doc()
    const format = (editorSurface: Format['editorSurface']): Format => ({
      id: 'format.long-video',
      family: 'long-video',
      label: 'Video script',
      lengthUnit: 'run-min',
      tempoWpm: 150,
      editorSurface,
      structureTemplate: [],
      timelineLanes: [],
      previewLenses: [],
      shipPresets: [],
      repurposeTargets: [],
      methodTags: [],
    })
    // A Newsletter or an Article writes prose; a Thread writes posts. None of it is said
    // out loud, so a caption draft of it is a draft of words nobody will ever speak.
    for (const surface of ['prose', 'post-composer'] as const) {
      const page = editorHandoffHtml(script, LABELS, format(surface)).content
      expect(page).not.toContain('<h2>Captions</h2>')
      expect(page).not.toContain(LABELS.captions.untimedNote)
      // The script itself is still on the page — only the derived block goes.
      expect(page).toContain('The reactor was already unstable.')
    }
    // An unresolved Format reads as not spoken, the packet's own "when in doubt, no".
    expect(editorHandoffHtml(script, LABELS, null).content).not.toContain('<h2>Captions</h2>')
    // The Format the block exists for is untouched.
    const spoken = editorHandoffHtml(script, LABELS, format('teleprompter')).content
    expect(spoken).toContain('<h2>Captions</h2>')
    expect(spoken).toContain(LABELS.captions.untimedNote)
    expect(spoken).toContain('The reactor was already unstable.')
  })

  it('the handed-off page skips a lower third with no Name and no Role (C-081 sub-defect 1)', () => {
    const blank = createScreenNote(doc(), 's1', 4, 11, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    const page = editorHandoffHtml(blank, LABELS).content
    // No cue at all — not even an empty "LOWER THIRD —  — " line.
    expect(page).not.toContain('class="cue"')
    expect(page).not.toContain('LOWER THIRD')
    const named = editScreenNote(blank, 'n1', 'primary', 'Anatoly Dyatlov')
    expect(editorHandoffHtml(named, LABELS).content).toContain('class="cue"')
  })

  it('names each section by its id, so a comment left on the sent page comes back to it (ADR 0235 L-2)', () => {
    const two: StudioDocument = {
      ...doc(),
      sections: [...doc().sections, { id: 'a"b<c', title: 'Close', body: 'The end.' }],
    }
    const page = editorHandoffHtml(two, LABELS).content
    expect(page).toContain('<section class="handoff-section" data-section-id="s1">')
    // An id is escaped like every other value on the page.
    expect(page).toContain('data-section-id="a&quot;b&lt;c"')
    expect(page.match(/data-section-id=/g)).toHaveLength(two.sections.length)
  })
})

/* ---- both ends of what each file times (ADR 0172) --------------------------------- */

describe('start and end across the timed hand-off files (ADR 0172)', () => {
  const withNote = (kind: 'lower-third' | 'quote-card'): StudioDocument => {
    let document = createScreenNote(doc(), 's1', 4, 11, kind, { noteId: 'n1', anchorId: 'a1', now: NOW })
    document = editScreenNote(document, 'n1', 'primary', 'Dr. Legasov')
    return editScreenNote(document, 'n1', 'quoteText', 'It was not the reactor.')
  }
  const window = new Map([['n1', { start: 12, duration: 5 }]])

  it('on-screen text: gains Start/End beside the anchored line, in the shot list’s own words', () => {
    const csv = onScreenTextCsv(withNote('lower-third'), LABELS, undefined, undefined, spansOf({ lowerThirds: window }))
      .content
    const lines = csv.split('\r\n')
    expect(lines[0]).toBe(`${CSV_BOM}"#","Anchored line","Start","End","Name","Role","Anchor"`)
    expect(lines[1]).toContain('"~00:12","~00:17"')
  })

  it('on-screen text: no clock, no columns — a silently-read Format’s file is unchanged', () => {
    const content = onScreenTextCsv(withNote('lower-third'), LABELS).content
    expect(content.split('\r\n')[0]).toBe(`${CSV_BOM}"#","Anchored line","Name","Role","Anchor"`)
  })

  it('on-screen text HTML: the two stamps are typed LTR, like the ordinal', () => {
    const html = onScreenTextHtml(withNote('lower-third'), LABELS, undefined, undefined, spansOf({ lowerThirds: window }))
      .content
    expect(html).toContain('<th scope="col">Start</th>')
    expect(html).toContain('<td class="num"><bdi dir="ltr">~00:12</bdi></td>')
    expect(html).toContain('<td class="num"><bdi dir="ltr">~00:17</bdi></td>')
  })

  it('quote cards: the text list states the window as two labelled lines', () => {
    const text = quoteCardsText(withNote('quote-card'), LABELS, undefined, undefined, spansOf({ quoteCards: window }))
      .content
    expect(text).toContain('   Start: ~00:12')
    expect(text).toContain('   End: ~00:17')
    // And without a clock the two lines are absent entirely, not empty.
    expect(quoteCardsText(withNote('quote-card'), LABELS).content).not.toContain('Start:')
  })

  it('quote cards HTML: Start/End sit between the card text and the speaker', () => {
    const html = quoteCardsHtml(withNote('quote-card'), LABELS, undefined, undefined, spansOf({ quoteCards: window }))
      .content
    const headers = [...html.matchAll(/<th scope="col">(.*?)<\/th>/g)].map((match) => match[1])
    expect(headers).toEqual(['#', 'Card text', 'Start', 'End', 'Speaker', 'Source', 'Anchor'])
  })

  it('a graphic with no window says so, in the same word the anchor column uses', () => {
    const text = quoteCardsText(withNote('quote-card'), LABELS, undefined, undefined, spansOf()).content
    expect(text).toContain('   Start: detached')
    expect(text).toContain('   End: detached')
  })

  it('the hand-off page carries the same stamps beside the shot, the cue and the card', () => {
    let document = createShotRow(doc(), 's1', 0, 3, { rowId: 'r1', anchorId: 'a0', now: NOW })
    document = editShotRow(document, 'r1', 'visual', 'Control room')
    document = createScreenNote(document, 's1', 4, 11, 'lower-third', { noteId: 'n1', anchorId: 'a1', now: NOW })
    document = editScreenNote(document, 'n1', 'primary', 'Dr. Legasov')
    document = createScreenNote(document, 's1', 4, 11, 'quote-card', { noteId: 'n2', anchorId: 'a2', now: NOW })
    document = editScreenNote(document, 'n2', 'quoteText', 'It was not the reactor.')
    const spans = spansOf({
      shots: new Map([['r1', { start: 0, duration: 4 }]]),
      lowerThirds: new Map([['n1', { start: 12, duration: 5 }]]),
      quoteCards: new Map([['n2', { start: 20, duration: 5 }]]),
    })
    const page = editorHandoffHtml(document, LABELS, undefined, undefined, undefined, spans).content
    expect(page).toContain('<th scope="row">Start</th><td><bdi dir="ltr">~00:00</bdi></td>')
    expect(page).toContain('<th scope="row">End</th><td><bdi dir="ltr">~00:04</bdi></td>')
    expect(page).toContain('<span class="at" dir="ltr"><bdi>~00:12</bdi> → <bdi>~00:17</bdi></span>')
    expect(page).toContain('<span class="at" dir="ltr"><bdi>~00:20</bdi> → <bdi>~00:25</bdi></span>')
    // Built with no clock, the page states no stamp at all rather than a zero.
    expect(editorHandoffHtml(document, LABELS).content).not.toContain('class="at"')
  })

  it('the hand-off page states a marked Short’s own in and out when it has a clock', () => {
    const marked = doc({
      sections: [
        { id: 's1', title: 'Hook', body: 'One.' },
        { id: 's2', title: 'The test', body: 'Two.', reel: true },
      ],
    })
    const document = edit(marked, (d) => setShortPlanField(d, 's2', 'title', 'The test'))
    const spans = spansOf({ sections: new Map([['s2', { start: 30, duration: 45 }]]) })
    const page = editorHandoffHtml(document, LABELS, undefined, undefined, undefined, spans).content
    expect(page).toContain('<span class="at" dir="ltr"><bdi>~00:30</bdi> → <bdi>~01:15</bdi></span>')
  })

  it('the caption draft still carries no timecode, and still says why', () => {
    // ADR 0004 and ADR 0172's own ruling: there is no recorded audio to time it against,
    // so a stamp here would be a fabrication. The file says so in its own body instead.
    const content = captionsText(doc(), LABELS).content
    expect(content).toContain(LABELS.captions.untimedNote)
    expect(content).not.toMatch(/\d{2}:\d{2}/)
    expect(content).not.toContain('~')
  })
})

describe('pronunciation and shorts', () => {
  it('the pronunciation CSV writes term, respelling, transliteration and IPA', () => {
    let document = edit(doc(), (d) => addPronunciationTerm(d, 't1'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'term', 'Pripyat'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'respelling', 'PRIP-yat'))
    const content = pronunciationCsv(document).content
    expect(content).toContain('"Term","Say it like","Transliteration","IPA"')
    expect(content).toContain('"Pripyat","PRIP-yat","",""')
  })

  it('the pronunciation CSV carries the transliteration when the writer sets one', () => {
    let document = edit(doc(), (d) => addPronunciationTerm(d, 't1'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'term', 'Pripyat'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'transliteration', 'Prypiat'))
    const content = pronunciationCsv(document).content
    expect(content).toContain('"Pripyat","","Prypiat",""')
  })

  it('the pronunciation CSV has a Variant column and carries it when the writer sets one (ADR 0073)', () => {
    let document = edit(doc(), (d) => addPronunciationTerm(d, 't1'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'term', 'Nevada'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'respelling', 'nuh-VAD-uh'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'variant', 'US'))
    const content = pronunciationCsv(document).content
    expect(content).toContain('"Term","Say it like","Transliteration","IPA","Variant"')
    expect(content).toContain('"Nevada","nuh-VAD-uh","","","US"')
  })

  it('a Short’s Ends at is its Appears at plus its own runtime — one clock, read twice', () => {
    // ADR 0172: the derived out. `shortEnd` reads the same two shipped functions the
    // columns beside it read, so the three cells of one row cannot disagree.
    const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ')
    const marked = doc({
      sections: [
        { id: 's1', title: 'Hook', body: words(150) },
        { id: 's2', title: 'Middle', body: words(300), reel: true },
      ],
    })
    const format: Format = {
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
      deliverableSetIds: ['publish.long-video'],
      repurposeTargets: [],
      methodTags: [],
    }
    const position = sectionFrontTimeSeconds(marked, marked.sections[1]!, 150, format)
    const played = sectionPlayableRuntimeMinutes(marked, marked.sections[1]!, 150, format) * 60
    expect(shortPosition(marked, 's2', format)).toBe(formatFrontTime(position))
    expect(shortEnd(marked, 's2', format)).toBe(formatFrontTime(position + played))
    // And the row prints exactly those three cells, in that order.
    const lines = shortsCsv(marked, LABELS, format).content.split('\r\n')
    expect(lines[1]).toContain(
      `"${shortDuration(marked, 's2', format)}","${shortPosition(marked, 's2', format)}","${shortEnd(marked, 's2', format)}"`,
    )
  })

  it('the shorts CSV serializes only the marked candidates, with all four of their words', () => {
    const marked = doc({
      sections: [
        { id: 's1', title: 'Hook', body: 'One.' },
        { id: 's2', title: 'The 2 a.m. test', body: 'Two.', reel: true },
      ],
    })
    let document = edit(marked, (d) => setShortPlanField(d, 's2', 'title', 'The 2 a.m. test'))
    document = edit(document, (d) => setShortPlanField(d, 's2', 'hook', 'It was already too late.'))
    document = edit(document, (d) => setShortPlanField(d, 's2', 'coverLine', 'The clock on the wall.'))
    document = edit(document, (d) => setShortPlanField(d, 's2', 'caption', 'The 30 seconds that mattered.'))
    const lines = shortsCsv(document, LABELS, null).content.split('\r\n')
    expect(lines[0]).toBe(
      `${CSV_BOM}"#","Section","Title","Hook","Cover line","Caption","Estimated duration","Appears at","Ends at","Script"`,
    )
    expect(lines[1]).toBe(
      '"2","The 2 a.m. test","The 2 a.m. test","It was already too late.","The clock on the wall.","The 30 seconds that mattered.","0:00","~00:00","~00:00","Two."',
    )
    expect(lines).toHaveLength(3) // header, one row, trailing terminator
  })

  /* ---- the honest clock, in the shorts table (ADR 0042 §1/§3) ----------------- */

  /** A spoken Format, counted at the English-cited 150 the video Formats declare. */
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

  it('the shorts HTML states the SAME basis sentence the Shorts view states', () => {
    const marked = doc({
      sections: [{ id: 's1', title: 'Hook', body: 'One.', reel: true }],
    })
    // The page escapes its text, so the Format rung's own apostrophe arrives as an
    // entity — asserted as the page really writes it rather than as the sentence reads.
    const english = shortsHtml(marked, LABELS, SPOKEN, undefined).content
    expect(english).toContain('at 150 words a minute — the Format&#x27;s clock.')
    // The writer's rung has no apostrophe to escape, so this one asserts the sentence
    // itself — the SAME string `paceBasis` hands every screen.
    const own = shortsHtml(marked, LABELS, SPOKEN, { speakingWpm: 120 }).content
    expect(own).toContain(paceBasis(marked, SPOKEN, { speakingWpm: 120 }).sentence)
    expect(own).toContain('at 120 words a minute — your pace.')
  })

  it('an Arabic script counted at the English clock carries the caution into the file', () => {
    const arabic = doc({
      sections: [{ id: 's1', title: 'المقدمة', body: 'لم يكن المفاعل أول ما فشل.', reel: true }],
    })
    const content = shortsHtml(arabic, LABELS, SPOKEN, undefined).content
    expect(content).toContain('an English pace')
    expect(content).toContain(ARABIC_SPEAKING_BAND)
  })

  // ADR 0030: the per-short figure is the SAME speaking clock the whole document uses,
  // scoped to the one section. It invents nothing — 150 words at 150 wpm is one minute.
  it('a short states its own estimated duration, and the marked total is the sum of them', () => {
    const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ')
    const marked = doc({
      sections: [
        { id: 's1', title: 'Hook', body: words(150), reel: true },
        { id: 's2', title: 'Middle', body: words(300) },
        { id: 's3', title: 'Payoff', body: words(75), reel: true },
      ],
    })
    const format: Format = {
      id: 'format.long-video',
      family: 'long-video',
      label: 'Video script',
      lengthUnit: 'run-min',
      tempoWpm: 150,
      editorSurface: 'prose',
      structureTemplate: [],
      timelineLanes: [],
      previewLenses: [],
      shipPresets: [],
      repurposeTargets: [],
      methodTags: [],
    }
    // Each marked short states ITS OWN length, and the longer one reads longer. The
    // figures are `runtime.ts`'s honest proxy (words at a pace, with its per-kind
    // factors), not raw words ÷ wpm — so the test asserts the CONTRACT rather than
    // re-deriving the arithmetic it is checking.
    const hook = shortDuration(marked, 's1', format)
    const payoff = shortDuration(marked, 's3', format)
    expect(hook).toMatch(/^\d+:\d{2}$/)
    expect(payoff).toMatch(/^\d+:\d{2}$/)
    expect(hook).not.toBe('0:00')
    expect(hook > payoff).toBe(true)

    // THE INVARIANT THAT MATTERS: the parts add up to the whole. The lens header's
    // total is the sum of exactly these per-section figures, which is why
    // `reelRuntimeMinutes` reduces over the same function instead of repeating it.
    const parts =
      sectionPlayableRuntimeMinutes(marked, marked.sections[0]!, 150, format) +
      sectionPlayableRuntimeMinutes(marked, marked.sections[2]!, 150, format)
    expect(reelRuntimeMinutes(marked, 150, format)).toBeCloseTo(parts, 10)
    // The unmarked middle section is NOT in that total, even though it is measurable.
    expect(sectionPlayableRuntimeMinutes(marked, marked.sections[1]!, 150, format)).toBeGreaterThan(0)

    // A section that is not in the document produces 0:00 rather than throwing.
    expect(shortDuration(marked, 'nope', format)).toBe('0:00')
  })

  // ADR 0051/ADR 0093: a marked short's exported position is the SAME front-time
  // arithmetic the Inspector's own "Appears at" row already shows on the screen the
  // writer marked it from — one formula, one place, so the two can never disagree.
  it('a short states where it is estimated to appear, ascending down the script', () => {
    const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ')
    const marked = doc({
      sections: [
        { id: 's1', title: 'Hook', body: words(150), reel: true },
        { id: 's2', title: 'Middle', body: words(300) },
        { id: 's3', title: 'Payoff', body: words(75), reel: true },
      ],
    })
    const format: Format = {
      id: 'format.long-video',
      family: 'long-video',
      label: 'Video script',
      lengthUnit: 'run-min',
      tempoWpm: 150,
      editorSurface: 'prose',
      structureTemplate: [],
      timelineLanes: [],
      previewLenses: [],
      shipPresets: [],
      repurposeTargets: [],
      methodTags: [],
    }
    // The first section on the spine always appears at the very start.
    expect(shortPosition(marked, 's1', format)).toBe(formatFrontTime(0))
    // The THIRD short sits after 450 words (the hook and the unmarked middle section
    // both come first) — later than the hook, honestly stamped `~` (ADR 0051), and
    // exactly the SAME arithmetic `sectionFrontTimeSeconds` computes directly, so the
    // exported column can never drift from the formula it names.
    const payoffSeconds = sectionFrontTimeSeconds(marked, marked.sections[2]!, 150, format)
    expect(payoffSeconds).toBeGreaterThan(0)
    expect(shortPosition(marked, 's3', format)).toBe(formatFrontTime(payoffSeconds))
    expect(shortPosition(marked, 's3', format)).not.toBe(shortPosition(marked, 's1', format))
    expect(shortPosition(marked, 's3', format).startsWith('~')).toBe(true)

    // A section that is not in the document produces the same honest zero rather than
    // throwing — the same posture `shortDuration` already takes above.
    expect(shortPosition(marked, 'nope', format)).toBe(formatFrontTime(0))
  })
})

describe('the manuscript exports are untouched', () => {
  it('no deliverable serializer joins the Export menu', () => {
    const ids = exportMenuEntries(null).map((entry) => entry.id)
    expect(ids.some((id) => id.includes('shot-list') || id.includes('captions-untimed'))).toBe(false)
  })
})

/* ========================================================================== */

/**
 * WCAG 2.2 SC 3.1.2, Language of Parts (ADR 0164). Every packet page set `lang` once,
 * on `<html>`, and never again — so an Arabic quote inside an English packet was read
 * aloud with English phonetics. `dir="auto"` had always fixed what a reader SEES; this
 * is what a screen reader HEARS.
 */
describe('the language of a run, not only its direction (ADR 0164)', () => {
  const ARABIC_BODY = 'كان المفاعل غير مستقر بالفعل، والاختبار قد تأجل مرارًا.'
  const ENGLISH_BODY = 'The reactor was already unstable.'

  it('marks an Arabic passage inside an English packet', () => {
    const document = doc({
      sections: [{ id: 's1', role: 'hook', title: 'المقدمة', body: ARABIC_BODY }],
    })
    const html = editorHandoffHtml(document, LABELS).content
    expect(html).toContain('<html lang="en">')
    expect(html).toContain('lang="ar"')
    // The section's script body and its title both carry it.
    expect(html).toContain(`<pre class="script" dir="auto" lang="ar">`)
    expect(html).toContain(`<h2 dir="auto" lang="ar">`)
  })

  it('marks an English passage inside an Arabic packet', () => {
    const document = doc({
      title: 'لماذا انفجر تشيرنوبل',
      sections: [{ id: 's1', role: 'hook', title: 'Hook', body: ENGLISH_BODY }],
    })
    const html = editorHandoffHtml(document, LABELS, null, RTL_LANGUAGE, RTL_CHROME).content
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toContain(`<pre class="script" dir="auto" lang="en">`)
  })

  it('says nothing when the run agrees with the page — no redundant mark', () => {
    const english = editorHandoffHtml(doc(), LABELS).content
    expect(english).toContain('<pre class="script" dir="auto">')
    expect(english).not.toContain('lang="ar"')

    const document = doc({
      title: 'لماذا انفجر تشيرنوبل',
      sections: [{ id: 's1', role: 'hook', title: 'المقدمة', body: ARABIC_BODY }],
    })
    const arabic = editorHandoffHtml(document, LABELS, null, RTL_LANGUAGE, RTL_CHROME).content
    expect(arabic).toContain('<pre class="script" dir="auto">')
    expect(arabic).not.toContain('lang="en"')
  })

  it('leaves a run with no letters alone — digits and timecodes have no language', () => {
    const document = doc({ sections: [{ id: 's1', role: 'hook', title: '00:12', body: '1 2 3' }] })
    const html = editorHandoffHtml(document, LABELS).content
    expect(html).toContain('<h2 dir="auto">')
    expect(html).toContain('<pre class="script" dir="auto">')
  })

  it('calls a mixed run by the majority of its words, and says its direction outright (ADR 0243 point 6)', () => {
    const mostlyArabic = doc({
      sections: [{ id: 's1', role: 'hook', title: 'Hook', body: `${ARABIC_BODY} RBMK` }],
    })
    expect(editorHandoffHtml(mostlyArabic, LABELS).content).toContain(
      '<pre class="script" dir="auto" lang="ar"><span dir="rtl" ',
    )
    const mostlyEnglish = doc({
      sections: [{ id: 's1', role: 'hook', title: 'Hook', body: `مفاعل: ${ENGLISH_BODY}` }],
    })
    expect(editorHandoffHtml(mostlyEnglish, LABELS).content).toContain('<pre class="script" dir="auto"><span dir="ltr" ')
  })

  it('runs each line of a section its own way, with the text as typed', () => {
    const body = `Instagram ما يحتاج هذا كله.\n٥٠٪\n\n«${ARABIC_BODY}» is wrong twice.`
    const page = editorHandoffHtml(doc({ sections: [{ id: 's1', role: 'hook', title: 'Hook', body, marks: [{ kind: 'bold', start: 12, end: 14 }] }] }), LABELS).content
    const pre = /<pre class="script"[^>]*>(.*?)<\/pre>/s.exec(page)![1]!
    expect([...pre.matchAll(/<span dir="(\w+)" style="display:block">/g)].map(([, dir]) => dir)).toEqual(['rtl', 'auto', 'auto', 'ltr'])
    expect(pre.replace(/<[^>]+>/g, '')).toBe(body)
    expect(pre).toContain(`<strong>${body.slice(12, 14)}</strong>`)
  })

  it('marks an Arabic cell in a table page, where the page language is English', () => {
    const document = shot(doc(), 's1', 0, 11, { visual: 'مشهد المفاعل من الخارج' })
    const html = shotListHtml(document, LABELS).content
    expect(html).toContain('<html lang="en">')
    expect(html).toContain('<td dir="auto" lang="ar">مشهد المفاعل من الخارج</td>')
  })
})

/**
 * The project's own names and terms on the handed-off page (ADR 0186).
 *
 * The block exists because the trade's own version of this page does: a copyeditor's
 * style sheet is a deliverable submitted with the edited manuscript, and a show's own
 * glossary travels to whoever translates or subtitles it
 * (research/writers-own-words-dictionaries-and-glossaries.md §2, §4).
 */
describe('names and terms on the handed-off page', () => {
  const KHARTOUM = { id: 'w1', word: 'Khartoum', note: 'the capital, spelled this way throughout' }
  const KHADIJA = { id: 'w2', word: 'خديجة' }

  it('carries the writer’s words, each with its own line', () => {
    const html = editorHandoffHtml(doc(), LABELS, null, undefined, undefined, undefined, undefined, [KHARTOUM, KHADIJA]).content
    expect(html).toContain('<h2>Names and terms</h2>')
    expect(html).toContain('Khartoum')
    expect(html).toContain('the capital, spelled this way throughout')
    expect(html).toContain('خديجة')
  })

  it('puts the block FIRST of the lists under the script', () => {
    // A list met after the pronunciation guide has already been needed and missed.
    const withTerm = addPronunciationTerm(deliverablesOf(doc()), 't1')
    const document = withDeliverables(doc(), setPronunciationField(withTerm, 't1', 'term', 'Dyatlov'))
    const html = editorHandoffHtml(document, LABELS, null, undefined, undefined, undefined, undefined, [KHARTOUM]).content
    expect(html.indexOf('<h2>Names and terms</h2>')).toBeLessThan(html.indexOf('<h2>Pronunciation</h2>'))
  })

  it('says a name’s other spellings under its note, and nothing of the kind for a name with none', () => {
    const page = (chrome?: typeof RTL_CHROME) =>
      editorHandoffHtml(doc(), LABELS, null, chrome ? RTL_LANGUAGE : undefined, chrome, undefined, undefined, [
        { ...KHARTOUM, aliases: ['Al-Khartum', 'كرتوم'] },
        KHADIJA,
      ]).content
    expect(page()).toContain('Also written: <bdi dir="auto">Al-Khartum</bdi> · <bdi dir="auto" lang="ar">كرتوم</bdi></div></td></tr>')
    expect(page().split('Also written:')).toHaveLength(2)
    expect(page(RTL_CHROME)).toContain(RTL_CHROME.editorHandoff.alsoWrittenLabel)
  })

  it('leaves the page byte-identical when the project has no words of its own', () => {
    expect(editorHandoffHtml(doc(), LABELS, null, undefined, undefined, undefined, undefined, []).content).toBe(
      editorHandoffHtml(doc(), LABELS).content,
    )
  })

  it('drops a row the writer opened and never filled in', () => {
    const html = editorHandoffHtml(doc(), LABELS, null, undefined, undefined, undefined, undefined, [
      { id: 'w3', word: '  ', note: 'a note with no word' },
    ]).content
    expect(html).not.toContain('<h2>Names and terms</h2>')
  })

  it('says the heading in the packet’s own language, and lets each word run its own way', () => {
    const html = editorHandoffHtml(doc(), LABELS, null, RTL_LANGUAGE, RTL_CHROME, undefined, undefined, [
      KHADIJA,
      KHARTOUM,
    ]).content
    expect(html).toContain(`<h2>${RTL_CHROME.editorHandoff.namesAndTermsHeading}</h2>`)
    // The English word inside an Arabic packet is marked, exactly as an English passage
    // inside an Arabic script is (ADR 0164).
    expect(html).toContain('lang="en"')
  })
})
