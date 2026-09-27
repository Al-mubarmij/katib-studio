/**
 * Moving and sizing the Outline's columns (ADR 0250): what only the open Outline does, so it
 * is fetched with the read lenses (ADR 0188) rather than loaded at the start with the column
 * list in `outlineColumns.ts`.
 */
import { clampWidth, OUTLINE_COLUMNS, type OutlineColumnId, type OutlineLayout } from './outlineColumns'

/** A column moved to stand before `before` (or last, when `before` is null); Title stays first. */
export function withColumnMoved(layout: OutlineLayout, id: OutlineColumnId, before: OutlineColumnId | null): OutlineLayout {
  if (id === 'title' || before === 'title' || id === before) return layout
  const order = layout.order.filter((other) => other !== id)
  const at = before === null ? order.length : order.indexOf(before)
  order.splice(at < 0 ? order.length : at, 0, id)
  return { ...layout, order }
}

/** A column given a new width by its divider. */
export function withColumnWidth(layout: OutlineLayout, id: OutlineColumnId, width: number): OutlineLayout {
  return { ...layout, widths: { ...layout.widths, [id]: clampWidth(width) } }
}

/** The label a column is known by. */
export const outlineColumnLabel = (id: OutlineColumnId): string =>
  OUTLINE_COLUMNS.find((column) => column.id === id)?.label ?? id
