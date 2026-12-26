import { describe, expect, it } from 'vitest'
import {
  briefOf,
  createProject,
  documentPlayableRuntimeMinutes,
  emptyBrief,
  isBriefEmpty,
  parseKtb,
  serializeKtb,
  projectBriefOf,
  promoteShortToDocument,
  promotedShortSectionIds,
  publishDocumentFolderNames,
  readBackConfirmation,
  readBackConfirmationOf,
  readBackConfirmedOn,
  resolveProjectBrief,
  sectionPlayableRuntimeMinutes,
  setBriefField,
  withProjectBrief,
  withReadBackConfirmation,
  PROJECT_READ_BACK_KEY,
  type Format,
  type KtbBundle,
  type Project,
  type ShortPlan,
  type StudioDocument,
} from './index'

/**
 * Formats as local fixtures, because core imports no pack (ADR 0002). They carry only
 * what these tests read: the id, the label, and the structure template whose FIRST slot
 * a promoted hook takes.
 */
const LONG_VIDEO_FORMAT: Format = {
  id: 'format.long-video',
  family: 'long-video',
  label: 'Video script',
  lengthUnit: 'run-min',
  tempoWpm: 150,
  editorSurface: 'teleprompter',
  structureTemplate: [{ role: 'hook', label: 'Hook' }],
  timelineLanes: ['sections'],
  previewLenses: [],
  shipPresets: [],
  deliverableSetIds: [],
  repurposeTargets: [],
  methodTags: [],
}

const SHORT_VIDEO_FORMAT: Format = {
  id: 'format.short-video',
  family: 'short-video',
  label: 'Short',
  lengthUnit: 'sec',
  tempoWpm: 150,
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'cold-open', label: 'Cold open' },
    { role: 'turn', label: 'Turn' },
  ],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  deliverableSetIds: [],
  repurposeTargets: [],
  methodTags: [],
}

/**
 * N8 — ONE JOB, MANY DOCUMENTS (ADR 0037), building out D1's ADR 0029.
 *
 * The heart of this file is the MIGRATION, exactly as the phase promised: an existing
 * single-script project must read forward losslessly and look unchanged. Every rule
 * below is stated as "what a project written by the shipped build does now", never as
 * "what a project this phase wrote does".
 */

const NOW = '2026-08-18T09:00:00.000Z'

function project(over: Partial<Project> = {}): Project {
  return { ...createProject({ id: 'p1', now: NOW, title: 'Why Chernobyl Exploded' }), ...over }
}

function script(over: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'd1',
    title: 'Script',
    formatId: 'format.long-video',
    status: 'draft',
    projectId: 'p1',
    sections: [{ id: 's1', title: 'Hook', body: 'Reactor four ran a safety test.' }],
    createdAt: NOW,
    updatedAt: NOW,
    ...over,
  }
}

function bundle(job: Project, documents: StudioDocument[]): KtbBundle {
  return {
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: 'test',
    project: job,
    documents,
    materials: [],
    versions: {},
  }
}

const PLAN: ShortPlan = {
  title: 'The test that failed',
  hook: 'They turned the safety system off.',
  coverLine: 'Reactor four, 1:23 a.m.',
  caption: 'What actually happened at Chernobyl. #shorts',
}

/* ---- §1  The brief re-homes to the PROJECT ---------------------------------- */

describe('the brief belongs to the JOB (ADR 0037 §1)', () => {
  it('reads forward from a document written before the move, and writes nothing', () => {
    const older = script({ brief: { fields: { 'key-message': 'Nuclear power is boring.' } } })
    const job = project()
    expect(projectBriefOf(job)).toBeNull()
    expect(resolveProjectBrief(job, [older]).fields).toEqual({
      'key-message': 'Nuclear power is boring.',
    })
    // Reading is not writing: the project record is returned untouched, so a project
    // whose Brief is only looked at is byte-identical on disk (ADR 0023's rule).
    expect(job.metadata).toBeUndefined()
  })

  it('prefers the project’s OWN record once it has one', () => {
    const older = script({ brief: { fields: { 'key-message': 'the old one' } } })
    const job = withProjectBrief(project(), setBriefField(emptyBrief(), 'key-message', 'the new one'))
    expect(resolveProjectBrief(job, [older]).fields['key-message']).toBe('the new one')
  })

  it('keeps a CLEARED brief cleared — an emptied record is not "never written"', () => {
    // The difference is load-bearing: if clearing deleted the key, the next read would
    // fall back to the document and the brief the writer just cleared would come back.
    const older = script({ brief: { fields: { 'key-message': 'the old one' } } })
    const written = withProjectBrief(project(), setBriefField(emptyBrief(), 'angle', 'A way in'))
    const cleared = withProjectBrief(written, emptyBrief())
    expect(projectBriefOf(cleared)?.fields).toEqual({})
    expect(isBriefEmpty(resolveProjectBrief(cleared, [older]))).toBe(true)
  })

  it('never writes a record for a project that has none and is handed an empty brief', () => {
    const job = project()
    expect(withProjectBrief(job, emptyBrief())).toBe(job)
  })

  it('returns the SAME project on a no-op write, so a caller can skip the save', () => {
    const brief = setBriefField(emptyBrief(), 'angle', 'A way in')
    const job = withProjectBrief(project(), brief)
    expect(withProjectBrief(job, { fields: { angle: 'A way in' } })).toBe(job)
  })

  it('resolves deterministically from the FIRST briefed document, in project order', () => {
    const job = project({ documentIds: ['d1', 'd2'] })
    const first = script({ id: 'd1', brief: { fields: { angle: 'first' } } })
    const second = script({ id: 'd2', brief: { fields: { angle: 'second' } } })
    expect(resolveProjectBrief(job, [first, second]).fields['angle']).toBe('first')
  })

  it('is a job with a blank brief, never a job with no brief, when nothing is written', () => {
    expect(isBriefEmpty(resolveProjectBrief(project(), [script()]))).toBe(true)
  })

  it('survives a `.ktb` round trip on the project record itself', () => {
    const brief = setBriefField(emptyBrief(), 'key-message', 'الفكرة الواحدة')
    const job = withProjectBrief(project(), brief)
    const read = parseKtb(serializeKtb(bundle(job, [script()])))
    expect(projectBriefOf(read.project)?.fields['key-message']).toBe('الفكرة الواحدة')
  })
})

/* ---- §2  The read-back's confirmed mark (ADR 0226) -------------------------- */

describe('the read-back is marked confirmed, with the date (ADR 0226)', () => {
  const READ_BACK = 'You want more people booking the clinic, not more people knowing it.'
  const MARKED = new Date(2026, 8, 11)

  it('dates the mark by the writer’s own calendar day, not by UTC', () => {
    // 21:30 on the 11th in a zone ahead of UTC is still the 11th to the writer, and a
    // mark that read "12" off their own screen would be wrong in the one way a dated
    // fact cannot afford. `readBackConfirmation` takes the clock so this is testable.
    const evening = new Date(2026, 8, 11, 21, 30)
    expect(readBackConfirmation(READ_BACK, evening).on).toBe('2026-09-11')
    expect(readBackConfirmation(`  ${READ_BACK}  `, evening).text).toBe(READ_BACK)
    expect(readBackConfirmation(READ_BACK, new Date(2026, 0, 5)).on).toBe('2026-01-05')
  })

  it('gives the date back for the words it was given for', () => {
    const job = withReadBackConfirmation(project(), readBackConfirmation(READ_BACK, MARKED))
    expect(readBackConfirmedOn(job, READ_BACK)).toBe('2026-09-11')
    // A trailing newline is not a disagreement; a rewritten sentence is.
    expect(readBackConfirmedOn(job, `${READ_BACK}\n`)).toBe('2026-09-11')
    expect(readBackConfirmedOn(job, `${READ_BACK} And fast.`)).toBeNull()
  })

  it('stops standing the moment the words move, and stands again if they come back', () => {
    // The whole reason the mark carries its text: a date alone would sit there claiming
    // a client agreed to a paragraph they never read. ⌘Z restores the words, and with
    // them the mark, because the mark was never about the keystroke.
    const job = withReadBackConfirmation(project(), readBackConfirmation(READ_BACK, MARKED))
    expect(readBackConfirmedOn(job, 'Rewritten.')).toBeNull()
    expect(readBackConfirmedOn(job, READ_BACK)).toBe('2026-09-11')
    // An empty read-back is never confirmed, whatever is stored: nothing to agree to.
    expect(readBackConfirmedOn(job, '   ')).toBeNull()
  })

  it('reads a project with no mark, and a damaged one, as no mark rather than throwing', () => {
    expect(readBackConfirmationOf(project())).toBeNull()
    expect(readBackConfirmationOf({ metadata: { [PROJECT_READ_BACK_KEY]: 'yes' } })).toBeNull()
    expect(readBackConfirmationOf({ metadata: { [PROJECT_READ_BACK_KEY]: null } })).toBeNull()
    // Half a mark is no mark: a date with no words cannot say what was agreed, and
    // words with no date cannot say when.
    expect(
      readBackConfirmationOf({ metadata: { [PROJECT_READ_BACK_KEY]: { on: '2026-09-11' } } }),
    ).toBeNull()
    expect(
      readBackConfirmationOf({ metadata: { [PROJECT_READ_BACK_KEY]: { text: READ_BACK } } }),
    ).toBeNull()
    expect(
      readBackConfirmationOf({ metadata: { [PROJECT_READ_BACK_KEY]: { on: '  ', text: READ_BACK } } }),
    ).toBeNull()
  })

  it('takes the mark off with null, and leaves every other project fact alone', () => {
    const briefed = withProjectBrief(project(), setBriefField(emptyBrief(), 'read-back', READ_BACK))
    const marked = withReadBackConfirmation(briefed, readBackConfirmation(READ_BACK, MARKED))
    const cleared = withReadBackConfirmation(marked, null)
    expect(readBackConfirmationOf(cleared)).toBeNull()
    expect(projectBriefOf(cleared)?.fields['read-back']).toBe(READ_BACK)
    // Removing a mark that was never there writes nothing at all.
    const untouched = project()
    expect(withReadBackConfirmation(untouched, null)).toBe(untouched)
  })

  it('returns the SAME project on a no-op write, and never stamps `updatedAt`', () => {
    const job = withReadBackConfirmation(project(), readBackConfirmation(READ_BACK, MARKED))
    expect(withReadBackConfirmation(job, { on: '2026-09-11', text: READ_BACK })).toBe(job)
    expect(job.updatedAt).toBe(project().updatedAt)
  })

  it('survives a `.ktb` round trip beside the brief it belongs to', () => {
    const job = withReadBackConfirmation(
      withProjectBrief(project(), setBriefField(emptyBrief(), 'read-back', READ_BACK)),
      readBackConfirmation(READ_BACK, MARKED),
    )
    const read = parseKtb(serializeKtb(bundle(job, [script()])))
    expect(readBackConfirmedOn(read.project, READ_BACK)).toBe('2026-09-11')
  })
})

/* ---- §3  Hand off: which documents ------------------------------------------ */

describe('a document’s folder inside the archive (ADR 0037 §3)', () => {
  it('names each folder after its document', () => {
    expect(publishDocumentFolderNames(['Script', 'The test that failed'])).toEqual([
      'script',
      'the-test-that-failed',
    ])
  })

  it('names a title the slug cannot survive after its POSITION, never "project"', () => {
    // The walkthrough's own finding: an Arabic document landed in a folder called
    // `project`, inside the project folder, reading as though it were the project.
    expect(publishDocumentFolderNames(['Script', 'الاختبار الذي فشل'])).toEqual([
      'script',
      'الاختبار-الذي-فشل',
    ])
    expect(publishDocumentFolderNames(['لماذا انفجرت', '🔥'])).toEqual(['لماذا-انفجرت', 'document-2'])
  })

  it('tells apart two documents whose names slug to the same thing', () => {
    // Two entries in one archive may never collide.
    expect(publishDocumentFolderNames(['Script', 'Script'])).toEqual(['script-1', 'script-2'])
  })
})

/* ---- §4  Promoting a marked short ------------------------------------------- */

describe('a marked short becomes its own document (ADR 0037 §4)', () => {
  const marked = { id: 's1', title: 'The turn', body: 'They turned it off. Then it ran away.', reel: true as const }
  const source = script({ sections: [marked] })

  function promote(plan: ShortPlan = PLAN, over: Partial<StudioDocument> = {}) {
    let n = 0
    return promoteShortToDocument({
      source: { ...source, ...over },
      section: marked,
      plan,
      format: SHORT_VIDEO_FORMAT,
      now: NOW,
      mintId: () => `new-${(n += 1)}`,
    })
  }

  it('is written in the Format the PACK named, and lands as a draft', () => {
    const promoted = promote()
    expect(promoted.formatId).toBe(SHORT_VIDEO_FORMAT.id)
    expect(promoted.status).toBe('draft')
  })

  it('takes the short’s own title, and falls back to the FORMAT — never the marked section’s own words (G14)', () => {
    expect(promote().title).toBe('The test that failed')
    // No Packaging title yet: the row reads as its TYPE, not as the section it was cut
    // from — the exact "first section's words" defect the owner named (register row 33,
    // build-wave grounding 2026-08-27, ADR 0063 addendum). "The turn" (the marked
    // section's own title) must never appear here.
    expect(promote({ ...PLAN, title: '  ' }).title).toBe(`Untitled ${SHORT_VIDEO_FORMAT.label}`)
    expect(promote({ title: '', hook: '', coverLine: '', caption: '' }).title).toBe(
      `Untitled ${SHORT_VIDEO_FORMAT.label}`,
    )
  })

  it('carries the words verbatim — which is what carries the DURATION', () => {
    const promoted = promote({ ...PLAN, hook: '' })
    expect(promoted.sections).toHaveLength(1)
    expect(promoted.sections[0]?.body).toBe(marked.body)
    // Proved, not assumed: the same words at the same clock give the same figure.
    expect(documentPlayableRuntimeMinutes(promoted, 150, SHORT_VIDEO_FORMAT)).toBeCloseTo(
      sectionPlayableRuntimeMinutes(source, marked, 150, LONG_VIDEO_FORMAT),
      10,
    )
  })

  it('makes the written hook the short’s opening beat, under the Format’s own slot', () => {
    const promoted = promote()
    expect(promoted.sections).toHaveLength(2)
    expect(promoted.sections[0]?.body).toBe(PLAN.hook)
    // The Format's OWN name for its opening beat, role and label together — never
    // "Hook", which would have printed "COLD OPEN Hook" over the hook text and "Hook"
    // again over the marked section (the walkthrough's own finding, and the duplication
    // ADR 0026 refused in the outline).
    expect(promoted.sections[0]?.title).toBe(SHORT_VIDEO_FORMAT.structureTemplate[0]?.label)
    expect(promoted.sections[0]?.role).toBe(SHORT_VIDEO_FORMAT.structureTemplate[0]?.role)
  })

  it('carries the title, the cover line and the caption into its OWN packaging', () => {
    const promoted = promote()
    const packaging = promoted.packaging
    expect(packaging?.titles[0]?.text).toBe(PLAN.title)
    expect(packaging?.primaryTitleId).toBe('title-1')
    expect(packaging?.thumbnailTexts[0]?.text).toBe(PLAN.coverLine)
    expect(packaging?.primaryThumbnailTextId).toBe('thumb-1')
    expect(packaging?.description).toBe(PLAN.caption)
  })

  it('carries no packaging at all for a short with none of those three written', () => {
    expect(promote({ title: '', hook: 'just a hook', coverLine: '', caption: '' }).packaging).toBeUndefined()
  })

  it('records where it came from, down to the section', () => {
    expect(promote().ancestry).toEqual({
      kind: 'short',
      sourceDocumentId: 'd1',
      sourceTitle: 'Script',
      sourceSectionId: 's1',
      promotedAt: NOW,
    })
  })

  it('removes nothing: the script is not touched and the mark stays', () => {
    const before = JSON.stringify(source)
    promote()
    expect(JSON.stringify(source)).toBe(before)
    expect(source.sections[0]?.reel).toBe(true)
  })

  it('does not carry the script’s brief — the JOB already holds it', () => {
    const briefed = { ...source, brief: { fields: { 'key-message': 'one idea' } } }
    expect(isBriefEmpty(briefOf(promote(PLAN, briefed)))).toBe(true)
  })

  it('says which sections already have a document, from the documents themselves', () => {
    const promoted = promote()
    expect([...promotedShortSectionIds('d1', [source, promoted])]).toEqual(['s1'])
    // Deleting the Short document makes its section promotable again, with nothing to
    // clean up — the answer is read, never stored on the script.
    expect(promotedShortSectionIds('d1', [source]).size).toBe(0)
    // And a promotion from a DIFFERENT script never speaks for this one.
    expect(promotedShortSectionIds('d2', [source, promoted]).size).toBe(0)
  })

  // A MULTI-DOCUMENT project through `.ktb`, which is N8's own acceptance: the job
  // travels whole, and the promoted short still says which section it was cut from.
  it('survives a `.ktb` round trip with its ancestry intact', () => {
    const promoted = { ...promote(), projectId: 'p1' }
    const job = project({ documentIds: ['d1', promoted.id] })
    const read = parseKtb(serializeKtb(bundle(job, [source, promoted])))
    expect(read.documents.map((doc) => doc.id)).toEqual(['d1', promoted.id])
    const back = read.documents.find((doc) => doc.id === promoted.id)
    expect(back?.ancestry).toEqual(promoted.ancestry)
    expect(back?.packaging?.titles[0]?.text).toBe(PLAN.title)
  })
})
