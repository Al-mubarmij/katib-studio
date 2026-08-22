import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { captionsFromSections, chaptersTotalSeconds, frontTimes, runtimeMinutesForText, type StudioDocument } from '@katib/core'
import { listDeliverablesProfiles } from '@katib/packs'
import { PreviewLens } from './PreviewLens'
import { cameraCutList, graphicOverlays, previewChapters, type PreviewPlayDriver } from './preview'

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

/*
 * lt-b and sh-b are anchored a few characters INTO section b, not at its very start (ADR
 * 0074 addendum, 2026-08-22: overlays now start at their own within-section front-time, not
 * their section's start). So "entering section b" and "the lower third/camera cut are live"
 * are no longer the same instant — read the real windows from the same derivations
 * `PreviewLens.tsx` calls, rather than assuming `startOf('b')` lands inside them.
 */
const lowerThirdB = graphicOverlays(doc, chapters, 'lower-third', TEMPO)[0]!
const quoteCardC = graphicOverlays(doc, chapters, 'quote-card', TEMPO)[0]!
const cutToCamera2 = cameraCutList(doc, chapters, profile, TEMPO).find((c) => c.deliveryId === 'delivery.to-camera-2')!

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

/**
 * The control bar is icon-only (ADR 0074 addendum, 2026-08-22): the accessible name lives
 * on `aria-label`, not on the button's visible text, matching Video.js `PlayToggle`'s
 * icon-and-name-swap-together shape. Tests that drive the transport controls click by
 * `aria-label`, not by button text — `clickButton` above still applies to the one bar
 * control that keeps visible text (`Open in the script`) and to the gear submenu's rows.
 */
function clickByLabel(label: string) {
  const button = [...container!.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === label)
  expect(button, `button aria-label="${label}"`).toBeTruthy()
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
  it('shows the universal control bar: an icon play control, a real seek slider, and a ~-labelled time', () => {
    render()
    expect(container!.querySelector('button[aria-label="Play"]')).toBeTruthy()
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

    // Scrub into section b, right where its lower third's own within-section front-time
    // starts (not the section's own start — the anchor sits a few characters in): the
    // lower third appears and the camera cuts to angle 2 (that cut's own front-time, too).
    setSeek(Math.max(lowerThirdB.startSeconds, cutToCamera2.seconds))
    expect(has('pv-lower-third')).toBe(true)
    expect(container!.querySelector('.pv-camera__label')?.textContent).toBe('To camera 2')

    // Past the lower third's bounded window: it is gone, the angle persists (no later cut).
    setSeek(lowerThirdB.endSeconds)
    expect(has('pv-lower-third')).toBe(false)
    expect(container!.querySelector('.pv-camera__label')?.textContent).toBe('To camera 2')

    // Into section c, at the quote card's own within-section front-time: it is up.
    setSeek(quoteCardC.startSeconds)
    expect(has('pv-quote-card')).toBe(true)
  })

  it('a per-layer toggle hides that layer without touching the record', () => {
    render()
    // Captions show at the start; the CC (icon-only, aria-label "Captions") button hides them.
    expect(has('pv-caption')).toBe(true)
    clickByLabel('Captions')
    expect(has('pv-caption')).toBe(false)

    // The gear (icon-only, aria-label "Settings") opens the submenu, whose rows stay VISIBLE
    // TEXT — "On-screen text" is not a universal-player control, so it keeps its label.
    setSeek(lowerThirdB.startSeconds)
    expect(has('pv-lower-third')).toBe(true)
    clickByLabel('Settings')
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
    clickByLabel('Play')
    // The lens handed play to the driver rather than scrolling on its own.
    expect(started).not.toBeNull()
    expect(started!.totalSeconds).toBeCloseTo(total, 5)

    // A frame from the driver advances the shared clock, so the overlay state follows play
    // too — to the quote card's own within-section front-time, not just section c's start.
    act(() => started!.onFrame(quoteCardC.startSeconds))
    expect(has('pv-quote-card')).toBe(true)

    // The driver ending returns the button to its Play state — icon AND aria-label swap
    // back together (Video.js `PlayToggle`'s shape), never a visible-text change.
    act(() => started!.onEnd())
    expect(container!.querySelector('button[aria-label="Play"]')).toBeTruthy()
    expect(container!.querySelector('button[aria-label="Pause"]')).toBeNull()
  })

  it('captions render ONE cue at a time as the clock advances within a section, never the whole section at once', () => {
    // The DOM-level companion to preview.test.ts's `activeCaptionCues` regression guard:
    // this proves the fix reaches the rendered `.pv-caption` box, not just the pure function.
    render()
    const rules = {
      charactersPerLine: profile.captions.charactersPerLine.value,
      linesPerCaption: profile.captions.linesPerCaption.value,
    }
    const allCues = captionsFromSections([{ id: 'a', body: doc.sections[0]!.body }], rules)
    expect(allCues.length).toBeGreaterThanOrEqual(2) // section a's one long sentence wraps to 2+ cues

    setSeek(startOf('a') + 0.1)
    expect(container!.querySelectorAll('.pv-caption__box').length).toBe(1)
    const firstShown = container!.querySelector('.pv-caption__box')?.textContent

    const perCue = allCues.map((cue) => runtimeMinutesForText(cue.lines.join(' '), TEMPO) * 60)
    const { starts } = frontTimes(perCue)
    setSeek(startOf('a') + (starts[1] ?? 0) + 0.05)
    expect(container!.querySelectorAll('.pv-caption__box').length).toBe(1)
    const secondShown = container!.querySelector('.pv-caption__box')?.textContent
    expect(secondShown).not.toBe(firstShown)
  })
})

describe('the control bar is ICON-ONLY (ADR 0074 addendum, 2026-08-22)', () => {
  it('play/pause, captions, settings and fullscreen expose their name via aria-label, never as button text', () => {
    render()
    for (const label of ['Play', 'Captions', 'Settings', 'Full screen']) {
      const button = container!.querySelector(`button[aria-label="${label}"]`)
      expect(button, `button aria-label="${label}"`).toBeTruthy()
      expect(button!.textContent?.trim(), `button aria-label="${label}" has no visible text`).toBe('')
    }

    // None of the words a real player never prints on a button face render as visible text
    // anywhere on the bar. The two allowed exceptions — the gear submenu's layer rows and
    // "Open in the script" — are plain buttons outside this icon set and are not checked here.
    const bar = container!.querySelector('.pv-bar')!
    const visibleTexts = [...bar.querySelectorAll('button')]
      .map((button) => button.textContent?.trim())
      .filter((text): text is string => Boolean(text))
    for (const banned of ['Play', 'Pause', 'Captions', 'Full screen', 'Layers']) {
      expect(visibleTexts, `"${banned}" must not render as button text`).not.toContain(banned)
    }

    // The play toggle swaps its icon AND its aria-label together when pressed — never leaves
    // stale text on the button, matching Video.js `PlayToggle`'s icon-and-name-swap shape.
    clickByLabel('Play')
    expect(container!.querySelector('button[aria-label="Pause"]')).toBeTruthy()
    expect(container!.querySelector('button[aria-label="Play"]')).toBeNull()
  })

  it('the gear submenu rows and "Open in the script" are the named exceptions and keep visible text', () => {
    render()
    clickByLabel('Settings')
    const menu = container!.querySelector('.pv-settings__menu')
    expect(menu, 'the settings submenu opens').toBeTruthy()
    expect(menu!.textContent?.trim().length).toBeGreaterThan(0)
    clickButton('Open in the script')
  })
})
