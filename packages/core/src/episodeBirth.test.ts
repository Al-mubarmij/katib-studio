import { describe, expect, it } from 'vitest'
import { linkedSectionState } from './derivedDocument'
import { createDocument, type Section, type StudioDocument } from './document'
import { startEpisode } from './episodeBirth'
import type { Format } from './types'

const INTERVIEW = {
  id: 'interview',
  label: 'Interview',
  structureTemplate: [
    { role: 'intro', label: 'Intro', max: 1 },
    { role: 'topic', label: 'Topic' },
    { role: 'section', label: 'Section', seed: false },
    { role: 'break', label: 'Break', seed: false },
    { role: 'outro', label: 'Outro', max: 1 },
  ],
  starts: [
    { role: 'intro', title: 'Intro' },
    { role: 'topic', title: 'Topic' },
    { role: 'topic', title: 'Topic' },
    { role: 'outro', title: 'Outro' },
  ],
} as unknown as Format

const NOW = '2026-12-25T10:00:00.000Z'
const made = () => createDocument(INTERVIEW, { now: NOW, id: 'new' })
const part = (id: string, role: string | undefined, title: string, body = ''): Section => ({ id, ...(role ? { role } : {}), title, body })
const template = (sections: Section[], over: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'template', title: 'Episode template', formatId: 'template', status: 'draft', sections, createdAt: NOW, updatedAt: NOW, ...over,
})
const FOUR = [part('i', 'intro', 'Intro', 'This is the show.'), part('e', 'episode', 'The episode'), part('o', 'outro', 'Outro', 'Goodbye.'), part('g', 'for-guest', 'For the guest', 'An hour.')]

const start = (over: Partial<Parameters<typeof startEpisode>[0]> = {}) => {
  let next = 0
  return startEpisode({ made: made(), format: INTERVIEW, template: template(FOUR), episodes: [], now: NOW, mintId: () => `m${(next += 1)}`, ...over })
}
const read = (doc: StudioDocument) => doc.sections.map(({ role, title, body }) => `${role ?? '-'}:${title}:${body}`)

describe('an episode started from the template', () => {
  it('has its parts, with the Format\'s own untitled where "The episode" stands; what the guest is told stays', () => {
    expect(read(start())).toEqual(['intro:Intro:This is the show.', 'topic::', 'topic::', 'outro:Outro:Goodbye.'])
  })

  it('keeps the template\'s order, with its breaks and its own segments', () => {
    const parts = [FOUR[2]!, part('b', 'break', 'Break', 'Back soon.'), FOUR[1]!, part('s', undefined, 'The bill', 'What it cost.'), FOUR[0]!]
    expect(read(start({ template: template(parts) }))).toEqual(['outro:Outro:Goodbye.', 'break:Break:Back soon.', 'topic::', 'topic::', '-:The bill:What it cost.', 'intro:Intro:This is the show.'])
  })

  it('stands before the outro, or at the end, where the place for it is gone', () => {
    expect(read(start({ template: template([FOUR[0]!, FOUR[2]!]) }))).toEqual(['intro:Intro:This is the show.', 'topic::', 'topic::', 'outro:Outro:Goodbye.'])
    expect(read(start({ template: template([FOUR[0]!]) }))).toEqual(['intro:Intro:This is the show.', 'topic::', 'topic::'])
  })

  it('records where each part came from, and nothing for its own', () => {
    const doc = start({ template: template(FOUR), templateVersion: { id: 'v', label: 'Saved', createdAt: NOW } })
    const [intro, topic, , outro] = doc.sections
    expect(Object.keys(doc.sectionLinks!)).toEqual([intro!.id, outro!.id])
    expect(doc.sectionLinks![intro!.id]).toEqual({ sourceSectionId: 'i', sourceTitle: 'Intro', sourceText: 'This is the show.', linkedAt: NOW })
    expect(doc.ancestry).toEqual({ kind: 'derived', sourceDocumentId: 'template', sourceTitle: 'Episode template', sourceVersionId: 'v', sourceVersionLabel: 'Saved', sourceVersionSavedAt: NOW, derivedAt: NOW })
    expect(linkedSectionState(doc.sectionLinks![intro!.id]!, 'A new greeting.', intro!.body)).toEqual({ script: 'script-changed', ownText: 'still-the-scripts-words' })
    expect(topic!.id).not.toBe(intro!.id)
  })

  it('brings what a read must say and a part\'s sound cue', () => {
    const parts = [{ ...FOUR[0]!, soundCue: 'Theme' }, FOUR[1]!, { ...part('r', 'section', 'Rihla'), mustSay: 'the code bread' }]
    expect(start({ template: template(parts) }).sections.map(({ mustSay, soundCue }) => mustSay ?? soundCue)).toEqual(['Theme', undefined, undefined, 'the code bread'])
  })

  it('takes the target, and the latest season, whose next number is counted', () => {
    const doc = start({ template: template(FOUR, { target: { minutes: 45 } }), episodes: [{}, { season: 3 }, { season: 2 }] })
    expect([doc.target, doc.season, doc.episodeNumber]).toEqual([{ minutes: 45 }, 3, undefined])
    expect('season' in start({ episodes: [{}] })).toBe(false)
  })

  it('carries what is about the words: marks, a pause, a breath, a source', () => {
    const doc = start({
      template: template([{ ...FOUR[0]!, marks: [{ kind: 'bold', start: 0, end: 4 }] }, FOUR[1]!], {
        heldBeats: [{ id: 'h', sectionId: 'i', seconds: 10, note: '' }] as never,
        breathMarks: [{ id: 'b', sectionId: 'i', position: 4 }] as never,
        materials: [{ id: 'm', title: 'Bible', sources: [], body: '' }, { id: 'n', title: 'Unused', sources: [], body: '' }],
        links: [{ id: 'l', materialId: 'm', sectionId: 'i', createdAt: NOW }],
        comments: [{ id: 'c' }] as never,
      }),
    })
    const intro = doc.sections[0]!
    expect(intro.marks).toHaveLength(1)
    expect(doc.heldBeats![0]).toMatchObject({ sectionId: intro.id, seconds: 10 })
    expect(doc.breathMarks![0]).toMatchObject({ sectionId: intro.id, position: 4 })
    expect(doc.materials!.map(({ title }) => title)).toEqual(['Bible'])
    expect(doc.links![0]).toMatchObject({ sectionId: intro.id, materialId: doc.materials![0]!.id })
    expect('comments' in doc).toBe(false)
  })

  it('is the Format\'s own start where the show has no template', () => {
    const doc = start({ template: undefined })
    expect(read(doc)).toEqual(['intro:Intro:', 'topic::', 'topic::', 'outro:Outro:'])
    expect('ancestry' in doc || 'sectionLinks' in doc).toBe(false)
  })
})

describe('an episode started from an idea', () => {
  const ideas = template([part('one', undefined, 'The night shift', 'Ask who opens.'), part('two', undefined, 'A recipe', 'Ask whose it is.')], {
    id: 'ideas',
    materials: [{ id: 'm', title: 'Notes', sources: [], body: 'who opens the shop' }],
    passageLinks: [
      { id: 'p', createdAt: NOW, material: { id: 'a', materialId: 'm', start: 0, end: 3, quote: 'who' }, manuscript: { id: 'b', sectionId: 'one', start: 4, end: 7, quote: 'who' } },
      { id: 'q', createdAt: NOW, material: { id: 'c', materialId: 'm', start: 0, end: 3, quote: 'who' }, manuscript: { id: 'd', sectionId: 'two', start: 4, end: 7, quote: 'who' } },
    ] as never,
  })

  it('takes its title and its notes, with their links to sources, and says which idea it was', () => {
    const before = structuredClone(ideas)
    const doc = start({ idea: { document: ideas, sectionId: 'one' } })
    expect(doc.title).toBe('The night shift')
    expect(read(doc)).toEqual(['intro:Intro:This is the show.', 'topic::Ask who opens.', 'topic::', 'outro:Outro:Goodbye.'])
    expect(doc.fromIdea).toBe('one')
    expect(doc.passageLinks).toHaveLength(1)
    expect(doc.passageLinks![0]!.manuscript).toMatchObject({ sectionId: doc.sections[1]!.id, quote: 'who' })
    expect(doc.passageLinks![0]!.material.materialId).toBe(doc.materials![0]!.id)
    expect(ideas).toEqual(before)
  })

  it('keeps the name a new document has where the idea has none', () => {
    const doc = start({ idea: { document: template([part('one', undefined, ' ', 'Notes.')], { id: 'ideas' }), sectionId: 'one' }, template: undefined })
    expect(doc.title).toBe('Untitled Interview')
    expect(doc.sections[1]!.body).toBe('Notes.')
  })
})
