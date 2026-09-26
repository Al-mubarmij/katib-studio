import { describe, expect, it } from 'vitest'
import { createProject, defaultProject, type Project } from './project'
import {
  PROJECT_LANGUAGE_KEY,
  isStudioWord,
  projectLanguagesOf,
  withProjectLanguages,
  wordInLanguage,
} from './projectLanguage'
import { parseKtb, serializeKtb } from './ktb'
import type { KtbBundle } from './ktbFormat'
import { RecordsStore } from './sharedProject/records'
import { collectionsView, projectChanges, readProject, type RecordsView } from './sharedProject/read'
import { projectRecords } from './sharedProject/seed'

/**
 * A PROJECT'S LANGUAGE IS STORED, READ BACK AND CARRIED (ADR 0243 §1).
 *
 * Automatic stores nothing; a choice is kept in the project's `metadata` bag, so it goes
 * wherever the project goes: whole in a `.ktb`, and as the project record's `metadata` in a
 * shared project. The studio's menu and status bar are tested in the app; this is the fact.
 */

const NOW = '2026-09-26T09:00:00.000Z'

function project(extra: Partial<Project> = {}): Project {
  return { ...createProject({ id: 'p1', now: NOW, title: 'حلقة' }), ...extra }
}

describe('the project language, as a fact of the project', () => {
  it('is Automatic, nothing stored, until the writer chooses', () => {
    expect(projectLanguagesOf(project())).toBeNull()
    expect(projectLanguagesOf(project({ metadata: { brief: { goal: 'x' } } }))).toBeNull()
  })

  it('stores the choice under its own key, and reads it back', () => {
    const arabic = withProjectLanguages(project(), ['ar'])
    expect(arabic.metadata?.[PROJECT_LANGUAGE_KEY]).toEqual(['ar'])
    expect(projectLanguagesOf(arabic)).toEqual(['ar'])
    expect(projectLanguagesOf(withProjectLanguages(project(), ['arz']))).toEqual(['arz'])
    expect(projectLanguagesOf(withProjectLanguages(project(), ['ar', 'en']))).toEqual(['ar', 'en'])
  })

  it('keeps the other facts in the bag, and does not stamp the project as edited', () => {
    const before = project({ metadata: { projectTypeId: 'project.long-video' } })
    const after = withProjectLanguages(before, ['ar'])
    expect(after.metadata).toEqual({ projectTypeId: 'project.long-video', [PROJECT_LANGUAGE_KEY]: ['ar'] })
    expect(after.updatedAt).toBe(before.updatedAt)
  })

  it('returns the same project when nothing changes, in any order of the two codes', () => {
    const both = withProjectLanguages(project(), ['ar', 'en'])
    expect(withProjectLanguages(both, ['en', 'ar'])).toBe(both)
    const none = project()
    expect(withProjectLanguages(none, null)).toBe(none)
    expect(withProjectLanguages(none, [])).toBe(none)
  })

  it('going back to Automatic removes the key and leaves the rest as it was', () => {
    const before = project({ metadata: { projectTypeId: 'project.long-video' } })
    const back = withProjectLanguages(withProjectLanguages(before, ['ar']), null)
    expect(back.metadata).toEqual({ projectTypeId: 'project.long-video' })
    expect(projectLanguagesOf(back)).toBeNull()
  })

  it('reads a value it cannot use as Automatic rather than failing', () => {
    expect(projectLanguagesOf(project({ metadata: { [PROJECT_LANGUAGE_KEY]: 'ar' } }))).toBeNull()
    expect(projectLanguagesOf(project({ metadata: { [PROJECT_LANGUAGE_KEY]: [] } }))).toBeNull()
    expect(projectLanguagesOf(project({ metadata: { [PROJECT_LANGUAGE_KEY]: [3, ' ', 'ar'] } }))).toEqual(['ar'])
  })
})

describe('the project language travels with the project', () => {
  it('in a .ktb, written and read back', () => {
    const chosen = withProjectLanguages(project(), ['ar'])
    const bundle: KtbBundle = {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: chosen,
      documents: [],
      materials: [],
      versions: {},
      cuts: {},
      takes: {},
      savedLines: [],
      projects: [defaultProject(NOW)],
    }
    const read = parseKtb(serializeKtb(bundle))
    expect(projectLanguagesOf(read.project)).toEqual(['ar'])
  })

  it('in a shared project: seeded with it, and a later choice sent as a change to the project record', () => {
    const chosen = withProjectLanguages(project({ sharedId: 'server-1' }), ['apc'])
    const seeded = collectionsView(projectRecords({ project: chosen, documents: [], takes: {}, cuts: {}, savedLines: [] }))
    expect(projectLanguagesOf(readProject(seeded, 'server-1')!)).toEqual(['apc'])

    // A project shared before the writer chose: the choice goes up as one change.
    const store = new RecordsStore()
    const plain = project({ sharedId: 'server-1' })
    store.restore({ collections: projectRecords({ project: plain, documents: [], takes: {}, cuts: {}, savedLines: [] }) })
    const view: RecordsView = { record: (c, id) => store.get(c, id), recordIds: (c) => store.ids(c) }
    const next = withProjectLanguages(plain, ['ar', 'en'])
    const ops = projectChanges(view, next, () => 'k1', plain)
    expect(ops.map((op) => [op.op, op.collection])).toEqual([['set', 'project']])
    ops.forEach((op) => store.apply(op))
    expect(projectLanguagesOf(readProject(view, 'server-1')!)).toEqual(['ar', 'en'])
  })
})

describe('the studio\'s own words follow the project\'s language (ADR 0243 §2)', () => {
  // A word with an Arabic form (the script document's name, the owner's pick) and one
  // with none.
  const SCRIPT = { label: 'Script', labels: { ar: 'النص' } }
  const UNSOURCED = { label: 'Untitled Short' }

  it('reads a word in the project\'s language, and its English where no source gives one', () => {
    expect(wordInLanguage(SCRIPT, 'ar')).toBe('النص')
    expect(wordInLanguage(UNSOURCED, 'ar')).toBe('Untitled Short')
    expect(wordInLanguage(SCRIPT, null)).toBe('Script')
    expect(wordInLanguage(SCRIPT, undefined)).toBe('Script')
    expect(wordInLanguage(SCRIPT, 'en')).toBe('Script')
  })

  it('knows the studio\'s word in any of its languages, and nothing the writer typed', () => {
    expect(isStudioWord('Script', SCRIPT)).toBe(true)
    expect(isStudioWord(' النص ', SCRIPT)).toBe(true)
    expect(isStudioWord('Script 2', SCRIPT)).toBe(false)
    expect(isStudioWord('النص الأول', SCRIPT)).toBe(false)
  })
})
