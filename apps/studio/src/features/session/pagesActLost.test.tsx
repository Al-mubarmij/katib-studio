/**
 * AN ACT ON SEVERAL PAGES THAT CANNOT BE FETCHED IS SAID (ADR 0258 point 13). It is a part of the studio of its
 * own, and with no connection a press on Put back or Replace would end in nothing.
 */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'

vi.mock('./pagesAct', () => {
  throw new Error('no connection')
})

it('the writer is told that part of the studio could not load', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let studio!: StudioValue
  const Probe = () => ((studio = useStudio()), null)
  const nothing = { list: () => Promise.resolve([]), get: () => Promise.resolve(undefined), save: () => Promise.resolve(), delete: () => Promise.resolve() }
  const storage = createBrowserStorage({ documents: nothing, projects: nothing })
  const root = createRoot(document.createElement('div'))
  act(() =>
    root.render(
      <StudioProvider storage={storage}>
        <Probe />
      </StudioProvider>,
    ),
  )
  await act(async () => {
    await expect(studio.actOnPages([])).rejects.toThrow()
  })
  expect(studio.notice?.text).toBe('Sorry, part of the studio could not load.')
  act(() => root.unmount())
  vi.unstubAllGlobals()
})
