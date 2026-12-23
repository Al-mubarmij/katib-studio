/**
 * The Outline's columns and the one layout the writer gives them (ADR 0250).
 *
 * Data, not markup: the View menu's Outline columns rows (`commands.ts`), the page that
 * keeps the layout (`EditorPage`) and the table that draws it (`OutlineView`) read this
 * one list, so a column's name and its place in the default order are written once.
 *
 * Title is always shown and always first, as Scrivener's Title column is the one it will
 * not hide and Final Draft's Order column is the one it will not move. The other columns
 * are the facts Skim and Coverage showed (Opening line, Words, Source), on by default, and
 * three the Inspector already shows (Runtime, Your read, Keywords), off until the writer ticks
 * them; a kept rehearsal ticks Your read (ADR 0257 VD-8).
 *
 * The layout is one studio-wide preference, kept where the dock widths are kept (the
 * editor's `viewState`), so it outlives a reload and is the same in every project.
 *
 * This module is what the studio loads at the start, for the View menu's ticks; moving and
 * sizing a column, which only the open Outline does, is `outlineArrange.ts`, fetched with it.
 */
import { type MenuBarAction } from './MenuBar'

export type OutlineColumnId = 'title' | 'opening' | 'words' | 'runtime' | 'read' | 'source' | 'keywords'

/** A column header's sort: ascending, descending, or none (Scrivener's three clicks). */
export interface OutlineSort {
  column: OutlineColumnId
  direction: 'ascending' | 'descending'
}

/**
 * What the page hands the Outline besides the sections: the layout and its setter, the
 * session's sort, the length figure the status bar shows, and where a header's right-click
 * goes (the page owns the menu, as it owns every menu).
 */
export interface OutlineSettings {
  layout: OutlineLayout
  onLayoutChange: (next: OutlineLayout) => void
  sort: OutlineSort | null
  onSortChange: (next: OutlineSort | null) => void
  /** The length figure, the format's own unit first (`formatLengthFigure`, `@katib/core`). */
  length: string
  /** A header's right-click, with the Move column left and right rows for that column. */
  onColumnMenu: (column: OutlineColumnId, at: { x: number; y: number }, moves: readonly MenuBarAction[]) => void
}

export interface OutlineColumn {
  id: OutlineColumnId
  label: string
  /** Shown where the writer has not chosen. */
  shown: boolean
  /** Its width in CSS pixels until the writer drags its divider. The Opening line's is used
   *  only while it is hidden: shown, it takes the rest of the row. */
  width: number
  /** Only a spoken format has it. */
  spoken?: true
}

/**
 * Every column in its default order. The widths leave the Opening line, which takes the rest
 * of the row, about 240 pixels in a 1280-wide window with both docks open.
 */
export const OUTLINE_COLUMNS: readonly OutlineColumn[] = [
  { id: 'title', label: 'Title', shown: true, width: 176 },
  { id: 'opening', label: 'Opening line', shown: true, width: 320 },
  { id: 'words', label: 'Words', shown: true, width: 72 },
  { id: 'runtime', label: 'Runtime', shown: false, width: 88, spoken: true },
  { id: 'read', label: 'Your read', shown: false, width: 136, spoken: true },
  { id: 'source', label: 'Source', shown: true, width: 176 },
  { id: 'keywords', label: 'Keywords', shown: false, width: 176 },
]

/** The narrowest and widest a divider takes a column. */
export const OUTLINE_WIDTH_MIN = 64
export const OUTLINE_WIDTH_MAX = 720

export interface OutlineLayout {
  /** Every column, in the order the table draws them; Title first. */
  order: OutlineColumnId[]
  /** The ticked columns; Title always among them. */
  shown: OutlineColumnId[]
  widths: Record<OutlineColumnId, number>
}

export const OUTLINE_LAYOUT_KEY = 'katib.editor.outlineColumns'

const isColumn = (value: unknown): value is OutlineColumnId => OUTLINE_COLUMNS.some((column) => column.id === value)
export const clampWidth = (n: number) => Math.min(OUTLINE_WIDTH_MAX, Math.max(OUTLINE_WIDTH_MIN, Math.round(n)))

/** The layout as the studio ships it. */
export function defaultOutlineLayout(): OutlineLayout {
  return {
    order: OUTLINE_COLUMNS.map((column) => column.id),
    shown: OUTLINE_COLUMNS.filter((column) => column.shown).map((column) => column.id),
    widths: Object.fromEntries(OUTLINE_COLUMNS.map((column) => [column.id, column.width])) as OutlineLayout['widths'],
  }
}

/** A stored layout read back; anything unknown or broken falls back, never throws. */
export function parseOutlineLayout(raw: string | null): OutlineLayout {
  const layout = defaultOutlineLayout()
  if (!raw) return layout
  try {
    const stored = JSON.parse(raw) as Partial<Record<keyof OutlineLayout, unknown>>
    if (Array.isArray(stored.order)) {
      const known = [...new Set(stored.order.filter(isColumn))].filter((id) => id !== 'title')
      layout.order = ['title', ...known, ...layout.order.filter((id) => id !== 'title' && !known.includes(id))]
    }
    if (Array.isArray(stored.shown)) {
      layout.shown = ['title', ...new Set(stored.shown.filter((id): id is OutlineColumnId => isColumn(id) && id !== 'title'))]
    }
    if (stored.widths && typeof stored.widths === 'object') {
      for (const [id, width] of Object.entries(stored.widths)) {
        if (isColumn(id) && typeof width === 'number' && Number.isFinite(width)) layout.widths[id] = clampWidth(width)
      }
    }
  } catch {
    return defaultOutlineLayout()
  }
  return layout
}

/** A column ticked on or off; Title never leaves. */
export function withColumnShown(layout: OutlineLayout, id: OutlineColumnId, on: boolean): OutlineLayout {
  if (id === 'title') return layout
  const shown = layout.shown.filter((other) => other !== id)
  return { ...layout, shown: on ? [...shown, id] : shown }
}
