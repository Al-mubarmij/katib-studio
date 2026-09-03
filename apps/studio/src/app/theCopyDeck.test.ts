import { describe, expect, it } from 'vitest'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  createDocument,
  isSpokenSurface,
  publishArchive,
  selectedPublishItems,
  type ProductionPacket,
  type PublishContext,
  type Sha256Digest,
  type StudioDocument,
} from '@katib/core'
import {
  COPY_DECK_BRIEF_PROFILE,
  COPY_DECK_FORMAT,
  COPY_DECK_PROJECT_TYPE,
  COPY_DECK_PUBLISH_RECIPE,
  briefProfileFor,
  defaultPublishSelection,
  deliverableSetsForFormat,
  findFormat,
  findProjectType,
  findPublishRecipe,
  landingSeed,
  publishRecipeFor,
} from '@katib/packs'
import { exportLabelsFor } from '@/pages/editor/deliverables/exportLabels'

/**
 * THE COPY DECK — the first production kind that is not a video (roadmap row 0, ADR 0155).
 *
 * The studio had one project type, so nothing ever proved that "project type" was a real
 * seam rather than a word wrapped around the YouTube video. This is that proof, and it is
 * written as three questions:
 *
 *  1. Does the type declare a whole production out of DATA alone — its document, its
 *     brief, its hand off — with no code that knows the word "copy deck"?
 *  2. Does it get its OWN hand-off folder, rather than the video's?
 *  3. Does every video-shaped instrument stay away from it BY ITS OWN RULE — the format's
 *     surface and its declared capabilities — rather than because somebody remembered?
 *
 * The video's own packet is pinned unchanged by `packages/core/src/publish.test.ts`, which
 * builds it byte for byte; nothing here touches it.
 */

const NOW = '2026-09-03T09:00:00.000Z'

const sha256: Sha256Digest = async (value) => {
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/** A deck with real copy in it, made the way the studio makes one. */
function aDeck(): StudioDocument {
  const seed = landingSeed(COPY_DECK_PROJECT_TYPE)!
  const deck = createDocument(COPY_DECK_FORMAT, { id: 'deck-1', title: seed.title, now: NOW })
  deck.sections[0]!.body = 'Sentence case for headings. No exclamation marks.'
  deck.sections[1]!.body = 'Footer: Acme Bakery, est. 1998.'
  deck.sections[2]!.title = 'Home'
  deck.sections[2]!.body = 'Bread worth the walk.'
  deck.materials = [{ id: 'm1', title: 'Client tone deck', source: 'Acme', body: 'Their own words.' }]
  deck.brief = { fields: { objective: 'Get people through the door.' } }
  return deck
}

function contextFor(document: StudioDocument): PublishContext {
  return {
    document,
    // The Copy deck type declares NO deliverables profile, which is the case this bridge
    // now answers rather than crashing on (ADR 0155).
    labels: exportLabelsFor(null),
    chapterClock: { speakingWpm: 240, heldSecondsForSection: () => 0 },
    briefFields: COPY_DECK_BRIEF_PROFILE.fields.map((field) => ({ id: field.id, label: field.label })),
    brief: document.brief,
    format: COPY_DECK_FORMAT,
  }
}

async function handOff(document: StudioDocument, projectTitle = 'Acme website') {
  const recipe = COPY_DECK_PUBLISH_RECIPE
  const options = { recipe, context: contextFor(document), selection: defaultPublishSelection(recipe) }
  const assembly = await assembleProductionPacket({
    document,
    format: COPY_DECK_FORMAT,
    definitionId: recipe.id,
    registry: buildPublishRegistry(options),
    generatedAt: NOW,
    sha256,
  })
  // "Refuses nothing" is the assertion, not a formality: the engine refuses a whole
  // packet for an artifact no serializer writes or no item claims (ADR 0021), which is
  // exactly how a recipe copied off the video's would fail.
  expect(assembly.issues.filter((issue) => issue.severity === 'error')).toEqual([])
  expect(assembly.packet).not.toBeNull()
  const archive = await publishArchive({
    recipe,
    parts: [
      {
        documentTitle: document.title,
        packet: assembly.packet as ProductionPacket,
        items: selectedPublishItems(options),
      },
    ],
    projectTitle,
    generatedAt: NOW,
    sha256,
  })
  return { paths: archive.paths, index: new TextDecoder().decode(archive.bytes) }
}

describe('the type declares a whole production out of pack data', () => {
  it('is registered, offered, and resolves by its stored id', () => {
    expect(findProjectType('project.copy-deck')).toBe(COPY_DECK_PROJECT_TYPE)
    expect(COPY_DECK_PROJECT_TYPE.hidden).toBeUndefined()
    expect(findFormat('format.copy-deck')).toBe(COPY_DECK_FORMAT)
  })

  it('starts a project on one deck, and lands the writer in it', () => {
    const seed = landingSeed(COPY_DECK_PROJECT_TYPE)
    expect(COPY_DECK_PROJECT_TYPE.documents).toHaveLength(1)
    expect(seed?.title).toBe('Copy deck')
    expect(seed?.formatId).toBe(COPY_DECK_FORMAT.id)
    expect(seed?.landing).toBe(true)
  })

  it('seeds the deck with the deck’s own parts, and never a blank canvas', () => {
    const deck = createDocument(COPY_DECK_FORMAT, { id: 'd', title: 'Copy deck', now: NOW })
    // Style notes, Common elements, one Page. Straplines is `seed: false` — a real part
    // of the genre that most projects do not have, so the writer gives a section that
    // role rather than starting with an empty one.
    expect(deck.sections.map((section) => section.title)).toEqual([
      'Style notes',
      'Common elements',
      'Page',
    ])
    expect(COPY_DECK_FORMAT.structureTemplate.map((slot) => slot.role)).toContain('straplines')
  })

  it('asks the six lines a copy deck’s own front matter recaps', () => {
    const profile = briefProfileFor(COPY_DECK_PROJECT_TYPE.briefProfileId)
    expect(profile).toBe(COPY_DECK_BRIEF_PROFILE)
    expect(profile?.fields.map((field) => field.id)).toEqual([
      'objective',
      'key-message',
      'audience',
      'call-to-action',
      'tone-of-voice',
      'mandatories',
    ])
    // The three the video's brief left out on purpose are exactly the three that arrive
    // here (`briefProfiles.ts`'s own header) — and the video's four are untouched.
    const video = briefProfileFor('brief.long-video')
    expect(video?.fields.map((field) => field.id)).toEqual([
      'key-message',
      'audience',
      'call-to-action',
      'angle',
    ])
    // A deck tells no story, so it traces no spine — and pins its own promise line.
    expect(profile?.storySpineFieldId).toBeUndefined()
    expect(profile?.promiseFieldId).toBe('key-message')
  })

  it('declares no destination, so it grows no Packaging node', () => {
    // The one assertion that proves YouTube's published limits never leaked out of the
    // production kind that has them: nobody uploads a copy deck anywhere.
    expect(COPY_DECK_PROJECT_TYPE.packagingProfileId).toBeUndefined()
    expect(COPY_DECK_PROJECT_TYPE.documentNodes).not.toContain('packaging')
    expect(COPY_DECK_PROJECT_TYPE.rootNodes).toEqual(['brief', 'documents', 'materials'])
  })
})

describe('it hands off its own folder, not the video’s', () => {
  it('names its own recipe and its own deliverable set', () => {
    expect(COPY_DECK_PROJECT_TYPE.publishRecipeId).toBe('publish.copy-deck')
    expect(findPublishRecipe('publish.copy-deck')).toBe(COPY_DECK_PUBLISH_RECIPE)
    expect(COPY_DECK_FORMAT.deliverableSetIds).toEqual(['publish.copy-deck'])
    // Declared AND registered — the engine refuses a set a Format has not vouched for.
    expect(deliverableSetsForFormat(COPY_DECK_FORMAT).unknownIds).toEqual([])
  })

  it('assembles the deck and refuses nothing', async () => {
    const { paths, index } = await handOff(aDeck())
    // The whole folder: the entry page, and the deck. One out-file, which is the trade's
    // own finding rather than a thin recipe — what a copywriter hands over IS the deck.
    expect([...paths].sort()).toEqual([
      'acme-website-2026-09-03/00-START-HERE.html',
      'acme-website-2026-09-03/01-copy-deck/acme-website-copy-deck.md',
    ])
    // The writer's own material is DECLARED and OFF, so it is named on the index page
    // and absent from the folder — the recipe's two words doing their job.
    expect(index).toContain('Copy deck')
    for (const held of ['brief.txt', 'research.txt', 'comments.csv']) {
      expect(paths.some((path) => path.endsWith(held)), held).toBe(false)
    }
  })

  it('carries none of the video’s files, whatever is written into the deck', async () => {
    const { paths } = await handOff(aDeck())
    for (const video of [
      'teleprompter.txt',
      'shot-list.csv',
      'on-screen-text.csv',
      'captions-untimed.txt',
      'shorts.csv',
      'pronunciation.csv',
      'title-options.txt',
      'chapters.txt',
      'teaser-post.txt',
    ]) {
      expect(paths.some((path) => path.endsWith(video)), video).toBe(false)
    }
  })

  it('offers no per-recipient packs, because a deck has one recipient', () => {
    expect(COPY_DECK_PUBLISH_RECIPE.turnoverPresets).toBeUndefined()
  })

  it('has an Arabic overlay that translates the words and never the machinery', () => {
    const arabic = publishRecipeFor(COPY_DECK_PUBLISH_RECIPE, 'ar')
    expect(arabic).not.toBe(COPY_DECK_PUBLISH_RECIPE)
    expect(arabic.folders.map((folder) => folder.name)).toEqual(
      COPY_DECK_PUBLISH_RECIPE.folders.map((folder) => folder.name),
    )
    expect(arabic.items.map((item) => item.id)).toEqual(
      COPY_DECK_PUBLISH_RECIPE.items.map((item) => item.id),
    )
    expect(arabic.items.flatMap((item) => item.files.map((file) => file.filename))).toEqual(
      COPY_DECK_PUBLISH_RECIPE.items.flatMap((item) => item.files.map((file) => file.filename)),
    )
    // And it really is translated, not the English object handed back.
    expect(arabic.blurb).not.toBe(COPY_DECK_PUBLISH_RECIPE.blurb)
    // English is untouched by reference, so an English delivery stays byte-identical.
    expect(publishRecipeFor(COPY_DECK_PUBLISH_RECIPE, 'en')).toBe(COPY_DECK_PUBLISH_RECIPE)
  })
})

describe('every video instrument stays away by its own rule', () => {
  it('is not a spoken surface, so nothing prompts, times or captions it', () => {
    expect(isSpokenSurface(COPY_DECK_FORMAT)).toBe(false)
    expect(COPY_DECK_FORMAT.editorSurface).toBe('prose')
    // No spoken clock to state: the deck is read, at the same cited reading pace the
    // Newsletter uses (ADR 0042 §1).
    expect(COPY_DECK_FORMAT.lengthUnit).toBe('words')
    expect(COPY_DECK_FORMAT.tempoSource).toBe(findFormat('format.newsletter')?.tempoSource)
  })

  it('cannot be marked as a Short, and declares no video frame', () => {
    // ADR 0149 phase 2b: "Mark as a Short" follows the Format's declared capability.
    expect(COPY_DECK_FORMAT.reelCapable).toBeUndefined()
    expect(COPY_DECK_FORMAT.aspectRatio).toBeUndefined()
    expect(COPY_DECK_FORMAT.defaultFrameKind).toBeUndefined()
  })

  it('shows only the readings a deck really has', () => {
    // Options per slot, and nothing else: a deck has no story threads, no promises, no
    // held beats, no footage to cover.
    expect(COPY_DECK_FORMAT.timelineLanes).toEqual(['takes'])
    expect(COPY_DECK_FORMAT.previewLenses).toEqual(['preview.skim'])
  })

  it('leaves as a Word file, because that is what the trade hands over', () => {
    expect(COPY_DECK_FORMAT.shipPresets).toContain('export.docx')
    expect(COPY_DECK_FORMAT.shipPresets).toContain('export.pdf')
    // And nothing spoken: the autocue preset is a teleprompter's, and captions need a
    // recording that a copy deck will never have.
    expect(COPY_DECK_FORMAT.shipPresets).not.toContain('export.autocue')
    expect(COPY_DECK_FORMAT.shipPresets).not.toContain('export.captions-srt')
  })

  it('is not something a writer adds into somebody else’s job', () => {
    // A deck is what its own project type seeds (ADR 0135's capability, as data).
    expect(COPY_DECK_FORMAT.standaloneCreation).toBeUndefined()
    expect(COPY_DECK_FORMAT.repurposeTargets).toEqual([])
    // And a video script never turns into one: a deck is a client job, not a derivative.
    expect(findFormat('format.long-video')?.repurposeTargets).not.toContain('format.copy-deck')
  })
})
