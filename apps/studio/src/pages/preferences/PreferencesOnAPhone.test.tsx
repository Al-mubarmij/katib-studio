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

/**
 * PREFERENCES ON A PHONE (ADR 0247 point 3; `reference/patterns/a-window-on-a-phone.md` rows 3
 * and 4): the window's rail of categories is the sheet's first list, and a category pushes its
 * page with "Back to Preferences". The desk's tabs are pinned by `PreferencesWindow.test.tsx`
 * and `paceRoute.test.tsx`, which run with no `matchMedia`, at the expanded width.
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

function openPreferences() {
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
}

const rows = () => [...document.querySelectorAll<HTMLButtonElement>('.sw-list__row')]

describe('Preferences on a phone (ADR 0247 point 3)', () => {
  it('opens on the list of categories, with no tabs', async () => {
    openPreferences()
    expect(rows().map((row) => row.textContent)).toEqual(['General', 'Editor', 'Appearance', 'Shortcuts', 'Backups'])
    expect(document.querySelector('[role="tab"]')).toBeNull()
    expect(document.querySelector('.pw-pane')?.hasAttribute('hidden')).toBe(true)
    expect(document.activeElement).toBe(rows()[0])
    await expectAxeClean(host!)
  })

  it('pushes a category’s page with Back to Preferences, and Back returns to its row', async () => {
    openPreferences()
    act(() => rows()[2]?.click())
    const back = document.querySelector<HTMLButtonElement>('.sw-page-bar__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to Preferences')
    expect(document.activeElement).toBe(back)
    expect(document.querySelector('.sw-page-bar h3')?.textContent).toBe('Appearance')
    const pane = document.querySelector('.pw-pane')
    expect(pane?.hasAttribute('hidden')).toBe(false)
    expect(pane?.getAttribute('role')).toBe('region')
    expect(pane?.getAttribute('aria-label')).toBe('Appearance')
    expect(rows()).toHaveLength(0)
    // The page's choices are a radio group whose children are the radios (APG).
    const group = pane?.querySelector('[role="radiogroup"]')
    expect(group).not.toBeNull()
    expect(group?.querySelector('li')).toBeNull()
    expect(group?.querySelectorAll('input[type="radio"]').length).toBeGreaterThan(1)
    await expectAxeClean(host!)
    act(() => back?.click())
    expect(rows()).toHaveLength(5)
    expect(document.activeElement).toBe(rows()[2])
  })
})
