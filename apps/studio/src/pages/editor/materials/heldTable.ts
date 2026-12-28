/**
 * A SPREADSHEET KEPT BEFORE ITS ROWS WERE READ (ADR 0259 point 4), or one that could not be read: its file is
 * read the first time its page opens, or Find in project looks through the materials. Somebody who may change
 * the project keeps the rows with the material, once, as adding the file does now; anybody else reads them
 * from the file. Words that were there stay, and the rows stand after them.
 *
 * Fetched with the first of them (ADR 0129).
 */
import type { MaterialItem } from '@katib/core'
import type { MaterialSeam } from '@/features/session/StudioProvider'
import { tableOf } from '@/features/session/materialFileActs'
import { withTable, type TableRead } from '@/shared/tableFile'

export type HeldTable = TableRead | { problem: 'missing' }

const reads = new Map<string, Promise<HeldTable>>()

/** The material with its rows. */
export function withRows(material: MaterialItem, text: string): MaterialItem {
  const { body, table } = withTable(material.body, text)
  return { ...material, body, file: { ...material.file!, table } }
}

/** What material `id`'s file holds. One that was not to be had here is asked for again the next time. */
export async function readHeld(seam: MaterialSeam, { id, file }: MaterialItem, mayKeep: boolean): Promise<HeldTable> {
  const { key } = file!
  const read = reads.get(key) ?? tableOf(seam, id)
  reads.set(key, read)
  const said = await read
  if ('text' in said) {
    if (mayKeep) seam.keepOfFile(id, key, (one) => (one.file!.table === undefined ? withRows(one, said.text) : one))
  } else if (said.problem === 'missing') reads.delete(key)
  return said
}

/** Every one of these, one after another. */
export async function readAllHeld(seam: MaterialSeam, materials: readonly MaterialItem[]): Promise<void> {
  for (const material of materials) await readHeld(seam, material, true)
}
