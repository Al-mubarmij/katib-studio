/** An answer to a fact is to all of it (C9-6, ADR 0259 points 3 and 5). */
import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createProject, type Project, type StudioDocument } from '@katib/core'
import { withAnswer } from '@katib/core/answers'
import { askAboutFact, newFact, pageOfFact, sayFact, setFactField, withCommentsOf, type Fact } from '@katib/core/projectFacts'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { AnsweredBy } from '../answers/AnsweredBy'
import { StillOpen } from '../catchUp/StillOpen'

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
async function draw(shown: ReactNode, facts: Fact[] = []) {
  const project: Project = { ...createProject({ id: 'p1', now: NOW, title: 'Rawa' }), documentIds: ['one'], metadata: { projectTypeId: 'project.campaign' }, facts }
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
  let lines: readonly string[] = []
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
  expect(lines).toEqual(['The price \u00b7 Tareq'])
})
