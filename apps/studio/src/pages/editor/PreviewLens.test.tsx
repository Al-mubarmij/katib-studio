import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { captionsFromSections, chaptersTotalSeconds, frontTimes, runtimeMinutesForText, type Format, type StudioDocument } from '@katib/core'
import { LONG_VIDEO_FORMAT, SHORT_VIDEO_FORMAT, listDeliverablesProfiles } from '@katib/packs'
import { expectAxeClean } from '@/testA11y'
import { PreviewLens } from './PreviewLens'
import { cameraCutList, graphicOverlays, previewChapters, type PreviewPlayDriver } from './preview'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

// The one shipped profile that is SHOT — the campaign declares no delivery marks at all
// (ADR 0213), which is what this finder has always meant.
const profile = listDeliverablesProfiles().find((p) => (p.deliveryMarks ?? []).length > 0)!
const captions = profile.captions!
const footageTypes = profile.footageTypes!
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
const lowerThirdB = graphicOverlays(doc, chapters, 'lower-third', profile, TEMPO)[0]!
const quoteCardC = graphicOverlays(doc, chapters, 'quote-card', profile, TEMPO)[0]!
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

/** A render with overridable document / format / onPick, for the UX v2 surfaces (ADR 0076). */
function renderWith(opts: { document?: StudioDocument; format?: Format | null; onPick?: (id: string) => void } = {}) {
  act(() => {
    root?.render(
      <PreviewLens
        document={opts.document ?? doc}
        format={opts.format ?? null}
        profile={profile}
        tempo={TEMPO}
        onPick={opts.onPick ?? (() => {})}
      />,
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

  it('is axe-clean (ADR 0123)', async () => {
    render()
    await expectAxeClean(container!)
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

    // Past the lower third's window — and past the camera shot's own passage span — BOTH are
    // gone: the camera has reverted to the baseline (A-roll), NOT held the last cut to the end
    // (ADR 0076 addendum, owner 2026-08-23 — a shot is never asserted onto an unmarked moment).
    setSeek(lowerThirdB.endSeconds)
    expect(has('pv-lower-third')).toBe(false)
    expect(container!.querySelector('.pv-camera__label')).toBeNull()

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
      charactersPerLine: captions.charactersPerLine.value,
      linesPerCaption: captions.linesPerCaption.value,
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
    // anywhere on the bar. The gear submenu's setting rows are the one allowed exception (they
    // are not universal-player controls with icons) and are inside the closed gear here, not
    // checked. The "Open in the script" bar button is gone in UX v2 (ADR 0076).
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

  it('the gear rows keep visible text, and the "Open in the script" bar button is gone (ADR 0076)', () => {
    render()
    clickByLabel('Settings')
    const menu = container!.querySelector('.pv-settings__menu')
    expect(menu, 'the settings gear opens').toBeTruthy()
    expect(menu!.textContent?.trim().length).toBeGreaterThan(0)
    // The bar button is removed; its job moved to the clickable section label (below).
    expect(
      [...container!.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Open in the script'),
    ).toBe(false)
    // The Script text row is a plain labelled toggle, not an icon control.
    clickButton('Script text')
  })
})

describe('Preview lens UX v2 (ADR 0076)', () => {
  it('the default frame is the shot mockup, not the script text; the Script text toggle swaps them', () => {
    render()
    // Default: script text OFF, so the frame slot shows (labelled with the Auto footage type,
    // which falls back to Talking head for an unmarked section), and the reading surface is gone.
    expect(container!.querySelector('.pv-frame__slot')?.textContent).toBe('Talking head')
    expect(container!.querySelector('.pv-scroll')).toBeNull()

    // Toggle Script text on from the gear: the reading surface appears, the frame slot goes.
    clickByLabel('Settings')
    clickButton('Script text')
    expect(container!.querySelector('.pv-scroll')).toBeTruthy()
    expect(container!.querySelector('.pv-frame__slot')).toBeNull()
  })

  it('the section label is the jump-to-script control — it calls onPick (the tp-cue-open pattern)', () => {
    const onPick = vi.fn()
    renderWith({ onPick })
    // The clickable cue lives on the reading surface, so turn Script text on first.
    clickByLabel('Settings')
    clickButton('Script text')
    const cue = container!.querySelector<HTMLButtonElement>('.pv-cue-open')
    expect(cue, 'the section label is a button').toBeTruthy()
    act(() => cue!.click())
    expect(onPick).toHaveBeenCalledWith(doc.sections[0]!.id)
  })

  it('the gear Frame select offers Auto plus each pack footage type, and pins the whole preview', () => {
    render()
    clickByLabel('Settings')
    const frame = [...container!.querySelectorAll('select')].find((s) =>
      [...s.options].some((o) => o.value === 'auto'),
    )
    expect(frame, 'the Frame select').toBeTruthy()
    const values = [...frame!.options].map((o) => o.value)
    expect(values[0]).toBe('auto')
    // Every footage type the pack declares is an option (DATA, not a hardcoded array).
    for (const option of footageTypes) expect(values).toContain(option.id)

    // Pinning to Stock overrides the Auto per-section read for the whole preview.
    act(() => {
      // eslint-disable-next-line @typescript-eslint/unbound-method -- invoked immediately via .call below
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')!.set!
      setter.call(frame!, 'footage.stock')
      frame!.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(container!.querySelector('.pv-frame__slot')?.textContent).toBe('Stock')
  })

  it('the gear Size control is a single-choice ChipRadioGroup of Small/Medium/Theater; Full stays a bar icon', () => {
    render()
    clickByLabel('Settings')
    const group = container!.querySelector('[role="radiogroup"][aria-label="Preview size"]')
    expect(group, 'the Size radiogroup').toBeTruthy()
    const labels = [...group!.querySelectorAll('label')].map((l) => l.textContent?.trim())
    expect(labels).toEqual(['Small', 'Medium', 'Theater'])
    // Medium is the default (checked).
    const medium = group!.querySelector<HTMLInputElement>('input[value="medium"]')
    expect(medium?.checked).toBe(true)
    // Full is NOT in this row — it is the bar's own Fullscreen icon.
    expect(labels).not.toContain('Full')
    expect(container!.querySelector('button[aria-label="Full screen"]')).toBeTruthy()
  })

  it('the stage reads its aspect ratio from Format DATA — 16:9 long-form, 9:16 Short', () => {
    renderWith({ format: LONG_VIDEO_FORMAT })
    expect(container!.querySelector<HTMLElement>('.pv-stage')!.style.getPropertyValue('--pv-aspect').trim()).toBe('16 / 9')
    renderWith({ format: SHORT_VIDEO_FORMAT })
    expect(container!.querySelector<HTMLElement>('.pv-stage')!.style.getPropertyValue('--pv-aspect').trim()).toBe('9 / 16')
  })

  it('the subtitle-language picker appears only when the document has a translation', () => {
    // No translations: no Language row.
    render()
    clickByLabel('Settings')
    expect([...container!.querySelectorAll('option')].some((o) => o.textContent?.includes('Original (the script)'))).toBe(false)

    // With a translation: the Language select appears, defaulting to the original. (The gear
    // is already open — settingsOpen persists across the re-render — so no second click.)
    const translated = {
      ...doc,
      translations: [{ id: 'fr', language: 'French', sections: { a: 'La nuit était froide et longue.' } }],
    } as unknown as StudioDocument
    renderWith({ document: translated })
    const language = [...container!.querySelectorAll('select')].find((s) =>
      [...s.options].some((o) => o.textContent?.includes('Original (the script)')),
    )
    expect(language, 'the Language select').toBeTruthy()
    expect([...language!.options].map((o) => o.textContent?.trim())).toEqual([
      'Original (the script)',
      'French',
    ])
  })
})
