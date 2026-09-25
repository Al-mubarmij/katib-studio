import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type CheckFinding } from '@katib/core'
import { FindingsPanel } from './FindingsPanel'

/**
 * THE FIX CONTROL ON A FINDING ROW (ADR 0176).
 *
 * The claims worth guarding are about WHICH rows get one and what it says, because the
 * whole risk of this feature is a button appearing beside a finding whose correction is a
 * judgement. The form itself — the proposed result as the label, an accept verb as the
 * accessible name — is Google Docs' and Word's, transcribed
 * (`research/fix-from-a-findings-list.md`).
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

const base: CheckFinding = {
  check: 'arabic',
  label: 'Arabic',
  message: 'A space sits before a closing mark in "المقدمة".',
  sectionId: 's1',
  sectionTitle: 'المقدمة',
  snippet: 'طويل ،',
}

const spelling: CheckFinding = {
  ...base,
  message: '"مدرسه" is not in the Arabic dictionary and "مدرسة" is — the difference is the last letter.',
  at: { start: 4, end: 9 },
  fix: { was: 'مدرسه', replacement: 'مدرسة', preview: 'مدرسة' },
}

const removal: CheckFinding = {
  ...base,
  at: { start: 16, end: 18 },
  fix: { was: 'ـ__', replacement: '', preview: '' },
}

const judgement: CheckFinding = {
  check: 'filler',
  label: 'Filler',
  message: 'A filler word.',
  sectionId: 's1',
  sectionTitle: 'المقدمة',
  snippet: 'just',
}

const fixButtons = (host: HTMLElement) =>
  [...host.querySelectorAll<HTMLButtonElement>('.ed-findings-fix')]

describe('which rows offer a correction', () => {
  it('shows the proposed words as the control, with an accept verb as its name', () => {
    const host = render({
      findings: [spelling],
      onRun: () => undefined,
      onJump: () => undefined,
      onFix: () => undefined,
    })
    const [button] = fixButtons(host)
    expect(button?.textContent).toBe('مدرسة')
    expect(button?.getAttribute('aria-label')).toBe('Accept “مدرسة”')
  })

  it('says Remove where the correction only takes characters out', () => {
    const host = render({
      findings: [removal],
      onRun: () => undefined,
      onJump: () => undefined,
      onFix: () => undefined,
    })
    const [button] = fixButtons(host)
    expect(button?.textContent).toBe('Remove')
    expect(button?.getAttribute('aria-label')).toBe('Remove')
  })

  it('says Remove for a deletion that leaves something behind, not just an empty result', () => {
    // A space before a closing mark: the span is " ،" and the correction is "،". Showing
    // the result there would put a comma on the button beside a message about a SPACE,
    // which reads as though pressing it changes nothing.
    const host = render({
      findings: [{ ...base, at: { start: 16, end: 18 }, fix: { was: ' ،', replacement: '،', preview: '،' } }],
      onRun: () => undefined,
      onJump: () => undefined,
      onFix: () => undefined,
    })
    expect(fixButtons(host)[0]?.textContent).toBe('Remove')
  })

  it('shows the RESULT for a correction that changes a character rather than dropping one', () => {
    const host = render({
      findings: [{ ...base, at: { start: 5, end: 6 }, fix: { was: ',', replacement: '،', preview: '،' } }],
      onRun: () => undefined,
      onJump: () => undefined,
      onFix: () => undefined,
    })
    expect(fixButtons(host)[0]?.textContent).toBe('،')
    expect(fixButtons(host)[0]?.getAttribute('aria-label')).toBe('Accept “،”')
  })

  it('offers NOTHING on a finding whose correction would be a judgement', () => {
    const host = render({
      findings: [judgement],
      onRun: () => undefined,
      onJump: () => undefined,
      onFix: () => undefined,
    })
    expect(fixButtons(host)).toHaveLength(0)
    // The cell is still there, so the control holds one place down the list.
    expect(host.querySelectorAll('.ed-findings-fix-slot')).toHaveLength(1)
  })

  it('offers nothing at all without the handler — a bare mount is unchanged', () => {
    const host = render({ findings: [spelling], onRun: () => undefined, onJump: () => undefined })
    expect(fixButtons(host)).toHaveLength(0)
  })

  it('draws one control per fixable row and leaves the others empty, in list order', () => {
    const host = render({
      findings: [judgement, spelling, removal],
      onRun: () => undefined,
      onJump: () => undefined,
      onFix: () => undefined,
    })
    expect(fixButtons(host).map((button) => button.textContent)).toEqual(['مدرسة', 'Remove'])
    expect(host.querySelectorAll('.ed-findings-fix-slot')).toHaveLength(1)
  })
})

describe('pressing it', () => {
  it('hands the whole finding back, so the caller never re-derives the correction', () => {
    const onFix = vi.fn()
    const host = render({
      findings: [spelling],
      onRun: () => undefined,
      onJump: () => undefined,
      onFix,
    })
    act(() => fixButtons(host)[0]?.click())
    expect(onFix).toHaveBeenCalledTimes(1)
    expect(onFix).toHaveBeenCalledWith(spelling)
  })

  it('does not also jump — the fix is its own act, not a click on the row', () => {
    const onJump = vi.fn()
    const host = render({
      findings: [spelling],
      onRun: () => undefined,
      onJump,
      onFix: () => undefined,
    })
    act(() => fixButtons(host)[0]?.click())
    expect(onJump).not.toHaveBeenCalled()
  })
})

/**
 * "THIS WORD IS MINE" — the second answer a spelling row can be given (ADR 0186).
 *
 * The claim worth guarding is WHICH rows get it, for the same reason the fix control's
 * is: every product that ships this route puts it on a spelling flag and on no other
 * kind, because a style flag is not answered by teaching a checker a word
 * (research/writers-own-words-dictionaries-and-glossaries.md §1).
 */
describe('the add-to-Names-and-terms control on a finding row', () => {
  const unknown: CheckFinding = {
    ...spelling,
    unknownWord: 'مدرسه',
  }

  const ownWordButtons = (host: HTMLElement) =>
    [...host.querySelectorAll<HTMLButtonElement>('.ed-findings-own-word')]

  it('appears on a row whose word a list could know, and nowhere else', () => {
    const host = render({
      findings: [unknown, spelling, judgement],
      onRun: () => undefined,
      onJump: () => undefined,
      onAddOwnWord: () => {},
    })
    const buttons = ownWordButtons(host)
    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.textContent).toBe('Add to Names and terms')
    // The accessible name names the word, so the control is unambiguous read aloud.
    expect(buttons[0]?.getAttribute('aria-label')).toBe('Add to Names and terms: مدرسه')
  })

  it('is absent when the panel is given no way to add a word', () => {
    const host = render({ findings: [unknown], onRun: () => undefined, onJump: () => undefined })
    expect(ownWordButtons(host)).toHaveLength(0)
  })

  it('hands the word up, not the finding — the caller stores words', () => {
    const added: string[] = []
    const host = render({
      findings: [unknown],
      onRun: () => undefined,
      onJump: () => undefined,
      onAddOwnWord: (word) => {
        added.push(word)
      },
    })
    act(() => ownWordButtons(host)[0]?.click())
    expect(added).toEqual(['مدرسه'])
  })

  it('sits in the answers cell after the two scopes, not in the fix cell', () => {
    const host = render({
      findings: [unknown],
      onRun: () => undefined,
      onJump: () => undefined,
      onFix: () => {},
      onIgnore: () => {},
      onAddOwnWord: () => {},
    })
    // The line between the two cells is what each answer does to the manuscript: the fix
    // rewrites words, and every control in the answers cell leaves them exactly as they
    // are. Within the cell the order is scope — this finding, this document, then the
    // project's standing list.
    const cell = host.querySelector('.ed-findings-actions')!
    expect([...cell.children].map((child) => child.className)).toEqual([
      'ed-control ed-findings-ignore-btn',
      'ed-control ed-findings-ignore-btn',
      'ed-control ed-findings-own-word',
    ])
    expect(host.querySelector('.ed-findings-fix')?.className).toBe('ed-control ed-findings-fix')
  })
})
