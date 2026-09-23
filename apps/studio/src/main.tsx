import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted webfonts, then design tokens + bidi helpers, then the app stylesheet.
import '@katib/ui/fonts.css'
import '@katib/ui/base.css'
import './app/styles.css'
import { parseLiveLink } from '@katib/core/liveSession'
import { App } from './app/App'
import { SmallScreenGate } from './app/SmallScreenGate'
import { StudioErrorBoundary, markPreloadError } from './app/StudioErrorBoundary'
import { StudioProvider } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage, StudioStorageContext } from '@/shared/persistence/studioStorage'
import { withSharedProjects } from '@/features/sharing/sharedProjectsDoor'
import { registerPreloadErrorRecovery } from '@/shared/pwa/registerStudioSw'

// ADR 0130 — when a lazy chunk fails to load (a redeploy replaced the hashed
// filenames under this still-open tab), Vite fires `vite:preloadError` and React's
// lazy then throws to the boundary below. Registered HERE, outside every provider,
// because the surface that reports it is the boundary's own fallback — the notice
// slot is unmounted by that very crash (proved live; see StudioErrorBoundary.tsx).
registerPreloadErrorRecovery(markPreloadError)

const root = document.getElementById('root')
if (!root) throw new Error('#root missing from index.html')

// T1-3b (ADR 0235): a co-writing link (`?together=<sessionId>#<key>`) is read here,
// before the writer's own repository or any provider exists — a guest must never touch
// the writer's own library (isolation by construction; see
// `features/cowriting/react/GuestApp.tsx` and `guestIsolation.test.ts`). Everything else
// in this file, and every existing app test, is unchanged for a non-link URL.
const liveLink = parseLiveLink(window.location.href)

if (liveLink) {
  const GuestApp = lazy(() =>
    import('./features/cowriting/react/GuestApp').then((m) => ({ default: m.GuestApp })),
  )
  createRoot(root).render(
    // Same top-level boundary and phone wall as the writer's own boot — neither reads a
    // provider, so both apply unchanged with no `StudioProvider`/`PreferencesProvider`
    // mounted at all.
    <StudioErrorBoundary>
      <StrictMode>
        <SmallScreenGate>
          <Suspense fallback={null}>
            <GuestApp sessionId={liveLink.sessionId} keyBytes={liveLink.keyBytes} />
          </Suspense>
        </SmallScreenGate>
      </StrictMode>
    </StudioErrorBoundary>,
  )
} else {
  // The one storage door (T1-8, ADR 0235 §4/§5): every store the studio touches —
  // documents and projects (ADR 0011's port), and now takes/cuts/versions/saved lines/
  // trash/the crash backup/the backup folder/`navigator.storage`/preferences/the
  // writer's own view state — behind one interface. The writer's door wires today's
  // real modules, unchanged (IndexedDB-or-localStorage, chosen the same way it always
  // was). Never created for a guest — see above; a guest's browser is never handed a
  // channel to the writer's own library (isolation by construction).
  //
  // A door per project (S-6a, ADR 0236 §4): a project open through the studio's server gets
  // its own door, routed to by id around the writer's, and loaded only when a shared project
  // is first opened. Until then every call is the writer's own door's, unchanged.
  const storage = withSharedProjects(createBrowserStorage(), (own, emit) =>
    import('@/pages/share/sharedManuscript').then(({ createDoor }) => createDoor(own, emit)),
  )

  createRoot(root).render(
    // The one top-level error boundary (ADR 0128) sits OUTSIDE every provider, including
    // StrictMode — the fallback must not depend on a provider that may itself be the
    // thing that crashed. See StudioErrorBoundary.tsx's own header for the precedent.
    <StudioErrorBoundary>
      <StrictMode>
        {/* The door, for every component below the top-level providers
            (`useStudioStorage()`) — provided beside them, the way this tree has always
            put a concern's provider next to the components that need it. */}
        <StudioStorageContext.Provider value={storage}>
          {/* Preferences sit ABOVE the work (N6): they are true of the writer, not of any
              document, and they must apply in the library as well as in the editor. */}
          <PreferencesProvider storage={storage}>
            <StudioProvider storage={storage}>
              {/* The deployment's phone wall (ADR 0150) — inert unless the build set
                  VITE_SMALL_SCREEN_GATE=1, so dev/tests/e2e always render the app. */}
              <SmallScreenGate>
                <App />
              </SmallScreenGate>
            </StudioProvider>
          </PreferencesProvider>
        </StudioStorageContext.Provider>
      </StrictMode>
    </StudioErrorBoundary>,
  )
}
