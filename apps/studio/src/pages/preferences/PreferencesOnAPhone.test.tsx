import 'fake-indexeddb/auto'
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
import { StudioProvider } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { expectAxeClean } from '@/testA11y'
import { PreferencesWindow } from './PreferencesWindow'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { lazyViewReady } from '@/testLazyReady'

/**
 * PREFERENCES ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mocks 73 and 74): the
 * window sheet opens on a card of categories and a last red row that puts everything back,
 * asking first; a category pushes its page with "Back to Preferences". The desk's tabs are
 * pinned by `PreferencesWindow.test.tsx` and `paceRoute.test.tsx`, which run with no
 * `matchMedia`, at the expanded width.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([])
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> {
    return Promise.resolve([...this.items.values()])
  }
  save(project: Project): Promise<void> {
    this.items.set(project.id, project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.items.delete(id)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === COMPACT_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function openPreferences() {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  const storage = createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })
  act(() =>
    root?.render(
      <PreferencesProvider storage={storage}>
        <StudioProvider storage={storage}>
          <PreferencesWindow open onClose={() => {}} shortcuts={[]} />
        </StudioProvider>
      </PreferencesProvider>,
    ),
  )
  await lazyViewReady(() => document.body, '.phone-window--preferences')
}

const layer = () => document.querySelector<HTMLElement>('.phone-sheet-layer')!
const rows = () => [...document.querySelectorAll<HTMLButtonElement>('.phone-window__list:not([hidden]) .phone-item__main')]
const title = () => document.querySelector('.phone-sheet__title')?.textContent

describe('Preferences on a phone (ADR 0247 point 3)', () => {
  it('opens on its categories, Shortcuts left out, and the red row that puts everything back', async () => {
    await openPreferences()
    expect(title()).toBe('Preferences')
    expect(rows().map((row) => row.textContent)).toEqual([
      'General',
      'Editor',
      'Appearance',
      'Backups',
      'Put everything back to the studio’s defaults',
    ])
    expect(rows()[4]?.classList.contains('phone-item__main--destructive')).toBe(true)
    expect(document.querySelector('[role="tab"]')).toBeNull()
    await expectAxeClean(layer())
  })

  it('asks before it puts everything back', async () => {
    await openPreferences()
    act(() => rows()[4]?.click())
    const alert = document.querySelector('[role="alertdialog"]')
    expect(alert?.textContent).toContain('Put everything back to the studio’s defaults')
    expect([...(alert?.querySelectorAll('button') ?? [])].map((button) => button.textContent)).toEqual(['Cancel', 'Put everything back'])
  })

  it('pushes a category’s page with Back to Preferences, and Back returns to its row', async () => {
    await openPreferences()
    act(() => rows()[2]?.click())
    const back = document.querySelector<HTMLButtonElement>('.phone-sheet__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to Preferences')
    expect(document.activeElement).toBe(back)
    expect(title()).toBe('Appearance')
    // The page's choices: Paper, Ink, Follow the system, a checked list of the browser's radios.
    const radios = [...document.querySelectorAll<HTMLInputElement>('.phone-window input[type="radio"]')]
    expect(radios.map((radio) => radio.closest('label')?.textContent)).toEqual(['Paper', 'Ink', 'Follow the system'])
    expect(rows()).toHaveLength(0)
    await expectAxeClean(layer())
    act(() => back?.click())
    expect(title()).toBe('Preferences')
    expect(rows()).toHaveLength(5)
    expect(document.activeElement).toBe(rows()[2])
  })

  it('General holds the two paces, each a field on the number pad with its unit after it', async () => {
    await openPreferences()
    act(() => rows()[0]?.click())
    const fields = [...document.querySelectorAll<HTMLInputElement>('.phone-pace__field')]
    expect(fields).toHaveLength(2)
    expect(fields.map((field) => field.closest('label')?.querySelector('.phone-item__line1')?.textContent)).toEqual(['Speaking', 'Reading'])
    expect(fields.every((field) => field.inputMode === 'numeric')).toBe(true)
    expect(document.querySelector('.phone-group__heading')?.textContent).toBe('Your pace')
    await expectAxeClean(layer())
  })
})
