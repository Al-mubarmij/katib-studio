/**
 * The canvas's full plugin stack — the studio chrome ("@" menu, find highlights, the
 * Focus lens, the section tool rows) laid on top of the shared structural-safety rules.
 *
 * The refusals and the history moved to `@/shared/canvas/keymap` by
 * T1-3b (ADR 0235): they have no dependency on `atMenuPlugin`/`chromePlugin`. Every name
 * this file used to export directly is re-exported below, so nothing else in this folder
 * or its tests changed.
 */
import { Plugin } from 'prosemirror-state'
import { leaveUnanswered } from '@/shared/answeredKeys'
import { baseCanvasPlugins } from '@/shared/canvas/keymap'
import { atMenuPlugin, type AtMenuBox } from './atTrigger'
import { chromePlugin, type ChromeBox } from './chrome'
import { headingLinePlugin, lineDirectionPlugin } from './headingLine'
import { passageLanguagePlugin } from './passageLanguage'
import { titleOffPagePlugin } from './titleOffPage'

export * from '@/shared/canvas/keymap'

/**
 * AN ESCAPE NOTHING ON THE PAGE ANSWERED. ProseMirror prevents the default of every Escape
 * pressed in the writing, answered or not, so the page's own listeners could not tell the
 * "@" menu closing from nothing at all happening, and never heard the key (C-4 round 5). The
 * last plugin of the stack sees only an Escape that no prop above it answered, and marks it
 * unanswered for them (`shared/answeredKeys.ts`). A shared project's page lays its markers,
 * carets and collab plugins after this one; none of them takes a key.
 */
export const escapeLeftUnanswered = new Plugin({
  props: {
    handleKeyDown: (_view, event) => {
      if (event.key === 'Escape') leaveUnanswered(event)
      return false
    },
  },
})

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
    // Each passage's `lang`, drawn and never stored (ADR 0240 §5). Here, not in the
    // chrome, because it is about the writing rather than over it, and a shared
    // project's page gets it through the same list.
    passageLanguagePlugin(),
    // Each heading's line in its title's direction, with its tool row, and the way a line with
    // no letters runs (ADR 0242 §1 to §3), for the same reason and on the same list.
    lineDirectionPlugin(),
    headingLinePlugin(),
    // The document's name is not a line of the page, and the caret never rests in it (the
    // owner's ruling, 2026-09-26; `titleOffPage.ts`).
    titleOffPagePlugin(),
    ...baseCanvasPlugins(),
    // LAST, deliberately: it must see only the keys every plugin above left alone.
    escapeLeftUnanswered,
  ]
}
