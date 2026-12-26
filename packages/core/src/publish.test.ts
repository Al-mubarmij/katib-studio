import { describe, expect, it } from 'vitest'
import { inCalendar } from './publishChrome'
import {
  assembleProductionPacket,
  type ProductionPacket,
  type Sha256Digest,
} from './deliverables'
import {
  PUBLISH_SERIALIZERS,
  buildPublishRegistry,
  localizedFolderSegment,
  localizedLeaf,
  publishArchiveFilename,
  publishEntryFilename,
  publishFileContent,
  publishFiles,
  publishFolderName,
  publishItemHasContent,
  publishItemsForArchive,
  publishMimeFor,
  selectedPublishItems,
  type PublishContext,
  type PublishItem,
  type PublishRecipe,
} from './publish'
import { publishArchive, publishIndexHtml, type PublishVersionPanel } from './publishArchive'
import { type StudioDocument } from './document'
import { inShownNumerals } from './shownNumerals'
import { type DocTakes, type Take } from './takes'
import { emptyPackaging, packagingOf } from './packaging'
import {
  appendToDescription,
  chapterLines,
  derivedChapters,
  premiereTimeText,
} from './packagingInstrument'
import { paceBasis } from './targets'
import { formatSeconds } from './runtime'
import { ARABIC_SPEAKING_BAND } from './pace'
import { type Format } from './types'
import { type DeliverableExportLabels, translationCaptionsText } from './deliverableExports'
import { translationsOf } from './translations'
import {
  DEFAULT_PUBLISH_CHROME,
  DEFAULT_PUBLISH_LANGUAGE,
  localizeDigits,
  type PublishChrome,
  type PublishLanguage,
} from './publishChrome'

const NOW = '2026-08-16T09:30:00.000Z'

const FORMAT: Format = {
  id: 'format.long-video',
  family: 'long-video',
  label: 'Video script',
  lengthUnit: 'run-min',
  tempoWpm: 150,
  editorSurface: 'teleprompter',
  structureTemplate: [{ role: 'hook', label: 'Hook' }],
  timelineLanes: ['sections', 'held-beats'],
  previewLenses: [],
  shipPresets: [],
  deliverableSetIds: ['publish.long-video'],
  repurposeTargets: [],
  methodTags: [],
}

/**
 * A text-surface Format, shaped like the pack's own Newsletter/Article (C-082,
 * ADR 0081): silently read, not spoken aloud, sharing the SAME `publish.long-video`
 * Deliverable Set a job's other documents declare (ADR 0037 §3 — one recipe per job).
 * What differs from `FORMAT` above is exactly the one field the fix reads.
 */
const PROSE_FORMAT: Format = {
  ...FORMAT,
  id: 'format.newsletter',
  family: 'newsletter',
  label: 'Newsletter',
  lengthUnit: 'read-min',
  tempoWpm: 240,
  editorSurface: 'prose',
}

const LABELS: DeliverableExportLabels = {
  shotColumns: {
    ordinal: '#',
    section: 'Section',
    passage: 'Passage',
    start: 'Start',
    end: 'End',
    visual: 'On screen',
    footageType: 'Footage type',
    source: 'Source',
    notes: 'Notes',
    delivery: 'Delivery',
  },
  footageTypeLabel: (id) => id,
  deliveryMarkLabel: (id) => id,
  hasDeliveryMarks: true,
  screenNoteLabels: (kind) =>
    kind === 'lower-third'
      ? { label: 'Lower third', primaryLabel: 'Name', secondaryLabel: 'Role', scriptCue: 'LOWER THIRD:' }
      : { label: 'Quote card', primaryLabel: 'Speaker', secondaryLabel: 'Source', scriptCue: 'QUOTE CARD:' },
  captions: {
    charactersPerLine: 42,
    linesPerCaption: 2,
    untimedNote: 'This draft has no timecodes.',
    handoffNote: 'Time it against the cut.',
  },
  shortColumns: {
    ordinal: '#',
    section: 'Section',
    title: 'Title',
    hook: 'Hook',
    coverLine: 'Cover line',
    caption: 'Caption',
    duration: 'Estimated duration',
    position: 'Appears at',
    end: 'Ends at',
    script: 'Script',
  },
}

function makeDocument(overrides: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Why Chernobyl Exploded',
    formatId: FORMAT.id,
    status: 'draft',
    sections: [
      { id: 's1', role: 'hook', title: 'Hook', body: 'It was not the reactor that failed first.' },
      { id: 's2', title: 'Context', body: 'The test began at midnight.' },
    ],
    materials: [
      {
        id: 'm1',
        title: 'INSAG-7',
        sources: [{ id: 's1', text: 'IAEA' }],
        body: 'Working notes about the report.',
      },
    ],
    brief: { fields: { 'idea.one': 'A safety test destroyed the reactor.' } },
    comments: [
      {
        id: 'c1',
        anchor: {
          id: 'a1',
          sectionId: 's1',
          start: 0,
          end: 6,
          quote: 'It was',
          prefix: '',
          suffix: ' not',
          state: 'attached',
        },
        body: 'Check this against the transcript.',
        state: 'open',
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
    packaging: {
      titles: [
        { id: 'title-1', text: 'Why Chernobyl Exploded' },
        { id: 'title-2', text: 'The Test That Killed a City' },
      ],
      primaryTitleId: 'title-1',
      thumbnailTexts: [{ id: 'thumb-1', text: 'THE TEST' }],
      primaryThumbnailTextId: 'thumb-1',
      description: 'What actually happened on 26 April 1986.',
      tags: 'chernobyl, nuclear',
      pinnedComment: 'Sources in the description.',
    },
    deliverables: {
      shots: [
        {
          id: 'shot-1',
          anchor: {
            id: 'shot-a1', sectionId: 's1', start: 11, end: 22,
            quote: 'the reactor', prefix: 'It was not ', suffix: ' that failed first.', state: 'attached',
          },
          visual: 'Archive of the control room', footageType: 'archive', source: 'IAEA', notes: '',
          createdAt: NOW,
        },
      ],
      terms: [{ id: 't1', term: 'Chernobyl', respelling: 'chur-NOH-bil' }],
    },
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  }
}

const CONTEXT = (document: StudioDocument = makeDocument()): PublishContext => ({
  document,
  labels: LABELS,
  chapterClock: { speakingWpm: 150 },
  briefFields: [{ id: 'idea.one', label: 'The one idea' }],
  format: FORMAT,
})

/** A recipe shaped exactly like the pack's, kept local so the test owns its fixture. */
const RECIPE: PublishRecipe = {
  id: 'publish.long-video',
  label: 'YouTube video handoff',
  blurb: 'Everything needed to record, edit and publish this video.',
  folders: [
    { name: '01-script', label: 'The script' },
    { name: '02-packaging', label: 'The words the video is met by' },
    { name: '03-deliverables', label: 'What the edit needs' },
    { name: '04-working-notes', label: 'The writer’s own material' },
  ],
  items: [
    {
      id: 'script',
      label: 'Script',
      note: 'The script.',
      folder: '01-script',
      nature: 'out',
      files: [
        { artifactId: 'publish.script.teleprompter', filename: 'teleprompter.txt' },
        { artifactId: 'publish.script.master', filename: 'master.md' },
      ],
    },
    {
      id: 'packaging',
      label: 'Packaging text',
      note: 'The words the video is met by.',
      folder: '02-packaging',
      nature: 'out',
      files: [
        { artifactId: 'publish.packaging.titles', filename: 'title-options.txt' },
        { artifactId: 'publish.packaging.description', filename: 'description.txt' },
      ],
    },
    {
      id: 'shot-list',
      label: 'Shot list',
      note: 'One row per section.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        // One file sets its own note (ADR 0099), the other does not — so the fixture
        // itself proves both halves of the fallback: `file.note` wins when set,
        // `item.note` still answers when it is not.
        {
          artifactId: 'publish.deliverables.shot-list-csv',
          filename: 'shot-list.csv',
          note: 'The shot list as a spreadsheet.',
        },
        { artifactId: 'publish.deliverables.shot-list-html', filename: 'shot-list.html' },
      ],
    },
    {
      id: 'quote-cards',
      label: 'Quote cards',
      note: 'The quoted words.',
      folder: '03-deliverables',
      nature: 'out',
      files: [{ artifactId: 'publish.deliverables.quote-cards-txt', filename: 'quote-cards.txt' }],
    },
    {
      id: 'brief',
      label: 'Brief',
      note: 'Yours.',
      folder: '04-working-notes',
      nature: 'internal',
      // The JOB's, as the real recipe declares it (ADR 0037 §1).
      scope: 'job',
      files: [{ artifactId: 'publish.internal.brief', filename: 'brief.txt' }],
    },
    {
      id: 'research',
      label: 'Research',
      note: 'Your sources.',
      folder: '04-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.research', filename: 'research.txt' }],
    },
    {
      id: 'comments',
      label: 'Comments',
      note: 'Your margin notes.',
      folder: '04-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.comments', filename: 'comments.csv' }],
    },
  ],
  neverIncluded: [{ label: 'Cuts', reason: 'Working history.' }],
}

const sha256: Sha256Digest = async (value) => {
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

const OUT_IDS = new Set(RECIPE.items.filter((item) => item.nature === 'out').map((item) => item.id))

async function publish(
  selection: ReadonlySet<string> = OUT_IDS,
  document: StudioDocument = makeDocument(),
  projectTitle = 'Why Chernobyl Exploded',
): Promise<{
  packet: ProductionPacket
  items: PublishItem[]
  paths: readonly string[]
  bytes: Uint8Array
  filename: string
  /** The whole archive as text — the index page is in there and is what is asserted. */
  index: string
}> {
  const context = CONTEXT(document)
  const options = { recipe: RECIPE, context, selection }
  const items = selectedPublishItems(options)
  const assembly = await assembleProductionPacket({
    document,
    format: FORMAT,
    definitionId: RECIPE.id,
    registry: buildPublishRegistry(options),
    generatedAt: NOW,
    sha256,
  })
  expect(assembly.issues.filter((issue) => issue.severity === 'error')).toEqual([])
  expect(assembly.packet).not.toBeNull()
  const packet = assembly.packet as ProductionPacket
  const archive = await publishArchive({
    recipe: RECIPE,
    parts: [{ documentTitle: document.title, packet, items }],
    projectTitle,
    generatedAt: NOW,
    sha256,
  })
  // What the Hand off page says before the button is what the folder holds: these and its opening page.
  expect(publishFiles(options).length + 1).toBe(archive.paths.length)
  const index = new TextDecoder().decode(archive.bytes)
  return { packet, items, paths: archive.paths, bytes: archive.bytes, filename: archive.filename, index }
}

/**
 * The same publish, but for a JOB of several documents (ADR 0037 §3) — the chosen
 * scope. One part is unchanged ADR 0027 behaviour; this is the other case.
 */
async function publishJob(
  documents: readonly StudioDocument[],
  selection: ReadonlySet<string> = OUT_IDS,
  projectTitle = 'Why Chernobyl Exploded',
) {
  const parts = []
  for (const document of documents) {
    const context = CONTEXT(document)
    const options = { recipe: RECIPE, context, selection }
    const assembly = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: RECIPE.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.packet).not.toBeNull()
    parts.push({
      documentTitle: document.title,
      packet: assembly.packet as ProductionPacket,
      items: selectedPublishItems(options),
    })
  }
  const archive = await publishArchive({ recipe: RECIPE, parts, projectTitle, generatedAt: NOW, sha256 })
  return { paths: archive.paths, index: new TextDecoder().decode(archive.bytes) }
}

/* ---- the chosen scope: the whole job, or one document (N8, ADR 0037 §3) ------ */

describe('handing off more than one document', () => {
  const script: StudioDocument = { ...makeDocument(), title: 'Script' }
  const short: StudioDocument = {
    ...makeDocument(),
    id: 'd2',
    title: 'The test that failed',
    sections: [{ id: 'x1', title: 'Cold open', body: 'They turned it off.' }],
  }

  it('leaves a ONE-document job exactly as ADR 0027 shipped it', async () => {
    const one = await publishJob([script])
    const before = await publish()
    expect(one.paths).toEqual(before.paths)
  })

  it('gives each document its own folder once there is more than one', async () => {
    const { paths } = await publishJob([script, short])
    expect(paths).toContain('why-chernobyl-exploded-2026-08-16/script/01-script/why-chernobyl-exploded-script-master.md')
    expect(paths).toContain(
      'why-chernobyl-exploded-2026-08-16/the-test-that-failed/01-script/why-chernobyl-exploded-the-test-that-failed-master.md',
    )
  })

  it('keeps ONE index at the root — a job has one front door', async () => {
    const { paths } = await publishJob([script, short])
    expect(paths.filter((path) => path.endsWith('00-START-HERE.html'))).toEqual([
      'why-chernobyl-exploded-2026-08-16/00-START-HERE.html',
    ])
  })

  it('names every document on the index page, and heads each one’s files', async () => {
    const { index } = await publishJob([script, short])
    expect(index).toContain('Made from 2 documents:')
    expect(index).toContain('The test that failed')
    expect(index).toContain('script/01-script/')
  })

  it('writes the JOB’s brief ONCE, at the root, however many documents go out', async () => {
    // The brief belongs to the project now (ADR 0037 §1), so two documents must not put
    // two identical `brief.txt` files in the folder.
    const withBrief = new Set([...OUT_IDS, 'brief'])
    const { paths, index } = await publishJob([script, short], withBrief)
    const briefs = paths.filter((path) => path.endsWith('brief.txt'))
    expect(briefs).toEqual(['why-chernobyl-exploded-2026-08-16/04-working-notes/why-chernobyl-exploded-brief.txt'])
    // And it is listed under the JOB's name, not under either document's — and the job
    // is NOT counted as a third document ("Made from 3 documents" over a job of two was
    // the walkthrough's own finding).
    expect(index).toContain('04-working-notes/')
    expect(index).toContain('Made from 2 documents:')
    expect(index).not.toContain('Made from 3 documents')
  })

  it('carries the document’s own slug in every filename, so a forwarded file still says which', async () => {
    // R8's reason, one level down: two documents in one job both produce a file called
    // `{project}-master.md`, and a file that travels alone has to say which it is.
    const { paths } = await publishJob([script, short])
    const leaves = paths.map((path) => path.split('/').pop())
    expect(new Set(leaves).size).toBe(leaves.length)
  })
})

/* ---- what goes in, and what never does -------------------------------------- */

describe('a published packet holds the OUT nodes and nothing else', () => {
  // Every name inside carries the project's slug, so a file forwarded on its own still
  // says where it came from (ADR 0030 / R8). `00-START-HERE.html` deliberately does
  // not: it is the one file meant to be found by its own name.
  it('lays the out files out in the recipe’s folders, each named for the project', async () => {
    const { paths } = await publish()
    expect([...paths].sort()).toEqual([
      'why-chernobyl-exploded-2026-08-16/00-START-HERE.html',
      'why-chernobyl-exploded-2026-08-16/01-script/why-chernobyl-exploded-master.md',
      'why-chernobyl-exploded-2026-08-16/01-script/why-chernobyl-exploded-teleprompter.txt',
      'why-chernobyl-exploded-2026-08-16/02-packaging/why-chernobyl-exploded-description.txt',
      'why-chernobyl-exploded-2026-08-16/02-packaging/why-chernobyl-exploded-title-options.txt',
      'why-chernobyl-exploded-2026-08-16/03-deliverables/why-chernobyl-exploded-shot-list.csv',
      'why-chernobyl-exploded-2026-08-16/03-deliverables/why-chernobyl-exploded-shot-list.html',
    ])
  })

  it('leaves the brief, the research and the comments out by DEFAULT', async () => {
    const { paths, bytes } = await publish()
    expect(paths.some((path) => path.includes('04-working-notes'))).toBe(false)
    // Not merely absent from the file list — absent from the BYTES. This is the
    // promise the whole feature rests on, so it is checked at the level a recipient
    // could check it at.
    const text = new TextDecoder().decode(bytes)
    expect(text).not.toContain('A safety test destroyed the reactor.')
    expect(text).not.toContain('Check this against the transcript.')
    expect(text).not.toContain('Working notes about the report.')
  })

  it('includes an internal item only when the writer ticks it, and says where it went', async () => {
    const { paths, bytes } = await publish(new Set([...OUT_IDS, 'brief', 'comments']))
    expect(paths).toContain('why-chernobyl-exploded-2026-08-16/04-working-notes/why-chernobyl-exploded-brief.txt')
    expect(paths).toContain('why-chernobyl-exploded-2026-08-16/04-working-notes/why-chernobyl-exploded-comments.csv')
    const text = new TextDecoder().decode(bytes)
    expect(text).toContain('A safety test destroyed the reactor.')
    expect(text).toContain('Check this against the transcript.')
    // Research was NOT ticked, so it is still absent.
    expect(text).not.toContain('Working notes about the report.')
  })

  it('drops an out item the writer unticks', async () => {
    const { paths } = await publish(new Set(['script']))
    expect(paths.some((path) => path.includes('02-packaging'))).toBe(false)
    expect(paths).toContain('why-chernobyl-exploded-2026-08-16/01-script/why-chernobyl-exploded-teleprompter.txt')
  })

  it('never offers an item with nothing in it', () => {
    const context = CONTEXT(makeDocument({ deliverables: {} }))
    const quoteCards = RECIPE.items.find((item) => item.id === 'quote-cards')
    const script = RECIPE.items.find((item) => item.id === 'script')
    expect(quoteCards && publishItemHasContent(quoteCards, context)).toBe(false)
    expect(script && publishItemHasContent(script, context)).toBe(true)
  })

  it('ticking an empty item still cannot put an empty file in the folder', async () => {
    const { paths } = await publish(new Set([...OUT_IDS, 'quote-cards']))
    expect(paths.some((path) => path.endsWith('quote-cards.txt'))).toBe(false)
  })

  it('a half-empty item costs the writer only its empty half', async () => {
    // The engine fails a whole packet on one empty artifact, so an item whose second
    // file has nothing in it must not take the first file down with it.
    const halfEmpty: PublishRecipe = {
      ...RECIPE,
      items: [
        {
          id: 'mixed',
          label: 'Mixed',
          note: 'One full file and one empty one.',
          folder: '01-script',
          nature: 'out',
          files: [
            { artifactId: 'publish.script.teleprompter', filename: 'teleprompter.txt' },
            { artifactId: 'publish.deliverables.quote-cards-txt', filename: 'quote-cards.txt' },
          ],
        },
      ],
    }
    const document = makeDocument()
    const options = { recipe: halfEmpty, context: CONTEXT(document), selection: new Set(['mixed']) }
    const assembly = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: halfEmpty.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.ok).toBe(true)
    expect(assembly.packet?.artifacts.map((artifact) => artifact.filename)).toEqual([
      'teleprompter.txt',
    ])
  })
})

/* ---- the index page ---------------------------------------------------------- */

describe('00-START-HERE.html', () => {
  it('prints the digest of each file’s OWN bytes, the one `shasum` returns', async () => {
    const { packet, index } = await publish()
    for (const artifact of packet.artifacts) {
      expect(index).toContain(artifact.filename)
      // The engine's manifest digest is of the artifact RECORD, not the bytes. The
      // page must NOT show that one — a checksum a recipient cannot reproduce with
      // `shasum -a 256` is decoration. (Found by running shasum against a real packet.)
      const recordDigest = packet.output.artifacts.find((entry) => entry.id === artifact.id)?.digest
      const contentDigest = typeof artifact.content === 'string' ? await sha256(artifact.content) : ''
      expect(index).toContain(contentDigest)
      expect(recordDigest).not.toBe(contentDigest)
      expect(index).not.toContain(recordDigest ?? 'x')
    }
  })

  it('says what was held back rather than leaving a recipient to wonder', async () => {
    const { index: html } = await publish()
    expect(html).toContain('Not in this folder')
    expect(html).toContain('Brief')
    expect(html).toContain('Cuts')
    // Saying a brief was held back must not mean printing the brief.
    expect(html).not.toContain('A safety test destroyed the reactor.')
  })

  it('states when the packet was made in a human date, not the raw ISO timestamp (C-083.13)', async () => {
    const { index } = await publish()
    // The raw stamp the studio only ever produces for machines
    // (`new Date().toISOString()`) must not reach a page a human reads.
    expect(index).not.toContain(NOW)
    // The studio's own in-house date pattern (`InspectorTab.tsx`'s `formatDate`),
    // computed the same way here so this test does not hard-code one timezone's answer.
    const humanDate = new Date(NOW).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
    expect(index).toContain(humanDate)
  })

  it('escapes a title that contains markup', async () => {
    const { items } = await publish()
    const html = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: '<script>alert(1)</script>',
      generatedAt: NOW,
      parts: [{ documentTitle: 'x', folder: '', items, manifest: [] }],
    })
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('describes each file of a multi-file item on its own, when the recipe sets one (C-083.14, ADR 0099)', async () => {
    const { index } = await publish()
    // `shot-list.csv` declares its own `PublishFile.note` in the fixture above — the
    // FILE's own description, not the item's shared one.
    expect(index).toContain('The shot list as a spreadsheet.')
    // `shot-list.html` sets no note of its own, so its row still falls back to the
    // item's shared note — a recipe that never sets a per-file note renders exactly as
    // it did before ADR 0099.
    expect(index).toContain('One row per section.')
  })
})

describe('the index runtime line (C-083, ADR 0105)', () => {
  it('states a spoken document’s own estimated runtime, from the seconds it is handed', async () => {
    const { packet, items } = await publish()
    // A real manifest (so the part's folders render — the runtime line sits inside the
    // document's own block); the digest itself is irrelevant to this assertion.
    const manifest = packet.artifacts.map((artifact) => ({ id: artifact.id, filename: artifact.filename, digest: '' }))
    const html = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      parts: [{ documentTitle: 'Script', folder: '', items, manifest, runtimeSeconds: 510 }],
    })
    // The studio's own m:ss formatter, wrapped in the English chrome template — an
    // honest "about" estimate (ADR 0004), never false precision.
    expect(html).toContain(`This script runs about ${formatSeconds(510)}.`)
  })

  it('says nothing about runtime for a part that carries none — a non-spoken document, or the job block', async () => {
    const { items } = await publish()
    const html = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      parts: [{ documentTitle: 'Script', folder: '', items, manifest: [] }],
    })
    expect(html).not.toContain('runs about')
  })

  it('renders the runtime in the packet’s delivery language, with localized digits', async () => {
    const { packet, items } = await publish()
    const manifest = packet.artifacts.map((artifact) => ({ id: artifact.id, filename: artifact.filename, digest: '' }))
    const language: PublishLanguage = { code: 'ar', dir: 'rtl' }
    const html = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      parts: [{ documentTitle: 'Script', folder: '', items, manifest, runtimeSeconds: 510 }],
      language,
      chrome: { ...DEFAULT_PUBLISH_CHROME, code: 'ar', dir: 'rtl' },
    })
    // The mechanism: the runtime figure's digits localize (Arabic-Indic here), exactly
    // as the "Made from … on {date}" count and date already do.
    expect(html).toContain(localizeDigits(formatSeconds(510), language))
  })
})

describe('the shot list omits an empty file rather than shipping one headed and row-less (B11, ADR 0105)', () => {
  it('omits shot-list.csv/.html when a spoken script has sections but no marked shot rows', async () => {
    const { paths } = await publish(OUT_IDS, makeDocument({ deliverables: {} }))
    expect(paths.some((path) => path.includes('shot-list.csv'))).toBe(false)
    expect(paths.some((path) => path.includes('shot-list.html'))).toBe(false)
  })

  it('still ships the shot list when the script has real shot rows', async () => {
    const { paths } = await publish() // the default document carries one marked shot
    expect(paths.some((path) => path.includes('shot-list.csv'))).toBe(true)
    expect(paths.some((path) => path.includes('shot-list.html'))).toBe(true)
  })
})

/* ---- the packet's own delivery language reaches 00-START-HERE.html (ADR 0101) ---- */

describe('00-START-HERE.html speaks the chosen delivery language', () => {
  // A synthetic RTL language + chrome, kept local to this test — it proves the
  // MECHANISM (lang/dir attributes, chrome lookup, digit localization), not the real
  // Arabic wording, which lives in `@katib/packs` and is exercised end to end by
  // `apps/studio`'s `PublishView.test.tsx`.
  const RTL_LANGUAGE: PublishLanguage = { code: 'ar', dir: 'rtl' }
  const RTL_CHROME: PublishChrome = {
    ...DEFAULT_PUBLISH_CHROME,
    code: 'ar',
    dir: 'rtl',
    index: {
      ...DEFAULT_PUBLISH_CHROME.index,
      titleSuffix: ' — ابدأ من هنا',
    },
  }

  it('a caller that mentions no language gets the exact same index page as explicit English', async () => {
    const { items } = await publish()
    const parts = [{ documentTitle: 'x', folder: '', items, manifest: [] }]
    const bare = publishIndexHtml({ recipe: RECIPE, projectTitle: 'Why Chernobyl Exploded', generatedAt: NOW, parts })
    const explicit = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      parts,
      language: DEFAULT_PUBLISH_LANGUAGE,
      chrome: DEFAULT_PUBLISH_CHROME,
    })
    expect(bare).toBe(explicit)
    expect(bare).toContain('<html lang="en">')
    expect(bare).not.toContain('dir="rtl"')
  })

  it('sets lang/dir on the page and reads its title suffix from chrome, never a literal', async () => {
    const { items } = await publish()
    const html = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      parts: [{ documentTitle: 'x', folder: '', items, manifest: [] }],
      language: RTL_LANGUAGE,
      chrome: RTL_CHROME,
    })
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toContain('Why Chernobyl Exploded — ابدأ من هنا')
    expect(html).not.toContain('— start here')
  })

  it('localizes the document count to Arabic-Indic when the language is Arabic (LEX-015)', async () => {
    const { items } = await publish()
    const html = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      parts: [
        { documentTitle: 'Script', folder: 'script', items, manifest: [] },
        { documentTitle: 'Short', folder: 'short', items, manifest: [] },
      ],
      language: RTL_LANGUAGE,
      chrome: RTL_CHROME,
    })
    // "٢" is U+0662, Arabic-Indic digit two — the count of documents handed off.
    expect(html).toContain('٢')
    expect(html).not.toMatch(/>2 documents/)
  })

  // ---- ADR 0104: closing ADR 0101's own "what remains" #3 and #5 ----------------

  it('keeps the manifest table’s cells in their own order on an Arabic page, as tablePage() does (ADR 0101 §3)', () => {
    const items: PublishItem[] = [
      {
        id: 'script',
        label: 'Script',
        note: 'The script.',
        folder: '01-script',
        nature: 'out',
        files: [{ artifactId: 'publish.script.teleprompter', filename: 'teleprompter.txt' }],
      },
    ]
    const manifest = [{ id: 'publish.script.teleprompter', filename: 'teleprompter.txt', digest: 'abc123' }]
    const parts = [{ documentTitle: 'x', folder: '', items, manifest }]

    const ltr = publishIndexHtml({ recipe: RECIPE, projectTitle: 'Why Chernobyl Exploded', generatedAt: NOW, parts })
    const ltrHeaders = [...(ltr.match(/<thead><tr>(.*?)<\/tr><\/thead>/)?.[1] ?? '').matchAll(
      /<th scope="col">(.*?)<\/th>/g,
    )].map((match) => match[1])
    expect(ltrHeaders).toEqual(['File', 'What it is', 'SHA-256'])
    const ltrBodyRow = ltr.match(/<tbody>\s*<tr>(.*?)<\/tr>/)?.[1] ?? ''
    expect(ltrBodyRow.indexOf('class="file"')).toBeLessThan(ltrBodyRow.indexOf('class="sha"'))

    const rtl = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      parts,
      language: RTL_LANGUAGE,
      chrome: RTL_CHROME,
    })
    const rtlHeaders = [...(rtl.match(/<thead><tr>(.*?)<\/tr><\/thead>/)?.[1] ?? '').matchAll(
      /<th scope="col">(.*?)<\/th>/g,
    )].map((match) => match[1])
    expect(rtlHeaders).toEqual(['File', 'What it is', 'SHA-256'])
    const rtlBodyRow = rtl.match(/<tbody>\s*<tr>(.*?)<\/tr>/)?.[1] ?? ''
    expect(rtlBodyRow.indexOf('class="file"')).toBeLessThan(rtlBodyRow.indexOf('class="sha"'))
  })

  it('localizes the month name in the date sentence to Arabic Gregorian — never Hijri, never Latin (ADR 0104, closing ADR 0101 §5)', async () => {
    const { items } = await publish()
    const html = publishIndexHtml({
      recipe: RECIPE,
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW, // '2026-08-16T09:30:00.000Z' — August.
      parts: [{ documentTitle: 'x', folder: '', items, manifest: [] }],
      language: RTL_LANGUAGE,
      chrome: RTL_CHROME,
    })
    // (a) an Arabic-script month name — "أغسطس" is Gregorian August.
    expect(html).toContain('أغسطس')
    // (b) NOT the Hijri calendar — the Hijri month for this exact date is "ربيع
    // الأول" (verified with `date.toLocaleString('ar-u-ca-islamic', {month:'long'})`
    // during development); spot-checking a representative spread of Hijri month names
    // guards against a silent calendar-default regression, not just this one date.
    expect(html).not.toMatch(/محرم|صفر|ربيع الأول|ربيع الآخر|رمضان|شوال|ذو القعدة|ذو الحجة/)
    // (c) NOT the Latin "Aug" the English path renders.
    expect(html).not.toMatch(/\bAug\b/)
  })
})

/* ---- names ------------------------------------------------------------------- */

describe('naming the archive', () => {
  it('counts the documents of an Arabic folder with the word their number takes', () => {
    const page = (count: number) =>
      publishIndexHtml({
        recipe: RECIPE,
        projectTitle: 'روا',
        generatedAt: NOW,
        parts: Array.from({ length: count }, (_, n) => ({ documentTitle: `${n}`, folder: `${n}`, items: [], manifest: [] })),
        chrome: { ...DEFAULT_PUBLISH_CHROME, index: { ...DEFAULT_PUBLISH_CHROME.index, madeFromManyTemplate: '{count} مستندات', madeFromElevenTemplate: '{count} مستندًا' } },
      })
    expect(page(10)).toContain('10 مستندات')
    expect(page(32)).toContain('32 مستندًا')
  })

  // ADR 0030 / R8: folders get discarded and files get forwarded on their own, so the
  // project's name is the first token of every filename inside. `00-START-HERE.html`
  // is the one exception — it is the file meant to be found by its own name.
  it('puts the project\u2019s slug in front of every file inside', () => {
    expect(publishEntryFilename('why-chernobyl-exploded', 'shot-list.csv')).toBe(
      'why-chernobyl-exploded-shot-list.csv',
    )
    expect(publishEntryFilename('project', 'teleprompter.txt')).toBe('project-teleprompter.txt')
  })

  it('prints the prefixed name beside the digest on the index page', async () => {
    const { index, paths } = await publish(new Set(['script']))
    // The name the recipient reads on the page is the name they can run shasum on.
    expect(index).toContain('why-chernobyl-exploded-teleprompter.txt')
    expect(index).not.toContain('<code>teleprompter.txt</code>')
    expect(paths).toContain('why-chernobyl-exploded-2026-08-16/01-script/why-chernobyl-exploded-teleprompter.txt')
    // And the index itself is still plainly `00-START-HERE.html`.
    expect(paths).toContain('why-chernobyl-exploded-2026-08-16/00-START-HERE.html')
  })

  it('slugs the folder inside the archive to ASCII', () => {
    expect(publishFolderName('Why Chernobyl Exploded')).toBe('why-chernobyl-exploded')
    expect(publishFolderName('  Multiple   spaces  ')).toBe('multiple-spaces')
  })

  it('keeps an Arabic title in an English delivery, and falls back to a true word when nothing survives', () => {
    expect(publishFolderName('لماذا انفجرت تشيرنوبل')).toBe('لماذا-انفجرت-تشيرنوبل')
    expect(publishFolderName('روا افتتاح الرياض 2027')).toBe('روا-افتتاح-الرياض-2027')
    expect(publishFolderName('🔥')).toBe('project')
    expect(publishFolderName('')).toBe('project')
  })

  it('keeps the writer’s own words — Arabic included — in the ZIP’s own filename', () => {
    expect(publishArchiveFilename('لماذا انفجرت تشيرنوبل')).toBe('لماذا انفجرت تشيرنوبل.zip')
    expect(publishArchiveFilename('Why Chernobyl Exploded')).toBe('Why Chernobyl Exploded.zip')
  })

  it('removes only the characters a filesystem actually refuses', () => {
    expect(publishArchiveFilename('a/b:c?d*e')).toBe('a b c d e.zip')
    expect(publishArchiveFilename('...')).toBe('project.zip')
  })

  it('publishes an Arabic project into a valid archive, named by its own title', async () => {
    const arabic = makeDocument({
      title: 'لماذا انفجرت تشيرنوبل',
      sections: [{ id: 's1', role: 'hook', title: 'الخطاف', body: 'لم يكن المفاعل هو أول ما فشل.' }],
    })
    const { paths, filename, bytes } = await publish(new Set(['script']), arabic, 'لماذا انفجرت تشيرنوبل')
    expect(filename).toBe('لماذا انفجرت تشيرنوبل — 2026-08-16.zip')
    // The title leads the folder and every file, in Arabic as it is written (ADR 0107); the date is
    // on the root folder alone (ADR 0086).
    expect(paths).toEqual([
      'لماذا-انفجرت-تشيرنوبل-2026-08-16/01-script/لماذا-انفجرت-تشيرنوبل-teleprompter.txt',
      'لماذا-انفجرت-تشيرنوبل-2026-08-16/01-script/لماذا-انفجرت-تشيرنوبل-master.md',
      'لماذا-انفجرت-تشيرنوبل-2026-08-16/00-START-HERE.html',
    ])
    // The writer's Arabic is in the FILES, which is the whole point of the trade.
    expect(new TextDecoder().decode(bytes)).toContain('لم يكن المفاعل هو أول ما فشل.')
  })
})

/* ---- a file one level inside its own folder (ADR 0086) ----------------------- */

describe('a file’s own subfolder, when the recipe declares one', () => {
  // The mechanism lives in core; WHICH artifact gets WHICH subfolder is the pack's
  // own data (`publishRecipes.ts`), never hardcoded here — this proves the engine
  // honours whatever the recipe says, using a recipe built for this one test so the
  // rest of the file’s fixture and assertions stay untouched.
  const nested: PublishRecipe = {
    ...RECIPE,
    items: RECIPE.items.map((item) =>
      item.id === 'shot-list'
        ? { ...item, files: item.files.map((file) => ({ ...file, subfolder: 'shot-list' })) }
        : item,
    ),
  }

  it('nests the file inside its own folder in the archive, and says so on the index page', async () => {
    const document = makeDocument()
    const options = { recipe: nested, context: CONTEXT(document), selection: OUT_IDS }
    const assembly = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: nested.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.packet).not.toBeNull()
    const archive = await publishArchive({
      recipe: nested,
      parts: [{ documentTitle: document.title, packet: assembly.packet as ProductionPacket, items: selectedPublishItems(options) }],
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      sha256,
    })
    expect(archive.paths).toContain(
      'why-chernobyl-exploded-2026-08-16/03-deliverables/shot-list/why-chernobyl-exploded-shot-list.csv',
    )
    // A file NOT given a subfolder stays exactly where it always sat — absence changes
    // nothing for every other artifact in the same folder.
    expect(archive.paths).toContain(
      'why-chernobyl-exploded-2026-08-16/02-packaging/why-chernobyl-exploded-title-options.txt',
    )
    // The index page states the REAL path beside the checksum, not just the leaf name —
    // otherwise the `shasum` instruction would point at a file that isn’t where it says.
    const index = new TextDecoder().decode(archive.bytes)
    expect(index).toContain('shot-list/why-chernobyl-exploded-shot-list.csv')
  })
})

/* ---- bilingual Arabic hand-off filenames (ADR 0107, owner directive) --------------
 *
 * `arabicName`/`subfolderArabicName` are set directly on a local recipe fixture here —
 * exactly the shape `publishRecipeVocab.ts`'s `publishRecipeFor` would produce from its
 * own `filenameTerms` overlay — because this file proves the core MECHANISM
 * (`localizedFolderSegment`/`localizedLeaf`, both consumers reading them identically),
 * not the real Arabic wording. The real catalog's own wiring — and the real strings —
 * are proved separately in `apps/studio`'s `PublishView.test.tsx`.
 */
describe('bilingual Arabic hand-off filenames (ADR 0107)', () => {
  const AR_LANGUAGE: PublishLanguage = { code: 'ar', dir: 'rtl' }

  const RECIPE_AR: PublishRecipe = {
    ...RECIPE,
    folders: RECIPE.folders.map((folder) =>
      folder.name === '03-deliverables' ? { ...folder, arabicName: 'التسليمات' } : folder,
    ),
    items: RECIPE.items.map((item) =>
      item.id === 'shot-list'
        ? {
            ...item,
            files: item.files.map((file) => ({
              ...file,
              subfolder: 'shot-list',
              arabicName: 'قائمة-اللقطات',
              subfolderArabicName: 'قائمة-اللقطات',
            })),
          }
        : item,
    ),
  }

  async function publishArabic(
    selection: ReadonlySet<string> = OUT_IDS,
    projectTitle = 'Why Chernobyl Exploded',
  ): Promise<{ paths: readonly string[]; index: string }> {
    const document = makeDocument()
    const options = { recipe: RECIPE_AR, context: CONTEXT(document), selection }
    const items = selectedPublishItems(options)
    const assembly = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: RECIPE_AR.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.packet).not.toBeNull()
    const packet = assembly.packet as ProductionPacket
    const archive = await publishArchive({
      recipe: RECIPE_AR,
      parts: [{ documentTitle: document.title, packet, items }],
      projectTitle,
      generatedAt: NOW,
      sha256,
      language: AR_LANGUAGE,
    })
    return { paths: archive.paths, index: new TextDecoder().decode(archive.bytes) }
  }

  it('gives the shot list a bilingual leaf name — Arabic term, hyphen, then the English word', async () => {
    const { paths } = await publishArabic()
    expect(paths.some((path) => path.includes('قائمة-اللقطات-shot-list.csv'))).toBe(true)
  })

  it('decorates the top-level numbered folder — number leads, then Arabic, then the English word', async () => {
    const { paths } = await publishArabic()
    expect(paths.some((path) => path.includes('/03-التسليمات-deliverables/'))).toBe(true)
  })

  it('the index page names the SAME folder heading and file path the ZIP holds — the load-bearing invariant', async () => {
    const { paths, index } = await publishArabic()
    const shotListPath = paths.find((path) => path.includes('shot-list.csv'))
    if (!shotListPath) throw new Error('no shot-list.csv path in the archive')
    const [, folderSegment, subfolderSegment, leafSegment] = shotListPath.split('/')
    if (!folderSegment || !subfolderSegment || !leafSegment) throw new Error('unexpected path shape')
    // The index page's own folder heading names EXACTLY the ZIP's top-level path
    // segment — `publishArchive` and `publishIndexHtml` both read the SAME
    // `localizedFolderSegment` helper off the SAME recipe data, so they cannot diverge.
    expect(index).toContain(`<code>${folderSegment}/</code>`)
    // ...and its per-file row states EXACTLY the ZIP's own subfolder + leaf name, so a
    // recipient reading "run shasum on this path" can copy it straight off the page.
    expect(index).toContain(`${subfolderSegment}/${leafSegment}`)
  })

  it('leaves a folder undecorated when the recipe has no Arabic term for it', async () => {
    // `02-packaging` carries no `arabicName` anywhere on this fixture.
    const { paths } = await publishArabic()
    expect(
      paths.some((path) => path.includes('/02-packaging/why-chernobyl-exploded-title-options.txt')),
    ).toBe(true)
  })

  it('keeps 00-START-HERE.html’s own name, even in an Arabic delivery', async () => {
    const { paths } = await publishArabic()
    expect(paths.some((path) => path.endsWith('/00-START-HERE.html'))).toBe(true)
  })

  it('preserves an Arabic project title into the root folder and the leaf prefix, instead of the ASCII "project" fallback', async () => {
    const arabicTitle = 'لماذا انفجرت تشيرنوبل'
    const { paths } = await publishArabic(new Set(['script']), arabicTitle)
    expect(paths.some((path) => path.startsWith('لماذا-انفجرت-تشيرنوبل-2026-08-16/'))).toBe(true)
    expect(paths.some((path) => path.includes('لماذا-انفجرت-تشيرنوبل-teleprompter.txt'))).toBe(true)
    expect(paths.some((path) => path.includes('project-teleprompter.txt'))).toBe(false)
  })

  it('an explicit English language produces the exact same archive as no language at all — the bilingual fixture stays completely inert', async () => {
    const document = makeDocument()
    const options = { recipe: RECIPE_AR, context: CONTEXT(document), selection: OUT_IDS }
    const items = selectedPublishItems(options)
    const assembly = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: RECIPE_AR.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    const packet = assembly.packet as ProductionPacket
    const bare = await publishArchive({
      recipe: RECIPE_AR,
      parts: [{ documentTitle: document.title, packet, items }],
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      sha256,
    })
    const explicit = await publishArchive({
      recipe: RECIPE_AR,
      parts: [{ documentTitle: document.title, packet, items }],
      projectTitle: 'Why Chernobyl Exploded',
      generatedAt: NOW,
      sha256,
      language: DEFAULT_PUBLISH_LANGUAGE,
    })
    expect(explicit.paths).toEqual(bare.paths)
    expect(explicit.bytes).toEqual(bare.bytes)
    // The SAME recipe that produced bilingual names above, with no language and with
    // explicit English, produces the plain ASCII names ADR 0027/0030/0086 always did —
    // proving the `arabicName`/`subfolderArabicName` data is inert unless `rtl` is true.
    // No `quote-cards.txt`: `makeDocument()`'s default document carries no quote-card
    // screen note, so `publish.deliverables.quote-cards-txt` serializes empty and the
    // item is dropped, exactly as line ~480 above already establishes for the plain
    // (non-Arabic) `RECIPE`.
    expect(bare.paths).toEqual([
      'why-chernobyl-exploded-2026-08-16/01-script/why-chernobyl-exploded-teleprompter.txt',
      'why-chernobyl-exploded-2026-08-16/01-script/why-chernobyl-exploded-master.md',
      'why-chernobyl-exploded-2026-08-16/02-packaging/why-chernobyl-exploded-title-options.txt',
      'why-chernobyl-exploded-2026-08-16/02-packaging/why-chernobyl-exploded-description.txt',
      'why-chernobyl-exploded-2026-08-16/03-deliverables/shot-list/why-chernobyl-exploded-shot-list.csv',
      'why-chernobyl-exploded-2026-08-16/03-deliverables/shot-list/why-chernobyl-exploded-shot-list.html',
      'why-chernobyl-exploded-2026-08-16/00-START-HERE.html',
    ])
  })

  /* ---- the two shared helpers, directly (both `publishArchive` and `publishIndexHtml`
   * call these exact functions — proved above end to end; this is the unit-level case
   * coverage for the branches: numbered vs. non-numbered, and the double guard). ---- */
  describe('localizedFolderSegment / localizedLeaf, directly', () => {
    it('decorates a numbered folder with the number leading', () => {
      expect(localizedFolderSegment('03-deliverables', 'التسليمات', true)).toBe('03-التسليمات-deliverables')
    })

    it('decorates a non-numbered segment (a subfolder) with the Arabic term leading', () => {
      expect(localizedFolderSegment('shot-list', 'قائمة-اللقطات', true)).toBe('قائمة-اللقطات-shot-list')
    })

    it('decorates a leaf filename with the Arabic term leading', () => {
      expect(localizedLeaf('shot-list.csv', 'قائمة-اللقطات', true)).toBe('قائمة-اللقطات-shot-list.csv')
    })

    it('returns the name unchanged when not RTL, even with an Arabic term supplied', () => {
      expect(localizedFolderSegment('03-deliverables', 'التسليمات', false)).toBe('03-deliverables')
      expect(localizedLeaf('shot-list.csv', 'قائمة-اللقطات', false)).toBe('shot-list.csv')
    })

    it('returns the name unchanged when RTL but no Arabic term was supplied', () => {
      expect(localizedFolderSegment('04-working-notes', undefined, true)).toBe('04-working-notes')
      expect(localizedLeaf('brief.txt', undefined, true)).toBe('brief.txt')
    })
  })
})

/* ---- the engine still owns assembly ------------------------------------------ */

describe('publish builds on the packet engine rather than beside it', () => {
  it('refuses to assemble when the Format does not declare the set', async () => {
    const document = makeDocument()
    const assembly = await assembleProductionPacket({
      document,
      format: { ...FORMAT, deliverableSetIds: [] },
      definitionId: RECIPE.id,
      registry: buildPublishRegistry({ recipe: RECIPE, context: CONTEXT(document), selection: OUT_IDS }),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.ok).toBe(false)
    expect(assembly.issues.map((issue) => issue.code)).toContain('registry.definition-not-declared')
  })

  it('refuses to assemble a packet from a manuscript with nothing written in it', async () => {
    const document = makeDocument({ sections: [{ id: 's1', title: 'Hook', body: '' }] })
    const assembly = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: RECIPE.id,
      registry: buildPublishRegistry({ recipe: RECIPE, context: CONTEXT(document), selection: OUT_IDS }),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.ok).toBe(false)
    expect(assembly.issues.map((issue) => issue.code)).toContain('input.empty-manuscript')
  })

  it('every publish artifact declares that it reads the whole document', () => {
    const registry = buildPublishRegistry({
      recipe: RECIPE,
      context: CONTEXT(),
      selection: OUT_IDS,
    })
    for (const artifact of registry.artifacts) {
      expect(artifact.inputs).toEqual(['document'])
    }
  })

  it('a different selection is a different set digest, so freshness stays honest', async () => {
    const one = await publish(new Set(['script']))
    const two = await publish(new Set(['script', 'packaging']))
    expect(one.packet.source.definitionDigest).not.toBe(two.packet.source.definitionDigest)
  })
})

/* ---- the files themselves ----------------------------------------------------- */

describe('the files a packet contains', () => {
  it('marks the chosen title and keeps the others as considered', () => {
    const text = PUBLISH_SERIALIZERS['publish.packaging.titles']?.(CONTEXT()) ?? ''
    expect(text).toContain('CHOSEN: Why Chernobyl Exploded')
    expect(text).toContain('also considered: The Test That Killed a City')
  })

  // ADR 0257 VD-12: the A/B test's set, ready to paste, the chosen one first.
  it('lists the candidates marked for the A/B test under their own heading, and no heading where none is', () => {
    const titles = (marks: readonly (true | undefined)[]) =>
      PUBLISH_SERIALIZERS['publish.packaging.titles']?.(
        CONTEXT(makeDocument({ packaging: { ...emptyPackaging(), titles: ['One', 'Two', ' '].map((text, index) => ({ id: `t${index}`, text, test: marks[index] })), primaryTitleId: 't1' } })),
      ) ?? ''
    expect(titles([true, true, true])).toBe('CHOSEN: Two\nalso considered: One\n\nA/B test\nTwo\nOne')
    expect(titles([true, undefined, undefined])).toBe('CHOSEN: Two\nalso considered: One\n\nA/B test\nOne')
    expect(titles([undefined, undefined, true])).toBe('CHOSEN: Two\nalso considered: One')
  })

  // The pinned sentence follows the chrome catalog's own words (ADR 0027 addendum,
  // round two): the trailer now says plainly that there is no recording yet.
  it('says in the chapters file that there is no recording yet', () => {
    const text = PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(CONTEXT()) ?? ''
    expect(text).toContain('00:00')
    expect(text).toContain('There is no recording yet; check them against the cut.')
  })

  /* ---- chapters/description cross-reference (C-083.5, ADR 0093) --------------- */

  it('the description gains the SAME derived chapter block the "Add the chapters" button writes', () => {
    const document = makeDocument()
    const text = PUBLISH_SERIALIZERS['publish.packaging.description']?.(CONTEXT(document)) ?? ''
    // The writer's own text is still there...
    expect(text).toContain('What actually happened on 26 April 1986.')
    // ...with the SAME chapter lines `derivedChapters`/`chapterLines` produce for
    // `chapters.txt` appended — the exact `appendToDescription` seam the "Add the
    // chapters" button in Packaging already calls, so the two can never disagree.
    const chapters = derivedChapters(document, { speakingWpm: 150 })
    expect(text).toContain(chapterLines(chapters))
  })

  it('is idempotent: a writer who already clicked "Add the chapters" sees no duplicate', () => {
    const document = makeDocument()
    const chapters = derivedChapters(document, { speakingWpm: 150 })
    const packaging = packagingOf(document)
    const alreadyAdded: StudioDocument = {
      ...document,
      packaging: {
        ...packaging,
        description: appendToDescription(packaging.description, chapterLines(chapters)),
      },
    }
    const text = PUBLISH_SERIALIZERS['publish.packaging.description']?.(CONTEXT(alreadyAdded)) ?? ''
    // Exactly one copy of the chapter block, not two.
    const occurrences = text.split(chapterLines(chapters)).length - 1
    expect(occurrences).toBe(1)
  })

  it('a prose-surface document’s description ships exactly as written — no spoken-pace chapters exist for it', () => {
    const document = makeDocument()
    const context = { ...CONTEXT(document), format: PROSE_FORMAT }
    const text = PUBLISH_SERIALIZERS['publish.packaging.description']?.(context) ?? ''
    expect(text).toBe(packagingOf(document).description)
  })

  /* ---- the honest clock, in the handed-off files (ADR 0042 §1/§2/§3) ---------- */

  it('the chapters file states the SAME basis sentence the screen states', () => {
    const document = makeDocument()
    const text = PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(CONTEXT(document)) ?? ''
    // Not the file's own words about the number — `paceBasis`'s one sentence, so a
    // recipient reads exactly what the writer read.
    expect(text).toContain(paceBasis(document, FORMAT).sentence)
    expect(text).toContain("at 150 words a minute — the Format's clock.")
  })

  it('the writer’s own pace reaches the chapters file, and says so', () => {
    const context = { ...CONTEXT(), pace: { speakingWpm: 120 } }
    const text = PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(context) ?? ''
    expect(text).toContain('at 120 words a minute — your pace.')
    expect(text).not.toContain('150 words a minute')
  })

  it('an Arabic script counted at the English clock carries the caution out with it', () => {
    const arabic = makeDocument({
      sections: [
        { id: 's1', role: 'hook', title: 'المقدمة', body: 'لم يكن المفاعل أول ما فشل في تلك الليلة.' },
        { id: 's2', title: 'السياق', body: 'بدأ الاختبار عند منتصف الليل تماما.' },
      ],
    })
    const text = PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(CONTEXT(arabic)) ?? ''
    expect(text).toContain('an English pace')
    expect(text).toContain(ARABIC_SPEAKING_BAND)
    // The caution changes the SENTENCE, never the arithmetic: the times are still the
    // same 150-wpm proxy, stated honestly rather than silently (ADR 0042 §2).
    expect(text).toContain('00:00')
  })

  it('the writer’s own pace silences the caution — they have already answered it', () => {
    const arabic = makeDocument({
      sections: [{ id: 's1', role: 'hook', title: 'المقدمة', body: 'لم يكن المفاعل أول ما فشل.' }],
    })
    const context = { ...CONTEXT(arabic), pace: { speakingWpm: 115 } }
    const text = PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(context) ?? ''
    expect(text).toContain('at 115 words a minute — your pace.')
    expect(text).not.toContain('an English pace')
  })

  it('writes the comments file as a guarded CSV', () => {
    const text = PUBLISH_SERIALIZERS['publish.internal.comments']?.(CONTEXT()) ?? ''
    expect(text.startsWith('﻿')).toBe(true)
    expect(text).toContain('"Check this against the transcript."')
  })

  it('no longer prints a Direct quotation or Rights line — both fields were cut (ADR 0077)', () => {
    const text = PUBLISH_SERIALIZERS['publish.internal.research']?.(CONTEXT()) ?? ''
    expect(text).toContain('Working notes about the report.')
    expect(text).not.toContain('Direct quotation')
    expect(text).not.toContain('Rights:')
    expect(text).not.toContain('permit nothing')
  })

  it('writes the wording rules of both kinds, each with its reason, and no file where there are none (ADR 0257 VD-17)', () => {
    const write = PUBLISH_SERIALIZERS['publish.internal.wording-rules']!
    expect(write(CONTEXT())).toBe('')
    const jobConstraints: PublishContext['jobConstraints'] = [
      { id: 'say-instead', rules: [{ avoid: ['boat', 'craft'], instead: 'ferry', reason: 'The line’s own word' }] },
      { id: 'review-list', rules: [{ avoid: ['compensation'], reason: 'Ask the lawyer first' }, { avoid: ['exclusive'] }] },
    ]
    expect(write({ ...CONTEXT(), jobConstraints })).toBe(
      'Words we do not use\n\nboat, craft\nSay instead: ferry\nReason: The line’s own word\n\nWords to check\n\ncompensation\nReason: Ask the lawyer first\n\nexclusive\n',
    )
  })

  it('credits the sources in the script file WITHOUT the writer’s notes on them', () => {
    const text = PUBLISH_SERIALIZERS['publish.script.sources']?.(CONTEXT()) ?? ''
    expect(text).toContain('It was not the reactor that failed first.')
    expect(text).toContain('INSAG-7 — IAEA')
    // The material's body is the writer's own working notes. It belongs to the
    // Research item, which is internal — so it must not ride out inside the script.
    expect(text).not.toContain('Working notes about the report.')
  })

  it('gives every filename the media type its shape implies', () => {
    expect(publishMimeFor('shot-list.csv')).toContain('text/csv')
    expect(publishMimeFor('shot-list.html')).toBe('text/html')
    expect(publishMimeFor('master.md')).toBe('text/markdown')
    expect(publishMimeFor('teleprompter.txt')).toBe('text/plain')
  })

  /* ---- the teaser post joins the packet (ADR 0144 addendum, §A19, register row 58) - */

  it('writes the picture and the caption, and reads the premiere time back from Packaging', () => {
    const base = makeDocument()
    const document = makeDocument({
      deliverables: {
        ...base.deliverables!,
        teaser: { picture: 'The control room still', caption: 'New episode Friday. #chernobyl' },
      },
      packaging: { ...base.packaging!, premiereAt: '2026-09-04T19:00' },
    })
    const text = PUBLISH_SERIALIZERS['publish.deliverables.teaser']?.(CONTEXT(document)) ?? ''
    expect(text).toContain('The control room still')
    expect(text).toContain('New episode Friday. #chernobyl')
    // The SAME reader-facing sentence the teaser page itself reads the premiere back
    // through (`premiereTimeText`) — never a second date formatter.
    expect(text).toContain(`Premiere time: ${premiereTimeText('2026-09-04T19:00')}`)
  })

  it('writes nothing when the teaser is blank, so the packet leaves the file out entirely', () => {
    const text = PUBLISH_SERIALIZERS['publish.deliverables.teaser']?.(CONTEXT()) ?? ''
    expect(text).toBe('')
  })

  it('writes the picture and caption even with no premiere time set — nothing invented', () => {
    const document = makeDocument({
      deliverables: {
        ...makeDocument().deliverables!,
        teaser: { picture: 'The control room still', caption: 'New episode Friday.' },
      },
    })
    const text = PUBLISH_SERIALIZERS['publish.deliverables.teaser']?.(CONTEXT(document)) ?? ''
    expect(text).toContain('The control room still')
    expect(text).toContain('New episode Friday.')
    expect(text).not.toContain('Premiere')
  })
})

/* ---- format-true deliverable sets (C-082, ADR 0081) --------------------------- */

describe('format-true deliverable sets: a text Format gets no shoot paperwork', () => {
  const proseContext = (document: StudioDocument = makeDocument()): PublishContext => ({
    ...CONTEXT(document),
    format: PROSE_FORMAT,
  })

  it('leaves the teleprompter script out for a prose-surface Format, but keeps the neutral manuscript', () => {
    expect(PUBLISH_SERIALIZERS['publish.script.teleprompter']?.(proseContext())).toBe('')
    expect(PUBLISH_SERIALIZERS['publish.script.master']?.(proseContext())).not.toBe('')
  })

  it('leaves the spoken-pace chapter clock out for a prose-surface Format', () => {
    expect(PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(proseContext())).toBe('')
  })

  it('leaves the shot list out for a prose-surface Format, even with sections written', () => {
    expect(PUBLISH_SERIALIZERS['publish.deliverables.shot-list-csv']?.(proseContext())).toBe('')
    expect(PUBLISH_SERIALIZERS['publish.deliverables.shot-list-html']?.(proseContext())).toBe('')
  })

  it('an unresolved Format is also treated as not spoken — when in doubt, no', () => {
    const unknown = { ...CONTEXT(), format: null }
    expect(PUBLISH_SERIALIZERS['publish.script.teleprompter']?.(unknown)).toBe('')
    expect(PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(unknown)).toBe('')
    expect(PUBLISH_SERIALIZERS['publish.deliverables.shot-list-csv']?.(unknown)).toBe('')
    expect(PUBLISH_SERIALIZERS['publish.deliverables.shot-list-html']?.(unknown)).toBe('')
  })

  it('a spoken-surface (teleprompter) Format is UNCHANGED — all four files still ship', () => {
    const context = CONTEXT()
    expect(PUBLISH_SERIALIZERS['publish.script.teleprompter']?.(context)).not.toBe('')
    expect(PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(context)).not.toBe('')
    expect(PUBLISH_SERIALIZERS['publish.deliverables.shot-list-csv']?.(context)).not.toBe('')
    expect(PUBLISH_SERIALIZERS['publish.deliverables.shot-list-html']?.(context)).not.toBe('')
  })

  it('the timed files carry a real clock for a spoken Format — the packet’s own defect (ADR 0172)', () => {
    // THE REGRESSION. ADR 0089 gave the shot list Start/End; the deriver lived above core,
    // so this pipeline passed `undefined` and every packet shipped two empty columns while
    // the Deliverables node's own download button filled them in. `spansFor` closes it.
    const csv = PUBLISH_SERIALIZERS['publish.deliverables.shot-list-csv']?.(CONTEXT()) ?? ''
    expect(csv).toContain('"Start","End"')
    expect(csv).toMatch(/"~\d{2}:\d{2}","~\d{2}:\d{2}"/)
    // Never the shape it used to have: a header with the columns and rows with nothing in
    // them.
    expect(csv).not.toContain('"the reactor","",""')
    const html = PUBLISH_SERIALIZERS['publish.deliverables.shot-list-html']?.(CONTEXT()) ?? ''
    expect(html).toContain('<th scope="col">Start</th>')
    expect(html).toMatch(/<td class="num" dir="ltr">~\d{2}:\d{2}<\/td>/)
  })

  it('on-screen text and quote cards state their own display window in the packet', () => {
    const document = makeDocument({
      deliverables: {
        // The base fixture's own shot row kept, so this one page carries all three kinds.
        ...makeDocument().deliverables,
        screenNotes: [
          {
            id: 'n1',
            kind: 'lower-third',
            anchor: {
              id: 'n-a1', sectionId: 's1', start: 11, end: 22,
              quote: 'the reactor', prefix: 'It was not ', suffix: ' that failed first.', state: 'attached',
            },
            primary: 'Dr. Legasov', secondary: 'Chief investigator', createdAt: NOW,
          },
          {
            id: 'n2',
            kind: 'quote-card',
            anchor: {
              id: 'n-a2', sectionId: 's2', start: 0, end: 8,
              quote: 'The test', prefix: '', suffix: ' began at midnight.', state: 'attached',
            },
            primary: 'Anatoly Dyatlov', secondary: '', quoteText: 'The test began at midnight.',
            createdAt: NOW,
          },
        ],
      },
    })
    const context = CONTEXT(document)
    const onScreen = PUBLISH_SERIALIZERS['publish.deliverables.on-screen-text-csv']?.(context) ?? ''
    expect(onScreen).toContain('"Start","End"')
    expect(onScreen).toMatch(/"~\d{2}:\d{2}","~\d{2}:\d{2}"/)
    const quotes = PUBLISH_SERIALIZERS['publish.deliverables.quote-cards-txt']?.(context) ?? ''
    expect(quotes).toMatch(/ {3}Start: ~\d{2}:\d{2}/)
    expect(quotes).toMatch(/ {3}End: ~\d{2}:\d{2}/)
    // The hand-off page an editor actually opens carries the same stamps.
    const page = PUBLISH_SERIALIZERS['publish.deliverables.handoff']?.(context) ?? ''
    expect(page).toMatch(/<span class="at" dir="ltr">~\d{2}:\d{2} → ~\d{2}:\d{2}<\/span>/)
    expect(page).toContain('<th scope="row">Start</th>')
  })

  it('a silently-read Format gets NO timecodes anywhere — there is no running clock to place them on', () => {
    // The format-true half of ADR 0172, the same gate ADR 0081 put on the chapter list: a
    // Newsletter is read, not played, so a start and an end would be invented.
    const document = makeDocument({
      formatId: PROSE_FORMAT.id,
      deliverables: {
        screenNotes: [
          {
            id: 'n1',
            kind: 'lower-third',
            anchor: {
              id: 'n-a1', sectionId: 's1', start: 11, end: 22,
              quote: 'the reactor', prefix: 'It was not ', suffix: ' that failed first.', state: 'attached',
            },
            primary: 'Dr. Legasov', secondary: 'Chief investigator', createdAt: NOW,
          },
        ],
      },
    })
    const context = { ...CONTEXT(document), format: PROSE_FORMAT }
    const onScreen = PUBLISH_SERIALIZERS['publish.deliverables.on-screen-text-csv']?.(context) ?? ''
    expect(onScreen).not.toContain('"Start"')
    expect(onScreen).not.toContain('~')
    expect(PUBLISH_SERIALIZERS['publish.deliverables.handoff']?.(context) ?? '').not.toContain('class="at"')
  })

  it('the chapter list is still starts-only, and the caption draft still untimed', () => {
    // Both on purpose, and both stated as rulings rather than gaps (ADR 0172). Chapters
    // partition the whole runtime with no gaps, which is the one place a succession model
    // is correct; a caption has no recorded audio to time against (ADR 0004).
    const chapters = PUBLISH_SERIALIZERS['publish.packaging.chapters']?.(CONTEXT()) ?? ''
    expect(chapters).toMatch(/^\d{1,2}:\d{2} /m)
    expect(chapters).not.toContain('→')
    const captions = PUBLISH_SERIALIZERS['publish.deliverables.captions']?.(CONTEXT()) ?? ''
    expect(captions).toContain(LABELS.captions.untimedNote)
    expect(captions).not.toMatch(/\d{2}:\d{2}/)
  })

  it('end to end: a Newsletter document’s archive contains no shoot paperwork at all', async () => {
    // Every Format in a job — including a Newsletter cut from a video's script — still
    // declares the SAME `publish.long-video` Deliverable Set (ADR 0037 §3, one recipe
    // per job); what C-082 changes is which of that one recipe's FILES actually carry
    // content for this document, not which set is assembled.
    const document = makeDocument({ formatId: PROSE_FORMAT.id })
    const options = { recipe: RECIPE, context: proseContext(document), selection: OUT_IDS }
    const assembly = await assembleProductionPacket({
      document,
      format: PROSE_FORMAT,
      definitionId: RECIPE.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.ok).toBe(true)
    const filenames = (assembly.packet?.artifacts ?? []).map((artifact) => artifact.filename)
    expect(filenames).not.toContain('teleprompter.txt')
    expect(filenames).not.toContain('shot-list.csv')
    expect(filenames).not.toContain('shot-list.html')
    // The format-neutral manuscript, and everything else the recipe offers that is not
    // itself shoot paperwork, still ships.
    expect(filenames).toContain('master.md')
  })

  /**
   * ADR 0169 closes YouTube packaging at the INPUT — a Format that declares no
   * `packagingProfileIds` has no Packaging node and no fields to fill — rather than
   * gating these serializers, which would make the Format declare a set it cannot
   * produce and fail the row-5 guard. That leaves one claim to PROVE rather than
   * assert: with nothing typed, the packet drops the files by itself, because an item
   * that serializes to nothing is never selected.
   */
  it('a written document with no packaging typed hands off no packaging file (ADR 0169)', async () => {
    const document = makeDocument({
      formatId: PROSE_FORMAT.id,
      packaging: { titles: [], thumbnailTexts: [], description: '', tags: '', pinnedComment: '' },
    })
    const options = { recipe: RECIPE, context: proseContext(document), selection: OUT_IDS }
    const assembly = await assembleProductionPacket({
      document,
      format: PROSE_FORMAT,
      definitionId: RECIPE.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.ok).toBe(true)
    const filenames = (assembly.packet?.artifacts ?? []).map((artifact) => artifact.filename)
    expect(filenames).not.toContain('title-options.txt')
    expect(filenames).not.toContain('description.txt')
    // The positive control: the same recipe on a document that DOES carry packaging
    // still ships both, so the emptiness above is the document's, not a broken recipe.
    const withPackaging = { recipe: RECIPE, context: CONTEXT(), selection: OUT_IDS }
    const shipped = selectedPublishItems(withPackaging).flatMap((item) =>
      item.files.map((file) => file.filename),
    )
    expect(shipped).toContain('title-options.txt')
    expect(shipped).toContain('description.txt')
  })

  /* ---- the caption draft joins them (ADR 0156, correcting ADR 0081) ----------- */

  it('leaves the caption draft out for a prose-surface Format — nobody says these words', () => {
    expect(PUBLISH_SERIALIZERS['publish.deliverables.captions']?.(proseContext())).toBe('')
    expect(PUBLISH_SERIALIZERS['publish.deliverables.captions']?.({ ...CONTEXT(), format: null })).toBe('')
    // Unchanged for the Format the file exists to serve.
    expect(PUBLISH_SERIALIZERS['publish.deliverables.captions']?.(CONTEXT())).not.toBe('')
  })

  it('the handed-off page carries no Captions block for a prose-surface Format', () => {
    const prose = PUBLISH_SERIALIZERS['publish.deliverables.handoff']?.(proseContext()) ?? ''
    expect(prose).not.toContain('<h2>Captions</h2>')
    expect(prose).not.toContain(LABELS.captions.untimedNote)
    // The rest of the page is untouched: the script itself is still there.
    expect(prose).toContain('It was not the reactor that failed first.')
    // ...and a Video script's page still carries it.
    const spoken = PUBLISH_SERIALIZERS['publish.deliverables.handoff']?.(CONTEXT()) ?? ''
    expect(spoken).toContain('<h2>Captions</h2>')
    expect(spoken).toContain(LABELS.captions.untimedNote)
  })

  it('a prose-surface Format offers no captions item at all, translated or not', () => {
    const captionsItem: PublishItem = {
      id: 'captions',
      label: 'Captions (untimed draft)',
      note: 'The caption text with no timecodes.',
      folder: '03-deliverables',
      nature: 'out',
      files: [{ artifactId: 'publish.deliverables.captions', filename: 'captions-untimed.txt', subfolder: 'captions' }],
    }
    const translated = makeDocument({
      formatId: PROSE_FORMAT.id,
      translations: [{ id: 't-fr', language: 'French', sections: { s1: 'Ce n’était pas le réacteur.' } }],
    })
    // The per-translation fallback is the one that used to say yes here: the base file
    // was empty but a translation carried text, so the checklist offered the item.
    expect(publishItemHasContent(captionsItem, proseContext(translated))).toBe(false)
    expect(publishItemHasContent(captionsItem, { ...CONTEXT(translated), format: FORMAT })).toBe(true)
  })

  it('end to end: a Newsletter document’s archive carries no caption file, base or per-language', async () => {
    const captionsItem: PublishItem = {
      id: 'captions',
      label: 'Captions (untimed draft)',
      note: 'The caption text with no timecodes.',
      folder: '03-deliverables',
      nature: 'out',
      files: [{ artifactId: 'publish.deliverables.captions', filename: 'captions-untimed.txt', subfolder: 'captions' }],
    }
    const recipe: PublishRecipe = { ...RECIPE, items: [...RECIPE.items, captionsItem] }
    const document = makeDocument({
      formatId: PROSE_FORMAT.id,
      translations: [{ id: 't-fr', language: 'French', sections: { s1: 'Ce n’était pas le réacteur.' } }],
    })
    const selection = new Set(recipe.items.filter((item) => item.nature === 'out').map((item) => item.id))
    const options = { recipe, context: proseContext(document), selection }
    const assembly = await assembleProductionPacket({
      document,
      format: PROSE_FORMAT,
      definitionId: recipe.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.ok).toBe(true)
    const filenames = (assembly.packet?.artifacts ?? []).map((artifact) => artifact.filename)
    expect(filenames.filter((name) => name.includes('captions'))).toEqual([])
    expect(filenames).toContain('master.md')
  })

  it('end to end: a Video script document keeps every shoot file, byte for byte (unchanged)', async () => {
    const { paths } = await publish()
    expect(paths).toContain(
      'why-chernobyl-exploded-2026-08-16/01-script/why-chernobyl-exploded-teleprompter.txt',
    )
    expect(paths).toContain(
      'why-chernobyl-exploded-2026-08-16/03-deliverables/why-chernobyl-exploded-shot-list.csv',
    )
    expect(paths).toContain(
      'why-chernobyl-exploded-2026-08-16/03-deliverables/why-chernobyl-exploded-shot-list.html',
    )
  })
})

/* ---- per-language caption files in the Hand-off packet (B10, ADR 0106) -------- */

describe('per-language caption files in the Hand-off packet', () => {
  // The real recipe's own `captions` item (`publishRecipes.ts`) — built locally so the
  // shared `RECIPE`/`OUT_IDS` fixture above, and every test that relies on its exact
  // default file list (`toEqual` on `paths`), stays completely untouched (the "a file's
  // own subfolder" describe block above uses the same local-recipe pattern).
  const CAPTIONS_ITEM: PublishItem = {
    id: 'captions',
    label: 'Captions (untimed draft)',
    note: 'The caption text with no timecodes, because there is no recorded audio to time it against.',
    folder: '03-deliverables',
    nature: 'out',
    files: [{ artifactId: 'publish.deliverables.captions', filename: 'captions-untimed.txt', subfolder: 'captions' }],
  }
  const RECIPE_WITH_CAPTIONS: PublishRecipe = { ...RECIPE, items: [...RECIPE.items, CAPTIONS_ITEM] }
  const CAPTIONS_OUT_IDS = new Set(
    RECIPE_WITH_CAPTIONS.items.filter((item) => item.nature === 'out').map((item) => item.id),
  )

  /**
   * The same shape as `publish()` above, for the recipe that also offers captions —
   * except it builds `items` through `publishItemsForArchive`, exactly what
   * `PublishView.tsx`'s own archive build calls in place of the plain
   * `selectedPublishItems` (so this helper exercises the real production path, not a
   * re-implementation of it).
   */
  async function publishWithCaptions(document: StudioDocument, selection: ReadonlySet<string> = CAPTIONS_OUT_IDS) {
    const context = CONTEXT(document)
    const options = { recipe: RECIPE_WITH_CAPTIONS, context, selection }
    const items = publishItemsForArchive(options)
    const assembly = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: RECIPE_WITH_CAPTIONS.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    expect(assembly.issues.filter((issue) => issue.severity === 'error')).toEqual([])
    expect(assembly.packet).not.toBeNull()
    const packet = assembly.packet as ProductionPacket
    const archive = await publishArchive({
      recipe: RECIPE_WITH_CAPTIONS,
      parts: [{ documentTitle: document.title, packet, items }],
      projectTitle: document.title,
      generatedAt: NOW,
      sha256,
    })
    expect(publishFiles(options).length + 1).toBe(archive.paths.length)
    return { paths: archive.paths, bytes: archive.bytes, index: new TextDecoder().decode(archive.bytes) }
  }

  const withTwoTranslations = makeDocument({
    translations: [
      {
        id: 't-fr',
        language: 'French',
        sections: {
          s1: 'Ce n’était pas le réacteur qui a cédé en premier.',
          s2: 'Le test a commencé à minuit.',
        },
      },
      {
        id: 't-de',
        language: 'German',
        sections: { s1: 'Es war nicht der Reaktor, der zuerst versagte.' },
      },
    ],
  })

  it('adds one caption file per translation, alongside the base draft', async () => {
    const { paths, index } = await publishWithCaptions(withTwoTranslations)
    expect(paths).toContain(
      'why-chernobyl-exploded-2026-08-16/03-deliverables/captions/why-chernobyl-exploded-captions-untimed.txt',
    )
    expect(paths).toContain(
      'why-chernobyl-exploded-2026-08-16/03-deliverables/captions/why-chernobyl-exploded-captions-french-untimed.txt',
    )
    expect(paths).toContain(
      'why-chernobyl-exploded-2026-08-16/03-deliverables/captions/why-chernobyl-exploded-captions-german-untimed.txt',
    )
    // Listed on the index page too, not just present in the archive.
    expect(index).toContain('captions-french-untimed.txt')
    expect(index).toContain('captions-german-untimed.txt')
  })

  it('the per-language file’s content is exactly translationCaptionsText’s own draft', async () => {
    const french = translationsOf(withTwoTranslations).find((translation) => translation.id === 't-fr')
    expect(french).toBeDefined()
    const expected = translationCaptionsText(withTwoTranslations, french!, LABELS).content
    expect(expected).toContain('réacteur')
    const { bytes } = await publishWithCaptions(withTwoTranslations)
    const text = new TextDecoder().decode(bytes)
    // Every non-blank line of the independently-derived draft lands in the archive
    // verbatim — not just a loose substring match.
    for (const line of expected.split('\n').filter((line) => line.trim().length > 0)) {
      expect(text).toContain(line)
    }
  })

  it('names a language by its own name, in Arabic letters too, and never two alike', async () => {
    const sections = { s1: 'الحياة في ليلة واحدة.' }
    const { paths } = await publishWithCaptions(
      makeDocument({
        translations: [
          { id: 'a', language: 'العربية', code: 'ar', sections },
          { id: 'b', language: 'العربية', sections },
          { id: 'c', language: '中文', code: 'zh-Hans', sections },
        ],
      }),
    )
    const files = paths.flatMap((path) => /captions-(.+)-untimed\.txt$/.exec(path)?.[1] ?? [])
    expect(files).toEqual(['العربية', 'العربية-2', 'zh-hans'])
  })

  it('drops a translation with no caption content — no empty file', async () => {
    const withOneEmptyTranslation = makeDocument({
      translations: [
        { id: 't-fr', language: 'French', sections: { s1: 'Ce n’était pas le réacteur.' } },
        { id: 't-xx', language: 'Klingon', sections: {} },
      ],
    })
    const { paths } = await publishWithCaptions(withOneEmptyTranslation)
    expect(paths).toContain(
      'why-chernobyl-exploded-2026-08-16/03-deliverables/captions/why-chernobyl-exploded-captions-french-untimed.txt',
    )
    expect(paths.some((path) => path.includes('captions-klingon'))).toBe(false)
  })

  it('is a no-op when the document has no translations — the SAME items array', () => {
    const document = makeDocument()
    const options = { recipe: RECIPE_WITH_CAPTIONS, context: CONTEXT(document), selection: CAPTIONS_OUT_IDS }
    expect(publishItemsForArchive(options)).toEqual(selectedPublishItems(options))
  })

  it('a document with no translations produces a byte-identical archive, either way in', async () => {
    const document = makeDocument()
    const options = { recipe: RECIPE_WITH_CAPTIONS, context: CONTEXT(document), selection: CAPTIONS_OUT_IDS }
    const assembly = await assembleProductionPacket({
      document,
      format: FORMAT,
      definitionId: RECIPE_WITH_CAPTIONS.id,
      registry: buildPublishRegistry(options),
      generatedAt: NOW,
      sha256,
    })
    const packet = assembly.packet as ProductionPacket
    // The OLD path — the exact call `buildPublishRegistry` made before this pass.
    const before = await publishArchive({
      recipe: RECIPE_WITH_CAPTIONS,
      parts: [{ documentTitle: document.title, packet, items: selectedPublishItems(options) }],
      projectTitle: document.title,
      generatedAt: NOW,
      sha256,
    })
    // The NEW path — what `publishWithCaptions`/`PublishView.tsx` actually call now.
    const after = await publishWithCaptions(document)
    expect(after.paths).toEqual(before.paths)
    expect(after.bytes).toEqual(before.bytes)
  })

  it('offers the captions item once a translation has text, even with an empty base script', () => {
    const blankScript = makeDocument({ sections: [{ id: 's1', title: 'Hook', body: '' }] })
    expect(PUBLISH_SERIALIZERS['publish.deliverables.captions']?.(CONTEXT(blankScript))).toBe('')
    expect(publishItemHasContent(CAPTIONS_ITEM, CONTEXT(blankScript))).toBe(false)
    const withTranslation: StudioDocument = {
      ...blankScript,
      translations: [{ id: 't-fr', language: 'French', sections: { s1: 'Bonjour.' } }],
    }
    expect(publishItemHasContent(CAPTIONS_ITEM, CONTEXT(withTranslation))).toBe(true)
  })
})

describe('the deck prints the options considered, and only the ones a writer explained (ADR 0194)', () => {
  const doc = (): StudioDocument =>
    makeDocument({
      sections: [
        { id: 's1', title: 'Proposition', body: 'The line that ships.' },
        { id: 's2', title: 'Proof', body: 'The number nobody disputes.' },
      ],
    })

  const take = (over: Partial<Take> & Pick<Take, 'id' | 'anchorId' | 'text'>): Take => ({
    preview: over.text,
    name: '',
    note: '',
    createdAt: NOW,
    state: 'kept',
    ...over,
  })

  const filed: DocTakes = {
    anchors: [
      { id: 'anc-1', sectionId: 's1', text: 'Proposition\n\nThe line that ships.', currentId: null },
      { id: 'anc-2', sectionId: 's2', text: 'Proof\n\nThe number nobody disputes.', currentId: null },
    ],
    takes: [
      take({ id: 't1', anchorId: 'anc-1', text: 'A longer swing at the same idea.', name: 'The long one', note: 'Says it twice.' }),
      take({ id: 't2', anchorId: 'anc-1', text: 'A version nobody explained.' }),
      take({ id: 't3', anchorId: 'anc-1', text: 'A killed line, with its reason.', note: 'Too close to theirs.', state: 'cut' }),
      // A whole slot where nothing was explained: it writes no block at all.
      take({ id: 't4', anchorId: 'anc-2', text: 'Another proof.' }),
    ],
  }

  it('writes the line in the deck and each explained option beneath it, cuts included', () => {
    const text = publishFileContent('publish.campaign.options', { ...CONTEXT(doc()), takes: filed })
    expect(text).toBe(
      [
        'Proposition',
        'CHOSEN: The line that ships.',
        'also considered: A longer swing at the same idea.',
        '    The long one — Says it twice.',
        'also considered: A killed line, with its reason.',
        '    Too close to theirs.',
        '',
      ].join('\n'),
    )
    // A version nobody said anything about is working history and stays home.
    expect(text).not.toContain('A version nobody explained.')
    // And a slot where nothing was explained writes no block at all.
    expect(text).not.toContain('Proof')
  })

  it('writes nothing at all when no version carries a name or a reason', () => {
    const nothingSaid: DocTakes = { anchors: filed.anchors, takes: [take({ id: 't4', anchorId: 'anc-2', text: 'Another proof.' })] }
    expect(publishFileContent('publish.campaign.options', { ...CONTEXT(doc()), takes: nothingSaid })).toBe('')
  })

  it('writes nothing when the caller has no takes to give — every packet before this one', () => {
    expect(publishFileContent('publish.campaign.options', CONTEXT(doc()))).toBe('')
  })
})

describe('the version panel on a deck index page (ADR 0198)', () => {
  const PANEL: PublishVersionPanel = {
    label: 'Second round',
    number: 2,
    total: 3,
    savedAt: NOW,
    note: 'Shortened the proposition and cut the second proof.',
    since: {
      number: 1,
      addedSections: 0,
      removedSections: 1,
      changedSections: 2,
      wordsBefore: 410,
      wordsAfter: 366,
    },
    unsaved: true,
  }

  const page = async (recipe: PublishRecipe, version?: PublishVersionPanel): Promise<string> => {
    const { items } = await publish()
    return publishIndexHtml({
      recipe,
      projectTitle: 'Launch the studio',
      generatedAt: NOW,
      parts: [{ documentTitle: 'Message', folder: '', items, manifest: [], version }],
    })
  }

  it('gives each of several documents its own, under its own name, and none to one never saved', async () => {
    const { items } = await publish()
    const part = (documentTitle: string, version?: PublishVersionPanel) => ({ documentTitle, folder: documentTitle, items, manifest: items.flatMap((item) => item.files).map((file) => ({ id: file.artifactId, filename: file.filename, digest: '' })), version })
    const html = publishIndexHtml({
      recipe: { ...RECIPE, versionPanel: true },
      projectTitle: 'Launch the studio',
      generatedAt: NOW,
      parts: [part('Message', PANEL), part('Homepage', { ...PANEL, label: 'After Lina', number: 1, total: 1, note: '', since: undefined, unsaved: false }), part('Email 1')],
    })
    expect(html).not.toContain('<h2>Version</h2>')
    const [, message, homepage, email] = html.split('<h2 dir="auto">')
    expect(message).toContain('Second round — V2 of 3, saved')
    expect(homepage).toContain('After Lina — V1 of 1, saved')
    expect(homepage).not.toContain('Second round')
    expect(email).not.toContain(', saved')
  })

  it('prints the version, the writer’s note and the plain counts when the recipe declares a panel', async () => {
    const html = await page({ ...RECIPE, versionPanel: true }, PANEL)
    expect(html).toContain('<h2>Version</h2>')
    expect(html).toContain('Second round — V2 of 3, saved')
    expect(html).toContain('Shortened the proposition and cut the second proof.')
    expect(html).toContain(
      'Since V1 — sections added: 0, removed: 1, changed: 2; words: 410 to 366.',
    )
    expect(html).toContain('This folder also carries writing done after that version was saved.')
  })

  it('says nothing at all when the recipe declares no panel, whatever the caller passes', async () => {
    const withoutDeclaration = await page(RECIPE, PANEL)
    const bare = await page(RECIPE)
    expect(withoutDeclaration).toBe(bare)
    expect(bare).not.toContain('<h2>Version</h2>')
  })

  it('drops each line the studio does not actually hold', async () => {
    const html = await page(
      { ...RECIPE, versionPanel: true },
      { ...PANEL, note: '', since: undefined, unsaved: false },
    )
    expect(html).toContain('Second round — V2 of 3, saved')
    expect(html).not.toContain('Since V')
    expect(html).not.toContain('writing done after that version was saved')
  })

  it('names an UNNAMED version by its place and date alone, never by a raw timestamp', async () => {
    const { label: _dropped, ...unnamed } = PANEL
    const html = await page({ ...RECIPE, versionPanel: true }, unnamed)
    expect(html).toContain('V2 of 3, saved')
    expect(html).not.toContain('—  — V2')
    expect(html).not.toContain(NOW)
  })

  /**
   * THE PASS-THROUGH, END TO END (ADR 0198, roadmap M7). Until this landed the panel was
   * reachable only by `publishIndexHtml`'s own tests: nothing carried a version from the
   * view into the archive, so no folder a writer actually downloaded ever printed one.
   * The ZIP is STORED, not deflated (`zip.ts`), so the page's own text is literally in
   * the bytes and can be read back without a decompressor.
   */
  it('reaches the folder a writer downloads, and leaves every other recipe’s bytes alone', async () => {
    const { packet, items } = await publish()
    const build = async (recipe: PublishRecipe, version?: PublishVersionPanel) =>
      publishArchive({
        recipe,
        parts: [{ documentTitle: 'Why Chernobyl Exploded', packet, items, version }],
        projectTitle: 'Why Chernobyl Exploded',
        generatedAt: NOW,
        sha256,
      })

    const text = new TextDecoder().decode((await build({ ...RECIPE, versionPanel: true }, PANEL)).bytes)
    expect(text).toContain('Shortened the proposition and cut the second proof.')
    expect(text).toContain('Second round — V2 of 3, saved')

    // A recipe that declares no panel is unchanged to the byte, whatever is passed.
    const bare = await build(RECIPE)
    expect((await build(RECIPE, PANEL)).bytes).toEqual(bare.bytes)
  })

  it('escapes a note that contains markup', async () => {
    const html = await page(
      { ...RECIPE, versionPanel: true },
      { ...PANEL, note: '<script>alert(1)</script>' },
    )
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).toContain('&lt;script&gt;')
  })
})

describe('numbers and dates that go out another way than they were typed (ADR 0257 VD-19)', () => {
  it('writes an Arabic day as every browser does, without Safari’s comma after the month', () => {
    const day = new Date('2026-12-24T12:00:00Z')
    expect(inCalendar('٢٤ ديسمبر، ٢٠٢٦، ٣:٣٥ م', day, { code: 'ar', dir: 'rtl' }, true)).toBe('٢٤ ديسمبر ٢٠٢٦، ٣:٣٥ م')
    expect(inCalendar('٢٤ ديسمبر، ٣:٣٥ م', day, { code: 'ar', dir: 'rtl' }, true)).toBe('٢٤ ديسمبر، ٣:٣٥ م')
  })

  const typed = makeDocument({
    title: 'عام 1986',
    sections: [
      { id: 's1', title: 'الجزء 1', body: 'في 26 أبريل 1986 انفجر المفاعل 4.' },
      { id: 's2', title: 'الجزء 2', body: 'بعد 36 ساعة، https://example.com/1986.' },
    ],
    deliverables: {},
    translations: [{ id: 'fr', language: 'French', code: 'fr', sections: { s1: 'Le 26 avril 1986.', s2: 'Après 36 heures.' } }],
    packaging: { ...emptyPackaging(), description: 'عام 1986 في 4 فصول', tags: '1986', pinnedComment: 'الجزء 2 قريبًا', premiereAt: '2026-12-24T18:00' },
  })
  const wrote = (artifactId: string, context: PublishContext) => PUBLISH_SERIALIZERS[artifactId]!(context)

  for (const numerals of ['latn', 'arab', 'arabext', 'context'] as const)
    it(`${numerals}: what is posted, its chapters’ stamps, a translation and a string’s key stay as typed`, () => {
      const as = CONTEXT(typed)
      const out = { ...CONTEXT(inShownNumerals(typed, numerals)), typed }
      for (const id of ['titles', 'thumbnail-text', 'description', 'tags', 'pinned-comment', 'chapters']) expect(wrote(`publish.packaging.${id}`, out)).toBe(wrote(`publish.packaging.${id}`, as))
      expect(wrote('publish.packaging.chapters', out)).toContain('00:00')
      const item: PublishItem = { ...RECIPE.items[2]!, id: 'captions', files: [{ artifactId: 'publish.deliverables.captions', filename: 'captions.txt' }] }
      const captions = (context: PublishContext) => publishFiles({ recipe: { ...RECIPE, items: [item] }, context, selection: new Set(['captions']) }).map(({ content }) => content)
      expect(captions(out)).toHaveLength(2)
      expect(captions(out)[1]).toBe(captions(as)[1])
      if (numerals !== 'latn') expect(captions(out)[0]).not.toBe(captions(as)[0])
      expect(Object.keys(JSON.parse(wrote('publish.copy.strings-json', out)))).toEqual(Object.keys(JSON.parse(wrote('publish.copy.strings-json', as))))
      if (numerals !== 'latn') expect(wrote('publish.script.teleprompter', out)).toContain('https://example.com/1986')
    })

  it('the first page has the title shown, over folders named as typed, and the chosen calendar', async () => {
    const items = RECIPE.items.slice(0, 1)
    const context = CONTEXT(typed)
    const options = { recipe: { ...RECIPE, items }, context, selection: new Set(['script']) }
    const assembly = await assembleProductionPacket({ document: typed, format: FORMAT, definitionId: RECIPE.id, registry: buildPublishRegistry(options), generatedAt: NOW, sha256 })
    const archive = await publishArchive({
      recipe: options.recipe,
      parts: [{ documentTitle: typed.title, packet: assembly.packet as ProductionPacket, items }],
      projectTitle: typed.title,
      shownTitle: (title) => inShownNumerals({ ...typed, title }, 'context').title,
      generatedAt: NOW,
      sha256,
      language: { code: 'en', dir: 'ltr', calendar: 'both' },
    })
    const bytes = new TextDecoder().decode(archive.bytes)
    expect(bytes).toContain('<h1 dir="auto">عام ١٩٨٦</h1>')
    expect(bytes).toMatch(/2026[^<]*\(3 Rabiʻ I 1448 AH\)/)
    expect(archive.paths.every((path) => path.includes('1986') && !path.includes('١٩٨٦'))).toBe(true)
    expect(archive.filename).toContain('1986')
  })

  it('a premiere’s day is in the chosen calendar too, and as it was without one', () => {
    const plan = makeDocument({ packaging: typed.packaging, deliverables: { teaser: { picture: 'A dark room', caption: 'Soon' } } })
    const teaser = (language?: PublishLanguage) => wrote('publish.deliverables.teaser', { ...CONTEXT(plan), language })
    expect(teaser({ code: 'en', dir: 'ltr' })).toBe(teaser())
    expect(teaser()).toContain(`Premiere time: ${premiereTimeText('2026-12-24T18:00')}\n`)
    expect(teaser({ code: 'en', dir: 'ltr', calendar: 'both' })).toContain('(15 Rajab 1448 AH)')
    expect(teaser({ code: 'ar', dir: 'rtl', calendar: 'both' })).toMatch(/: ١٥ رجب ١٤٤٨ هـ الموافق ٢٤ ديسمبر ٢٠٢٦ .*٦:٠٠/)
  })
})
