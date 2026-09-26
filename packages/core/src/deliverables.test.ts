import { describe, expect, it } from 'vitest'
import {
  assembleProductionPacket,
  canonicalProductionJson,
  preflightProductionInputs,
  productionFreshness,
  projectProductionInputs,
  validateProductionPacketRegistry,
  type DeliverableSetDefinition,
  type ProductionArtifactDefinition,
  type ProductionInputId,
  type ProductionPacketRegistry,
  type Sha256Digest,
} from './deliverables'
import { documentTwoClocks, type StudioDocument } from './document'
import type { Format } from './types'

const NOW = '2026-08-13T08:00:00.000Z'
const FORMAT: Format = {
  id: 'format.test',
  family: 'test',
  label: 'Test',
  lengthUnit: 'run-min',
  tempoWpm: 150,
  hardCap: { unit: 'run-min', max: 12, limitSource: 'A test fixture, not a published limit.' },
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'hook', label: 'Hook', hint: 'Open.' },
    { role: 'body', label: 'Body' },
  ],
  timelineLanes: ['sections', 'reels', 'held-beats'],
  previewLenses: [],
  shipPresets: [],
  deliverableSetIds: ['set.test'],
  repurposeTargets: [],
  methodTags: [],
}

function makeDocument(overrides: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'رحلة 🎬',
    formatId: FORMAT.id,
    status: 'draft',
    sections: [
      { id: 's1', role: 'hook', title: 'البداية', body: 'مرحبا بالعالم' },
      { id: 's2', role: 'body', title: 'Body', body: 'Cafe\u0301 😀', reel: true },
    ],
    materials: [{ id: 'm1', title: 'مصدر', sources: [{ id: 's1', text: 'https://example.test' }], body: 'Evidence' }],
    links: [{ id: 'l1', materialId: 'm1', sectionId: 's1', createdAt: NOW }],
    heldBeats: [{ id: 'b1', sectionId: 's1', durationSeconds: 2, intention: 'تنفّس', createdAt: NOW }],
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  }
}

const sha256: Sha256Digest = async (value) => {
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function artifact(
  id: string,
  inputs: readonly ProductionInputId[],
  overrides: Partial<ProductionArtifactDefinition> = {},
): ProductionArtifactDefinition {
  return {
    id,
    label: id,
    revision: '1',
    inputs,
    build: ({ inputs: projected }) => ({
      filename: `${id}.json`,
      mime: 'application/json',
      content: canonicalProductionJson(projected),
    }),
    ...overrides,
  }
}

function packetRegistry(
  artifacts: readonly ProductionArtifactDefinition[],
  definitionOverrides: Partial<DeliverableSetDefinition> = {},
): ProductionPacketRegistry {
  return {
    definitions: [{
      id: 'set.test',
      label: 'Test set',
      revision: '1',
      artifactIds: artifacts.map((entry) => entry.id),
      ...definitionOverrides,
    }],
    artifacts,
  }
}

async function assemble(
  document: StudioDocument,
  registry: ProductionPacketRegistry,
  format: Format = FORMAT,
) {
  return assembleProductionPacket({
    document,
    format,
    definitionId: 'set.test',
    registry,
    generatedAt: NOW,
    sha256,
  })
}

describe('Production Packet projections and stamps', () => {
  it('uses locale-independent UTF-16 code-unit order for adversarial object keys', () => {
    const value = Object.fromEntries([
      ['ä', 1], ['Z', 2], ['a', 3], ['\u{10000}', 4], ['\uffff', 5], ['A', 6],
    ])
    expect(canonicalProductionJson(value)).toBe('{"A":6,"Z":2,"a":3,"ä":1,"𐀀":4,"￿":5}')
  })

  it('orders declared inputs canonically and produces the same digest despite registry and declaration order', async () => {
    const document = makeDocument()
    const firstArtifacts = [artifact('combined', ['runtime', 'manuscript', 'sources']), artifact('second', ['reels'])]
    const first = await assemble(document, {
      definitions: [{ id: 'set.test', label: 'Test set', revision: '1', artifactIds: ['combined', 'second'] }],
      artifacts: firstArtifacts,
    })
    const second = await assemble(document, {
      definitions: [{ id: 'set.test', label: 'Test set', revision: '1', artifactIds: ['combined', 'second'] }],
      artifacts: [artifact('unused', ['structure']), artifact('second', ['reels']), artifact('combined', ['sources', 'manuscript', 'runtime'])],
    })
    expect(first.ok).toBe(true)
    expect(second.ok).toBe(true)
    if (!first.ok || !second.ok) return
    expect(first.packet.source.inputs.map(({ id }) => id)).toEqual(['manuscript', 'reels', 'sources', 'runtime'])
    expect(second.packet.source.digest).toBe(first.packet.source.digest)
    expect(second.packet.artifacts.map(({ id }) => id)).toEqual(['combined', 'second'])
  })

  it('preserves Arabic, bidi controls, emoji, combining marks, and C0 controls through projection JSON', () => {
    const text = 'عربي\u202eLTR\u202c 😀 e\u0301 control:\u0001'
    const document = makeDocument({ sections: [{ id: 's1', title: 'Mixed', body: text }] })
    const projection = projectProductionInputs(document, FORMAT, ['manuscript'])[0]
    const parsed = JSON.parse(canonicalProductionJson(projection)) as {
      value: { sections: { body: string }[] }
    }
    expect(parsed.value.sections[0]?.body).toBe(text)
    expect(parsed.value.sections[0]?.body.length).toBe(text.length)
  })

  it.each([
    ['manuscript', (doc: StudioDocument) => ({ ...doc, sections: doc.sections.map((section, index) => index === 0 ? { ...section, body: `${section.body}!` } : section) })],
    ['structure', (doc: StudioDocument) => ({ ...doc, sections: doc.sections.map((section, index) => index === 0 ? { ...section, role: 'opening' } : section) })],
    ['reels', (doc: StudioDocument) => ({ ...doc, sections: doc.sections.map((section, index) => index === 0 ? { ...section, reel: true } : section) })],
    ['sources', (doc: StudioDocument) => ({ ...doc, materials: (doc.materials ?? []).map((material) => ({ ...material, body: `${material.body}!` })) })],
    ['runtime', (doc: StudioDocument) => ({ ...doc, heldBeats: (doc.heldBeats ?? []).map((beat) => ({ ...beat, durationSeconds: beat.durationSeconds + 1 })) })],
  ] as const)('reports a factual %s input change and clears again after reversion', async (inputId, change) => {
    const document = makeDocument()
    const registry = packetRegistry([artifact('only', [inputId])])
    const original = await assemble(document, registry)
    const changed = await assemble(change(document), registry)
    const reverted = await assemble(structuredClone(document), registry)
    expect(original.ok && changed.ok && reverted.ok).toBe(true)
    if (!original.ok || !changed.ok || !reverted.ok) return
    expect(productionFreshness(original.packet.source, changed.packet.source).reasons).toContainEqual(
      expect.objectContaining({ kind: 'input-changed', inputId }),
    )
    expect(productionFreshness(original.packet.source, reverted.packet.source)).toEqual({ current: true, reasons: [] })
  })

  it('does not stale a manuscript-only packet for comments or bookkeeping timestamps', async () => {
    const document = makeDocument()
    const registry = packetRegistry([artifact('script', ['manuscript'])])
    const original = await assemble(document, registry)
    const changed = await assemble({
      ...document,
      updatedAt: '2026-08-13T09:00:00.000Z',
      comments: [{
        id: 'c1',
        anchor: { id: 'a1', sectionId: 's1', start: 0, end: 1, quote: 'م', prefix: '', suffix: 'رحبا بالعالم', state: 'attached' },
        body: 'Unrelated comment',
        state: 'open',
        createdAt: NOW,
        updatedAt: NOW,
      }],
    }, registry)
    expect(original.ok && changed.ok).toBe(true)
    if (!original.ok || !changed.ok) return
    expect(productionFreshness(original.packet.source, changed.packet.source)).toEqual({ current: true, reasons: [] })
  })

  it('names definition and builder revision changes independently', async () => {
    const document = makeDocument()
    const original = await assemble(document, packetRegistry([artifact('script', ['manuscript'])]))
    const definitionChanged = await assemble(document, packetRegistry(
      [artifact('script', ['manuscript'])],
      { revision: '2' },
    ))
    const builderChanged = await assemble(document, packetRegistry([
      artifact('script', ['manuscript'], { revision: '2' }),
    ]))
    expect(original.ok && definitionChanged.ok && builderChanged.ok).toBe(true)
    if (!original.ok || !definitionChanged.ok || !builderChanged.ok) return
    expect(productionFreshness(original.packet.source, definitionChanged.packet.source).reasons).toContainEqual(
      expect.objectContaining({ kind: 'definition-changed' }),
    )
    expect(productionFreshness(original.packet.source, builderChanged.packet.source).reasons).toContainEqual(
      expect.objectContaining({ kind: 'builder-changed', artifactId: 'script', previousRevision: '1', currentRevision: '2' }),
    )
  })

  it('does not mutate source records even when a builder mutates its detached input', async () => {
    const document = makeDocument()
    const before = structuredClone(document)
    const mutator = artifact('mutator', ['manuscript'], {
      build: ({ inputs }) => {
        const projected = inputs.manuscript as { sections: { body: string }[] }
        projected.sections[0]!.body = 'builder mutation'
        return { filename: 'safe.txt', mime: 'text/plain', content: projected.sections[0]!.body }
      },
    })
    const result = await assemble(document, packetRegistry([mutator]))
    expect(result.ok).toBe(true)
    expect(document).toEqual(before)
  })

  it('captures one immutable invocation before a deferred SHA call can expose caller mutations', async () => {
    const document = makeDocument()
    const registry = packetRegistry([artifact('script', ['manuscript', 'runtime'])])
    const format = structuredClone(FORMAT)
    const pristineDocument = structuredClone(document)
    const pristineFormat = structuredClone(format)
    const pristineRegistry = packetRegistry([artifact('script', ['manuscript', 'runtime'])])
    let release: (() => void) | undefined
    let first = true
    const deferredSha: Sha256Digest = (value) => {
      if (!first) return sha256(value)
      first = false
      return new Promise((resolve) => {
        release = () => { void Promise.resolve(sha256(value)).then(resolve) }
      })
    }
    const pending = assembleProductionPacket({
      document, format, definitionId: 'set.test', registry, generatedAt: NOW, sha256: deferredSha,
    })

    document.title = 'MUTATED'
    document.sections[0]!.body = 'MUTATED'
    format.tempoWpm = 1
    format.deliverableSetIds!.splice(0)
    const mutableDefinition = registry.definitions[0] as DeliverableSetDefinition
    ;(mutableDefinition as { label: string }).label = 'MUTATED'
    ;(mutableDefinition.artifactIds as string[]).splice(0, 1, 'missing')
    const mutableArtifact = registry.artifacts[0] as ProductionArtifactDefinition
    ;(mutableArtifact.inputs as ProductionInputId[]).splice(0, 2, 'sources')
    mutableArtifact.build = () => ({ filename: 'mutated.txt', mime: 'text/plain', content: 'MUTATED' })
    release?.()

    const raced = await pending
    const baseline = await assembleProductionPacket({
      document: pristineDocument,
      format: pristineFormat,
      definitionId: 'set.test',
      registry: pristineRegistry,
      generatedAt: NOW,
      sha256,
    })
    expect(raced.ok && baseline.ok).toBe(true)
    if (!raced.ok || !baseline.ok) return
    expect(raced.packet.source).toEqual(baseline.packet.source)
    expect(raced.packet.artifacts).toEqual(baseline.packet.artifacts)
    expect(raced.packet.output).toEqual(baseline.packet.output)
  })

  it('records deterministic artifact and packet output digests, including actual bytes', async () => {
    const registryA = packetRegistry([artifact('script', ['manuscript'], {
      build: () => ({ filename: 'script.txt', mime: 'text/plain', content: 'version A' }),
    })])
    const registryB = packetRegistry([artifact('script', ['manuscript'], {
      build: () => ({ filename: 'script.txt', mime: 'text/plain', content: 'version B' }),
    })])
    const first = await assemble(makeDocument(), registryA)
    const repeat = await assemble(makeDocument(), registryA)
    const changedBytes = await assemble(makeDocument(), registryB)
    expect(first.ok && repeat.ok && changedBytes.ok).toBe(true)
    if (!first.ok || !repeat.ok || !changedBytes.ok) return
    expect(first.packet.output).toEqual(repeat.packet.output)
    expect(first.packet.artifacts[0]!.digest).toBe(first.packet.output.artifacts[0]!.digest)
    expect(first.packet.source.digest).toBe(changedBytes.packet.source.digest)
    expect(first.packet.artifacts[0]!.digest).not.toBe(changedBytes.packet.artifacts[0]!.digest)
    expect(first.packet.output.digest).not.toBe(changedBytes.packet.output.digest)
  })

  it('digests exact Uint8Array bytes and detaches returned binary content from the builder buffer', async () => {
    const builderBytes = new Uint8Array([0, 255, 1, 128])
    const binary = (bytes: Uint8Array) => packetRegistry([artifact('binary', ['manuscript'], {
      build: () => ({ filename: 'packet.bin', mime: 'application/octet-stream', content: bytes }),
    })])
    const first = await assemble(makeDocument(), binary(builderBytes))
    const changed = await assemble(makeDocument(), binary(new Uint8Array([0, 255, 2, 128])))
    expect(first.ok && changed.ok).toBe(true)
    if (!first.ok || !changed.ok) return
    builderBytes[0] = 99
    expect([...first.packet.artifacts[0]!.content as Uint8Array]).toEqual([0, 255, 1, 128])
    expect(first.packet.source.digest).toBe(changed.packet.source.digest)
    expect(first.packet.artifacts[0]!.digest).not.toBe(changed.packet.artifacts[0]!.digest)
    expect(first.packet.output.digest).not.toBe(changed.packet.output.digest)
  })
})

/* ------------------------------------------------------------------------- *
 * THE HONEST CLOCK reaches the package (ADR 0042 §3). Before this, the
 * `'runtime'` family's projection ignored the writer's pace entirely, so a
 * recipient reading it could disagree with the status bar. `pace` is now
 * threaded from `AssembleProductionPacketOptions` through to
 * `documentTwoClocks` — proved here by checking the packet's own numbers
 * against `documentTwoClocks` called with that SAME pace, directly.
 * ------------------------------------------------------------------------- */
describe('the honest clock reaches the runtime projection (ADR 0042 §3)', () => {
  it('produces runtime numbers IDENTICAL to documentTwoClocks called with the same pace', () => {
    const document = makeDocument()
    const pace = { speakingWpm: 120 }
    const projection = projectProductionInputs(document, FORMAT, ['runtime'], pace)[0]
    const value = projection?.value as { clocks: unknown; speakingBasis: { wpm: number; rung: string } }
    expect(value.clocks).toEqual(documentTwoClocks(document, FORMAT, pace))
    // `speakingBasis` names the SAME wpm the clocks object counted at, not a fourth
    // number of its own.
    expect(value.speakingBasis.wpm).toBe(documentTwoClocks(document, FORMAT, pace).speakingWpm)
    expect(value.speakingBasis.rung).toBe('writer')
  })

  it('with no pace supplied, behaves exactly as an absent third argument always did', () => {
    const document = makeDocument()
    const withNoArgument = projectProductionInputs(document, FORMAT, ['runtime'])
    const withExplicitUndefined = projectProductionInputs(document, FORMAT, ['runtime'], undefined)
    expect(withNoArgument).toEqual(withExplicitUndefined)
  })

  it('assembleProductionPacket threads `pace` through to the runtime family it declares', async () => {
    const document = makeDocument()
    const pace = { speakingWpm: 100 }
    const registry = packetRegistry([artifact('runtime-only', ['runtime'])])
    const withPace = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: 'set.test',
      registry,
      generatedAt: NOW,
      sha256,
      pace,
    })
    const withoutPace = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: 'set.test',
      registry,
      generatedAt: NOW,
      sha256,
    })
    expect(withPace.ok && withoutPace.ok).toBe(true)
    if (!withPace.ok || !withoutPace.ok) return
    // Different pace, same document and Format: the source stamp's own `runtime` input
    // digest must differ, because the artifact it stamps genuinely differs now.
    const runtimeDigest = (packet: typeof withPace.packet) =>
      packet.source.inputs.find((entry) => entry.id === 'runtime')?.digest
    expect(runtimeDigest(withPace.packet)).not.toBe(runtimeDigest(withoutPace.packet))
  })
})

describe('Production Packet validation and fail-closed assembly', () => {
  it('fails closed when document and supplied Format identities differ', async () => {
    const result = await assemble(makeDocument({ formatId: 'format.other' }), packetRegistry([artifact('script', ['manuscript'])]))
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.map(({ code }) => code)).toContain('packet.format-mismatch')
  })

  it('fails closed when the selected set is not declared by the supplied Format', async () => {
    const result = await assemble(
      makeDocument(),
      packetRegistry([artifact('script', ['manuscript'])]),
      { ...FORMAT, deliverableSetIds: [] },
    )
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.map(({ code }) => code)).toContain('registry.definition-not-declared')
    // The writer's own names (Format.label, the definition's own label), never the
    // internal ids (2026-09-25 fix, surface audit "bugs found in passing") — the same
    // pair `publish.ts`'s own preflight states ahead of time with "same id, same
    // sentence" (readAndRecord.test.ts covers that other half).
    const found = result.issues.find((entry) => entry.code === 'registry.definition-not-declared')
    expect(found?.message).toBe('Format “Test” does not declare Deliverable Set “Test set”.')
  })

  it('rejects a registered Deliverable Set with no artifacts before building', async () => {
    const result = await assemble(makeDocument(), packetRegistry([], { artifactIds: [] }))
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.map(({ code }) => code)).toContain('registry.invalid-definition')
  })

  it.each([
    ['definitions registry', { definitions: null, artifacts: [] }],
    ['artifacts registry', { definitions: [], artifacts: {} }],
    ['definition record', { definitions: [null], artifacts: [] }],
    ['artifact record', { definitions: [{ id: 'set.test', label: 'Set', revision: '1', artifactIds: ['x'] }], artifacts: [null] }],
    ['artifactIds value', { definitions: [{ id: 'set.test', label: 'Set', revision: '1', artifactIds: {} }], artifacts: [] }],
    ['artifact inputs value', { definitions: [{ id: 'set.test', label: 'Set', revision: '1', artifactIds: ['x'] }], artifacts: [{ id: 'x', label: 'X', revision: '1', inputs: {}, build: () => ({ filename: 'x', mime: 'text/plain', content: 'x' }) }] }],
  ])('fails closed instead of throwing for malformed runtime %s', async (_label, malformed) => {
    const result = await assembleProductionPacket({
      document: makeDocument(),
      format: FORMAT,
      definitionId: 'set.test',
      registry: malformed as unknown as ProductionPacketRegistry,
      generatedAt: NOW,
      sha256,
    })
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.some(({ code }) => code === 'registry.invalid-registry' || code === 'registry.invalid-definition' || code === 'registry.invalid-artifact')).toBe(true)
  })

  it('rejects unknown definitions and artifact references before builders run', async () => {
    let built = false
    const registry: ProductionPacketRegistry = {
      definitions: [{ id: 'set.other', label: 'Other', revision: '1', artifactIds: ['missing'] }],
      artifacts: [artifact('unused', ['manuscript'], { build: () => {
        built = true
        return { filename: 'unused.txt', mime: 'text/plain', content: 'unused' }
      } })],
    }
    const result = await assembleProductionPacket({
      document: makeDocument(), format: FORMAT, definitionId: 'set.test', registry, generatedAt: NOW, sha256,
    })
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.map(({ code }) => code)).toEqual(expect.arrayContaining([
      'registry.unknown-definition', 'registry.unknown-artifact-reference',
    ]))
    expect(built).toBe(false)
  })

  it('reports duplicate definitions, artifacts, and artifact references with stable sorted ids', () => {
    const one = artifact('same', ['manuscript'])
    const issues = validateProductionPacketRegistry({
      definitions: [
        { id: 'set', label: 'Set', revision: '1', artifactIds: ['same', 'same'] },
        { id: 'set', label: 'Set again', revision: '1', artifactIds: [] },
      ],
      artifacts: [one, { ...one }],
    })
    expect(issues.map(({ code }) => code)).toEqual(expect.arrayContaining([
      'registry.duplicate-definition', 'registry.duplicate-artifact', 'registry.duplicate-artifact-reference',
    ]))
    expect(issues.map(({ id }) => id).toSorted()).toEqual(issues.map(({ id }) => id))
  })

  it.each([
    ['empty output', [artifact('empty', ['manuscript'], { build: () => ({ filename: 'empty.txt', mime: 'text/plain', content: '  ' }) })], 'artifact.empty-output'],
    ['duplicate filename', [
      artifact('one', ['manuscript'], { build: () => ({ filename: 'same.txt', mime: 'text/plain', content: 'one' }) }),
      artifact('two', ['manuscript'], { build: () => ({ filename: 'same.txt', mime: 'text/plain', content: 'two' }) }),
    ], 'artifact.duplicate-filename'],
    ['builder failure', [artifact('throws', ['manuscript'], { build: () => { throw new Error('boom') } })], 'artifact.build-failed'],
  ] as const)('returns no partial packet for %s', async (_label, artifacts, code) => {
    const result = await assemble(makeDocument(), packetRegistry(artifacts))
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.map((entry) => entry.code)).toContain(code)
  })

  it('rejects unsafe leaf names and case-folded filename collisions', async () => {
    const unsafeNames = [
      '../script.txt', '/tmp/script.txt', 'folder\\script.txt', 'bad:name.txt', 'bad<name>.txt',
      'bad|name.txt', 'bad?name.txt', 'bad*name.txt', 'trailing.', 'trailing ', 'CON', 'con.txt',
      'PRN.md', 'AUX.json', 'nul.bin', 'COM1.log', 'com9', 'LPT1.txt', 'lpt9.csv',
    ]
    for (const [index, filename] of unsafeNames.entries()) {
      const unsafe = await assemble(makeDocument(), packetRegistry([
        artifact(`unsafe-${index}`, ['manuscript'], { build: () => ({ filename, mime: 'text/plain', content: 'x' }) }),
      ]))
      expect(unsafe.issues.map(({ code }) => code, filename)).toContain('artifact.unsafe-filename')
      expect(unsafe).toMatchObject({ ok: false, packet: null })
    }

    const collision = await assemble(makeDocument(), packetRegistry([
      artifact('one', ['manuscript'], { build: () => ({ filename: 'Report.TXT', mime: 'text/plain', content: 'one' }) }),
      artifact('two', ['manuscript'], { build: () => ({ filename: 'report.txt', mime: 'text/plain', content: 'two' }) }),
    ]))
    expect(collision.issues.map(({ code }) => code)).toContain('artifact.duplicate-filename')
    expect(collision).toMatchObject({ ok: false, packet: null })
  })

  it('fails closed when the injected digest is not SHA-256-shaped', async () => {
    const result = await assembleProductionPacket({
      document: makeDocument(),
      format: FORMAT,
      definitionId: 'set.test',
      registry: packetRegistry([artifact('script', ['manuscript'])]),
      generatedAt: NOW,
      sha256: () => 'not-a-sha-256',
    })
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.map(({ code }) => code)).toContain('packet.invalid-digest')
  })

  it('checks only relevant families, but blocks dangling source and Held Beat owners when declared', () => {
    const invalid = makeDocument({
      links: [{ id: 'dangling', materialId: 'missing-material', sectionId: 'missing-section', createdAt: NOW }],
      heldBeats: [{ id: 'bad-beat', sectionId: 'missing-section', durationSeconds: 2, createdAt: NOW }],
    })
    expect(preflightProductionInputs(invalid, FORMAT, ['manuscript'])).toEqual([])
    const issues = preflightProductionInputs(invalid, FORMAT, ['sources', 'runtime'])
    expect(issues.map(({ code }) => code)).toEqual(expect.arrayContaining([
      'input.dangling-lineage-material',
      'input.dangling-lineage-section',
      'input.held-beat-integrity',
    ]))
  })

  it('blocks ambiguous source identity before exact-link owner maps can be trusted', () => {
    const invalid = makeDocument({
      sections: [
        { id: 's1', title: 'One', body: 'one' },
        { id: 's1', title: 'Two', body: 'two' },
      ],
      materials: [
        { id: '', title: 'Blank', sources: [], body: 'blank' },
        { id: 'm1', title: 'One', sources: [], body: 'one' },
        { id: 'm1', title: 'Two', sources: [], body: 'two' },
      ],
      links: [
        { id: '', materialId: 'm1', sectionId: 's1', createdAt: 'not-iso' },
        { id: 'l2', materialId: 'm1', sectionId: 's1', createdAt: NOW },
        { id: 'l2', materialId: 'm1', sectionId: 's1', createdAt: NOW },
      ],
    })
    const codes = preflightProductionInputs(invalid, FORMAT, ['sources']).map(({ code }) => code)
    expect(codes).toEqual(expect.arrayContaining([
      'input.invalid-material-id',
      'input.duplicate-material-id',
      'input.duplicate-section-id',
      'input.invalid-lineage-id',
      'input.duplicate-lineage-id',
      'input.duplicate-lineage-pair',
      'input.invalid-lineage-timestamp',
    ]))
  })

  it.each(['runtime', 'reels'] as const)('fails closed on blank and duplicate Section ids for %s-only output', async (inputId) => {
    const document = makeDocument({
      sections: [
        { id: '', title: 'Blank', body: 'blank', reel: true },
        { id: 'same', title: 'One', body: 'one', reel: true },
        { id: 'same', title: 'Two', body: 'two', reel: true },
      ],
      heldBeats: [],
      links: [],
    })
    const result = await assemble(document, packetRegistry([artifact('only', [inputId])]))
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.map(({ code }) => code)).toEqual(expect.arrayContaining([
      'input.invalid-section-id', 'input.duplicate-section-id',
    ]))

    const combined = preflightProductionInputs(document, FORMAT, [inputId, 'sources'])
    expect(combined.filter(({ code }) => code === 'input.invalid-section-id')).toHaveLength(1)
    expect(combined.filter(({ code }) => code === 'input.duplicate-section-id')).toHaveLength(1)
  })

  it('blocks dangling exact-link owners and preserves detached endpoints as factual warnings', async () => {
    const base = {
      id: 'link-1',
      createdAt: NOW,
      material: { id: 'ma-1', materialId: 'missing', start: 0, end: 1, quote: 'E', prefix: '', suffix: '', state: 'attached' as const },
      manuscript: { id: 'sa-1', sectionId: 's1', start: 0, end: 1, quote: 'م', prefix: '', suffix: '', state: 'detached' as const },
    }
    const document = makeDocument({ passageLinks: [base] })
    const result = await assemble(document, packetRegistry([artifact('sources', ['sources'])]))
    expect(result).toMatchObject({ ok: false, packet: null })
    expect(result.issues.map(({ code }) => code)).toEqual(expect.arrayContaining([
      'input.passage-link-integrity',
      'input.detached-manuscript-passage',
    ]))
    expect(result.issues.find(({ code }) => code === 'input.detached-manuscript-passage')?.severity).toBe('warning')
  })

  it('keeps a link to a removed material as a factual warning, never a block (ADR 0244 §6)', async () => {
    // Removing a material detaches the writing's links to it; the material is gone and
    // the detached endpoint keeps its quote. That is a warning to read, not a packet refused.
    const removed = {
      id: 'link-1',
      createdAt: NOW,
      material: { id: 'ma-1', materialId: 'removed', start: 0, end: 1, quote: 'E', prefix: '', suffix: '', state: 'detached' as const },
      manuscript: { id: 'sa-1', sectionId: 's1', start: 0, end: 1, quote: 'م', prefix: '', suffix: '', state: 'detached' as const },
    }
    const document = makeDocument({ passageLinks: [removed] })
    const result = await assemble(document, packetRegistry([artifact('sources', ['sources'])]))
    expect(result.ok).toBe(true)
    expect(result.issues.map(({ code }) => code)).not.toContain('input.passage-link-integrity')
    expect(result.issues.find(({ code }) => code === 'input.detached-material-passage')?.severity).toBe('warning')
  })
})
