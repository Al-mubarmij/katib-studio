import { describe, expect, it } from 'vitest'
import {
  assembleProductionPacket,
  canonicalProductionJson,
  createDocument,
  type ProductionArtifactDefinition,
  type Sha256Digest,
} from '@katib/core'
import {
  createDeliverableSetRegistry,
  deliverableSetsForFormat,
  findDeliverableSet,
  findFormat,
  formatFor,
  listDeliverableSets,
  listFormats,
} from '@katib/packs'

const NOW = '2026-08-13T08:00:00.000Z'
const sha256: Sha256Digest = async (value) => {
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

describe('recipient-neutral pack seams', () => {
  it('keeps strict lookup separate from the established fallback lookup', () => {
    const long = listFormats()[0]!
    expect(findFormat(long.id)).toBe(long)
    expect(findFormat('format.unknown')).toBeUndefined()
    expect(formatFor('format.unknown')).toBe(long)
  })

  it('ships no first-party Deliverable Set or Format declaration before recipient proof', () => {
    expect(listDeliverableSets()).toEqual([])
    expect(findDeliverableSet('set.unknown')).toBeUndefined()
    for (const format of listFormats()) {
      expect(format.deliverableSetIds ?? []).toEqual([])
      expect(deliverableSetsForFormat(format)).toEqual({ definitions: [], unknownIds: [] })
    }
  })

  it('validates synthetic registries and reports unknown Format references without hiding them', () => {
    const valid = createDeliverableSetRegistry([
      { id: 'set.synthetic', label: 'Synthetic', revision: '1', artifactIds: ['manifest'] },
    ])
    expect(valid.ok).toBe(true)
    if (!valid.ok) return
    expect(valid.registry.forFormat({
      ...listFormats()[0]!,
      deliverableSetIds: ['set.synthetic', 'set.missing'],
    })).toEqual({
      definitions: [{ id: 'set.synthetic', label: 'Synthetic', revision: '1', artifactIds: ['manifest'] }],
      unknownIds: ['set.missing'],
    })

    const invalid = createDeliverableSetRegistry([
      { id: 'set.same', label: 'One', revision: '1', artifactIds: [] },
      { id: 'set.same', label: 'Two', revision: '1', artifactIds: [] },
    ])
    expect(invalid).toMatchObject({ ok: false, registry: null })
    expect(invalid.issues.map(({ code }) => code)).toContain('invalid-definition')

    const malformed = createDeliverableSetRegistry(null as unknown as [])
    expect(malformed).toMatchObject({ ok: false, registry: null })
  })
})

describe('all first-party Formats use one generic foundation path', () => {
  it.each(listFormats())('assembles a synthetic packet for $id without a Format-id switch', async (format) => {
    const document = createDocument(format, { id: `doc-${format.id}`, title: `Draft ${format.label}`, now: NOW })
    document.sections[0]!.body = `Words for ${format.label}`
    const syntheticFormat = { ...format, deliverableSetIds: ['set.synthetic'] }
    const definition = { id: 'set.synthetic', label: 'Synthetic', revision: '1', artifactIds: ['manifest'] }
    const artifact: ProductionArtifactDefinition = {
      id: 'manifest',
      label: 'Manifest',
      revision: '1',
      inputs: ['manuscript', 'structure', 'reels', 'sources', 'runtime'],
      build: ({ inputs }) => ({
        filename: 'manifest.json',
        mime: 'application/json',
        content: canonicalProductionJson(inputs),
      }),
    }
    const result = await assembleProductionPacket({
      document,
      format: syntheticFormat,
      definitionId: definition.id,
      registry: { definitions: [definition], artifacts: [artifact] },
      generatedAt: NOW,
      sha256,
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.packet.source.formatId).toBe(format.id)
    expect(result.packet.source.inputs.map(({ id }) => id)).toEqual([
      'manuscript', 'structure', 'reels', 'sources', 'runtime',
    ])
    expect(result.packet.artifacts).toHaveLength(1)
  })
})
