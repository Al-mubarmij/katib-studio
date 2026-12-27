import { describe, expect, it } from 'vitest'
import { deriveDocumentFromSource } from './deriveDocument'
import {
  derivedStampOf,
  linkedSectionState,
  repurposeTargetsFor,
  type DerivedAncestry,
} from './derivedDocument'
import { derivedSourceState } from './derivedSource'
import { documentWordCount, removeSectionLink, type StudioDocument } from './document'
import { promoteShortToDocument } from './shortDocument'
import { type DocumentVersion } from './version'
import { type Format } from './types'

/**
 * N9 — ONE SCRIPT, MANY OUTPUTS (ADR 0038).
 *
 * Two halves, tested as one because ADR 0008 says they ship as one: the seeded copy, and
 * the guard that lets it say its source has moved on.
 *
 * The Formats here are LOCAL fixtures rather than the real pack, on purpose. Core sits
 * below packs (ADR 0002) and must not import one, and it also means these tests state
 * what the RULES are — role match, body slot, placeholders — instead of restating what
 * one pack happens to declare today.
 */

const SCRIPT_FORMAT: Format = {
  id: 'format.script',
  family: 'video',
  label: 'Video script',
  lengthUnit: 'run-min',
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'hook', label: 'Hook', max: 1 },
    { role: 'context', label: 'Context' },
    { role: 'cta', label: 'CTA', max: 1 },
  ],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: ['format.letter', 'format.thread', 'format.nowhere'],
  methodTags: [],
}

/** No role in common with the script: everything has to land in the body slot. */
const LETTER_FORMAT: Format = {
  id: 'format.letter',
  family: 'letter',
  label: 'Newsletter',
  lengthUnit: 'read-min',
  editorSurface: 'prose',
  structureTemplate: [
    { role: 'subject', label: 'Subject', max: 1 },
    { role: 'section', label: 'Section' },
    { role: 'ps', label: 'P.S.', max: 1 },
  ],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

/** Shares `hook` and `cta` with the script, so both should match by role. */
const THREAD_FORMAT: Format = {
  id: 'format.thread',
  family: 'social',
  label: 'Thread',
  lengthUnit: 'posts',
  editorSurface: 'post-composer',
  structureTemplate: [
    { role: 'hook', label: 'Hook', max: 1 },
    { role: 'point', label: 'Point' },
    { role: 'cta', label: 'Closing post', max: 1 },
  ],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

/** Every slot capped: there is no body slot for the remainder to land in. */
const CAPPED_FORMAT: Format = {
  ...LETTER_FORMAT,
  id: 'format.capped',
  label: 'Capped',
  structureTemplate: [{ role: 'subject', label: 'Subject', max: 1 }],
}

/** A slot a new document does not start with (ADR 0026's `seed: false`). */
const SEEDLESS_FORMAT: Format = {
  ...LETTER_FORMAT,
  id: 'format.seedless',
  structureTemplate: [
    { role: 'subject', label: 'Subject', max: 1 },
    { role: 'section', label: 'Section' },
    { role: 'sponsor', label: 'Sponsor read', max: 1, seed: false },
  ],
}

function script(overrides: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-script',
    title: 'Why Chernobyl exploded',
    formatId: SCRIPT_FORMAT.id,
    status: 'draft',
    sections: [
      { id: 's1', role: 'hook', title: 'Hook', body: 'It was not the reactor.' },
      { id: 's2', role: 'context', title: 'Context', body: 'A test, at night.' },
      { id: 's3', role: 'context', title: 'The turn', body: 'Then the graphite tips.' },
      { id: 's4', role: 'cta', title: 'CTA', body: 'Subscribe.' },
    ],
    createdAt: '2026-08-18T09:00:00.000Z',
    updatedAt: '2026-08-18T09:00:00.000Z',
    ...overrides,
  }
}

/** Deterministic ids, so a test can name a section rather than hunt for it. */
function counter(): () => string {
  let n = 0
  return () => `new-${++n}`
}

const NOW = '2026-08-18T12:00:00.000Z'

function version(id: string, createdAt: string, label = createdAt): DocumentVersion {
  return { id, docId: 'doc-script', label, createdAt, wordCount: 10, note: '', snapshot: script() }
}

/* ---- what a Format declares it turns into ------------------------------------ */

describe('a source whose documents start empty (`Format.targetsStartEmpty`, ADR 0258)', () => {
  const start = (startEmptyOn: string | null, target = THREAD_FORMAT) =>
    deriveDocumentFromSource({ source: script(), target, startEmptyOn, now: NOW, mintId: counter() })

  it('has the target’s own parts, named for the lane it was started from, and none of the source’s words', () => {
    const made = start('Speed')
    expect(made.sections.map(({ role, title, body, threads }) => ({ role, title, body, threads }))).toEqual([
      { role: 'hook', title: 'Hook', body: '', threads: ['Speed'] },
      { role: 'point', title: 'Point', body: '', threads: ['Speed'] },
      { role: 'cta', title: 'Closing post', body: '', threads: ['Speed'] },
    ])
    expect(made.sectionLinks).toBeUndefined()
    // It still says what it was made from.
    expect(made.ancestry).toMatchObject({ kind: 'derived', sourceDocumentId: 'doc-script' })
  })

  it('names no lane when it was started from none, and starts as a blank document of its Format does', () => {
    const made = start(null, SEEDLESS_FORMAT)
    expect(made.sections.map(({ title, body, threads }) => ({ title, body, threads }))).toEqual([
      { title: 'Subject', body: '', threads: undefined },
      { title: 'Section', body: '', threads: undefined },
    ])
  })
})

describe('repurposeTargetsFor — the declaration seam', () => {
  it('resolves the ids the Format declares, in the Format’s own order', () => {
    const targets = repurposeTargetsFor(SCRIPT_FORMAT, [THREAD_FORMAT, LETTER_FORMAT])
    expect(targets.map((f) => f.id)).toEqual(['format.letter', 'format.thread'])
  })

  it('drops a target id no registered Format answers to, rather than offering it', () => {
    // `format.nowhere` is declared and unregistered — a dangling leaf-pack id, which this
    // studio has always treated as inert. A menu row that could create nothing is worse
    // than no row.
    const targets = repurposeTargetsFor(SCRIPT_FORMAT, [LETTER_FORMAT])
    expect(targets.map((f) => f.id)).toEqual(['format.letter'])
  })

  it('is empty for a Format that declares none, and for no Format at all', () => {
    expect(repurposeTargetsFor(LETTER_FORMAT, [SCRIPT_FORMAT])).toEqual([])
    expect(repurposeTargetsFor(null, [SCRIPT_FORMAT])).toEqual([])
  })

  it('never offers the same Format twice, however the pack lists it', () => {
    const twice: Format = { ...SCRIPT_FORMAT, repurposeTargets: ['format.letter', 'format.letter'] }
    expect(repurposeTargetsFor(twice, [LETTER_FORMAT])).toHaveLength(1)
  })
})

/* ---- the seeded start --------------------------------------------------------- */

describe('deriveDocumentFromSource — where the words land', () => {
  it('puts every section in the target’s body slot when no roles correspond', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: LETTER_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.map((s) => s.title)).toEqual([
      'Subject', // the empty placeholder, kept — a blank Newsletter has one too
      'Hook',
      'Context',
      'The turn',
      'CTA',
      'P.S.', // and this one
    ])
    // The four that arrived took the body slot's role; the two placeholders kept theirs.
    expect(made.sections.map((s) => s.role)).toEqual([
      'subject',
      'section',
      'section',
      'section',
      'section',
      'ps',
    ])
  })

  it('matches by ROLE where the two Formats agree, and keeps the writer’s own titles', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: THREAD_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.map((s) => [s.role, s.title, s.body])).toEqual([
      ['hook', 'Hook', 'It was not the reactor.'],
      ['point', 'Context', 'A test, at night.'],
      ['point', 'The turn', 'Then the graphite tips.'],
      ['cta', 'CTA', 'Subscribe.'],
    ])
    // Nothing empty is left over: both capped slots were filled by a real section, so the
    // thread opens on the script's hook rather than on a placeholder above it.
    expect(made.sections.filter((s) => s.body === '')).toHaveLength(0)
  })

  it('respects a capped slot: a second section of that role goes to the body', () => {
    const twoHooks = script({
      sections: [
        { id: 's1', role: 'hook', title: 'Hook', body: 'One.' },
        { id: 's2', role: 'hook', title: 'Second hook', body: 'Two.' },
      ],
    })
    const made = deriveDocumentFromSource({
      source: twoHooks,
      target: THREAD_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.map((s) => [s.role, s.body])).toEqual([
      ['hook', 'One.'],
      ['point', 'Two.'],
      ['cta', ''],
    ])
  })

  it('drops nothing when the target has no repeatable slot at all', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: CAPPED_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections).toHaveLength(5)
    expect(made.sections.map((s) => s.body)).toEqual([
      '',
      'It was not the reactor.',
      'A test, at night.',
      'Then the graphite tips.',
      'Subscribe.',
    ])
  })

  it('honours seed: false — a role the Format knows but does not start you with', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: SEEDLESS_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.some((s) => s.role === 'sponsor')).toBe(false)
  })

  it('copies the words verbatim — Arabic included — so the counts agree', () => {
    const arabic = script({
      title: 'لماذا انفجرت تشيرنوبل',
      sections: [
        { id: 's1', role: 'hook', title: 'الخطاف', body: 'لم يكن المفاعل هو السبب.' },
        { id: 's2', role: 'context', title: 'السياق', body: 'اختبار، في الليل.' },
      ],
    })
    const made = deriveDocumentFromSource({
      source: arabic,
      target: LETTER_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.map((s) => s.body).filter(Boolean)).toEqual([
      'لم يكن المفاعل هو السبب.',
      'اختبار، في الليل.',
    ])
    // Every word that was in the script is in the copy: the empty placeholders add none.
    expect(documentWordCount(made)).toBe(documentWordCount(arabic))
  })

  it('carries the writer’s formatting, because the string it spans is unchanged', () => {
    const formatted = script({
      sections: [
        {
          id: 's1',
          role: 'context',
          title: 'Context',
          body: 'A test, at night.',
          marks: [{ kind: 'bold', start: 2, end: 6 }],
        },
      ],
    })
    const made = deriveDocumentFromSource({
      source: formatted,
      target: LETTER_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    const carried = made.sections.find((s) => s.body === 'A test, at night.')
    expect(carried?.marks).toEqual([{ kind: 'bold', start: 2, end: 6 }])
    // The very characters the mark named, still under it.
    expect(carried?.body.slice(2, 6)).toBe('test')
    // And it is a separate array: formatting one document must not reach into the other.
    expect(carried?.marks).not.toBe(formatted.sections[0]!.marks)
  })

  it('leaves the source document completely untouched', () => {
    const source = script()
    const before = structuredClone(source)
    deriveDocumentFromSource({ source, target: THREAD_FORMAT, now: NOW, mintId: counter() })
    expect(source).toEqual(before)
  })

  it('mints fresh section ids — the two documents share no identity', () => {
    const source = script()
    const made = deriveDocumentFromSource({
      source,
      target: THREAD_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    const sourceIds = new Set(source.sections.map((s) => s.id))
    expect(made.sections.every((s) => !sourceIds.has(s.id))).toBe(true)
    expect(made.id).not.toBe(source.id)
  })

  it('is pure: the same inputs give the same document twice', () => {
    const source = script()
    const a = deriveDocumentFromSource({ source, target: LETTER_FORMAT, now: NOW, mintId: counter() })
    const b = deriveDocumentFromSource({ source, target: LETTER_FORMAT, now: NOW, mintId: counter() })
    expect(a).toEqual(b)
  })

  it('names itself after the TARGET FORMAT, never the source — the type is the fact that tells documents apart (G14)', () => {
    // A titled source used to lead the name ("Why Chernobyl exploded — Newsletter"),
    // demoting the type to a trailing suffix — the softer half of the "first section's
    // words" defect the owner named (register row 33, build-wave grounding 2026-08-27,
    // ADR 0063 addendum). The row now reads as what the document IS.
    expect(
      deriveDocumentFromSource({ source: script(), target: LETTER_FORMAT, now: NOW, mintId: counter() })
        .title,
    ).toBe('Newsletter')
    expect(
      deriveDocumentFromSource({
        source: script({ title: '   ' }),
        target: LETTER_FORMAT,
        now: NOW,
        mintId: counter(),
      }).title,
    ).toBe('Untitled Newsletter')
  })
})

/* ---- the lineage stamp -------------------------------------------------------- */

describe('the lineage stamp', () => {
  it('records the source, its saved version and the moment of the copy', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: LETTER_FORMAT,
      sourceVersion: { id: 'v3', label: 'Locked draft', createdAt: '2026-08-18T10:00:00.000Z' },
      now: NOW,
      mintId: counter(),
    })
    expect(made.ancestry).toEqual({
      kind: 'derived',
      sourceDocumentId: 'doc-script',
      sourceTitle: 'Why Chernobyl exploded',
      sourceVersionId: 'v3',
      sourceVersionLabel: 'Locked draft',
      sourceVersionSavedAt: '2026-08-18T10:00:00.000Z',
      derivedAt: NOW,
    })
  })

  it('records no version when the source had never been saved, rather than inventing one', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: LETTER_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    const stamp = derivedStampOf(made)
    expect(stamp?.sourceVersionId).toBeUndefined()
    expect(stamp?.derivedAt).toBe(NOW)
  })

  it('is read only off a derived document', () => {
    expect(derivedStampOf({})).toBeNull()
    expect(
      derivedStampOf({
        ancestry: { kind: 'duplicate', sourceDocumentId: 'x', sourceTitle: 'X', duplicatedAt: NOW },
      }),
    ).toBeNull()
  })
})

/* ---- the stale-output guard (ADR 0008 — it ships with the mechanism) ---------- */

describe('derivedSourceState — the stale-output guard', () => {
  const stamp: DerivedAncestry = {
    kind: 'derived',
    sourceDocumentId: 'doc-script',
    sourceTitle: 'Why Chernobyl exploded',
    sourceVersionId: 'v2',
    sourceVersionLabel: 'v2',
    sourceVersionSavedAt: '2026-08-18T10:00:00.000Z',
    derivedAt: NOW,
  }

  it('says nothing has been saved since when nothing has', () => {
    const state = derivedSourceState(stamp, {
      found: true,
      versions: [version('v1', '2026-08-18T09:00:00.000Z'), version('v2', '2026-08-18T10:00:00.000Z')],
    })
    expect(state.status).toBe('unchanged')
    expect(state.savesSince).toBe(0)
    expect(state.comparable).toBe(false)
  })

  it('counts the saves made since, and offers the comparison', () => {
    const state = derivedSourceState(stamp, {
      found: true,
      versions: [
        version('v2', '2026-08-18T10:00:00.000Z'),
        version('v3', '2026-08-18T11:00:00.000Z'),
        version('v4', '2026-08-18T13:00:00.000Z'),
      ],
    })
    expect(state.status).toBe('saved-since')
    expect(state.savesSince).toBe(2)
    expect(state.comparable).toBe(true)
    expect(state.fromVersionId).toBe('v2')
    expect(state.latestVersionId).toBe('v4')
  })

  it('still states the fact when the stamped save has aged out of a capped history', () => {
    // History keeps 50 saves per document and drops the OLDEST. The date is the durable
    // half of the stamp, so the sentence stays exactly right — only the jump goes.
    const state = derivedSourceState(stamp, {
      found: true,
      versions: [version('v9', '2026-08-18T14:00:00.000Z')],
    })
    expect(state.status).toBe('saved-since')
    expect(state.savesSince).toBe(1)
    expect(state.fromSavedAt).toBe('2026-08-18T10:00:00.000Z')
    expect(state.comparable).toBe(false)
    expect(state.fromVersionId).toBeNull()
  })

  it('reports a source that is no longer in the studio, and stops there', () => {
    const state = derivedSourceState(stamp, { found: false, versions: [] })
    expect(state.status).toBe('source-missing')
    expect(state.comparable).toBe(false)
  })

  it('treats every stored save as newer when the stamp named no version', () => {
    const unstamped: DerivedAncestry = {
      kind: 'derived',
      sourceDocumentId: 'doc-script',
      sourceTitle: 'Why Chernobyl exploded',
      derivedAt: NOW,
    }
    expect(
      derivedSourceState(unstamped, { found: true, versions: [] }).status,
    ).toBe('unchanged')
    const after = derivedSourceState(unstamped, {
      found: true,
      versions: [version('v1', '2026-08-18T13:00:00.000Z')],
    })
    expect(after.status).toBe('saved-since')
    expect(after.savesSince).toBe(1)
    // No stamped end, so there is nothing to compare AGAINST — the button stays away.
    expect(after.comparable).toBe(false)
  })

  it('does not depend on the order the versions arrive in', () => {
    const forwards = derivedSourceState(stamp, {
      found: true,
      versions: [version('v2', '2026-08-18T10:00:00.000Z'), version('v3', '2026-08-18T11:00:00.000Z')],
    })
    const backwards = derivedSourceState(stamp, {
      found: true,
      versions: [version('v3', '2026-08-18T11:00:00.000Z'), version('v2', '2026-08-18T10:00:00.000Z')],
    })
    expect(forwards).toEqual(backwards)
  })

  it('never writes: the records it is handed come back unchanged', () => {
    const versions = [version('v2', '2026-08-18T10:00:00.000Z'), version('v3', '2026-08-18T11:00:00.000Z')]
    const before = structuredClone(versions)
    const stampBefore = structuredClone(stamp)
    derivedSourceState(stamp, { found: true, versions })
    expect(versions).toEqual(before)
    expect(stamp).toEqual(stampBefore)
  })
})

/* ---- the birth record (register row 50, ADR 0149 phase 1) --------------------- */

describe('sectionLinks — every derived section keeps a birth record', () => {
  it('captures, per copied section, where it came from and the exact words it was cut from', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: LETTER_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    const links = made.sectionLinks ?? {}
    // Four sections were copied; the skeleton's own placeholders (Subject, P.S.) took no
    // script words and get no entry.
    expect(Object.keys(links)).toHaveLength(4)
    for (const section of made.sections) {
      const link = links[section.id]
      if (section.body === '') {
        expect(link, `placeholder ${section.title} must carry no link`).toBeUndefined()
        continue
      }
      expect(link, `${section.title} must carry a link`).toBeDefined()
      expect(link!.sourceText).toBe(section.body)
      expect(link!.linkedAt).toBe(NOW)
    }
    // The correspondence is real: the hook's copy names the hook's own source section.
    const hookCopy = made.sections.find((s) => s.body === 'It was not the reactor.')!
    expect(links[hookCopy.id]).toEqual({
      sourceSectionId: 's1',
      sourceTitle: 'Hook',
      sourceText: 'It was not the reactor.',
      linkedAt: NOW,
    })
  })

  it('captures role-matched placements exactly as body-slot ones', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: THREAD_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    const links = made.sectionLinks ?? {}
    const hookCopy = made.sections.find((s) => s.role === 'hook' && s.body !== '')!
    expect(links[hookCopy.id]?.sourceSectionId).toBe('s1')
  })

  it('writes NO key at all for a derivation that copied nothing — residue-free from birth', () => {
    const made = deriveDocumentFromSource({
      source: script({ sections: [] }),
      target: LETTER_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    expect(made.sectionLinks).toBeUndefined()
  })

  it('a promoted Short links its copied section — and never its typed hook', () => {
    const source = script()
    const made = promoteShortToDocument({
      source,
      section: source.sections[2]!,
      plan: { title: 'The turn', hook: 'Watch this.', coverLine: '', caption: '' },
      format: THREAD_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    const links = made.sectionLinks ?? {}
    expect(Object.keys(links)).toHaveLength(1)
    const copied = made.sections.find((s) => s.body === 'Then the graphite tips.')!
    expect(links[copied.id]).toEqual({
      sourceSectionId: 's3',
      sourceTitle: 'The turn',
      sourceText: 'Then the graphite tips.',
      linkedAt: NOW,
    })
    const hook = made.sections.find((s) => s.body === 'Watch this.')!
    expect(links[hook.id]).toBeUndefined()
  })

  it('a promoted Short keeps what was said of the section: its bold, its paragraphs and its lanes', () => {
    const source = script()
    const section = {
      ...source.sections[2]!,
      marks: [{ start: 0, end: 4, kind: 'bold' as const }],
      paragraphDirections: [{ start: 0, end: 23, dir: 'rtl' as const }],
      threads: ['Speed'],
    }
    const made = promoteShortToDocument({
      source,
      section,
      plan: { title: '', hook: '', coverLine: '', caption: '' },
      format: THREAD_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections[0]).toMatchObject({ marks: section.marks, paragraphDirections: section.paragraphDirections, threads: ['Speed'] })
    expect(made.sections[0]!.marks![0]).not.toBe(section.marks[0])
  })
})

describe('a derived or promoted document in the project\'s language (ADR 0243 §2)', () => {
  // A language with its own structure for the target, under the private-use code `qaa` and
  // made-up names: the rule is proved, not a language's words. It names no P.S. part.
  const LETTER_IN_QAA: Format = {
    ...LETTER_FORMAT,
    structureIn: { qaa: [{ role: 'subject', title: 'Line' }, { role: 'section', title: '' }] },
  }
  const THREAD_IN_QAA: Format = {
    ...THREAD_FORMAT,
    structureIn: { qaa: [{ role: 'hook', title: 'Opening' }, { role: 'point', title: '' }, { role: 'cta', title: 'Close' }] },
  }

  it('builds the new document on the target\'s structure in that language, the words landing by role', () => {
    const made = deriveDocumentFromSource({
      source: script(),
      target: LETTER_IN_QAA,
      language: 'qaa',
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.map((s) => [s.role, s.title])).toEqual([
      ['subject', 'Line'],
      ['section', 'Hook'],
      ['section', 'Context'],
      ['section', 'The turn'],
      ['section', 'CTA'],
    ])
  })

  it('keeps the pack\'s own structure for a project in no one language', () => {
    const made = deriveDocumentFromSource({ source: script(), target: LETTER_IN_QAA, now: NOW, mintId: counter() })
    expect(made.sections.map((s) => s.title)).toEqual(['Subject', 'Hook', 'Context', 'The turn', 'CTA', 'P.S.'])
  })

  it('names a promoted Short\'s opening by its part in that language', () => {
    const source = script()
    const made = promoteShortToDocument({
      source,
      section: source.sections[2]!,
      plan: { title: 'The turn', hook: 'Watch this.', coverLine: '', caption: '' },
      format: THREAD_IN_QAA,
      language: 'qaa',
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.map((s) => [s.role ?? null, s.title, s.body])).toEqual([
      ['hook', 'Opening', 'Watch this.'],
      [null, 'The turn', 'Then the graphite tips.'],
    ])
  })
})

describe('linkedSectionState — two string comparisons, every surface falls out', () => {
  const LINK = {
    sourceSectionId: 's1',
    sourceTitle: 'Hook',
    sourceText: 'It was not the reactor.',
    linkedAt: NOW,
  }

  it('in step, still the script’s words — freshly derived, nothing moved', () => {
    expect(linkedSectionState(LINK, 'It was not the reactor.', 'It was not the reactor.')).toEqual({
      script: 'in-step',
      ownText: 'still-the-scripts-words',
    })
  })

  it('the script moved under an untouched copy — the verbatim replace’s one honest case', () => {
    expect(linkedSectionState(LINK, 'It was the operators.', 'It was not the reactor.')).toEqual({
      script: 'script-changed',
      ownText: 'still-the-scripts-words',
    })
  })

  it('the writer rewrote their copy — the link lives on either way', () => {
    expect(linkedSectionState(LINK, 'It was not the reactor.', 'My own opening line.')).toEqual({
      script: 'in-step',
      ownText: 'rewritten',
    })
    expect(linkedSectionState(LINK, 'It was the operators.', 'My own opening line.')).toEqual({
      script: 'script-changed',
      ownText: 'rewritten',
    })
  })

  it('the script section was removed — unanswered, never destroyed', () => {
    expect(linkedSectionState(LINK, undefined, 'It was not the reactor.')).toEqual({
      script: 'script-section-removed',
      ownText: 'still-the-scripts-words',
    })
  })
})

describe('removeSectionLink — the deletion sweep’s core move', () => {
  const withLinks = (): StudioDocument =>
    script({
      sectionLinks: {
        s1: { sourceSectionId: 'x1', sourceTitle: 'A', sourceText: 'a', linkedAt: NOW },
        s2: { sourceSectionId: 'x2', sourceTitle: 'B', sourceText: 'b', linkedAt: NOW },
      },
    })

  it('drops the deleted section’s entry and keeps the others', () => {
    const next = removeSectionLink(withLinks(), 's1')
    expect(next.sectionLinks).toEqual({
      s2: { sourceSectionId: 'x2', sourceTitle: 'B', sourceText: 'b', linkedAt: NOW },
    })
  })

  it('deletes the KEY with the last entry — residue-free, like every optional record', () => {
    const next = removeSectionLink(removeSectionLink(withLinks(), 's1'), 's2')
    expect(next.sectionLinks).toBeUndefined()
    expect('sectionLinks' in next).toBe(false)
  })

  it('returns the SAME document when there is nothing to remove — a no-op a caller can detect', () => {
    const doc = script()
    expect(removeSectionLink(doc, 's1')).toBe(doc)
    const linked = withLinks()
    expect(removeSectionLink(linked, 'not-there')).toBe(linked)
  })
})

/**
 * THE LANES TRAVEL (ADR 0193). A thread is the writer's own label on their own words, so
 * a copy of those words carries it — and where the source Format declares a lane role,
 * a section cut from one of those slots arrives carrying that slot's own title too.
 * That is what makes "no asset carries this Pillar" a fact about the job rather than a
 * chore the writer has to repeat on every asset.
 */
describe('the writer’s threads travel with the words', () => {
  const threaded = () =>
    script({
      sections: [
        { id: 's1', role: 'hook', title: 'Hook', body: 'It was not the reactor.', threads: ['Blame'] },
        { id: 's2', role: 'context', title: 'Context', body: 'A test, at night.' },
      ],
    })

  it('copies a section’s own threads, in a new array', () => {
    const made = deriveDocumentFromSource({
      source: threaded(),
      target: LETTER_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    const hook = made.sections.find((s) => s.title === 'Hook')!
    expect(hook.threads).toEqual(['Blame'])
    expect(hook.threads).not.toBe(threaded().sections[0]!.threads)
  })

  it('leaves a section nobody threaded with no key at all', () => {
    const made = deriveDocumentFromSource({
      source: threaded(),
      target: LETTER_FORMAT,
      now: NOW,
      mintId: counter(),
    })
    const context = made.sections.find((s) => s.title === 'Context')!
    expect('threads' in context).toBe(false)
  })

  it('adds the source slot’s own name where the source Format declares a lane role', () => {
    const made = deriveDocumentFromSource({
      source: script({
        sections: [
          { id: 's1', role: 'hook', title: 'Speed', body: 'It is quick.', threads: ['Blame'] },
          { id: 's2', role: 'context', title: 'Context', body: 'A test, at night.' },
        ],
      }),
      target: LETTER_FORMAT,
      sourceLaneRole: 'hook',
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.find((s) => s.title === 'Speed')!.threads).toEqual(['Blame', 'Speed'])
    expect('threads' in made.sections.find((s) => s.title === 'Context')!).toBe(false)
  })

  it('does not repeat a lane the writer had already named on that section', () => {
    const made = deriveDocumentFromSource({
      source: script({
        sections: [{ id: 's1', role: 'hook', title: 'Speed', body: 'Quick.', threads: ['Speed'] }],
      }),
      target: LETTER_FORMAT,
      sourceLaneRole: 'hook',
      now: NOW,
      mintId: counter(),
    })
    expect(made.sections.find((s) => s.title === 'Speed')!.threads).toEqual(['Speed'])
  })

  it('adds nothing for a lane slot the writer has not titled', () => {
    const made = deriveDocumentFromSource({
      source: script({
        sections: [{ id: 's1', role: 'hook', title: '   ', body: 'Quick.' }],
      }),
      target: LETTER_FORMAT,
      sourceLaneRole: 'hook',
      now: NOW,
      mintId: counter(),
    })
    expect('threads' in made.sections.find((s) => s.body === 'Quick.')!).toBe(false)
  })
})
