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
  publishArchive,
  publishItemHasContent,
  publishItemsForArchive,
  publishPreflight,
  type PublishContext,
  type StudioDocument,
} from '@katib/core'
import { LONG_VIDEO_FORMAT, LONG_VIDEO_PUBLISH_RECIPE, defaultPublishSelection, findPublishRecipe, formatFor, publishChromeFor, publishLanguageFor, publishRecipeFor } from '@katib/packs'
import { CAMPAIGN_PUBLISH_RECIPE } from '@katib/packs/campaign'
import { PODCAST_BRIEF_PROFILE, PODCAST_INTERVIEW_FORMAT, PODCAST_PROJECT_TYPE, PODCAST_PUBLISH_RECIPE as RECIPE, TYPE_DATA } from '@katib/packs/podcast'
import { exportLabelsFor } from '@/pages/editor/deliverables/exportLabels'
import { sha256 } from '@/shared/sha256'

const NOW = '2026-12-25T09:00:00.000Z'
const SHOW = 'Bread and Salt'
const EPISODES = ['format.podcast-interview', 'format.podcast-conversation', 'format.podcast-solo']
const PAGES = TYPE_DATA.formats.filter(({ id }) => !EPISODES.includes(id))

const template: StudioDocument = {
  ...createDocument(formatFor('format.podcast-template'), { id: 'template', title: 'Episode template', now: NOW }),
  sections: [{ id: 't1', role: 'intro', title: 'Intro', body: 'This is Bread and Salt.' }],
}
const episode: StudioDocument = {
  ...createDocument(PODCAST_INTERVIEW_FORMAT, { id: 'e6', title: 'The bakery that never closed', now: NOW }),
  brief: { fields: {} },
  sections: [
    { id: 'a', role: 'intro', title: 'Intro', body: 'Good evening. This is Bread and Salt.' },
    { id: 'b', role: 'topic', title: 'The oven at night', body: 'Who keeps it lit?', notes: 'QUIET NOTE' } as StudioDocument['sections'][number],
    { id: 'c', role: 'break', title: '', body: '', soundCue: 'Theme, ten seconds, then under', plannedSeconds: 98 },
    { id: 'd', role: 'sponsor', title: 'Rihla Olive Oil', body: 'Sponsored by Rihla.', mustSay: 'the code BREAD' },
  ],
}

function contextFor(document: StudioDocument, code: string | null): PublishContext {
  return {
    document,
    labels: exportLabelsFor(null),
    chapterClock: { speakingWpm: 150 },
    briefFields: PODCAST_BRIEF_PROFILE.fields.map(({ id, label }) => ({ id, label })),
    brief: { fields: { [PODCAST_BRIEF_PROFILE.promiseFieldId!]: 'The people who cook for a living.' } },
    format: formatFor(document.formatId),
    language: publishLanguageFor(code),
    chrome: publishChromeFor(code),
    pages: { 'publish.internal.template': [template] },
  }
}

async function folderOf(code: string | null, all = false) {
  const recipe = publishRecipeFor(RECIPE, code)
  const context = contextFor(episode, code)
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
  it('is the script and the run of show, named by the show and the episode', async () => {
    const { archive } = await folderOf(null)
    expect(archive.filename).toBe('Bread and Salt · The bakery that never closed — 2026-12-25.zip')
    const root = 'bread-and-salt-the-bakery-that-never-closed'
    expect([...archive.paths].sort()).toEqual(
      ['00-START-HERE.html', `01-script/${root}-script.md`, `01-script/${root}-teleprompter.txt`, `02-run-of-show/${root}-run-of-show.csv`, `02-run-of-show/${root}-run-of-show.html`].map((path): unknown => expect.stringMatching(new RegExp(`(^|/)${path.replaceAll('.', '\\.')}$`))),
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
    expect(sent.archive.paths.some((path) => path.includes('04-working-notes'))).toBe(false)
    for (const content of sent.text.values()) {
      expect(content).not.toContain('QUIET NOTE')
      expect(content).not.toContain('the code BREAD')
    }
    const { archive, text } = await folderOf(null, true)
    expect(archive.paths.filter((path) => path.includes('04-working-notes'))).toHaveLength(2)
    expect(text.get('publish.internal.template')).toContain('This is Bread and Salt.')
    expect(text.get('publish.internal.brief')).toContain('The people who cook for a living.')
  })

  it('says the order of its own folders, not a video’s', async () => {
    const { index } = await folderOf(null)
    expect(index).toContain('The script first, then the run of show, then the working notes.')
    expect(index).not.toMatch(/packaging|edit needs/i)
  })

  it('goes out in Arabic with the parts, the names and the page in Arabic, the run of show’s columns in English', async () => {
    const { archive, text, index } = await folderOf('ar')
    expect(index).toContain('كل ما يلزم لتسجيل هذه الحلقة.')
    expect(archive.paths.some((path) => path.includes('السكريبت'))).toBe(true)
    expect(archive.paths.every((path) => !path.includes('·'))).toBe(true)
    expect(text.get('publish.script.teleprompter')).toContain('[فاصل]')
    expect(text.get('publish.run-of-show-html')).toContain('<html lang="ar" dir="rtl">')
    const words = TYPE_DATA.recipeIn!.ar!
    for (const { id } of RECIPE.items) expect(words.items[id], id).toBeDefined()
    expect(words.neverIncluded).toHaveLength(RECIPE.neverIncluded.length)
  })

  it('has no file for a template nobody has written in', () => {
    const item = RECIPE.items.find(({ id }) => id === 'template')!
    const empty = { ...template, sections: template.sections.map((section) => ({ ...section, body: ' ' })) }
    expect(publishItemHasContent(item, { ...contextFor(episode, null), pages: { 'publish.internal.template': [empty] } })).toBe(false)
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
