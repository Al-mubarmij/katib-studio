import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { SearchIcon } from '@/shared/icons'
import { BarIconButton, TopBar } from './TopBar'

/**
 * A screen's top bar on a phone (ADR 0247 point 2; the phone design's §1.5 and §3.1): Back as
 * the chevron alone, named with the whole sentence; the screen's title as its heading, with a
 * second line only while there is a state to say; trailing, at most one standing icon, More,
 * and the screen's one primary act last, as text.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(node: Parameters<Root['render']>[0]) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
  return container
}

describe('the top bar (§3.1)', () => {
  it('on the root screen: the title as the heading, no Back, the acts at the end', async () => {
    const el = mount(<TopBar title="Library" actions={<button type="button">More</button>} />)
    const heading = el.querySelector('h1')
    expect(heading?.textContent).toBe('Library')
    expect(el.querySelector('.phone-bar__back')).toBeNull()
    expect(el.querySelector('.phone-bar')?.classList.contains('phone-bar--root')).toBe(true)
    expect(el.querySelector('.phone-bar__acts')?.textContent).toBe('More')
    await expectAxeClean(el)
  })

  it('on a pushed screen: Back is the chevron alone, named with the whole sentence, and goes back', async () => {
    const onBack = vi.fn()
    const el = mount(<TopBar title="Trash" back={{ accessibleName: 'Back to Library', onBack }} />)
    const back = el.querySelector<HTMLButtonElement>('.phone-bar__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to Library')
    // The chevron is drawn, not written: no "←", no "Back", no title beside it.
    expect(back?.textContent).toBe('')
    expect(back?.querySelector('svg')).not.toBeNull()
    act(() => back?.click())
    expect(onBack).toHaveBeenCalledOnce()
    await expectAxeClean(el)
  })

  it('the tablet keeps the previous title beside the chevron; a phone hides it in its stylesheet', () => {
    const el = mount(<TopBar title="Script" back={{ label: 'Library', accessibleName: 'Back to Library', onBack: () => {} }} />)
    expect(el.querySelector('.phone-bar__back-label')?.textContent).toBe('Library')
  })

  it('shows the state on a second line only while there is one', () => {
    const el = mount(<TopBar title="Tutorial project" subtitle="View only" />)
    expect(el.querySelector('.phone-bar__state')?.textContent).toBe('View only')
    expect(el.querySelector('h1')?.textContent).toBe('Tutorial projectView only')
    const plain = mount(<TopBar title="Tutorial project" />)
    expect(plain.querySelector('.phone-bar__state')).toBeNull()
  })

  it('puts the primary act last, after More, and dims it with its reason while it cannot run', async () => {
    const press = vi.fn()
    const el = mount(
      <TopBar
        title="Tutorial project"
        back={{ accessibleName: 'Back to Library', onBack: () => {} }}
        actions={<button type="button" aria-label="More" />}
        primary={{ label: 'Hand off', onPress: press, disabled: true, reason: 'This kind of project has no hand-off yet.' }}
      />,
    )
    const acts = [...(el.querySelector('.phone-bar__acts')?.querySelectorAll('button') ?? [])]
    expect(acts.map((button) => button.getAttribute('aria-label') ?? button.textContent)).toEqual(['More', 'Hand off'])
    const primary = el.querySelector<HTMLButtonElement>('.phone-bar__primary')
    expect(primary?.getAttribute('aria-disabled')).toBe('true')
    act(() => primary?.click())
    expect(press).not.toHaveBeenCalled()
    await expectAxeClean(el)
  })

  it('a standing icon is named on hover and to a screen reader, and carries a count', async () => {
    const el = mount(
      <TopBar title="Script" actions={<BarIconButton label="Comments" icon={<SearchIcon />} count={3} onPress={() => {}} />} />,
    )
    const icon = el.querySelector<HTMLButtonElement>('.phone-bar__icon')
    expect(icon?.getAttribute('aria-label')).toBe('Comments, 3')
    expect(icon?.classList.contains('phone-bar__icon--count')).toBe(true)
    await expectAxeClean(el)
  })

  it('isolates a title in the writer\'s own language', () => {
    const el = mount(<TopBar title="حلقة عن الأندلس" back={{ accessibleName: 'Back to “حلقة عن الأندلس”', onBack: () => {} }} />)
    expect(el.querySelector('h1 [dir]')?.textContent).toBe('حلقة عن الأندلس')
  })
})
