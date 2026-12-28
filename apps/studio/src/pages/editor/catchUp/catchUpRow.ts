/** Catch up's row in the project tree, and its view. */
import { type TreeRow, type TypeViewId } from '../projectTreeModel'

export const CATCH_UP: TypeViewId = 'type.catch-up'
export const ROW: TreeRow = { id: 'node:catch-up', label: 'Catch up', depth: 0, action: { kind: 'open-view', view: CATCH_UP } }
