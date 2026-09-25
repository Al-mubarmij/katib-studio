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
    act(() => root.render(<FindingsPanel documentWord="script" findings={null} comments={[comment]} onRun={() => undefined} onJump={() => undefined} onJumpComment={jump} />))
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
    act(() => root.render(<FindingsPanel documentWord="script" findings={null} sourceLinks={[link]} onRun={() => undefined} onJump={() => undefined} onJumpSourceLink={jump} />))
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
    act(() => root.render(<FindingsPanel documentWord="script" findings={null} screenNotes={[note]} onRun={() => undefined} onJump={() => undefined} onJumpScreenNote={jump} />))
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

describe('structural search — role + condition (ADR 0079, IDE-007)', () => {
  const sections = [
    { id: 's1', title: 'Hook', role: 'hook' },
    { id: 's2', title: 'Payoff', role: 'payoff' },
    { id: 's3', title: 'Second hook', role: 'hook' },
  ]

  it('lists nothing until a role or a condition is chosen', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    act(() =>
      root.render(
        <FindingsPanel
          documentWord="script"
          findings={null}
          onRun={() => undefined}
          onJump={() => undefined}
          structuralSearch={{
            sections,
            format: null,
            noMaterialSectionIds: new Set(['s2']),
            noTranslationSectionIds: new Set(),
          }}
        />,
      ),
    )
    expect(host.querySelector('.ed-findings-structural-list')).toBeNull()
    expect(host.textContent).not.toContain('No sections match')
    act(() => root.unmount())
  })

  it('combines role AND condition, and jumps to a matching section on click', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const jump = vi.fn()
    act(() =>
      root.render(
        <FindingsPanel
          documentWord="script"
          findings={null}
          onRun={() => undefined}
          onJump={jump}
          structuralSearch={{
            sections,
            format: null,
            noMaterialSectionIds: new Set(['s1', 's2']),
            noTranslationSectionIds: new Set(),
          }}
        />,
      ),
    )
    const [roleSelect, conditionSelect] = [
      ...host.querySelectorAll<HTMLSelectElement>('.ed-findings-structural-select'),
    ]

    // Role alone: both hooks.
    act(() => {
      roleSelect!.value = 'hook'
      roleSelect!.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect([...host.querySelectorAll('.ed-findings-structural-list li')].map((li) => li.textContent)).toEqual(
      expect.arrayContaining([expect.stringContaining('Hook'), expect.stringContaining('Second hook')]),
    )

    // Role + condition: only the hook with no linked Material.
    act(() => {
      conditionSelect!.value = 'no-material'
      conditionSelect!.dispatchEvent(new Event('change', { bubbles: true }))
    })
    const rows = [...host.querySelectorAll<HTMLButtonElement>('.ed-findings-structural-list .ed-findings-row')]
    expect(rows).toHaveLength(1)
    expect(rows[0]?.textContent).toContain('Hook')
    act(() => rows[0]?.click())
    expect(jump).toHaveBeenCalledWith('s1')
    act(() => root.unmount())
  })

  it('says plainly when nothing matches, rather than an empty silence', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    act(() =>
      root.render(
        <FindingsPanel
          documentWord="script"
          findings={null}
          onRun={() => undefined}
          onJump={() => undefined}
          structuralSearch={{
            sections,
            format: null,
            noMaterialSectionIds: new Set(),
            noTranslationSectionIds: new Set(),
          }}
        />,
      ),
    )
    const conditionSelect = host.querySelector<HTMLSelectElement>(
      '.ed-findings-structural-field:nth-of-type(2) .ed-findings-structural-select',
    )
    act(() => {
      conditionSelect!.value = 'no-material'
      conditionSelect!.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(host.textContent).toContain('No sections match')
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
    act(() => root.render(<FindingsPanel documentWord="script" findings={[finding]} onRun={() => undefined} onJump={jump} />))
    expect(host.textContent).toContain('Bidi')
    expect(host.textContent).toContain('U+200F RIGHT-TO-LEFT MARK')
    act(() => host.querySelector<HTMLButtonElement>('.ed-findings-row')!.click())
    expect(jump).toHaveBeenCalledWith('s1')
    act(() => root.unmount())
  })
})
