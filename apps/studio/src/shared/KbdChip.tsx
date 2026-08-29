/**
 * THE KEYBOARD-SHORTCUT CHIP — one home (ADR 0034 addendum 3, ADR 0046).
 *
 * A shortcut like ⌘K is not prose: no type role in `type.css` fits it, and Help
 * shipped every one of its shortcuts bare inside sentences, with nothing to set the
 * combination apart from the words around it. The remedy is the universal `<kbd>`
 * convention — monospace glyphs in a small bordered box.
 *
 * Precedent: research/help-viewer-typography.md — GitHub, MDN and Stack Overflow all
 * render inline shortcuts as `<kbd>` chips, and the studio's own Preferences window
 * already sets its shortcut-table keys in `var(--w-font-mono)` (`.pw-keys-key`,
 * shared/studioWindow.css). This chip draws from that same mono token; the table
 * keeps its own column form (a table column is not an inline chip — GitHub splits
 * the two the same way). `patterns.test.ts` names this file the one home of the
 * `w-kbd` class; the styles live beside the other studio-window text in
 * shared/studioWindow.css.
 *
 * `withKbdChips` is a render-time wrap in the exact shape of `withPathSeparators`
 * (ADR 0147): the visible text is IDENTICAL to the input — only the shortcut runs
 * gain the chip. It composes after `withPathSeparators` by walking any nodes it is
 * given and transforming only the plain strings.
 */
import { Fragment, type ReactNode } from 'react'

/** A modifier run (⌘ ⌥ ⌃ ⇧, in any combination) followed by its one key character. */
const SHORTCUT = /([⌘⌥⌃⇧]+\S)/gu

/** One rendered shortcut chip. */
export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="w-kbd">{children}</kbd>
}

/**
 * Wrap every ⌘/⌥/⌃/⇧-prefixed shortcut in a string — or anywhere in an
 * already-transformed node list (what `withPathSeparators` returns) — as a chip.
 * Strings with no shortcut, and every non-string node, pass through untouched.
 */
export function withKbdChips(input: ReactNode): ReactNode {
  // Array.isArray narrows ReactNode to any[]; the cast restates what the guard proved.
  const nodes: ReactNode[] = Array.isArray(input) ? (input as ReactNode[]) : [input]
  return nodes.map((node, outer) => {
    if (typeof node !== 'string') return <Fragment key={outer}>{node}</Fragment>
    const parts = node.split(SHORTCUT)
    if (parts.length === 1) return <Fragment key={outer}>{node}</Fragment>
    return (
      <Fragment key={outer}>
        {/* With one capture group, String.split puts every match at an odd index —
            parity is the whole test (a stateful .test() on a /g/ regex would lie). */}
        {parts.map((part, inner) =>
          inner % 2 === 1 ? (
            <Kbd key={inner}>{part}</Kbd>
          ) : (
            <Fragment key={inner}>{part}</Fragment>
          ),
        )}
      </Fragment>
    )
  })
}
