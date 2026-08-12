import { AppShell } from './AppShell'

/**
 * The app root. Everything the writer sees sits inside the shell — the always-present
 * menu bar plus whichever screen is showing (your library vs. an open document).
 * Non-modal (ADR 0003): the shell chooses a SCREEN, it never gates a capability. Real
 * routing with URLs can come later; state-based switching keeps the skeleton boring.
 */
export function App() {
  return <AppShell />
}
