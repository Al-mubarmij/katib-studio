import type { MaterialItem } from '@katib/core'

/**
 * The name a Material shows under. Never an id: ADR 0013's "internal names never render".
 * It takes the TITLE and not the whole record, because the keyword board names sources it
 * has only read out of the store.
 *
 * Its own module, not the reader's: the reader loads when a material is first opened
 * (ADR 0129's budget), and the keyword board, which names materials without showing
 * one, must not pull the reader into the editor's chunk to do it.
 */
export const materialName = (material: Pick<MaterialItem, 'title'>): string =>
  material.title.trim() || 'Untitled material'
