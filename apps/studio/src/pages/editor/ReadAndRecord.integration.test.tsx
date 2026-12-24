import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  countWords,
  setPronunciationField,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage, type EditorCommandBridge } from './EditorPage'
import { CONTROLS_REVEAL_IDLE_MS } from './teleprompterView'

/**
 * N7 — THE READ AND THE RECORD, driven the way a writer drives it: mount the real editor
 * page, make a YouTube video project, and then only touch the DOM.
 *
 * Three surfaces are under test here: the teleprompter lens (ADR 0036 §1), the delivery
 * mark's two homes (§2), and the Hand off preflight report (§5). The transcripts (§3) were
 * cut in de-personalization #6; translations are covered in DeliverablesView.test.tsx.
 * The canvas half of the phase — the marks and the soft break — is proved at the
 * round-trip level in `canvas/readAndRecord.canvas.test.ts`, which is where it lives.
 *
 * The page is mounted directly rather than through `AppShell` — this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002).
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([...this.docs.values()].map((doc) => ({
      id: doc.id,
      title: doc.title,
      formatId: doc.formatId,
      status: doc.status,
      updatedAt: doc.updatedAt,
      wordCount: 0,
      projectId: doc.projectId,
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
/** The editor's command bridge, so a File-menu action can be run the way the menu runs it. */
let bridge: EditorCommandBridge | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  // The material cards' shared auto-grow observer, and the font-ready promise it waits
  // on: neither exists in jsdom.
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  Object.defineProperty(window.document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  // A no-op when a test never armed fake timers (Tooltip.test.tsx's own idiom) —
  // cheaper than remembering it in every `it` that needs `vi.useFakeTimers()`.
  vi.useRealTimers()
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function treeRow(label: string): HTMLElement {
  const rows = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
  const row = rows.find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

function q<T extends Element>(selector: string): T {
  const el = host?.querySelector<T>(selector)
  if (!el) throw new Error(`no element for "${selector}"`)
  return el
}

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

/**
 * Matches a button by its visible text OR, for an icon-only control (F5 relocated
 * the lens toggles to icon-only status-bar buttons, C-055), its `aria-label`.
 */
function button(label: string): HTMLButtonElement {
  const found = all<HTMLButtonElement>('button').find(
    (el) => el.textContent?.trim() === label || el.getAttribute('aria-label') === label,
  )
  if (!found) throw new Error(`no button "${label}"`)
  return found
}

async function openScript() {
  function Probe() { latest = useStudio(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  const storage = createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })
  act(() => root?.render(
    <PreferencesProvider storage={storage}>
      <StudioProvider storage={storage}>
        <Probe />
        <EditorPage onCommandBridge={(value) => { bridge = value }} />
      </StudioProvider>
    </PreferencesProvider>,
  ))
  await act(async () => { await studio().createProjectOfType('project.long-video') })
}


/** Write something into the first section, so there is a script to read. */
async function withScript(body = 'The reactor was running an experiment. Then it stopped.') {
  await openScript()
  const section = studio().activeDocument!.sections[0]!
  act(() => studio().editSection(section.id, { title: 'Hook', body }))
  return section.id
}

describe('the teleprompter lens (ADR 0036 §1)', () => {
  async function openPrompter(body?: string) {
    await withScript(body)
    act(() => button('Teleprompter').click())
    // The teleprompter is a read lens, fetched on demand now (ADR 0188) — wait for it
    // to really mount.
    await lazyViewReady(() => host, '.tp-lens')
  }

  it('is a fifth chip beside the four that were there', async () => {
    await withScript()
    // F5 relocated all six lens/Materials toggles out of the masthead into the
    // status bar's own toggle cluster, as icon-only controls (C-055) — named by
    // `aria-label` rather than by visible text. Navigator (at the bar's LEADING corner,
    // the owner's 2026-08-21 decision) and Properties (the cluster's trailing slot) are
    // icon-only too, so both match this selector — the full bar order is pinned in the
    // test right below this one.
    const chips = all<HTMLElement>('.ed-statusbar-toggle--icon').map((el) =>
      el.getAttribute('aria-label'),
    )
    // Materials joined after this one shipped (ADR 0040 §4) — placed last because it is
    // not a read lens (it does not replace the page). Preview is the sixth read lens
    // (ADR 0074), so it sits after Teleprompter and ahead of Materials. Brief,
    // Packaging and Deliverables are the view rail's second run (ADR 0137): project
    // views as commands, between the lenses and the panel toggles, in the Navigator
    // tree's own top-to-bottom order.
    expect(chips).toEqual([
      'Navigator',
      'Focus',
      'Outline',
      'Shorts',
      'Teleprompter',
      'Preview',
      // Side by side, the seventh lens (ADR 0232) — the job's alternatives read against
      // each other. Last of the lens run, so the read lenses stay one unbroken block.
      'Side by side',
      'Brief',
      'Packaging',
      'Deliverables',
      'Materials',
      // Shelf joined the icon-only family when the owner's 2026-08-28 merge (register
      // row 54, ADR 0137 addendum) folded the Findings toggle into it — the cluster's
      // panel section toggles PANELS; the tab is chosen inside the panel.
      'Shelf',
      'Properties',
    ])
  })

  it('is bracketed by Navigator at the bar\'s leading corner and Properties at the cluster\'s end', async () => {
    await withScript()
    // The WHOLE bar's toggle order. The Navigator toggle sits at the status bar's LEADING
    // corner — the owner's decision (2026-08-21), recorded in the ADR 0033 §3
    // addendum: the edge-mirroring family (Scrivener's binder toggle, Final Cut's
    // sidebar control) puts a left panel's control at the left edge, chosen over the
    // one-cluster majority. Properties keeps the cluster's trailing slot, so both
    // ends of the bar mirror the panels they control
    // (docs/studio/research/view-switchers-and-window-chrome.md, "Where dock and
    // panel toggles live — checked 2026-08-21").
    const names = all<HTMLElement>('.ed-statusbar-toggle').map(
      (el) => el.getAttribute('aria-label') ?? el.textContent?.trim(),
    )
    expect(names).toEqual([
      'Navigator',
      'Focus',
      'Outline',
      'Shorts',
      'Teleprompter',
      'Preview',
      'Side by side',
      // The view rail's second run (ADR 0137): the three project views as commands,
      // bounded by the bar's own sep dots, ahead of the panel toggles they must stay
      // distinct from (a view switch replaces the centre; a panel augments it).
      'Brief',
      'Packaging',
      'Deliverables',
      'Materials',
      'Shelf',
      'Properties',
    ])
  })

  it('reads the script one complete sentence to a line, under its bracketed cue', async () => {
    await openPrompter()
    expect(q('.tp-cue').textContent).toBe('[Hook]')
    expect(all('.tp-line').map((el) => el.textContent)).toEqual([
      'The reactor was running an experiment.',
      'Then it stopped.',
    ])
  })

  it('hides the writing while it is up, and never unmounts it', async () => {
    await openPrompter()
    const mount = q<HTMLElement>('.pc-mount')
    expect(mount.hidden).toBe(true)
    act(() => button('Teleprompter').click())
    expect(q<HTMLElement>('.pc-mount').hidden).toBe(false)
  })

  it('starts at 48pt in both languages and steps each on its own (ADR 0084, ADR 0257 VD-10)', async () => {
    await openPrompter()
    act(() => q<HTMLButtonElement>('.tp-gear').click())
    const sizes = () => all('.tp-size-readout').map((el) => el.textContent)
    expect(sizes()).toEqual(['48 pt', '48 pt'])
    expect(q<HTMLElement>('.tp-line').style.fontSize).toBe('64px')
    act(() => button('Increase English type size').click())
    expect(sizes()).toEqual(['48 pt', '52 pt'])
    expect(q<HTMLElement>('.tp-line').style.fontSize).toBe('69px')
    act(() => button('Increase Arabic type size').click())
    expect(sizes()).toEqual(['52 pt', '52 pt'])
    expect(q<HTMLElement>('.tp-line').style.fontSize).toBe('69px')
    act(() => button('Decrease English type size').click())
    expect(sizes()).toEqual(['52 pt', '48 pt'])
  })

  it('labels its pace an estimate and names the wpm, rather than printing a spec', async () => {
    await openPrompter()
    // ADR 0132: the always-visible line is compact (words · wpm); the honest estimate
    // wording moved into the readout's own BasisCard body — relocated, not deleted.
    const readout = q('.tp-readout').textContent ?? ''
    expect(readout).toContain('150 wpm')
    const basisBody = q('.basis-card__formula').textContent ?? ''
    expect(basisBody).toContain('an estimate')
    expect(basisBody).toContain('words a minute')
  })

  it('offers a Mirror control in the settings gear — the owner reversed the refusal (ADR 0083)', async () => {
    await openPrompter()
    // Until 2026-08-23 this lens refused Mirror (ADR 0036); the owner decided it IN, so it
    // is now a paint-only flip toggle behind the flat settings gear. Nothing shows until
    // the gear is opened, then Mirror flips the reading surface.
    act(() => q<HTMLButtonElement>('.tp-gear').click())
    expect(q('.tp-scroll').classList.contains('tp-scroll--mirrored')).toBe(false)
    act(() => button('Mirror').click())
    expect(q('.tp-scroll').classList.contains('tp-scroll--mirrored')).toBe(true)
  })

  it('renders the writer’s formatting, because prompter emphasis is real practice', async () => {
    await withScript('The reactor was running.')
    const id = studio().activeDocument!.sections[0]!.id
    act(() =>
      studio().editSection(id, {
        body: 'The reactor was running.',
        marks: [{ kind: 'bold', start: 4, end: 11 }],
      }),
    )
    act(() => button('Teleprompter').click())
    // The teleprompter is a read lens, fetched on demand now (ADR 0188) — wait for it
    // to really mount.
    await lazyViewReady(() => host, '.tp-lens')
    // The lens draws a span with the studio's shared class; the canvas draws <strong>.
    // The CLASS is the contract, which is why `marks.css` keys off it and not the tag.
    expect(q('.tp-line .w-mark-bold').textContent).toBe('reactor')
  })

  it('says so plainly when there is nothing to read, and Play greys with the same reason', async () => {
    await openScript()
    // A seeded script starts with titled but EMPTY sections, and a title is a cue the
    // prompter still shows. Clear both — the ROLES stay, and a role is a cue too
    // (`autocueBlocks` falls back to it), so the lens still has its four real blocks.
    for (const section of studio().activeDocument!.sections) {
      act(() => studio().editSection(section.id, { title: '', body: '' }))
    }
    act(() => button('Teleprompter').click())
    // The teleprompter is a read lens, fetched on demand now (ADR 0188) — wait for it
    // to really mount.
    await lazyViewReady(() => host, '.tp-lens')
    expect(q('.tp-none').textContent).toContain('Nothing to read yet')
    // The transport still renders — disabled, never hidden (ADR 0047; ADR 0132
    // addendum 4, register F3). Play is aria-disabled (NOT the disabled attribute, so
    // the keyboard can still reach the reason) and a press starts nothing: no
    // countdown, no pressed state. The real-browser half (focus, the tooltip's
    // sentence, the armed state once words exist) is e2e/teleprompter.spec.ts.
    const play = button('Play')
    expect(play.getAttribute('aria-disabled')).toBe('true')
    expect(play.hasAttribute('disabled')).toBe(false)
    act(() => play.click())
    expect(host?.querySelector('.tp-countdown')).toBeNull()
    expect(button('Play').getAttribute('aria-pressed')).toBe('false')
    // The counter stays HONEST while cue headers exist (2026-08-27 audit): with roles
    // intact there really are four sections of cues, so it says so — the "Section 0 of
    // 0" clamp does NOT cover this state, whatever its first record claimed (ADR 0004).
    expect(q('.tp-section-count').textContent).toBe('Section 1 of 4')
    // Only when the roles come off too does the last cue disappear — `autocueBlocks`
    // skips a section with no title, no role and no held-beat cues — and THAT is the
    // state the clamp exists for: zero blocks reads "Section 0 of 0", never a first
    // section that does not exist.
    for (const section of studio().activeDocument!.sections) {
      act(() => studio().setSectionRole(section.id, null))
    }
    expect(q('.tp-section-count').textContent).toBe('Section 0 of 0')
    expect(button('Play').getAttribute('aria-disabled')).toBe('true')
  })

  it('leaves the lens and lands in the writing when a cue is pressed', async () => {
    await openPrompter()
    act(() => q<HTMLButtonElement>('.tp-cue-open').click())
    expect(host?.querySelector('.tp-lens')).toBeNull()
  })

  it('stands the pronouncer INSIDE the line, right after the word it belongs to (ADR 0161)', async () => {
    // Anchor "reactor" (offsets 4–11 of the first sentence) and give it a respelling, the
    // way the writer would — the inline gesture, then the entry's field.
    const sectionId = await withScript()
    let termId: string | null = null
    act(() => { termId = studio().addPronunciationAnchor(sectionId, 4, 11) })
    expect(termId).not.toBeNull()
    act(() =>
      studio().editDeliverables((d) => setPronunciationField(d, termId!, 'respelling', 'ree-AK-tor')),
    )
    act(() => button('Teleprompter').click())
    // The teleprompter is a read lens, fetched on demand now (ADR 0188) — wait for it
    // to really mount.
    await lazyViewReady(() => host, '.tp-lens')
    // The pronouncer reads in parentheses, and it reads INSIDE the reading line — the
    // trade's at-first-mention form, where the presenter's eye is (research/
    // pronunciation-guides.md §A2), not a chip after the paragraph.
    expect(all<HTMLElement>('.tp-guide').map((el) => el.textContent)).toContain('(ree-AK-tor)')
    const line = q<HTMLElement>('.tp-line')
    expect(line.querySelector('.tp-guide')).not.toBeNull()
    // It stands after "reactor", not at the end of the line: the text before it is the
    // word itself, and the rest of the sentence is still to be read after it.
    expect(line.textContent).toContain('The reactor(ree-AK-tor)')
    expect(line.textContent).not.toMatch(/\(ree-AK-tor\)$/)
    // ...and it is still CHROME: the word count measure() adds up comes off the line's
    // OWN spoken text, so the pronouncer standing in the line adds nothing to it.
    expect(line.dataset.tpWords).toBe(String(countWords((line.textContent ?? '').replace('(ree-AK-tor)', ''))))
    expect(host?.querySelector('.tp-guides')).toBeNull()
  })

  describe('the auto-hidden control bar (§7, 2026-09-25 fix)', () => {
    /**
     * `.tp-head--reading`'s `pointer-events: none` (teleprompter.css) is exactly what
     * made the bar unreachable by a mouse: jsdom has no rendering/hit-testing engine at
     * all, so it can never prove that a genuine hover over the now-`pointer-events: auto`
     * bar keeps it up — `shared/Tooltip.test.tsx` states this identical jsdom limit for
     * the tooltip's own `:hover`. What jsdom CAN prove, and what this proves, is the
     * actual mechanism the fix adds: the bar comes back on real pointer/keyboard
     * activity and goes away again after the idle window, independent of whatever the
     * browser's own `:hover` does on top of it. The CSS rule itself (the selectors, the
     * `pointer-events`/`opacity` pair) is checked by reading the stylesheet text in
     * `teleprompterReducedMotion.test.ts`'s own style, not re-duplicated here.
     */
    async function playingPrompter() {
      await openPrompter()
      // jsdom lays out nothing, so `.tp-scroll`'s scrollHeight/clientHeight are both 0
      // by default — which would trip the PLAY effect's OWN "nothing to scroll" guard
      // (ADR 0132 addendum) and silently flip `playing` back off before this test ever
      // saw the reading state, the same jsdom gap `preview.test.ts` already works around
      // for its own play loop.
      const scroller = q<HTMLElement>('.tp-scroll')
      Object.defineProperty(scroller, 'scrollHeight', { value: 2000, configurable: true })
      Object.defineProperty(scroller, 'clientHeight', { value: 500, configurable: true })
      // Skip the 3-2-1 countdown (ADR 0083 §4) so Play flips `playing` straight to true —
      // this test is about the reading state, not the pre-roll.
      act(() => q<HTMLButtonElement>('.tp-gear').click())
      act(() => button('Countdown before play').click())
      act(() => q<HTMLButtonElement>('.tp-gear').click())
      act(() => button('Play').click())
      expect(button('Pause').getAttribute('aria-pressed')).toBe('true')
    }

    it('hides the bar the instant playback starts, same as before the fix', async () => {
      await playingPrompter()
      const head = q('.tp-head')
      expect(head.classList.contains('tp-head--reading')).toBe(true)
      expect(head.classList.contains('tp-head--revealed')).toBe(false)
    })

    it('brings the bar back on a pointer move, and hides it again after the idle window', async () => {
      vi.useFakeTimers()
      await playingPrompter()
      act(() => {
        document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
      })
      expect(q('.tp-head').classList.contains('tp-head--revealed')).toBe(true)
      act(() => {
        vi.advanceTimersByTime(CONTROLS_REVEAL_IDLE_MS - 1)
      })
      expect(q('.tp-head').classList.contains('tp-head--revealed')).toBe(true)
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(q('.tp-head').classList.contains('tp-head--revealed')).toBe(false)
      // Still reading throughout — only the reveal came and went.
      expect(q('.tp-head').classList.contains('tp-head--reading')).toBe(true)
    })

    it('brings the bar back on a key press too, the fix’s second trigger', async () => {
      vi.useFakeTimers()
      await playingPrompter()
      // A key the transport does not otherwise act on, so this is purely activity —
      // Space would itself pause playback, which is a different behaviour to isolate.
      act(() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))
      })
      expect(q('.tp-head').classList.contains('tp-head--revealed')).toBe(true)
    })

    it('keeps moving the pointer from resetting the idle clock back to zero forever', async () => {
      vi.useFakeTimers()
      await playingPrompter()
      act(() => {
        document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
      })
      act(() => {
        vi.advanceTimersByTime(CONTROLS_REVEAL_IDLE_MS - 1)
      })
      // One more move just before the timer would have fired — it restarts the window
      // rather than letting the bar drop out from under a still-moving pointer.
      act(() => {
        document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true }))
      })
      act(() => {
        vi.advanceTimersByTime(CONTROLS_REVEAL_IDLE_MS - 1)
      })
      expect(q('.tp-head').classList.contains('tp-head--revealed')).toBe(true)
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(q('.tp-head').classList.contains('tp-head--revealed')).toBe(false)
    })
  })
})

describe('the script-timed Preview lens (ADR 0074)', () => {
  it('opens from its status-bar toggle, mounted through the real editor page', async () => {
    await withScript()
    expect(host?.querySelector('.pv-lens')).toBeNull()
    act(() => button('Preview').click())
    // Preview is a read lens, fetched on demand now (ADR 0188) — wait for it to really
    // mount.
    await lazyViewReady(() => host, '.pv-lens')
    // The lens replaced the writing with its player: the universal control bar is up.
    expect(host?.querySelector('.pv-lens')).not.toBeNull()
    expect(host?.querySelector('.pv-bar')).not.toBeNull()
    // UX v2 (ADR 0076): the default frame is the shot mockup (a talking-head slot for an
    // unmarked script), not the script text — the reading surface is off by default.
    expect(host?.querySelector('.pv-frame__slot')).not.toBeNull()
    expect(host?.querySelector('.pv-scroll')).toBeNull()
    // A Format with a video frame keeps the video frame (ADR 0233): the ad card is the
    // other branch of the same lens, and a script never meets it.
    expect(host?.querySelector('.ad-card')).toBeNull()
    // Turn Script text on from the gear, and the reading surface reads the script's own words.
    act(() => button('Settings').click())
    act(() => button('Script text').click())
    expect(q('.pv-line').textContent).toContain('reactor')
  })

  /**
   * ONE LENS, TWO FRAMES (ADR 0233). Preview means "the piece drawn in the frame its
   * destination gives it", and which frame that is is pack data. Proved through the real
   * page rather than on the component, because the claim IS the seam: a campaign holding
   * a real Google search ad reaches the card, and the video job still reaches the video.
   */
  it('draws the ad card for an ad Format, and the video mockup for a script', async () => {
    await openScript()
    await act(async () => { await studio().createProjectOfType('project.campaign') })
    await act(async () => {
      await studio().createDocument('format.google-search-ad', studio().activeProject!.id)
    })
    const headline = studio().activeDocument!.sections[0]!
    act(() => studio().editSection(headline.id, { title: 'Headline 1', body: 'Cover in minutes' }))

    act(() => button('Preview').click())
    await lazyViewReady(() => host, '.ad-card')
    expect(host?.querySelector('.ad-card--search')).not.toBeNull()
    // The video mockup's own player is not here: an ad has no clock to play through.
    expect(host?.querySelector('.pv-lens')).toBeNull()
    expect(host?.querySelector('.ad-card__headline')?.textContent).toContain('Cover in minutes')
  })
})

describe('a delivery mark, beside the prose (FR-U264; on the row per ADR 0058)', () => {
  /** Mark "reactor" as a shot row the way the writer's selection does, then open its list. */
  async function openShotList(): Promise<{ sectionId: string; rowId: string }> {
    const sectionId = await withScript()
    let rowId: string | null = null
    act(() => {
      rowId = studio().addShotRow(sectionId, 4, 11) // "reactor"
    })
    if (!rowId) throw new Error('the provider refused the shot row')
    act(() => treeRow('Deliverables').click())
    // The group starts closed (the tablet navigation design, §4); its chevron opens it.
    act(() => treeRow('Deliverables').querySelector<HTMLElement>('.pt-twisty-hit')?.click())
    act(() => treeRow('Shot list').click())
    // Deliverables is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.dl-view')
    return { sectionId, rowId }
  }

  it('offers the pack’s own vocabulary in the ROW’s own column', async () => {
    await openShotList()
    // The row's first select is Delivery (ADR 0058) — a column, not a banner control.
    const select = q<HTMLSelectElement>('[data-shot-row-id] .dl-select')
    expect(select.getAttribute('aria-label')).toContain('Delivery')
    expect([...select.options].map((option) => option.textContent)).toContain('To camera 2')
  })

  it('prints a quiet marker at the marked passage once it is set — and never in the prose', async () => {
    const { sectionId } = await openShotList()
    const select = q<HTMLSelectElement>('[data-shot-row-id] .dl-select')
    act(() => {
      select.value = 'delivery.to-camera-2'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    // Back to the writing, where the mark stands as furniture at its row's passage —
    // one marker for the one marked row, not one per section (ADR 0058).
    act(() => treeRow('Script').click())
    const markers = all<HTMLElement>('.ed-delivery-marker')
    expect(markers).toHaveLength(1)
    expect(markers[0]!.textContent).toBe('To camera 2')
    expect(markers[0]!.tagName).toBe('BUTTON')
    // The words themselves are untouched.
    expect(studio().activeDocument!.sections.find((s) => s.id === sectionId)!.body).not.toContain(
      'camera',
    )
  })
})

describe('the report you read before you hand off (FR-U059, ADR 0036 §5)', () => {
  /** File ▸ Hand off, run exactly the way the menu row runs it. */
  async function handOff() {
    if (!bridge?.publish) throw new Error('the editor offered no Hand off')
    act(() => bridge!.publish!())
    // Hand off is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.pb-view')
  }

  it('appears at the head of the Hand off view and says nothing would stop it', async () => {
    await withScript()
    await handOff()
    expect(q('.pb-preflight__title').textContent).toBe('Before you hand off')
    // A written script with nothing else in it has NOTHING to report (ADR 0218). It read
    // "The folder can be written. These are worth knowing first." until then, above a
    // list of complaints that the packaging text and every empty deliverable were
    // "ticked but has nothing written in it" — about boxes the same view drew unticked
    // and greyed. Nothing is ticked that is not there, so there is nothing to say.
    expect(q('.pb-preflight__clear').textContent).toContain(
      'Nothing here would stop the folder being written',
    )
    expect(all('.pb-finding')).toHaveLength(0)
  })

  it('names what would stop it, and what is being held back, in plain sentences', async () => {
    await openScript() // no script written at all
    await handOff()
    expect(q('.pb-preflight__lead').textContent).toContain('would stop the folder')
    expect(all('.pb-finding').length).toBeGreaterThan(0)
  })

  it('carries no score, bar, percentage or verdict word', async () => {
    await withScript()
    await handOff()
    const text = q('.pb-preflight').textContent ?? ''
    for (const banned of ['%', 'score', 'out of', 'ready to', 'grade']) {
      expect(text.toLowerCase()).not.toContain(banned)
    }
    expect(host?.querySelector('.pb-preflight progress')).toBeNull()
    expect(host?.querySelector('.pb-preflight meter')).toBeNull()
  })

  it('never gates the button — Hand off is still pressable with findings showing', async () => {
    await openScript()
    await handOff()
    expect(all('.pb-finding').length).toBeGreaterThan(0)
    const run = all<HTMLButtonElement>('button').find((el) =>
      el.textContent?.trim().startsWith('Make the folder'),
    )
    expect(run?.disabled ?? false).toBe(false)
  })
})
