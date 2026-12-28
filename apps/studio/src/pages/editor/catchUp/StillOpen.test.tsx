/** What is still open before a hand-off (C9-7, ADR 0259 point 7). */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { RangeComment, StudioDocument } from '@katib/core'
import { StudioProvider } from '@/features/session/StudioProvider'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { StillOpen } from './StillOpen'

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
  let lines: readonly string[] = []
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
  expect(lines[0]!.replace(/[\u2066-\u2069]/g, '')).toMatch(/^Page, Arabic · Is it 89\? · Tareq · [\d,]+ days late$/)
  act(() => root.unmount())
})
