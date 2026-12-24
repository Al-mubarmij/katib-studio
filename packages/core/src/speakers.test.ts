/** Who speaks a shot row (ADR 0257 VD-13): the names, one name in one place, and `whoSpeaks`. */
import { describe, expect, it } from 'vitest'
import { duplicateDocument, updateSection, type StudioDocument } from './document'
import { deliverablesOf, setShotRowField, type Deliverables } from './documentDeliverables'
import { editorHandoffHtml, shotListCsv, shotListHtml, type DeliverableExportLabels } from './deliverableExports'
import { parseKtb, serializeKtb } from './ktb'
import { collectionsView, documentChanges } from './sharedProject'
import { projectRecords } from './sharedProject/seed'
import { renameSpeaker, setSpeaker, speakerOffers, whoSpeaks } from './speakers'

const NOW = '2026-12-24T09:00:00.000Z'
const PROJECT = { id: 'p', title: 'P', createdAt: NOW, updatedAt: NOW, documentIds: ['d'], sharedMaterials: [] }
const BODY = 'The river rose. It took the bridge, and the town.\n\nقال سالم: النهر ارتفع.'
const FIRST = 'The river rose.'
const SECOND = 'It took the bridge, and the town.'
const THIRD = 'النهر ارتفع.'

const shot = (id: string, quote: string, speaker?: string, body = BODY, sectionId = 's') => {
  const start = body.indexOf(quote)
  return {
    id, visual: '', footageType: '', source: '', notes: '', createdAt: NOW,
    anchor: { id: `${id}-a`, sectionId, quote, start, end: start + quote.length, prefix: '', suffix: '', state: 'attached' as const },
    ...(speaker === undefined ? {} : { speaker }),
  }
}
const card = (id: string, primary: string, kind = 'quote-card') => ({ ...shot(id, FIRST), kind, primary, secondary: '' })
const doc = (deliverables: object): StudioDocument => ({
  id: 'd', title: 'D', formatId: 'format.long-video', status: 'draft', createdAt: NOW, updatedAt: NOW,
  sections: [{ id: 's', title: 'Opening', body: BODY }],
  materials: [], deliverables: deliverables as Deliverables,
})
const names = (d: Deliverables) => (d.shots ?? []).map((row) => row.speaker)
const of = (d: StudioDocument) => deliverablesOf(d)

describe('a name on a row', () => {
  const base = of(doc({ shots: [shot('a', FIRST), shot('b', SECOND)] }))
  it('is one row’s, kept with single spaces, and absent when blank', () => {
    const named = setSpeaker(base, 'a', '  Sara   Haddad ')
    expect(names(named)).toEqual(['Sara Haddad', undefined])
    const cleared = setSpeaker(named, 'a', '  ')
    expect('speaker' in cleared.shots![0]!).toBe(false)
    expect(JSON.stringify(cleared)).toBe(JSON.stringify(base))
  })
  it('changes nothing when it is the same name, or the row is gone', () => {
    const named = setSpeaker(base, 'a', 'Sara')
    expect(setSpeaker(named, 'a', 'Sara ')).toBe(named)
    expect(setSpeaker(base, 'a', '')).toBe(base)
    expect(setSpeaker(base, 'gone', 'Sara')).toBe(base)
  })
  it('stays when another field of the row changes', () => {
    expect(names(setShotRowField(setSpeaker(base, 'a', 'Sara'), 'a', 'delivery', 'delivery.voice-over'))[0]).toBe('Sara')
  })
})

describe('one name in one place', () => {
  const base = of(doc({ shots: [shot('a', FIRST, 'Sara'), shot('b', SECOND, 'Omar'), shot('c', THIRD, 'Sara')], screenNotes: [card('q', 'Sara '), card('l', 'Sara', 'lower-third')] }))
  it('a rename changes every row and quote card that has it, and nothing else', () => {
    const next = renameSpeaker(base, 'Sara', 'سارة')
    expect(names(next)).toEqual(['سارة', 'Omar', 'سارة'])
    expect(next.screenNotes!.map((note) => note.primary)).toEqual(['سارة', 'Sara'])
  })
  it('onto a name already used, the two are one', () => {
    const next = renameSpeaker(base, 'Omar', 'Sara')
    expect(names(next)).toEqual(['Sara', 'Sara', 'Sara'])
    expect(speakerOffers(doc(next), [])).toEqual(['Sara'])
  })
  it('changes nothing for a blank name, the same name, or a name that stands nowhere', () => {
    for (const [from, to] of [['Sara', ' '], ['Sara', 'Sara'], ['Lina', 'Sara'], ['', 'Sara']] as const) expect(renameSpeaker(base, from, to)).toBe(base)
  })
})

describe('the names offered', () => {
  const terms = [{ id: '1', word: 'Khartoum' }, { id: '2', word: 'Omar' }]
  it('the rows’ in the order of the script, the quote cards’, then names and terms, none twice', () => {
    const d = doc({ shots: [shot('c', THIRD, 'سالم'), shot('b', SECOND, 'Omar'), shot('a', FIRST, 'Sara')], screenNotes: [card('q', 'Lina'), card('r', 'Sara'), card('l', 'A name card', 'lower-third'), card('e', ' ')] })
    expect(speakerOffers(d, terms)).toEqual(['Sara', 'Omar', 'سالم', 'Lina', 'Khartoum'])
  })
  it('a name on no row and no card is not offered again', () => {
    const d = doc({ shots: [shot('a', FIRST, 'Sara'), shot('b', SECOND)] })
    expect(speakerOffers({ ...d, deliverables: setSpeaker(of(d), 'a', 'Omar') }, [])).toEqual(['Omar'])
  })
})

describe('who speaks these words', () => {
  const said = (d: StudioDocument, start = 0, end = BODY.length) => whoSpeaks(d, 's', start, end).map(({ start, end, speaker }) => [BODY.slice(start, end), speaker])
  const paragraph = BODY.indexOf('\n\n')
  it('nobody, where no row has a speaker', () => {
    expect(said(doc({ shots: [shot('a', FIRST)] }))).toEqual([[BODY, null]])
    expect(whoSpeaks(doc({}), 's', 0, 0)).toEqual([])
    expect(whoSpeaks(doc({}), 'gone', 0, 9)).toEqual([])
  })
  it('each row its own passage; the space between goes with the words before; nothing is carried on', () => {
    const d = doc({ shots: [shot('a', FIRST, 'Sara'), shot('b', SECOND, 'Omar')] })
    expect(said(d)).toEqual([[`${FIRST} `, 'Sara'], [`${SECOND}\n\n`, 'Omar'], [BODY.slice(paragraph + 2), null]])
    // The Arabic paragraph no row covers has nobody.
    expect(said(d, paragraph + 2)).toEqual([[BODY.slice(paragraph + 2), null]])
  })
  it('part of a paragraph', () => {
    expect(said(doc({ shots: [shot('c', THIRD, 'سالم')] }), paragraph + 2)).toEqual([['قال سالم: ', null], [THIRD, 'سالم']])
  })
  it('two rows of one speaker are one stretch', () => {
    expect(said(doc({ shots: [shot('a', FIRST, 'Sara'), shot('b', SECOND, 'Sara')] }), 0, paragraph)).toEqual([[`${FIRST} ${SECOND}`, 'Sara']])
  })
  it('the shorter passage where two overlap, the later row where they are as long; a row with no speaker hides none', () => {
    const whole = `${FIRST} ${SECOND}`
    expect(said(doc({ shots: [shot('b', SECOND, 'Omar'), shot('w', whole, 'Sara')] }), 0, paragraph)).toEqual([[`${FIRST} `, 'Sara'], [SECOND, 'Omar']])
    expect(said(doc({ shots: [shot('a', FIRST, 'Sara'), shot('b', FIRST, 'Omar')] }), 0, FIRST.length)).toEqual([[FIRST, 'Omar']])
    expect(said(doc({ shots: [shot('w', whole, 'Sara'), shot('b', SECOND)] }), 0, paragraph)).toEqual([[whole, 'Sara']])
  })
  it('a row whose words have left the script says nothing', () => {
    const d = updateSection(doc({ shots: [shot('a', FIRST, 'Sara')] }), 's', { body: 'Something else.' })
    expect(whoSpeaks(d, 's', 0, 15)).toEqual([{ start: 0, end: 15, speaker: null }])
  })
})

describe('where it goes', () => {
  const labels: DeliverableExportLabels = {
    shotColumns: { ordinal: '#', section: 'Section', passage: 'Passage', start: 'Start', end: 'End', visual: 'Visual', footageType: 'Type', source: 'Source', notes: 'Notes', delivery: 'Delivery', speaker: 'Speaker' },
    footageTypeLabel: (id) => id, deliveryMarkLabel: () => 'Voice-over', hasDeliveryMarks: true, languageDir: () => undefined,
    screenNoteLabels: (kind) => ({ label: kind, primaryLabel: '', secondaryLabel: '', scriptCue: '' }),
    captions: { charactersPerLine: 42, linesPerCaption: 2, untimedNote: '', handoffNote: '' },
    shortColumns: { ordinal: '#', section: 'Section', title: 'Title', hook: 'Hook', coverLine: 'Cover line', caption: 'Caption', duration: 'Length', position: 'Appears at', end: 'Ends at', script: 'Script' },
  }
  const { speaker: _speaker, ...undeclared } = labels.shotColumns
  const without = doc({ shots: [{ ...shot('a', FIRST), delivery: 'delivery.voice-over' }, shot('b', SECOND)] })
  const withOne = { ...without, deliverables: setSpeaker(of(without), 'b', 'سالم') }
  const files = (d: StudioDocument, columns: DeliverableExportLabels['shotColumns']) => {
    const own = { ...labels, shotColumns: columns }
    return [shotListCsv(d, own), shotListHtml(d, own), editorHandoffHtml(d, own)].map((file) => (typeof file === 'string' ? file : file.content))
  }
  it('the shot list and the hand-off have Speaker before Delivery once a row has one', () => {
    const [csv, page, handoff] = files(withOne, labels.shotColumns) as [string, string, string]
    const lines = csv.replace('\ufeff', '').trim().split('\r\n')
    expect(lines[0]).toContain('"Passage","Speaker","Delivery","Visual"')
    expect(lines[1]).toContain(`"${FIRST}","","Voice-over"`)
    expect(lines[2]).toContain('"سالم","",')
    expect(page.indexOf('>Speaker<')).toBeLessThan(page.indexOf('>Delivery<'))
    expect(handoff.match(/>Speaker</g)).toHaveLength(1)
    expect(handoff).toContain('سالم')
  })
  it('without one, or in a production that does not name them, every file is the same to the byte', () => {
    expect(files(without, labels.shotColumns)).toEqual(files(without, undeclared))
    expect(files(withOne, undeclared)).toEqual(files(without, undeclared))
  })
  it('in a project file and out of it; a file from before it reads the same', () => {
    const back = (d: StudioDocument) => parseKtb(serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0', materials: [], versions: {}, project: { ...PROJECT, metadata: {} }, documents: [d] })).documents[0]!
    expect(names(of(back(withOne)))).toEqual([undefined, 'سالم'])
    expect(names(of(back(without)))).toEqual([undefined, undefined])
  })
  it('travels with a duplicate, and in a shared project’s records', () => {
    let minted = 0
    const copy = duplicateDocument(withOne, { now: NOW, id: 'e', sectionId: () => 'e-s', ownedId: () => `o-${(minted += 1)}`, passageLinkId: () => 'pl', passageMaterialAnchorId: () => 'pa', passageManuscriptAnchorId: () => 'pb' })
    expect(names(of(copy))).toEqual([undefined, 'سالم'])
    const records = projectRecords({ project: PROJECT, documents: [without], takes: {}, cuts: {}, savedLines: [] })
    const ops = documentChanges(collectionsView(records), withOne, () => 'k', without)
    expect(ops).toHaveLength(1)
    expect(JSON.stringify(ops)).toContain('سالم')
  })
})
