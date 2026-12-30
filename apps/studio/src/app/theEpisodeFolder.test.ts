/**
 * THE FOLDER ONE EPISODE IS HANDED OFF AS (ADR 0238 P-3c), made as Hand off makes it, and which
 * cards the show's own pages have.
 */
import { describe, expect, it } from 'vitest'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  createDocument,
  handedTitle,
  publishFileContent,
  publishItemWhyNot,
  publishItemsForArchive,
  publishPreflight,
  type PublishContext,
  type PublishMade,
  type StudioDocument,
} from '@katib/core'
import { publishArchive } from '@katib/core/publishArchive'
import { LONG_VIDEO_FORMAT, LONG_VIDEO_PUBLISH_RECIPE, defaultPublishSelection, findPublishRecipe, formatFor, publishChromeFor, publishLanguageFor, publishRecipeFor } from '@katib/packs'
import { CAMPAIGN_PUBLISH_RECIPE } from '@katib/packs/campaign'
import { PODCAST_BRIEF_PROFILE, PODCAST_INTERVIEW_FORMAT, PODCAST_PROJECT_TYPE, PODCAST_PUBLISH_RECIPE as RECIPE, TYPE_DATA } from '@katib/packs/podcast'
import { exportLabelsFor } from '@/pages/editor/deliverables/exportLabels'
import { files } from '@/pages/editor/podcast/files'
import { sha256 } from '@/shared/sha256'

const NOW = '2026-12-25T09:00:00.000Z'
const SHOW = 'Bread and Salt'
const EPISODES = ['format.podcast-interview', 'format.podcast-conversation', 'format.podcast-solo']
const PAGES = TYPE_DATA.formats.filter(({ id }) => !EPISODES.includes(id))

const template: StudioDocument = {
  ...createDocument(formatFor('format.podcast-template'), { id: 'template', title: 'Episode template', now: NOW }),
  sections: [
    { id: 't1', role: 'intro', title: 'Intro', body: 'This is Bread and Salt.' },
    { id: 't2', role: 'for-guest', title: 'For the guest', body: 'We record for an hour.' },
  ],
}
const guest: StudioDocument = {
  ...createDocument(formatFor('format.podcast-guest'), { id: 'g1', title: 'Rana Khoury', now: NOW }),
  sections: [{ id: 'g', role: 'who', title: 'Who they are', body: 'LEFT WITH THE WRITER' }],
  materials: [{ id: 'm', title: 'Her cookbook', body: 'Read chapter two.' } as NonNullable<StudioDocument['materials']>[number]],
}
const episode: StudioDocument = {
  ...createDocument(PODCAST_INTERVIEW_FORMAT, { id: 'e6', title: 'The bakery that never closed', now: NOW }),
  brief: { fields: {} },
  guestIds: ['g1'],
  sections: [
    { id: 'a', role: 'intro', title: 'Intro', body: 'Good evening. This is Bread and Salt.' },
    { id: 'b', role: 'topic', title: 'The oven at night', body: 'Who keeps it lit?', notes: 'QUIET NOTE' } as StudioDocument['sections'][number],
    { id: 'c', role: 'break', title: '', body: '', soundCue: 'Theme, ten seconds, then under', plannedSeconds: 98 },
    { id: 'd', role: 'sponsor', title: 'Rihla Olive Oil', body: 'Sponsored by Rihla.', mustSay: 'the code BREAD' },
  ],
}

/** The files the podcast's own parts make, as Hand off asks for them. */
const madeFor = (document: StudioDocument, code: string | null, pages: StudioDocument[] = [template, guest]): Promise<PublishMade> => {
  const project = { id: 'show', title: SHOW, documentIds: [] }
  const documents = pages.map((page) => ({ ...page, projectId: 'show' }))
  return files({
    document,
    language: publishLanguageFor(code),
    pace: {},
    research: (page) => publishFileContent('publish.internal.research', { document: page } as PublishContext),
    studio: { activeProject: project, activeDocument: document, documents, readDocument: (id: string) => Promise.resolve(pages.find((page) => page.id === id)) } as unknown as Parameters<typeof files>[0]['studio'],
  })
}

function contextFor(document: StudioDocument, code: string | null, made?: PublishMade): PublishContext {
  return {
    document,
    labels: exportLabelsFor(null),
    chapterClock: { speakingWpm: 150 },
    briefFields: PODCAST_BRIEF_PROFILE.fields.map(({ id, label }) => ({ id, label })),
    brief: { fields: { [PODCAST_BRIEF_PROFILE.promiseFieldId!]: 'The people who cook for a living.' } },
    format: formatFor(document.formatId),
    language: publishLanguageFor(code),
    chrome: publishChromeFor(code),
    made,
  }
}

async function folderOf(code: string | null, all = false) {
  const recipe = publishRecipeFor(RECIPE, code)
  const context = contextFor(episode, code, await madeFor(episode, code))
  const options = { recipe, context, selection: all ? new Set(recipe.items.map(({ id }) => id)) : defaultPublishSelection(recipe) }
  const { packet, issues } = await assembleProductionPacket({ document: episode, format: context.format!, definitionId: recipe.id, registry: buildPublishRegistry(options), generatedAt: NOW, sha256 })
  expect(issues.filter(({ severity }) => severity === 'error')).toEqual([])
  const archive = await publishArchive({
    recipe,
    parts: [{ documentTitle: episode.title, packet: packet!, items: publishItemsForArchive(options) }],
    projectTitle: handedTitle(recipe, SHOW, episode.title),
    generatedAt: NOW,
    sha256,
    language: context.language,
    chrome: context.chrome,
  })
  const text = new Map(packet!.artifacts.map(({ id, content }) => [id, typeof content === 'string' ? content : '']))
  const index = new TextDecoder().decode(archive.bytes)
  return { archive, text, index }
}

describe('an episode’s folder', () => {
  it('is the script, the run of show and the guest’s sheet, named by the show and the episode', async () => {
    const { archive } = await folderOf(null)
    expect(archive.filename).toBe('Bread and Salt · The bakery that never closed — 2026-12-25.zip')
    // The whole name on the folder, and its first words on each file.
    expect(archive.paths.every((path) => path.startsWith('bread-and-salt-the-bakery-that-never-closed-2026-12-25/'))).toBe(true)
    const root = 'bread-and-salt-the-bakery-that-never'
    expect([...archive.paths].sort()).toEqual(
      [`01-script/${root}-script.md`, `01-script/${root}-teleprompter.txt`, `02-run-of-show/${root}-run-of-show.csv`, `02-run-of-show/${root}-run-of-show.html`, `03-for-the-guest/${root}-guests-sheet.docx`, `03-for-the-guest/${root}-guests-sheet.html`, 'start.html'].map((path): unknown => expect.stringMatching(new RegExp(`(^|/)${path.replaceAll('.', '\\.')}$`))),
    )
  })

  it('has the breaks, the reads and the cues in place in both files of the script', async () => {
    const { text } = await folderOf(null)
    expect(text.get('publish.script.teleprompter')).toContain('[Break]\n[Theme, ten seconds, then under]')
    expect(text.get('publish.script.master')).toContain('## Break\n\n[Theme, ten seconds, then under]')
    expect(text.get('publish.script.master')).toContain('Sponsored by Rihla.')
  })

  it('holds back what is the writer’s, and sends each where it belongs once ticked', async () => {
    const sent = await folderOf(null)
    expect(sent.archive.paths.some((path) => path.includes('05-working-notes'))).toBe(false)
    for (const content of sent.text.values()) {
      expect(content).not.toContain('QUIET NOTE')
      expect(content).not.toContain('the code BREAD')
      expect(content).not.toContain('LEFT WITH THE WRITER')
    }
    const sheet = sent.text.get('publish.guests-sheet-html')!
    expect(sheet).toContain('The oven at night')
    expect(sheet).toContain('We record for an hour.')
    for (const kept of ['Who keeps it lit?', 'Good evening', 'Rihla', 'Theme, ten', 'Break']) expect(sheet).not.toContain(kept)
    const { archive, text } = await folderOf(null, true)
    expect(archive.paths.filter((path) => path.includes('05-working-notes'))).toHaveLength(3)
    expect(text.get('publish.internal.guest')).toContain('LEFT WITH THE WRITER')
    expect(text.get('publish.internal.guest')).toContain('Read chapter two.')
    expect(text.get('publish.internal.template')).toContain('This is Bread and Salt.')
    expect(text.get('publish.internal.brief')).toContain('The people who cook for a living.')
  })

  it('has the chapters as text and in the two files a host takes, once their times are the finished file’s', async () => {
    const item = RECIPE.items.find(({ id }) => id === 'chapters')!
    const whyNot = (document: StudioDocument, made: PublishMade) => publishItemWhyNot(item, contextFor(document, null, made))
    const planned = await madeFor(episode, null)
    expect(Object.keys(planned.files).filter((id) => /chapters/.test(id))).toEqual([])
    expect(whyNot(episode, planned)).toBe('Chapters need their times from the cut.')
    const timed = { ...episode, sections: episode.sections.map((section, at) => (at < 2 ? { ...section, cutAt: at * 72 } : section)) }
    const { files: made } = await madeFor(timed, null)
    expect(made['publish.chapters-text']).toBe('00:00:00 Intro\n00:01:12 The oven at night\n')
    expect(JSON.parse(made['publish.chapters-json'] as string)).toMatchObject({ version: '1.2.0', podcastName: SHOW, chapters: [{ startTime: 0, title: 'Intro' }, { startTime: 72, title: 'The oven at night' }] })
    expect(made['publish.chapters-podlove']).toContain('start="00:01:12"')
    expect(whyNot(timed, await madeFor(timed, null))).toBeUndefined()
  })

  it('says the order of its own folders, not a video’s', async () => {
    const { index } = await folderOf(null)
    expect(index).toContain('The script first, then the run of show, then what the guest is sent, then the chapters, then the working notes.')
    expect(index).not.toMatch(/packaging|edit needs/i)
  })

  it('goes out in Arabic with the parts, the names and the page in Arabic, the run of show’s columns in English', async () => {
    const { archive, text, index } = await folderOf('ar')
    expect(index).toContain('كل ما يلزم لتسجيل هذه الحلقة، وفصولها.')
    expect(archive.paths.some((path) => path.includes('السكريبت'))).toBe(true)
    expect(archive.paths.every((path) => !path.includes('·'))).toBe(true)
    expect(text.get('publish.script.teleprompter')).toContain('[فاصل]')
    expect(text.get('publish.run-of-show-html')).toContain('<html lang="ar" dir="rtl">')
    const words = TYPE_DATA.recipeIn!.ar!
    for (const { id } of RECIPE.items) expect(words.items[id], id).toBeDefined()
  })

  it('has no file for a template nobody has written in, and no sheet without a guest or with nothing on it', async () => {
    const empty = { ...template, sections: template.sections.map((section) => ({ ...section, body: ' ' })) }
    const titleless = { ...episode, sections: [] }
    const sheet = RECIPE.items.find(({ id }) => id === 'guests-sheet')!
    const whyNot = (document: StudioDocument, made: PublishMade) => publishItemWhyNot(sheet, contextFor(document, null, made))
    const nothing = await madeFor(titleless, null, [empty, guest])
    expect(Object.keys(nothing.files)).toEqual(['publish.internal.guest'])
    expect(whyNot(titleless, nothing)).toBeUndefined()
    const alone = await madeFor({ ...episode, guestIds: undefined }, null)
    expect(Object.keys(alone.files)).toEqual(['publish.internal.template'])
    expect(whyNot(episode, alone)).toBe('Choose a guest for this episode first.')
  })

  it('has the Word file in bytes, with a digest a reader can check', async () => {
    const { archive, index } = await folderOf(null)
    const { files: made } = await madeFor(episode, null)
    expect((made['publish.guests-sheet-docx'] as Uint8Array).slice(0, 2)).toEqual(new Uint8Array([0x50, 0x4b]))
    expect(archive.paths.some((path) => path.endsWith('.docx'))).toBe(true)
    expect(index.match(/[0-9a-f]{64}/g)).toHaveLength(6)
  })
})

describe('what is handed off is an episode', () => {
  it('names the type’s recipe, whose folder is of the open episode alone; no other type’s is', () => {
    expect(findPublishRecipe(PODCAST_PROJECT_TYPE.publishRecipeId)).toBe(RECIPE)
    expect(RECIPE.oneDocument?.whyNot).toBe('Open an episode to hand it off.')
    expect([LONG_VIDEO_PUBLISH_RECIPE.oneDocument, CAMPAIGN_PUBLISH_RECIPE.oneDocument]).toEqual([undefined, undefined])
    expect(handedTitle(LONG_VIDEO_PUBLISH_RECIPE, 'A job', 'A script')).toBe('A job')
  })

  it.each(PAGES.map(({ id }) => id))('%s would be refused', (id) => {
    const page = createDocument(formatFor(id), { id: 'page', title: 'A page', now: NOW })
    page.sections[0]!.body = 'Words.'
    const context = contextFor(page, null)
    expect(publishPreflight({ recipe: RECIPE, context, selection: defaultPublishSelection(RECIPE), document: page, format: context.format! }).wouldRefuse).toBe(true)
  })
})

describe('the cards a page of the show has (ADR 0238)', () => {
  it.each(PAGES.map((format) => [format.id, format] as const))('%s has Keywords, and none that is about a recording', (_id, format) => {
    expect(format.timelineLanes).toEqual(['threads'])
  })

  it('an episode and a video keep every card they had', () => {
    for (const format of [...EPISODES.map((id) => formatFor(id)), LONG_VIDEO_FORMAT]) expect(format.timelineLanes, format.id).toContain('takes')
  })
})
