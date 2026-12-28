/** HOW A PAGE OF THE NOTEBOOK GOES OUT, AND WHERE IT CAN GO (ADR 0262): Copy, Open in X, and Move to a project. */
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { createDocument, createProject, HOME_TYPE_ID, projectIdOf, withProjectType, type Project, type Section, type StudioDocument } from '@katib/core'
import { pictureIn, picturesSeen } from '@katib/core/pictures'
import { dayOf } from '@katib/core/posts'
import { fetchTypeData, formatFor } from '@katib/packs'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import type { StudioValue } from '@/features/session/StudioProvider'
import { moveNotes, projectsFor } from './moveNote'
import { copy, copyLabel, forX, newProjects, nextOf, NOTHING, openInX, outOf, turned, whyNotX } from './noteActs'

const NOW = '2026-12-28T10:00:00.000Z'
const part = (id: string, body: string, role?: string): Section => ({ id, title: '', body, ...(role && { role }) })
beforeAll(async () => void (await fetchTypeData(['format.note', 'format.x-thread', 'format.x-post', 'format.instagram-reel', 'format.instagram-post', 'project.campaign', 'project.long-video'])))

const page = (formatId: string, sections: Section[], more: Partial<StudioDocument> = {}): StudioDocument => ({ ...createDocument(formatFor(formatId), { title: 'A line' }), id: `page-${formatId}`, projectId: 'home', sections, ...more })
const home: Project = withProjectType(createProject({ id: 'home', now: NOW, title: 'Notebook' }), HOME_TYPE_ID)
const studioWith = (doc: StudioDocument, more: Partial<StudioValue> = {}) =>
  ({ activeDocument: doc, activeFormat: formatFor(doc.formatId), activeProject: home, projects: [home], projectMaterials: doc.materials ?? [], documents: [], materialSeam: { store: {} }, cuts: () => [], versions: () => [], showNotice: vi.fn(), ...more }) as unknown as StudioValue

describe('the picture a page is seen with', () => {
  const picture = (id: string) => ({ id, title: `${id}.jpg`, body: '', sources: [], file: { key: `file-${id}`, name: `${id}.jpg`, type: 'image/jpeg', size: 9 } })
  const kind = (id: string) => formatFor(`format.${id}`)

  it('is in the first place the next kind has for one, through a note too, and is where it was on the way back', () => {
    const post = page('format.x-post', [part('a', 'one\n\ntwo', 'words')], { materials: [picture('cat')], picture: 'cat' })
    const note = turned(post, kind('x-post'), kind('note'))
    expect(note.materials).toEqual(post.materials)
    const thread = turned(note, kind('note'), kind('x-thread'))
    expect(thread.sections.map(({ id }) => pictureIn(thread, id)?.id)).toEqual(['cat', undefined])
    expect(turned(thread, kind('x-thread'), kind('x-post')).picture).toBe('cat')
  })

  it('stays with the words when two posts of a thread are one, and the thread is a note', () => {
    const thread = page('format.x-thread', [part('a', 'one', 'hook'), { ...part('b', 'two', 'point'), picture: 'dog' }], { materials: [picture('dog')] })
    const note = turned(thread, kind('x-thread'), kind('note'))
    expect(picturesSeen(note)).toEqual([{ on: 'a', key: 'file-dog' }])
    expect(pictureIn(turned(note, kind('note'), kind('instagram-reel')), '')?.id).toBe('dog')
  })
})

describe('what Copy gives', () => {
  it('is a thread’s posts one at a time, with the empty ones left out, and it goes on to the next and round', async () => {
    const written: string[] = []
    vi.stubGlobal('navigator', { clipboard: { writeText: (text: string) => (written.push(text), Promise.resolve()) } })
    const studio = studioWith(page('format.x-thread', [part('a', 'one', 'hook'), part('b', '  ', 'point'), part('c', 'two', 'point')]))
    const out = outOf(studio)
    expect(copyLabel(out, 0)).toBe('Copy post 1')
    for (const at of [0, 1, 0]) {
      expect(nextOf(studio.activeDocument!.id, out)).toBe(at)
      await copy(studio)
    }
    expect(written).toEqual(['one', 'two', 'one'])
    vi.unstubAllGlobals()
  })
  it('is one post with no number, a caption, a film’s words, and a note whole', () => {
    const label = (doc: StudioDocument) => copyLabel(outOf(studioWith(doc)), 0)
    expect(label(page('format.x-thread', [part('a', 'one', 'hook')]))).toBe('Copy post')
    expect(label(page('format.instagram-post', [part('a', 'one', 'caption'), part('b', 'a drawer', 'alt-text')]))).toBe('Copy caption')
    expect(outOf(studioWith(page('format.instagram-post', [part('a', 'one', 'caption'), part('b', 'a drawer', 'alt-text')]))).posts[0]!.text).toBe('one')
    expect(label(page('format.instagram-reel', [part('a', '', 'seen'), part('b', 'said', 'said'), part('c', '', 'caption')]))).toBe('Copy words')
    expect(label(page('format.note', [part('a', 'one\ntwo')]))).toBe('Copy')
  })
})

describe('Open in X', () => {
  it('is there for a note and for what is X’s, and says why it cannot', () => {
    expect(['format.note', 'format.x-post', 'format.x-thread', 'format.instagram-post'].map((id) => forX(formatFor(id)))).toEqual([true, true, true, false])
    const why = (words: string) => whyNotX(studioWith(page('format.x-post', [part('a', words, 'words')])))
    expect(why('')).toBe(NOTHING)
    expect(why('س'.repeat(280))).toBeNull()
    expect(why('س'.repeat(281))).toMatch(/1 character too many of 280/)
  })
  it('gives X the words and nothing else, whatever is in them', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    const words = 'نصف & half? #tag\nhttps://example.com/?a=b&c=d 100%'
    openInX(studioWith(page('format.x-post', [part('a', words, 'words')])))
    const [address, , how] = open.mock.calls[0]!
    const at = new URL(address as string)
    expect(`${at.origin}${at.pathname}`).toBe('https://x.com/intent/tweet')
    expect([...at.searchParams.keys()]).toEqual(['text'])
    expect(at.searchParams.get('text')!.replace(/[\u200e\u200f\u061c]/g, '')).toBe(words)
    expect(how).toContain('noopener')
    open.mockRestore()
  })
})

describe('Move to a project…', () => {
  /** The studio's acts, as far as a move uses them. */
  function moving(doc: StudioDocument, target: Project, from: Project = home) {
    let studio: StudioValue
    let landed: StudioDocument | undefined
    const born = (formatId: string, projectId: string) => ({ ...createDocument(formatFor(formatId)), id: 'born', projectId })
    const arrive = async (shape: (made: StudioDocument) => Promise<StudioDocument>, formatId: string) => {
      landed = await shape(born(formatId, target.id))
      studio = { ...studio, activeDocument: landed, activeProject: target }
    }
    studio = studioWith(doc, {
      dirty: true,
      activeProject: from,
      projects: [from, target],
      save: vi.fn(() => Promise.resolve()),
      deleteDocument: vi.fn(() => Promise.resolve()),
      createDocument: ((formatId: string, _in: string, _title: string, shape: never) => arrive(shape, formatId)) as never,
      createProjectOfType: ((_type: string, _language: undefined, { formatId, shape }: { formatId: string; shape: never }) => arrive(shape, formatId)) as never,
    })
    const storage = { documents: { get: () => Promise.resolve(landed) } } as unknown as StudioStorage
    return { move: (projectId: string) => moveNotes(() => studio, storage, [doc.id], { projectId }), landed: () => landed!, studio: () => studio }
  }
  const video = withProjectType(createProject({ id: 'film', now: NOW, title: 'The film' }), 'project.long-video')
  const campaign = withProjectType(createProject({ id: 'eid', now: NOW, title: 'Eid' }), 'project.campaign')
  const comments = [{ id: 'c', anchor: { sectionId: 'a', start: 0, end: 3, quote: 'one', before: '', after: '', state: 'attached' }, body: 'why?', createdAt: NOW }] as unknown as StudioDocument['comments']

  it('offers every kind and project but the Notebook, and those made from a list', () => {
    expect(newProjects().map(({ id }) => id)).toEqual(expect.arrayContaining(['project.long-video', 'project.campaign']))
    expect(newProjects().some(({ id, fromMaterial }) => id === HOME_TYPE_ID || fromMaterial)).toBe(false)
    expect(projectsFor({ projects: [home, video] })).toEqual([video])
  })
  it('is the same page where both are this browser’s: its id, words, comments and name, saved first', async () => {
    const doc = page('format.note', [part('a', 'one')], { comments })
    const { move, landed, studio } = moving(doc, video)
    await move('film')
    expect(landed()).toMatchObject({ id: doc.id, title: doc.title, sections: doc.sections, comments })
    expect(projectIdOf(landed())).toBe('film')
    expect(studio().save).toHaveBeenCalled()
    expect(studio().deleteDocument).not.toHaveBeenCalled()
    expect(studio().showNotice).toHaveBeenCalledWith(expect.objectContaining({ text: 'Moved to The film' }))
  })
  it('is a copy where one of them is on the account, and the first goes to the Trash', async () => {
    const doc = page('format.note', [part('a', 'one')], { comments })
    const { move, landed, studio } = moving(doc, { ...video, sharedId: 'room' }, { ...home, sharedId: 'mine' })
    await move('film')
    expect(landed().id).toBe('born')
    expect(landed().title).toBe(doc.title)
    expect(landed().sections.map(({ body }) => body)).toEqual(['one'])
    expect(landed().comments).toHaveLength(1)
    expect(landed().ancestry).toBeUndefined()
    expect(studio().deleteDocument).toHaveBeenCalledWith([doc.id], expect.anything())
  })
  it('takes the materials it names and no others: its Cuts’ and versions’ where they go too, and their files to the account', async () => {
    const material = (id: string) => ({ id, title: id, body: '', sources: [], file: { key: `file-${id}`, name: `${id}.mp3`, type: 'audio/mpeg', size: 3 } })
    const link = (materialId: string) => ({ id: `l-${materialId}`, materialId, sectionId: 'a', createdAt: NOW })
    const doc = page('format.note', [part('a', 'one')], { links: [link('call')] })
    const get = vi.fn(() => Promise.resolve(null))
    const kept = {
      projectMaterials: ['call', 'cut', 'older', 'another'].map(material),
      cuts: () => [{ section: part('b', ''), links: [link('cut')] }],
      versions: () => [{ snapshot: { ...doc, links: [link('older')] } }],
      materialSeam: { store: { get } },
    }
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))))
    const here = moving(doc, video)
    Object.assign(here.studio(), kept)
    await here.move('film')
    expect(here.landed().materials?.map(({ id }) => id)).toEqual(['call', 'cut', 'older'])
    expect(get).not.toHaveBeenCalled()
    // A copy has no Cuts and no versions, so what only they name stays where it is.
    const { move, landed, studio } = moving(doc, { ...video, sharedId: 'room' }, { ...home, sharedId: 'mine' })
    Object.assign(studio(), kept)
    await move('film')
    expect(landed().materials?.map(({ id }) => id)).toEqual(['call'])
    expect(landed().links?.map(({ materialId }) => materialId)).toEqual(['call'])
    expect(new Set(get.mock.calls.map(([key]: unknown[]) => key))).toEqual(new Set(['file-call']))
    expect(studio().showNotice).toHaveBeenLastCalledWith(expect.objectContaining({ text: 'A file did not come with it. It is still in the Notebook.' }))
    vi.unstubAllGlobals()
  })
  it('of several moved from a list with none of them open, what they name goes to the project and what was stored on them stays the Notebook’s too', async () => {
    const material = (id: string) => ({ id, title: id, body: '', sources: [] })
    const link = (materialId: string) => ({ id: `l-${materialId}`, materialId, sectionId: 'a', createdAt: NOW })
    const one = { ...page('format.note', [part('a', 'one')], { links: [link('shared'), link('kept')] }), id: 'one' }
    const two = { ...page('format.note', [part('a', 'two')], { links: [link('old')], materials: [material('old')] }), id: 'two' }
    const holds = { ...page('format.note', [part('a', 'three')], { materials: [material('kept')] }), id: 'three' }
    const own = { ...home, sharedMaterials: [material('shared'), material('unnamed')] }
    const all: Record<string, StudioDocument> = { one, two, three: holds }
    let landed: StudioDocument | undefined
    const save = vi.fn(() => Promise.resolve())
    const studio = studioWith(one, {
      activeDocument: null,
      projects: [own, video],
      documents: [one, two, { ...holds, keepsMaterials: true }] as never,
      refreshProjects: () => Promise.resolve(),
      readDocument: (id) => Promise.resolve(all[id]),
      changeDocument: (id, change) => {
        all[id] = change(all[id]!)
        return Promise.resolve(true)
      },
      createDocument: (async (_format: string, projectId: string, _title: string, shape: (made: StudioDocument) => Promise<StudioDocument>) => void (landed = await shape({ ...one, projectId }))) as never,
    })
    await moveNotes(() => studio, { documents: { get: () => Promise.resolve(landed) }, projects: { save } } as unknown as StudioStorage, ['one', 'two'], { projectId: 'film' })
    expect(landed!.materials!.map(({ id }) => id).sort()).toEqual(['kept', 'shared'])
    expect(all.two).toMatchObject({ projectId: 'film', materials: [{ id: 'old' }] })
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ id: 'home', sharedMaterials: [material('shared'), material('unnamed'), material('old')] }))
  })
  it('what is out is Published in a Campaign, on the day it went', async () => {
    const doc = page('format.x-post', [part('a', 'one', 'words')], { publishedAt: new Date(2026, 11, 26, 12).toISOString() })
    const { move, landed } = moving(doc, campaign)
    await move('eid')
    const stages = formatFor('format.x-post').stages!
    expect(landed().episodeStage).toBe(stages.find(({ out }) => out)!.id)
    expect(dayOf(landed())).toBe('2026-12-26')
    expect(landed().publishedAt).toBeUndefined()
  })
})
