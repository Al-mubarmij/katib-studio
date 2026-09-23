/**
 * What of a shared document's history comes back to this machine when its project leaves the
 * server (S-8, `versionsToKeep`): every named version, then the newest others up to the
 * versions store's cap, newest first as the store keeps them.
 */
import { describe, expect, it } from 'vitest'
import type { DocumentVersion } from '@katib/core'
import { MAX_VERSIONS_PER_DOC } from '@/shared/persistence/versionsStore'
import { versionsToKeep } from './moveProjectToServer'

function version(minute: number, name?: string): DocumentVersion {
  const createdAt = new Date(Date.UTC(2026, 8, 24, 10, minute)).toISOString()
  return { id: `${name ? 'n' : 'v'}${minute}`, docId: 'd1', label: name ?? createdAt, createdAt, wordCount: 1, note: '', snapshot: {} as DocumentVersion['snapshot'] }
}

describe('the history a shared document brings back (S-8)', () => {
  it('keeps every named version and the newest others up to the cap, newest first', () => {
    const automatic = Array.from({ length: MAX_VERSIONS_PER_DOC + 10 }, (_, index) => version(index + 1))
    const named = [version(0, 'First draft'), version(3, 'Restored from 24 Sept, 10:02'), version(200, 'Offline changes, 13:20')]
    const kept = versionsToKeep([...automatic.slice(0, 3), ...named, ...automatic.slice(3)])

    expect(kept).toHaveLength(MAX_VERSIONS_PER_DOC)
    expect(kept.filter((one) => one.label !== one.createdAt).map((one) => one.label)).toEqual(['Offline changes, 13:20', 'Restored from 24 Sept, 10:02', 'First draft'])
    const others = kept.filter((one) => one.label === one.createdAt)
    // The newest others: the oldest thirteen are the ones left behind.
    expect(others.map((one) => one.id)).toEqual(automatic.slice(13).reverse().map((one) => one.id))
    expect(kept.map((one) => one.createdAt)).toEqual([...kept.map((one) => one.createdAt)].sort().reverse())
  })

  it('keeps all of a short history as it is', () => {
    const history = [version(2), version(1, 'Named'), version(0)]
    expect(versionsToKeep(history).map((one) => one.id)).toEqual(['v2', 'n1', 'v0'])
  })
})
