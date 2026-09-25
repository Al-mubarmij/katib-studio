import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type CheckFinding } from '@katib/core'
import { FindingsPanel } from './FindingsPanel'

/**
 * The honest absence (ADR 0163), narrowed by ADR 0171. The matcher no longer turns every
 * Arabic character into a space, and Filler, Echoes and Weak openings now carry Arabic
 * lists — so the standing line names the two checks that are still English word lists,
 * and an empty list on an Arabic manuscript still never reads as a clean pass.
 */

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
})

const render = (props: Omit<Parameters<typeof FindingsPanel>[0], "documentWord">) => {
  const host = document.createElement('div')
  document.body.append(host)
  act(() => createRoot(host).render(<FindingsPanel documentWord="script" {...props} />))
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
    // Three since ADR 0191: Superlatives joins them, on the same evidence — the pass
    // behind it searched the Gulf and Egyptian regulators in Arabic and found the
    // principle stated and no enumeration anywhere.
    expect(note?.textContent).toContain('Clichés, Filter words and Superlatives')
    expect(note?.textContent).toContain('Every other check reads both')
    // The three that were named here before ADR 0171 read Arabic now, so they are gone.
    expect(note?.textContent).not.toContain('Filler')
    expect(note?.textContent).not.toContain('Echoes')
    expect(note?.textContent).not.toContain('Weak openings')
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

  it('says which language each run is in: the excerpt Arabic, the sentence about it the page’s own (ADR 0240 §5)', () => {
    const saved = document.documentElement.lang
    document.documentElement.lang = 'en'
    try {
      const host = render({
        findings: [arabicFinding],
        arabicManuscript: true,
        onRun: () => undefined,
        onJump: () => undefined,
      })
      expect(host.querySelector('.ed-findings-snippet')?.getAttribute('lang')).toBe('ar')
      expect(host.querySelector('.ed-findings-where')?.getAttribute('lang')).toBe('ar')
      // The message is the studio's English sentence, quoting one Arabic word: by the
      // majority of its letters it is English, and says nothing.
      expect(host.querySelector('.ed-findings-msg')?.hasAttribute('lang')).toBe(false)
    } finally {
      document.documentElement.lang = saved
    }
  })
})
