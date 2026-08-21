import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FindingsPanel } from './FindingsPanel'
import { type RangeComment } from '@katib/core'
import { type MaterialPassageLink } from '@katib/core'
import { type ScreenNote } from '@katib/core'
import { type CheckFinding } from '@katib/core'

const comment: RangeComment = {
  id: 'c', body: 'راجع هذا', state: 'open', createdAt: '2026-08-13T00:00:00.000Z', updatedAt: '2026-08-13T00:00:00.000Z',
  anchor: { id: 'a', sectionId: 's', start: 0, end: 6, quote: 'مرحبًا', prefix: '', suffix: ' 👩🏽‍💻', state: 'attached' },
}

beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true })
afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
})

describe('open comments in Findings', () => {
  it('lists bidi-safe comment facts and delegates a direct range jump', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const jump = vi.fn()
    act(() => root.render(<FindingsPanel findings={null} comments={[comment]} onRun={() => undefined} onJump={() => undefined} onJumpComment={jump} />))
    expect(host.textContent).toContain('Comments')
    expect(host.textContent).toContain('راجع هذا')
    expect(host.textContent).toContain('مرحبًا')
    act(() => host.querySelector<HTMLButtonElement>('.ed-findings-row')!.click())
    expect(jump).toHaveBeenCalledWith(comment)
    act(() => root.unmount())
  })

  it('lists detached exact source endpoints as factual jumpable rows', () => {
    const link: MaterialPassageLink = {
      id: 'p', createdAt: '2026-08-13T00:00:00.000Z',
      material: { id: 'pm', materialId: 'm', start: 0, end: 3, quote: 'خبر', prefix: '', suffix: ' واحد', state: 'attached' },
      manuscript: { id: 'ps', sectionId: 's', start: 0, end: 3, quote: 'خبر', prefix: '', suffix: ' قديم', state: 'detached' },
    }
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const jump = vi.fn()
    act(() => root.render(<FindingsPanel findings={null} sourceLinks={[link]} onRun={() => undefined} onJump={() => undefined} onJumpSourceLink={jump} />))
    expect(host.textContent).not.toContain('Not run yet')
    expect(host.textContent).toContain('1 to look at')
    expect(host.textContent).toContain('manuscript endpoint detached')
    expect(host.textContent).toContain('source not checked')
    act(() => host.querySelector<HTMLButtonElement>('.ed-findings-row')!.click())
    expect(jump).toHaveBeenCalledWith(link)
    act(() => root.unmount())
  })

  it('lists a detached quote card as a factual jumpable row (C-018 — Findings is where the notice sends you)', () => {
    const note: ScreenNote = {
      id: 'sn', kind: 'quote-card', primary: 'Speaker', secondary: '', createdAt: '2026-08-13T00:00:00.000Z',
      anchor: { id: 'a', sectionId: 's', start: 0, end: 6, quote: 'مرحبًا', prefix: '', suffix: '', state: 'detached' },
    }
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const jump = vi.fn()
    act(() => root.render(<FindingsPanel findings={null} screenNotes={[note]} onRun={() => undefined} onJump={() => undefined} onJumpScreenNote={jump} />))
    expect(host.textContent).not.toContain('Not run yet')
    expect(host.textContent).toContain('1 to look at')
    expect(host.textContent).toContain('Screen notes')
    expect(host.textContent).toContain('Quote card detached')
    expect(host.textContent).toContain('مرحبًا')
    act(() => host.querySelector<HTMLButtonElement>('.ed-findings-row')!.click())
    expect(jump).toHaveBeenCalledWith(note)
    act(() => root.unmount())
  })
})

describe('a bidi-hygiene finding (COMIC-010) renders through the shared checks list', () => {
  it('shows the "Bidi" chip and label, and jumps to the section like any other check', () => {
    const finding: CheckFinding = {
      check: 'bidi',
      label: 'Bidi',
      message: 'A hidden bidi control character (U+200F RIGHT-TO-LEFT MARK) appears in "Hook".',
      sectionId: 's1',
      sectionTitle: 'Hook',
      snippet: 'مرحبا',
    }
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const jump = vi.fn()
    act(() => root.render(<FindingsPanel findings={[finding]} onRun={() => undefined} onJump={jump} />))
    expect(host.textContent).toContain('Bidi')
    expect(host.textContent).toContain('U+200F RIGHT-TO-LEFT MARK')
    act(() => host.querySelector<HTMLButtonElement>('.ed-findings-row')!.click())
    expect(jump).toHaveBeenCalledWith('s1')
    act(() => root.unmount())
  })
})
