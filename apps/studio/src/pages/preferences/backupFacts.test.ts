import { describe, expect, it } from 'vitest'
import { describeAutomaticBackup, formatStorageEstimate, storagePersistedSentence } from './backupFacts'

describe('describeAutomaticBackup — every reachable state, one sentence function', () => {
  it('states plainly that the browser cannot offer a folder at all', () => {
    expect(describeAutomaticBackup({ kind: 'unsupported' }, {})).toMatch(
      /cannot keep a backup folder/i,
    )
  })

  it('invites choosing a folder when none is connected', () => {
    expect(describeAutomaticBackup({ kind: 'none' }, {})).toMatch(/none yet — choose a backup folder/i)
  })

  it('states a connected folder with nothing written yet', () => {
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, {})).toBe(
      'Connected to “MyBackups”. No backup written yet.',
    )
  })

  it('names the last successful automatic backup and its folder', () => {
    const record = {
      lastSuccessAt: '2026-08-26T10:00:00.000Z',
      lastSuccessOrigin: 'automatic' as const,
      lastSuccessFolderName: 'MyBackups',
    }
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, record)).toMatch(
      /^Last backup: .+ to “MyBackups”\.$/,
    )
  })

  it('never credits a MANUAL export as an automatic backup', () => {
    const record = {
      lastSuccessAt: '2026-08-26T10:00:00.000Z',
      lastSuccessOrigin: 'manual' as const,
    }
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, record)).toBe(
      'Connected to “MyBackups”. No backup written yet.',
    )
  })

  it('names a failure that is newer than the last success', () => {
    const record = {
      lastSuccessAt: '2026-08-25T10:00:00.000Z',
      lastSuccessOrigin: 'automatic' as const,
      lastFailureAt: '2026-08-26T10:00:00.000Z',
      lastFailureReason: 'disk full',
    }
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, record)).toMatch(
      /^Last backup failed .+ — disk full\.$/,
    )
  })

  it('prefers a success that is newer than an old failure', () => {
    const record = {
      lastSuccessAt: '2026-08-26T10:00:00.000Z',
      lastSuccessOrigin: 'automatic' as const,
      lastFailureAt: '2026-08-20T10:00:00.000Z',
      lastFailureReason: 'disk full (resolved)',
    }
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, record)).toMatch(
      /^Last backup: .+ to “MyBackups”\.$/,
    )
  })

  it('states a paused folder, naming the reconnect action', () => {
    expect(
      describeAutomaticBackup({ kind: 'paused', name: 'MyBackups', reason: 'prompt' }, {}),
    ).toBe('Paused — reconnect “MyBackups” to resume automatic backups.')
  })

  it('a paused folder still names its last successful backup, if any', () => {
    const record = {
      lastSuccessAt: '2026-08-26T10:00:00.000Z',
      lastSuccessOrigin: 'automatic' as const,
    }
    expect(
      describeAutomaticBackup({ kind: 'paused', name: 'MyBackups', reason: 'denied' }, record),
    ).toMatch(/^Paused — reconnect “MyBackups” to resume automatic backups\. Last backup: .+\.$/)
  })
})

describe('storagePersistedSentence — one honest sentence per state (ADR 0114)', () => {
  it('never claims outright safety, and never conflates unsupported with denied', () => {
    expect(storagePersistedSentence(true)).toMatch(/protected/i)
    expect(storagePersistedSentence(true)).not.toMatch(/safe/i)
    // ADR 0162 point 6 (the owner, 2026-09-27): the "false" sentence is a fact, never a
    // caution — no "clear", no "lose", no "risk".
    expect(storagePersistedSentence(false)).not.toMatch(/clear|lose|lost|risk/i)
    // ADR 0114 addendum: it answers the owner's own question — what moves this. It names
    // what browsers COUNT, and never promises that installing earns the grant.
    expect(storagePersistedSentence(false)).toMatch(/installing the studio as an app/i)
    expect(storagePersistedSentence(false)).toMatch(/browsers decide this themselves/i)
    expect(storagePersistedSentence(false)).not.toMatch(/will be protected/i)
    expect(storagePersistedSentence('unsupported')).toMatch(/does not report/i)
    expect(storagePersistedSentence(null)).toBe('Not checked yet.')
    // The four states are four different sentences — no two collapse into one.
    const sentences = [true, false, 'unsupported', null].map((s) =>
      storagePersistedSentence(s as Parameters<typeof storagePersistedSentence>[0]),
    )
    expect(new Set(sentences).size).toBe(4)
  })
})

describe('formatStorageEstimate — plain labeled values, never a bar or a percentage (ADR 0114)', () => {
  it('states unsupported plainly', () => {
    expect(formatStorageEstimate('unsupported')).toBe(
      'This browser does not report how much storage is used or available.',
    )
  })

  it('rounds to whole MB used and whole GB available', () => {
    expect(formatStorageEstimate({ usedBytes: 12_582_912, quotaBytes: 62_277_025_792 })).toBe(
      '12 MB used, of about 58 GB available.',
    )
  })

  it('never prints a misleading "0 MB" or "0 GB" for a real, small amount', () => {
    expect(formatStorageEstimate({ usedBytes: 500, quotaBytes: 500_000 })).toBe(
      '<1 MB used, of about <1 MB available.',
    )
  })

  it('never renders a percentage or any bar-shaped figure — plain labeled values only (ADR 0004)', () => {
    const text = formatStorageEstimate({ usedBytes: 12_582_912, quotaBytes: 62_277_025_792 })
    expect(text).not.toMatch(/%/)
  })
})
