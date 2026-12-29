import { describe, expect, it } from 'vitest'
import {
  assembleProductionPacket,
  canonicalProductionJson,
  createDocument,
  PUBLISH_SERIALIZERS,
  type ProductionArtifactDefinition,
  type Sha256Digest,
} from '@katib/core'
import {
  LONG_VIDEO_PUBLISH_RECIPE,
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

const SETS_BY_FORMAT: Record<string, string[]> = {
  'format.long-video': ['publish.long-video'],
  'format.short-video': ['publish.long-video'],
  'format.newsletter': ['publish.long-video', 'publish.campaign'],
  'format.thread': ['publish.long-video', 'publish.campaign'],
  'format.article': ['publish.long-video', 'publish.campaign'],
  'format.message': ['publish.campaign'],
  // The campaign's ad assets (ADR 0206): the copy deck and nothing else. A video job has
  // no use for a search ad, so unlike the three written Formats above they name one set.
  'format.google-search-ad': ['publish.campaign'],
  'format.microsoft-search-ad': ['publish.campaign'],
  'format.meta-ad': ['publish.campaign'],
  // One job kind only, like the Message: a naming sheet belongs to a campaign's hand off
  // and to no video's job (ADR 0207).
  'format.naming': ['publish.campaign'],
  // The Line sheet belongs to a campaign's hand off and to no video's job (ADR 0214),
  // for the Message's reason: nothing in a video's script is a positioning line.
  'format.lines': ['publish.campaign'],
  // The landing page (ADR 0211): the copy deck and nothing else, like the ads beside it.
  'format.landing-page': ['publish.campaign'],
  // The campaign's web page (ADR 0210): the copy deck and nothing else. A video job has
  // no web page in it, so unlike the three written Formats above it names one set.
  'format.web-page': ['publish.campaign'],
  // Same again (ADR 0212). A product's strings are written beside a campaign's message,
  // and no video job has anything to do with them.
  'format.microcopy': ['publish.campaign'],
  // The long sales page is a campaign asset and nothing else (ADR 0216): it belongs to no
  // video's job, so it names the campaign's deck alone.
  'format.sales-page': ['publish.campaign'],
  'format.profile': ['publish.campaign'],
  'format.replies': ['publish.campaign'],
  'format.creator': ['publish.campaign'],
  // A Campaign's posts (ADR 0258) belong to its hand off and to no video's job.
  'format.instagram-post': ['publish.campaign'],
  'format.instagram-carousel': ['publish.campaign'],
  'format.instagram-reel': ['publish.campaign'],
  'format.instagram-stories': ['publish.campaign'],
  'format.note': [],
  'format.x-post': ['publish.campaign'],
  'format.x-thread': ['publish.campaign'],
  'format.tiktok-video': ['publish.campaign'],
  'format.snapchat-spotlight': ['publish.campaign'],
  'format.snapchat-stories': ['publish.campaign'],
  // Its words go to who sends it, in the Campaign's folder (ADR 0259 point 11).
  'format.phone-message': ['publish.campaign'],
  // An episode's folder is a podcast's own, and the pages about the show are not handed off (ADR 0238).
  'format.podcast-interview': ['publish.podcast'],
  'format.podcast-conversation': ['publish.podcast'],
  'format.podcast-solo': ['publish.podcast'],
  'format.podcast-template': [],
  'format.podcast-ideas': [],
  'format.podcast-questions': [],
  'format.podcast-guest': [],
  // A joke ends on a stage (ADR 0262).
  'format.jokes': [],
  'format.set': [],
  'format.gig': [],
  // A count goes with the piece written from it (ADR 0261).
  'format.count': [],
}

describe('recipient-neutral pack seams', () => {
  it('keeps strict lookup separate from the established fallback lookup', () => {
    const long = listFormats()[0]!
    expect(findFormat(long.id)).toBe(long)
    expect(findFormat('format.unknown')).toBeUndefined()
    expect(formatFor('format.unknown')).toBe(long)
  })

  it('registers one first-party Deliverable Set per production kind, and each Format names its own', () => {
    // This assertion has moved twice, and both moves are on the record. It first read
    // "ships no first-party set before recipient proof"; the proof arrived with File ▸
    // Publish (ADR 0027) — the recipient is the person the writer hands the work to — so
    // it became "there is exactly one, and it is that one". The Campaign (ADR 0158) is
    // the second move: a set belongs to a PRODUCTION KIND, so a second production kind is
    // a second set, and this is where the studio stopped having one hardcoded hand off.
    expect(listDeliverableSets().map((set) => set.id)).toEqual([
      'publish.long-video',
      'publish.campaign',
      'publish.podcast',
    ])
    expect(findDeliverableSet('set.unknown')).toBeUndefined()
    for (const id of ['publish.long-video', 'publish.campaign', 'publish.podcast']) {
      expect(findDeliverableSet(id)?.artifactIds.length, id).toBeGreaterThan(0)
    }
    for (const format of listFormats()) {
      const declared = format.deliverableSetIds ?? []
      // WHICH sets a Format declares is WHICH jobs it can belong to. The engine requires
      // the document's own Format to vouch for the set being assembled (ADR 0021), so a
      // Format a job may hold has to declare that job's set, or Hand off refuses the whole
      // folder the moment that document is ticked (found in the N8 walkthrough, ADR 0037
      // §3). A YouTube video job holds the script plus what is cut from it (ADR 0029): a
      // Short, a newsletter version. A Campaign holds the Message plus what is cut from
      // IT — and the three written Formats are cut from both, so they are the first
      // Formats in the studio to name TWO sets. The two spoken Formats belong to no
      // campaign; the Message belongs to no video.
      // No fallback: a Format the table does not name fails here rather than quietly
      // inheriting the video's set, which is the assumption this whole row exists to end.
      expect(SETS_BY_FORMAT[format.id], format.label).toBeDefined()
      expect(declared, format.label).toEqual(SETS_BY_FORMAT[format.id])
      // And every id a Format declares resolves — no Format promises a set nobody registers.
      expect(deliverableSetsForFormat(format).unknownIds, format.label).toEqual([])
    }
  })

  it('derives the registered set from the recipe, so the two cannot drift apart', () => {
    const recipeArtifacts = LONG_VIDEO_PUBLISH_RECIPE.items.flatMap((item) =>
      item.files.map((file) => file.artifactId),
    )
    expect(findDeliverableSet('publish.long-video')?.artifactIds).toEqual(recipeArtifacts)
    // Every artifact the recipe names has a serializer behind it. A recipe promising a
    // file nobody writes is refused by the engine, but it should never get that far.
    for (const id of recipeArtifacts) {
      expect(Object.keys(PUBLISH_SERIALIZERS)).toContain(id)
    }
    // The teaser post joins the hand-off packet (ADR 0144 addendum, §A19, register row
    // 58) — named explicitly here, not only caught by the loop above, so a future
    // reader sees the packet actually promises this file.
    expect(recipeArtifacts).toContain('publish.deliverables.teaser')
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
