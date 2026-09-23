/**
 * THE MEMORY DOOR, END TO END (T1-8, ADR 0235 §4/§5, brief step 8).
 *
 * Mounts the SAME tree `main.tsx` builds for the writer — `StudioStorageContext` beside
 * `PreferencesProvider`/`StudioProvider`, `SmallScreenGate`, `App` — but on
 * `createMemoryStorage()` instead of `createBrowserStorage()`. Nothing about the tree
 * itself changes; only which door it is handed. Drives it through the provider's own
 * actions and real UI (create a project and a document, edit a section, Save, make a
 * cut, file a take, change a preference, change a panel size — the same list the brief
 * names), with spies on `localStorage`/`sessionStorage`/`indexedDB`/`navigator.storage`
 * installed BEFORE mount, and proves none of them is ever touched while the memory door
 * still ends up holding everything a browser door would have.
 *
 * Not a new engine: `createMemoryStorage()` is not used in production yet (T1-10 wires
 * the guest's studio onto it). This is the proof that it is already a drop-in, correct
 * StudioStorage, so that wiring has nothing left to get wrong about persistence.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { SmallScreenGate } from './SmallScreenGate'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { PreferencesProvider, usePreferences } from '@/features/preferences/PreferencesProvider'
import { createMemoryStorage, StudioStorageContext, type StudioStorage } from '@/shared/persistence/studioStorage'
import { exportProjectToKtb, KATIB_APP_VERSION } from '@/shared/persistence/ktbArchive'
import { lazyViewReady } from '@/testLazyReady'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let container: HTMLDivElement
let root: Root | null = null
let localStorageSpy: ReturnType<typeof vi.spyOn>
let sessionStorageSpy: ReturnType<typeof vi.spyOn>
let indexedDbOpen: ReturnType<typeof vi.fn>
let persistentStoragePersist: ReturnType<typeof vi.fn>

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  sessionStorage.clear()
  container = document.createElement('div')
  document.body.append(container)
  // Installed BEFORE mount, exactly as the brief asks — the same idiom
  // `guestIsolation.test.tsx` already uses to prove the guest tree touches no storage.
  localStorageSpy = vi.spyOn(window.localStorage.__proto__, 'setItem')
  sessionStorageSpy = vi.spyOn(window.sessionStorage.__proto__, 'setItem')
  indexedDbOpen = vi.fn()
  persistentStoragePersist = vi.fn()
  vi.stubGlobal('indexedDB', { open: indexedDbOpen })
  // jsdom has neither — the same per-file stub `paceRoute.test.tsx` and several other
  // full-`EditorPage` mounts already use. Unrelated to the door; the scroll-spy effect
  // (`EditorPage.tsx`) constructs one the moment a document with sections is open.
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  // Adds/overrides only `navigator.storage` — replacing the whole `navigator` object
  // would drop everything else real code here reads (`navigator.language`, the
  // small-screen gate's own fallback; React's own environment checks).
  Object.defineProperty(window.navigator, 'storage', {
    configurable: true,
    value: {
      persist: persistentStoragePersist,
      persisted: vi.fn(() => Promise.resolve(false)),
      estimate: vi.fn(() => Promise.resolve({ usage: 0, quota: 0 })),
    },
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  vi.unstubAllGlobals()
  // jsdom ships no `navigator.storage` at all — the same teardown
  // `storagePersistence.test.ts` already uses.
  Reflect.deleteProperty(window.navigator, 'storage')
  localStorageSpy.mockRestore()
  sessionStorageSpy.mockRestore()
  localStorage.clear()
  sessionStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

type PreferencesApi = ReturnType<typeof usePreferences>

interface Harness {
  studio: () => StudioValue
  preferences: () => PreferencesApi
}

/** Mounts the writer's own tree (`main.tsx`'s non-guest branch, copied) on whichever
 *  door the caller hands it. */
function mount(storage: StudioStorage): Harness {
  let latestStudio: StudioValue | null = null
  let latestPreferences: PreferencesApi | null = null

  function Probe() {
    latestStudio = useStudio()
    latestPreferences = usePreferences()
    return null
  }

  root = createRoot(container)
  act(() => {
    root?.render(
      <StudioStorageContext.Provider value={storage}>
        <PreferencesProvider storage={storage}>
          <StudioProvider storage={storage}>
            <Probe />
            <SmallScreenGate>
              <App />
            </SmallScreenGate>
          </StudioProvider>
        </PreferencesProvider>
      </StudioStorageContext.Provider>,
    )
  })

  return {
    studio: () => {
      if (!latestStudio) throw new Error('the studio never rendered')
      return latestStudio
    },
    preferences: () => {
      if (!latestPreferences) throw new Error('preferences never rendered')
      return latestPreferences
    },
  }
}

describe('createMemoryStorage() — a whole session, driven through the real tree', () => {
  it('touches no real storage, and still holds everything the writer did', async () => {
    const storage = createMemoryStorage()
    const harness = mount(storage)

    // 1. Create a project AND a document — `createProjectOfType` seeds and opens the
    //    landing document in one call, the same action the Library's own "+" uses
    //    (`paceRoute.test.tsx`'s own precedent for driving this from a test).
    await act(async () => {
      await harness.studio().createProjectOfType('project.long-video')
    })
    await lazyViewReady(() => container)

    const openedId = harness.studio().activeDocument?.id
    expect(openedId).toBeTruthy()
    const firstSection = harness.studio().activeDocument?.sections[0]
    expect(firstSection).toBeTruthy()

    // A second section, so the cut below never empties the document.
    let secondSectionId: string | null = null
    act(() => {
      secondSectionId = harness.studio().addSection(firstSection!.id)
    })
    expect(secondSectionId).toBeTruthy()

    // 2. Edit a section.
    act(() => {
      harness.studio().editSection(firstSection!.id, { body: 'held in the tab, never on disk' })
    })
    expect(harness.studio().dirty).toBe(true)

    // 3. Save.
    await act(async () => {
      await harness.studio().save()
    })
    expect(harness.studio().dirty).toBe(false)

    // 4. Make a cut — removing the SECOND section (the first still carries the words
    //    just saved, and the cut tray keeps the second one).
    act(() => {
      harness.studio().removeSection(secondSectionId!)
    })
    expect(storage.cuts.listCuts(openedId!).length).toBe(1)

    // 5. File a take on the remaining section.
    act(() => {
      harness.studio().addTake(firstSection!.id)
    })
    expect(storage.takes.readTakes(openedId!).takes.length).toBe(1)

    // 6. Change a preference.
    const themeBefore = harness.preferences().preferences.theme
    const nextTheme = themeBefore === 'paper' ? 'ink' : 'paper'
    act(() => {
      harness.preferences().setPreferences({ theme: nextTheme })
    })
    expect(harness.preferences().preferences.theme).toBe(nextTheme)

    // 7. Change a panel size — a real, accessible splitter (`Resizer.tsx`,
    //    `role="separator"`, keyboard-operable), the same interaction
    //    `Resizer.test.tsx` proves resizes the panel; here it is inside the real
    //    `EditorPage` tree, so its own `useEffect` writes the new size through
    //    `viewState` exactly as the writer's drag would.
    const separator = container.querySelector<HTMLElement>('[role="separator"]')
    expect(separator).toBeTruthy()
    const before = separator!.getAttribute('aria-valuenow')
    act(() => {
      separator!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
    })
    expect(separator!.getAttribute('aria-valuenow')).not.toBe(before)

    // 8. A project export's ASSEMBLY (the bundle `ktbArchive.ts` builds — never the
    //    Save dialog, which is a command-availability question for T1-10, not this
    //    door's). `exportProjectToKtb` no longer defaults any store read to the real
    //    modules (main-session review of this unit) — its `store` option is this
    //    same memory door, so the bundle can only be built from what is already in
    //    it, and the spies below must stay exactly as silent as they were before.
    const activeProject = harness.studio().activeProject
    expect(activeProject).toBeTruthy()
    const bundle = await exportProjectToKtb(storage.documents, {
      now: '2026-09-23T00:00:00.000Z',
      appVersion: KATIB_APP_VERSION,
      project: activeProject!,
      visibleDocument: harness.studio().activeDocument,
      store: storage,
    })
    expect(bundle.documents.some((doc) => doc.id === openedId)).toBe(true)
    expect(bundle.cuts?.[openedId!]?.length).toBe(1)
    expect(bundle.takes?.[openedId!]?.takes.length).toBe(1)

    // ---- Nothing above ever reached real storage. ----
    expect(indexedDbOpen).not.toHaveBeenCalled()
    expect(persistentStoragePersist).not.toHaveBeenCalled()
    expect(localStorageSpy).not.toHaveBeenCalled()
    expect(sessionStorageSpy).not.toHaveBeenCalled()
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)

    // ---- The memory door held every bit of it, for the length of the tab. ----
    const saved = await storage.documents.get(openedId!)
    expect(saved?.sections.some((s) => s.body === 'held in the tab, never on disk')).toBe(true)
    expect((await storage.projects.list()).length).toBeGreaterThan(0)
    expect(storage.preferences.read().theme).toBe(nextTheme)
  })
})
