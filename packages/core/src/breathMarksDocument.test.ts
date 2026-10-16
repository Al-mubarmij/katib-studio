import { describe, expect, it } from 'vitest'
import {
  breathMarkIntegrity,
  breathMarksForSection,
  createBreathMark,
  duplicateDocument,
  removeBreathMark,
  removeBreathMarksForSection,
  restoreBreathMarks,
  updateSection,
  type StudioDocument,
} from './document'
import { toMarkdown, toPlainText } from './textExports'

const NOW = '2026-08-23T00:00:00.000Z'
const LATER = '2026-08-23T01:00:00.000Z'
const base = (body = 'Before مرحبًا after.'): StudioDocument => ({
  id: 'doc', title: 'Title', formatId: 'long', status: 'draft',
  sections: [{ id: 'section', title: 'One', body }], createdAt: NOW, updatedAt: NOW,
})

describe('breath marks — the document-level lifecycle (ADR 0091 piece 2)', () => {
  it('captures a point without changing the prose, queries it, and removes it', () => {
    const source = base()
    const added = createBreathMark(source, 'section', 7, { id: 'm1' })
    expect(added.sections).toEqual(source.sections)
    expect(added.breathMarks).toEqual([{ id: 'm1', sectionId: 'section', position: 7 }])
    expect(breathMarksForSection(added, 'section')).toEqual(added.breathMarks)
    expect(removeBreathMark(added, 'm1').breathMarks).toBeUndefined()
  })

  it('refuses an unknown section, an out-of-range or non-grapheme position, a blank id, or an id clash', () => {
    const doc = base('a👩🏽‍💻b')
    expect(createBreathMark(doc, 'no-such-section', 1, { id: 'm1' })).toBe(doc)
    expect(createBreathMark(doc, 'section', -1, { id: 'm1' })).toBe(doc)
    expect(createBreathMark(doc, 'section', 99, { id: 'm1' })).toBe(doc)
    expect(createBreathMark(doc, 'section', 2, { id: 'm1' })).toBe(doc) // splits the emoji cluster
    expect(createBreathMark(doc, 'section', 0, { id: '' })).toBe(doc)
    const once = createBreathMark(doc, 'section', 0, { id: 'm1' })
    expect(createBreathMark(once, 'section', 1, { id: 'm1' })).toBe(once) // id clash
  })

  it('remaps a mark inside the untouched head/tail through updateSection, and drops one inside the changed middle', () => {
    const original = createBreathMark(base('go home now'), 'section', 'go home now'.indexOf('home'), { id: 'm1' })
    // Prepend text: the mark's neighbourhood is untouched, so it shifts by the delta.
    const shifted = updateSection(original, 'section', { body: `please ${original.sections[0]!.body}` })
    const delta = 'please '.length
    expect(shifted.breathMarks).toEqual([{ id: 'm1', sectionId: 'section', position: original.breathMarks![0]!.position + delta }])

    const mid = createBreathMark(base('the quick fox'), 'section', 'the quick fox'.indexOf('quick') + 2, { id: 'm2' })
    const rewritten = updateSection(mid, 'section', { body: 'the slow fox' })
    expect(rewritten.breathMarks).toBeUndefined() // dropped — no quote to fall back on
  })

  it('leaves a document with no marks untouched by the same funnel', () => {
    const doc = base()
    const next = updateSection(doc, 'section', { body: 'Different body entirely.' })
    expect(next.breathMarks).toBeUndefined()
  })

  it('slices out with the section on a Cut and restores intact, refusing an id clash', () => {
    const withMark = createBreathMark(base(), 'section', 0, { id: 'm1' })
    const removed = removeBreathMarksForSection(withMark, 'section')
    expect(removed.breathMarks).toBeUndefined()

    const restored = restoreBreathMarks(removed, 'section', withMark.breathMarks!)
    expect(restored.breathMarks).toEqual(withMark.breathMarks)

    // An id already in the live document refuses the restore (no-op, same reference).
    const alreadyThere = createBreathMark(base(), 'section', 0, { id: 'm1' })
    expect(restoreBreathMarks(alreadyThere, 'section', withMark.breathMarks!)).toBe(alreadyThere)
  })

  it('validates ownership, duplicate ids, and out-of-range positions', () => {
    const good = createBreathMark(base(), 'section', 0, { id: 'm1' })
    expect(breathMarkIntegrity(good)).toEqual([])
    const bad: StudioDocument = {
      ...good,
      breathMarks: [
        { id: 'm1', sectionId: 'section', position: 0 },
        { id: 'm1', sectionId: 'gone', position: 999 },
      ],
    }
    expect(breathMarkIntegrity(bad).map((issue) => issue.reason)).toEqual(
      expect.arrayContaining(['duplicate-id', 'owner']),
    )
  })

  it('duplicates with a fresh owned identity and remapped section ownership', () => {
    const source = createBreathMark(base(), 'section', 0, { id: 'm1' })
    const copy = duplicateDocument(source, {
      now: LATER, id: 'copy', sectionId: () => 'copy-section', breathMarkId: () => 'copy-mark',
    })
    expect(copy.breathMarks).toEqual([{ id: 'copy-mark', sectionId: 'copy-section', position: 0 }])
  })

  it('keeps ordinary manuscript exports free of breath-mark metadata', () => {
    const source = base()
    const marked = createBreathMark(source, 'section', 0, { id: 'm1' })
    expect(toPlainText(marked)).toBe(toPlainText(source))
    expect(toMarkdown(marked)).toBe(toMarkdown(source))
  })
})
