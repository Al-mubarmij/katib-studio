import { describe, expect, it } from 'vitest'
import { makeVersion } from './version'
import { createDocument, updateSection } from './document'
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

describe('makeVersion', () => {
  it('sets docId, createdAt, wordCount, and defaults label to createdAt', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    expect(first).toBeDefined()
    if (!first) throw new Error('unreachable')
    const withBody = updateSection(doc, first.id, { body: 'one two three' })

    const version = makeVersion(withBody, '2026-08-12T01:00:00.000Z')
    expect(version.docId).toBe(withBody.id)
    expect(version.createdAt).toBe('2026-08-12T01:00:00.000Z')
    expect(version.label).toBe('2026-08-12T01:00:00.000Z')
    expect(version.wordCount).toBe(3)
  })

  it('uses the given label when provided instead of defaulting to createdAt', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const version = makeVersion(doc, NOW, 'Save')
    expect(version.label).toBe('Save')
  })

  it('mints a non-empty id, unique across calls', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const a = makeVersion(doc, NOW)
    const b = makeVersion(doc, NOW)
    expect(a.id.length).toBeGreaterThan(0)
    expect(a.id).not.toBe(b.id)
  })

  it('clones the document: mutating the original after makeVersion leaves the snapshot untouched', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const first = doc.sections[0]
    expect(first).toBeDefined()
    if (!first) throw new Error('unreachable')

    const version = makeVersion(doc, NOW)
    expect(version.snapshot).not.toBe(doc)
    expect(version.snapshot.sections).not.toBe(doc.sections)

    // mutate the "original" after the fact via the pure update helper, then also
    // mutate a plain object field directly to prove the snapshot is not a live reference
    const mutatedLive = updateSection(doc, first.id, { body: 'mutated after save' })
    expect(version.snapshot.sections[0]?.body).toBe('')
    expect(mutatedLive.sections[0]?.body).toBe('mutated after save')

    // direct mutation of the original doc's nested array must not reach the snapshot
    doc.sections[0]!.body = 'direct mutation'
    expect(version.snapshot.sections[0]?.body).toBe('')
  })

  it('the snapshot equals the source document by value at save time', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const version = makeVersion(doc, NOW)
    expect(version.snapshot).toEqual(doc)
  })
})
