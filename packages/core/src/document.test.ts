import { describe, expect, it } from 'vitest'
import {
  addHeldBeat,
  addMaterial,
  addMaterialSource,
  addPromiseSetup,
  blankMaterial,
  blankMaterialSource,
  blankSection,
  clockTempos,
  createDocument,
  documentIsPredominantlyArabic,
  documentTwoClocks,
  formatTwoClocks,
  markPromisePayoff,
  openPromises,
  paidOffPromises,
  PREDOMINANTLY_ARABIC_SHARE,
  promisesSetUpIn,
  READING_WPM,
  removePromise,
  reopenPromise,
  speakingClockBasis,
  SPEAKING_WPM,
  twoClocksMethod,
  documentRuntimeMinutes,
  documentPlayableRuntimeMinutes,
  documentThreads,
  sectionsWithThread,
  documentWordCount,
  disambiguateDocumentTitle,
  duplicateDocument,
  heldBeatIntegrity,
  heldBeatSeconds,
  heldBeatsForSection,
  insertSectionAt,
  materialAttribution,
  materialCredit,
  materialSourceTexts,
  migrateLegacyMaterials,
  migrateLegacyNotes,
  moveMaterialSource,
  removeMaterialSource,
  sourcesOf,
  updateMaterialSource,
  reelRuntimeMinutes,
  sectionFrontTimeSeconds,
  reelSections,
  reelWordCount,
  removeHeldBeat,
  removeSection,
  reorderSections,
  reorderHeldBeat,
  toggleSectionReel,
  toggleSectionThread,
  setSectionRole,
  setSectionStage,
  updateMaterial,
  updateHeldBeat,
  updateSection,
  type MaterialItem,
  type Section,
  type StudioDocument,
} from './document'
import { removeMaterial } from './materialRemoval'
import { toMarkdown, toPlainText } from './textExports'
import { ARABIC_SPEAKING_BAND } from './pace'
import { statesAPace, type Format } from './types'

/**
 * Minimal, valid Format built inline (never import `@katib/packs` from core —
 * packs sits above core, ADR 0002). Only the fields `createDocument` reads
 * (`id`, `label`, `structureTemplate`) matter for this suite; the rest are
 * trivial valid filler to satisfy the type.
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
    { role: 'cta', label: 'CTA' },
  ],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

const NOW = '2026-08-12T00:00:00.000Z'

describe('Held Beats document operations', () => {
  it('adds, edits, reorders and removes immutably with stable identity', () => {
    const source = createDocument(FORMAT, { now: NOW })
    const sectionId = source.sections[0]!.id
    const one = addHeldBeat(source, sectionId, 2, 'hold the look', {
      id: 'beat-1', now: NOW,
    })
    const two = addHeldBeat(one, sectionId, 4, '', {
      id: 'beat-2', now: NOW,
    })
    const edited = updateHeldBeat(two, 'beat-1', { durationSeconds: 3, intention: 'دعها تتنفس' })
    const reordered = reorderHeldBeat(edited, 'beat-2', 'beat-1')
    const removed = removeHeldBeat(reordered, 'beat-1')

    expect(source.heldBeats).toBeUndefined()
    expect(one).not.toBe(source)
    expect(one.heldBeats?.[0]).toEqual({
      id: 'beat-1', sectionId, durationSeconds: 2, intention: 'hold the look', createdAt: NOW,
    })
    expect(two.heldBeats?.[1]).not.toHaveProperty('intention')
    expect(edited.heldBeats?.[0]?.id).toBe('beat-1')
    expect(edited.heldBeats?.[0]?.createdAt).toBe(NOW)
    expect(heldBeatsForSection(reordered, sectionId).map((beat) => beat.id)).toEqual(['beat-2', 'beat-1'])
    expect(removed.heldBeats?.map((beat) => beat.id)).toEqual(['beat-2'])
    expect(two.heldBeats?.map((beat) => beat.id)).toEqual(['beat-1', 'beat-2'])
  })

  it('reports invalid ownership, duration, timestamp and duplicate ids without mutating input', () => {
    const source = createDocument(FORMAT, { now: NOW })
    const sectionId = source.sections[0]!.id
    const bad: StudioDocument = {
      ...source,
      heldBeats: [
        { id: 'same', sectionId, durationSeconds: 1, createdAt: NOW },
        { id: 'same', sectionId: 'missing', durationSeconds: Number.NaN, createdAt: 'today' },
      ],
    }
    const before = structuredClone(bad)
    expect(heldBeatIntegrity(bad).map((issue) => issue.reason)).toEqual(
      expect.arrayContaining(['duplicate-id', 'owner', 'duration', 'createdAt']),
    )
    expect(bad).toEqual(before)
  })

  it('adds exact valid seconds only to playable and reel runtime when the Format declares the lane', () => {
    const words = Array.from({ length: 150 }, () => 'word').join(' ')
    const source = createDocument({ ...FORMAT, timelineLanes: ['held-beats'] }, { now: NOW })
    const first = source.sections[0]!
    const second = source.sections[1]!
    const doc: StudioDocument = {
      ...source,
      sections: source.sections.map((section) => ({
        ...section,
        body: section.id === first.id ? words : '',
        ...(section.id === first.id ? { reel: true } : {}),
      })),
      heldBeats: [
        { id: 'included', sectionId: first.id, durationSeconds: 6, createdAt: NOW },
        { id: 'not-in-reel', sectionId: second.id, durationSeconds: 9, createdAt: NOW },
        { id: 'invalid', sectionId: first.id, durationSeconds: Number.NaN, createdAt: NOW },
      ],
    }
    const declared: Format = { ...FORMAT, timelineLanes: ['held-beats'] }
    expect(documentRuntimeMinutes(doc, 150)).toBe(1.1)
    expect(heldBeatSeconds(doc, declared)).toBe(15)
    expect(documentPlayableRuntimeMinutes(doc, 150, declared)).toBe(1.35)
    expect(reelRuntimeMinutes(doc, 150, declared)).toBeCloseTo(1.2)
    expect(documentPlayableRuntimeMinutes(doc, 150, FORMAT)).toBe(1.1)
  })
})

describe('front time — where a section starts in the video (ADR 0051)', () => {
  const body = (n: number): string => Array.from({ length: n }, () => 'word').join(' ')
  const base: StudioDocument = {
    id: 'front-doc',
    title: 'Script',
    formatId: 'test-format',
    status: 'draft',
    createdAt: NOW,
    updatedAt: NOW,
    sections: [
      { id: 's1', title: 'Hook', body: body(150) },
      { id: 's2', title: 'Context', body: body(150) },
      { id: 's3', title: 'Payoff', body: body(300) },
    ],
  }

  it('starts the first section at zero and climbs down the spine in order', () => {
    const at = (id: string): number =>
      sectionFrontTimeSeconds(base, base.sections.find((s) => s.id === id)!, 150)
    expect(at('s1')).toBe(0)
    expect(at('s2')).toBeGreaterThan(at('s1'))
    expect(at('s3')).toBeGreaterThan(at('s2'))
  })

  it('folds a section’s held silence into the position of everything after it', () => {
    const declared: Format = { ...FORMAT, timelineLanes: ['held-beats'] }
    const withHeld: StudioDocument = {
      ...base,
      heldBeats: [{ id: 'b', sectionId: 's1', durationSeconds: 6, createdAt: NOW }],
    }
    const s2 = withHeld.sections[1]!
    // 6 whole seconds of held silence on s1 pushes s2 exactly 6 seconds later (adding an
    // integer before flooring shifts the floored start by that integer). A Format without
    // the held-beats lane ignores the silence, so the two differ by exactly the 6.
    const withLane = sectionFrontTimeSeconds(withHeld, s2, 150, declared)
    const withoutLane = sectionFrontTimeSeconds(withHeld, s2, 150, FORMAT)
    expect(withLane - withoutLane).toBe(6)
  })

  it('gives a section that is not on this document’s spine no position, rather than a guess', () => {
    expect(sectionFrontTimeSeconds(base, { id: 'stranger', title: '', body: body(100) }, 150)).toBe(0)
  })
})

describe('createDocument', () => {
  it('seeds one Section per structureTemplate slot, in order, with empty bodies', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(doc.sections).toHaveLength(FORMAT.structureTemplate.length)
    doc.sections.forEach((section, i) => {
      const slot = FORMAT.structureTemplate[i]
      expect(slot).toBeDefined()
      expect(section.title).toBe(slot?.label)
      expect(section.role).toBe(slot?.role)
      expect(section.body).toBe('')
    })
  })

  it('sets createdAt/updatedAt from opts.now when provided', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(doc.createdAt).toBe(NOW)
    expect(doc.updatedAt).toBe(NOW)
  })

  it('uses opts.title when provided, else falls back to "Untitled <format.label>"', () => {
    const titled = createDocument(FORMAT, { now: NOW, title: 'My Piece' })
    expect(titled.title).toBe('My Piece')

    const untitled = createDocument(FORMAT, { now: NOW })
    expect(untitled.title).toBe(`Untitled ${FORMAT.label}`)
  })

  it('defaults status to "draft"', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(doc.status).toBe('draft')
  })

  it('initializes notes to an empty string', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(doc.notes).toBe('')
  })

  it('seeds materials to an empty array', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(doc.materials).toEqual([])
  })

  it('mints non-empty, unique ids for the doc and every section', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(doc.id.length).toBeGreaterThan(0)
    for (const section of doc.sections) {
      expect(section.id.length).toBeGreaterThan(0)
    }
    const ids = [doc.id, ...doc.sections.map((s) => s.id)]
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('duplicateDocument', () => {
  // A source with real content, freeform notes, and a non-default status — so the
  // copy can be checked to carry all of it over, not just the empty defaults.
  function makeSource(): StudioDocument {
    const base = createDocument(FORMAT, { now: '2026-01-01T00:00:00.000Z', title: 'My Piece' })
    const first = base.sections[0]
    if (!first) throw new Error('fixture format has no sections')
    const withBody = updateSection(base, first.id, { body: 'hello world' })
    return { ...withBody, notes: 'some research notes', status: 'revised' }
  }

  // Deterministic injected ids/timestamp: a fresh counter per call so section ids
  // are sec-0, sec-1, … in order.
  function dupeOpts() {
    let n = 0
    let owned = 0
    return {
      now: NOW,
      id: 'copy-id',
      sectionId: () => `sec-${n++}`,
      ownedId: () => `owned-${owned++}`,
    }
  }

  it('mints a fresh top-level id and a fresh id for every section', () => {
    const src = makeSource()
    const copy = duplicateDocument(src, dupeOpts())
    expect(copy.id).toBe('copy-id')
    expect(copy.id).not.toBe(src.id)
    copy.sections.forEach((s, i) => {
      expect(s.id).toBe(`sec-${i}`)
      expect(s.id).not.toBe(src.sections[i]?.id)
    })
    const ids = [copy.id, ...copy.sections.map((s) => s.id)]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('suffixes the title with " (copy)"', () => {
    const copy = duplicateDocument(makeSource(), dupeOpts())
    expect(copy.title).toBe('My Piece (copy)')
  })

  it('uses "Untitled (copy)" when the source title is empty', () => {
    const copy = duplicateDocument({ ...makeSource(), title: '' }, dupeOpts())
    expect(copy.title).toBe('Untitled (copy)')
  })

  it('copies notes, status, formatId, and every section\'s content', () => {
    const src = makeSource()
    const copy = duplicateDocument(src, dupeOpts())
    expect(copy.notes).toBe(src.notes)
    expect(copy.status).toBe(src.status)
    expect(copy.formatId).toBe(src.formatId)
    expect(copy.sections.map((s) => ({ role: s.role, title: s.title, body: s.body }))).toEqual(
      src.sections.map((s) => ({ role: s.role, title: s.title, body: s.body })),
    )
  })

  it('stamps createdAt and updatedAt from opts.now', () => {
    const copy = duplicateDocument(makeSource(), dupeOpts())
    expect(copy.createdAt).toBe(NOW)
    expect(copy.updatedAt).toBe(NOW)
  })

  it('carries materials over as independent copies (nothing lost)', () => {
    const materials: MaterialItem[] = [{ id: 'm1', title: 'Src', sources: [{ id: 's1', text: 'https://x' }], body: 'note' }]
    const src = { ...makeSource(), materials }
    const copy = duplicateDocument(src, dupeOpts())
    expect(copy.materials).toEqual([{ ...materials[0], id: 'owned-0' }])
    expect(copy.materials).not.toBe(materials)
    expect(copy.materials?.[0]).not.toBe(materials[0])
    expect(copy.ancestry).toEqual({
      kind: 'duplicate',
      sourceDocumentId: src.id,
      sourceTitle: src.title,
      duplicatedAt: NOW,
    })
  })

  it('does not mutate the input document (deep copy of sections)', () => {
    const src = makeSource()
    const snapshot = JSON.parse(JSON.stringify(src))
    const copy = duplicateDocument(src, dupeOpts())
    expect(src).toEqual(snapshot)
    // section array + objects are new references, not shared with the source
    expect(copy.sections).not.toBe(src.sections)
    expect(copy.sections[0]).not.toBe(src.sections[0])
  })

  it('re-keys section links onto the copy’s own sections, carrying the source pointer as-is (ADR 0149 phase 2)', () => {
    const src = makeSource()
    const firstId = src.sections[0]!.id
    const linked = {
      ...src,
      sectionLinks: {
        [firstId]: {
          sourceSectionId: 'script-hook',
          sourceTitle: 'Hook',
          sourceText: 'hello world',
          linkedAt: NOW,
        },
      },
    }
    const copy = duplicateDocument(linked, dupeOpts())
    // The KEY moves to the copy's own first section (sec-0). The source pointer is the
    // SCRIPT's section — the duplicate descends from the same script, so it is unchanged.
    expect(copy.sectionLinks).toEqual({
      'sec-0': { sourceSectionId: 'script-hook', sourceTitle: 'Hook', sourceText: 'hello world', linkedAt: NOW },
    })
    // The original is untouched.
    expect(linked.sectionLinks[firstId]?.sourceSectionId).toBe('script-hook')
  })

  it('leaves no sectionLinks key on a copy of a document that has none', () => {
    const copy = duplicateDocument(makeSource(), dupeOpts())
    expect('sectionLinks' in copy).toBe(false)
  })
})

describe('disambiguateDocumentTitle — the numeral suffix for a second same-type document (G14)', () => {
  it('returns the candidate unchanged when nothing else in the project holds it', () => {
    expect(disambiguateDocumentTitle('Untitled Short', 'Short', [])).toBe('Untitled Short')
    expect(disambiguateDocumentTitle('Untitled Short', 'Short', ['Script'])).toBe('Untitled Short')
  })

  it('gives a colliding candidate a numeral suffix, Scrivener’s own convention', () => {
    expect(disambiguateDocumentTitle('Untitled Short', 'Short', ['Untitled Short'])).toBe('Short 2')
  })

  it('counts up past every numeral already taken, so a third collision still lands somewhere free', () => {
    expect(
      disambiguateDocumentTitle('Untitled Short', 'Short', ['Untitled Short', 'Short 2']),
    ).toBe('Short 3')
  })

  it('never touches the document that already holds the title — only the fresh one', () => {
    const siblingTitles = ['Untitled Short']
    disambiguateDocumentTitle('Untitled Short', 'Short', siblingTitles)
    expect(siblingTitles).toEqual(['Untitled Short'])
  })
})

describe('reorderSections', () => {
  it('moves a section to another\'s position, yielding the expected order', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const [hook, body, cta] = doc.sections
    expect(hook && body && cta).toBeTruthy()
    if (!hook || !body || !cta) throw new Error('unreachable')

    const reordered = reorderSections(doc, hook.id, cta.id)
    expect(reordered.sections.map((s) => s.id)).toEqual([body.id, cta.id, hook.id])
  })

  it('returns the SAME reference (no-op) when fromId === toId', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    expect(first).toBeDefined()
    if (!first) throw new Error('unreachable')
    const result = reorderSections(doc, first.id, first.id)
    expect(result).toBe(doc)
  })

  it('returns the SAME reference (no-op) when an id is missing', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    expect(first).toBeDefined()
    if (!first) throw new Error('unreachable')
    expect(reorderSections(doc, 'missing-id', first.id)).toBe(doc)
    expect(reorderSections(doc, first.id, 'missing-id')).toBe(doc)
  })

  it('does not mutate the input document', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const originalOrder = doc.sections.map((s) => s.id)
    const [hook, , cta] = doc.sections
    expect(hook && cta).toBeTruthy()
    if (!hook || !cta) throw new Error('unreachable')

    reorderSections(doc, hook.id, cta.id)
    expect(doc.sections.map((s) => s.id)).toEqual(originalOrder)
  })
})

describe('updateSection', () => {
  it('patches title and/or body of the matching section only', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const [first, second] = doc.sections
    expect(first && second).toBeTruthy()
    if (!first || !second) throw new Error('unreachable')

    const updated = updateSection(doc, first.id, { title: 'New Title', body: 'New body text' })
    const updatedFirst = updated.sections.find((s) => s.id === first.id)
    const updatedSecond = updated.sections.find((s) => s.id === second.id)
    expect(updatedFirst?.title).toBe('New Title')
    expect(updatedFirst?.body).toBe('New body text')
    // untouched section is unaffected
    expect(updatedSecond).toEqual(second)
  })

  /**
   * ADR 0131 (large-project performance): the per-keystroke recomputation this phase
   * fixed relies on every untouched section's BODY STRING arriving unchanged on the
   * next call — which only holds if `updateSection` keeps the same section object (and
   * so the same `body` string) for every section it did not patch. The new caches in
   * `textRange.ts`/`searchNormalization.ts`/`runtime.ts` are content-keyed rather than
   * identity-keyed, so they would still be correct even if this invariant broke — but
   * they would stop being FAST, silently, with nothing to catch the regression. This
   * test pins the invariant directly (`.toBe`, not `.toEqual`) so a future change that
   * broke it would fail here first.
   */
  it('keeps the exact object reference of every section it does not touch (ADR 0131)', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const [first, second, third] = doc.sections
    expect(first && second && third).toBeTruthy()
    if (!first || !second || !third) throw new Error('unreachable')

    const updated = updateSection(doc, first.id, { body: 'changed only here' })
    const updatedSecond = updated.sections.find((s) => s.id === second.id)
    const updatedThird = updated.sections.find((s) => s.id === third.id)
    expect(updatedSecond).toBe(second)
    expect(updatedThird).toBe(third)
    // The `sections` array itself is a new array (the document is immutable) even
    // though its untouched elements are the very same objects.
    expect(updated.sections).not.toBe(doc.sections)
  })

  it('returns the same reference when no section matches', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const result = updateSection(doc, 'missing-id', { title: 'X' })
    expect(result).toBe(doc)
  })

  it('does not mutate the input document', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    expect(first).toBeDefined()
    if (!first) throw new Error('unreachable')
    const originalTitle = first.title

    updateSection(doc, first.id, { title: 'Mutated?' })
    expect(doc.sections[0]?.title).toBe(originalTitle)
  })

  it('patches a section\'s threads (backward-compatible optional field)', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    if (!first) throw new Error('unreachable')
    const updated = updateSection(doc, first.id, { threads: ['Sara', 'Grief'] })
    expect(updated.sections.find((s) => s.id === first.id)?.threads).toEqual(['Sara', 'Grief'])
  })
})

describe('toggleSectionThread', () => {
  const sec = (threads?: string[]): Section => ({ id: 's1', title: '', body: '', threads })

  it('adds a thread when absent (treating a missing list as empty)', () => {
    expect(toggleSectionThread(sec(), 'Sara').threads).toEqual(['Sara'])
    expect(toggleSectionThread(sec(['Grief']), 'Sara').threads).toEqual(['Grief', 'Sara'])
  })

  it('removes a thread when already present', () => {
    expect(toggleSectionThread(sec(['Grief', 'Sara']), 'Grief').threads).toEqual(['Sara'])
    expect(toggleSectionThread(sec(['Sara']), 'Sara').threads).toEqual([])
  })

  it('always returns a defined threads array and does not mutate the input', () => {
    const input = sec(['Sara'])
    const out = toggleSectionThread(input, 'Grief')
    expect(out.threads).toEqual(['Sara', 'Grief'])
    expect(input.threads).toEqual(['Sara']) // unchanged
    expect(out).not.toBe(input)
  })
})

describe('documentThreads', () => {
  it('returns the sorted, de-duped union of every section\'s threads', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const [a, b, c] = doc.sections
    if (!a || !b || !c) throw new Error('unreachable')
    let withThreads = updateSection(doc, a.id, { threads: ['Sara', 'Grief'] })
    withThreads = updateSection(withThreads, b.id, { threads: ['Grief', 'Motif: water'] })
    withThreads = updateSection(withThreads, c.id, { threads: ['Sara'] })
    // de-duped (Sara + Grief appear twice) and sorted A→Z
    expect(documentThreads(withThreads)).toEqual(['Grief', 'Motif: water', 'Sara'])
  })

  it('returns an empty array when nothing is tagged (missing threads treated as [])', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(documentThreads(doc)).toEqual([])
  })
})

describe('sectionsWithThread', () => {
  it('finds every section carrying a keyword, in document order (ADR 0079)', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const [a, b, c] = doc.sections
    if (!a || !b || !c) throw new Error('unreachable')
    let withThreads = updateSection(doc, a.id, { threads: ['Sara', 'Grief'] })
    withThreads = updateSection(withThreads, b.id, { threads: ['Motif: water'] })
    withThreads = updateSection(withThreads, c.id, { threads: ['Sara'] })
    expect(sectionsWithThread(withThreads, 'Sara').map((s) => s.id)).toEqual([a.id, c.id])
    expect(sectionsWithThread(withThreads, 'Grief').map((s) => s.id)).toEqual([a.id])
    expect(sectionsWithThread(withThreads, 'Nothing tagged this')).toEqual([])
  })

  it('reads a missing threads field as untagged, never throwing', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(sectionsWithThread(doc, 'Sara')).toEqual([])
  })
})

describe('documentWordCount', () => {
  it('sums words across section bodies', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const [first, second] = doc.sections
    expect(first && second).toBeTruthy()
    if (!first || !second) throw new Error('unreachable')

    let withBodies = updateSection(doc, first.id, { body: 'one two three' })
    withBodies = updateSection(withBodies, second.id, { body: 'four five' })

    expect(documentWordCount(withBodies)).toBe(5)
  })

  it('ignores materials (materials are not the manuscript)', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    if (!first) throw new Error('unreachable')
    const withBody = updateSection(doc, first.id, { body: 'one two three' })
    const before = documentWordCount(withBody)
    const withMaterial = addMaterial(withBody, {
      id: 'm1',
      title: 'Source',
      sources: [{ id: 's1', text: 'https://x' }],
      body: 'these materials have several extra words in them',
    })
    expect(documentWordCount(withMaterial)).toBe(before)
  })
})

describe('documentRuntimeMinutes', () => {
  it('returns a non-negative number that increases with more words at a fixed wpm', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    expect(first).toBeDefined()
    if (!first) throw new Error('unreachable')

    const empty = documentRuntimeMinutes(doc, 240)
    expect(empty).toBeGreaterThanOrEqual(0)

    const short = updateSection(doc, first.id, { body: 'one two three four five' })
    const longer = updateSection(doc, first.id, {
      body: 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen',
    })

    const shortMinutes = documentRuntimeMinutes(short, 240)
    const longerMinutes = documentRuntimeMinutes(longer, 240)
    expect(shortMinutes).toBeGreaterThanOrEqual(0)
    expect(longerMinutes).toBeGreaterThan(shortMinutes)
  })

  it('ignores materials (materials are not the manuscript)', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    if (!first) throw new Error('unreachable')
    const withBody = updateSection(doc, first.id, { body: 'one two three four five' })
    const before = documentRuntimeMinutes(withBody, 240)
    const withMaterial = addMaterial(withBody, {
      id: 'm1',
      title: '',
      sources: [],
      body: 'materials that would add runtime if they counted',
    })
    expect(documentRuntimeMinutes(withMaterial, 240)).toBe(before)
  })
})

/**
 * ADR 0131 (large-project performance): `documentWordCount`, `documentRuntimeMinutes`
 * and `documentIsPredominantlyArabic` now lean on bounded, content-keyed caches inside
 * `runtime.ts`/`searchNormalization.ts` (and `documentIsPredominantlyArabic` no longer
 * joins the manuscript into one string first). These tests prove the decomposed/cached
 * path returns results IDENTICAL to a direct, independently-written reimplementation of
 * the same formula, over documents mixing Arabic and English across several sections —
 * and call them INTERLEAVED across documents, so a cache-key collision between two
 * different sections' text (or two different documents') would surface as a wrong
 * number, not silently pass.
 */
describe('documentWordCount / documentRuntimeMinutes / documentIsPredominantlyArabic — matches direct computation (ADR 0131)', () => {
  const wordCountDirect = (text: string): number => {
    const trimmed = text.trim()
    return trimmed ? trimmed.split(/\s+/).length : 0
  }
  const arabicLetterCountsDirect = (text: string): { letters: number; arabicLetters: number } => {
    let letters = 0
    let arabicLetters = 0
    for (const ch of text) {
      if (!/\p{L}/u.test(ch)) continue
      letters += 1
      if (/\p{Script_Extensions=Arabic}/u.test(ch)) arabicLetters += 1
    }
    return { letters, arabicLetters }
  }

  const buildDoc = (bodies: [string, string, string]): StudioDocument => {
    let doc = createDocument(FORMAT, { now: NOW })
    const [hook, body, cta] = doc.sections
    if (!hook || !body || !cta) throw new Error('unreachable')
    doc = updateSection(doc, hook.id, { body: bodies[0] })
    doc = updateSection(doc, body.id, { body: bodies[1] })
    doc = updateSection(doc, cta.id, { body: bodies[2] })
    return doc
  }

  const mixedDocs: StudioDocument[] = [
    // predominantly Arabic across sections, one section mixing scripts, one empty
    buildDoc([
      'السلام عليكم ورحمة الله، a short English aside.',
      'مرحبا بكم في هذه الحلقة الجديدة من البرنامج اليوم',
      '',
    ]),
    // predominantly English, one short all-Arabic section
    buildDoc([
      'Welcome back to the show, everyone.',
      'Today we talk about a dozen different topics in depth, at some length.',
      'شكرا',
    ]),
    // empty document — the zero-letters edge case every formula must fall through honestly
    createDocument(FORMAT, { now: NOW }),
  ]

  it('word count, runtime-minutes stability and the Arabic-share verdict all match, interleaved across documents', () => {
    for (let round = 0; round < 3; round += 1) {
      for (const doc of mixedDocs) {
        const expectedWords = doc.sections.reduce((sum, s) => sum + wordCountDirect(s.body), 0)
        expect(documentWordCount(doc)).toBe(expectedWords)

        for (const wpm of [150, 240]) {
          // `runtimeMinutesForText`'s paragraph/kind-inference heuristic is its own
          // documented formula (`runtime.ts`), not something worth re-deriving in a
          // test — what the CACHE must preserve is that asking twice (the second call
          // is a guaranteed cache hit) gives the exact same number as the first,
          // uncached call, for every document and every tempo asked about.
          const first = documentRuntimeMinutes(doc, wpm)
          const second = documentRuntimeMinutes(doc, wpm)
          expect(second).toBe(first)
          expect(first).toBeGreaterThanOrEqual(0)
        }

        const counts = doc.sections.reduce(
          (sum, s) => {
            const c = arabicLetterCountsDirect(s.body)
            return { letters: sum.letters + c.letters, arabicLetters: sum.arabicLetters + c.arabicLetters }
          },
          { letters: 0, arabicLetters: 0 },
        )
        const expectedPredominantlyArabic =
          counts.letters > 0 && counts.arabicLetters / counts.letters > PREDOMINANTLY_ARABIC_SHARE
        expect(documentIsPredominantlyArabic(doc)).toBe(expectedPredominantlyArabic)
      }
    }
  })
})

describe('add / remove sections', () => {
  it('mints a blank section with a stable, unique id', () => {
    const a = blankSection()
    const b = blankSection()
    expect(a.id).toBeTruthy()
    expect(a.id).not.toBe(b.id)
    expect(a.title).toBe('')
    expect(a.body).toBe('')
  })

  it('inserts a section after a given index (clamped)', () => {
    const doc = createDocument(FORMAT, { now: '2026-01-01T00:00:00.000Z' })
    const n = doc.sections.length
    const first = doc.sections[0]
    if (!first) throw new Error('fixture format has no sections')
    const sec = blankSection('New')
    const next = insertSectionAt(doc, sec, 1)
    expect(next.sections).toHaveLength(n + 1)
    expect(next.sections[1]?.id).toBe(sec.id)
    // clamps out-of-range indices instead of throwing
    expect(insertSectionAt(doc, blankSection(), 999).sections).toHaveLength(n + 1)
    // input is not mutated
    expect(doc.sections).toHaveLength(n)
  })

  it('removes a section by id, and no-ops (same ref) on an unknown id', () => {
    const doc = createDocument(FORMAT, { now: '2026-01-01T00:00:00.000Z' })
    const first = doc.sections[0]
    if (!first) throw new Error('fixture format has no sections')
    const removed = removeSection(doc, first.id)
    expect(removed.sections.some((s) => s.id === first.id)).toBe(false)
    expect(removed.sections).toHaveLength(doc.sections.length - 1)
    expect(removeSection(doc, 'nope')).toBe(doc)
  })

  it('remove then insert restores the section (undo round-trip)', () => {
    const doc = createDocument(FORMAT, { now: '2026-01-01T00:00:00.000Z' })
    const target = doc.sections[1]
    if (!target) throw new Error('fixture format needs 2+ sections')
    const removed = removeSection(doc, target.id)
    const restored = insertSectionAt(removed, target, 1)
    expect(restored.sections.map((s) => s.id)).toEqual(doc.sections.map((s) => s.id))
  })
})

describe('materials (linked research siblings of the draft)', () => {
  const base = (): StudioDocument => createDocument(FORMAT, { now: NOW })

  it('mints a blank material with a stable, unique id and empty strings', () => {
    const a = blankMaterial()
    const b = blankMaterial()
    expect(a.id).toBeTruthy()
    expect(a.id).not.toBe(b.id)
    expect(a.title).toBe('')
    expect(a.sources).toEqual([])
    expect(a.body).toBe('')
  })

  it('appends a material without mutating the input', () => {
    const doc = base()
    const item: MaterialItem = { id: 'm1', title: 'T', sources: [{ id: 's1', text: 'S' }], body: 'B' }
    const next = addMaterial(doc, item)
    expect(next.materials).toHaveLength(1)
    expect(next.materials?.[0]).toEqual(item)
    // input untouched
    expect(doc.materials).toEqual([])
    expect(next).not.toBe(doc)
  })

  it('appends onto a missing materials field (reads `?? []`)', () => {
    const doc: StudioDocument = { ...base(), materials: undefined }
    const next = addMaterial(doc, blankMaterial())
    expect(next.materials).toHaveLength(1)
  })

  it('patches only the matching material, and no-ops (same ref) on an unknown id', () => {
    const doc = addMaterial(base(), { id: 'm1', title: 'Old', sources: [], body: '' })
    const updated = updateMaterial(doc, 'm1', {
      title: 'New',
      sources: [{ id: 's1', text: 'https://x' }],
    })
    expect(updated.materials?.[0]?.title).toBe('New')
    expect(updated.materials?.[0]?.sources).toEqual([{ id: 's1', text: 'https://x' }])
    expect(updateMaterial(doc, 'nope', { title: 'X' })).toBe(doc)
  })

  it('does not mutate the input when updating', () => {
    const doc = addMaterial(base(), { id: 'm1', title: 'Old', sources: [], body: '' })
    updateMaterial(doc, 'm1', { title: 'New' })
    expect(doc.materials?.[0]?.title).toBe('Old')
  })

  it('removes a material by id, and no-ops (same ref) on an unknown id', () => {
    const doc = addMaterial(base(), { id: 'm1', title: '', sources: [], body: '' })
    const removed = removeMaterial(doc, 'm1')
    expect(removed.materials).toEqual([])
    expect(removeMaterial(doc, 'nope')).toBe(doc)
  })
})

describe('migrateLegacyNotes', () => {
  const base = (): StudioDocument => createDocument(FORMAT, { now: NOW })

  it('folds a non-empty legacy note into one "Notes" material and clears notes', () => {
    const doc: StudioDocument = { ...base(), notes: 'old research', materials: [] }
    const migrated = migrateLegacyNotes(doc)
    expect(migrated.materials).toHaveLength(1)
    expect(migrated.materials?.[0]?.title).toBe('Notes')
    expect(migrated.materials?.[0]?.sources).toEqual([])
    expect(migrated.materials?.[0]?.body).toBe('old research')
    expect(migrated.materials?.[0]?.id).toBeTruthy()
    expect(migrated.notes).toBe('')
  })

  it('is idempotent — running it again is a no-op (same ref)', () => {
    const doc: StudioDocument = { ...base(), notes: 'old research', materials: [] }
    const once = migrateLegacyNotes(doc)
    expect(migrateLegacyNotes(once)).toBe(once)
  })

  it('leaves the doc unchanged (same ref) when notes is empty', () => {
    const doc: StudioDocument = { ...base(), notes: '', materials: [] }
    expect(migrateLegacyNotes(doc)).toBe(doc)
  })

  it('leaves the doc unchanged (same ref) when materials already exist', () => {
    const doc: StudioDocument = {
      ...base(),
      notes: 'old research',
      materials: [{ id: 'm1', title: 'Keep', sources: [], body: 'existing' }],
    }
    expect(migrateLegacyNotes(doc)).toBe(doc)
  })

  it('treats a missing materials field as empty (migrates)', () => {
    const doc: StudioDocument = { ...base(), notes: 'old research', materials: undefined }
    const migrated = migrateLegacyNotes(doc)
    expect(migrated.materials).toHaveLength(1)
    expect(migrated.notes).toBe('')
  })

  it('does not mutate the input document', () => {
    const doc: StudioDocument = { ...base(), notes: 'old research', materials: [] }
    migrateLegacyNotes(doc)
    expect(doc.notes).toBe('old research')
    expect(doc.materials).toEqual([])
  })
})

/**
 * Reel marks (surface brief 002) — "this moment could stand on its own". The mark is
 * DOCUMENT DATA, so what matters here is that it survives everything a document goes
 * through (edit, duplicate, reorder), that a document saved before the field existed
 * still loads and reads cleanly, and that it never leaks into what ships (export).
 */
describe('reel marks', () => {
  const base = (): StudioDocument => createDocument(FORMAT, { now: NOW })
  /** The first section's id — every test marks that one. */
  const firstId = (doc: StudioDocument): string => {
    const first = doc.sections[0]
    if (!first) throw new Error('unreachable')
    return first.id
  }

  it('starts with nothing marked — a new document carries no reel field at all', () => {
    const doc = base()
    expect(reelSections(doc)).toEqual([])
    for (const s of doc.sections) expect('reel' in s).toBe(false)
  })

  it('marks a section, and does not mutate the input document', () => {
    const doc = base()
    const id = firstId(doc)
    const marked = toggleSectionReel(doc, id)
    expect(marked.sections[0]?.reel).toBe(true)
    expect(marked).not.toBe(doc)
    expect('reel' in (doc.sections[0] as Section)).toBe(false) // the source is untouched
  })

  it('un-marks by REMOVING the field, so it leaves no residue behind', () => {
    const doc = base()
    const id = firstId(doc)
    const off = toggleSectionReel(toggleSectionReel(doc, id), id)
    const section = off.sections[0]
    if (!section) throw new Error('unreachable')
    expect('reel' in section).toBe(false)
    expect(reelSections(off)).toEqual([])
    // Round-tripped through storage it is identical to a document never marked.
    expect(JSON.stringify(off.sections)).toBe(JSON.stringify(doc.sections))
  })

  it('leaves the other sections alone, and no-ops (same ref) on an unknown id', () => {
    const doc = base()
    const marked = toggleSectionReel(doc, firstId(doc))
    expect(marked.sections[1]?.reel).toBeUndefined()
    expect(marked.sections[2]?.reel).toBeUndefined()
    expect(toggleSectionReel(doc, 'nope')).toBe(doc)
  })

  it('loads a document saved BEFORE the field existed without complaint', () => {
    // Exactly the shape an older save has: sections with no `reel` key at all.
    const old: StudioDocument = {
      ...base(),
      sections: [
        { id: 's1', title: 'Hook', body: 'one two three' },
        { id: 's2', title: 'Body', body: 'four five' },
      ],
    }
    expect(reelSections(old)).toEqual([])
    expect(reelWordCount(old)).toBe(0)
    expect(reelRuntimeMinutes(old, 240)).toBe(0)
    // and it can be marked from there, like any other document
    expect(toggleSectionReel(old, 's2').sections[1]?.reel).toBe(true)
  })

  it('lists marked sections in DOCUMENT order, whatever order they were marked in', () => {
    const doc = base()
    const [a, b, c] = doc.sections
    if (!a || !b || !c) throw new Error('unreachable')
    let marked = toggleSectionReel(doc, c.id) // last one first
    marked = toggleSectionReel(marked, a.id)
    expect(reelSections(marked).map((s) => s.id)).toEqual([a.id, c.id])
  })

  it('follows the section when the piece is reordered (order = document order)', () => {
    const doc = base()
    const [a, , c] = doc.sections
    if (!a || !c) throw new Error('unreachable')
    const marked = toggleSectionReel(doc, a.id)
    const moved = reorderSections(marked, a.id, c.id) // the marked one moves to the end
    expect(reelSections(moved).map((s) => s.id)).toEqual([a.id])
    expect(moved.sections[2]?.id).toBe(a.id)
  })

  it('survives an ordinary edit to the section it is on', () => {
    const doc = base()
    const id = firstId(doc)
    const marked = toggleSectionReel(doc, id)
    const edited = updateSection(marked, id, { title: 'Cold open', body: 'rewritten' })
    expect(edited.sections[0]?.reel).toBe(true)
  })

  it('survives Duplicate — the copy keeps the marks (with brand-new ids)', () => {
    const doc = base()
    const marked = toggleSectionReel(doc, firstId(doc))
    let n = 0
    const copy = duplicateDocument(marked, {
      now: NOW,
      id: 'copy-1',
      sectionId: () => `copy-sec-${++n}`,
    })
    expect(copy.sections[0]?.reel).toBe(true)
    expect(copy.sections[0]?.id).toBe('copy-sec-1') // fresh id, same mark
    expect(reelSections(copy)).toHaveLength(1)
  })

  it('counts words and runtime over the MARKED sections only', () => {
    const doc = base()
    const [a, b] = doc.sections
    if (!a || !b) throw new Error('unreachable')
    let piece = updateSection(doc, a.id, { body: 'one two three' })
    piece = updateSection(piece, b.id, { body: 'four five' })
    const marked = toggleSectionReel(piece, a.id)

    expect(documentWordCount(marked)).toBe(5) // the whole piece
    expect(reelWordCount(marked)).toBe(3) // just the marked material
    expect(reelRuntimeMinutes(marked, 240)).toBeGreaterThan(0)
    expect(reelRuntimeMinutes(marked, 240)).toBeLessThan(documentRuntimeMinutes(marked, 240))
  })

  it('is IGNORED by export — a mark is a working note, never part of what ships', () => {
    const doc = base()
    const id = firstId(doc)
    const piece = updateSection(doc, id, { body: 'one two three' })
    const marked = toggleSectionReel(piece, id)
    expect(toPlainText(marked)).toBe(toPlainText(piece))
    expect(toMarkdown(marked)).toBe(toMarkdown(piece))
    expect(toPlainText(marked)).not.toContain('reel')
    expect(toMarkdown(marked)).not.toContain('reel')
  })
})

/* ------------------------------------------------------------------------- *
 * Promises — setup/payoff marks (ADR 0015). A plain marker system: nothing is
 * inferred, nothing is scored, and every operation is one pure step.
 * ------------------------------------------------------------------------- */
describe('promises (setup → payoff)', () => {
  const base = (): StudioDocument => createDocument(FORMAT, { now: NOW })
  const stamp = (id: string) => ({ id, now: NOW })

  it('starts with no promises at all — no residue on a fresh document', () => {
    const doc = base()
    expect(doc.promises ?? []).toEqual([])
    expect(openPromises(doc)).toEqual([])
    expect(paidOffPromises(doc)).toEqual([])
  })

  it('marks a setup and keeps a copy of the section’s own words', () => {
    const doc = base()
    const id = doc.sections[0]?.id ?? ''
    const marked = addPromiseSetup(doc, id, stamp('p1'))
    const promise = marked.promises?.[0]
    expect(promise?.id).toBe('p1')
    expect(promise?.setupSectionId).toBe(id)
    expect(promise?.setupText).toBe('Hook') // the section's heading
    expect(promise?.payoffSectionId).toBeUndefined()
    expect(promise?.createdAt).toBe(NOW)
  })

  it('falls back to the first line of the prose when the section has no heading', () => {
    const doc = base()
    const id = doc.sections[0]?.id ?? ''
    const typed = updateSection(doc, id, {
      title: '',
      body: '  the gun on the mantel  \n\nsecond paragraph',
    })
    const marked = addPromiseSetup(typed, id, stamp('p1'))
    expect(marked.promises?.[0]?.setupText).toBe('the gun on the mantel')
  })

  it('is a no-op (same object) when the section id is unknown', () => {
    const doc = base()
    expect(addPromiseSetup(doc, 'nope', stamp('p1'))).toBe(doc)
  })

  it('lets one section hold more than one setup', () => {
    const doc = base()
    const id = doc.sections[0]?.id ?? ''
    const twice = addPromiseSetup(addPromiseSetup(doc, id, stamp('p1')), id, stamp('p2'))
    expect(promisesSetUpIn(twice, id).map((p) => p.id)).toEqual(['p1', 'p2'])
    expect(openPromises(twice)).toHaveLength(2)
  })

  it('closes a promise when a payoff section is marked, and reopens it again', () => {
    const doc = base()
    const [a, b] = doc.sections
    if (!a || !b) throw new Error('unreachable')
    const open = addPromiseSetup(doc, a.id, stamp('p1'))
    const paid = markPromisePayoff(open, 'p1', b.id)

    expect(openPromises(paid)).toEqual([])
    expect(paidOffPromises(paid).map((p) => p.payoffSectionId)).toEqual([b.id])

    const reopened = reopenPromise(paid, 'p1')
    expect(openPromises(reopened)).toHaveLength(1)
    // The key is REMOVED, not set to undefined — no residue.
    expect('payoffSectionId' in (reopened.promises?.[0] ?? {})).toBe(false)
  })

  it('is a no-op when the payoff section or the promise is unknown, or nothing changes', () => {
    const doc = base()
    const [a, b] = doc.sections
    if (!a || !b) throw new Error('unreachable')
    const open = addPromiseSetup(doc, a.id, stamp('p1'))
    expect(markPromisePayoff(open, 'p1', 'no-such-section')).toBe(open)
    expect(markPromisePayoff(open, 'no-such-promise', b.id)).toBe(open)
    const paid = markPromisePayoff(open, 'p1', b.id)
    expect(markPromisePayoff(paid, 'p1', b.id)).toBe(paid) // already there
    expect(reopenPromise(paid, 'no-such-promise')).toBe(paid)
    expect(reopenPromise(open, 'p1')).toBe(open) // nothing to reopen
  })

  it('lets a payoff move to another section', () => {
    const doc = base()
    const [a, b, c] = doc.sections
    if (!a || !b || !c) throw new Error('unreachable')
    const paid = markPromisePayoff(addPromiseSetup(doc, a.id, stamp('p1')), 'p1', b.id)
    const moved = markPromisePayoff(paid, 'p1', c.id)
    expect(moved.promises?.[0]?.payoffSectionId).toBe(c.id)
  })

  it('removes a mark entirely, and is a no-op for an unknown id', () => {
    const doc = base()
    const id = doc.sections[0]?.id ?? ''
    const open = addPromiseSetup(doc, id, stamp('p1'))
    expect(removePromise(open, 'p1').promises).toEqual([])
    expect(removePromise(open, 'nope')).toBe(open)
    expect(removePromise(doc, 'p1')).toBe(doc)
  })

  it('never mutates the document it was handed', () => {
    const doc = base()
    const id = doc.sections[0]?.id ?? ''
    const before = JSON.stringify(doc)
    addPromiseSetup(doc, id, stamp('p1'))
    expect(JSON.stringify(doc)).toBe(before)
  })

  it('survives Duplicate — the copy’s marks point at the COPY’s sections', () => {
    const doc = base()
    const [a, b] = doc.sections
    if (!a || !b) throw new Error('unreachable')
    const paid = markPromisePayoff(addPromiseSetup(doc, a.id, stamp('p1')), 'p1', b.id)
    let n = 0
    const copy = duplicateDocument(paid, {
      now: NOW,
      id: 'copy-1',
      sectionId: () => `copy-sec-${++n}`,
    })
    const promise = copy.promises?.[0]
    expect(promise?.setupSectionId).toBe('copy-sec-1')
    expect(promise?.payoffSectionId).toBe('copy-sec-2')
    expect(copy.sections.map((s) => s.id)).toEqual(['copy-sec-1', 'copy-sec-2', 'copy-sec-3'])
  })

  it('is IGNORED by export — a mark is a working note, never part of what ships', () => {
    const doc = base()
    const id = doc.sections[0]?.id ?? ''
    const piece = updateSection(doc, id, { body: 'one two three' })
    const marked = addPromiseSetup(piece, id, stamp('p1'))
    expect(toPlainText(marked)).toBe(toPlainText(piece))
    expect(toMarkdown(marked)).toBe(toMarkdown(piece))
  })
})

/* ------------------------------------------------------------------------- *
 * Two Clocks (ADR 0015) — the SAME runtime proxy at two paces, side by side.
 * Nothing new is computed; the test's job is to prove exactly that.
 * ------------------------------------------------------------------------- */
describe('two clocks', () => {
  // Both halves stated: a SPOKEN format is a teleprompter surface measured in running
  // minutes, and the clocks key on the surface (ADR 0169). `FORMAT` is prose, so `read`
  // inherits the right surface already.
  const spoken: Format = {
    ...FORMAT,
    lengthUnit: 'run-min',
    tempoWpm: 150,
    editorSurface: 'teleprompter',
  }
  const read: Format = { ...FORMAT, lengthUnit: 'read-min', tempoWpm: 240 }
  const noTempo: Format = { ...FORMAT, lengthUnit: 'words', tempoWpm: undefined }

  function piece(): StudioDocument {
    const doc = createDocument(FORMAT, { now: NOW })
    const id = doc.sections[0]?.id ?? ''
    return updateSection(doc, id, { body: Array.from({ length: 600 }, () => 'word').join(' ') })
  }

  it('reads a SPOKEN format’s own tempo as the speaking clock', () => {
    expect(clockTempos(spoken)).toEqual({ readingWpm: READING_WPM, speakingWpm: 150 })
  })

  it('reads a READING format’s own tempo as the reading clock', () => {
    expect(clockTempos(read)).toEqual({ readingWpm: 240, speakingWpm: SPEAKING_WPM })
  })

  it('falls back to the core paces when the format names no tempo (or there is none)', () => {
    const both = { readingWpm: READING_WPM, speakingWpm: SPEAKING_WPM }
    expect(clockTempos(noTempo)).toEqual(both)
    expect(clockTempos(null)).toEqual(both)
    expect(clockTempos(undefined)).toEqual(both)
  })

  // THE FALLBACK ABOVE IS WHY `statesAPace` EXISTS (ADR 0215). `clockTempos` has to keep
  // returning a number for every caller, so a surface that SHOWS a reading figure needs
  // its own way to tell "counted at 240" from "given 240 because the Format said
  // nothing". That is the Format's own optional field, read once here rather than spelled
  // out again at each surface.
  it('says whether a Format states a pace at all, which the fallback cannot', () => {
    expect(statesAPace(spoken)).toBe(true)
    expect(statesAPace(read)).toBe(true)
    expect(statesAPace(noTempo)).toBe(false)
    // Absent or unresolved reads as stating none — the same "when in doubt, no" posture
    // `isSpokenSurface` takes, and the honest answer when there is no Format to ask.
    expect(statesAPace(null)).toBe(false)
    expect(statesAPace(undefined)).toBe(false)
  })

  it('computes NOTHING new — both numbers are documentRuntimeMinutes at the two paces', () => {
    const doc = piece()
    const clocks = documentTwoClocks(doc, spoken)
    expect(clocks.readingMinutes).toBe(documentRuntimeMinutes(doc, clocks.readingWpm))
    expect(clocks.speakingMinutes).toBe(documentRuntimeMinutes(doc, clocks.speakingWpm))
  })

  it('shows the slower pace as the longer time — the "reads short, plays long" read', () => {
    const clocks = documentTwoClocks(piece(), spoken)
    expect(clocks.speakingWpm).toBeLessThan(clocks.readingWpm)
    expect(clocks.speakingMinutes).toBeGreaterThan(clocks.readingMinutes)
  })

  it('labels both numbers plainly, side by side', () => {
    const text = formatTwoClocks(documentTwoClocks(piece(), spoken))
    expect(text).toMatch(/^Reading ≈ .+ · Speaking ≈ .+$/)
  })

  it('says what it counted, in the same breath (ADR 0004) — the honest clock (ADR 0042)', () => {
    // `spoken` carries no `tempoSource` of its own, so the sentence names the rung with
    // no citation appended — the citation clause is proven separately, below.
    const doc = piece()
    const note = twoClocksMethod(doc, spoken, documentTwoClocks(doc, spoken))
    expect(note).toBe(
      "Counted from your words: reading at 240 words a minute. Speaking at 150 words a minute — the Format's clock. No held silence is counted.",
    )
  })

  it('cites the Format’s own tempoSource when it has one (ADR 0042 §1)', () => {
    const cited: Format = { ...spoken, tempoSource: 'Some cited sentence.' }
    const doc = piece()
    const note = twoClocksMethod(doc, cited, documentTwoClocks(doc, cited))
    expect(note).toContain("the Format's clock. Some cited sentence.")
  })

  it('is zero on both clocks for an empty document', () => {
    const clocks = documentTwoClocks(createDocument(FORMAT, { now: NOW }), spoken)
    expect(clocks.readingMinutes).toBe(0)
    expect(clocks.speakingMinutes).toBe(0)
  })
})

/* ------------------------------------------------------------------------- *
 * The honest clock (ADR 0042). `speakingClockBasis` is the SPEAKING ladder as
 * far as document.ts can see it (writer beats Format; `targets.ts`'s
 * `paceBasis` adds the nearer TARGET rung on top). The Arabic caution gates
 * one sentence and changes NO arithmetic — asserted directly below.
 * ------------------------------------------------------------------------- */
describe('speakingClockBasis', () => {
  const spoken: Format = {
    ...FORMAT,
    lengthUnit: 'run-min',
    tempoWpm: 150,
    tempoSource: 'English source.',
    editorSurface: 'teleprompter',
  }
  const arabicDoc = (): StudioDocument => {
    const base = createDocument(FORMAT, { now: NOW })
    const id = base.sections[0]?.id ?? ''
    return updateSection(base, id, { body: 'السلام عليكم ورحمة الله وبركاته في هذا اليوم الجميل' })
  }
  const englishDoc = (): StudioDocument => {
    const base = createDocument(FORMAT, { now: NOW })
    const id = base.sections[0]?.id ?? ''
    return updateSection(base, id, { body: 'Hello there, this is an ordinary English script.' })
  }

  it('rung is "writer" when the writer set their own studio-wide pace — no caution, ever', () => {
    const basis = speakingClockBasis(arabicDoc(), spoken, { speakingWpm: 120 })
    expect(basis.rung).toBe('writer')
    expect(basis.wpm).toBe(120)
    expect(basis.caution).toBe(false)
    expect(basis.sentence).toContain('your pace')
  })

  it('rung is "format" with no caution for an English script at the Format clock', () => {
    const basis = speakingClockBasis(englishDoc(), spoken)
    expect(basis.rung).toBe('format')
    expect(basis.wpm).toBe(150)
    expect(basis.caution).toBe(false)
    expect(basis.sentence).toContain("the Format's clock")
    expect(basis.sentence).toContain('English source.')
  })

  it('gates the caution on all three facts together: predominantly Arabic, "format" rung, English-cited clock', () => {
    const basis = speakingClockBasis(arabicDoc(), spoken)
    expect(basis.rung).toBe('format')
    expect(basis.caution).toBe(true)
    expect(basis.sentence).toContain('an English pace')
    expect(basis.sentence).toContain(ARABIC_SPEAKING_BAND)
    expect(basis.sentence).toContain('set your own pace')
  })

  it('never cautions a reading Format — 150 (SPEAKING_WPM) is the English-cited figure, 240 is not', () => {
    const reading: Format = { ...FORMAT, lengthUnit: 'read-min', tempoWpm: 240 }
    const basis = speakingClockBasis(arabicDoc(), reading)
    // The speaking clock for a READING format falls back to the core SPEAKING_WPM
    // constant, which IS the English-cited figure — so the caution still gates here.
    // The reading figure itself (240) is never the one being cautioned about.
    expect(basis.wpm).toBe(SPEAKING_WPM)
    expect(basis.caution).toBe(true)
  })

  it('changes NO arithmetic — the caution only changes the sentence (ADR 0042 §2)', () => {
    const withCaution = documentTwoClocks(arabicDoc(), spoken)
    const withoutCaution = documentTwoClocks(englishDoc(), spoken)
    // Same Format, same pace ladder rung (both 'format', neither sets a pace) — the
    // ARITHMETIC (clockTempos' resolved wpm) is identical regardless of script.
    expect(withCaution.speakingWpm).toBe(withoutCaution.speakingWpm)
    expect(withCaution.readingWpm).toBe(withoutCaution.readingWpm)
    // Only the SENTENCE differs.
    expect(speakingClockBasis(arabicDoc(), spoken).caution).toBe(true)
    expect(speakingClockBasis(englishDoc(), spoken).caution).toBe(false)
  })

  it('documentIsPredominantlyArabic uses the >0.5 share, named PREDOMINANTLY_ARABIC_SHARE', () => {
    expect(PREDOMINANTLY_ARABIC_SHARE).toBe(0.5)
    expect(documentIsPredominantlyArabic(arabicDoc())).toBe(true)
    expect(documentIsPredominantlyArabic(englishDoc())).toBe(false)
    expect(documentIsPredominantlyArabic(createDocument(FORMAT, { now: NOW }))).toBe(false)
  })
})

describe('a Format slot that is offered but not seeded (`seed: false`)', () => {
  const WITH_SPONSOR: Format = {
    ...FORMAT,
    structureTemplate: [
      ...FORMAT.structureTemplate,
      { role: 'sponsor', label: 'Sponsor read', seed: false },
    ],
  }

  it('does not start a new document with one — most videos have no sponsor', () => {
    const doc = createDocument(WITH_SPONSOR, { now: NOW })
    expect(doc.sections.map((section) => section.role)).toEqual(['hook', 'body', 'cta'])
  })

  it('is still a role the writer can give a section they wrote themselves', () => {
    const doc = createDocument(WITH_SPONSOR, { now: NOW })
    const id = doc.sections[1]!.id
    expect(setSectionRole(doc, id, 'sponsor').sections[1]?.role).toBe('sponsor')
  })
})

describe('setSectionRole', () => {
  it('takes the role off by DELETING the key, not by storing an empty string', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const id = doc.sections[0]!.id
    const cleared = setSectionRole(doc, id, null)
    expect(cleared.sections[0]?.role).toBeUndefined()
    expect('role' in cleared.sections[0]!).toBe(false)
  })

  it('returns the SAME document on a no-op or an unknown section', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    expect(setSectionRole(doc, doc.sections[0]!.id, 'hook')).toBe(doc)
    expect(setSectionRole(doc, 'nope', 'sponsor')).toBe(doc)
    expect(setSectionRole(doc, doc.sections[0]!.id, '   ')).not.toBe(doc)
  })

  it('never mutates the document handed to it', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    setSectionRole(doc, doc.sections[0]!.id, 'sponsor')
    expect(doc.sections[0]?.role).toBe('hook')
  })
})

/**
 * The rung mark (ADR 0216) — who a block is written for, beside the role that says what
 * it is. It shares `setSectionRole`'s one implementation, so these tests are the same
 * four questions asked of the other field: the two marks cannot drift apart silently, and
 * if they ever do, one of these fails.
 */
describe('setSectionStage', () => {
  it('marks a section with a rung, and leaves its role alone', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const id = doc.sections[0]!.id
    const marked = setSectionStage(doc, id, 'problem-aware')
    expect(marked.sections[0]?.stage).toBe('problem-aware')
    expect(marked.sections[0]?.role).toBe('hook')
  })

  it('takes the mark off by DELETING the key, not by storing an empty string', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const id = doc.sections[0]!.id
    const cleared = setSectionStage(setSectionStage(doc, id, 'unaware'), id, null)
    expect(cleared.sections[0]?.stage).toBeUndefined()
    expect('stage' in cleared.sections[0]!).toBe(false)
  })

  it('is residue-free: marked and unmarked again is the document that never was', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const id = doc.sections[0]!.id
    const round = setSectionStage(setSectionStage(doc, id, 'most-aware'), id, null)
    expect(JSON.stringify(round)).toBe(JSON.stringify(doc))
  })

  it('returns the SAME document on a no-op or an unknown section', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const id = doc.sections[0]!.id
    const marked = setSectionStage(doc, id, 'unaware')
    expect(setSectionStage(marked, id, 'unaware')).toBe(marked)
    expect(setSectionStage(doc, 'nope', 'unaware')).toBe(doc)
    expect(setSectionStage(doc, id, null)).toBe(doc)
  })

  it('keeps a rung id it has never heard of — core learns no vocabulary', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const id = doc.sections[0]!.id
    expect(setSectionStage(doc, id, 'a-rung-from-a-later-build').sections[0]?.stage).toBe(
      'a-rung-from-a-later-build',
    )
  })

  it('never mutates the document handed to it', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    setSectionStage(doc, doc.sections[0]!.id, 'unaware')
    expect(doc.sections[0]?.stage).toBeUndefined()
  })
})

// A4 (ADR 0077) cut `updateMaterial`'s "quotation"/"rights" patch fields along with the
// Material's own two fields — the describe block that used to live here ('a material's
// retained quotation and rights note') tested exactly those two fields and has no
// re-pointed equivalent. ADR 0170 then retired P5's own six re-scoped facts the same
// way, so the block that tested THOSE has gone too; what stands in its place is the
// migration below, which proves the words a writer typed into them are not lost.

describe('a material’s sources (ADR 0170)', () => {
  const material = (over: Partial<MaterialItem> = {}): MaterialItem => ({
    id: 'm1',
    title: 'Report',
    sources: [],
    body: 'My note',
    ...over,
  })
  const withMaterial = (over: Partial<MaterialItem> = {}): StudioDocument => ({
    ...createDocument(FORMAT, { now: NOW }),
    materials: [material(over)],
  })
  const texts = (doc: StudioDocument): string[] =>
    (doc.materials?.[0]?.sources ?? []).map((source) => source.text)

  it('mints a blank source row with a stable, unique id and empty text', () => {
    const a = blankMaterialSource()
    const b = blankMaterialSource()
    expect(a.id).toBeTruthy()
    expect(a.id).not.toBe(b.id)
    expect(a.text).toBe('')
  })

  it('appends as many sources as the writer adds, in the order they were added', () => {
    let doc = withMaterial()
    doc = addMaterialSource(doc, 'm1', { id: 's1', text: 'IAEA, INSAG-7, 1992' })
    doc = addMaterialSource(doc, 'm1', { id: 's2', text: 'https://example.org/report' })
    doc = addMaterialSource(doc, 'm1', { id: 's3', text: 'Interview, 12 May' })
    expect(texts(doc)).toEqual([
      'IAEA, INSAG-7, 1992',
      'https://example.org/report',
      'Interview, 12 May',
    ])
  })

  it('no-ops (same ref) when the material is unknown', () => {
    const doc = withMaterial()
    expect(addMaterialSource(doc, 'nope', { id: 's1', text: 'x' })).toBe(doc)
    expect(updateMaterialSource(doc, 'nope', 's1', 'x')).toBe(doc)
    expect(removeMaterialSource(doc, 'nope', 's1')).toBe(doc)
    expect(moveMaterialSource(doc, 'nope', 's1', 1)).toBe(doc)
  })

  it('rewrites one row’s text and leaves its neighbours alone', () => {
    const doc = withMaterial({ sources: [{ id: 's1', text: 'a' }, { id: 's2', text: 'b' }] })
    expect(texts(updateMaterialSource(doc, 'm1', 's2', 'B'))).toEqual(['a', 'B'])
    expect(updateMaterialSource(doc, 'm1', 'nope', 'x')).toBe(doc)
  })

  it('removes one row by id, keeping the rest in order', () => {
    const doc = withMaterial({
      sources: [{ id: 's1', text: 'a' }, { id: 's2', text: 'b' }, { id: 's3', text: 'c' }],
    })
    expect(texts(removeMaterialSource(doc, 'm1', 's2'))).toEqual(['a', 'c'])
    expect(removeMaterialSource(doc, 'm1', 'nope')).toBe(doc)
  })

  it('moves a row up and down, and no-ops (same ref) at either end', () => {
    const doc = withMaterial({
      sources: [{ id: 's1', text: 'a' }, { id: 's2', text: 'b' }, { id: 's3', text: 'c' }],
    })
    expect(texts(moveMaterialSource(doc, 'm1', 's3', -1))).toEqual(['a', 'c', 'b'])
    expect(texts(moveMaterialSource(doc, 'm1', 's1', 1))).toEqual(['b', 'a', 'c'])
    expect(moveMaterialSource(doc, 'm1', 's1', -1)).toBe(doc)
    expect(moveMaterialSource(doc, 'm1', 's3', 1)).toBe(doc)
  })

  it('does not mutate the document it was handed', () => {
    const doc = withMaterial({ sources: [{ id: 's1', text: 'a' }] })
    addMaterialSource(doc, 'm1', { id: 's2', text: 'b' })
    removeMaterialSource(doc, 'm1', 's1')
    moveMaterialSource(doc, 'm1', 's1', 1)
    expect(texts(doc)).toEqual(['a'])
  })

  it('reads a damaged or absent sources array as none rather than throwing', () => {
    expect(sourcesOf({ id: 'm', title: '', body: '' } as unknown as MaterialItem)).toEqual([])
    expect(sourcesOf(material({ sources: undefined as unknown as [] }))).toEqual([])
  })

  it('lists only the source lines that hold something, trimmed and in order', () => {
    const item = material({
      sources: [
        { id: 's1', text: '  IAEA, 1992  ' },
        { id: 's2', text: '   ' },
        { id: 's3', text: 'Interview' },
      ],
    })
    expect(materialSourceTexts(item)).toEqual(['IAEA, 1992', 'Interview'])
  })

  it('reads a web address as the first place a material came from (ADR 0244 §2)', () => {
    const item = material({
      title: 'The report online',
      address: ' https://www.iaea.org/insag-7 ',
      sources: [{ id: 's1', text: 'IAEA, 1992' }],
    })
    expect(materialSourceTexts(item)).toEqual(['https://www.iaea.org/insag-7', 'IAEA, 1992'])
    expect(materialAttribution(item)).toBe('The report online — https://www.iaea.org/insag-7')
    expect(materialCredit(item)).toBe('The report online — https://www.iaea.org/insag-7; IAEA, 1992')
    expect(materialSourceTexts(material({ address: '' }))).toEqual([])
  })

  it('attributes to the FIRST source, and credits every one of them', () => {
    const item = material({
      title: 'INSAG-7',
      sources: [{ id: 's1', text: 'IAEA, 1992' }, { id: 's2', text: 'Interview, 12 May' }],
    })
    expect(materialAttribution(item)).toBe('INSAG-7 — IAEA, 1992')
    expect(materialCredit(item)).toBe('INSAG-7 — IAEA, 1992; Interview, 12 May')
  })

  it('falls back to whichever of title and source exists, and to nothing when neither does', () => {
    expect(materialAttribution(material({ title: 'Only a title' }))).toBe('Only a title')
    expect(materialAttribution(material({ title: '  ', sources: [{ id: 's1', text: 'Only a source' }] })))
      .toBe('Only a source')
    expect(materialAttribution(material({ title: '  ' }))).toBe('')
    expect(materialCredit(material({ title: '  ' }))).toBe('')
  })

  it('wraps each part of an attribution when an isolator is supplied', () => {
    const item = material({ title: 'تقرير', sources: [{ id: 's1', text: 'IAEA' }] })
    expect(materialAttribution(item, (text) => `[${text}]`)).toBe('[تقرير] — [IAEA]')
  })

  it('flattens whitespace inside a credit so a pasted citation still credits on one line', () => {
    const item = material({ title: 'A\n  report', sources: [{ id: 's1', text: 'IAEA,\n1992' }] })
    expect(materialCredit(item)).toBe('A report — IAEA, 1992')
  })
})

describe('migrateLegacyMaterials (ADR 0170)', () => {
  const legacyDoc = (materials: unknown[]): StudioDocument => ({
    ...createDocument(FORMAT, { now: NOW }),
    materials: materials as MaterialItem[],
  })

  it('folds the old single source line into the first row of the list', () => {
    const doc = migrateLegacyMaterials(
      legacyDoc([{ id: 'm1', title: 'Report', source: 'IAEA, 1992', body: 'B' }]),
    )
    const material = doc.materials![0]!
    expect(material.sources.map((source) => source.text)).toEqual(['IAEA, 1992'])
    expect(material.sources[0]!.id).toBeTruthy()
    expect('source' in material).toBe(false)
    expect(material.body).toBe('B')
  })

  it('carries every retired Sourcing and Rights fact into its own row, under its own label', () => {
    const doc = migrateLegacyMaterials(
      legacyDoc([
        {
          id: 'm1',
          title: 'Report',
          source: 'IAEA, 1992',
          acquisition: 'Gift of Jane Doe, 2026',
          accessLimits: 'Source has since deleted this',
          unknowns: 'Can’t confirm the original date',
          licenceSource: 'Purchased from Shutterstock, 2026',
          licenceNote: 'Web use only, no broadcast',
          expiresOn: '2026-09-01',
          body: 'B',
        },
      ]),
    )
    expect(doc.materials![0]!.sources.map((source) => source.text)).toEqual([
      'IAEA, 1992',
      'How you got this: Gift of Jane Doe, 2026',
      'Access limits: Source has since deleted this',
      'What you don’t know about this: Can’t confirm the original date',
      'Licence: Purchased from Shutterstock, 2026',
      'Restrictions: Web use only, no broadcast',
      'Expires: 2026-09-01',
    ])
    for (const key of ['acquisition', 'accessLimits', 'unknowns', 'licenceSource', 'licenceNote', 'expiresOn']) {
      expect(key in doc.materials![0]!).toBe(false)
    }
  })

  it('drops a blank legacy source rather than opening on an empty row', () => {
    const doc = migrateLegacyMaterials(legacyDoc([{ id: 'm1', title: 'T', source: '   ', body: 'B' }]))
    expect(doc.materials![0]!.sources).toEqual([])
  })

  it('is idempotent — running it again is a no-op (same ref)', () => {
    const once = migrateLegacyMaterials(
      legacyDoc([{ id: 'm1', title: 'T', source: 'S', body: 'B' }]),
    )
    expect(migrateLegacyMaterials(once)).toBe(once)
  })

  it('leaves a document already in the new shape untouched (same ref)', () => {
    const doc = legacyDoc([{ id: 'm1', title: 'T', sources: [{ id: 's1', text: 'S' }], body: 'B' }])
    expect(migrateLegacyMaterials(doc)).toBe(doc)
  })

  it('never invents a source for a material that recorded none', () => {
    const doc = migrateLegacyMaterials(legacyDoc([{ id: 'm1', title: 'T', body: 'B' }]))
    expect(doc.materials![0]!.sources).toEqual([])
  })

  it('folds an Arabic legacy source and a long Arabic body without touching the body', () => {
    const body = 'قبل '.repeat(2000)
    const doc = migrateLegacyMaterials(
      legacyDoc([{ id: 'm1', title: 'تقرير', source: 'الوكالة الدولية، ١٩٩٢', body }]),
    )
    expect(doc.materials![0]!.sources.map((source) => source.text)).toEqual(['الوكالة الدولية، ١٩٩٢'])
    expect(doc.materials![0]!.body).toBe(body)
  })
})
