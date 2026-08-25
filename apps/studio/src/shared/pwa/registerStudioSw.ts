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

export function registerStudioSw(handlers: RegisterStudioSwHandlers): void {
  const updateSW = registerSW({
    onNeedRefresh: () => handlers.onNeedRefresh(() => void updateSW(true)),
    onRegisterError: (error) => handlers.onRegisterError(error),
  })
}
