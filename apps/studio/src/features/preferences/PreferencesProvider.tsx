/**
 * The preferences PROVIDER — one owner for the writer's own settings (N6, ADR 0034).
 *
 * It sits above both screens, because a preference is true in the library as well as in
 * the editor: a writer must be able to switch to the ink theme, or say how fast they
 * speak, without first opening a project. That is also why it wraps `StudioProvider`
 * rather than living inside it — preferences are about the person, and `StudioProvider`
 * is about the work.
 *
 * It does exactly three things: hold the record, persist it, and put the resolved theme
 * on the root element. Everything else reads it.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { type PaceDefaults } from '@katib/core'
import { DEFAULT_PREFERENCES, paceOf, resolveTheme, type StudioPreferences } from './preferences'
import { type StudioStorage } from '@/shared/persistence/studioStorage'

interface PreferencesApi {
  preferences: StudioPreferences
  /** The paces alone, in the shape core takes — the value every clock is handed. */
  pace: PaceDefaults
  /** Change one or more settings. Merged, persisted, and applied immediately. */
  setPreferences: (patch: Partial<StudioPreferences>) => void
  /** Put every setting back to the studio's own defaults. */
  resetPreferences: () => void
  /**
   * THE ARABIC CAUTION'S REAL ROUTE (ADR 0042 §2) — true right after something asked to
   * reveal and focus the Speaking pace field: the caution's own "set your own pace"
   * control, wherever it renders. `PreferencesWindow` is the one consumer; it opens
   * itself, focuses the field, and clears the request — the same reveal-and-focus shape
   * the canvas's role marker already uses to reach the Inspector's Role select. Living
   * here (not in a page) is what lets a control buried under the Inspector, Packaging or
   * the Teleprompter reach a window it has no other way to open (ADR 0002 — a page may
   * not import another page).
   */
  paceFocusRequested: boolean
  requestPaceFocus: () => void
  clearPaceFocusRequest: () => void
}

const PreferencesContext = createContext<PreferencesApi | null>(null)

/** Does the OS ask for a dark interface right now? False anywhere without the query. */
function prefersDarkNow(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function PreferencesProvider({
  storage,
  children,
}: {
  /** The one storage door (T1-8, ADR 0235 §4) — handed in the way `repository` used
   *  to be, since this provider sits above `StudioProvider` and cannot read it from
   *  `useStudioStorage()`'s context (that context is provided beside both, not above
   *  either — see `main.tsx`). */
  storage: StudioStorage
  children: ReactNode
}) {
  const [preferences, setState] = useState<StudioPreferences>(() => storage.preferences.read())
  const [prefersDark, setPrefersDark] = useState(prefersDarkNow)

  // A preference set in another tab of this browser is this tab's too, at once, as a theme
  // chosen in one window of a desktop app is every window's (`storeChanges.ts`). This tab's own
  // choices are already here.
  useEffect(
    () =>
      storage.changes.watch((change, elsewhere) => {
        if (elsewhere && change.store === 'preferences') setState(storage.preferences.read())
      }),
    [storage],
  )

  // "Follow the system" has to keep following it. Without this the choice would be
  // sampled once at start-up and then be wrong for the rest of the session, which is
  // the difference between following a preference and copying it.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  // The root element carries a REAL theme name at all times, never `auto` — see the
  // `ThemeChoice` comment for why the token file's own auto block is not used.
  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.setAttribute(
      'data-theme',
      resolveTheme(preferences.theme, prefersDark),
    )
  }, [preferences.theme, prefersDark])

  const setPreferences = useCallback(
    (patch: Partial<StudioPreferences>) => {
      setState((current) => {
        const next = { ...current, ...patch }
        storage.preferences.write(next)
        return next
      })
    },
    [storage],
  )

  const resetPreferences = useCallback(() => {
    const next = { ...DEFAULT_PREFERENCES }
    storage.preferences.write(next)
    setState(next)
  }, [storage])

  const [paceFocusRequested, setPaceFocusRequested] = useState(false)
  const requestPaceFocus = useCallback(() => setPaceFocusRequested(true), [])
  const clearPaceFocusRequest = useCallback(() => setPaceFocusRequested(false), [])

  const value = useMemo<PreferencesApi>(
    () => ({
      preferences,
      pace: paceOf(preferences),
      setPreferences,
      resetPreferences,
      paceFocusRequested,
      requestPaceFocus,
      clearPaceFocusRequest,
    }),
    [
      preferences,
      setPreferences,
      resetPreferences,
      paceFocusRequested,
      requestPaceFocus,
      clearPaceFocusRequest,
    ],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

/**
 * The answer outside a provider. A module CONSTANT, not a fresh object per call: it is
 * handed straight to `useMemo` dependency lists, and a new identity every render would
 * make every one of them recompute forever.
 */
const NO_PROVIDER: PreferencesApi = {
  preferences: DEFAULT_PREFERENCES,
  pace: {},
  setPreferences: () => {},
  resetPreferences: () => {},
  paceFocusRequested: false,
  requestPaceFocus: () => {},
  clearPaceFocusRequest: () => {},
}

/**
 * Read the writer's settings. Falls back to the shipped defaults OUTSIDE a provider
 * rather than throwing: a unit test that mounts one panel on its own must not have to
 * know that the studio has preferences, and every default here is the behaviour that
 * shipped before this file existed.
 */
export function usePreferences(): PreferencesApi {
  return useContext(PreferencesContext) ?? NO_PROVIDER
}
