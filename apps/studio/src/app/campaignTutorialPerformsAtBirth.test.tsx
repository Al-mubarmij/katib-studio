/**
 * THE CAMPAIGN'S TUTORIAL IS PERFORMED WHOLE (ADR 0034 addendum 6). `words.test.ts` guards the words. This guards
 * that what they say was done is in the project a writer gets, on whichever day they ask for it, and that a
 * project that cannot be made whole is not made at all.
 */
import 'fake-indexeddb/auto'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { briefProfileFor, CAMPAIGN_TUTORIAL, formatFor, projectTypeFor, publishChromeFor, publishLanguageFor, wholePublishRecipe } from '@katib/packs'
import * as job from '@katib/packs/tutorialCampaign'
import { projectBriefOf, projectLexiconOf, folderOf, foldersOf, otherLanguageOf, projectTypeIdOf, readBackConfirmedOn, statusOf, translationsOf, type PublishContext, type StudioDocument } from '@katib/core'
import { refusalNow, refusalsOf } from '@katib/core/adSheet'
import { answersBySection } from '@katib/core/answers'
import { openQuestions } from '@katib/core/catchUp'
import { factsOnPage, shownAt } from '@katib/core/factPlaces'
import { goneOut, WENT } from '@katib/core/goneOut'
import { handOversOf, KEYS, namesOut } from '@katib/core/handOver'
import { dayOfEnds, untilsOf } from '@katib/core/lastDay'
import { owedOf } from '@katib/core/owes'
import { addDays, creatorOf, dayNotesOf, dayOf, fromOf, goesToOf, hourOf, ideaOf, isPinned, leadsToOf, makesOf, timeZoneOf, weekStartsOf } from '@katib/core/posts'
import { factLinksOf, factsOf, wordingsOf } from '@katib/core/projectFacts'
import { isIgnored } from '@katib/core/ignoredPlaces'
import { jobFiles, withPages } from '@/pages/editor/publish/jobFiles'
import { listCuts } from '@/shared/persistence/cutsStore'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { performCampaign, type Performed } from '@/features/session/campaignTutorial'

/** The seven weekdays, a birth whose opening is in the next month, and one whose opening is in the next year. */
const BIRTHS = ['2027-03-07', '2027-03-08', '2027-03-09', '2027-03-10', '2027-03-11', '2027-03-12', '2027-03-13', '2027-04-29', '2026-12-30']

describe.each(BIRTHS)('the Campaign’s tutorial made on %s', (birth) => {
  const opening = job.openingFor(birth)
  const say = (words: string) => job.filled(words, opening)
  const day = (offset: number) => addDays(opening, offset)
  const made = performCampaign(`${birth}T06:30:00.000Z`)
  const pagesOf = ({ pages, documents }: Performed) => {
    const byId = new Map(documents.map((doc) => [doc.id, doc]))
    return { doc: (name: string) => byId.get(pages.get(name)!)!, partId: (page: string, part: string) => pages.get(`${page} ${part}`)! }
  }
  const all = (name: 'comments', docs: readonly StudioDocument[]) => docs.flatMap((doc) => doc[name] ?? [])

  it('opens on a Sunday one to seven days ahead', () => {
    expect(new Date(`${opening}T00:00:00Z`).getUTCDay()).toBe(0)
    expect(opening > birth && opening <= addDays(birth, 7)).toBe(true)
  })

  it('has every page, whole, in its folder, with its day, its idea and what stands beside its words', async () => {
    const done = await made
    const { project, documents } = done
    const { doc, partId } = pagesOf(done)
    expect(documents).toHaveLength(job.PAGES.length)
    expect(project.documentIds).toEqual(documents.map(({ id }) => id))
    expect(foldersOf(project).map(({ name }) => name)).toEqual(job.FOLDERS.map(({ name }) => name))
    for (const page of job.PAGES) {
      const has = doc(page.id)
      const format = formatFor(page.format)
      expect([has.title, has.formatId, has.projectId], page.id).toEqual([page.title, page.format, project.id])
      expect(has.sections.map(({ title, body }) => ({ title, body })), page.id).toEqual(page.parts.map(({ title, words }) => ({ title, body: say(words) })))
      expect(foldersOf(project).find(({ id }) => id === folderOf(project, has.id))?.name, page.id).toBe(job.FOLDERS.find(({ id }) => id === page.folder)?.name)
      expect([dayOf(has), hourOf(has), makesOf(has), goesToOf(has), leadsToOf(has), isPinned(has)], page.id).toEqual([page.day === undefined ? null : day(page.day), page.hour ?? null, page.makes ?? '', page.goesTo ?? '', page.leadsTo ?? '', page.pinned ?? false])
      expect(creatorOf(has), page.id).toBe(page.creator ? doc(page.creator).id : null)
      expect(ideaOf(has, job.IDEA_TITLES), page.id).toBe(page.idea ? job.ideaTitle(page) : null)
      expect(Boolean(goneOut(has, format)), page.id).toBe(job.isOut(page, birth))
      if (page.state) expect(statusOf(has), page.id).toBe(page.state)
      for (const { id, room, note, meaning, seconds, from, english } of page.parts) {
        const section = has.sections.find((one) => one.id === partId(page.id, id))!
        expect([section.room, section.handoffNote, section.meaning, section.plannedSeconds, fromOf(section)], `${page.id} › ${id}`).toEqual([room, note && say(note), meaning && say(meaning), seconds, from === undefined ? null : day(from)])
        if (english) expect(translationsOf(has)[0]?.sections[section.id], `${page.id} › ${id}`).toBe(say(english))
      }
      if (page.pair) expect(otherLanguageOf(project, has.id)?.id, page.id).toBe(doc(page.pair).id)
    }
  })

  it('has the Brief, the terms, the settings, the days and the materials', async () => {
    const { project, files } = await made
    expect([projectTypeIdOf(project), project.title, timeZoneOf(project), weekStartsOf(project)]).toEqual([job.PROJECT.type, job.PROJECT.title, job.PROJECT.timeZone, job.PROJECT.weekStarts])
    expect(projectBriefOf(project)?.fields).toEqual(Object.fromEntries(Object.entries(job.BRIEF).map(([field, words]) => [field, say(words)])))
    expect(readBackConfirmedOn(project, say(job.BRIEF['read-back']!))).toBeTruthy()
    for (const [line, owing] of Object.entries(job.OWED)) expect(new Set(owedOf(project)[line])).toEqual(new Set(owing))
    expect(briefProfileFor(projectTypeFor(job.PROJECT.type).briefProfileId)!.mustSayKinds!.length).toBeGreaterThan(1)
    expect(projectLexiconOf(project)).toHaveLength(job.TERMS.names.length)
    expect(dayNotesOf(project)).toEqual(Object.fromEntries(Object.entries(job.DAY_NOTES).map(([offset, note]) => [day(Number(offset)), say(note)])))
    expect(project.sharedMaterials?.map(({ title, body }) => ({ title, body }))).toEqual(job.MATERIALS.map(({ title, body }) => ({ title: say(title), body: say(body) })))
    expect(files).toHaveLength(job.MATERIALS.filter(({ sheet }) => sheet).length)
  })

  it('has every fact as it is said now and as it was, who settled it, and the words that rest on it', async () => {
    const done = await made
    const { doc } = pagesOf(done)
    const facts = factsOf(done.project)
    expect(facts).toHaveLength(job.FACTS.length)
    for (const one of job.FACTS) {
      const fact = facts.find(({ name }) => name === one.name)!
      expect([fact.name, fact.state, fact.settledBy], one.id).toEqual([one.name, one.state, one.settledBy])
      expect(wordingsOf(fact).map(({ words }) => words).sort(), one.id).toEqual(one.wordings.map(({ words }) => say(words)).sort())
      expect(Boolean(fact.proof), one.id).toBe(Boolean(one.proof))
      for (const { page } of one.linked ?? []) expect(doc(page).sections.flatMap(factLinksOf).some(({ fact: of }) => of === fact.id), `${one.id} on ${page}`).toBe(true)
      for (const page of one.saidOn) expect(factsOnPage(doc(page), [fact]).length, `${one.id} on ${page}`).toBeGreaterThan(0)
    }
  })

  it('has every comment, question and answer by who said it, and no moment that has not come', async () => {
    const done = await made
    const { doc, partId } = pagesOf(done)
    const said = all('comments', done.documents)
    expect(said).toHaveLength(job.COMMENTS.length + job.ANSWERS.length)
    for (const one of job.COMMENTS) {
      const has = doc(one.on.page).comments!.find(({ body }) => body === say(one.words))!
      expect([has.author?.name, has.state, has.anchor.quote, has.replies?.length ?? 0], one.id).toEqual([one.by, one.settled ? 'resolved' : 'open', say(one.on.words), one.replies?.length ?? 0])
    }
    const asked = job.COMMENTS.filter(({ asks, settled }) => asks && !settled)
    expect(done.documents.flatMap(openQuestions).map((one) => [one.for?.name, one.by, one.holds?.length]).sort()).toEqual(asked.map(({ asks }) => [asks!.of, day(asks!.by), asks!.holds.length]).sort())
    expect(said.filter(({ verdict }) => verdict)).toHaveLength(job.ANSWERS.length)
    const moments = JSON.stringify([done.project, done.documents, done.versions, done.cuts, done.takes]).match(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z/gu)!
    expect(moments.filter((moment) => moment > `${birth}T06:30:00.000Z`)).toEqual([])
    // Lina's yes to the Arabic page is older than two of its lines.
    const landing = answersBySection(doc('landing-ar'), formatFor('format.landing-page'))
    expect(landing.some(({ section, answers }) => section.id === partId('landing-ar', 'price') && answers.some((one) => one.is === 'lapsed'))).toBe(true)
  })

  it('has the links, the last days, the takes, the cuts, the refusal, what went out and the folder', async () => {
    const done = await made
    const { doc } = pagesOf(done)
    const { project, documents } = done
    expect(documents.flatMap((one) => one.passageLinks ?? [])).toHaveLength(job.LINKS.length)
    expect(documents.flatMap((one) => untilsOf(one).map(({ now, words, ends }) => [now, words, dayOfEnds(ends)]))).toEqual(job.UNTILS.map(({ on, then, ends }) => [say(on.words), say(then), day(ends.day)]))
    for (const page of new Set(job.TAKES.map((one) => one.page))) expect(done.takes[doc(page).id]!.takes.map(({ text, name }) => [text, name])).toEqual(job.TAKES.filter((one) => one.page === page).map(({ words, name }) => [say(words), name ?? '']))
    for (const cut of job.CUTS) expect(done.cuts[doc(cut.page).id]!.map(({ section }) => section.body)).toContain(say(cut.part.words))
    for (const { page, over } of job.REFUSALS) expect([refusalsOf(project, doc(page).id).length, Boolean(refusalNow(project, doc(page).id))]).toEqual([1, !over])
    const sent = job.PAGES.filter((page) => job.isOut(page, birth) && !formatFor(page.format).stages)
    expect(Object.values(done.versions).flat().filter(({ id }) => id.startsWith(WENT))).toHaveLength(sent.length)
    expect(handOversOf(project).map((one) => [one.for, one.items])).toEqual([[job.HANDED_OVER.for, [...job.HANDED_OVER.items]]])
    // What is kept of the folder is what Hand off keeps of it (`jobFiles.ts`), and what changed since is found by it.
    const recipe = withPages(wholePublishRecipe(projectTypeFor(job.PROJECT.type).publishRecipeId!)!, false)
    const typed = job.HANDED_OVER.pages.map(doc)
    const contexts = typed.map((document) => ({ document, format: formatFor(document.formatId), sectionNote: recipe.sectionNote, language: publishLanguageFor('en'), chrome: publishChromeFor('en') }) as PublishContext)
    const now = jobFiles({ project, title: project.title, who: 'Sara', at: `${birth}T06:30:00.000Z`, recipe, contexts, typed, changedSince: new Set(), made: undefined, projects: 'en', selection: new Set(job.HANDED_OVER.items), versionOf: () => undefined })
    const names = namesOut(project, KEYS)
    // The two prices are one string, though they stand at different places of their pages; and a folder goes by its name.
    const html = now.made.files['publish.pages'] as string
    const price = (JSON.parse(now.made.files['publish.strings-json'] as string) as Record<string, Record<string, string>>)['opening-page.what-it-costs']!
    expect(price).toEqual({ en: expect.stringContaining('109 riyals a month') as string, ar: expect.stringContaining('109 ريالات في الشهر') as string })
    expect(html).toMatch(new RegExp(`<h2><bdi[^>]*>${job.FOLDERS.find(({ id }) => id === 'page')!.name}</bdi></h2>`))
    // The line for the waiting list was written the evening after.
    expect(Object.entries(now.names[KEYS]).filter(([part, name]) => names[part] !== name).map(([, name]) => name)).toEqual(['price_list'])
    expect(Object.keys(names).every((part) => part in now.names[KEYS])).toBe(true)
    const went = new Set(Object.values(handOversOf(project)[0]!.pages))
    expect(now.sources.filter((source) => !went.has(now.state(source).id)).map(({ typed }) => typed.title)).toEqual(['صفحة الافتتاح', 'Opening page', 'نصوص الدفع'])
    for (const { page, fact } of job.SAYS_IT_ON_PURPOSE) {
      const old = factsOnPage(doc(page), factsOf(project)).filter((place) => place.old && place.fact.name === job.FACTS.find(({ id }) => id === fact)!.name)
      expect(old.length, page).toBeGreaterThan(0)
      expect(old.every((place) => isIgnored(doc(page).dismissedFindings, place.fact.id, shownAt(place))), page).toBe(true)
    }
  })
})

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('asked for in the studio', () => {
  let root: Root | null = null
  let latest: StudioValue | null = null
  const studio = () => latest!
  const storage = createBrowserStorage()

  async function open() {
    function Probe() {
      latest = useStudio()
      return null
    }
    root = createRoot(document.createElement('div'))
    act(() => root!.render(<StudioProvider storage={storage}><Probe /></StudioProvider>))
    await act(async () => studio().createProjectOfType(CAMPAIGN_TUTORIAL))
  }
  afterEach(() => {
    act(() => root?.unmount())
    vi.restoreAllMocks()
  })

  it('is a Campaign of the writer’s own: kept, open on The message, with nothing to undo or to save', async () => {
    await open()
    const { activeDocument } = studio()
    expect(studio().notice).toBeNull()
    expect(activeDocument?.title).toBe(job.PAGES.find(({ id }) => id === job.OPENS_ON)!.title)
    expect([studio().canUndo, studio().dirty]).toEqual([false, false])
    const [project] = (await storage.projects.list()).filter(({ title }) => title === job.PROJECT.title)
    expect(projectTypeIdOf(project!)).toBe('project.campaign')
    expect(project!.documentIds).toHaveLength(job.PAGES.length)
    const pages = await Promise.all(project!.documentIds.map((id) => storage.documents.get(id)))
    for (const { title, state } of job.PAGES) if (state) expect(pages.filter((page) => page!.title === title).map((page) => statusOf(page!)), title).toContain(state)
    const cutsKept = project!.documentIds.map((id) => listCuts(id))
    expect(cutsKept.flat()).toHaveLength(job.CUTS.length)
  })

  it('is made again beside the first, which keeps its words', async () => {
    const [first] = (await storage.projects.list()).filter(({ title }) => title === job.PROJECT.title)
    const before = JSON.stringify([first, ...(await Promise.all(first!.documentIds.map((id) => storage.documents.get(id))))])
    await open()
    const both = (await storage.projects.list()).filter(({ title }) => title.startsWith(job.PROJECT.title))
    expect(both).toHaveLength(2)
    expect(new Set(both.flatMap(({ documentIds }) => documentIds)).size).toBe(2 * job.PAGES.length)
    expect(JSON.stringify([both.find(({ id }) => id === first!.id), ...(await Promise.all(first!.documentIds.map((id) => storage.documents.get(id))))])).toBe(before)
  })

  it('leaves nothing behind when it cannot be kept whole, and says so', async () => {
    const projects = (await storage.projects.list()).length
    const documents = (await storage.documents.list()).length
    const save = storage.documents.save.bind(storage.documents)
    let left = 20
    vi.spyOn(storage.documents, 'save').mockImplementation((doc) => (left-- > 0 ? save(doc) : Promise.reject(new Error('no room'))))
    await open()
    expect(studio().notice).toMatchObject({ kind: 'error', text: 'Sorry, that project could not be created.' })
    vi.restoreAllMocks()
    expect((await storage.projects.list()).length).toBe(projects)
    expect((await storage.documents.list()).length).toBe(documents)
  })
})
