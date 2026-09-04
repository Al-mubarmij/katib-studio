import { describe, expect, it } from 'vitest'
import { emptyBrief, setBriefField } from './brief'
import { briefFromPassages, labelledPassages, type BriefImportField } from './briefImport'

/**
 * FILLING A BRIEF FROM A FILE (ADR 0182). Core holds no field names, so these fields
 * are declared here the way a pack declares them — which is also the proof that a
 * second project type needs no code.
 */
const FIELDS: BriefImportField[] = [
  { id: 'objective', label: 'What this copy must do', aliases: ['objective'] },
  { id: 'key-message', label: 'The one idea', aliases: ['key message', 'single-minded proposition'] },
  { id: 'audience', label: 'Who it’s for', aliases: ['audience', 'target audience'] },
  { id: 'tone-of-voice', label: 'Tone of voice' },
]

describe('a brief file’s passages', () => {
  it('reads a headed document’s sections as passages', () => {
    expect(labelledPassages([
      { title: 'Objective', body: 'Bookings.' },
      { title: 'Target audience', body: 'Parents of teenagers.' },
    ], FIELDS)).toEqual([
      { heading: 'Objective', text: 'Bookings.' },
      { heading: 'Target audience', text: 'Parents of teenagers.' },
    ])
  })

  it('reads the "Label: value" lines a plain-text brief is written with', () => {
    expect(labelledPassages([{ title: 'brief', body: 'Objective: Bookings\nTone of voice: Warm, plain' }], FIELDS)).toEqual([
      { heading: 'brief', text: '' },
      { heading: 'Objective', text: 'Bookings' },
      { heading: 'Tone of voice', text: 'Warm, plain' },
    ])
  })

  it('keeps a label’s following lines with it, and what came before under the section', () => {
    const passages = labelledPassages([{ title: 'From the client', body: 'Some preamble.\nAudience:\nParents.\nStill parents.' }], FIELDS)
    expect(passages).toEqual([
      { heading: 'From the client', text: 'Some preamble.' },
      { heading: 'Audience', text: 'Parents.\nStill parents.' },
    ])
  })

  it('splits only on a name a field answers to, so an ordinary sentence with a colon is left alone', () => {
    const passages = labelledPassages([{ title: 'Note', body: 'The rule is this: say it once.' }], FIELDS)
    expect(passages).toEqual([{ heading: 'Note', text: 'The rule is this: say it once.' }])
  })
})

describe('a brief filled from a file', () => {
  it('places a passage on the field whose name its heading matches', () => {
    const result = briefFromPassages([
      { heading: 'Objective', text: 'Bookings.' },
      { heading: 'Single-minded proposition', text: 'The one idea.' },
    ], FIELDS, emptyBrief())
    expect(result.brief.fields).toEqual({ objective: 'Bookings.', 'key-message': 'The one idea.' })
    expect(result.placed).toEqual([
      { fieldId: 'objective', heading: 'Objective' },
      { fieldId: 'key-message', heading: 'Single-minded proposition' },
    ])
    expect(result.unplaced).toEqual([])
  })

  it('matches through case, punctuation and the field’s own id', () => {
    const result = briefFromPassages([{ heading: 'TONE OF VOICE:', text: 'Warm.' }], FIELDS, emptyBrief())
    expect(result.brief.fields).toEqual({ 'tone-of-voice': 'Warm.' })
  })

  it('matches an Arabic heading through diacritics and tatweel', () => {
    // The studio's own normaliser (ADR 0163), not a second one: harakat and tatweel
    // fold away, so a heading a sender vocalised still lands on its field.
    const fields: BriefImportField[] = [{ id: 'audience', label: 'Who it’s for', aliases: ['الجمهور'] }]
    const result = briefFromPassages([{ heading: 'الجُمــهور', text: 'الآباء.' }], fields, emptyBrief())
    expect(result.brief.fields).toEqual({ audience: 'الآباء.' })
  })

  it('never overwrites a field the writer has already written', () => {
    const written = setBriefField(emptyBrief(), 'objective', 'What I already decided.')
    const result = briefFromPassages([{ heading: 'Objective', text: 'What the client sent.' }], FIELDS, written)
    expect(result.brief.fields.objective).toBe('What I already decided.')
    expect(result.unplaced).toEqual([
      { heading: 'Objective', text: 'What the client sent.', reason: 'field-already-written' },
    ])
  })

  it('places nothing by position, length or elimination — an unmatched heading stays unplaced', () => {
    // A client's Background section is not the writer's angle. Guessing here would put
    // words in the writer's brief that nobody wrote.
    const result = briefFromPassages([
      { heading: 'Background', text: 'The client opened in 2019.' },
      { heading: 'Budget', text: 'Not your problem.' },
    ], FIELDS, emptyBrief())
    expect(result.brief.fields).toEqual({})
    expect(result.unplaced.map((row) => [row.heading, row.reason])).toEqual([
      ['Background', 'no-matching-field'], ['Budget', 'no-matching-field'],
    ])
  })

  it('joins two passages that head the same field rather than dropping one', () => {
    const result = briefFromPassages([
      { heading: 'Audience', text: 'Parents.' },
      { heading: 'Target audience', text: 'And their teenagers.' },
    ], FIELDS, emptyBrief())
    expect(result.brief.fields.audience).toBe('Parents.\n\nAnd their teenagers.')
  })

  it('fills in the profile’s order, whatever order the sender wrote in', () => {
    const result = briefFromPassages([
      { heading: 'Tone of voice', text: 'Warm.' },
      { heading: 'Objective', text: 'Bookings.' },
    ], FIELDS, emptyBrief())
    expect(result.placed.map((row) => row.fieldId)).toEqual(['objective', 'tone-of-voice'])
  })

  it('ignores a heading with nothing under it', () => {
    const result = briefFromPassages([{ heading: 'Objective', text: '   ' }], FIELDS, emptyBrief())
    expect(result.brief.fields).toEqual({})
    expect(result.unplaced).toEqual([])
  })
})

/**
 * A CLOSED-CHOICE FIELD IS NOT A PLACE FOR A PASSAGE (ADR 0192, at the seam with
 * ADR 0182). Its stored value is an id from a settled list, so a paragraph of the
 * client's prose can never be one — matching it would store a value the form cannot
 * show and the writer would never see it again. It stays unplaced, which is the
 * module's own third rule.
 */
describe('a closed-choice field', () => {
  const WITH_CHOICE: BriefImportField[] = [
    ...FIELDS,
    { id: 'reader-awareness', label: 'What the reader already knows', shape: 'choice' },
  ]

  it('is never filled from a passage, however exactly the heading names it', () => {
    const result = briefFromPassages(
      [{ heading: 'Reader awareness', text: 'They have never heard of us.' }],
      WITH_CHOICE,
      emptyBrief(),
    )
    expect(result.placed).toEqual([])
    expect(result.brief.fields).toEqual({})
    expect(result.unplaced).toEqual([
      { heading: 'Reader awareness', text: 'They have never heard of us.', reason: 'no-matching-field' },
    ])
  })

  it('does not split a plain-text brief on its name either', () => {
    expect(
      labelledPassages([{ title: 'brief', body: 'Reader awareness: solution aware\nObjective: Bookings' }], WITH_CHOICE),
    ).toEqual([
      { heading: 'brief', text: 'Reader awareness: solution aware' },
      { heading: 'Objective', text: 'Bookings' },
    ])
  })

  it('leaves every written field on the same profile matching as before', () => {
    const result = briefFromPassages(
      [{ heading: 'Objective', text: 'Bookings.' }, { heading: 'Tone of voice', text: 'Warm.' }],
      WITH_CHOICE,
      emptyBrief(),
    )
    expect(result.placed.map((row) => row.fieldId)).toEqual(['objective', 'tone-of-voice'])
  })
})
