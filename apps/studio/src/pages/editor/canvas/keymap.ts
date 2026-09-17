/**
 * The canvas's full plugin stack — the studio chrome ("@" menu, find highlights, the
 * Focus lens, the section tool rows) laid on top of the shared structural-safety rules.
 *
 * The refusals, the history and the placeholder moved to `@/shared/canvas/keymap` by
 * T1-3b (ADR 0235): they have no dependency on `atMenuPlugin`/`chromePlugin`, so the
 * guest's own page (`features/cowriting/react/GuestPage.tsx`) can run the exact same
 * keyboard rules through `baseCanvasPlugins()` there without a `features/` file
 * importing `pages/` (FSD, ADR 0002). Every name this file used to export directly is
 * re-exported below, so nothing else in this folder or its tests changed.
 */
import { type Plugin } from 'prosemirror-state'
import { baseCanvasPlugins } from '@/shared/canvas/keymap'
import { atMenuPlugin, type AtMenuBox } from './atTrigger'
import { chromePlugin, type ChromeBox } from './chrome'

export * from '@/shared/canvas/keymap'

/**
 * The canvas's plugin stack, freshly built each time a page is (re)mounted so a new
 * document never inherits the last one's undo history.
 *
 * `chrome` is the studio's live box of "what to draw over the page" — find highlights,
 * the Focus lens, the per-section tool rows (see chrome.ts). It is optional so the
 * keyboard rules can still be tested on their own, with nothing drawn.
 */
export function canvasPlugins(chrome?: ChromeBox, atMenu?: AtMenuBox): Plugin[] {
  return [
    // FIRST, deliberately: while the "@" menu is open it owns ArrowUp/ArrowDown/Enter/
    // Escape, and every one of those keys already means something else in this canvas
    // (walk into the body, refuse a split). `someProp` asks the plugins in order, so the
    // menu answers before the keymaps below get the chance (ADR 0145).
    atMenuPlugin(atMenu),
    ...(chrome ? [chromePlugin(chrome)] : []),
    ...baseCanvasPlugins(),
  ]
}
