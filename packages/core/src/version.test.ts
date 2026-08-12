import { describe, expect, it } from 'vitest'
import { buildVersionTree, makeVersion } from './version'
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

  it('records the parentId when given, and omits it (undefined) when not', () => {
    const doc = createDocument(FORMAT, { now: NOW })
    const root = makeVersion(doc, NOW)
    expect(root.parentId).toBeUndefined()
    const child = makeVersion(doc, NOW, undefined, root.id)
    expect(child.parentId).toBe(root.id)
  })
})

describe('buildVersionTree', () => {
  const doc = createDocument(FORMAT, { now: NOW })
  const at = (n: number) => `2026-08-1${n}T00:00:00.000Z`

  it('nests a linear chain deepest-last, each step one level down', () => {
    const v1 = makeVersion(doc, at(1), 'first')
    const v2 = makeVersion(doc, at(2), undefined, v1.id)
    const v3 = makeVersion(doc, at(3), undefined, v2.id)

    // Passed newest-first, the way the store keeps them.
    const tree = buildVersionTree([v3, v2, v1])
    expect(tree).toHaveLength(1)
    const root = tree[0]!
    expect(root.version.id).toBe(v1.id)
    expect(root.depth).toBe(0)
    expect(root.children).toHaveLength(1)
    const mid = root.children[0]!
    expect(mid.version.id).toBe(v2.id)
    expect(mid.depth).toBe(1)
    expect(mid.children).toHaveLength(1)
    const leaf = mid.children[0]!
    expect(leaf.version.id).toBe(v3.id)
    expect(leaf.depth).toBe(2)
    expect(leaf.children).toHaveLength(0)
  })

  it('branches: one node with two children, siblings newest first', () => {
    const root = makeVersion(doc, at(1), 'root')
    const older = makeVersion(doc, at(2), 'branch A', root.id)
    const newer = makeVersion(doc, at(3), 'branch B', root.id)

    const tree = buildVersionTree([newer, older, root])
    expect(tree).toHaveLength(1)
    const r = tree[0]!
    expect(r.version.id).toBe(root.id)
    expect(r.children.map((c) => c.version.id)).toEqual([newer.id, older.id])
    expect(r.children.every((c) => c.depth === 1)).toBe(true)
  })

  it('treats a version whose parentId matches nothing as a root', () => {
    const orphan = makeVersion(doc, at(2), 'orphan', 'does-not-exist')
    const tree = buildVersionTree([orphan])
    expect(tree).toHaveLength(1)
    expect(tree[0]!.version.id).toBe(orphan.id)
    expect(tree[0]!.depth).toBe(0)
  })

  it('orders roots newest first regardless of input order', () => {
    const a = makeVersion(doc, at(1), 'a')
    const b = makeVersion(doc, at(2), 'b')
    const c = makeVersion(doc, at(3), 'c')

    const tree = buildVersionTree([a, c, b])
    expect(tree.map((n) => n.version.id)).toEqual([c.id, b.id, a.id])
  })

  it('returns an empty list for no versions', () => {
    expect(buildVersionTree([])).toEqual([])
  })
})
