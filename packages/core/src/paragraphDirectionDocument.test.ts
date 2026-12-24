/**
 * PER-PARAGRAPH DIRECTION, WHERE IT MEETS THE DOCUMENT (ADR 0175).
 *
 * Three seams, and each one is a place the override could quietly disappear: the one
 * write funnel (`updateSection`), the file (`.ktb`), and the two exports that lay text
 * out for a reader (the print/PDF/.docx blocks, and the hand-off page).
 *
 * The load-bearing claim is RESIDUE-FREEDOM: a section nobody has set is byte-identical
 * to one written before the field existed, so an old file, a new file and a round trip
 * cannot be told apart.
 */
import { describe, expect, it } from 'vitest'
import { createDocument, updateSection } from './document'
import { type Format } from './types'
import { editorHandoffHtml } from './deliverableExports'
import { autocueBlocks, manuscriptBlocks } from './export'
import { toAutocue } from './textExports'
import { parseKtb, serializeKtb } from './ktb'
import { type KtbBundle } from './ktbFormat'
import { createProject } from './project'
import { paragraphDirectionsOf } from './paragraphDirection'

const FORMAT: Format = {
  id: 'test-format',
  family: 'test',
  label: 'Test Format',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [{ role: 'hook', label: 'Hook' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

const NOW = '2026-09-04T00:00:00.000Z'
// Two paragraphs, the first of two sentences, so a prompter cut can be seen to follow
// the paragraph rather than the line. Both are predominantly Arabic, so the detector
// calls them RTL on its own and an override has something to beat.
const BODY = 'Acme يقدم الجديد. وهذا سطر ثان.\n\nثم الفقرة الثانية'

function withBody(body: string) {
  const doc = createDocument(FORMAT, { now: NOW })
  return updateSection(doc, doc.sections[0]!.id, { body })
}

describe('the one write funnel', () => {
  it('stores what it is given, snapped to the paragraph', () => {
    const doc = withBody(BODY)
    const id = doc.sections[0]!.id
    const set = updateSection(doc, id, {
      paragraphDirections: [{ start: 3, end: 4, dir: 'rtl' }],
    })
    expect(paragraphDirectionsOf(set.sections[0]!)).toEqual([
      { start: 0, end: 31, dir: 'rtl' },
    ])
  })

  it('leaves the field ABSENT when nothing is set, and deletes it when it is cleared', () => {
    const doc = withBody(BODY)
    const id = doc.sections[0]!.id
    expect('paragraphDirections' in doc.sections[0]!).toBe(false)
    const set = updateSection(doc, id, { paragraphDirections: [{ start: 0, end: 1, dir: 'ltr' }] })
    const cleared = updateSection(set, id, { paragraphDirections: [] })
    expect('paragraphDirections' in cleared.sections[0]!).toBe(false)
  })

  it('carries an override through a body edit it was not given directions for', () => {
    const doc = withBody(BODY)
    const id = doc.sections[0]!.id
    const set = updateSection(doc, id, { paragraphDirections: [{ start: 35, end: 36, dir: 'ltr' }] })
    const edited = updateSection(set, id, { body: BODY.replace('Acme', 'Acme Corporation') })
    const [span] = paragraphDirectionsOf(edited.sections[0]!)
    expect(edited.sections[0]!.body.slice(span!.start, span!.end)).toBe('ثم الفقرة الثانية')
    expect(span!.dir).toBe('ltr')
  })
})

describe('the file', () => {
  const bundle = (doc: ReturnType<typeof withBody>): KtbBundle => ({
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: '0.0.0',
    project: { ...createProject({ id: 'p', now: NOW, title: 'P' }), documentIds: [doc.id] },
    documents: [doc],
    materials: [],
    versions: {},
    cuts: {},
    takes: {},
    savedLines: [],
    projects: [],
  })

  it('round-trips an override, and a file written before the field reads as none', () => {
    const doc = withBody(BODY)
    const id = doc.sections[0]!.id
    const set = updateSection(doc, id, { paragraphDirections: [{ start: 0, end: 1, dir: 'rtl' }] })
    const back = parseKtb(serializeKtb(bundle(set)))
    expect(paragraphDirectionsOf(back.documents[0]!.sections[0]!)).toEqual([
      { start: 0, end: 31, dir: 'rtl' },
    ])
    const older = parseKtb(serializeKtb(bundle(doc)))
    expect(paragraphDirectionsOf(older.documents[0]!.sections[0]!)).toEqual([])
  })

  it('drops a damaged stored value rather than failing the whole file', () => {
    const doc = withBody(BODY)
    const raw = JSON.parse(serializeKtb(bundle(doc))) as {
      documents: { sections: { paragraphDirections?: unknown }[] }[]
    }
    raw.documents[0]!.sections[0]!.paragraphDirections = 'sideways'
    const back = parseKtb(JSON.stringify(raw))
    expect(paragraphDirectionsOf(back.documents[0]!.sections[0]!)).toEqual([])
  })
})

describe('the exports that lay text out', () => {
  it('lets an override beat the share reading in the print/PDF/.docx blocks', () => {
    const doc = withBody(BODY)
    const id = doc.sections[0]!.id
    // "Acme يقدم الجديد" is predominantly Arabic, so the detector calls it RTL on its own.
    const auto = manuscriptBlocks(doc).filter((b) => b.kind === 'paragraph')
    expect(auto[0]!.rtl).toBe(true)
    const set = updateSection(doc, id, { paragraphDirections: [{ start: 0, end: 1, dir: 'ltr' }] })
    const forced = manuscriptBlocks(set).filter((b) => b.kind === 'paragraph')
    expect(forced[0]!.rtl).toBe(false)
    // The paragraph nobody set keeps the detector's answer.
    expect(forced[1]!.rtl).toBe(true)
  })

  it('carries the paragraph’s direction onto every prompter line cut from it', () => {
    const doc = withBody(BODY)
    const id = doc.sections[0]!.id
    expect(autocueBlocks(doc)[0]!.lines.every((line) => line.dir === undefined)).toBe(true)

    const set = updateSection(doc, id, { paragraphDirections: [{ start: 0, end: 1, dir: 'ltr' }] })
    const lines = autocueBlocks(set)[0]!.lines
    // Every sentence of the paragraph the writer set carries it; every sentence of the
    // paragraph they did not is left on auto.
    expect(lines.map((line) => line.dir)).toEqual(['ltr', 'ltr', undefined])
    // And the .txt file the presenter is emailed is byte-identical either way.
    expect(toAutocue(set)).toBe(toAutocue(doc))
  })

  it('splits the hand-off page per paragraph ONLY once an override exists', () => {
    const doc = withBody(BODY)
    const id = doc.sections[0]!.id
    const plain = editorHandoffHtml(doc, LABELS).content
    expect(plain.match(/<pre class="script"/g)).toHaveLength(1)
    expect(plain).toContain('<pre class="script" dir="auto" lang="ar">')

    const set = updateSection(doc, id, { paragraphDirections: [{ start: 0, end: 1, dir: 'ltr' }] })
    const split = editorHandoffHtml(set, LABELS).content
    expect(split.match(/<pre class="script"/g)).toHaveLength(2)
    // Its direction is the writer's; its language is still what its words are in (ADR 0164).
    expect(split).toContain('<pre class="script" dir="ltr" lang="ar">')
    // The paragraph nobody set is still inferred, now on its own words rather than on the
    // section's first strong character.
    expect(split).toContain('<pre class="script" dir="auto" lang="ar">')
  })
})

/** The pack-supplied words the hand-off page needs; core imports no pack (ADR 0002). */
const LABELS = {
  shotColumns: {
    ordinal: '#',
    section: 'Section',
    passage: 'Passage',
    start: 'Start',
    end: 'End',
    visual: 'Visual',
    footageType: 'Footage',
    source: 'Source',
    notes: 'Notes',
    delivery: 'Delivery',
  },
  footageTypeLabel: (id: string) => id,
  screenNoteLabels: () => ({ singular: 'Lower third', plural: 'Lower thirds' }),
} as unknown as Parameters<typeof editorHandoffHtml>[1]
