import { Component, type ErrorInfo, type ReactNode } from 'react'
import { currentWindowClass } from '@/shared/useCompactShell'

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

/**
 * A failed lazy-chunk load (ADR 0130). When a `React.lazy` dynamic import fails —
 * in practice: a redeploy replaced the content-hashed chunk filenames while this tab,
 * loaded from the previous deploy, was still open — Vite fires `vite:preloadError`
 * on `window`, and React's lazy then THROWS to the nearest error boundary, which is
 * this one. That throw unmounts the whole provider tree, so the failure CANNOT be
 * surfaced through the studio's notice slot — the toast's own renderer is gone by
 * the time anyone would read it (proved live against the built bundle, 2026-08-26:
 * the chunk file removed under a running tab; the spec'd notice never appeared, this
 * screen did). So the EXPLANATION lives here instead: `main.tsx` wires the event to
 * `markPreloadError()`, and a crash that follows one within a few seconds shows the
 * sentence that says what actually happened. The window keeps a timestamp, not a
 * boolean, so a stale flag from a transient event cannot mislabel some unrelated
 * crash minutes later.
 */
let preloadErrorAt = 0
export function markPreloadError(): void {
  preloadErrorAt = Date.now()
}
const crashFollowsPreloadError = (): boolean => Date.now() - preloadErrorAt < 10_000

/**
 * Where the work is kept (ACCT-5; ADR 0248 point 6), told by the shell as someone signs in or
 * out (`AppShell.tsx`) and kept here as `markPreloadError`'s timestamp is, since this screen
 * reads no provider. It decides the one sentence below.
 */
let workIsOnTheAccount = false
export function markWorkOnTheAccount(on: boolean): void {
  workIsOnTheAccount = on
}

/**
 * The one sentence, true of where the work is kept:
 *  - signed in, a project saves as it changes and no backup waits to be offered (ADR 0248
 *    point 7), so "your last save" and the offer to bring typing back would both be untrue;
 *  - on a signed-out phone the studio takes the backup in itself as the document opens (the
 *    phone design's Part 9), so nothing is offered there either;
 *  - on a signed-out desk an explicit Save writes through to the durable store, and typing
 *    since then has the crash backup, which the editor offers back on the next load.
 */
function whatIsSafe(): string {
  if (workIsOnTheAccount) return 'The projects on your account are saved as they change. Reload the page.'
  if (currentWindowClass() === 'compact') return 'Your last save is safe on this device. Reload the page.'
  return 'Your last save is safe on this device. Reload the page — if you had typed anything since, the studio will offer to bring it back.'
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
      return (
        <StudioCrashFallback
          preloadFailure={crashFollowsPreloadError()}
          onReload={() => window.location.reload()}
        />
      )
    }
    return this.props.children
  }
}

/**
 * The fallback screen. One heading, one honest sentence, one action — nothing else.
 *
 * The sentence is `whatIsSafe`'s, true of where the work is kept. On a signed-out desk it rests
 * on ADR 0011's durable save, checked against the real save path: Save writes through to the
 * durable store (`indexeddbRepo.ts`), and typing since then has `crashBackup.ts`'s copy, which
 * the editor offers back on the next load (`EditorPage.tsx`).
 */
function StudioCrashFallback({
  preloadFailure,
  onReload,
}: {
  /** The crash followed a `vite:preloadError` — name the real cause, not "something". */
  preloadFailure: boolean
  onReload: () => void
}): ReactNode {
  return (
    <div className="studio-crash">
      <div className="studio-crash__panel">
        <h1 className="w-page-title">
          {preloadFailure ? 'Part of the studio could not load' : 'Something went wrong'}
        </h1>
        {preloadFailure && (
          <p className="w-note w-note--loud">
            The studio may have been updated since this page opened.
          </p>
        )}
        <p className="w-note w-note--loud">{whatIsSafe()}</p>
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
