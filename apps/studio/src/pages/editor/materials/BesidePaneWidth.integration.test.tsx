/**
 * THE WIDTH THE DIVIDER SETS IS THE WIDTH DRAWN (ADR 0244 §3; `patterns/the-window-
 * splitter.md`, Differences rows 1, 2 and 6), against the real `EditorPage` over a real
 * `StudioProvider`.
 *
 * jsdom has no layout engine, so the desk's width is stubbed the way
 * `shared/overflowCollapse.test.tsx` stubs a bar's: `clientWidth` on the element the page
 * measures (the editor's body, whose width a dock giving way never changes), and a
 * `ResizeObserver` whose callback the test fires. The stage is the body less the docks the
 * desk draws beside it (232px and 322px at their defaults). What the test holds is the one
 * number three things must agree on: the width the divider STATES (`aria-valuenow`), the
 * width the pane is DRAWN at (`--ed-beside-w`, which its `flex: 0 0` basis renders as it
 * is, `materialsPaneLayout.test.ts`), and the width the keys and the double-click SET.
 * Before ADR 0244 the divider stated 416 at the owner's 886px stage while the pane was
 * drawn at 342; since the rework the Navigator gives way at that desk instead
 * (`besideWidth.ts` `docksGivingWay`), and it comes back from its own button.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  createProject,
  type DocumentRepository,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage, type EditorCommandBridge } from '../EditorPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { browserClick } from '@/testBrowserEvents'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  save(document: StudioDocument): Promise<void> {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([])
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}

/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })
const kept = new Map([[OWN.id, OWN]])
afterEach(() => void kept.set(OWN.id, OWN))
const oneProject: ProjectRepository = {
  list: () => Promise.resolve([...kept.values()]),
  save: (project) => Promise.resolve(void kept.set(project.id, project)),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let bridge: EditorCommandBridge | null = null
let bodyWidth = 1440
let resizeCallbacks: (() => void)[] = []

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  bodyWidth = 1440
  resizeCallbacks = []
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) {
      resizeCallbacks.push(callback)
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList.contains('ed-body') ? bodyWidth : 0
    },
  })
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve() } })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  delete (HTMLElement.prototype as { clientWidth?: unknown }).clientWidth
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function openAScriptWithAMaterial(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new Documents(), projects: oneProject })}>
        <Probe />
        <EditorPage onCommandBridge={(next) => { bridge = next }} />
      </StudioProvider>,
    )
  })
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await latest!.refreshLibrary(); await latest!.createDocument(format.id, OWN.id); await latest!.refreshLibrary()
  })
  act(() => void latest!.addMaterial())
  act(() => bridge!.toggleBesidePane?.())
  // The pane is fetched the first time it opens (ADR 0129's budget).
  await lazyViewReady(() => document.body, '#mr-pane')
}

const divider = (): HTMLElement => {
  const found = document.querySelector<HTMLElement>('#mr-pane [role="separator"]')
  if (!found) throw new Error('The pane beside the writing has no divider')
  return found
}
/** The width the pane is drawn at: its `flex: 0 0` basis, `--ed-beside-w`. */
const drawn = (): string => document.querySelector<HTMLElement>('.ed-body')!.style.getPropertyValue('--ed-beside-w')
const stated = (): string | null => divider().getAttribute('aria-valuenow')

function press(key: string): void {
  act(() => {
    divider().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  })
}

const resize = (width: number): void => {
  bodyWidth = width
  act(() => resizeCallbacks.forEach((callback) => callback()))
}
const navigatorShown = (): boolean => document.querySelector('.ed-dock--left') !== null
const propertiesShown = (): boolean => document.querySelector('.ed-dock--right') !== null
const navigatorToggle = (): HTMLButtonElement =>
  document.querySelector<HTMLButtonElement>('.ed-statusbar-toggle[aria-label="Navigator"]')!

describe('the pane beside the writing is drawn at the width its divider states (ADR 0244 §3)', () => {
  it('where both docks leave room, states and draws the room above the writing\'s floor', async () => {
    resize(1500)
    await openAScriptWithAMaterial()
    // 1500 − 232 − 322 = 946 holds the writing's 544 and the pane's reading floor, so no
    // dock gives way; 946 − 544 = 402, under the default 416, so the pane is drawn at 402
    // and the divider says 402, never 416 while 402 shows.
    expect(navigatorShown()).toBe(true)
    expect(stated()).toBe('402')
    expect(divider().getAttribute('aria-valuemax')).toBe('402')
    expect(drawn()).toBe('402px')
    expect(divider().getAttribute('aria-controls')).toBe('mr-pane')
  })

  it('a key moves the drawn width with the stated one, and End stops at the room', async () => {
    await openAScriptWithAMaterial()
    // At 1440 the Navigator has given way: the stage is 1440 − 322 = 1118, room 574.
    // `edge="start"`: ArrowRight narrows the pane, the same way a drag toward it does.
    press('ArrowRight')
    expect(stated()).toBe('400')
    expect(drawn()).toBe('400px')
    press('End')
    expect(stated()).toBe('574')
    expect(drawn()).toBe('574px')
  })

  it('a wider desk gives the room back: the writer\'s width is drawn as set', async () => {
    await openAScriptWithAMaterial()
    press('ArrowRight')
    resize(2000)
    expect(divider().getAttribute('aria-valuemax')).toBe('640')
    expect(stated()).toBe('400')
    expect(drawn()).toBe('400px')
    press('End')
    expect(stated()).toBe('640')
    expect(drawn()).toBe('640px')
  })

  it('a double-click puts the default back, held inside the room the stage has', async () => {
    resize(2000)
    await openAScriptWithAMaterial()
    press('Home')
    expect(drawn()).toBe('288px')
    act(() => {
      divider().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    expect(stated()).toBe('416')
    expect(drawn()).toBe('416px')
  })
})

describe('a side dock gives way so the source is read beside the writing, never under it (ADR 0244 §3)', () => {
  it('at 1315 with both docks open, the Navigator gives way and the pane keeps its default', async () => {
    resize(1315)
    await openAScriptWithAMaterial()
    expect(navigatorShown()).toBe(false)
    expect(propertiesShown()).toBe(true)
    expect(document.querySelector('.ed-body')!.classList.contains('no-navigator')).toBe(true)
    // 1315 − 322 = 993: the writing keeps 577, the pane its 416.
    expect(drawn()).toBe('416px')
    // The Navigator's button says what the desk shows.
    expect(navigatorToggle().getAttribute('aria-pressed')).toBe('false')
  })

  it('comes back by itself when the room returns, and gives way again when it goes', async () => {
    resize(1315)
    await openAScriptWithAMaterial()
    expect(navigatorShown()).toBe(false)
    resize(2000)
    expect(navigatorShown()).toBe(true)
    resize(1315)
    expect(navigatorShown()).toBe(false)
  })

  it('comes back from its own button and stays; the writing yields, and Properties stays', async () => {
    resize(1315)
    await openAScriptWithAMaterial()
    browserClick(navigatorToggle())
    expect(navigatorShown()).toBe(true)
    expect(propertiesShown()).toBe(true)
    expect(navigatorToggle().getAttribute('aria-pressed')).toBe('true')
    // 1315 − 232 − 322 = 761: the pane holds its floor and the writing takes the rest.
    expect(drawn()).toBe('288px')
    // Pressed again, it hides, as the writer asked.
    browserClick(navigatorToggle())
    expect(navigatorShown()).toBe(false)
    expect(navigatorToggle().getAttribute('aria-pressed')).toBe('false')
  })

  it('gives way to nothing once the pane closes: the desk is the writer\'s again', async () => {
    resize(1315)
    await openAScriptWithAMaterial()
    act(() => bridge!.toggleBesidePane?.())
    expect(document.querySelector('#mr-pane')).toBeNull()
    expect(navigatorShown()).toBe(true)
    expect(propertiesShown()).toBe(true)
  })

  it('takes Properties too when the room is still short without the Navigator', async () => {
    resize(1100)
    await openAScriptWithAMaterial()
    expect(navigatorShown()).toBe(false)
    expect(propertiesShown()).toBe(false)
    expect(drawn()).toBe('416px')
    // Properties' own button brings it back, and the Navigator stays gone.
    browserClick(document.querySelector<HTMLButtonElement>('.ed-statusbar-toggle[aria-label="Properties"]'))
    expect(propertiesShown()).toBe(true)
    expect(navigatorShown()).toBe(false)
  })
})
