import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { chaptersTotalSeconds, type StudioDocument } from '@katib/core'
import { listDeliverablesProfiles } from '@katib/packs'
import { PreviewLens } from './PreviewLens'
import { GRAPHIC_WINDOW_SECONDS, previewChapters, type PreviewPlayDriver } from './preview'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const profile = listDeliverablesProfiles().find((p) => p.deliveryMarks.length > 0)!
const TEMPO = 120

const anchor = (sectionId: string, start: number, id: string) => ({
  id,
  sectionId,
  quote: 'x',
  start,
  end: start + 1,
  state: 'attached' as const,
})

const doc = {
  id: 'd1',
  title: 'Chernobyl',
  formatId: 'format.long-video',
  status: 'draft',
  sections: [
    { id: 'a', title: 'Cold open', body: 'The reactor sat quiet in the dark that night while the crew ran a test nobody had rehearsed and the clock moved past two.' },
    { id: 'b', title: 'The test', body: 'Power dropped far lower than the plan allowed and the shift leader pressed on regardless, chasing a number the night could not give him.' },
    { id: 'c', title: 'The aftermath', body: 'By morning the sky over the plant had changed colour and the first responders still did not know what they had walked into at all.' },
  ],
  deliverables: {
    screenNotes: [
      { id: 'lt-b', kind: 'lower-third', anchor: anchor('b', 3, 'a-lt-b'), primary: 'Anatoly Dyatlov', secondary: 'Deputy chief engineer', createdAt: '' },
      { id: 'qc-c', kind: 'quote-card', anchor: anchor('c', 2, 'a-qc-c'), primary: 'Legasov', secondary: '', quoteText: 'It was cheaper, they said.', createdAt: '' },
    ],
    shots: [
      { id: 'row-a', anchor: anchor('a', 0, 'sh-a'), footageType: '', visual: '', source: '', notes: '', delivery: 'delivery.to-camera-1' },
      { id: 'row-b', anchor: anchor('b', 1, 'sh-b'), footageType: '', visual: '', source: '', notes: '', delivery: 'delivery.to-camera-2' },
    ],
  },
} as unknown as StudioDocument

const chapters = previewChapters(doc, null, TEMPO)
const total = chaptersTotalSeconds(chapters)
const startOf = (id: string) => chapters.find((c) => c.sectionId === id)!.startSeconds

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** Set a controlled range input the way React sees it: native setter + input event. */
function setSeek(seconds: number) {
  const seek = container!.querySelector<HTMLInputElement>('input[type="range"]')!
  // The React controlled-input trick: set through the prototype value setter so React's
  // change tracker sees it, then fire `input` (what React binds `onChange` to for a range).
  // eslint-disable-next-line @typescript-eslint/unbound-method -- invoked immediately via .call below
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
  act(() => {
    setter.call(seek, String(seconds))
    seek.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function clickButton(text: string) {
  const button = [...container!.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)
  expect(button, `button "${text}"`).toBeTruthy()
  act(() => button!.click())
}

function render(driver?: PreviewPlayDriver) {
  act(() => {
    root?.render(
      <PreviewLens document={doc} format={null} profile={profile} tempo={TEMPO} onPick={() => {}} playDriver={driver} />,
    )
  })
}

const has = (testid: string) => container!.querySelector(`[data-testid="${testid}"]`) != null

describe('PreviewLens — the fifth read lens (ADR 0074)', () => {
  it('shows the universal control bar: play, a real seek slider, and a ~-labelled time', () => {
    render()
    expect([...container!.querySelectorAll('button')].some((b) => b.textContent === 'Play')).toBe(true)
    const seek = container!.querySelector<HTMLInputElement>('input[type="range"]')!
    expect(seek).toBeTruthy()
    expect(seek.getAttribute('aria-label')).toMatch(/seek/i)
    expect(container!.querySelector('.pv-time')?.textContent).toContain('~')
  })

  it('falls to an empty state when the script has no words', () => {
    const empty = { ...doc, sections: [{ id: 'a', title: 'A', body: '' }], deliverables: {} } as unknown as StudioDocument
    act(() => {
      root?.render(<PreviewLens document={empty} format={null} profile={profile} tempo={TEMPO} onPick={() => {}} />)
    })
    expect(container!.querySelector('.pv-none')).toBeTruthy()
    expect(container!.querySelector('.pv-bar')).toBeNull()
  })

  it('the on-screen state follows the scrub position — overlays appear only in their window', () => {
    render()
    // At the very start (section a): camera angle 1 live, the section-b lower third not yet up.
    expect(has('pv-lower-third')).toBe(false)
    expect(container!.querySelector('.pv-camera__label')?.textContent).toBe('To camera 1')

    // Scrub into section b: its lower third appears and the camera cuts to angle 2.
    setSeek(startOf('b'))
    expect(has('pv-lower-third')).toBe(true)
    expect(container!.querySelector('.pv-camera__label')?.textContent).toBe('To camera 2')

    // Past the lower third's bounded window: it is gone, the angle persists (no later cut).
    setSeek(startOf('b') + GRAPHIC_WINDOW_SECONDS)
    expect(has('pv-lower-third')).toBe(false)
    expect(container!.querySelector('.pv-camera__label')?.textContent).toBe('To camera 2')

    // Into section c: the quote card is up.
    setSeek(startOf('c'))
    expect(has('pv-quote-card')).toBe(true)
  })

  it('a per-layer toggle hides that layer without touching the record', () => {
    render()
    // Captions show at the start; the CC button hides them.
    expect(has('pv-caption')).toBe(true)
    clickButton('Captions')
    expect(has('pv-caption')).toBe(false)

    // The gear submenu hides the on-screen text layer, checked where it would be visible.
    setSeek(startOf('b'))
    expect(has('pv-lower-third')).toBe(true)
    clickButton('Layers')
    clickButton('On-screen text')
    expect(has('pv-lower-third')).toBe(false)
  })

  it('play is DELEGATED to the injected driver, not run by a second engine', () => {
    let started: Parameters<PreviewPlayDriver['start']>[0] | null = null
    const stop = vi.fn()
    const driver: PreviewPlayDriver = {
      start(args) {
        started = args
        return stop
      },
    }
    render(driver)
    clickButton('Play')
    // The lens handed play to the driver rather than scrolling on its own.
    expect(started).not.toBeNull()
    expect(started!.totalSeconds).toBeCloseTo(total, 5)

    // A frame from the driver advances the shared clock, so the overlay state follows play too.
    act(() => started!.onFrame(startOf('c')))
    expect(has('pv-quote-card')).toBe(true)

    // The driver ending returns the button to Play.
    act(() => started!.onEnd())
    expect([...container!.querySelectorAll('button')].some((b) => b.textContent === 'Play')).toBe(true)
  })
})
