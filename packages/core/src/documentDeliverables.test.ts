import { describe, expect, it } from 'vitest'
import {
  createDoNotTranslate,
  createPronunciationAnchor,
  createScreenNote,
  createShotRow,
  deleteDoNotTranslate,
  deleteScreenNote,
  deleteShotRow,
  detachPronunciationAnchor,
  duplicateDocument,
  editScreenNote,
  pullScreenNoteSourceQuote,
  removeDeliverablesForSection,
  setScreenNoteHoldSeconds,
  updateSection,
  withDeliverables,
  type StudioDocument,
} from './document'
import {
  addPronunciationTerm,
  deliverablesOf,
  doNotTranslateByParagraph,
  doNotTranslateForSection,
  isDeliverablesEmpty,
  pronunciationTermsForSection,
  quoteSourceLookup,
  removePronunciationTerm,
  restoreDeliverablesForSection,
  screenNoteSource,
  screenNoteSourcePull,
  screenNotesOfKind,
  setPronunciationField,
  setScreenNoteField,
  setScreenNoteHold,
  setShortPlanField,
  setShotRowField,
  setTeaserField,
  shortPlanFor,
  shortRows,
  shotListRows,
  sliceDeliverablesForSection,
  sourceMarksByParagraph,
  teaserPlanOf,
  type Deliverables,
} from './documentDeliverables'

/** Mark a passage as a shot row the way the provider does — a fresh id each call. */
let shotSeq = 0
function addShot(
  document: StudioDocument,
  sectionId: string,
  start: number,
  end: number,
): { document: StudioDocument; rowId: string } {
  shotSeq += 1
  const rowId = `shot-${shotSeq}`
  return {
    document: createShotRow(document, sectionId, start, end, {
      rowId,
      anchorId: `shot-a-${shotSeq}`,
      now: NOW,
    }),
    rowId,
  }
}

const NOW = '2026-08-16T00:00:00.000Z'

function doc(partial: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Why Chernobyl Exploded',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: 's1', role: 'hook', title: 'Hook', body: 'The reactor was already unstable.' },
      { id: 's2', title: 'Context', body: 'The test had been delayed for ten hours.' },
    ],
    createdAt: NOW,
    updatedAt: NOW,
    ...partial,
  }
}

/** Apply a record change to a document the way the provider's one door does. */
function edit(document: StudioDocument, change: (current: Deliverables) => Deliverables): StudioDocument {
  return withDeliverables(document, change(deliverablesOf(document)))
}

describe('the deliverables record is optional and residue-free', () => {
  it('a document that has never been opened in Deliverables carries no key', () => {
    const document = doc()
    expect(document.deliverables).toBeUndefined()
    expect(isDeliverablesEmpty(deliverablesOf(document))).toBe(true)
  })

  it('reads a damaged field as an empty record rather than throwing', () => {
    expect(deliverablesOf({ deliverables: 'nonsense' })).toEqual({})
    expect(deliverablesOf({ deliverables: { shots: 42, terms: 'no' } })).toEqual({})
    expect(deliverablesOf({})).toEqual({})
  })

  it('marking a passage adds a shot row over the words; removing it takes the key away', () => {
    const { document: withRow, rowId } = addShot(doc(), 's1', 0, 3) // "The"
    const record = deliverablesOf(withRow)
    expect(record.shots).toHaveLength(1)
    expect(record.shots?.[0]?.anchor.sectionId).toBe('s1')
    expect(record.shots?.[0]?.anchor.quote).toBe('The')

    const edited = edit(withRow, (d) => setShotRowField(d, rowId, 'visual', 'Archive of the control room'))
    expect(deliverablesOf(edited).shots?.[0]?.visual).toBe('Archive of the control room')

    // A blank-fielded row is KEPT (its anchor is the writer's mark); only REMOVING it clears the key.
    const removed = deleteShotRow(edited, rowId)
    expect(removed.deliverables).toBeUndefined()
  })

  it('returns the SAME record when the row id is unknown, so a caller can skip the write', () => {
    const document = doc()
    expect(edit(document, (d) => setShotRowField(d, 'nope', 'visual', 'x'))).toBe(document)
  })

  it('one row per marked passage, in script order — an unmarked section has none', () => {
    let document = doc()
    // Mark s2 FIRST to prove order comes from the script, not insertion.
    ;({ document } = addShot(document, 's2', 0, 3))
    ;({ document } = addShot(document, 's1', 4, 11)) // "reactor" (later in s1)
    ;({ document } = addShot(document, 's1', 0, 3)) // "The" (earlier in s1)
    const rows = shotListRows(document, deliverablesOf(document))
    // s1's two passages (earlier before later), then s2's — never one-per-section.
    expect(rows.map((r) => r.sectionId)).toEqual(['s1', 's1', 's2'])
    expect(rows.map((r) => r.passage)).toEqual(['The', 'reactor', 'The'])
    expect(rows.map((r) => r.ordinal)).toEqual([1, 2, 3])
    expect(rows[0]?.sectionTitle).toBe('Hook')
  })

  it('a marked passage in an untitled section is named plainly', () => {
    const base = doc({ sections: [{ id: 's1', title: '', body: 'Some words here.' }] })
    const { document } = addShot(base, 's1', 0, 4)
    expect(shotListRows(document, deliverablesOf(document))[0]?.sectionTitle).toBe('Untitled section')
  })
})

describe("a shot row's delivery mark (FR-U264, on the row per ADR 0058)", () => {
  it('sets through the one row-edit seam, and blanking it is residue-free', () => {
    const { document, rowId } = addShot(doc(), 's1', 0, 3)
    const marked = edit(document, (d) => setShotRowField(d, rowId, 'delivery', 'delivery.voice-over'))
    expect(deliverablesOf(marked).shots?.[0]?.delivery).toBe('delivery.voice-over')
    // Same record on a no-op, so a caller can skip the write (the house convention).
    const record = deliverablesOf(marked)
    expect(setShotRowField(record, rowId, 'delivery', 'delivery.voice-over')).toBe(record)
    // Residue-free: clearing deletes the key rather than storing '' (the `ipa` rule).
    const cleared = edit(marked, (d) => setShotRowField(d, rowId, 'delivery', ''))
    expect(deliverablesOf(cleared).shots?.[0]).not.toHaveProperty('delivery')
  })

  /** The exact shape a document stored between the ADR 0025 addendum and ADR 0058:
   *  anchored rows with no `delivery` of their own, plus the per-section map. */
  function legacyStored(): { stored: Record<string, unknown>; sectionOfRow: (i: number) => string } {
    let document = doc()
    ;({ document } = addShot(document, 's1', 0, 3))
    ;({ document } = addShot(document, 's2', 0, 3))
    const rows = deliverablesOf(document).shots ?? []
    return {
      stored: {
        shots: rows.map(({ delivery: _delivery, ...row }) => row),
        deliveries: { s1: 'delivery.voice-over' },
      },
      sectionOfRow: (i) => rows[i]?.anchor.sectionId ?? '',
    }
  }

  it("folds the old per-section map onto that section's rows at read — rows elsewhere untouched", () => {
    const { stored } = legacyStored()
    const record = deliverablesOf({ deliverables: stored })
    const bySection = new Map(record.shots?.map((row) => [row.anchor.sectionId, row]))
    // "This section performs as X" → its rows perform as X: the lossless interpretation.
    expect(bySection.get('s1')?.delivery).toBe('delivery.voice-over')
    expect(bySection.get('s2')).not.toHaveProperty('delivery')
    // The map itself never lands on the live record.
    expect(record).not.toHaveProperty('deliveries')
  })

  it('the reader is PURE: nothing on disk is rewritten by looking (ADR 0037’s pattern)', () => {
    const { stored } = legacyStored()
    const document = { ...doc(), deliverables: stored }
    const before = structuredClone(stored)
    deliverablesOf(document)
    // The stored field is the same object, byte for byte — the fold built a NEW record
    // and touched nothing. The old shape leaves disk only when the writer edits.
    expect(document.deliverables).toBe(stored)
    expect(stored).toEqual(before)
  })

  it("a row's own value wins over the old map's section value", () => {
    const { document, rowId } = addShot(doc(), 's1', 0, 3)
    const marked = edit(document, (d) => setShotRowField(d, rowId, 'delivery', 'delivery.interview'))
    const stored = {
      ...(marked.deliverables as Record<string, unknown>),
      deliveries: { s1: 'delivery.voice-over' },
    }
    expect(deliverablesOf({ deliverables: stored }).shots?.[0]?.delivery).toBe('delivery.interview')
  })

  it('travels inside a Cut slice and restores on the row — no separate delivery entry', () => {
    let document = doc()
    let rowId: string
    ;({ document, rowId } = addShot(document, 's1', 0, 3))
    document = edit(document, (d) => setShotRowField(d, rowId, 'delivery', 'delivery.voice-over'))
    const slice = sliceDeliverablesForSection(deliverablesOf(document), 's1')
    expect(slice.shots?.[0]?.delivery).toBe('delivery.voice-over')
    expect(slice).not.toHaveProperty('deliveries')
    const restored = restoreDeliverablesForSection({}, 's1', slice)
    expect(restored.shots?.[0]?.delivery).toBe('delivery.voice-over')
  })

  it('an old slice still carrying the per-section map restores folded onto its rows', () => {
    // The Cuts tray PERSISTS (localStorage), so a slice cut before ADR 0058 can arrive
    // in the old shape long after the code moved on. Same fold, same lossless read.
    let document = doc()
    ;({ document } = addShot(document, 's1', 0, 3))
    const bare = sliceDeliverablesForSection(deliverablesOf(document), 's1')
    const oldSlice = { ...bare, deliveries: { s1: 'delivery.off-camera' } } as Deliverables
    const restored = restoreDeliverablesForSection({}, 's1', oldSlice)
    expect(restored.shots?.[0]?.delivery).toBe('delivery.off-camera')
  })
})

describe('the pronunciation list', () => {
  it('adds, edits and removes rows, dropping the key when the last one goes', () => {
    let document = edit(doc(), (d) => addPronunciationTerm(d, 't1'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'term', 'Chernobyl'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'respelling', 'chur-NOH-bil'))
    expect(deliverablesOf(document).terms).toEqual([
      { id: 't1', term: 'Chernobyl', respelling: 'chur-NOH-bil' },
    ])

    document = edit(document, (d) => removePronunciationTerm(d, 't1'))
    expect(document.deliverables).toBeUndefined()
  })

  it('an emptied IPA loses its key rather than storing an empty string', () => {
    let document = edit(doc(), (d) => addPronunciationTerm(d, 't1'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'term', 'Pripyat'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'ipa', 'ˈprɪpjətʲ'))
    expect(deliverablesOf(document).terms?.[0]?.ipa).toBe('ˈprɪpjətʲ')

    document = edit(document, (d) => setPronunciationField(d, 't1', 'ipa', ''))
    expect(deliverablesOf(document).terms?.[0]).not.toHaveProperty('ipa')
  })

  it('round-trips a transliteration and drops it, residue-free, when emptied', () => {
    let document = edit(doc(), (d) => addPronunciationTerm(d, 't1'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'term', 'Chernobyl'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'transliteration', 'Chornobyl'))
    expect(deliverablesOf(document).terms?.[0]?.transliteration).toBe('Chornobyl')

    document = edit(document, (d) => setPronunciationField(d, 't1', 'transliteration', ''))
    expect(deliverablesOf(document).terms?.[0]).not.toHaveProperty('transliteration')
  })

  it('reads a stored transliteration tolerantly and keeps it apart from IPA and respelling', () => {
    let document = edit(doc(), (d) => addPronunciationTerm(d, 't1'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'term', 'Chernobyl'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'respelling', 'chur-NOH-bil'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'ipa', 'tʃɛrˈnɔbɪl'))
    document = edit(document, (d) => setPronunciationField(d, 't1', 'transliteration', 'Chornobyl'))
    expect(deliverablesOf(document).terms?.[0]).toEqual({
      id: 't1',
      term: 'Chernobyl',
      respelling: 'chur-NOH-bil',
      ipa: 'tʃɛrˈnɔbɪl',
      transliteration: 'Chornobyl',
    })
  })
})

describe('shorts read the marks the writer already made', () => {
  it('lists only sections marked for a short, in script order', () => {
    const document = doc({
      sections: [
        { id: 's1', title: 'Hook', body: 'One.' },
        { id: 's2', title: 'The 2 a.m. test', body: 'Two.', reel: true },
      ],
    })
    const rows = shortRows(document, deliverablesOf(document))
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ sectionId: 's2', ordinal: 2, sectionTitle: 'The 2 a.m. test' })
  })

  it('keeps a plan parked when its section is unmarked, rather than destroying it', () => {
    const marked = doc({ sections: [{ id: 's1', title: 'Hook', body: 'One.', reel: true }] })
    const planned = edit(marked, (d) => setShortPlanField(d, 's1', 'hook', 'It was already too late.'))
    const unmarked: StudioDocument = {
      ...planned,
      sections: [{ id: 's1', title: 'Hook', body: 'One.' }],
    }
    expect(shortRows(unmarked, deliverablesOf(unmarked))).toHaveLength(0)
    expect(deliverablesOf(unmarked).shorts?.s1?.hook).toBe('It was already too late.')
  })

  // ADR 0030: a short's own title and a text-only cover line join the hook and the
  // caption. Four plain strings, residue-free, on the same record — no new persistence.
  it('carries a short’s own title and cover line beside its hook and caption', () => {
    const marked = doc({ sections: [{ id: 's1', title: 'Hook', body: 'One.', reel: true }] })
    let document = edit(marked, (d) => setShortPlanField(d, 's1', 'title', 'The 2 a.m. test'))
    document = edit(document, (d) => setShortPlanField(d, 's1', 'coverLine', 'The clock on the wall.'))
    const plan = shortPlanFor(deliverablesOf(document), 's1')
    expect(plan).toEqual({
      title: 'The 2 a.m. test',
      hook: '',
      coverLine: 'The clock on the wall.',
      caption: '',
    })
    expect(shortRows(document, deliverablesOf(document))[0]?.plan.title).toBe('The 2 a.m. test')
  })

  it('a plan the writer has blanked leaves no key behind, whichever field it was', () => {
    const marked = doc({ sections: [{ id: 's1', title: 'Hook', body: 'One.', reel: true }] })
    const titled = edit(marked, (d) => setShortPlanField(d, 's1', 'title', 'A title'))
    expect(deliverablesOf(titled).shorts?.s1).toBeDefined()
    const blanked = edit(titled, (d) => setShortPlanField(d, 's1', 'title', ''))
    expect(deliverablesOf(blanked).shorts).toBeUndefined()
    // A record with only a cover line is still a record — it is not "empty" just
    // because the two older fields are the blank ones.
    const covered = edit(marked, (d) => setShortPlanField(d, 's1', 'coverLine', 'The clock.'))
    expect(deliverablesOf(covered).shorts?.s1?.coverLine).toBe('The clock.')
  })

  it('reads a plan written before the two new fields existed, with them simply unset', () => {
    // The exact shape an older build stored. `readDeliverables` must not drop it.
    const legacy = doc({
      sections: [{ id: 's1', title: 'Hook', body: 'One.', reel: true }],
      deliverables: { shorts: { s1: { hook: 'It was already too late.', caption: '#shorts' } } },
    } as unknown as Partial<StudioDocument>)
    expect(shortPlanFor(deliverablesOf(legacy), 's1')).toEqual({
      title: '',
      hook: 'It was already too late.',
      coverLine: '',
      caption: '#shorts',
    })
  })
})

describe('screen notes ride the shared anchor substrate', () => {
  function withNote(kind: 'lower-third' | 'quote-card' = 'lower-third'): StudioDocument {
    // "reactor" in section s1: "The reactor was already unstable."
    return createScreenNote(doc(), 's1', 4, 11, kind, {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
  }

  it('captures the exact quote from the script', () => {
    const note = deliverablesOf(withNote()).screenNotes?.[0]
    expect(note?.anchor.quote).toBe('reactor')
    expect(note?.anchor.state).toBe('attached')
    expect(note?.kind).toBe('lower-third')
  })

  it('refuses an unknown section, a collapsed range, and a duplicate id', () => {
    const base = doc()
    expect(createScreenNote(base, 'nope', 0, 3, 'lower-third', { noteId: 'n', anchorId: 'a', now: NOW })).toBe(base)
    expect(createScreenNote(base, 's1', 4, 4, 'lower-third', { noteId: 'n', anchorId: 'a', now: NOW })).toBe(base)

    const one = withNote()
    expect(createScreenNote(one, 's1', 12, 15, 'lower-third', { noteId: 'n1', anchorId: 'a2', now: NOW })).toBe(one)
  })

  it('follows the quote when the line around it is rewritten', () => {
    const moved = updateSection(withNote(), 's1', {
      body: 'By then the reactor was already unstable.',
    })
    const note = deliverablesOf(moved).screenNotes?.[0]
    expect(note?.anchor.state).toBe('attached')
    expect(note?.anchor.quote).toBe('reactor')
    expect(moved.sections[0]?.body.slice(note?.anchor.start, note?.anchor.end)).toBe('reactor')
  })

  it('detaches VISIBLY, keeping its quote, when the words it held are gone', () => {
    const gone = updateSection(withNote(), 's1', { body: 'Nothing of the sort was written here.' })
    const note = deliverablesOf(gone).screenNotes?.[0]
    expect(note?.anchor.state).toBe('detached')
    expect(note?.anchor.quote).toBe('reactor')
  })

  it('edits its two fields and removes cleanly', () => {
    let document = editScreenNote(withNote(), 'n1', 'primary', 'Anatoly Dyatlov')
    document = editScreenNote(document, 'n1', 'secondary', 'Deputy chief engineer')
    const note = deliverablesOf(document).screenNotes?.[0]
    expect(note?.primary).toBe('Anatoly Dyatlov')
    expect(note?.secondary).toBe('Deputy chief engineer')

    expect(deleteScreenNote(document, 'n1').deliverables).toBeUndefined()
  })

  it('separates the two kinds without separating their plumbing', () => {
    const document = createScreenNote(withNote('lower-third'), 's2', 4, 8, 'quote-card', {
      noteId: 'n2',
      anchorId: 'a2',
      now: NOW,
    })
    const record = deliverablesOf(document)
    expect(screenNotesOfKind(record, 'lower-third').map((n) => n.id)).toEqual(['n1'])
    expect(screenNotesOfKind(record, 'quote-card').map((n) => n.id)).toEqual(['n2'])
  })

  describe('the authored hold (ADR 0078)', () => {
    it('a fresh note carries NO hold — absent means "use the pack default", residue-free', () => {
      const note = deliverablesOf(withNote()).screenNotes?.[0]
      expect(note).not.toHaveProperty('holdSeconds')
    })

    it('setScreenNoteHold sets a positive hold and clears it back to absent', () => {
      let record: Deliverables = deliverablesOf(withNote())
      record = setScreenNoteHold(record, 'n1', 6)
      expect(record.screenNotes?.[0]?.holdSeconds).toBe(6)
      // null clears — the graphic returns to the pack default; the key is gone, not zeroed.
      record = setScreenNoteHold(record, 'n1', null)
      expect(record.screenNotes?.[0]).not.toHaveProperty('holdSeconds')
    })

    it('refuses a non-positive or non-finite hold, treating it as a clear', () => {
      let record: Deliverables = setScreenNoteHold(deliverablesOf(withNote()), 'n1', 5)
      record = setScreenNoteHold(record, 'n1', 0)
      expect(record.screenNotes?.[0]).not.toHaveProperty('holdSeconds')
      record = setScreenNoteHold(setScreenNoteHold(record, 'n1', 5), 'n1', Number.NaN)
      expect(record.screenNotes?.[0]).not.toHaveProperty('holdSeconds')
    })

    it('returns the same reference on a no-op, like every writer here', () => {
      const record = setScreenNoteHold(deliverablesOf(withNote()), 'n1', 5)
      expect(setScreenNoteHold(record, 'n1', 5)).toBe(record)
      expect(setScreenNoteHold(record, 'missing', 9)).toBe(record)
    })

    it('deliverablesOf reads a stored positive hold and drops a damaged one', () => {
      const good = deliverablesOf({ deliverables: { screenNotes: [
        { id: 'n', kind: 'lower-third', anchor: { id: 'a', sectionId: 's1', start: 0, end: 1, quote: 'T', state: 'attached' }, primary: '', secondary: '', holdSeconds: 4, createdAt: NOW },
      ] } })
      expect(good.screenNotes?.[0]?.holdSeconds).toBe(4)
      const bad = deliverablesOf({ deliverables: { screenNotes: [
        { id: 'n', kind: 'lower-third', anchor: { id: 'a', sectionId: 's1', start: 0, end: 1, quote: 'T', state: 'attached' }, primary: '', secondary: '', holdSeconds: -3, createdAt: NOW },
      ] } })
      expect(bad.screenNotes?.[0]).not.toHaveProperty('holdSeconds')
    })

    it('setScreenNoteHoldSeconds on a document is same-ref on a no-op', () => {
      const document = withNote()
      expect(setScreenNoteHoldSeconds(document, 'n1', null)).toBe(document) // already absent
      const held = setScreenNoteHoldSeconds(document, 'n1', 7)
      expect(deliverablesOf(held).screenNotes?.[0]?.holdSeconds).toBe(7)
    })

    it('the hold rides the lifecycle: reanchor, Cut slice/restore, and Duplicate re-mint', () => {
      const held = setScreenNoteHoldSeconds(withNote(), 'n1', 9)
      // Reanchor (a body rewrite around the anchored line) keeps the hold.
      const moved = updateSection(held, 's1', { body: 'By then the reactor was already unstable.' })
      expect(deliverablesOf(moved).screenNotes?.[0]?.holdSeconds).toBe(9)
      // Cut slice → restore carries the hold on the cloned note.
      const slice = sliceDeliverablesForSection(deliverablesOf(held), 's1')
      expect(slice.screenNotes?.[0]?.holdSeconds).toBe(9)
      const restored = restoreDeliverablesForSection({}, 's1', slice)
      expect(restored.screenNotes?.[0]?.holdSeconds).toBe(9)
      // Duplicate re-mints ids but carries the authored hold.
      let owned = 0
      let section = 0
      const copy = duplicateDocument(held, {
        id: 'doc-2',
        now: NOW,
        sectionId: () => `copy-s${(section += 1)}`,
        ownedId: () => `copy-o${(owned += 1)}`,
      })
      expect(deliverablesOf(copy).screenNotes?.[0]?.holdSeconds).toBe(9)
    })
  })
})

describe('a quote card names its source without claiming anything was checked', () => {
  const note = {
    id: 'n1',
    kind: 'quote-card' as const,
    anchor: { id: 'a1', sectionId: 's1', start: 4, end: 11, quote: 'reactor', prefix: '', suffix: '', state: 'attached' as const },
    primary: 'Dyatlov',
    secondary: '',
    createdAt: NOW,
  }
  const link = {
    id: 'l1',
    material: { id: 'ma', materialId: 'm1', start: 0, end: 5, quote: 'x', prefix: '', suffix: '', state: 'attached' as const },
    manuscript: { id: 'mb', sectionId: 's1', start: 0, end: 20, quote: 'y', prefix: '', suffix: '', state: 'attached' as const },
    createdAt: NOW,
  }

  it('reads the source from the exact link the script already records', () => {
    expect(screenNoteSource(note, [link], () => 'INSAG-7 — IAEA, 1992')).toEqual({
      text: 'INSAG-7 — IAEA, 1992',
      origin: 'linked',
    })
  })

  it("the writer's own line overrides the linked one", () => {
    expect(screenNoteSource({ ...note, secondary: 'My own note' }, [link], () => 'INSAG-7')).toEqual({
      text: 'My own note',
      origin: 'written',
    })
  })

  it('says plainly that there is nothing, rather than inventing one', () => {
    expect(screenNoteSource(note, [], () => '')).toEqual({ text: '', origin: 'none' })
  })

  it('ignores a link that does not overlap the quoted range', () => {
    const elsewhere = { ...link, manuscript: { ...link.manuscript, start: 40, end: 50 } }
    expect(screenNoteSource(note, [elsewhere], () => 'INSAG-7').origin).toBe('none')
  })
})

/* ---- the quote card's authored text and source pull (de-personalization #5) ---- */

describe('a quote card carries an outside voice the writer authors', () => {
  const CARD = {
    id: 'n1',
    kind: 'quote-card' as const,
    anchor: { id: 'a1', sectionId: 's1', start: 4, end: 11, quote: 'reactor', prefix: '', suffix: '', state: 'attached' as const },
    primary: 'Dyatlov',
    secondary: '',
    createdAt: NOW,
  }
  /** A4 (ADR 0077) re-points the pull at the passage LINK's own captured quote rather
   *  than a field on the Material — so the fixture varies the LINK's `material.quote`,
   *  not the Material itself. */
  const linkWithQuote = (quote: string) => ({
    id: 'l1',
    material: { id: 'ma', materialId: 'm1', start: 0, end: 5, quote, prefix: '', suffix: '', state: 'attached' as const },
    manuscript: { id: 'mb', sectionId: 's1', start: 0, end: 20, quote: 'y', prefix: '', suffix: '', state: 'attached' as const },
    createdAt: NOW,
  })
  const SAID = 'The reactor was in a state no one had tested.'
  const source = () => () => ({ materialId: 'm1', title: 'INSAG-7' })
  const none = () => null

  it('starts with no words — the anchor marks WHERE, not what the card says', () => {
    expect(CARD).not.toHaveProperty('quoteText')
  })

  it('offers the source pull when the linked passage has captured words', () => {
    expect(screenNoteSourcePull(CARD, [linkWithQuote(SAID)], source())).toEqual({
      status: 'available',
      link: linkWithQuote(SAID),
      materialId: 'm1',
      materialTitle: 'INSAG-7',
      quotation: SAID,
    })
  })

  it('says WHY it cannot pull — no passage is linked', () => {
    expect(screenNoteSourcePull(CARD, [], none)).toEqual({ status: 'no-link' })
  })

  it('says WHY it cannot pull — the linked passage captured no words', () => {
    expect(screenNoteSourcePull(CARD, [linkWithQuote('   ')], source())).toEqual({
      status: 'no-quotation',
      materialId: 'm1',
      materialTitle: 'INSAG-7',
    })
  })

  it('typing sets the card text, and blanking it is residue-free', () => {
    let record: Deliverables = { screenNotes: [CARD] }
    record = setScreenNoteField(record, 'n1', 'quoteText', 'My own line')
    expect(record.screenNotes?.[0]?.quoteText).toBe('My own line')
    record = setScreenNoteField(record, 'n1', 'quoteText', '')
    expect(record.screenNotes?.[0]).not.toHaveProperty('quoteText')
  })

  it('the pull COPIES the source words in — a one-time copy, not a live link', () => {
    const document = doc({
      materials: [{ id: 'm1', title: 'INSAG-7', sources: [{ id: 's1', text: 'IAEA, 1992' }], body: '' }],
      passageLinks: [linkWithQuote(SAID)],
      deliverables: { screenNotes: [CARD] },
    })
    const pulled = pullScreenNoteSourceQuote(document, 'n1')
    expect(deliverablesOf(pulled).screenNotes?.[0]?.quoteText).toBe(SAID)
    // A copy: the stored words no longer depend on the link, so a later change to what
    // it captured does not change the card (the whole reason the owner chose copy over
    // a live link).
    const corrected = {
      ...pulled,
      passageLinks: [linkWithQuote('corrected')],
    }
    expect(deliverablesOf(corrected).screenNotes?.[0]?.quoteText).toBe(SAID)
  })

  it('the pull is a no-op with nothing to pull, and returns the same document', () => {
    const document = doc({ passageLinks: [], deliverables: { screenNotes: [CARD] } })
    expect(pullScreenNoteSourceQuote(document, 'n1')).toBe(document)
  })

  it('leaves a lower third alone — a pull is quote-card-only', () => {
    const third = { ...CARD, id: 'n2', kind: 'lower-third' as const }
    const document = doc({
      passageLinks: [linkWithQuote(SAID)],
      materials: [{ id: 'm1', title: 'INSAG-7', sources: [], body: '' }],
      deliverables: { screenNotes: [third] },
    })
    expect(pullScreenNoteSourceQuote(document, 'n2')).toBe(document)
  })

  it('folds a card saved under ADR 0032 forward: the old chooser key is dropped', () => {
    // A card that merely SHOWED the script's or the source's words had authored none, so
    // it reads as an empty card; only a writer's typed words carry forward.
    const shownSource = { ...CARD, quoteFrom: 'source', quoteText: 42 }
    const readShown = deliverablesOf({ deliverables: { screenNotes: [shownSource] } })
    expect(readShown.screenNotes?.[0]).not.toHaveProperty('quoteFrom')
    expect(readShown.screenNotes?.[0]).not.toHaveProperty('quoteText')

    const authored = { ...CARD, quoteFrom: 'edited', quoteText: 'Mine' }
    const readAuthored = deliverablesOf({ deliverables: { screenNotes: [authored] } })
    expect(readAuthored.screenNotes?.[0]).not.toHaveProperty('quoteFrom')
    expect(readAuthored.screenNotes?.[0]?.quoteText).toBe('Mine')
  })

  it('names an untitled Material rather than printing its id', () => {
    const lookup = quoteSourceLookup([
      { id: 'm1', title: '   ', sources: [], body: '' },
    ])
    expect(lookup('m1')?.title).toBe('Untitled material')
    expect(lookup('gone')).toBeNull()
  })
})

describe('a Cut takes the section’s deliverables with it', () => {
  it('removes the screen notes, shot row and short plan that belonged to it', () => {
    let document = createScreenNote(doc(), 's1', 4, 11, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    let s1Row: string
    let s2Row: string
    ;({ document, rowId: s1Row } = addShot(document, 's1', 0, 3))
    ;({ document, rowId: s2Row } = addShot(document, 's2', 0, 3))
    document = edit(document, (d) => setShotRowField(d, s1Row, 'visual', 'Control room'))
    document = edit(document, (d) => setShotRowField(d, s2Row, 'visual', 'Ten-hour delay caption'))

    const cut = removeDeliverablesForSection(document, 's1')
    const record = deliverablesOf(cut)
    expect(record.screenNotes).toBeUndefined()
    // s1's shot rows go with the section; s2's is untouched — a cut takes one section's rows.
    expect(record.shots?.some((r) => r.anchor.sectionId === 's1')).toBe(false)
    expect(record.shots?.find((r) => r.anchor.sectionId === 's2')?.visual).toBe('Ten-hour delay caption')
  })
})

describe('Duplicate copies the record and re-points every id', () => {
  it('remints owned ids and re-keys every section reference at the copy', () => {
    let source = createScreenNote(doc(), 's1', 4, 11, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    let shotRowId: string
    ;({ document: source, rowId: shotRowId } = addShot(source, 's1', 0, 3))
    source = edit(source, (d) => setShotRowField(d, shotRowId, 'visual', 'Control room'))
    source = edit(source, (d) => setShotRowField(d, shotRowId, 'delivery', 'delivery.voice-over'))
    source = edit(source, (d) => addPronunciationTerm(d, 't1'))
    source = edit(source, (d) => setPronunciationField(d, 't1', 'term', 'Pripyat'))

    let owned = 0
    let section = 0
    const copy = duplicateDocument(source, {
      now: NOW,
      id: 'doc-2',
      sectionId: () => `copy-s${(section += 1)}`,
      ownedId: () => `copy-o${(owned += 1)}`,
    })

    const record = deliverablesOf(copy)
    // The shot row is re-anchored to the COPY's own first section, and its ids reminted.
    const shot = record.shots?.[0]
    expect(shot?.anchor.sectionId).toBe('copy-s1')
    expect(shot?.id).not.toBe(shotRowId)
    expect(shot?.visual).toBe('Control room')
    // The row's own delivery travels in the clone (ADR 0058) — no map to re-key.
    expect(shot?.delivery).toBe('delivery.voice-over')

    const note = record.screenNotes?.[0]
    expect(note?.anchor.sectionId).toBe('copy-s1')
    expect(note?.id).not.toBe('n1')
    expect(note?.anchor.id).not.toBe('a1')
    expect(note?.anchor.quote).toBe('reactor')

    expect(record.terms?.[0]?.id).not.toBe('t1')
    expect(record.terms?.[0]?.term).toBe('Pripyat')

    // The source is untouched.
    expect(deliverablesOf(source).screenNotes?.[0]?.anchor.sectionId).toBe('s1')
  })

  it('a document with no deliverables copies with none — no key is invented', () => {
    const copy = duplicateDocument(doc(), { now: NOW, id: 'doc-2', sectionId: () => 'x' })
    expect(copy.deliverables).toBeUndefined()
  })
})

/* ---- do-not-translate, the fifth anchored kind (LEX-037, ADR 0072) --------------- */

describe('do-not-translate marks ride the same anchor substrate as shot rows', () => {
  /** Mark "reactor" in s1 as do-not-translate — "The reactor was already unstable." */
  function withMark(sectionId = 's1', start = 4, end = 11): StudioDocument {
    return createDoNotTranslate(doc(), sectionId, start, end, {
      markId: 'd1',
      anchorId: 'da1',
      now: NOW,
    })
  }

  it('captures the exact phrase from the script, attached, with no fields', () => {
    const mark = deliverablesOf(withMark()).doNotTranslate?.[0]
    expect(mark?.anchor.quote).toBe('reactor')
    expect(mark?.anchor.state).toBe('attached')
    expect(mark?.anchor.sectionId).toBe('s1')
    expect(mark?.createdAt).toBe(NOW)
    // A mark carries only its anchor — nothing hand-typed, so nothing to be residue.
    expect(Object.keys(mark ?? {}).sort()).toEqual(['anchor', 'createdAt', 'id'])
  })

  it('refuses an unknown section, a collapsed range, and a duplicate id', () => {
    const base = doc()
    expect(createDoNotTranslate(base, 'nope', 0, 3, { markId: 'd', anchorId: 'a', now: NOW })).toBe(base)
    expect(createDoNotTranslate(base, 's1', 4, 4, { markId: 'd', anchorId: 'a', now: NOW })).toBe(base)
    const one = withMark()
    // Same mark id refused; same anchor id refused.
    expect(createDoNotTranslate(one, 's1', 0, 3, { markId: 'd1', anchorId: 'da2', now: NOW })).toBe(one)
    expect(createDoNotTranslate(one, 's1', 0, 3, { markId: 'd2', anchorId: 'da1', now: NOW })).toBe(one)
  })

  it('follows the phrase when the line around it is rewritten', () => {
    const moved = updateSection(withMark(), 's1', { body: 'By then the reactor was already unstable.' })
    const mark = deliverablesOf(moved).doNotTranslate?.[0]
    expect(mark?.anchor.state).toBe('attached')
    expect(mark?.anchor.quote).toBe('reactor')
    expect(moved.sections[0]?.body.slice(mark?.anchor.start, mark?.anchor.end)).toBe('reactor')
  })

  it('detaches VISIBLY, keeping its phrase, when the words it held are gone', () => {
    const gone = updateSection(withMark(), 's1', { body: 'Nothing of the sort was written here.' })
    const mark = deliverablesOf(gone).doNotTranslate?.[0]
    expect(mark?.anchor.state).toBe('detached')
    expect(mark?.anchor.quote).toBe('reactor')
  })

  it('lists the section’s marks, and removing the last one takes the key away', () => {
    let document = withMark()
    document = createDoNotTranslate(document, 's1', 0, 3, { markId: 'd2', anchorId: 'da2', now: NOW }) // "The"
    expect(doNotTranslateForSection(deliverablesOf(document), 's1')).toHaveLength(2)
    document = deleteDoNotTranslate(document, 'd2')
    expect(doNotTranslateForSection(deliverablesOf(document), 's1')).toHaveLength(1)
    document = deleteDoNotTranslate(document, 'd1')
    expect(document.deliverables).toBeUndefined()
  })

  it('reads a damaged do-not-translate field as no marks rather than throwing', () => {
    expect(deliverablesOf({ deliverables: { doNotTranslate: 42 } })).toEqual({})
    expect(deliverablesOf({ deliverables: { doNotTranslate: [{ id: 'x' }] } })).toEqual({})
  })
})

describe('a Cut takes a section’s do-not-translate marks, all-or-nothing on restore', () => {
  it('cuts one section’s marks and leaves another’s; restores them whole', () => {
    let document = createDoNotTranslate(doc(), 's1', 4, 11, { markId: 'd1', anchorId: 'da1', now: NOW })
    document = createDoNotTranslate(document, 's2', 0, 3, { markId: 'd2', anchorId: 'da2', now: NOW })

    const slice = sliceDeliverablesForSection(deliverablesOf(document), 's1')
    expect(slice.doNotTranslate).toHaveLength(1)

    const cut = removeDeliverablesForSection(document, 's1')
    const afterCut = deliverablesOf(cut)
    expect(afterCut.doNotTranslate?.some((m) => m.anchor.sectionId === 's1')).toBe(false)
    expect(afterCut.doNotTranslate?.some((m) => m.anchor.sectionId === 's2')).toBe(true)

    const restored = restoreDeliverablesForSection(afterCut, 's1', slice)
    expect(restored.doNotTranslate?.map((m) => m.id).sort()).toEqual(['d1', 'd2'])
  })

  it('refuses the restore rather than half-applying when an id already exists', () => {
    const slice: Deliverables = {
      doNotTranslate: [
        { id: 'd1', anchor: { id: 'da1', sectionId: 's1', start: 4, end: 11, quote: 'reactor', prefix: '', suffix: '', state: 'attached' }, createdAt: NOW },
      ],
    }
    const existing: Deliverables = {
      doNotTranslate: [
        { id: 'd1', anchor: { id: 'daX', sectionId: 's1', start: 0, end: 3, quote: 'The', prefix: '', suffix: '', state: 'attached' }, createdAt: NOW },
      ],
    }
    // A clashing mark id makes the whole restore a no-op (the shot-row/screen-note rule).
    expect(restoreDeliverablesForSection(existing, 's1', slice)).toBe(existing)
  })
})

describe('Duplicate re-mints a do-not-translate mark’s ids and re-points its section', () => {
  it('remints owned ids, re-keys the section, keeps the phrase; source untouched', () => {
    const source = createDoNotTranslate(doc(), 's1', 4, 11, { markId: 'd1', anchorId: 'da1', now: NOW })
    let owned = 0
    let section = 0
    const copy = duplicateDocument(source, {
      now: NOW,
      id: 'doc-2',
      sectionId: () => `copy-s${(section += 1)}`,
      ownedId: () => `copy-o${(owned += 1)}`,
    })
    const mark = deliverablesOf(copy).doNotTranslate?.[0]
    expect(mark?.anchor.sectionId).toBe('copy-s1')
    expect(mark?.id).not.toBe('d1')
    expect(mark?.anchor.id).not.toBe('da1')
    expect(mark?.anchor.quote).toBe('reactor')
    // The source keeps its own identity.
    expect(deliverablesOf(source).doNotTranslate?.[0]?.id).toBe('d1')
  })
})

describe('doNotTranslateByParagraph lists a section’s kept-as-is phrases per paragraph', () => {
  // "The reactor was already unstable." then a blank line then "The test was delayed."
  const body = 'The reactor was already unstable.\n\nThe test was delayed.'
  function marked(): StudioDocument {
    const base = doc({ sections: [{ id: 's1', title: 'Hook', body }] })
    // "reactor" (paragraph 0) and "test" (paragraph 1).
    let d = createDoNotTranslate(base, 's1', 4, 11, { markId: 'd1', anchorId: 'da1', now: NOW })
    d = createDoNotTranslate(d, 's1', body.indexOf('test'), body.indexOf('test') + 4, {
      markId: 'd2', anchorId: 'da2', now: NOW,
    })
    return d
  }

  it('maps each attached mark onto the paragraph its anchor overlaps, in split order', () => {
    const doc0 = marked()
    const section = doc0.sections[0]!
    const byPara = doNotTranslateByParagraph(section, deliverablesOf(doc0).doNotTranslate ?? [])
    expect(byPara).toHaveLength(2)
    expect(byPara[0]?.map((p) => p.text)).toEqual(['reactor'])
    expect(byPara[1]?.map((p) => p.text)).toEqual(['test'])
    expect(byPara[0]?.[0]?.id).toBe('d1')
  })

  it('drops a detached mark — its paragraph is no longer known', () => {
    const rewritten = updateSection(marked(), 's1', { body: 'Everything here is different now.\n\nStill different.' })
    const section = rewritten.sections[0]!
    const byPara = doNotTranslateByParagraph(section, deliverablesOf(rewritten).doNotTranslate ?? [])
    expect(byPara.flat()).toEqual([])
  })
})

/* ---- marks survive translation, read-only (LEX-038) ------------------------------ */

describe('sourceMarksByParagraph maps a section’s already-anchored records onto its paragraphs', () => {
  // "First paragraph, with a mark." then a blank line then "Second paragraph, with none."
  // — the SAME blank-line split `TranslationSectionRows`' own `splitBody` uses, so
  // paragraph 0 is the first sentence and paragraph 1 is the second.
  const section = { body: 'First paragraph, with a mark.\n\nSecond paragraph, with none.' }

  const comment = {
    id: 'c1',
    anchor: {
      id: 'ca1', sectionId: 's1', start: 6, end: 15,
      quote: 'paragraph', prefix: '', suffix: '', state: 'attached' as const,
    },
    body: 'Check this name.',
    state: 'open' as const,
    createdAt: NOW,
    updatedAt: NOW,
  }

  it('a mark on paragraph 1 shows on paragraph 1, and not on paragraph 2', () => {
    const result = sourceMarksByParagraph(section, [comment], [], [], [])
    expect(result).toHaveLength(2)
    expect(result[0]).toEqual([{ kind: 'comment', id: 'c1' }])
    expect(result[1]).toEqual([])
  })

  it('a section with no marks shows no locators — every paragraph reads empty', () => {
    expect(sourceMarksByParagraph(section, [], [], [], [])).toEqual([[], []])
  })

  it('counts every anchored kind that touches the same paragraph, source-side only', () => {
    const link = {
      id: 'l1',
      material: {
        id: 'ma', materialId: 'm1', start: 0, end: 5,
        quote: 'x', prefix: '', suffix: '', state: 'attached' as const,
      },
      manuscript: {
        id: 'lb', sectionId: 's1', start: 0, end: 5,
        quote: 'First', prefix: '', suffix: '', state: 'attached' as const,
      },
      createdAt: NOW,
    }
    const note = {
      id: 'n1',
      kind: 'lower-third' as const,
      anchor: {
        id: 'na1', sectionId: 's1', start: 0, end: 5,
        quote: 'First', prefix: '', suffix: '', state: 'attached' as const,
      },
      primary: '',
      secondary: '',
      createdAt: NOW,
    }
    const shot = {
      id: 'r1',
      anchor: {
        id: 'ra1', sectionId: 's1', start: 0, end: 5,
        quote: 'First', prefix: '', suffix: '', state: 'attached' as const,
      },
      visual: '', footageType: '', source: '', notes: '',
      createdAt: NOW,
    }
    const result = sourceMarksByParagraph(section, [comment], [link], [note], [shot])
    // Paragraph 0 carries the shot/note/link (offset 0-5) AND the comment (offset 6-15,
    // still inside paragraph 0's own 0-30 range); paragraph 1 carries none of them.
    expect(result[0]).toEqual([
      { kind: 'comment', id: 'c1' },
      { kind: 'sourceLink', id: 'l1' },
      { kind: 'screenNote', id: 'n1' },
      { kind: 'shotRow', id: 'r1' },
    ])
    expect(result[1]).toEqual([])
  })

  it('excludes a detached anchor — its position is no longer known, so it names no paragraph', () => {
    const detached = { ...comment, anchor: { ...comment.anchor, state: 'detached' as const } }
    expect(sourceMarksByParagraph(section, [detached], [], [], [])).toEqual([[], []])
  })

  it('a blank section still returns one (empty) paragraph, never throws', () => {
    expect(sourceMarksByParagraph({ body: '' }, [comment], [], [], [])).toEqual([[]])
  })
})

describe('a pronunciation term can be anchored to its first mention (ADR 0073)', () => {
  /** Anchor "reactor" in s1 — "The reactor was already unstable." */
  function withAnchor(sectionId = 's1', start = 4, end = 11): StudioDocument {
    return createPronunciationAnchor(doc(), sectionId, start, end, {
      termId: 't1',
      anchorId: 'ta1',
      now: NOW,
    })
  }

  it('creates a NEW term pre-filled with the selected word, anchored and attached', () => {
    const term = deliverablesOf(withAnchor()).terms?.[0]
    expect(term?.term).toBe('reactor')
    expect(term?.respelling).toBe('') // the writer's to add
    expect(term?.anchor?.quote).toBe('reactor')
    expect(term?.anchor?.state).toBe('attached')
    expect(term?.anchor?.sectionId).toBe('s1')
    expect(term?.id).toBe('t1')
    expect(term?.anchor?.id).toBe('ta1')
  })

  it('is UNIVERSAL — it captures on a plain document with no translations node at all', () => {
    // The gate is "a script exists", never a translations deliverable (unlike do-not-
    // translate). The core capture has no gating of its own; a plain doc anchors fine.
    expect(deliverablesOf(withAnchor()).terms?.[0]?.anchor?.state).toBe('attached')
  })

  it('refuses an unknown section, a collapsed range, a bad timestamp, and clashing ids', () => {
    const base = doc()
    expect(createPronunciationAnchor(base, 'nope', 0, 3, { termId: 't', anchorId: 'a', now: NOW })).toBe(base)
    expect(createPronunciationAnchor(base, 's1', 4, 4, { termId: 't', anchorId: 'a', now: NOW })).toBe(base)
    expect(createPronunciationAnchor(base, 's1', 0, 3, { termId: 't', anchorId: 'a', now: 'not-iso' })).toBe(base)
    const one = withAnchor()
    expect(createPronunciationAnchor(one, 's1', 0, 3, { termId: 't1', anchorId: 'ta2', now: NOW })).toBe(one)
    expect(createPronunciationAnchor(one, 's1', 0, 3, { termId: 't2', anchorId: 'ta1', now: NOW })).toBe(one)
  })

  it('follows the word when the line around it is rewritten', () => {
    const moved = updateSection(withAnchor(), 's1', { body: 'By then the reactor was already unstable.' })
    const term = deliverablesOf(moved).terms?.[0]
    expect(term?.anchor?.state).toBe('attached')
    expect(moved.sections[0]?.body.slice(term?.anchor?.start, term?.anchor?.end)).toBe('reactor')
  })

  it('detaches VISIBLY but KEEPS the term and its content when the word is rewritten', () => {
    // The term has real content that outlives its anchor — unlike a do-not-translate mark.
    let d = withAnchor()
    d = edit(d, (del) => setPronunciationField(del, 't1', 'respelling', 'ree-AK-tor'))
    d = edit(d, (del) => setPronunciationField(del, 't1', 'variant', 'US'))
    const gone = updateSection(d, 's1', { body: 'Nothing of the sort was written here.' })
    const term = deliverablesOf(gone).terms?.[0]
    expect(term).toBeDefined()
    expect(term?.anchor?.state).toBe('detached')
    expect(term?.respelling).toBe('ree-AK-tor')
    expect(term?.variant).toBe('US')
  })

  it('can drop the anchor while keeping the term (detachPronunciationAnchor)', () => {
    let d = withAnchor()
    d = edit(d, (del) => setPronunciationField(del, 't1', 'respelling', 'ree-AK-tor'))
    d = detachPronunciationAnchor(d, 't1')
    const term = deliverablesOf(d).terms?.[0]
    expect(term?.anchor).toBeUndefined()
    expect(term?.respelling).toBe('ree-AK-tor')
    expect(pronunciationTermsForSection(deliverablesOf(d), 's1')).toHaveLength(0)
  })

  it('the variant field is residue-free and reads a damaged anchor as an unanchored term', () => {
    let d = withAnchor()
    d = edit(d, (del) => setPronunciationField(del, 't1', 'variant', 'British'))
    expect(deliverablesOf(d).terms?.[0]?.variant).toBe('British')
    d = edit(d, (del) => setPronunciationField(del, 't1', 'variant', '   '))
    expect('variant' in (deliverablesOf(d).terms?.[0] ?? {})).toBe(false)
    // A damaged anchor never stops the document opening — it reads as an unanchored term.
    const damaged = deliverablesOf({ deliverables: { terms: [{ id: 'x', term: 'A', respelling: 'ay', anchor: 42 }] } })
    expect(damaged.terms?.[0]?.term).toBe('A')
    expect(damaged.terms?.[0]?.anchor).toBeUndefined()
  })
})

describe('a Cut takes a section’s ANCHORED pronunciation terms, all-or-nothing on restore (ADR 0073)', () => {
  it('cuts the section’s anchored term, leaves an unanchored one, restores it whole', () => {
    let document = createPronunciationAnchor(doc(), 's1', 4, 11, { termId: 't1', anchorId: 'ta1', now: NOW })
    // A standing, unanchored term — document-wide, must NEVER travel with a cut.
    document = edit(document, (d) => addPronunciationTerm(d, 'free'))
    document = edit(document, (d) => setPronunciationField(d, 'free', 'term', 'Chernobyl'))

    const slice = sliceDeliverablesForSection(deliverablesOf(document), 's1')
    expect(slice.terms?.map((t) => t.id)).toEqual(['t1'])

    const cut = removeDeliverablesForSection(document, 's1')
    const afterCut = deliverablesOf(cut)
    expect(afterCut.terms?.map((t) => t.id)).toEqual(['free']) // only the unanchored one stays

    const restored = restoreDeliverablesForSection(afterCut, 's1', slice)
    expect(restored.terms?.map((t) => t.id).sort()).toEqual(['free', 't1'])
    expect(restored.terms?.find((t) => t.id === 't1')?.anchor?.quote).toBe('reactor')
  })

  it('refuses the restore rather than half-applying when an anchor id already exists', () => {
    const slice: Deliverables = {
      terms: [
        { id: 't1', term: 'reactor', respelling: '', anchor: { id: 'ta1', sectionId: 's1', start: 4, end: 11, quote: 'reactor', prefix: '', suffix: '', state: 'attached' } },
      ],
    }
    const existing: Deliverables = {
      terms: [
        { id: 'other', term: 'The', respelling: '', anchor: { id: 'ta1', sectionId: 's1', start: 0, end: 3, quote: 'The', prefix: '', suffix: '', state: 'attached' } },
      ],
    }
    expect(restoreDeliverablesForSection(existing, 's1', slice)).toBe(existing)
  })
})

describe('Duplicate re-mints an anchored pronunciation term’s ids and re-points its section (ADR 0073)', () => {
  it('remints term id, anchor id, re-keys the section, keeps the word; source untouched', () => {
    const source = createPronunciationAnchor(doc(), 's1', 4, 11, { termId: 't1', anchorId: 'ta1', now: NOW })
    let owned = 0
    let section = 0
    const copy = duplicateDocument(source, {
      now: NOW,
      id: 'doc-2',
      sectionId: () => `copy-s${(section += 1)}`,
      ownedId: () => `copy-o${(owned += 1)}`,
    })
    const term = deliverablesOf(copy).terms?.[0]
    expect(term?.anchor?.sectionId).toBe('copy-s1')
    expect(term?.id).not.toBe('t1')
    expect(term?.anchor?.id).not.toBe('ta1')
    expect(term?.anchor?.quote).toBe('reactor')
    // The source keeps its own identity.
    expect(deliverablesOf(source).terms?.[0]?.id).toBe('t1')
    expect(deliverablesOf(source).terms?.[0]?.anchor?.id).toBe('ta1')
  })

  it('remints an unanchored term’s id without inventing an anchor', () => {
    let base = edit(doc(), (d) => addPronunciationTerm(d, 'free'))
    base = edit(base, (d) => setPronunciationField(d, 'free', 'term', 'Chernobyl'))
    let owned = 0
    let section = 0
    const copy = duplicateDocument(base, {
      now: NOW,
      id: 'doc-2',
      sectionId: () => `copy-s${(section += 1)}`,
      ownedId: () => `copy-o${(owned += 1)}`,
    })
    const term = deliverablesOf(copy).terms?.[0]
    expect(term?.id).not.toBe('free')
    expect(term?.anchor).toBeUndefined()
  })
})

/* ---- typed at the boundary: one funnel, every family (ADR 0245) ------------------ */

describe('typed at an anchor\'s edge, through updateSection (ADR 0245)', () => {
  /** The three families stacked over "reactor" in s1 (4..11). */
  function stacked() {
    let document = createScreenNote(doc(), 's1', 4, 11, 'lower-third', { noteId: 'n1', anchorId: 'a1', now: NOW })
    document = addShot(document, 's1', 4, 11).document
    return createDoNotTranslate(document, 's1', 4, 11, { markId: 'd1', anchorId: 'da1', now: NOW })
  }
  const anchorsOf = (document: StudioDocument) => {
    const record = deliverablesOf(document)
    return [record.screenNotes?.[0]?.anchor, record.shots?.[0]?.anchor, record.doNotTranslate?.[0]?.anchor]
  }

  it('a screen note, a shot row and a do-not-translate mark all keep text typed at their end outside', () => {
    // "s" typed at the end of "reactor". The rule lives in the ONE reanchor step
    // `updateSection` runs for every family, so all three come back on "reactor" alone.
    // (ADR 0139 grew all three over the letter; this test pinned that and is inverted.)
    const typed = updateSection(stacked(), 's1', { body: 'The reactors was already unstable.' })
    for (const anchor of anchorsOf(typed)) {
      expect(anchor).toMatchObject({ start: 4, end: 11, quote: 'reactor', state: 'attached' })
    }
  })

  it('the same three keep Enter and a paste at their end outside, and a word typed before them — English and Arabic', () => {
    const entered = updateSection(stacked(), 's1', { body: 'The reactor\n\n was already unstable.' })
    for (const anchor of anchorsOf(entered)) {
      expect(anchor).toMatchObject({ start: 4, end: 11, quote: 'reactor', state: 'attached' })
    }
    const pasted = updateSection(stacked(), 's1', { body: 'The reactor core itself was already unstable.' })
    for (const anchor of anchorsOf(pasted)) {
      expect(anchor).toMatchObject({ start: 4, end: 11, quote: 'reactor', state: 'attached' })
    }
    const before = updateSection(stacked(), 's1', { body: 'The old reactor was already unstable.' })
    for (const anchor of anchorsOf(before)) {
      expect(anchor).toMatchObject({ start: 8, end: 15, quote: 'reactor', state: 'attached' })
    }

    // Arabic: the three over "المفاعل" (0..7) in its own section.
    const arabicBody = 'المفاعل كان يعمل'
    let arabic = updateSection(doc(), 's1', { body: arabicBody })
    arabic = createScreenNote(arabic, 's1', 0, 7, 'lower-third', { noteId: 'n1', anchorId: 'a1', now: NOW })
    arabic = addShot(arabic, 's1', 0, 7).document
    arabic = createDoNotTranslate(arabic, 's1', 0, 7, { markId: 'd1', anchorId: 'da1', now: NOW })
    const arabicTyped = updateSection(arabic, 's1', { body: 'المفاعلات كان يعمل' })
    for (const anchor of anchorsOf(arabicTyped)) {
      expect(anchor).toMatchObject({ start: 0, end: 7, quote: 'المفاعل', state: 'attached' })
    }
    const arabicEntered = updateSection(arabic, 's1', { body: 'المفاعل\n\n كان يعمل' })
    for (const anchor of anchorsOf(arabicEntered)) {
      expect(anchor).toMatchObject({ start: 0, end: 7, quote: 'المفاعل', state: 'attached' })
    }
  })

  it('a pronunciation first-mention anchor keeps text typed at its edge outside, and detaches on a changed word', () => {
    const document = createPronunciationAnchor(doc(), 's1', 4, 11, { termId: 't1', anchorId: 'ta1', now: NOW })
    expect(deliverablesOf(document).terms?.[0]?.anchor).toBeDefined()
    const typed = updateSection(document, 's1', { body: 'The reactors was already unstable.' })
    expect(deliverablesOf(typed).terms?.[0]?.anchor).toMatchObject({
      start: 4, end: 11, quote: 'reactor', state: 'attached',
    })
    // Its narrower rule stands (ADR 0073): an edit inside the one word detaches it.
    const changed = updateSection(document, 's1', { body: 'The reaxctor was already unstable.' })
    expect(deliverablesOf(changed).terms?.[0]?.anchor).toMatchObject({ quote: 'reactor', state: 'detached' })
  })

  it('a pronunciation anchor on a section\'s first word stays attached while a letter is typed at its end — English and Arabic', () => {
    // It used to detach: the re-match had no context before the word, and the letter broke
    // the context after it.
    const english = createPronunciationAnchor(updateSection(doc(), 's1', { body: 'Katib is here.' }), 's1', 0, 5, {
      termId: 't1', anchorId: 'ta1', now: NOW,
    })
    const englishTyped = updateSection(english, 's1', { body: "Katib's is here." })
    expect(deliverablesOf(englishTyped).terms?.[0]?.anchor).toMatchObject({
      start: 0, end: 5, quote: 'Katib', state: 'attached',
    })
    const arabic = createPronunciationAnchor(updateSection(doc(), 's1', { body: 'كاتب هنا' }), 's1', 0, 4, {
      termId: 't1', anchorId: 'ta1', now: NOW,
    })
    const arabicTyped = updateSection(arabic, 's1', { body: 'كاتبة هنا' })
    expect(deliverablesOf(arabicTyped).terms?.[0]?.anchor).toMatchObject({
      start: 0, end: 4, quote: 'كاتب', state: 'attached',
    })
  })
})

/* ---- the teaser post (ADR 0144) --------------------------------------------- */

describe('the teaser post is one record about the whole episode', () => {
  it('reads blank on a document nobody has written one on, and stores no key', () => {
    const document = doc()
    expect(teaserPlanOf(deliverablesOf(document))).toEqual({ picture: '', caption: '' })
    expect(document.deliverables).toBeUndefined()
    expect(isDeliverablesEmpty(deliverablesOf(document))).toBe(true)
  })

  it('holds the picture SLOT in words and the caption, and nothing else', () => {
    const written = edit(doc(), (record) =>
      setTeaserField(setTeaserField(record, 'picture', 'The control room still'), 'caption', 'Friday, 7pm.'),
    )
    expect(teaserPlanOf(deliverablesOf(written))).toEqual({
      picture: 'The control room still',
      caption: 'Friday, 7pm.',
    })
    // ONE record for the whole document — never keyed by section, the way shorts are.
    expect(Array.isArray(deliverablesOf(written).teaser)).toBe(false)
  })

  it('is residue-free: blanking both halves deletes the key rather than storing blanks', () => {
    const written = edit(doc(), (record) => setTeaserField(record, 'caption', 'Friday.'))
    expect(deliverablesOf(written).teaser).toBeDefined()
    const cleared = edit(written, (record) => setTeaserField(record, 'caption', ''))
    expect(deliverablesOf(cleared).teaser).toBeUndefined()
    expect(cleared.deliverables).toBeUndefined()
  })

  it('returns the SAME record on a no-op, so a caller can skip the write', () => {
    const record = deliverablesOf(edit(doc(), (r) => setTeaserField(r, 'caption', 'Friday.')))
    expect(setTeaserField(record, 'caption', 'Friday.')).toBe(record)
  })

  it('reads a damaged or half-written field as far as it can, never throwing', () => {
    expect(deliverablesOf({ deliverables: { teaser: 'Friday.' } }).teaser).toBeUndefined()
    expect(deliverablesOf({ deliverables: { teaser: { caption: 7 } } }).teaser).toBeUndefined()
    expect(deliverablesOf({ deliverables: { teaser: { caption: 'Friday.' } } }).teaser).toEqual({
      picture: '',
      caption: 'Friday.',
    })
  })

  it('survives a Duplicate — it owns no id, so the copy carries the same words', () => {
    const written = edit(doc(), (record) =>
      setTeaserField(setTeaserField(record, 'picture', 'A still'), 'caption', 'حلقة جديدة الجمعة'),
    )
    let seq = 0
    const copy = duplicateDocument(written, {
      id: 'doc-2',
      now: NOW,
      sectionId: () => `copy-s${(seq += 1)}`,
    })
    expect(teaserPlanOf(deliverablesOf(copy))).toEqual({
      picture: 'A still',
      caption: 'حلقة جديدة الجمعة',
    })
  })

  it('does not follow a section into the Cut tray — it belongs to the whole document', () => {
    const written = edit(doc(), (record) => setTeaserField(record, 'caption', 'Friday.'))
    const slice = sliceDeliverablesForSection(deliverablesOf(written), 's1')
    expect(slice.teaser).toBeUndefined()
    // And removing that section leaves the teaser exactly where it was.
    const without = removeDeliverablesForSection(written, 's1')
    expect(deliverablesOf(without).teaser).toEqual({ picture: '', caption: 'Friday.' })
  })
})
