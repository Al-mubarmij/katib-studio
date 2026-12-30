/** Ads and the sheet that came back (C9-11, ADR 0259 point 9): what is first, what is kept, and what is never taken. */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createProject, type Project, type StudioDocument } from '@katib/core'
import { figuresOf, refusalNow, refusalsOf } from '@katib/core/adSheet'
import { AD_NAMES } from '@katib/core/handOver'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { TypeContext, type TypeActs } from '../typeParts'
import { AdFacts } from './AdFacts'
import { pickAd, putSheet, takeSheet } from './adsHere'
import { AdsView } from './AdsView'

const NOW = '2027-03-01T00:00:00.000Z'
const ad = (id: string, title: string, words: string) =>
  ({ id, title, formatId: 'format.meta-ad', status: 'draft', projectId: 'p1', createdAt: NOW, updatedAt: NOW, sections: [{ id: `${id}-w`, role: 'primary-text', title: 'Primary text', body: words }] }) as unknown as StudioDocument
const ARABIC = ['العلبة بـ 89 ريالًا', 'Rawa تحمّصها ثم تصلك']
const first = ad('one', 'A-1', 'Order it, then we roast it.')
const PAGES = [{ ...first, sections: [...first.sections, ...ARABIC.map((body, at) => ({ id: `one-${at}`, role: 'headline', title: 'Headline', body })), { id: 'one-d', role: 'description', title: 'Description', body: 'نحمّصها بعد طلبك.' }] }, ad('two', 'B-1', 'Out of coffee again?')]

let host: HTMLElement
let studio!: StudioValue
let acts: TypeActs
let unmount = () => {}
beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  pickAd(null)
  putSheet(null)
  host = document.createElement('div')
  document.body.append(host)
  const project = { ...createProject({ id: 'p1', now: NOW, title: 'Rawa' }), documentIds: PAGES.map(({ id }) => id), metadata: { projectTypeId: 'project.campaign', [AD_NAMES]: { one: 'A-1-EN', two: 'B-1-EN' } } } as Project
  const none = { save: () => Promise.resolve(), delete: () => Promise.resolve() }
  const storage = createBrowserStorage({ documents: { ...none, get: (id) => Promise.resolve(PAGES.find((page) => page.id === id)!), list: () => Promise.resolve(PAGES.map((page) => ({ ...page, wordCount: 0 }))) }, projects: { ...none, list: () => Promise.resolve([project]) } })
  const root = createRoot(host)
  acts = { studio: () => studio, showView: vi.fn() } as unknown as TypeActs
  function Shown() {
    studio = useStudio()
    return (
      <TypeContext.Provider value={{ parts: {}, acts }}>
        <AdsView phone={{ back: { accessibleName: 'Back', onBack: () => {} } }} />
        <AdFacts />
      </TypeContext.Provider>
    )
  }
  act(() => root.render(<StudioProvider storage={storage}><Shown /></StudioProvider>))
  await act(() => studio.openDocument('one'))
  await vi.waitFor(() => expect(listed()).toHaveLength(2))
  unmount = () => act(() => root.unmount())
})
afterEach(() => {
  unmount()
  host.remove()
  vi.unstubAllGlobals()
})
const settle = (what: () => void) =>
  vi.waitFor(async () => {
    await act(() => new Promise((go) => setTimeout(go, 20)))
    what()
  }, { timeout: 4000 })
const listed = () => [...host.querySelectorAll('ul[aria-label=Ads] > li')].map((row) => row.textContent)
const button = (name: string) => [...host.querySelectorAll('button')].find((one) => one.textContent === name)!
const sheet = (text: string, name = 'results.csv') => new File([text], name, { type: 'text/csv' })
const project = () => studio.activeProject!

it('takes nothing of a sheet before Keep, and puts the refused ad first with why', async () => {
  await act(() => takeSheet(sheet('Name,Status,Policy details,Orders sold\r\nB-1-EN,Disapproved,Health claim,\r\nA-1-EN,Approved,,46\r\nC-9-EN,Approved,,3'), acts))
  await settle(() => expect(host.textContent.replace(/[\u2066-\u2069]/g, '')).toContain('Not in this project: C-9-EN'))
  expect(refusalNow(project(), 'two')).toBeNull()
  act(() => button('Keep changes').click())
  await settle(() => expect(listed()[0]).toContain('Refused: Health claim'))
  expect(listed()[0]).toContain('Out of coffee again?')
  expect(figuresOf(project(), 'one')).toMatchObject([{ label: 'Orders sold', said: '46' }])
})

it('runs Arabic words from the right, and each of them by itself', () => {
  const words = [...host.querySelectorAll('.fc-fact__words')]
  expect(words.map((line) => line.getAttribute('dir'))).toEqual(['ltr', 'rtl', 'rtl', 'ltr'])
  expect([...words[1]!.querySelectorAll('bdi')].map((one) => one.textContent)).toEqual(ARABIC)
})

it('leaves the project as it was when the sheet is left', async () => {
  await act(() => takeSheet(sheet('Name,Status\r\nB-1-EN,Disapproved'), acts))
  await settle(() => expect(button('Keep changes')).toBeTruthy())
  const before = project()
  act(() => button('Cancel').click())
  expect(project()).toBe(before)
  expect(listed()).toHaveLength(2)
})

it('gives back a file that is of no ad here, and one that is no sheet', async () => {
  const otherwise = vi.fn()
  await act(() => takeSheet(sheet('Cup,Price\r\nLatte,14'), acts, otherwise))
  await act(() => takeSheet(new File(['x'], 'cup.png', { type: 'image/png' }), acts, otherwise))
  expect(otherwise).toHaveBeenCalledTimes(2)
  expect(acts.showView).not.toHaveBeenCalled()
  await act(() => takeSheet(sheet('Name,Status\r\nB-1-EN,Approved'), acts, otherwise))
  expect(otherwise).toHaveBeenCalledTimes(2)
})

it('keeps the words that were refused after the ad is accepted, and forgets a tick that said no why', async () => {
  act(() => pickAd('two'))
  const box = () => host.querySelector<HTMLInputElement>('input[type=checkbox]')!
  await settle(() => expect(box()).toBeTruthy())
  act(() => box().click())
  expect(refusalNow(project(), 'two')).not.toBeNull()
  act(() => box().click())
  expect(refusalsOf(project(), 'two')).toHaveLength(0)
  await act(() => takeSheet(sheet('Name,Status,Reason\r\nB-1-EN,Disapproved,Health claim'), acts))
  await settle(() => expect(button('Keep changes')).toBeTruthy())
  act(() => button('Keep changes').click())
  await settle(() => expect(box()?.checked).toBe(true))
  act(() => box().click())
  expect(refusalNow(project(), 'two')).toBeNull()
  expect(refusalsOf(project(), 'two')).toMatchObject([{ why: 'Health claim', words: [{ words: 'Out of coffee again?' }] }])
})
