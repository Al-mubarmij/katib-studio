/** An answer to a fact is to all of it (C9-6, ADR 0259 points 3 and 5). */
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createProject, type Project, type StudioDocument } from '@katib/core'
import { withAnswer } from '@katib/core/answers'
import { askAboutFact, newFact, pageOfFact, sayFact, setFactField, settleFact, withCommentsOf, type Fact } from '@katib/core/projectFacts'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { AnsweredBy } from '../answers/AnsweredBy'
import { StillOpen, type OpenLine } from '../catchUp/StillOpen'
import { TypeContext, type TypeActs } from '../typeParts'
import { PagesOnly } from '@/shared/projectLimit'
import { FactFacts } from './FactFacts'
import { PhoneFacts } from './PhoneFacts'
import { useFacts } from './useFacts'

const NOW = '2026-01-01T00:00:00.000Z'
const lina = { id: 'lina', name: 'Lina' }
const price = (): Fact => sayFact(newFact('89 riyals', 'en', { id: 'f1', now: NOW, wordingId: 'w1' }), 'ar', '89 \u0631\u064a\u0627\u0644', { id: 'w2', now: NOW })

let host: HTMLElement
let unmount = () => {}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  host = document.createElement('div')
})
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
})
/** The Inspector's fields of a fact, or a phone's screen of it. */
async function drawFact(Shown: typeof FactFacts, fact: Fact, some = false) {
  const pagesOnly = some ? () => null : null
  await draw(<PagesOnly value={pagesOnly}><TypeContext value={{ parts: {}, acts: { fact: fact.id, showFact: () => {} } as unknown as TypeActs }}><Shown /></TypeContext></PagesOnly>, [fact])
}
async function draw(shown: ReactNode, facts: Fact[] = [], brief?: object) {
  const project: Project = { ...createProject({ id: 'p1', now: NOW, title: 'Rawa' }), documentIds: ['one'], metadata: { projectTypeId: 'project.campaign', brief }, facts }
  const page = { id: 'one', title: 'one', formatId: 'format.message', status: 'draft', projectId: 'p1', createdAt: NOW, updatedAt: NOW, sections: [{ id: 's1', title: '', body: '' }] } as unknown as StudioDocument
  const none = { save: () => Promise.resolve(), delete: () => Promise.resolve() }
  const storage = createBrowserStorage({ documents: { ...none, get: () => Promise.resolve(page), list: () => Promise.resolve([{ ...page, wordCount: 0 }]) }, projects: { ...none, list: () => Promise.resolve([project]) } })
  const root = createRoot(host)
  let studio!: StudioValue
  function Shown() {
    studio = useStudio()
    return shown
  }
  act(() => root.render(<StudioProvider storage={storage}><Shown /></StudioProvider>))
  await act(() => studio.openDocument('one'))
  unmount = () => act(() => root.unmount())
}

it('is a change asked for while nothing has changed, and changed since at the first word of either language', async () => {
  const asked = withCommentsOf(price(), withAnswer(pageOfFact(price()), { said: 'change', on: { page: true }, note: 'We roast it on Tuesdays only.' }, { commentId: 'c1', anchorId: 'a1', now: NOW, author: lina }))
  await draw(<AnsweredBy document={pageOfFact(asked)} phone={false} words whole />)
  expect(host.textContent).toContain('Asked for a change')
  expect(host.textContent).toContain('We roast it on Tuesdays only.')
  unmount()
  await draw(<AnsweredBy document={pageOfFact(sayFact(asked, 'en', '109 riyals', { id: 'w3', now: '2026-01-02T00:00:00.000Z' }))} phone={false} words whole />)
  expect(host.textContent).toContain('Changed since they asked')
})

it('names a question about a fact before a hand-off, with whom it is for', async () => {
  let lines: readonly OpenLine[] = []
  const open = askAboutFact(setFactField(price(), 'name', 'The price'), { for: { name: 'Tareq' } }, { id: 'q1', now: NOW })
  await draw(
    <StillOpen
      pages={[]}
      draw={(all) => {
        lines = all
        return null
      }}
    />,
    [open],
  )
  expect(lines).toEqual([{ text: 'The price \u00b7 Tareq' }])
})

it('is said by nobody in the Brief’s list of what must not be said', async () => {
  let places = 0
  function Places() {
    places = useFacts().rowsOf('f1').length
    return null
  }
  const brief = { fields: { offer: '89 riyals a month', 'must-not-say': '89 riyals' } }
  await draw(<Places />, [price()], brief)
  expect(places).toBe(1)
})

const OnAPhone = () => <PhoneFacts back={{ accessibleName: 'Back', onBack: () => {} }} />
for (const [where, Shown] of [['the Inspector', FactFacts], ['a phone', OnAPhone]] as const) {
  it(`in ${where}: somebody with some pages is shown no place for what is not theirs to see, nor an Approve that would be refused`, async () => {
    const answered = withCommentsOf(price(), withAnswer(pageOfFact(price()), { said: 'approved', on: { page: true } }, { commentId: 'c1', anchorId: 'a1', now: NOW, author: lina }))
    const settled = setFactField(settleFact(setFactField(answered, 'source', 'Tareq'), 'settled', { by: 'Hala', on: '2026-01-02', now: NOW }), 'why', 'It is on the invoice')
    const names = () => [...host.querySelectorAll('label')].map((label) => label.textContent.trim())
    await drawFact(Shown, settled)
    expect(names()).toEqual(expect.arrayContaining(['Why', 'Said by', 'Only if']))
    expect(host.textContent).toContain('Answers')
    unmount()
    await drawFact(Shown, settled, true)
    for (const name of ['By', 'Settled by', 'Why', 'Said by']) expect(names()).not.toContain(name)
    expect(names()).toContain('Only if')
    expect(host.textContent).not.toMatch(/Answers|Approve|Proof/)
  })

  it(`in ${where}: a fact said in other words since it was settled says so`, async () => {
    const settled = settleFact(price(), 'settled', { by: 'Tareq', on: '2026-01-01', now: NOW })
    await drawFact(Shown, settled)
    expect(host.textContent).not.toContain('Changed since')
    unmount()
    await drawFact(Shown, sayFact(settled, 'en', '109 riyals', { id: 'w3', now: '2026-01-01T09:00:00.000Z' }))
    expect(host.textContent).toContain('Changed since settled')
  })
}
