import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type CheckFinding } from '@katib/core'
import { FindingsPanel } from './FindingsPanel'

/**
 * The honest absence (ADR 0163). Five of the writing checks are English word and phrase
 * lists, and the matcher behind them turns every character outside `a-z0-9` into a space —
 * so on an Arabic manuscript they return nothing, and an empty list would read as a clean
 * pass. The panel says which checks read only English, and which read both.
 */

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
})

const render = (props: Parameters<typeof FindingsPanel>[0]) => {
  const host = document.createElement('div')
  document.body.append(host)
  act(() => createRoot(host).render(<FindingsPanel {...props} />))
  return host
}

const arabicFinding: CheckFinding = {
  check: 'arabic',
  label: 'Arabic',
  message: 'A tatweel (ـ U+0640) stretches a word in "المقدمة".',
  sectionId: 's1',
  sectionTitle: 'المقدمة',
  snippet: 'الكـــتاب',
}

describe('Findings on an Arabic manuscript', () => {
  it('says which checks read English only, and which read both', () => {
    const host = render({
      findings: [],
      arabicManuscript: true,
      onRun: () => undefined,
      onJump: () => undefined,
    })
    const note = host.querySelector('.ed-findings-note')
    expect(note?.textContent).toContain('read English word lists')
    expect(note?.textContent).toContain('Filler')
    expect(note?.textContent).toContain('Weak openings')
    expect(note?.textContent).toContain('Numbers, Coverage, Bidi and Arabic read both')
  })

  it('says nothing of the kind on an English manuscript', () => {
    const host = render({ findings: [], onRun: () => undefined, onJump: () => undefined })
    expect(host.querySelector('.ed-findings-note')).toBeNull()
  })

  it('lists an Arabic finding under its own chip, with the writer’s own characters intact', () => {
    const host = render({
      findings: [arabicFinding],
      arabicManuscript: true,
      onRun: () => undefined,
      onJump: () => undefined,
    })
    expect(host.textContent).toContain('Arabic')
    expect(host.textContent).toContain('tatweel')
    expect(host.textContent).toContain('الكـــتاب')
  })
})
