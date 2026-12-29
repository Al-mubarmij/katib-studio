import { beforeEach, describe, expect, it } from 'vitest'
import { type DocumentVersion, type StudioDocument } from '@katib/core'
import {
  appendVersion,
  clearVersions,
  getVersion,
  listVersions,
  MAX_VERSIONS_PER_DOC,
  updateVersionLabel,
} from './versionsStore'

function baseDoc(id: string): StudioDocument {
  return {
    id,
    title: `Doc ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Hook', body: '' }],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

function version(docId: string, createdAt: string, label?: string): DocumentVersion {
  return {
    id: `${docId}-${createdAt}`,
    docId,
    label: label ?? createdAt,
    createdAt,
    wordCount: 0,
    note: '',
    snapshot: baseDoc(docId),
  }
}

describe('versionsStore (the version-history checkpoint list)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('lists newest first after appending in chronological order', () => {
    appendVersion(version('a', '2026-01-01T00:00:00.000Z'))
    appendVersion(version('a', '2026-01-02T00:00:00.000Z'))
    appendVersion(version('a', '2026-01-03T00:00:00.000Z'))

    const list = listVersions('a')
    expect(list.map((v) => v.createdAt)).toEqual([
      '2026-01-03T00:00:00.000Z',
      '2026-01-02T00:00:00.000Z',
      '2026-01-01T00:00:00.000Z',
    ])
  })

  // ADR 0170: a checkpoint saved before the sources list must not restore a document of
  // the old shape into the editor, so every snapshot is read forward on the way out.
  it('reads a pre-0166 snapshot forward, folding the old source line and the retired facts', () => {
    const legacy = version('a', '2026-01-01T00:00:00.000Z')
    localStorage.setItem(
      'katib.versions.v1',
      JSON.stringify({
        a: [
          {
            ...legacy,
            snapshot: {
              ...legacy.snapshot,
              materials: [
                {
                  id: 'm1',
                  title: 'Report',
                  source: 'IAEA, 1992',
                  licenceNote: 'Web use only',
                  body: 'B',
                },
              ],
            },
          },
        ],
      }),
    )
    const material = getVersion(legacy.id)!.snapshot.materials![0]!
    expect(material.sources.map((source) => source.text)).toEqual([
      'IAEA, 1992',
      'Restrictions: Web use only',
    ])
    expect('source' in material).toBe(false)
    // A snapshot already in the new shape is handed back as the very same object.
    const fresh = version('b', '2026-02-01T00:00:00.000Z')
    appendVersion(fresh)
    expect(listVersions('b')[0]?.snapshot).toEqual(fresh.snapshot)
  })

  it('returns an empty array for a document with no versions', () => {
    expect(listVersions('nope')).toEqual([])
  })

  it('keeps versions for different documents isolated from each other', () => {
    appendVersion(version('a', '2026-01-01T00:00:00.000Z'))
    appendVersion(version('b', '2026-01-01T00:00:00.000Z'))
    appendVersion(version('b', '2026-01-02T00:00:00.000Z'))

    expect(listVersions('a')).toHaveLength(1)
    expect(listVersions('b')).toHaveLength(2)
    expect(listVersions('a').every((v) => v.docId === 'a')).toBe(true)
    expect(listVersions('b').every((v) => v.docId === 'b')).toBe(true)
  })

  it('caps at 50 versions per document, dropping the oldest first', () => {
    for (let i = 0; i < 55; i++) {
      const iso = new Date(2026, 0, 1, 0, 0, i).toISOString()
      appendVersion(version('a', iso))
    }
    const list = listVersions('a')
    expect(list).toHaveLength(50)
    // newest (i=54) survives, oldest 5 (i=0..4) were dropped
    const newestIso = new Date(2026, 0, 1, 0, 0, 54).toISOString()
    const droppedIso = new Date(2026, 0, 1, 0, 0, 0).toISOString()
    expect(list[0]?.createdAt).toBe(newestIso)
    expect(list.some((v) => v.createdAt === droppedIso)).toBe(false)
  })

  it('gets a single version by id regardless of which document it belongs to', () => {
    const v1 = version('a', '2026-01-01T00:00:00.000Z')
    const v2 = version('b', '2026-01-02T00:00:00.000Z')
    appendVersion(v1)
    appendVersion(v2)

    expect(getVersion(v1.id)).toEqual(v1)
    expect(getVersion(v2.id)).toEqual(v2)
    expect(getVersion('missing-id')).toBeUndefined()
  })

  it('clears all versions for one document without touching others', () => {
    appendVersion(version('a', '2026-01-01T00:00:00.000Z'))
    appendVersion(version('b', '2026-01-01T00:00:00.000Z'))

    clearVersions('a')

    expect(listVersions('a')).toEqual([])
    expect(listVersions('b')).toHaveLength(1)
  })

  it('clearing a document with no versions is a harmless no-op', () => {
    expect(() => clearVersions('nope')).not.toThrow()
    expect(listVersions('nope')).toEqual([])
  })

  it('renames a stored version by id, leaving the rest untouched', () => {
    const v1 = version('a', '2026-01-01T00:00:00.000Z')
    const v2 = version('a', '2026-01-02T00:00:00.000Z')
    appendVersion(v1)
    appendVersion(v2)

    updateVersionLabel(v1.id, 'Act one done')

    expect(getVersion(v1.id)?.label).toBe('Act one done')
    expect(getVersion(v2.id)?.label).toBe(v2.label)
    // Other fields on the renamed version are preserved.
    expect(getVersion(v1.id)?.createdAt).toBe(v1.createdAt)
  })

  it('renaming an unknown id is a harmless no-op', () => {
    appendVersion(version('a', '2026-01-01T00:00:00.000Z'))
    expect(() => updateVersionLabel('missing-id', 'x')).not.toThrow()
    expect(listVersions('a')).toHaveLength(1)
  })

  it('drops the oldest save before a version somebody named, or an email as it was sent', () => {
    const at = (minute: number) => new Date(Date.UTC(2026, 0, 1, 0, minute)).toISOString()
    appendVersion({ ...version('a', at(0), 'Sent, Sunday, March 7'), id: 'went-1' })
    for (let minute = 1; minute <= 60; minute++) appendVersion(version('a', at(minute)))
    const kept = listVersions('a')
    expect(kept).toHaveLength(MAX_VERSIONS_PER_DOC)
    expect(kept.at(-1)!.id).toBe('went-1')
    expect(kept[0]!.createdAt).toBe(at(60))
  })
})
