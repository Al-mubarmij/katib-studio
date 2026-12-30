/** What is still open before a hand-off (C9-7, ADR 0259 point 7). */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { createProject, type Project, type RangeComment, type StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage, createMemoryStorage } from '@/shared/persistence/studioStorage'
import { ignorePlace } from '@katib/core/ignoredPlaces'
import { factsOnPage, shownAt } from '@katib/core/factPlaces'
import { newFact, sayFact } from '@katib/core/projectFacts'
import { TypeContext, type TypeActs } from '../typeParts'
import { StillOpen, type OpenLine } from './StillOpen'

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

it('names each question nobody has resolved, and nothing else a page has', () => {
  const said = (over: Partial<RangeComment>) => ({ id: over.body, state: 'open', createdAt: '2026-01-01T00:00:00.000Z', anchor: { sectionId: 's1' }, ...over }) as RangeComment
  const page = {
    id: 'page',
    title: 'Page, Arabic',
    formatId: 'format.article',
    sections: [{ id: 's1', title: '', body: '' }],
    comments: [said({ body: 'Is it 89?', for: { name: 'Tareq' }, by: '2020-01-01' }), said({ body: 'Settled', for: { name: 'Tareq' }, state: 'resolved' }), said({ body: 'A remark' })],
  } as unknown as StudioDocument
  let lines: readonly OpenLine[] = []
  const root = createRoot(document.createElement('div'))
  act(() =>
    root.render(
      <StudioProvider storage={createMemoryStorage()}>
        <StillOpen
          pages={[page]}
          draw={(all) => {
            lines = all
            return null
          }}
        />
      </StudioProvider>,
    ),
  )
  expect(lines).toHaveLength(1)
  expect(lines[0]!.text.replace(/[\u2066-\u2069]/g, '')).toMatch(/^Page, Arabic · Is it 89\? · Tareq · [\d,]+ days late$/)
  act(() => root.unmount())
})

/** What is said of a project's pages, and what a press on a line does. */
async function linesOf(pages: StudioDocument[], more: Partial<Project>) {
  const now = '2026-01-01T00:00:00.000Z'
  const project: Project = { ...createProject({ id: 'p1', now, title: 'Rawa' }), documentIds: pages.map(({ id }) => id), ...more, metadata: { projectTypeId: 'project.campaign', ...more.metadata } }
  const none = { save: () => Promise.resolve(), delete: () => Promise.resolve() }
  const storage = createBrowserStorage({ documents: { ...none, get: (id) => Promise.resolve(pages.find((page) => page.id === id)), list: () => Promise.resolve(pages.map((page) => ({ ...page, wordCount: 0 }))) }, projects: { ...none, list: () => Promise.resolve([project]) } })
  const did: unknown[] = []
  const acts = { goToSection: (...to: unknown[]) => did.push(to), showPane: (id: string) => did.push(id) } as unknown as TypeActs
  let studio!: StudioValue
  let lines: readonly OpenLine[] = []
  function Shown() {
    studio = useStudio()
    return (
      <StillOpen
        pages={pages}
        draw={(all) => {
          lines = all
          return null
        }}
      />
    )
  }
  const root = createRoot(document.createElement('div'))
  act(() => root.render(<StudioProvider storage={storage}><TypeContext value={{ parts: {}, acts }}><Shown /></TypeContext></StudioProvider>))
  await act(() => studio.openDocument(pages[0]!.id))
  const text = lines.map((line) => line.text.replace(/[\u2066-\u2069]/g, ''))
  lines.forEach(({ go }) => go?.())
  act(() => root.unmount())
  return { text, did }
}
const page = (id: string, sections: { id: string; role?: string; body: string }[]) =>
  ({ id, title: id, formatId: 'format.landing-page', status: 'draft', projectId: 'p1', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', sections: sections.map((section) => ({ title: '', ...section })) }) as unknown as StudioDocument

it('names a page that still says a fact as it was, with the way there, and not one that does on purpose', async () => {
  const price = sayFact(newFact('89 riyals', 'en', { id: 'price', now: '2026-01-01T00:00:00.000Z', wordingId: 'a' }), 'en', '109 riyals', { id: 'b', now: '2026-01-02T00:00:00.000Z' })
  const old = page('Old', [{ id: 's', body: 'Now 109 riyals. It is 89 riyals.' }])
  const said = page('Said', [{ id: 's', body: 'It was 89 riyals.' }])
  const { text, did } = await linesOf([old, ignorePlace(said, price.id, shownAt(factsOnPage(said, [price])[0]!))], { facts: [price] })
  expect(text).toEqual(['Old · 109 riyals · Still 89'])
  expect(did).toEqual([['Old', 's', { start: 22, end: 24 }]])
})

it('names two pages that are one whose parts are matched by a guess, once, with the way to Side by side', async () => {
  const english = page('Home', [1, 2, 3].map((at) => ({ id: `e${at}`, role: 'faq', body: `Question ${at}` })))
  const arabic = page('الرئيسية', [1, 2].map((at) => ({ id: `a${at}`, role: 'faq', body: `سؤال ${at}` })))
  const metadata = { otherLanguage: { Home: { page: 'الرئيسية', in: 'en' }, الرئيسية: { page: 'Home', in: 'ar' } } }
  const { text, did } = await linesOf([english, arabic], { metadata })
  expect(text).toEqual(['Home · الرئيسية · 2 parts matched by their order'])
  expect(did).toEqual([['Home', 'e1'], 'language'])
  const told = { ...arabic, sections: arabic.sections.map((part, at) => ({ ...part, [`also:e${at + 1}`]: true })) }
  expect((await linesOf([english, told], { metadata })).text).toEqual([])
})
