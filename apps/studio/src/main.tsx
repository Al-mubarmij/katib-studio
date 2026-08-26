import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted webfonts, then design tokens + bidi helpers, then the app stylesheet.
import '@katib/ui/fonts.css'
import '@katib/ui/base.css'
import './app/styles.css'
import { App } from './app/App'
import { StudioErrorBoundary } from './app/StudioErrorBoundary'
import { StudioProvider } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createRepository } from '@/shared/persistence'

// The injected storage adapter (ADR 0011 — storage is behind a port): IndexedDB when
// available, else the localStorage fallback. Selected once here; the app never knows
// which is in use.
const repository = createRepository()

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
          <App />
        </StudioProvider>
      </PreferencesProvider>
    </StrictMode>
  </StudioErrorBoundary>,
)
