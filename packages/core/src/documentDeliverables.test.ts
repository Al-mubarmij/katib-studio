import { describe, expect, it } from 'vitest'
import {
  createScreenNote,
  deleteScreenNote,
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
  removePronunciationTerm,
  screenNoteSource,
  screenNotesOfKind,
  setPronunciationField,
  setShortPlanField,
  setShotRowField,
  shortRows,
  shotListRows,
  shotRowFor,
  type Deliverables,
} from './documentDeliverables'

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

  it('writing a shot row adds the key, and blanking it takes the key away again', () => {
    const before = doc()
    const withRow = edit(before, (d) => setShotRowField(d, 's1', 'visual', 'Archive of the control room'))
    expect(withRow.deliverables?.shots?.s1?.visual).toBe('Archive of the control room')

    const blanked = edit(withRow, (d) => setShotRowField(d, 's1', 'visual', ''))
    expect(blanked.deliverables).toBeUndefined()
  })

  it('returns the SAME document when nothing moved, so a caller can skip the write', () => {
    const document = doc()
    expect(edit(document, (d) => setShotRowField(d, 's1', 'visual', ''))).toBe(document)
  })

  it('a shot row exists for every section, including an empty one', () => {
    const rows = shotListRows(doc(), deliverablesOf(doc()))
    expect(rows).toHaveLength(2)
    expect(rows[0]).toMatchObject({ sectionId: 's1', ordinal: 1, sectionTitle: 'Hook' })
    expect(rows[1]?.ordinal).toBe(2)
  })

  it('an untitled section still shows in the list, named plainly', () => {
    const document = doc({ sections: [{ id: 's1', title: '', body: '' }] })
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

describe('a Cut takes the section’s deliverables with it', () => {
  it('removes the screen notes, shot row and short plan that belonged to it', () => {
    let document = createScreenNote(doc(), 's1', 4, 11, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    document = edit(document, (d) => setShotRowField(d, 's1', 'visual', 'Control room'))
    document = edit(document, (d) => setShotRowField(d, 's2', 'visual', 'Ten-hour delay caption'))

    const cut = removeDeliverablesForSection(document, 's1')
    const record = deliverablesOf(cut)
    expect(record.screenNotes).toBeUndefined()
    expect(record.shots?.s1).toBeUndefined()
    // s2 is untouched — a cut takes one section's rows, not the list.
    expect(record.shots?.s2?.visual).toBe('Ten-hour delay caption')
  })
})

describe('Duplicate copies the record and re-points every id', () => {
  it('remints owned ids and re-keys every section reference at the copy', () => {
    let source = createScreenNote(doc(), 's1', 4, 11, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    source = edit(source, (d) => setShotRowField(d, 's1', 'visual', 'Control room'))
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
    // Keyed by the COPY's own first section, not the source's.
    expect(Object.keys(record.shots ?? {})).toEqual(['copy-s1'])
    expect(shotRowFor(record, 'copy-s1').visual).toBe('Control room')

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
