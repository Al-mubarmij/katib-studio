import { describe, expect, it } from 'vitest'
import {
  createScreenNote,
  createShotRow,
  deleteScreenNote,
  deleteShotRow,
  duplicateDocument,
  editScreenNote,
  removeDeliverablesForSection,
  updateSection,
  withDeliverables,
  type StudioDocument,
} from './document'
import {
  addPronunciationTerm,
  deliverablesOf,
  isDeliverablesEmpty,
  quoteSourceLookup,
  removePronunciationTerm,
  screenNoteQuote,
  screenNoteQuoteStatement,
  screenNoteSource,
  screenNotesOfKind,
  setPronunciationField,
  setScreenNoteField,
  setScreenNoteQuoteFrom,
  setShortPlanField,
  setShotRowField,
  shortPlanFor,
  shortRows,
  shotListRows,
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

/* ---- ADR 0032 — the quote card's three labelled states (D6) ------------------ */

describe('a quote card chooses which of three texts it shows', () => {
  const CARD = {
    id: 'n1',
    kind: 'quote-card' as const,
    anchor: { id: 'a1', sectionId: 's1', start: 4, end: 11, quote: 'reactor', prefix: '', suffix: '', state: 'attached' as const },
    primary: 'Dyatlov',
    secondary: '',
    createdAt: NOW,
  }
  const LINK = {
    id: 'l1',
    material: { id: 'ma', materialId: 'm1', start: 0, end: 5, quote: 'x', prefix: '', suffix: '', state: 'attached' as const },
    manuscript: { id: 'mb', sectionId: 's1', start: 0, end: 20, quote: 'y', prefix: '', suffix: '', state: 'attached' as const },
    createdAt: NOW,
  }
  const SAID = 'The reactor was in a state no one had tested.'
  const source = (quotation: string) => () => ({ materialId: 'm1', title: 'INSAG-7', quotation })
  const none = () => null

  it('shows the script’s words by default, and stores nothing to say so', () => {
    const choice = screenNoteQuote(CARD, [LINK], source(SAID))
    expect(choice.chosen).toBe('script')
    expect(choice.showing).toBe('script')
    expect(choice.text).toBe('reactor')
    expect(CARD).not.toHaveProperty('quoteFrom')
  })

  it('offers both texts before the writer chooses', () => {
    const choice = screenNoteQuote(CARD, [LINK], source(SAID))
    expect(choice.scriptText).toBe('reactor')
    expect(choice.source).toEqual({ materialId: 'm1', materialTitle: 'INSAG-7', text: SAID })
    expect(choice.blocked).toBeUndefined()
  })

  it('shows the linked source’s Direct quotation once it is chosen', () => {
    const choice = screenNoteQuote({ ...CARD, quoteFrom: 'source' }, [LINK], source(SAID))
    expect(choice.showing).toBe('source')
    expect(choice.text).toBe(SAID)
    expect(screenNoteQuoteStatement(choice)).toBe(
      'Showing the source’s exact words, from INSAG-7.',
    )
  })

  it('disables the source with the reason when nothing is linked', () => {
    const choice = screenNoteQuote(CARD, [], none)
    expect(choice.source).toBeNull()
    expect(choice.blocked).toEqual({ reason: 'no-link' })
  })

  it('disables the source with a DIFFERENT reason when the link records no quotation', () => {
    const choice = screenNoteQuote(CARD, [LINK], source('   '))
    expect(choice.source).toBeNull()
    expect(choice.blocked).toEqual({
      reason: 'no-quotation',
      materialId: 'm1',
      materialTitle: 'INSAG-7',
    })
  })

  it('keeps the writer’s choice and says so when the source’s words go away', () => {
    const chosen = { ...CARD, quoteFrom: 'source' as const }
    const choice = screenNoteQuote(chosen, [], none)
    expect(choice.chosen).toBe('source')
    expect(choice.showing).toBe('script')
    expect(choice.text).toBe('reactor')
    expect(screenNoteQuoteStatement(choice)).toContain('the source link is gone')
  })

  it('reads the source LIVE, so correcting the Material corrects every card', () => {
    const chosen = { ...CARD, quoteFrom: 'source' as const }
    expect(screenNoteQuote(chosen, [LINK], source('first')).text).toBe('first')
    expect(screenNoteQuote(chosen, [LINK], source('corrected')).text).toBe('corrected')
  })

  it('typing IS the third state — it moves the card and keeps what was typed', () => {
    const record: Deliverables = { screenNotes: [CARD] }
    const next = setScreenNoteField(record, 'n1', 'quoteText', 'My own line')
    const note = next.screenNotes?.[0]
    expect(note?.quoteFrom).toBe('edited')
    expect(note?.quoteText).toBe('My own line')
    expect(screenNoteQuote(note!, [LINK], source(SAID)).text).toBe('My own line')
  })

  it('parks the writer’s words when another state is chosen, and gives them back', () => {
    let record: Deliverables = { screenNotes: [CARD] }
    record = setScreenNoteField(record, 'n1', 'quoteText', 'My own line')
    record = setScreenNoteQuoteFrom(record, 'n1', 'source')
    expect(record.screenNotes?.[0]?.quoteText).toBe('My own line')
    expect(screenNoteQuote(record.screenNotes![0]!, [LINK], source(SAID)).text).toBe(SAID)
    record = setScreenNoteQuoteFrom(record, 'n1', 'edited')
    expect(screenNoteQuote(record.screenNotes![0]!, [LINK], source(SAID)).text).toBe('My own line')
  })

  it('is residue-free: returning to the script’s words deletes the key', () => {
    let record: Deliverables = { screenNotes: [CARD] }
    record = setScreenNoteQuoteFrom(record, 'n1', 'source')
    record = setScreenNoteQuoteFrom(record, 'n1', 'script')
    expect(record.screenNotes?.[0]).not.toHaveProperty('quoteFrom')
    const blanked = setScreenNoteField(record, 'n1', 'quoteText', '')
    expect(blanked.screenNotes?.[0]).not.toHaveProperty('quoteText')
  })

  it('leaves a lower third alone — it has no second source its words could come from', () => {
    const third = { ...CARD, id: 'n2', kind: 'lower-third' as const }
    const record: Deliverables = { screenNotes: [third] }
    expect(setScreenNoteQuoteFrom(record, 'n2', 'source')).toBe(record)
  })

  it('reads a card saved before ADR 0032 as exactly what it was', () => {
    const before = { ...CARD, quoteFrom: 'nonsense', quoteText: 42 }
    const read = deliverablesOf({ deliverables: { screenNotes: [before] } })
    expect(read.screenNotes?.[0]).not.toHaveProperty('quoteFrom')
    expect(read.screenNotes?.[0]).not.toHaveProperty('quoteText')
    expect(screenNoteQuote(read.screenNotes![0]!, [LINK], source(SAID)).showing).toBe('script')
  })

  it('round-trips both keys through a read', () => {
    const stored = { ...CARD, quoteFrom: 'edited', quoteText: 'Mine' }
    const read = deliverablesOf({ deliverables: { screenNotes: [stored] } })
    expect(read.screenNotes?.[0]?.quoteFrom).toBe('edited')
    expect(read.screenNotes?.[0]?.quoteText).toBe('Mine')
  })

  it('names an untitled Material rather than printing its id', () => {
    const lookup = quoteSourceLookup([
      { id: 'm1', title: '   ', source: '', body: '', quotation: SAID },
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
