import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dismissalKey, type CheckFinding, type FindingDismissal } from '@katib/core'
import { FindingsPanel } from './FindingsPanel'

/**
 * THE IGNORE PAIR, AND THE LIST OF WHAT WAS IGNORED (ADR 0177).
 *
 * The claims worth guarding here are about SCOPE and about VISIBILITY, because those are
 * the two ways a dismissal feature goes wrong in real products: a writer who cannot tell
 * which scope they pressed, and a judgement that leaves no trace a person can visit or
 * undo (`research/dismissed-findings-after-the-dismissal.md`).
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

const filler: CheckFinding = {
  check: 'filler',
  label: 'Filler',
  message: 'The filler word "just" appears in "Hook".',
  sectionId: 's1',
  sectionTitle: 'Hook',
  snippet: 'I just wrote',
  at: { start: 2, end: 6 },
}

/** Coverage speaks about a whole section, so it names no words and has no class. */
const coverage: CheckFinding = {
  check: 'coverage',
  label: 'Coverage',
  message: 'The section "Hook" is very short compared with the rest of the piece.',
  sectionId: 's1',
  sectionTitle: 'Hook',
  snippet: '',
}

const buttons = (host: HTMLElement, selector: string) =>
  [...host.querySelectorAll<HTMLButtonElement>(selector)]

const ignoreButtons = (host: HTMLElement) => buttons(host, '.ed-findings-ignore-btn')

const chip = (host: HTMLElement, label: string) =>
  buttons(host, '.ed-findings-chip').find((button) => button.textContent?.startsWith(label))

describe('the two scopes on a row', () => {
  it('offers both where the finding names words, and says which is which', () => {
    const host = render({ findings: [filler], onRun: () => undefined, onJump: () => undefined, onIgnore: () => undefined })
    const controls = ignoreButtons(host)
    expect(controls.map((button) => button.textContent)).toEqual(['Ignore', 'Ignore all'])
    // The scope is on the label, never left to be inferred from what happens after.
    expect(controls[0]!.getAttribute('aria-label')).toBe('Ignore this finding')
    // Each name CONTAINS its own visible label: WCAG 2.5.3, so a voice user can say the
    // words on the button and reach it.
    expect(controls[1]!.getAttribute('aria-label')).toBe('Ignore all of these words in this document')
    for (const control of controls) {
      expect(control.getAttribute('aria-label')).toContain(control.textContent)
    }
  })

  it('offers only the narrow one where the finding names no words', () => {
    const host = render({ findings: [coverage], onRun: () => undefined, onJump: () => undefined, onIgnore: () => undefined })
    expect(ignoreButtons(host).map((button) => button.textContent)).toEqual(['Ignore'])
  })

  it('passes the pressed scope through, and the finding with it', () => {
    const onIgnore = vi.fn()
    const host = render({ findings: [filler], onRun: () => undefined, onJump: () => undefined, onIgnore })

    act(() => ignoreButtons(host)[0]!.click())
    expect(onIgnore).toHaveBeenLastCalledWith(filler, 'instance')
    act(() => ignoreButtons(host)[1]!.click())
    expect(onIgnore).toHaveBeenLastCalledWith(filler, 'class')
  })

  it('draws nothing where the shell cannot store a judgement', () => {
    const host = render({ findings: [filler], onRun: () => undefined, onJump: () => undefined })
    expect(ignoreButtons(host)).toHaveLength(0)
  })
})

describe('the list of what was ignored', () => {
  const instance: FindingDismissal = {
    grain: 'instance',
    check: 'filler',
    text: 'just',
    sectionId: 's1',
    before: 'I ',
    after: ' wrote',
  }
  const everywhere: FindingDismissal = { grain: 'class', check: 'arabic', text: '٠١٢' }

  it('is its own chip, counted, and never folded into All', () => {
    const host = render({
      findings: [filler],
      dismissals: [instance, everywhere],
      onRun: () => undefined,
      onJump: () => undefined,
    })
    const ignored = chip(host, 'Ignored')
    expect(ignored).toBeDefined()
    expect(ignored!.textContent).toContain('2')
    // "All" is what is still asking to be looked at: the one filler row, not three.
    expect(host.querySelectorAll('.ed-findings-item')).toHaveLength(1)
  })

  it('states each judgement’s scope in words, and the words it covers', () => {
    const host = render({
      findings: [],
      dismissals: [instance, everywhere],
      onRun: () => undefined,
      onJump: () => undefined,
    })
    act(() => chip(host, 'Ignored')!.click())

    const rows = [...host.querySelectorAll('.ed-findings-row--static')]
    expect(rows).toHaveLength(2)
    expect(rows[0]!.textContent).toContain('Ignored here')
    expect(rows[0]!.textContent).toContain('just')
    expect(rows[1]!.textContent).toContain('Ignored everywhere in this document')
    expect(rows[1]!.textContent).toContain('٠١٢')
  })

  it('gives every one of them a way back, named by its own key', () => {
    const onRestoreDismissal = vi.fn()
    const host = render({
      findings: [],
      dismissals: [instance, everywhere],
      onRun: () => undefined,
      onJump: () => undefined,
      onRestoreDismissal,
    })
    act(() => chip(host, 'Ignored')!.click())

    const restores = ignoreButtons(host)
    expect(restores.map((button) => button.textContent)).toEqual(['Restore', 'Restore'])
    act(() => restores[1]!.click())
    expect(onRestoreDismissal).toHaveBeenCalledWith(dismissalKey(everywhere))
  })

  it('lists a judgement whose words are long gone — the record is the thing, not the finding', () => {
    // Nothing was found this run; the judgement is still there to be seen and taken back.
    const host = render({
      findings: [],
      dismissals: [instance],
      onRun: () => undefined,
      onJump: () => undefined,
      onRestoreDismissal: () => undefined,
    })
    act(() => chip(host, 'Ignored')!.click())
    expect(host.querySelectorAll('.ed-findings-row--static')).toHaveLength(1)
  })

  it('shows no chip at all on a document nobody has judged anything in', () => {
    const host = render({ findings: [filler], onRun: () => undefined, onJump: () => undefined })
    expect(chip(host, 'Ignored')).toBeUndefined()
  })
})
