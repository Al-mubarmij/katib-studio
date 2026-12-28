/**
 * THE POSTS OF A CAMPAIGN (ADR 0258), over the real provider and its Save: the kinds and what each
 * opens with, a post started on a day or from a pillar, moved and put back, and the file its
 * planner reads. What is drawn is checked in a browser (`e2e/calendar.spec.ts`).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DocumentRepository, DocumentSummary, Project, ProjectRepository, StudioDocument } from '@katib/core'
import { listFormats, listProjectTypes } from '@katib/packs'
import { CAMPAIGN_PROJECT_TYPE, MESSAGE_FORMAT } from '@katib/packs/campaign'
import { POST_FORMATS, POST_PLATFORMS, placeOf } from '@katib/packs/posts'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { rolesToChoose } from '../InspectorTab'
import type { TypeActs } from '../typeParts'
import { commands, NAME_FIRST } from './commands'
import { calendarCsv, files, CALENDAR_FILE } from './monthFile'
import { toSameIdea, useMonth, type Month } from './month'
import { kindRows, newPost } from './startPost'
import { useIdea, type Idea } from './useIdea'

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list = (): Promise<DocumentSummary[]> => Promise.resolve([...this.docs.values()].map((doc) => ({ ...doc, wordCount: 0 })))
  get = (id: string) => Promise.resolve(this.docs.get(id))
  delete = (id: string) => Promise.resolve(void this.docs.delete(id))
  save = (doc: StudioDocument) => Promise.resolve(void this.docs.set(doc.id, doc))
}
class Projects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list = () => Promise.resolve([...this.items.values()])
  save = (project: Project) => Promise.resolve(void this.items.set(project.id, project))
  delete = (id: string) => Promise.resolve(void this.items.delete(id))
}

interface Row {
  id: string
  enabled: (at: never) => boolean
  whyDisabled: (at: never) => string
  run: (at: never) => void
}

const goTo = vi.fn()
const acts = { goToSection: goTo } as unknown as TypeActs
let root: Root
let documents: Documents
let latest: StudioValue
let month: Month
let idea: Idea
const studio = () => latest
const does = (act_: () => Promise<unknown> | void) =>
  act(async () => {
    await act_()
    await vi.dynamicImportSettled()
    await new Promise((done) => setTimeout(done, 5))
  })
const posts = () => [...documents.docs.values()].filter(({ formatId }) => placeOf(formatId))

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  localStorage.clear()
  goTo.mockClear()
  documents = new Documents()
  function Probe() {
    latest = useStudio()
    month = useMonth()
    idea = useIdea()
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
  await does(() => studio().createProjectOfType('project.campaign'))
})
afterEach(() => {
  act(() => root.unmount())
  vi.unstubAllGlobals()
})

describe('the kinds of post', () => {
  it('are nine over four platforms, each with a name in Arabic for every part it can have', () => {
    expect(POST_PLATFORMS.map(({ label, kinds }) => `${label}: ${kinds.map((kind) => kind.label).join(', ')}`)).toEqual(['Instagram: Post, Carousel, Reel, Stories', 'X: Post, Thread', 'TikTok: Video', 'Snapchat: Spotlight, Stories'])
    for (const { id, structureTemplate, structureIn } of POST_FORMATS) {
      const arabic = structureIn!.ar!
      for (const { role } of structureTemplate) expect(((part) => part?.title || part?.word)(arabic.find((part) => part.role === role)), `${id} ${role}`).toMatch(/[\u0600-\u06FF]/)
    }
  })

  it('stand in the Calendar, and not under Documents', () => {
    const node = CAMPAIGN_PROJECT_TYPE.rootNodes.find((one) => typeof one !== 'string' && one.id === 'calendar')
    expect(node).toMatchObject({ label: 'Calendar', shut: true })
    for (const { id } of POST_FORMATS) expect((node as { formatIds?: readonly string[] }).formatIds).toContain(id)
    // And in no other project type.
    const others = listProjectTypes().filter(({ id }) => id !== CAMPAIGN_PROJECT_TYPE.id)
    for (const type of others) expect(type.rootNodes.some((one) => typeof one !== 'string' && one.id === 'calendar'), type.id).toBe(false)
  })

  it('take the place of the Line sheet’s Caption and Bio, which a sheet that has them keeps', () => {
    const sheet = listFormats().find(({ id }) => id === 'format.lines')!
    const roles = (role: string) => rolesToChoose(sheet, { id: 'a', role, title: '', body: '' })!.map((slot) => slot.role)
    expect(roles('tagline')).not.toContain('caption')
    expect(roles('tagline')).not.toContain('bio')
    expect(roles('caption')).toContain('caption')
    expect(roles('caption')).not.toContain('bio')
  })
})

describe('a post started', () => {
  it('on a day is empty, on that day, with the caret in its first part', async () => {
    await does(() => newPost(studio(), goTo, 'format.instagram-post', { day: '2027-03-14' }))
    const [made] = posts()
    expect(made).toMatchObject({ day: '2027-03-14', title: '', formatId: 'format.instagram-post' })
    expect(made!.sections.map(({ body }) => body)).toEqual([''])
    expect(goTo).toHaveBeenCalledWith(made!.id, made!.sections[0]!.id, { start: 0, end: 0 })
    // Every kind has a place in the menu.
    expect(kindRows(() => {}).filter(({ kind }) => kind === 'action')).toHaveLength(POST_FORMATS.length)
  })

  it('from a pillar carries it, and waits for the pillar to have a name', async () => {
    const message = studio().activeDocument!
    expect(message.formatId).toBe(MESSAGE_FORMAT.id)
    const pillar = message.sections.find(({ role }) => role === MESSAGE_FORMAT.laneRole)!
    const start = (commands(acts, studio) as Row[]).find(({ id }) => id === 'type.section.format.x-post')!
    const at = { formatId: MESSAGE_FORMAT.id, editor: { selectedSection: { id: pillar.id } } } as never
    await does(() => studio().editSection(pillar.id, { title: '' }))
    expect(start.enabled(at)).toBe(false)
    expect(start.whyDisabled(at)).toBe(NAME_FIRST)
    await does(() => studio().editSection(pillar.id, { title: 'Baked here' }))
    expect(start.enabled(at)).toBe(true)
    await does(() => void start.run(at))
    const [made] = posts()
    expect(made!.sections[0]).toMatchObject({ body: '', threads: ['Baked here'] })
    expect(month.posts).toMatchObject([{ idea: 'Baked here', place: 'X · Post', title: 'Untitled' }])
  })
})

describe('same idea', () => {
  it('has every post and page that carries it, in the order they go out, and not the Message it is written in', async () => {
    const pillar = studio().activeDocument!.sections.find(({ role }) => role === MESSAGE_FORMAT.laneRole)!
    const project = studio().activeProject!.id
    await does(() => studio().editSection(pillar.id, { title: 'Baked here' }))
    await does(() => void studio().changeDocument(studio().activeDocument!.id, (doc) => ({ ...doc, sections: [...doc.sections, { ...pillar, id: 'second', title: 'Two farms' }] })))
    await does(() => studio().save())
    await does(() => newPost(studio(), goTo, 'format.x-post', { day: '2027-03-14', idea: 'Two farms' }))
    await does(() => newPost(studio(), goTo, 'format.instagram-post', { day: '2027-03-02', idea: 'Two farms' }))
    await does(() => newPost(studio(), goTo, 'format.x-thread', { idea: 'Baked here' }))
    // A page that is no post, and carries both: it is named under either.
    await does(() => studio().createDocument('format.lines', project, undefined, (doc) => ({ ...doc, title: 'Lines', sections: doc.sections.map((one) => ({ ...one, threads: ['Baked here', 'Two farms'] })) })))
    const showView = vi.fn()
    await does(() => toSameIdea({ view: 'type.calendar', showView }, project, ['a keyword', 'Two farms']))
    expect(showView).toHaveBeenCalledWith('type.idea')
    expect(idea.idea).toBe('Two farms')
    expect(idea.posts.map(({ day }) => day)).toEqual(['2027-03-02', '2027-03-14'])
    expect(idea.others.map(({ title }) => title)).toEqual(['Lines'])
    expect(idea.pillar?.section.title).toBe('Two farms')
    await does(() => idea.choose('Baked here'))
    expect(idea.posts.map(({ place }) => place)).toEqual(['X · Thread'])
    expect(idea.others).toHaveLength(1)
    // Where it was opened from is kept while the idea changes.
    expect(month.look.same.from).toBe('type.calendar')
  })
})

describe('a post moved', () => {
  const closed = async (day: string) => {
    const message = studio().activeDocument!.id
    await does(() => newPost(studio(), goTo, 'format.x-post', { day }))
    await does(async () => void (await studio().openDocument(message)))
    return posts()[0]!.id
  }

  it('is saved on its new day, and goes back with one Undo, which is then used up', async () => {
    const id = await closed('2027-03-08')
    await does(() => month.move(id, '2027-03-11'))
    expect(documents.docs.get(id)!.day).toBe('2027-03-11')
    expect(studio().notice).toMatchObject({ action: { label: 'Undo' } })
    let took = false
    await does(() => void (took = month.undoMove()))
    expect(took).toBe(true)
    expect(documents.docs.get(id)!.day).toBe('2027-03-08')
    await does(() => void (took = month.undoMove()))
    expect(took).toBe(false)
  })

  it('to the foot has no day, and no key for one is left in its file', async () => {
    const id = await closed('2027-03-08')
    await does(() => month.move(id, null))
    expect('day' in documents.docs.get(id)!).toBe(false)
  })

  it('that somebody else moved since is left where they put it', async () => {
    const id = await closed('2027-03-08')
    await does(() => month.move(id, '2027-03-11'))
    await does(() => month.change(id, (doc) => ({ ...doc, day: '2027-03-20' })))
    await does(() => void month.undoMove())
    expect(documents.docs.get(id)!.day).toBe('2027-03-20')
  })
})

describe('calendar.csv', () => {
  const doc = (title: string, formatId: string, rest: Partial<StudioDocument>, sections: [string, string][]): StudioDocument =>
    ({ id: title, title, formatId, status: 'draft', notes: '', createdAt: '', updatedAt: '', sections: sections.map(([role, body], at) => ({ id: `${title}-${at}`, role, title: role, body })), ...rest })
  const rows = (csv: string) => csv.replace('\uFEFF', '').replaceAll('"', '').trimEnd().split('\r\n')

  it('has a row for each post in the order they go out, in Arabic, marked as UTF-8 for a spreadsheet', () => {
    const csv = calendarCsv(
      [
        doc('بلا يوم', 'format.tiktok-video', {}, [['said', 'مرحبًا']]),
        doc('افتتحنا', 'format.x-post', { day: '2027-03-14', hour: '07:05', episodeStage: 'approved' }, [['words', 'نفتح اليوم، تعالوا']]),
        doc('الباب', 'format.instagram-post', { day: '2027-03-14', hour: '07:00', pinned: true }, [['caption', 'في السابعة'], ['alt-text', 'باب المقهى'], ['first-comment', '#الرياض']]),
      ],
      [],
      true,
    )
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(rows(csv)).toEqual([
      'اليوم,الساعة,المنصة,النوع,العنوان,الفكرة,المرحلة,الكابشن,النص البديل,التعليق الأول,مثبّت',
      '2027-03-14,07:00,Instagram,Post,الباب,,مسودة,في السابعة,باب المقهى,#الرياض,مثبّت',
      '2027-03-14,07:05,X,Post,افتتحنا,,معتمد,نفتح اليوم، تعالوا,,,',
      ',,TikTok,Video,بلا يوم,,مسودة,,,,',
    ])
  })

  it('says there are no posts while there are none, and is made once there is one', async () => {
    const make = () => files({ studio: studio(), language: { code: 'en' } } as never)
    expect(await make()).toMatchObject({ files: {}, why: { [CALENDAR_FILE]: 'No posts yet.' } })
    await does(() => newPost(studio(), goTo, 'format.x-post', { day: '2027-03-14' }))
    expect(rows((await make()).files[CALENDAR_FILE] as string)).toEqual(['Day,Hour,Platform,Kind,Title,Idea,Stage,Caption,Alt text,First comment,Pinned', '2027-03-14,,X,Post,,,Draft,,,,'])
  })
})
