/**
 * WHAT A PRESS THAT STARTS AN EPISODE SAVES (ADR 0238 point 10): the template's unsaved words, as
 * it saves an unsaved idea, over the real provider and its Save. An episode is not started on
 * words that could not be saved.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DocumentRepository, DocumentSummary, Project, ProjectRepository, StudioDocument } from '@katib/core'
import { EPISODE_FORMAT_IDS } from '@katib/packs/podcast'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { writeBackup } from '@/shared/persistence/crashBackup'
import type { TypeActs } from '../typeParts'
import { newGuest } from './guest'
import { inShow, isIdeas, newEpisode, templateOf } from './startEpisode'

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  /** The document this store refuses to write. */
  full: string | null = null
  list = (): Promise<DocumentSummary[]> => Promise.resolve([...this.docs.values()].map((doc) => ({ ...doc, wordCount: 0 })))
  get = (id: string) => Promise.resolve(this.docs.get(id))
  delete = (id: string) => Promise.resolve(void this.docs.delete(id))
  save = (doc: StudioDocument) => (doc.id === this.full ? Promise.reject(new Error('full')) : Promise.resolve(void this.docs.set(doc.id, doc)))
}
class Projects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list = () => Promise.resolve([...this.items.values()])
  save = (project: Project) => Promise.resolve(void this.items.set(project.id, project))
  delete = (id: string) => Promise.resolve(void this.items.delete(id))
}

const INTRO = 'Hello and welcome. مرحبًا بكم.'
const [INTERVIEW] = EPISODE_FORMAT_IDS as readonly string[]
const goTo = () => {}
let root: Root
let documents: Documents
let latest: StudioValue
const studio = () => latest

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
  documents = new Documents()
  function Probe() {
    latest = useStudio()
    return null
  }
  root = createRoot(document.createElement('div'))
  act(() =>
    root.render(
      <StudioProvider storage={createBrowserStorage({ documents, projects: new Projects() })}>
        <Probe />
      </StudioProvider>,
    ),
  )
  await does(() => studio().createProjectOfType('project.podcast'))
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

/** An act of the writer's, and all that it loads. */
const does = (act_: () => Promise<unknown> | void) =>
  act(async () => {
    await act_()
    await vi.dynamicImportSettled()
    await new Promise((done) => setTimeout(done, 5))
  })
const open = (id: string) => does(() => studio().openDocument(id))
const template = () => templateOf(studio())!
const ideas = () => inShow(studio()).find((doc) => isIdeas(doc.formatId))!
const episodes = () => [...documents.docs.values()].filter(({ formatId }) => formatId === INTERVIEW)
const typeIn = (body: string) => does(() => studio().editSection(studio().activeDocument!.sections[0]!.id, { body }))
const start = (idea?: string) => does(() => newEpisode(studio(), goTo, INTERVIEW!, idea))
/** The template's intro typed and not saved, and the writer gone to Ideas. */
async function leaveTheTemplate(): Promise<string> {
  await open(template().id)
  await typeIn(INTRO)
  await open(ideas().id)
  expect(documents.docs.get(template().id)!.sections[0]!.body).toBe('')
  return studio().activeDocument!.sections[0]!.id
}

describe('the press that starts an episode', () => {
  it('saves the template’s words left unsaved for another page, and opens the episode with them', async () => {
    const idea = await leaveTheTemplate()
    await typeIn('An idea')
    await start(idea)
    expect(episodes()).toHaveLength(1)
    const [episode] = episodes()
    expect(studio().activeDocument!.id).toBe(episode!.id)
    expect(episode!.sections[0]!.body).toBe(INTRO)
    expect(episode!.fromIdea).toBe(idea)
    // Both pages are saved as Save saves them, and the episode names the version it was made from.
    expect(documents.docs.get(template().id)!.sections[0]!.body).toBe(INTRO)
    expect(documents.docs.get(ideas().id)!.sections[0]!.body).toBe('An idea')
    const [version] = studio().versions(template().id)
    expect(version!.snapshot.sections[0]!.body).toBe(INTRO)
    expect(episode!.ancestry).toMatchObject({ sourceVersionId: version!.id })
    expect(studio().readBackup(template().id)).toBeNull()
  })

  it('saves words an earlier session left in the template', async () => {
    await open(ideas().id)
    const stored = documents.docs.get(template().id)!
    writeBackup({ ...stored, sections: stored.sections.map((section, i) => (i === 0 ? { ...section, body: INTRO } : section)) }, new Date(Date.now() + 1000).toISOString())
    await start()
    expect(episodes()[0]!.sections[0]!.body).toBe(INTRO)
    expect(documents.docs.get(template().id)!.sections[0]!.body).toBe(INTRO)
  })

  it('saves them from the template’s own page', async () => {
    await open(template().id)
    await typeIn(INTRO)
    await start()
    expect(episodes()[0]!.sections[0]!.body).toBe(INTRO)
    expect(documents.docs.get(template().id)!.sections[0]!.body).toBe(INTRO)
  })

  it('makes no version of a template with nothing to save', async () => {
    await open(ideas().id)
    const before = documents.docs.get(template().id)
    await start()
    expect(episodes()).toHaveLength(1)
    expect(documents.docs.get(template().id)).toBe(before)
    expect(studio().versions(template().id)).toHaveLength(0)
  })

  it.each(['the template', 'the idea'])('starts nothing where %s could not be saved, and Save says so', async (which) => {
    const idea = await leaveTheTemplate()
    await typeIn('An idea')
    const refused = which === 'the template' ? template().id : ideas().id
    documents.full = refused
    await start(idea)
    expect(episodes()).toHaveLength(0)
    expect(studio().banner?.text).toBe(`Sorry, “\u2068${which === 'the template' ? 'Episode template' : 'Ideas'}\u2069” could not be saved.`)
    // The writer stays where they were, and the words not saved are still waiting for Save.
    expect(studio().activeDocument!.id).toBe(ideas().id)
    expect([...studio().unsaved]).toEqual([refused])
    expect((await studio().readDocument(template().id))!.sections[0]!.body).toBe(INTRO)
    expect(studio().activeDocument!.sections[0]!.body).toBe('An idea')
    // Try again, and the episode can be started.
    documents.full = null
    await does(() => studio().banner!.action!.run())
    await open(ideas().id)
    await start(idea)
    expect(episodes()[0]!.sections[0]!.body).toBe(INTRO)
  })

  it('takes nothing left on this device into a shared project, which saves as it changes', async () => {
    await open(ideas().id)
    const idea = studio().activeDocument!.sections[0]!.id
    const stored = documents.docs.get(template().id)!
    writeBackup({ ...stored, sections: stored.sections.map((section) => ({ ...section, body: INTRO })) }, new Date(Date.now() + 1000).toISOString())
    const openDocument = vi.fn()
    const save = vi.fn()
    await does(() => newEpisode({ ...studio(), liveSaveState: 'saved', dirty: true, openDocument, save }, goTo, INTERVIEW!, idea))
    expect(openDocument).not.toHaveBeenCalled()
    expect(save).not.toHaveBeenCalled()
    expect(episodes()[0]!.sections[0]!.body).toBe('')
  })
})

it('a new guest of an episode with words that wait for Save leaves them waiting, with the guest on it', async () => {
  await open(ideas().id)
  await start()
  await typeIn('A question')
  const { id } = studio().activeDocument!
  await does(() => newGuest(studio(), { nameDocument: () => {} } as unknown as TypeActs, id))
  const guest = studio().activeDocument!.id
  expect(guest).not.toBe(id)
  expect([...studio().unsaved]).toEqual([id])
  const episode = await studio().readDocument(id)
  expect(episode!.guestIds).toEqual([guest])
  expect(episode!.sections[0]!.body).toBe('A question')
  expect(documents.docs.get(id)!.sections[0]!.body).not.toBe('A question')
})
