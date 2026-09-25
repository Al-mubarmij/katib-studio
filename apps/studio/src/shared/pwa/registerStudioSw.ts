/**
 * registerStudioSw — the ONE place this codebase imports `virtual:pwa-register`
 * (ADR 0113). vite-plugin-pwa's client entry is a VIRTUAL module: it does not exist
 * as a real file, only as something Vite's dev/build pipeline resolves. Isolating
 * the import here — one concern per file, the same convention
 * `shared/persistence/storagePersistence.ts` and `crashBackup.ts` already use —
 * means nothing else in the app needs to know the virtual specifier exists, and a
 * caller's test can mock this one small file instead of a virtual module id.
 *
 * The plugin is configured `registerType: 'prompt'` (`vite.config.ts`), so the
 * generated service worker never activates a waiting update on its own — it calls
 * `onNeedRefresh` and waits for something else to decide. This module only bridges
 * that callback shape to a plain function the caller can hand to its own notice.
 *
 * G-1 (ADR 0240 §1): it also keeps the registration the plugin hands back
 * (`onRegisteredSW`, the plugin's hook for it) so the studio can ask for the new app at
 * once (`checkForAppUpdate`) when the server says this one is too old (a shared
 * project's socket closed with 4426). What it finds reaches the writer the one way a new
 * version ever does: `onNeedRefresh` and its notice.
 */
import { registerSW } from 'virtual:pwa-register'

export interface RegisterStudioSwHandlers {
  /**
   * A new service worker has installed and is waiting to take over. Call `update()`
   * to activate it and reload — but only from the writer's own action (a notice's
   * button), never automatically: ADR 0003/ADR 0011 both hold that nothing may
   * silently replace what the writer is looking at.
   */
  onNeedRefresh: (update: () => void) => void
  /**
   * Registration itself failed (an unsupported browser, a blocked service worker,
   * an offline first load, …). The studio works with no service worker at all, so
   * this is a console-only signal — never a writer-facing error.
   */
  onRegisterError: (error: unknown) => void
}

/** The service worker's registration, once the plugin has made it; none before, or with no
 *  service worker at all. */
let registration: ServiceWorkerRegistration | undefined

export function registerStudioSw(handlers: RegisterStudioSwHandlers): void {
  const updateSW = registerSW({
    onNeedRefresh: () => handlers.onNeedRefresh(() => void updateSW(true)),
    onRegisteredSW: (_swUrl, registered) => {
      registration = registered
    },
    onRegisterError: (error) => handlers.onRegisterError(error),
  })
}

/**
 * Asks the server for the app's service worker now, rather than when the browser next
 * does (`ServiceWorkerRegistration.update()`: it fetches the worker's script and installs
 * it when it is not byte-for-byte the same; `/sw.js` is served `max-age=0`, so the fetch
 * always reaches the server). A new one found calls `onNeedRefresh`. With no registration
 * it does nothing, and a check that fails is let go: the next one tries again.
 */
export function checkForAppUpdate(): void {
  void registration?.update().catch(() => {})
}

/**
 * registerPreloadErrorRecovery — Vite's own documented `vite:preloadError` window
 * event (vite.dev/guide/build, live since Vite 4.4, current in the pinned Vite 6):
 * fired when a dynamic `import()` of a hashed chunk fails. The real way that happens
 * in this app (ADR 0130): a redeploy replaced the content-hashed filenames while a
 * tab from the previous deploy was still open, so its first lazy navigation asks for
 * a chunk that no longer exists. (An INSTALLED client is largely immune — the service
 * worker precached every chunk of its own deploy — so this mostly protects the plain
 * browser-tab writer.)
 *
 * Deliberately NOT Vite's docs example (an unconditional `window.location.reload()`):
 * ADR 0003/ADR 0011 — nothing may silently replace what the writer is looking at, so
 * the caller surfaces a sticky notice offering the reload as the writer's own click,
 * the exact posture `onNeedRefresh` above already takes for the SW update case.
 * `event.preventDefault()` is not called: the console error alongside is useful
 * signal, not noise. Lives in this file because it is the same concern family — the
 * deployed bundle's own lifecycle — one file, one seam (ADR 0113's convention).
 */
export function registerPreloadErrorRecovery(onPreloadError: () => void): void {
  window.addEventListener('vite:preloadError', () => onPreloadError())
}
