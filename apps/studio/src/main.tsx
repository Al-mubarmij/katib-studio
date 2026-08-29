import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted webfonts, then design tokens + bidi helpers, then the app stylesheet.
import '@katib/ui/fonts.css'
import '@katib/ui/base.css'
import './app/styles.css'
import { App } from './app/App'
import { SmallScreenGate } from './app/SmallScreenGate'
import { StudioErrorBoundary, markPreloadError } from './app/StudioErrorBoundary'
import { StudioProvider } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createRepository } from '@/shared/persistence'
import { registerPreloadErrorRecovery } from '@/shared/pwa/registerStudioSw'

// The injected storage adapter (ADR 0011 — storage is behind a port): IndexedDB when
// available, else the localStorage fallback. Selected once here; the app never knows
// which is in use.
const repository = createRepository()

// ADR 0130 — when a lazy chunk fails to load (a redeploy replaced the hashed
// filenames under this still-open tab), Vite fires `vite:preloadError` and React's
// lazy then throws to the boundary below. Registered HERE, outside every provider,
// because the surface that reports it is the boundary's own fallback — the notice
// slot is unmounted by that very crash (proved live; see StudioErrorBoundary.tsx).
registerPreloadErrorRecovery(markPreloadError)

const root = document.getElementById('root')
if (!root) throw new Error('#root missing from index.html')

createRoot(root).render(
  // The one top-level error boundary (ADR 0128) sits OUTSIDE every provider, including
  // StrictMode — the fallback must not depend on a provider that may itself be the
  // thing that crashed. See StudioErrorBoundary.tsx's own header for the precedent.
  <StudioErrorBoundary>
    <StrictMode>
      {/* Preferences sit ABOVE the work (N6): they are true of the writer, not of any
          document, and they must apply in the library as well as in the editor. */}
      <PreferencesProvider>
        <StudioProvider repository={repository}>
          {/* The deployment's phone wall (ADR 0150) — inert unless the build set
              VITE_SMALL_SCREEN_GATE=1, so dev/tests/e2e always render the app. */}
          <SmallScreenGate>
            <App />
          </SmallScreenGate>
        </StudioProvider>
      </PreferencesProvider>
    </StrictMode>
  </StudioErrorBoundary>,
)
