import { AppShell } from './AppShell'

/**
 * The app root. Everything the writer sees sits inside the shell — the always-present
 * menu bar plus whichever screen is showing (your library vs. an open document).
 * Non-modal (ADR 0003): the shell chooses a SCREEN, it never gates a capability. Real
 * routing with URLs can come later; state-based switching keeps the skeleton boring.
 *
 * `AppShell` provides its own account state (S-4, `AccountProvider`) — see its own
 * header for why the wrap sits there rather than here: every existing test that
 * renders `<AppShell />` directly keeps working unchanged.
 */
export function App() {
  return <AppShell />
}
