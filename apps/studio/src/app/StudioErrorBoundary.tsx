import { Component, type ErrorInfo, type ReactNode } from 'react'

/**
 * THE STUDIO'S ONE TOP-LEVEL ERROR BOUNDARY (ADR 0128).
 *
 * Precedent: a hand-rolled class component (`static getDerivedStateFromError` +
 * `componentDidCatch`) is the convergent real choice of BOTH Excalidraw's
 * `TopErrorBoundary.tsx` and tldraw's `RefreshErrorBoundary` — neither reaches for the
 * maintained `react-error-boundary` package, because both wanted bespoke fallback UI a
 * generic `FallbackComponent` prop buys nothing over. The fallback's shape (a reload
 * action + one honest, factual sentence, no data dump, no error-reporting integration)
 * transcribes Excalidraw's `TopErrorBoundary` fallback, the closer real precedent for a
 * local-first browser-storage app (tldraw's own dotcom client is server-synced, so its
 * simpler fallback is not fully transferable). See
 * ../research/error-boundaries-and-recovery-ui.md §1-§3.
 *
 * PLACEMENT (`main.tsx`) is OUTSIDE every provider — `PreferencesProvider` AND
 * `StudioProvider` — matching both real precedents' own literal placement (outside even
 * their auth/config providers). The fallback must not depend on a provider that may
 * itself be the thing that crashed, so it reads no context at all: its chrome is
 * hardcoded LTR-safe (the studio's default, `index.html`'s own `dir="ltr"`), and its
 * text and colours come from `--w-*` tokens loaded globally in `base.css`/`type.css`,
 * which work with no provider.
 *
 * `console.error` is the studio's own already-established "log it, don't make it the
 * writer's problem" precedent for a failure with nowhere else to report to — this studio
 * has no Sentry or other error-reporting service — the same posture
 * `StudioProvider.tsx`'s service-worker-registration-failure handling already takes.
 *
 * NOT copied from Excalidraw, and named here so nothing is lost by omission (ADR 0008):
 * the "clear local data and reload" escape hatch (a multi-project library is not a
 * single-scene whiteboard — recorded as an open owner question, OPEN-QUESTIONS.md §A),
 * the raw-`localStorage`-dump `<textarea>`, and the Sentry/GitHub-issue integration
 * (this studio has neither a reporting service nor a public issue tracker for writers).
 *
 * Async failures (a rejected save, a failed export) are NOT this boundary's job and
 * never reach it — only a render-time throw is. The studio's own `errorNotice()`/
 * `Notice` toast (`features/session/notice.ts`) already covers those, at 20+ sites.
 */

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class StudioErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Studio crashed', error, errorInfo.componentStack)
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return <StudioCrashFallback onReload={() => window.location.reload()} />
    }
    return this.props.children
  }
}

/**
 * The fallback screen. One heading, one honest sentence, one action — nothing else.
 *
 * The sentence is true under ADR 0011's durable-save contract, verified against the
 * real save path before it was written, not assumed: an explicit Save writes straight
 * through to the durable store (`indexeddbRepo.ts`/`localStorageRepo.ts`), which
 * reloading reads back unchanged; and any typing since the last Save has its own,
 * separate safety net (`crashBackup.ts`'s per-edit write), which the editor already
 * offers to restore on the next load rather than losing silently (`EditorPage.tsx`'s
 * "Unsaved changes from a previous session were found… Restore" banner) — so promising
 * ONLY "your last save is safe" would undersell what is actually true, and promising a
 * silent, automatic recovery of unsaved text would oversell it. This sentence says
 * exactly what happens next.
 */
function StudioCrashFallback({ onReload }: { onReload: () => void }): ReactNode {
  return (
    <div className="studio-crash">
      <div className="studio-crash__panel">
        <h1 className="w-page-title">Something went wrong</h1>
        <p className="w-note w-note--loud">
          Your last save is safe on this device. Reload the page — if you had typed
          anything since, the studio will offer to bring it back.
        </p>
        <button
          type="button"
          className="studio-crash__reload"
          onClick={onReload}
        >
          Reload
        </button>
      </div>
    </div>
  )
}
