/**
 * What tabs the Shelf has — the fact by itself, so a saved layout can be checked without
 * loading the Shelf (ADR 0188).
 *
 * The tab id and its guard used to live in `Shelf.tsx`. `EditorPage` needs the guard the
 * moment it reads a stored layout, which is long before a writer presses ⌘J, and that one
 * import pinned the Shelf — the findings list, the timeline lanes and the writing checks
 * behind them — into the editor's own chunk. The list is two strings; the panel is not.
 *
 * The tab budget is still TWO (ADR 0013); this file is where that budget is written down.
 */
import { type TabSpec } from './TabStrip'

export type ShelfTab = 'findings' | 'rhythm'

export const SHELF_TABS: TabSpec<ShelfTab>[] = [
  { id: 'findings', label: 'Findings' },
  { id: 'rhythm', label: 'Rhythm' },
]

/** Is this a tab the shelf actually has? Guards what comes back out of a saved layout. */
export function isShelfTab(value: unknown): value is ShelfTab {
  return typeof value === 'string' && SHELF_TABS.some((t) => t.id === value)
}
