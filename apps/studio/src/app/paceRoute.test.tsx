import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'

/**
 * THE ARABIC CAUTION'S ROUTE, END TO END (F3, ADR 0042 §2).
 *
 * The caution is only honest if the thing it asks for is one click away: "set your own
 * pace" has to actually reach the Speaking field, from a control buried three layers
 * under the Inspector in a window the page cannot open by itself. That crosses the
 * whole shell — page → `PreferencesProvider` → `AppShell` → `PreferencesWindow` — so it
 * is tested here, at the app layer, where the shell is real.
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

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  // Landing on the pace field scrolls it into view; jsdom has no layout engine and
  // implements no `scrollIntoView` at all — the same stub `MaterialsUsage` uses.
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

function button(label: string): HTMLButtonElement {
  const found = all<HTMLButtonElement>('button').find((el) => el.textContent?.trim() === label)
  if (!found) throw new Error(`no button "${label}"`)
  return found
}

/**
 * One menu row, by its label — the way Preferences is normally reached. Searched
 * across the whole document, not just `host`: the menu bar's dropdown renders
 * through a portal onto `document.body` so `.ed-menubar`'s own horizontal scrolling
 * (ADR 0044) cannot clip it — every below-anchored dropdown here needs the same
 * document-wide search (`wayBackAndMarking.integration.test.tsx`'s own `openMenu`).
 */
function menuItem(label: string): HTMLButtonElement {
  const found = [...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
    (el) => el.textContent?.trim().startsWith(label),
  )
  if (!found) throw new Error(`no menu item "${label}"`)
  return found
}

const ARABIC = 'لم يكن المفاعل مستقرا حين بدأ الاختبار في تلك الليلة الطويلة.'

/** A video script written in Arabic — the one state that raises the caution. */
async function openArabicScript() {
  function Probe() { latest = useStudio(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  const testStorage = createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })
  act(() => root?.render(
    <PreferencesProvider storage={testStorage}>
      <StudioProvider storage={testStorage}>
        <Probe />
        <AppShell />
      </StudioProvider>
    </PreferencesProvider>,
  ))
  await act(async () => { await studio().createProjectOfType('project.long-video') })
  // The editor page is a lazy chunk (ADR 0130) — wait for it to really mount.
  await lazyViewReady(() => host)
  const first = studio().activeDocument?.sections[0]
  if (!first) throw new Error('the seeded project has no script section')
  act(() => studio().editSection(first.id, { title: 'المقدمة', body: ARABIC }))
}

function paceField(): HTMLInputElement | null {
  return host?.querySelector<HTMLInputElement>('#pw-pace-speaking') ?? null
}

describe('“set your own pace” really reaches the pace field (ADR 0042 §2)', () => {
  it('opens Preferences and puts the keyboard in the Speaking field', async () => {
    await openArabicScript()
    // Nothing is open yet: the caution is a link, not a window that appeared uninvited.
    expect(paceField()).toBeNull()

    act(() => button('Set your own pace').click())

    // The window is fetched on the press (ADR 0197), so the field appears one dynamic
    // import later — wait for the outcome rather than a fixed number of ticks.
    await lazyViewReady(() => host, '#pw-pace-speaking')
    const field = paceField()
    expect(field).not.toBeNull()
    expect(document.activeElement).toBe(field)
  })

  it('reveals General FIRST when the window was last left on another category', async () => {
    await openArabicScript()
    act(() => button('Set your own pace').click())
    // Leave the window on Shortcuts, the way a writer who was browsing keys would.
    act(() => button('Shortcuts').click())
    expect(paceField()).toBeNull()
    act(() => (host?.querySelector('.sw-close') as HTMLButtonElement).click())

    act(() => button('Set your own pace').click())

    // Reveal and focus are two renders apart here: the panel holding the field is not
    // mounted at the moment the request arrives. Consuming the request in that first
    // pass would land the writer on Shortcuts with nothing focused.
    const field = paceField()
    expect(field).not.toBeNull()
    expect(document.activeElement).toBe(field)
  })

  it('opening Preferences normally never steals the keyboard for the pace field', async () => {
    await openArabicScript()
    act(() => button('Set your own pace').click())
    expect(document.activeElement).toBe(paceField())
    act(() => (host?.querySelector('.sw-close') as HTMLButtonElement).click())

    // The request is consumed, so the window's own opening rule applies again: the
    // keyboard lands on the first control in the body, not on a field nobody asked for.
    // Opened the way a writer opens it: File ▸ Preferences…
    act(() => button('File').click())
    act(() => menuItem('Preferences…').click())
    expect(paceField()).not.toBeNull()
    expect(document.activeElement).not.toBe(paceField())
  })
})
