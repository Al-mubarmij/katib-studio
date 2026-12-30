import { describe, expect, it } from 'vitest'
import {
  KTB_EXTENSION,
  KTB_FORMAT_VERSION,
  KTB_MIME,
  KtbFormatError,
  type KtbBundle,
} from './ktbFormat'
import { outgoingOf, withOutgoing } from './shownNumerals'
import { parseKtb, serializeKtb, validateKtbAggregate } from './ktb'
import {
  addCommentReply,
  addRangeComment,
  createDocument,
  createDoNotTranslate,
  createPronunciationAnchor,
  createScreenNote,
  createShotRow,
  editScreenNote,
  editShotRow,
  withDeliverables,
  withStatus,
  type MaterialItem,
  type Section,
} from './document'
import { markPassage } from './materialActs'
import { keepBeside, newFact } from './projectFacts'
import { withAnswer } from './answers'
import { withQuestion } from './catchUp'
import { insertPassageIntoSection } from './exactQuotes'
import {
  addPronunciationTerm,
  deliverablesOf,
  setPronunciationField,
  setShortPlanField,
  setTeaserField,
} from './documentDeliverables'
import {
  emptyPackaging,
  packagingOf,
  primaryOptionText,
  setPackagingText,
  setPrimaryPackagingOption,
  updatePackagingOption,
} from './packaging'
import { setChapterLabel, setSponsorField, setPremiereAt } from './packagingInstrument'
import { briefOf } from './brief'
import { marksOf } from './textMarks'
import { translationsOf } from './translations'
import { translatorNotesOf } from './translatorNotes'
import { runtimeTargetOf } from './targets'
import { duplicateDocument } from './document'
import {
  constraintsOf,
  obviousTakesOf,
  parkWorry,
  setConstraint,
  setObviousTake,
  setSpark,
  sparkOf,
  worriesOf,
} from './craftInstruments'
import {
  createProject,
  DEFAULT_PROJECT_ID,
  defaultProject,
  groupDocumentsByProject,
  withDefaultProject,
  type Project,
} from './project'
import { makeVersion } from './version'
import { type Format } from './types'

/**
 * Minimal, valid Format built inline (never import `@katib/packs` from core —
 * packs sits above core, ADR 0002). Mirrors the fixture in document.test.ts.
 */
const FORMAT: Format = {
  id: 'test-format',
  family: 'test',
  label: 'Test Format',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [
    { role: 'hook', label: 'Hook' },
    { role: 'body', label: 'Body' },
  ],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

const NOW = '2026-08-12T00:00:00.000Z'

/** A full, non-trivial bundle: a project of one document, shared + top-level materials, one version. */
function makeBundle(): KtbBundle {
  const doc = createDocument(FORMAT, { now: NOW, id: 'doc-1', title: 'Episode 1' })
  const sharedMaterials: MaterialItem[] = [
    { id: 'sm1', title: 'Recurring source', sources: [{ id: 's1', text: 'https://ref' }], body: 'shared note' },
  ]
  const project: Project = {
    ...createProject({ id: 'proj-1', now: NOW, title: 'My Series' }),
    documentIds: [doc.id],
    sharedMaterials,
    metadata: { note: 'a forward-compat bag' } as Project['metadata'],
  }
  const topLevelMaterials: MaterialItem[] = [
    { id: 'm1', title: 'Project material', sources: [{ id: 's1', text: 'https://x' }], body: 'body' },
  ]
  const version = makeVersion(doc, NOW, 'first save')
  return {
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: '0.0.0',
    project,
    documents: [doc],
    materials: topLevelMaterials,
    versions: { [doc.id]: [version] },
    cuts: {},
    takes: {},
    savedLines: [],
    projects: [defaultProject(NOW)],
  }
}

describe('constants', () => {
  it('exposes the newest format version, mime, and extension', () => {
    expect(KTB_FORMAT_VERSION).toBe(6)
    expect(KTB_MIME).toBe('application/vnd.katib.project+json')
    expect(KTB_EXTENSION).toBe('.ktb')
  })
})

describe('serializeKtb', () => {
  it('a copy keeps how numbers and dates go out, and its documents as they were typed (ADR 0257 VD-19)', () => {
    const plain = makeBundle()
    const project = withOutgoing(withOutgoing(plain.project, 'numerals', 'context'), 'calendar', 'both')
    const back = parseKtb(serializeKtb({ ...plain, project }))
    expect(outgoingOf(back.project)).toEqual({ numerals: 'context', calendar: 'both' })
    expect(back.documents).toEqual(parseKtb(serializeKtb(plain)).documents)
    const again = withOutgoing(withOutgoing(back.project, 'numerals', ''), 'calendar', '')
    expect(serializeKtb({ ...back, project: again })).toBe(serializeKtb(parseKtb(serializeKtb(plain))))
  })

  it('produces pretty, 2-space-indented JSON', () => {
    const text = serializeKtb(makeBundle())
    expect(text).toContain('\n  "')
    // parseable back to an object
    expect(() => JSON.parse(text)).not.toThrow()
  })

  it('is deterministic — the same bundle yields identical text on repeat calls', () => {
    const bundle = makeBundle()
    expect(serializeKtb(bundle)).toBe(serializeKtb(bundle))
  })

  it('is stable — value-equal bundles serialize identically regardless of key order', () => {
    const project = createProject({ id: 'p', now: NOW })
    const a = {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '1',
      project,
      documents: [],
      materials: [],
      versions: {},
    } as KtbBundle
    // Same values, keys inserted in reverse order.
    const b = {
      versions: {},
      materials: [],
      documents: [],
      project,
      appVersion: '1',
      app: 'katib-studio',
      ktbFormatVersion: 1,
    } as KtbBundle
    expect(serializeKtb(a)).toBe(serializeKtb(b))
  })
})

describe('serializeKtb → parseKtb round-trip', () => {
  it('preserves project, documents, materials, and versions exactly', () => {
    const bundle = makeBundle()
    const parsed = parseKtb(serializeKtb(bundle))
    expect(parsed).toEqual(bundle)
    expect(parsed.project).toEqual(bundle.project)
    expect(parsed.documents).toEqual(bundle.documents)
    expect(parsed.materials).toEqual(bundle.materials)
    expect(parsed.versions).toEqual(bundle.versions)
    // version history (with its nested snapshot) survives intact
    expect(parsed.versions['doc-1']?.[0]?.snapshot).toEqual(bundle.documents[0])
  })

  it('preserves project.metadata and sharedMaterials', () => {
    const bundle = makeBundle()
    const parsed = parseKtb(serializeKtb(bundle))
    expect(parsed.project.metadata).toEqual({ note: 'a forward-compat bag' })
    expect(parsed.project.sharedMaterials).toEqual(bundle.project.sharedMaterials)
  })

  it('keeps words that stand until a day with their usual ones, live and in History, and drops a damaged one', () => {
    const bundle = makeBundle()
    bundle.materials = structuredClone(bundle.project.sharedMaterials)
    const place = { start: 0, end: 3, quote: 'The', prefix: '', suffix: ' box', state: 'attached' as const }
    const words = { words: 'A', now: 'The', at: '2027-03-15T08:00:00.000Z' }
    const page = bundle.documents[0]!
    const own = { 'until:u1': { id: 'u1', ...place }, 'usual:u1': words, 'ends:u1': '2027-03-21' }
    Object.assign(page.sections[0]!, own)
    page.usual = [{ id: 'u2', in: ['title'], ends: '2027-03-16T12:00', ...place, ...words }, { id: 'bad' } as never]
    bundle.versions['doc-1']![0]!.snapshot = structuredClone(page)
    const parsed = validateKtbAggregate(parseKtb(serializeKtb({ ...bundle, ktbFormatVersion: 6 })))
    for (const one of [parsed.documents[0]!, parsed.versions['doc-1']![0]!.snapshot]) {
      expect(one.usual).toEqual(page.usual.slice(0, 1))
      expect(one.sections[0]).toMatchObject(own)
    }
  })

  it('keeps the motifs and their rules, live and in History, and opens a file from before them', () => {
    const bundle = makeBundle()
    bundle.materials = structuredClone(bundle.project.sharedMaterials)
    expect(parseKtb(serializeKtb(bundle)).documents[0]).not.toHaveProperty('motifs')
    const motifs = [{ id: 'motif-1', phrase: 'الباب الأزرق', restSeconds: 90, most: 3, createdAt: '2026-12-24T09:00:00.000Z' }]
    bundle.documents[0]!.motifs = motifs
    bundle.versions['doc-1']![0]!.snapshot = structuredClone(bundle.documents[0]!)
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    expect(parsed.documents[0]!.motifs).toEqual(motifs)
    expect(parsed.versions['doc-1']![0]!.snapshot.motifs).toEqual(motifs)
    bundle.documents[0]!.motifs = [{ ...motifs[0]!, most: -1 }]
    expect(() => validateKtbAggregate(bundle)).toThrow('motifs[0].most')
  })

  it('keeps an answer with the words it was given for, and what Final was set with, live and in History (ADR 0259 point 3)', () => {
    const bundle = makeBundle()
    bundle.materials = structuredClone(bundle.project.sharedMaterials)
    const first = { ...bundle.documents[0]!, sections: bundle.documents[0]!.sections.map((section, at) => ({ ...section, body: `الاشتراك شهري ${at}` })) }
    const stamp = { commentId: 'yes', anchorId: 'yes-anchor', now: '2026-03-04T10:00:00.000Z', author: { id: 'lina', name: 'Lina' } }
    const doc = withStatus(withAnswer(first, { said: 'approved', on: { page: true }, note: 'شكرًا' }, stamp), 'final')
    expect(doc.comments?.at(-1)?.verdict?.covers.length).toBeGreaterThan(0)
    const picture = withAnswer(
      { ...doc, materials: [...(doc.materials ?? []), { id: 'box', title: 'box.png', sources: [], body: '', file: { name: 'box.png', type: 'image/png', size: 3, key: 'box-key' } }] },
      { said: 'change', on: { materialId: 'box' }, note: 'Bigger' },
      { ...stamp, commentId: 'ask', anchorId: 'ask-anchor' },
    )
    // A commenter's, that waits for a studio that may change the stage (ADR 0258 point 15).
    picture.comments = picture.comments!.map((one) => (one.id === 'yes' ? { ...one, awaitsStage: true as const } : one))
    bundle.documents[0] = picture
    bundle.versions[picture.id]![0]!.snapshot = structuredClone(picture)
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    for (const read of [parsed.documents[0]!, parsed.versions[picture.id]![0]!.snapshot]) {
      expect(read.comments).toEqual(picture.comments)
      expect(read.finalFor).toBe(picture.finalFor)
    }
    const bad = structuredClone(bundle)
    ;(bad.documents[0]!.comments!.at(-1)!.verdict as { said: string }).said = 'maybe'
    // An answer this studio cannot read opens as the comment it also is.
    expect(validateKtbAggregate(parseKtb(serializeKtb(bad))).documents[0]!.comments!.at(-1)).toMatchObject({ body: 'Bigger' })
    expect(validateKtbAggregate(parseKtb(serializeKtb(bad))).documents[0]!.comments!.at(-1)).not.toHaveProperty('verdict')
  })

  it('keeps whom a question is for, its day and what it holds up, live and in History, and drops what is not whole (ADR 0259 point 7)', () => {
    const bundle = makeBundle()
    bundle.materials = structuredClone(bundle.project.sharedMaterials)
    const doc = bundle.documents[0]!
    const first = { ...doc, sections: doc.sections.map((section) => ({ ...section, body: '89 ريالًا في الشهر' })) }
    const made = addRangeComment(first, first.sections[0]!.id, 0, 2, 'Is it 89?', { commentId: 'q', anchorId: 'q-a', now: '2026-03-04T10:00:00.000Z' })
    const asked = withQuestion(made, 'q', { for: { id: 'lina', name: 'Lina' }, by: '2026-03-08', holds: ['strings'] })
    bundle.documents[0] = asked
    bundle.versions[asked.id]![0]!.snapshot = structuredClone(asked)
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    for (const read of [parsed.documents[0]!, parsed.versions[asked.id]![0]!.snapshot]) expect(read.comments).toEqual(asked.comments)
    const bad = structuredClone(bundle)
    Object.assign(bad.documents[0]!.comments![0]!, { for: { name: ' ' }, by: 'Thursday', holds: 'strings' })
    const [comment] = validateKtbAggregate(parseKtb(serializeKtb(bad))).documents[0]!.comments!
    expect(comment).toMatchObject({ body: 'Is it 89?' })
    for (const field of ['for', 'by', 'holds']) expect(comment).not.toHaveProperty(field)
  })

  it('preserves and strictly validates durable range comments in live and History documents', () => {
    const bundle = makeBundle()
    bundle.materials = structuredClone(bundle.project.sharedMaterials)
    const source = bundle.documents[0]!
    source.sections[0]!.body = 'قبل مرحبًا بعد'
    const commented = addRangeComment(source, source.sections[0]!.id, 4, 10, 'راجع', {
      commentId: 'comment-1', anchorId: 'anchor-1', now: NOW, author: { id: 'ana', name: 'Ana' },
    })
    bundle.documents[0] = commented
    bundle.versions[commented.id] = [makeVersion(commented, NOW)]
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    expect(parsed.documents[0]?.comments?.[0]?.anchor.quote).toBe('مرحبًا')
    // Who wrote it, in a shared project (S-6b), comes back with it.
    expect(parsed.documents[0]?.comments?.[0]?.author).toEqual({ id: 'ana', name: 'Ana' })
    // Its replies and whom it mentions (S-9) come back with it too.
    const replied = addCommentReply(
      { ...commented, comments: [{ ...commented.comments![0]!, mentions: [{ id: 'ben', name: 'Ben' }] }] },
      'comment-1', 'تم', { replyId: 'reply-1', now: NOW, author: { id: 'ben', name: 'Ben' }, mentions: [{ id: 'ana', name: 'Ana' }] },
    )
    const withReplies = structuredClone(bundle)
    withReplies.documents[0] = replied
    const reread = validateKtbAggregate(parseKtb(serializeKtb(withReplies)))
    expect(reread.documents[0]?.comments?.[0]?.mentions).toEqual([{ id: 'ben', name: 'Ben' }])
    expect(reread.documents[0]?.comments?.[0]?.replies).toEqual(replied.comments![0]!.replies)
    // The sent page a reader's comment came from (ADR 0235 L-3) comes back with it.
    const fromPage = structuredClone(bundle)
    fromPage.documents[0]!.comments![0]!.fromSentPage = { id: 'page-1', forWhom: 'Sam' }
    expect(validateKtbAggregate(parseKtb(serializeKtb(fromPage))).documents[0]?.comments?.[0]?.fromSentPage).toEqual({ id: 'page-1', forWhom: 'Sam' })
    const badReply = structuredClone(withReplies)
    badReply.documents[0]!.comments![0]!.replies![0]!.body = ''
    expect(() => validateKtbAggregate(badReply)).toThrow(KtbFormatError)
    const bad = structuredClone(bundle)
    bad.documents[0]!.comments![0]!.anchor.start = 5
    expect(() => validateKtbAggregate(bad)).toThrow(KtbFormatError)

    const historicalCollision = structuredClone(bundle)
    historicalCollision.documents[0]!.comments = undefined
    historicalCollision.versions[commented.id]![0]!.snapshot.comments![0]!.id = 'sm1'
    expect(() => validateKtbAggregate(historicalCollision)).toThrow(KtbFormatError)
  })

  it('carries the four craft instruments through, and writes no key for a document without them (ADR 0187)', () => {
    const bundle = makeBundle()
    const plain = parseKtb(serializeKtb(bundle))
    expect('spark' in plain.documents[0]!).toBe(false)
    expect('worries' in plain.documents[0]!).toBe(false)
    expect('obviousTakes' in plain.documents[0]!).toBe(false)
    expect('constraints' in plain.documents[0]!).toBe(false)

    let doc = setSpark(bundle.documents[0]!, 'لأن أحدًا لم يقلها.', NOW)
    doc = parkWorry(doc, 'This is derivative.', NOW)
    doc = setObviousTake(doc, 0, 'It is about the money.')
    doc = setConstraint(doc, 'avoid', { words: ['رحلة'] })
    bundle.documents[0] = doc

    const parsed = parseKtb(serializeKtb(bundle))
    expect(sparkOf(parsed.documents[0]!)?.text).toBe('لأن أحدًا لم يقلها.')
    expect(worriesOf(parsed.documents[0]!)[0]!.text).toBe('This is derivative.')
    expect(obviousTakesOf(parsed.documents[0]!)).toEqual(['It is about the money.'])
    expect(constraintsOf(parsed.documents[0]!)).toEqual([{ id: 'avoid', words: ['رحلة'] }])
  })

  it('carries a count whole, its versions too, and writes no key for a document that counts nothing (ADR 0261)', () => {
    const bundle = makeBundle()
    expect('piles' in parseKtb(serializeKtb(bundle)).documents[0]!).toBe(false)
    const piles = [{ id: 'p', name: 'شقق', day: '2026-12-27' }, { id: 'q', name: '', follows: 'p' }]
    const counted = [
      { id: 'a', pile: 'p', text: 'شقة غرفتين', from: 'خالد', address: 'https://example.org/1', answer: 'yes' as const },
      { id: 'b', pile: 'p', text: 'Two rooms', answer: 'out' as const, sameAs: 'a' },
      { id: 'c', pile: 'q', text: 'More', aside: true as const, apart: ['a'] },
    ]
    const doc = { ...bundle.documents[0]!, piles, counted }
    bundle.documents[0] = doc
    bundle.versions[doc.id]![0]!.snapshot = structuredClone(doc)
    const parsed = parseKtb(serializeKtb(bundle))
    for (const read of [parsed.documents[0]!, parsed.versions[doc.id]![0]!.snapshot]) expect(read).toMatchObject({ piles, counted })

    const copy = duplicateDocument(parsed.documents[0]!, { now: NOW, id: 'copy', sectionId: () => crypto.randomUUID() })
    expect(copy.counted!.map(({ text, answer }) => [text, answer])).toEqual(counted.map(({ text, answer }) => [text, answer]))
    expect(copy.counted![0]!.pile).toBe(copy.piles![0]!.id)
    expect(copy.piles![1]!.follows).toBe(copy.piles![0]!.id)
    expect(copy.counted![1]!.sameAs).toBe(copy.counted![0]!.id)
    expect(copy.counted![2]!.apart).toEqual([copy.counted![0]!.id])
    expect([...copy.piles!, ...copy.counted!].some(({ id }) => ['p', 'q', 'a', 'b', 'c'].includes(id))).toBe(false)
  })
})


describe('parseKtb validation', () => {
  it('rejects a Held Beat owned by a Section in another document', () => {
    const bundle = makeBundle()
    const first = bundle.documents[0]!
    const other = createDocument(FORMAT, { now: NOW, id: 'doc-2' })
    first.heldBeats = [{
      id: 'beat-1',
      sectionId: other.sections[0]!.id,
      durationSeconds: 4,
      createdAt: NOW,
    }]
    bundle.documents.push(other)
    bundle.project.documentIds.push(other.id)
    bundle.project.sharedMaterials = []
    bundle.materials = []
    bundle.projects = []
    expect(() => validateKtbAggregate(parseKtb(JSON.stringify(bundle)))).toThrow(/heldBeats.*sectionId/i)
  })

  it('carries a marked passage through a round trip, and refuses one with no keyword (ADR 0228)', () => {
    const bundle = makeBundle()
    const doc = bundle.documents[0]!
    bundle.project.sharedMaterials = []
    bundle.materials = []
    doc.materials = [{ id: 'mat-1', title: 'Interview one', sources: [], body: 'rainfall fell by a third' }]
    doc.markedPassages = [markPassage(doc, 'mat-1', 0, 8, 'Water', {
      passageId: 'mark-1', anchorId: 'mark-anchor-1', now: NOW,
    }).markedPassages![0]!]
    const parsed = validateKtbAggregate(parseKtb(JSON.stringify(bundle)))
    expect(parsed.documents[0]?.markedPassages?.[0]).toMatchObject({
      id: 'mark-1', keywords: ['Water'], material: { id: 'mark-anchor-1', materialId: 'mat-1', quote: 'rainfall' },
    })
    doc.markedPassages = [{ ...doc.markedPassages[0]!, keywords: [] }]
    expect(() => validateKtbAggregate(parseKtb(JSON.stringify(bundle)))).toThrow(KtbFormatError)
  })

  it('carries words put into the writing, and their citation, through a round trip (ADR 0230)', () => {
    const bundle = makeBundle()
    const doc = bundle.documents[0]!
    bundle.project.sharedMaterials = []
    bundle.materials = []
    doc.materials = [{ id: 'mat-1', title: 'Interview one', sources: [], body: 'rainfall fell by a third' }]
    doc.sections[0]!.body = 'We know today.'
    const landed = insertPassageIntoSection(doc, {
      materialId: 'mat-1', materialStart: 0, materialEnd: 8, sectionId: doc.sections[0]!.id, at: 8,
    }, { linkId: 'link-1', materialAnchorId: 'ma-1', manuscriptAnchorId: 'sa-1', now: NOW })!
    bundle.documents[0] = landed.doc
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    expect(parsed.documents[0]?.sections[0]?.body).toBe('We know rainfall today.')
    expect(parsed.documents[0]?.passageLinks?.[0]).toMatchObject({
      id: 'link-1',
      material: { id: 'ma-1', materialId: 'mat-1', quote: 'rainfall' },
      manuscript: { id: 'sa-1', start: 8, end: 16, quote: 'rainfall' },
    })
  })

  /**
   * ADR 0244 §6: removing a material detaches the passage links a Cut holds to it, so a
   * Cut's link may name a material the document no longer has, as long as that end is
   * detached. An attached end still needs its material.
   */
  it('carries a Cut\'s passage link whose source was removed, detached, and refuses an attached one', () => {
    const bundle = makeBundle()
    const doc = bundle.documents[0]!
    bundle.project.sharedMaterials = []
    bundle.materials = []
    doc.materials = [{ id: 'mat-1', title: 'Interview one', sources: [], body: 'rainfall fell by a third' }]
    doc.sections[0]!.body = 'We know today.'
    const landed = insertPassageIntoSection(doc, {
      materialId: 'mat-1', materialStart: 0, materialEnd: 8, sectionId: doc.sections[0]!.id, at: 8,
    }, { linkId: 'link-1', materialAnchorId: 'ma-1', manuscriptAnchorId: 'sa-1', now: NOW })!
    const link = landed.doc.passageLinks![0]!
    const cutSection = { ...landed.doc.sections[0]!, id: 'cut-section' }
    const cutLink = { ...link, manuscript: { ...link.manuscript, sectionId: 'cut-section' }, material: { ...link.material, state: 'detached' as const } }
    bundle.documents[0] = { ...landed.doc, materials: [], passageLinks: undefined }
    bundle.cuts = {
      [doc.id]: [{ id: 'cut', docId: doc.id, section: cutSection, title: 'Cut', preview: 'kept', cutAt: NOW, passageLinks: [cutLink] }],
    }
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    expect(parsed.cuts?.[doc.id]?.[0]?.passageLinks?.[0]?.material.state).toBe('detached')
    bundle.cuts[doc.id]![0]!.passageLinks = [{ ...cutLink, material: { ...cutLink.material, state: 'attached' } }]
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(bundle)))).toThrow(KtbFormatError)
  })

  it('rejects malformed and duplicate Held Beats before writes', () => {
    const bundle = makeBundle()
    const doc = bundle.documents[0]!
    const sectionId = doc.sections[0]!.id
    doc.heldBeats = [
      { id: 'beat-1', sectionId, durationSeconds: 0, createdAt: NOW },
      { id: 'beat-1', sectionId, durationSeconds: 2, createdAt: 'not-iso' },
    ]
    expect(() => validateKtbAggregate(parseKtb(JSON.stringify(bundle)))).toThrow(KtbFormatError)
  })

  it('throws KtbFormatError on non-JSON text', () => {
    expect(() => parseKtb('not json at all {')).toThrow(KtbFormatError)
  })

  it('names an EMPTY file plainly — the husk a failed save leaves is not "invalid JSON"', () => {
    expect(() => parseKtb('')).toThrow(/empty.*export the project again/i)
    expect(() => parseKtb('  \n\t ')).toThrow(/empty.*export the project again/i)
    // Non-empty garbage keeps the JSON message.
    expect(() => parseKtb('not json at all {')).toThrow(/not valid JSON/i)
  })

  it('throws KtbFormatError when the top level is not an object', () => {
    expect(() => parseKtb('[]')).toThrow(KtbFormatError)
    expect(() => parseKtb('42')).toThrow(KtbFormatError)
  })

  it('throws KtbFormatError when ktbFormatVersion is missing', () => {
    const text = JSON.stringify({ project: {}, documents: [] })
    expect(() => parseKtb(text)).toThrow(KtbFormatError)
  })

  it('throws KtbFormatError on an unknown future version (does not silently accept)', () => {
    const text = JSON.stringify({ ktbFormatVersion: 7, project: {}, documents: [] })
    expect(() => parseKtb(text)).toThrow(/reads up to version 6, but the file says 7/)
  })

  it('throws KtbFormatError when the project is missing', () => {
    const text = JSON.stringify({ ktbFormatVersion: 1, documents: [] })
    expect(() => parseKtb(text)).toThrow(KtbFormatError)
  })

  it('throws KtbFormatError when documents is missing (or not an array)', () => {
    expect(() => parseKtb(JSON.stringify({ ktbFormatVersion: 1, project: {} }))).toThrow(
      KtbFormatError,
    )
    expect(() =>
      parseKtb(JSON.stringify({ ktbFormatVersion: 1, project: {}, documents: {} })),
    ).toThrow(KtbFormatError)
  })

  it('rejects malformed nested version snapshots and mismatched document references', () => {
    const malformed = makeBundle()
    const version = malformed.versions['doc-1']?.[0]
    if (!version) throw new Error('the fixture needs one version')
    version.snapshot = { ...version.snapshot, id: 'another-document' }

    expect(() => parseKtb(serializeKtb(malformed))).toThrow(KtbFormatError)
  })
})

describe('parseKtb tolerance for absent optional arrays', () => {
  it('defaults missing optional archive state for older v1 files', () => {
    const text = JSON.stringify({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: createProject({ id: 'p', now: NOW }),
      documents: [],
    })
    const parsed = parseKtb(text)
    expect(parsed.materials).toEqual([])
    expect(parsed.versions).toEqual({})
    expect(parsed.cuts).toEqual({})
    expect(parsed.takes).toEqual({})
    expect(parsed.savedLines).toEqual([])
  })

  it('defaults a missing projects list to [] — an older .ktb has no grouping', () => {
    const text = JSON.stringify({
      ktbFormatVersion: 1,
      project: createProject({ id: 'p', now: NOW }),
      documents: [createDocument(FORMAT, { now: NOW, id: 'doc-1' })],
    })
    expect(parseKtb(text).projects).toEqual([])
  })

  it('defaults a missing appVersion to an empty string', () => {
    const text = JSON.stringify({
      ktbFormatVersion: 1,
      project: createProject({ id: 'p', now: NOW }),
      documents: [],
    })
    expect(parseKtb(text).appVersion).toBe('')
  })
})

describe('one-Project aggregate validation', () => {
  function validAggregate(): KtbBundle {
    const document = createDocument(FORMAT, { now: NOW, id: 'document' })
    document.projectId = 'project'
    document.sections = [{ id: 'section', title: 'بداية', body: 'English وعربي' }]
    document.materials = [{ id: 'material', title: 'Source', sources: [], body: 'context' }]
    document.links = [{ id: 'link', materialId: 'material', sectionId: 'section', createdAt: NOW }]
    document.promises = [{ id: 'promise', setupSectionId: 'section', setupText: 'setup', createdAt: NOW }]
    document.keptPromises = [{ id: 'kept', sourceDocumentId: 'elsewhere', sourceTitle: 'Search ad', promiseId: 'p1', setupText: 'setup', payoffSectionId: 'section', createdAt: NOW }]
    return {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'project', now: NOW }), documentIds: ['document'] },
      documents: [document],
      materials: [],
      versions: { document: [{ ...makeVersion(document, NOW), id: 'version' }] },
      cuts: { document: [{ id: 'cut', docId: 'document', section: { id: 'cut-section', title: 'Cut', body: 'kept' }, title: 'Cut', preview: 'kept', cutAt: NOW }] },
      takes: { document: { anchors: [{ id: 'anchor', sectionId: 'section', text: 'English وعربي', currentId: 'take' }], takes: [{ id: 'take', anchorId: 'anchor', text: 'بديل', preview: 'بديل', name: 'الأول', note: 'أقصر', createdAt: NOW, state: 'kept' }] } },
      savedLines: [{ id: 'line', text: 'سطر', docId: 'document', docTitle: document.title, sectionId: 'section', sectionTitle: 'بداية', savedAt: NOW }],
    }
  }

  function addSecondDocument(bundle: KtbBundle) {
    const document = createDocument(FORMAT, { now: NOW, id: 'document-2' })
    document.projectId = 'project'
    document.sections = [{ id: 'section-2', title: 'Second', body: 'Body' }]
    bundle.documents.push(document)
    bundle.project.documentIds.push(document.id)
    bundle.versions[document.id] = [{ ...makeVersion(document, NOW), id: 'version-2' }]
    return document
  }

  it('accepts a complete internally consistent aggregate', () => {
    expect(validateKtbAggregate(validAggregate()).project.documentIds).toEqual(['document'])
  })

  it.each([
    ['contradictory membership', (bundle: KtbBundle) => { bundle.documents[0]!.projectId = 'elsewhere' }],
    ['dangling Project order', (bundle: KtbBundle) => { bundle.project.documentIds.push('missing') }],
    ['duplicate Section id', (bundle: KtbBundle) => { bundle.documents[0]!.sections.push({ ...bundle.documents[0]!.sections[0]! }) }],
    ['dangling lineage', (bundle: KtbBundle) => { bundle.documents[0]!.links![0]!.materialId = 'missing' }],
    ['dangling Promise', (bundle: KtbBundle) => { bundle.documents[0]!.promises![0]!.setupSectionId = 'missing' }],
    // ADR 0193: the section a kept promise names HERE must exist. Its `sourceDocumentId`
    // deliberately is NOT checked — a single-document export legitimately points at a
    // document the file does not hold.
    ['dangling kept Promise', (bundle: KtbBundle) => { bundle.documents[0]!.keptPromises![0]!.payoffSectionId = 'missing' }],
    ['dangling version parent', (bundle: KtbBundle) => { bundle.versions.document![0]!.parentId = 'missing' }],
    ['cross-document version parent', (bundle: KtbBundle) => {
      const document = addSecondDocument(bundle)
      bundle.versions[document.id]![0]!.parentId = 'version'
    }],
    ['orphan Cuts', (bundle: KtbBundle) => { bundle.cuts!.orphan = bundle.cuts!.document!; delete bundle.cuts!.document }],
    ['orphan Takes', (bundle: KtbBundle) => { bundle.takes!.orphan = bundle.takes!.document!; delete bundle.takes!.document }],
    ['cross-document Take anchor', (bundle: KtbBundle) => {
      addSecondDocument(bundle)
      bundle.takes!.document!.anchors[0]!.sectionId = 'section-2'
    }],
    ['orphan Saved Line', (bundle: KtbBundle) => { bundle.savedLines![0]!.docId = 'missing' }],
    ['cross-document Saved Line section', (bundle: KtbBundle) => {
      const document = addSecondDocument(bundle)
      bundle.savedLines![0]!.docId = document.id
    }],
    ['cross-category duplicate id', (bundle: KtbBundle) => { bundle.savedLines![0]!.id = 'take' }],
  ])('rejects %s before persistence', (_name, mutate) => {
    const bundle = validAggregate()
    mutate(bundle)
    expect(() => validateKtbAggregate(bundle)).toThrow(KtbFormatError)
  })
})

describe('back-catalogue import record archive compatibility', () => {
  it('round-trips the factual import record on a document and its version snapshot', () => {
    const document = createDocument(FORMAT, { now: NOW, id: 'imported' })
    document.importRecord = {
      kind: 'back-catalogue', sourceTrail: 'unknown', originalFilename: 'old.md', sourceFormat: 'markdown', importedAt: NOW,
    }
    const version = makeVersion(document, NOW)
    const bundle: KtbBundle = { ...makeBundle(), documents: [document], versions: { [document.id]: [version] } }
    const parsed = parseKtb(serializeKtb(bundle))
    expect(parsed.documents[0]?.importRecord).toEqual(document.importRecord)
    expect(parsed.versions[document.id]?.[0]?.snapshot.importRecord).toEqual(document.importRecord)
  })

  it('rejects a malformed import record in a strict version snapshot', () => {
    const document = createDocument(FORMAT, { now: NOW, id: 'imported' })
    const version = makeVersion(document, NOW)
    const raw = {
      ...makeBundle(), documents: [document], versions: { [document.id]: [{ ...version, snapshot: { ...version.snapshot, importRecord: { kind: 'back-catalogue' } } }] },
    }
    expect(() => parseKtb(JSON.stringify(raw))).toThrow(KtbFormatError)
  })

  it('rejects a malformed import record on the live document too', () => {
    const document = createDocument(FORMAT, { now: NOW, id: 'imported' })
    const raw = { ...makeBundle(), documents: [{ ...document, importRecord: { kind: 'back-catalogue' } }], versions: {} }
    expect(() => parseKtb(JSON.stringify(raw))).toThrow(KtbFormatError)
  })
})

describe('grouping survives a .ktb round-trip', () => {
  it('carries the projects list and each document’s project through the file', () => {
    const series = createProject({ id: 'series', now: NOW, title: 'The Column' })
    const filed = {
      ...createDocument(FORMAT, { now: NOW, id: 'doc-filed' }),
      projectId: 'series',
    }
    const unfiled = createDocument(FORMAT, { now: NOW, id: 'doc-unfiled' })
    const bundle: KtbBundle = {
      ...makeBundle(),
      documents: [filed, unfiled],
      versions: {},
      projects: withDefaultProject([series], NOW),
    }

    const parsed = parseKtb(serializeKtb(bundle))
    expect(parsed.projects?.map((p) => p.title)).toEqual(['Notebook', 'The Column'])

    const groups = groupDocumentsByProject(parsed.documents, parsed.projects ?? [])
    expect(groups[0]?.documents.map((d) => d.id)).toEqual(['doc-unfiled'])
    expect(groups[1]?.documents.map((d) => d.id)).toEqual(['doc-filed'])
  })

  it('an OLD .ktb (no projects, no projectId) reads back as one default project', () => {
    const old = JSON.stringify({
      ktbFormatVersion: 1,
      project: createProject({ id: 'p', now: NOW }),
      documents: [
        createDocument(FORMAT, { now: NOW, id: 'a' }),
        createDocument(FORMAT, { now: NOW, id: 'b' }),
      ],
    })
    const parsed = parseKtb(old)
    const groups = groupDocumentsByProject(parsed.documents, withDefaultProject(parsed.projects ?? [], NOW))
    expect(groups).toHaveLength(1)
    expect(groups[0]?.project.id).toBe(DEFAULT_PROJECT_ID)
    expect(groups[0]?.documents.map((d) => d.id)).toEqual(['a', 'b'])
  })
})

describe('the rung a block is written for survives a .ktb round-trip (ADR 0216)', () => {
  it('carries the mark on the live document, and writes no key for an unmarked block', () => {
    const doc = createDocument(FORMAT, { now: NOW, id: 'page' })
    doc.sections[0]!.stage = 'problem-aware'
    const parsed = parseKtb(serializeKtb({ ...makeBundle(), documents: [doc], versions: {} }))
    expect(parsed.documents[0]?.sections[0]?.stage).toBe('problem-aware')
    expect('stage' in parsed.documents[0]!.sections[1]!).toBe(false)
  })

  it('carries it through a strict VERSION SNAPSHOT, where sections are validated', () => {
    const doc = createDocument(FORMAT, { now: NOW, id: 'page' })
    doc.sections[0]!.stage = 'most-aware'
    const version = makeVersion(doc, NOW)
    const parsed = parseKtb(
      serializeKtb({ ...makeBundle(), documents: [doc], versions: { [doc.id]: [version] } }),
    )
    expect(parsed.versions[doc.id]?.[0]?.snapshot.sections[0]?.stage).toBe('most-aware')
  })

  it('keeps a rung id THIS build has never heard of exactly where it is', () => {
    // An archive written by a later build carries marks this one does not know. Rewriting
    // or dropping one would silently delete the writer's own decision, which is the rule
    // `role` and the scaffold sheets already follow.
    const doc = createDocument(FORMAT, { now: NOW, id: 'page' })
    doc.sections[0]!.stage = 'a-rung-from-a-later-build'
    const version = makeVersion(doc, NOW)
    const parsed = parseKtb(
      serializeKtb({ ...makeBundle(), documents: [doc], versions: { [doc.id]: [version] } }),
    )
    expect(parsed.versions[doc.id]?.[0]?.snapshot.sections[0]?.stage).toBe('a-rung-from-a-later-build')
  })

  it('refuses a mark that is not a string, rather than coercing it', () => {
    const doc = createDocument(FORMAT, { now: NOW, id: 'page' })
    const version = makeVersion(doc, NOW)
    const raw = {
      ...makeBundle(),
      documents: [doc],
      versions: {
        [doc.id]: [
          {
            ...version,
            snapshot: {
              ...version.snapshot,
              sections: [{ id: 's', title: 'T', body: 'B', stage: 7 }],
            },
          },
        ],
      },
    }
    expect(() => parseKtb(JSON.stringify(raw))).toThrow(KtbFormatError)
  })
})

describe('packaging survives a .ktb round-trip (ADR 0024)', () => {
  /** A packaged document inside a valid one-Project aggregate. */
  function packagedBundle(packaging?: unknown): KtbBundle {
    const document = createDocument(FORMAT, { now: NOW, id: 'document' })
    document.projectId = 'project'
    document.sections = [{ id: 'section', title: 'Hook', body: 'The opening line.' }]
    let record = emptyPackaging()
    record = updatePackagingOption(record, 'title', 'title-1', 'The first idea')
    record = updatePackagingOption(record, 'title', 'title-2', 'The Tuesday I quit')
    record = setPrimaryPackagingOption(record, 'title', 'title-2')
    record = setPackagingText(record, 'description', '00:00 Hook\n\nSources\nA — b')
    record = setPackagingText(record, 'tags', 'one, two')
    record = setPackagingText(record, 'pinnedComment', 'Timestamps below.')
    record = setChapterLabel(record, 'section', 'Why I quit')
    record = setSponsorField(record, 'funder', 'Acme Co.')
    record = setPremiereAt(record, '2026-09-04T19:00')
    document.packaging = (packaging ?? record) as typeof record
    return {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'project', now: NOW }), documentIds: ['document'] },
      documents: [document],
      materials: [],
      versions: {},
    }
  }

  it('carries every field, the chosen mark and the chapter labels through the file', () => {
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(packagedBundle())))
    const packaging = packagingOf(parsed.documents[0]!)
    expect(primaryOptionText(packaging, 'title')).toBe('The Tuesday I quit')
    // The rejected candidate travels too — nothing is deleted.
    expect(packaging.titles.map((option) => option.text)).toContain('The first idea')
    expect(packaging.description).toContain('00:00 Hook')
    expect(packaging.tags).toBe('one, two')
    expect(packaging.pinnedComment).toBe('Timestamps below.')
    expect(packaging.chapterLabels).toEqual({ section: 'Why I quit' })
    expect(packaging.sponsor).toEqual({ funder: 'Acme Co.' })
    // The premiere moment (ADR 0144) — the file keeps the exact local wall-clock
    // string the writer's own control produced, converting nothing.
    expect(packaging.premiereAt).toBe('2026-09-04T19:00')
  })

  it('carries the A/B test marks, and reads any other value as no mark (ADR 0257 VD-12)', () => {
    const marks = (titles: unknown): (true | undefined)[] => {
      const file = packagedBundle({ ...emptyPackaging(), titles })
      return packagingOf(validateKtbAggregate(parseKtb(serializeKtb(file))).documents[0]!).titles.map((title) => title.test)
    }
    expect(marks([{ id: 'title-1', text: 'One', test: true }, { id: 'title-2', text: 'Two' }, { id: 'title-3', text: 'Three', test: 'yes' }])).toEqual([true, undefined, undefined])
  })

  it('refuses a premiere moment that is not a string, and invents none when absent', () => {
    expect(() =>
      validateKtbAggregate(parseKtb(serializeKtb(packagedBundle({ premiereAt: 7 })))),
    ).toThrow(KtbFormatError)
    // A packaging record that holds ONLY a premiere is still a real record.
    const only = validateKtbAggregate(
      parseKtb(serializeKtb(packagedBundle({ premiereAt: '2026-09-04T19:00' }))),
    )
    expect(packagingOf(only.documents[0]!).premiereAt).toBe('2026-09-04T19:00')
  })

  it('refuses a chosen mark that names an option the file does not contain', () => {
    const broken = packagedBundle({
      titles: [{ id: 'title-1', text: 'one' }],
      primaryTitleId: 'not-in-the-file',
    })
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(broken)))).toThrow(KtbFormatError)
  })

  it('refuses a candidate that is not an { id, text } record', () => {
    const broken = packagedBundle({ titles: [{ id: 'title-1', text: 7 }] })
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(broken)))).toThrow(KtbFormatError)
  })

  it('a document with no packaging reads back with none — no key is invented', () => {
    const bundle = packagedBundle()
    delete bundle.documents[0]!.packaging
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    expect(parsed.documents[0]?.packaging).toBeUndefined()
  })
})

describe('deliverables survive a .ktb round-trip (ADR 0025)', () => {
  /** A document with every deliverables shape filled in, in a valid aggregate. */
  function deliverableBundle(deliverables?: unknown): KtbBundle {
    const document = createDocument(FORMAT, { now: NOW, id: 'document' })
    document.projectId = 'project'
    document.sections = [{ id: 'section', title: 'Hook', body: 'The opening line.' }]
    let record = createScreenNote(document, 'section', 4, 11, 'lower-third', {
      noteId: 'note',
      anchorId: 'anchor',
      now: NOW,
    })
    record = editScreenNote(record, 'note', 'primary', 'Anatoly Dyatlov')
    // A shot row anchored over "opening" (offsets 4–11 of "The opening line.").
    record = createShotRow(record, 'section', 4, 11, { rowId: 'shot', anchorId: 'shot-anchor', now: NOW })
    record = editShotRow(record, 'shot', 'visual', 'Archive, control room')
    record = editShotRow(record, 'shot', 'footageType', 'footage.archival')
    // The row's OWN delivery (`FR-U264`, ADR 0058) — the same edit seam as every field.
    record = editShotRow(record, 'shot', 'delivery', 'delivery.voice-over')
    // A do-not-translate mark over "line" (offsets 12–16 of "The opening line.") (LEX-037).
    record = createDoNotTranslate(record, 'section', 12, 16, { markId: 'dnt', anchorId: 'dnt-anchor', now: NOW })
    let value = deliverablesOf(record)
    value = setShortPlanField(value, 'section', 'hook', 'It was already too late.')
    value = setShortPlanField(value, 'section', 'title', 'The 2 a.m. test')
    value = setShortPlanField(value, 'section', 'coverLine', 'The clock on the wall.')
    // The teaser post (ADR 0144) — one record about the whole document, Arabic on the
    // caption side so the file's own encoding is exercised, not only ASCII.
    value = setTeaserField(value, 'picture', 'The control room still')
    value = setTeaserField(value, 'caption', 'حلقة جديدة الجمعة #تشيرنوبل')
    value = addPronunciationTerm(value, 'term')
    value = setPronunciationField(value, 'term', 'term', 'Pripyat')
    value = setPronunciationField(value, 'term', 'ipa', 'ˈprɪpjətʲ')
    document.deliverables = (deliverables ?? value) as typeof value
    return {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'project', now: NOW }), documentIds: ['document'] },
      documents: [document],
      materials: [],
      versions: {},
    }
  }

  it('carries the shot rows, screen notes, terms and short plans through the file', () => {
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle())))
    const record = deliverablesOf(parsed.documents[0]!)
    const shot = record.shots?.[0]
    expect(shot?.anchor.sectionId).toBe('section')
    expect(shot?.anchor.quote).toBe('opening')
    expect(shot?.visual).toBe('Archive, control room')
    expect(shot?.footageType).toBe('footage.archival')
    // Delivery rides the row (`FR-U264`, ADR 0058), so it travels inside it.
    expect(shot?.delivery).toBe('delivery.voice-over')
    // All four of a short's words survive the file, including the two ADR 0030 added.
    expect(record.shorts?.section).toEqual({
      title: 'The 2 a.m. test',
      hook: 'It was already too late.',
      coverLine: 'The clock on the wall.',
      caption: '',
    })
    // The teaser travels whole — it owns no id and points at no section, so the only
    // thing that could lose it is a reader that never names it (ADR 0144).
    expect(record.teaser).toEqual({
      picture: 'The control room still',
      caption: 'حلقة جديدة الجمعة #تشيرنوبل',
    })
    expect(record.terms).toEqual([{ id: 'term', term: 'Pripyat', respelling: '', ipa: 'ˈprɪpjətʲ' }])
    const note = record.screenNotes?.[0]
    expect(note?.kind).toBe('lower-third')
    expect(note?.primary).toBe('Anatoly Dyatlov')
    expect(note?.anchor.quote).toBe('opening')
    expect(note?.anchor.sectionId).toBe('section')
    // The do-not-translate mark survives with its phrase and anchor (LEX-037, ADR 0072).
    const mark = record.doNotTranslate?.[0]
    expect(mark?.id).toBe('dnt')
    expect(mark?.anchor.quote).toBe('line')
    expect(mark?.anchor.sectionId).toBe('section')
  })

  it('refuses a teaser that is not a record of strings, and keeps no key for a blank one', () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    expect(() =>
      validateKtbAggregate(
        parseKtb(serializeKtb(deliverableBundle({ ...value, teaser: { caption: 7 } }))),
      ),
    ).toThrow(KtbFormatError)
    expect(() =>
      validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle({ ...value, teaser: 'Friday.' })))),
    ).toThrow(KtbFormatError)
    // A teaser both of whose halves are blank is residue, and reads back as absent.
    const blank = validateKtbAggregate(
      parseKtb(serializeKtb(deliverableBundle({ ...value, teaser: { picture: '', caption: '' } }))),
    )
    expect(deliverablesOf(blank.documents[0]!).teaser).toBeUndefined()
  })

  it('refuses a do-not-translate mark whose attached anchor lies about its phrase (LEX-037)', () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const broken = {
      ...value,
      doNotTranslate: value.doNotTranslate?.map((mark) => ({
        ...mark,
        anchor: { ...mark.anchor, quote: 'not-the-line' },
      })),
    }
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(broken))))).toThrow(
      KtbFormatError,
    )
  })

  /** The bundle's deliverables PLUS an anchored pronunciation term over "opening"
   *  (offsets 4–11), respelled and given a variant (ADR 0073). */
  function withAnchoredTerm(): unknown {
    const base = deliverableBundle().documents[0]!
    let d = createPronunciationAnchor(base, 'section', 4, 11, { termId: 'pron', anchorId: 'pron-anchor', now: NOW })
    d = withDeliverables(d, setPronunciationField(deliverablesOf(d), 'pron', 'respelling', 'OH-puh-ning'))
    d = withDeliverables(d, setPronunciationField(deliverablesOf(d), 'pron', 'variant', 'US'))
    return deliverablesOf(d)
  }

  it('carries an anchored pronunciation term — respelling, variant and anchor — through the file (ADR 0073)', () => {
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(withAnchoredTerm()))))
    const term = deliverablesOf(parsed.documents[0]!).terms?.find((t) => t.id === 'pron')
    expect(term?.anchor?.quote).toBe('opening')
    expect(term?.anchor?.sectionId).toBe('section')
    expect(term?.anchor?.state).toBe('attached')
    expect(term?.respelling).toBe('OH-puh-ning')
    expect(term?.variant).toBe('US')
  })

  it('refuses a pronunciation term whose attached anchor lies about its word (ADR 0073)', () => {
    const value = withAnchoredTerm() as { terms?: { id: string; anchor?: { quote: string } }[] }
    const broken = {
      ...value,
      terms: value.terms?.map((term) =>
        term.id === 'pron' && term.anchor
          ? { ...term, anchor: { ...term.anchor, quote: 'not-the-word' } }
          : term,
      ),
    }
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(broken))))).toThrow(
      KtbFormatError,
    )
  })

  it('accepts the pre-ADR-0058 per-section deliveries map, folds it onto the rows, and writes the new shape', () => {
    // An archive written between the ADR 0025 addendum and ADR 0058 kept delivery once
    // per SECTION. The importer accepts BOTH shapes: the old map is validated as
    // strictly as ever, then read onto that section's rows that lack their own value —
    // the same lossless fold `deliverablesOf` makes — and only the new shape is ever
    // written back.
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const legacy = {
      ...value,
      shots: value.shots?.map(({ delivery: _delivery, ...row }) => row),
      deliveries: { section: 'delivery.to-camera' },
    }
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(legacy))))
    const record = deliverablesOf(parsed.documents[0]!)
    expect(record.shots?.[0]?.delivery).toBe('delivery.to-camera')
    // Re-serializing what was imported writes rows-with-delivery and no map at all.
    const rewritten = serializeKtb(deliverableBundle(record))
    expect(rewritten).toContain('"delivery": "delivery.to-camera"')
    expect(rewritten).not.toContain('"deliveries"')
  })

  it("a row's own delivery wins over the old map's section value in the fold", () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!) // row says voice-over
    const legacy = { ...value, deliveries: { section: 'delivery.to-camera' } }
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(legacy))))
    expect(deliverablesOf(parsed.documents[0]!).shots?.[0]?.delivery).toBe('delivery.voice-over')
  })

  it("carries a screen note's authored hold through the file, and reads a note without one as unset (ADR 0078)", () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const withHold = {
      ...value,
      screenNotes: value.screenNotes?.map((note) => ({ ...note, holdSeconds: 7.5 })),
    }
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(withHold))))
    expect(deliverablesOf(parsed.documents[0]!).screenNotes?.[0]?.holdSeconds).toBe(7.5)
    // The unmodified bundle's note carries no hold, so it reads back without the key.
    const plain = validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle())))
    expect(deliverablesOf(plain.documents[0]!).screenNotes?.[0]).not.toHaveProperty('holdSeconds')
  })

  it('refuses a screen note whose holdSeconds is present but not a positive number (ADR 0078)', () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const broken = {
      ...value,
      screenNotes: value.screenNotes?.map((note) => ({ ...note, holdSeconds: -2 })),
    }
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(broken))))).toThrow(
      KtbFormatError,
    )
  })

  it("carries a quote card's authored quoteText through the file (round-trip, previously dropped)", () => {
    // A quote card with authored words. The `.ktb` parse reconstructs screen notes field by
    // field, and quoteText was not among the fields it read — so a saved card's words were
    // silently lost on load. This asserts the round-trip the serialize side already promised.
    const base = deliverableBundle().documents[0]!
    let record = createScreenNote(base, 'section', 4, 11, 'quote-card', {
      noteId: 'card',
      anchorId: 'card-anchor',
      now: NOW,
    })
    record = editScreenNote(record, 'card', 'quoteText', 'It was already too late.')
    const value = deliverablesOf(record)
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(value))))
    const card = deliverablesOf(parsed.documents[0]!).screenNotes?.find((n) => n.id === 'card')
    expect(card?.quoteText).toBe('It was already too late.')
  })

  it('refuses a screen note whose anchor claims a section the file does not contain', () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const broken = {
      ...value,
      screenNotes: value.screenNotes?.map((note) => ({
        ...note,
        anchor: { ...note.anchor, sectionId: 'not-in-the-file' },
      })),
    }
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(broken))))).toThrow(
      KtbFormatError,
    )
  })

  it('refuses an attached anchor whose quote is not what the section actually says', () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const broken = {
      ...value,
      screenNotes: value.screenNotes?.map((note) => ({
        ...note,
        anchor: { ...note.anchor, quote: 'nothing', end: note.anchor.start + 7 },
      })),
    }
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(broken))))).toThrow(
      KtbFormatError,
    )
  })

  it('refuses a screen note with an unknown kind', () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const broken = {
      ...value,
      screenNotes: value.screenNotes?.map((note) => ({ ...note, kind: 'poster' })),
    }
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(broken))))).toThrow(
      KtbFormatError,
    )
  })

  it('refuses a shot row whose fields are not text', () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const broken = { ...value, shots: (value.shots ?? []).map((row) => ({ ...row, visual: 7 })) }
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(broken))))).toThrow(
      KtbFormatError,
    )
  })

  it('refuses a shot row whose anchor claims a section the file does not contain', () => {
    const value = deliverablesOf(deliverableBundle().documents[0]!)
    const broken = {
      ...value,
      shots: (value.shots ?? []).map((row) => ({ ...row, anchor: { ...row.anchor, sectionId: 'gone' } })),
    }
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(deliverableBundle(broken))))).toThrow(
      KtbFormatError,
    )
  })

  it('a document with no deliverables reads back with none — no key is invented', () => {
    const bundle = deliverableBundle()
    delete bundle.documents[0]!.deliverables
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    expect(parsed.documents[0]?.deliverables).toBeUndefined()
  })
})

describe('the brief, the target and a source’s two new fields survive a .ktb round-trip', () => {
  function bundleWith(document: ReturnType<typeof createDocument>): KtbBundle {
    return {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'project', now: NOW }), documentIds: ['document'] },
      documents: [document],
      materials: [],
      versions: {},
    }
  }

  function scripted() {
    const document = createDocument(FORMAT, { now: NOW, id: 'document' })
    document.projectId = 'project'
    document.sections = [{ id: 'section', title: 'Hook', body: 'The opening line.' }]
    return document
  }

  it('carries the brief’s fields and the runtime goal', () => {
    const document = scripted()
    document.brief = { fields: { 'key-message': 'Nuclear power is boring.', angle: 'الزاوية' } }
    document.target = { minutes: 8, wpm: 165 }
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundleWith(document))))
    expect(briefOf(parsed.documents[0]!).fields).toEqual({
      'key-message': 'Nuclear power is boring.',
      angle: 'الزاوية',
    })
    expect(runtimeTargetOf(parsed.documents[0]!)).toEqual({ minutes: 8, wpm: 165 })
  })

  it('reads a damaged goal as NO goal rather than refusing to open the file', () => {
    const document = scripted()
    ;(document as { target?: unknown }).target = { minutes: -3 }
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundleWith(document))))
    expect(runtimeTargetOf(parsed.documents[0]!)).toBeUndefined()
  })

  it('tolerant-reads a pre-A4 material with the two cut keys dropped (ADR 0077)', () => {
    // A4 cut the Material's "Direct quotation" and "Rights" fields. A `.ktb` written
    // before the cut can still carry `quotation`/`rights` keys on a material — the
    // reader simply stops reading them (the same tolerant rule ADR 0052 used for
    // `quoteFrom -> quoteText`): nothing on disk is rewritten, and nothing here is
    // fabricated for a material that never had them.
    const document = scripted()
    document.materials = [{ id: 'm1', title: 'The report', sources: [{ id: 's1', text: 'example.org' }], body: 'My own note' }]
    ;(document.materials[0] as unknown as { quotation?: string; rights?: string }).quotation = 'قالوا ذلك بالضبط'
    ;(document.materials[0] as unknown as { quotation?: string; rights?: string }).rights =
      'CC BY 4.0 — credit the author'
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundleWith(document))))
    expect(parsed.documents[0]?.materials?.[0]).toMatchObject({
      id: 'm1',
      title: 'The report',
      sources: [{ id: 's1', text: 'example.org' }],
      body: 'My own note',
    })
    expect(parsed.documents[0]?.materials?.[0]).not.toHaveProperty('quotation')
    expect(parsed.documents[0]?.materials?.[0]).not.toHaveProperty('rights')
  })

  it('leaves a source that has neither field byte-identical to one written before them', () => {
    const document = scripted()
    document.materials = [{ id: 'm1', title: 'Plain', sources: [], body: 'note' }]
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundleWith(document))))
    expect(Object.keys(parsed.documents[0]!.materials![0]!).sort()).toEqual([
      'body', 'id', 'sources', 'title',
    ])
  })

  it('reads a pre-0166 material forward: the old source line and all six retired facts become source rows', () => {
    // The archive on disk still carries the ADR 0080 shape; the reader folds it through
    // the one shared `migrateLegacyMaterial`, so nothing a writer typed is dropped and
    // nothing about the file itself is rewritten.
    const document = scripted()
    const legacy = {
      id: 'm1',
      title: 'The report',
      source: 'example.org',
      body: 'My own note',
      acquisition: 'Gift of Jane Doe, 2026',
      accessLimits: 'Source has since deleted this',
      unknowns: 'Can’t confirm the original date',
      licenceSource: 'Purchased from Shutterstock, 2026',
      licenceNote: 'Web use only, no broadcast',
      expiresOn: '2026-09-01',
    }
    document.materials = [legacy as unknown as MaterialItem]
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundleWith(document))))
    const material = parsed.documents[0]?.materials?.[0]
    expect(material?.sources.map((source) => source.text)).toEqual([
      'example.org',
      'How you got this: Gift of Jane Doe, 2026',
      'Access limits: Source has since deleted this',
      'What you don’t know about this: Can’t confirm the original date',
      'Licence: Purchased from Shutterstock, 2026',
      'Restrictions: Web use only, no broadcast',
      'Expires: 2026-09-01',
    ])
    expect(material && 'source' in material).toBe(false)
  })

  it('round-trips a material carrying several sources, in the writer’s own order (ADR 0170)', () => {
    const document = scripted()
    document.materials = [
      {
        id: 'm1',
        title: 'The report',
        sources: [
          { id: 's1', text: 'IAEA, INSAG-7, 1992' },
          { id: 's2', text: 'https://example.org/report' },
          { id: 's3', text: 'مقابلة، ١٢ مايو' },
        ],
        body: 'My own note',
      },
    ]
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundleWith(document))))
    expect(parsed.documents[0]?.materials?.[0]?.sources).toEqual([
      { id: 's1', text: 'IAEA, INSAG-7, 1992' },
      { id: 's2', text: 'https://example.org/report' },
      { id: 's3', text: 'مقابلة، ١٢ مايو' },
    ])
  })

  it('rejects a hand-edited archive whose sources array is damaged, rather than reading past it', () => {
    const bad = (sources: unknown): string => {
      const document = scripted()
      document.materials = [
        { id: 'm1', title: 'T', sources: sources as [], body: 'B' },
      ]
      return JSON.stringify(JSON.parse(serializeKtb(bundleWith(document))))
    }
    const read = (json: string) => validateKtbAggregate(parseKtb(json))
    expect(() => read(bad('not an array'))).toThrow()
    expect(() => read(bad([{ id: 's1' }]))).toThrow()
    expect(() => read(bad([{ text: 'no id' }]))).toThrow()
    expect(() => read(bad([{ id: 's1', text: 'a' }, { id: 's1', text: 'b' }]))).toThrow()
  })
})

/**
 * Two records through the portable file (ADR 0035; de-personalization #6). Formatting is
 * a SPAN over the plain string and the translations are texts beside it, so the archive
 * has to validate both — and read a hand-edited one back into range rather than trusting
 * it.
 */
/**
 * ADR 0193 — a promise kept for another document of the job is document data like every
 * other mark, so it has to survive the file the writer hands over.
 */
describe('a promise kept for another document survives a .ktb round-trip', () => {
  it('carries every field, including the document it points at outside this file', () => {
    const document = createDocument(FORMAT, { now: NOW, id: 'document' })
    document.projectId = 'project'
    document.sections = [{ id: 'section', title: 'Fold', body: 'Here is how.' }]
    document.keptPromises = [
      {
        id: 'kept',
        sourceDocumentId: 'the-search-ad',
        sourceTitle: 'Search ad',
        promiseId: 'p1',
        setupText: 'Cut your bill in half',
        payoffSectionId: 'section',
        createdAt: NOW,
      },
    ]
    const bundle: KtbBundle = {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'project', now: NOW }), documentIds: ['document'] },
      documents: [document],
      materials: [],
      versions: {},
    }
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    expect(parsed.documents[0]!.keptPromises).toEqual(document.keptPromises)
  })

  it('leaves a document that keeps none with no key', () => {
    const document = createDocument(FORMAT, { now: NOW, id: 'document' })
    document.projectId = 'project'
    document.sections = [{ id: 'section', title: 'Fold', body: 'Here is how.' }]
    const bundle: KtbBundle = {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'project', now: NOW }), documentIds: ['document'] },
      documents: [document],
      materials: [],
      versions: {},
    }
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle)))
    expect(parsed.documents[0]!.keptPromises).toBeUndefined()
  })
})

describe('formatting marks and translations survive a .ktb round trip', () => {
  // Deliberately loosely typed: these cases hand the parser values a TypeScript caller
  // could not produce, which is exactly what a hand-edited archive is.
  const bundle = (marks: unknown, translations?: unknown, translatorNotes?: unknown): KtbBundle => {
    const document = createDocument(FORMAT, { now: NOW, id: 'document', title: 'Script' })
    const first = document.sections[0]!
    const section = { ...first, id: 'section', title: 'Hook', body: 'The reactor was running.', marks }
    const doc: Record<string, unknown> = { ...document, sections: [section] }
    if (translations !== undefined) doc.translations = translations
    if (translatorNotes !== undefined) doc.translatorNotes = translatorNotes
    return {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'project', now: NOW }), documentIds: ['document'] },
      documents: [doc],
      materials: [],
      versions: {},
    } as unknown as KtbBundle
  }

  it('carries the spans through, exactly as they went in', () => {
    const parsed = validateKtbAggregate(
      parseKtb(serializeKtb(bundle([{ kind: 'bold', start: 0, end: 3 }]))),
    )
    expect(marksOf(parsed.documents[0]!.sections[0]!)).toEqual([
      { kind: 'bold', start: 0, end: 3 },
    ])
  })

  it('reads a hand-edited out-of-range span back INTO range rather than trusting it', () => {
    const parsed = validateKtbAggregate(
      parseKtb(serializeKtb(bundle([{ kind: 'bold', start: -5, end: 9999 }]))),
    )
    const section = parsed.documents[0]!.sections[0]!
    expect(marksOf(section)).toEqual([{ kind: 'bold', start: 0, end: section.body.length }])
  })

  it('drops a span of an unknown kind rather than failing to open the file', () => {
    const parsed = validateKtbAggregate(
      parseKtb(serializeKtb(bundle([{ kind: 'sparkle', start: 0, end: 3 }]))),
    )
    expect(parsed.documents[0]!.sections[0]!.marks).toBeUndefined()
  })

  it('refuses a marks value that is not a list at all', () => {
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(bundle('bold'))))).toThrow(
      /marks/,
    )
  })

  it('writes no key for a section with nothing formatted, so an older file is unchanged', () => {
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle(undefined))))
    expect(parsed.documents[0]!.sections[0]!.marks).toBeUndefined()
  })

  it('carries the translations, and keeps no key for an empty list', () => {
    const parsed = validateKtbAggregate(
      parseKtb(
        serializeKtb(
          bundle(undefined, [{ id: 't1', language: 'Arabic', sections: { section: 'النص' } }]),
        ),
      ),
    )
    expect(translationsOf(parsed.documents[0]!)).toEqual([
      { id: 't1', language: 'Arabic', sections: { section: 'النص' } },
    ])
    const empty = validateKtbAggregate(parseKtb(serializeKtb(bundle(undefined, []))))
    expect(empty.documents[0]!.translations).toBeUndefined()
  })

  it('carries the translator’s notes, and keeps no key for an empty map (LEX-036)', () => {
    const parsed = validateKtbAggregate(
      parseKtb(serializeKtb(bundle(undefined, undefined, { section: 'Keep "reactor" as-is.' }))),
    )
    expect(translatorNotesOf(parsed.documents[0]!)).toEqual({ section: 'Keep "reactor" as-is.' })
    const empty = validateKtbAggregate(parseKtb(serializeKtb(bundle(undefined, undefined, {}))))
    expect(empty.documents[0]!.translatorNotes).toBeUndefined()
  })
})

describe('section links survive a .ktb round trip (ADR 0149)', () => {
  // Loosely typed on purpose — a hand-edited archive can hand the parser anything.
  const bundle = (sectionLinks?: unknown): KtbBundle => {
    const document = createDocument(FORMAT, { now: NOW, id: 'document', title: 'Newsletter' })
    const first = document.sections[0]!
    const section = { ...first, id: 'section', title: 'Hook', body: 'The reactor was running.' }
    const doc: Record<string, unknown> = { ...document, sections: [section] }
    if (sectionLinks !== undefined) doc.sectionLinks = sectionLinks
    return {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: { ...createProject({ id: 'project', now: NOW }), documentIds: ['document'] },
      documents: [doc],
      materials: [],
      versions: {},
    } as unknown as KtbBundle
  }

  // The birth record points at a section of ANOTHER document (the script), so
  // `sourceSectionId` is not one of this document's own ids — it is a free string, not
  // validated against this document's sections (unlike the KEY, which is).
  const link = {
    sourceSectionId: 'script-hook',
    sourceTitle: 'Hook',
    sourceText: 'The reactor was running.',
    linkedAt: NOW,
  }

  it('carries the birth record through, exactly as it went in', () => {
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle({ section: link }))))
    expect(parsed.documents[0]!.sectionLinks).toEqual({ section: link })
  })

  it('writes no key for a document with no links, so an older file is unchanged', () => {
    const parsed = validateKtbAggregate(parseKtb(serializeKtb(bundle(undefined))))
    expect(parsed.documents[0]!.sectionLinks).toBeUndefined()
    const emptyMap = validateKtbAggregate(parseKtb(serializeKtb(bundle({}))))
    expect(emptyMap.documents[0]!.sectionLinks).toBeUndefined()
  })

  it('refuses a section-links value that is not an object', () => {
    expect(() => validateKtbAggregate(parseKtb(serializeKtb(bundle('nope'))))).toThrow(/sectionLinks/)
  })

  it('refuses a key that names no section of this document', () => {
    expect(() =>
      validateKtbAggregate(parseKtb(serializeKtb(bundle({ 'not-a-section': link })))),
    ).toThrow(/sectionLinks/)
  })

  it('refuses a birth record missing a required field', () => {
    const { sourceText: _dropped, ...withoutText } = link
    expect(() =>
      validateKtbAggregate(parseKtb(serializeKtb(bundle({ section: withoutText })))),
    ).toThrow(/sectionLinks/)
  })
})

describe("a material's kept file survives a .ktb round-trip (ADR 0244 §1)", () => {
  const file = { name: 'INSAG-7.pdf', type: 'application/pdf', size: 3, key: 'file-1' }
  const kept = (): { doc: ReturnType<typeof createDocument>; bundle: KtbBundle } => {
    const doc = createDocument(FORMAT, { now: NOW, id: 'page' })
    doc.materials = [{ id: 'm-file', title: 'INSAG-7.pdf', sources: [], body: '', file }]
    const version = makeVersion(doc, NOW)
    return {
      doc,
      bundle: {
        ...makeBundle(),
        documents: [doc],
        versions: { [doc.id]: [version] },
        materialFiles: { 'file-1': { type: 'application/pdf', data: 'JVBE' } },
      },
    }
  }

  it('carries the file on the live document, in a History version, and its bytes by key', () => {
    const { doc, bundle } = kept()
    const parsed = parseKtb(serializeKtb(bundle))
    expect(parsed.documents[0]?.materials?.[0]?.file).toEqual(file)
    expect(parsed.versions[doc.id]?.[0]?.snapshot.materials?.[0]?.file).toEqual(file)
    expect(parsed.materialFiles).toEqual({ 'file-1': { type: 'application/pdf', data: 'JVBE' } })
  })

  it('carries where a spreadsheet’s rows begin in the text, and how long a recording is (ADR 0259 point 4)', () => {
    const { doc, bundle } = kept()
    const [table, call] = [{ ...file, name: 'reviews.csv', table: 12 }, { ...file, name: 'call.m4a', key: 'file-2', seconds: 1507.2 }]
    doc.materials = [{ id: 't', title: 'Reviews', sources: [], body: 'From Lina.\n\nStars\tReview', file: table }, { id: 'c', title: 'Call', sources: [], body: '', file: call }]
    const version = makeVersion(doc, NOW)
    const parsed = parseKtb(serializeKtb({ ...bundle, versions: { [doc.id]: [version] } }))
    expect(parsed.documents[0]?.materials?.map((one) => one.file)).toEqual([table, call])
    expect(parsed.versions[doc.id]?.[0]?.snapshot.materials?.map((one) => one.file)).toEqual([table, call])
    for (const [field, wrong] of [['table', -1], ['table', 1.5], ['seconds', -1], ['seconds', '4:12']] as const) {
      const broken = structuredClone(version)
      broken.snapshot.materials![0]!.file = { ...table, [field]: wrong } as MaterialItem['file']
      expect(() => parseKtb(serializeKtb({ ...bundle, versions: { [doc.id]: [broken] } })), `${field} ${wrong}`).toThrow(new RegExp(`file\\.${field}`))
    }
  })

  it('carries the web address a material keeps as a link, in the document and through a History version (ADR 0244 §2)', () => {
    const doc = createDocument(FORMAT, { now: NOW, id: 'page' })
    doc.materials = [{ id: 'm-link', title: 'The report online', sources: [], body: '', address: 'https://www.iaea.org' }]
    const version = makeVersion(doc, NOW)
    const parsed = parseKtb(serializeKtb({ ...makeBundle(), documents: [doc], versions: { [doc.id]: [version] } }))
    expect(parsed.documents[0]?.materials?.[0]?.address).toBe('https://www.iaea.org')
    expect(parsed.versions[doc.id]?.[0]?.snapshot.materials?.[0]?.address).toBe('https://www.iaea.org')
    const broken = structuredClone(version)
    ;(broken.snapshot.materials![0] as unknown as Record<string, unknown>).address = 42
    expect(() => parseKtb(serializeKtb({ ...makeBundle(), documents: [doc], versions: { [doc.id]: [broken] } }))).toThrow(
      /address/,
    )
  })

  it('reads a file written before materials kept files with no bytes, and invents no key', () => {
    const doc = createDocument(FORMAT, { now: NOW, id: 'page' })
    doc.materials = [{ id: 'm-text', title: 'Notes', sources: [], body: 'typed' }]
    const version = makeVersion(doc, NOW)
    const parsed = parseKtb(serializeKtb({ ...makeBundle(), documents: [doc], versions: { [doc.id]: [version] } }))
    expect('materialFiles' in parsed).toBe(false)
    expect('file' in parsed.versions[doc.id]![0]!.snapshot.materials![0]!).toBe(false)
  })

  it('refuses a History version whose kept file has no key or a size that is not a count', () => {
    const { doc, bundle } = kept()
    const broken = (patch: Record<string, unknown>): KtbBundle => {
      const version = structuredClone(bundle.versions[doc.id]![0]!)
      const material = version.snapshot.materials![0]!
      version.snapshot.materials = [{ ...material, file: { ...file, ...patch } as MaterialItem['file'] }]
      return { ...bundle, versions: { [doc.id]: [version] } }
    }
    expect(() => parseKtb(serializeKtb(broken({ key: '' })))).toThrow(/file\.key/)
    expect(() => parseKtb(serializeKtb(broken({ size: -1 })))).toThrow(/file\.size/)
    expect(() => parseKtb(serializeKtb(broken({ size: 1.5 })))).toThrow(/file\.size/)
  })

  it('refuses bytes that are not base64, and an entry that is not a record', () => {
    const { bundle } = kept()
    const text = (materialFiles: unknown): string => serializeKtb({ ...bundle, materialFiles } as KtbBundle)
    expect(() => parseKtb(text({ 'file-1': { type: 'application/pdf', data: 'not base64!' } }))).toThrow(
      /materialFiles\.file-1\.data/,
    )
    expect(() => parseKtb(text({ 'file-1': 'JVBE' }))).toThrow(/materialFiles\.file-1/)
    expect(() => parseKtb(text(['JVBE']))).toThrow(/materialFiles/)
  })
})

describe("a post's place in its month survives a .ktb round-trip (ADR 0258)", () => {
  it('carries its day, hour, stage, maker, pin and creator, its Arabic words, and what the project says of its days and of where its pages stand', () => {
    const place = { day: '2027-03-14', hour: '20:00', episodeStage: 'approved', makes: 'عمر', pinned: true as const, creator: 'dana-page', picture: 'cover-1', goesTo: 'قائمة الرياض', publishedAt: '2027-03-14T18:00:00.000Z' }
    const bundle = makeBundle()
    bundle.documents[0] = { ...bundle.documents[0]!, ...place }
    bundle.versions = { [bundle.documents[0].id]: [makeVersion(bundle.documents[0], NOW, 'first save')] }
    const days = { dayNotes: { '2027-03-14': 'نفتح اليوم' }, weekStarts: 6, timeZone: 'Asia/Riyadh', mergeFields: { '{الاسم}': { example: 'ريم', missing: 'بك' } }, senders: { sms: 'روا' }, folders: { f1: 'الصفحة' }, folderOrder: { f1: 'a0' }, inFolder: { 'doc-1': 'f1' }, otherLanguage: { 'doc-1': { page: 'doc-2', in: 'ar' }, 'doc-2': { page: 'doc-1', in: 'en' } } }
    bundle.project = { ...bundle.project, metadata: { ...bundle.project.metadata, ...days } }
    const read = parseKtb(serializeKtb(bundle))
    expect(read.documents[0]).toMatchObject(place)
    // A version kept of it says the same.
    expect(read.versions['doc-1']![0]!.snapshot).toMatchObject(place)
    expect(read.documents[0]!.sections).toEqual(bundle.documents[0]!.sections)
    expect(read.project.metadata).toMatchObject(days)
  })
})

describe('what went out survives a .ktb round-trip (ADR 0259 point 9)', () => {
  it('carries each hand-over, the words that went, the names they went by, and what came back of an ad', () => {
    const bundle = makeBundle()
    const state = { id: 'doc-1:k3', page: 'doc-1', title: 'صفحة الحجز', in: 'ar', parts: [{ id: 's1', label: 'الزر', words: '=احجز الآن', key: 'cta.book', in: { en: 'Book' }, from: ['m1'] }, { id: 's2', label: 'السعر', words: '', letGo: true as const }] }
    const gone = { id: 'doc-9:q1', page: 'doc-9', title: 'Ad B' }
    const out = { handOvers: [{ id: 'h1', at: NOW, for: 'سارة', items: ['pages', 'strings'], language: 'ar', only: ['doc-1'], pages: { 'doc-1': state.id, 'doc-9': gone.id } }], wentOut: [state, gone] }
    const names = { outKeys: { s1: 'cta.book' }, adNames: { 'doc-1': 'B-2-AR', 'doc-1:t': 'B-2-EN' }, refused: { [`doc-1 ${NOW}`]: { why: 'وعد صحي', words: [] } }, adFigures: { 'doc-1 Cost': { said: '2,310', at: NOW } } }
    bundle.project = { ...bundle.project, ...out, metadata: { ...bundle.project.metadata, ...names } }
    const text = serializeKtb(bundle)
    const read = parseKtb(text)
    expect(read.project).toMatchObject(out)
    expect(read.project.metadata).toMatchObject(names)
    // An older studio opens it: the file says the format it said before.
    expect(JSON.parse(text).ktbFormatVersion).toBe(JSON.parse(serializeKtb(makeBundle())).ktbFormatVersion)
  })
})

describe("a document's place in a season survives a .ktb round-trip (ADR 0238, ADR 0205)", () => {
  const place = { episodeStage: 'published', season: 2, episodeNumber: 214, episodeType: 'bonus' as const, sequenceStep: { gapDays: 3, reason: 'جواب الحلقة الأولى' }, fromIdea: 'idea-1', guestIds: ['guest-1', 'guest-2'] }
  const roundTrip = (more: Partial<typeof place>) => {
    const bundle = makeBundle()
    bundle.documents[0] = { ...bundle.documents[0]!, ...more }
    return parseKtb(serializeKtb(bundle)).documents[0]!
  }

  it('carries its stage, season, number and kind, and why it is there', () => {
    expect(roundTrip(place)).toMatchObject(place)
  })

  it('writes no key for a document that has none', () => {
    const read = roundTrip({})
    for (const key of Object.keys(place)) expect(key in read, key).toBe(false)
  })
})

/**
 * The reader keeps the fields it knows, so one nobody told it of is lost from every downloaded copy
 * and every duplicate, silently: a section's Notes were, in 138 places of one campaign (2026-12-26).
 * A field added to a section or a material does not compile here until it is given a value, and
 * fails until the file carries it.
 */
describe('a project file carries every field there is', () => {
  const body = 'Roasted when you order.'
  const section: Required<Section> = {
    id: 's1', role: 'section', title: 'Hero', body,
    threads: ['price'], reel: true, intention: 'Sell the box', obstacle: 'The price', handoffNote: 'Over the picture. WAITS for the lawyer.', stage: 'aware',
    marks: [{ kind: 'bold', start: 0, end: 7 }], paragraphDirections: [{ start: 0, end: body.length, dir: 'rtl' }],
    read: { seconds: 4, words: 4, on: '2026-12-26', mark: 1 }, spoken: 'free', plannedSeconds: 30, mustSay: 'ships across Jordan', soundCue: 'Theme', cutRank: 2, offSheet: true, room: 18, cutAt: 72.5, chapter: false,
    meaning: 'We roast after you order.', speaker: 'هالة', from: '2027-03-14', picture: 'm1', standsFor: 's9', 'calls:s8': true, 'also:s7': true,
    outcome: 'laugh', publishedOn: '2026-11-02', 'tells:l1': { take: 't2', words: 'Good.' }, 'went:w1': { id: 'w1', start: 0, end: 2, quote: body.slice(0, 2), prefix: '', suffix: body.slice(2, 34), state: 'attached', to: 'take', part: 's8' },
  }
  const material: Required<MaterialItem> = {
    id: 'm1', title: 'Lina’s email', sources: [{ id: 'x1', text: 'email' }], body: 'By Thursday.', address: 'https://rawa.example', kind: 'interview', proof: 'q',
    file: { key: 'f1', name: 'email.txt', type: 'text/plain', size: 12 },
  }

  it('for a section and a material, on the page and in a saved version', () => {
    const bundle = makeBundle()
    const doc = { ...bundle.documents[0]!, sections: [section], materials: [material] }
    const read = parseKtb(serializeKtb({ ...bundle, documents: [doc], versions: { [doc.id]: [makeVersion(doc, NOW, 'saved')] } }))
    for (const kept of [read.documents[0]!, read.versions[doc.id]![0]!.snapshot]) {
      expect(kept.sections).toEqual([section])
      expect(kept.materials).toEqual([material])
    }
  })

  // A project's own materials were read apart, by a list that knew neither a file nor an address.
  it('and for a material of the project itself', () => {
    const bundle = makeBundle()
    const read = parseKtb(serializeKtb({ ...bundle, project: { ...bundle.project, sharedMaterials: [material] }, materials: [material] }))
    expect(read.project.sharedMaterials).toEqual([material])
    expect(read.materials).toEqual([material])
  })

  // A second round, and a number kept beside a fact on purpose (ADR 0259 points 5 and 13).
  it('and for where a project came from, and what stands beside a fact', () => {
    const bundle = makeBundle()
    const facts = [keepBeside(newFact('109 riyals', 'en', { id: 'price', now: NOW, wordingId: 'w' }), '45', 'SAR 45', NOW)]
    const metadata = { cameFrom: { id: 'first', title: 'الجولة الأولى', at: NOW, pages: { [bundle.documents[0]!.id]: 'home' } } }
    const read = parseKtb(serializeKtb({ ...bundle, project: { ...bundle.project, facts, metadata } }))
    expect(read.project.facts).toEqual(facts)
    expect(read.project.metadata).toEqual(metadata)
  })
})
