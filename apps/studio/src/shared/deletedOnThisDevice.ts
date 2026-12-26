/**
 * The materials deleted for good on this device (C9-4; ADR 0259 point 2): their ids and their
 * files' keys, neither of which says anything of what they held. `features/session/deletedMaterials.ts`
 * writes the list; a `.ktb` added here is read without them (`ktbArchive.ts`).
 */
import type { GoneMaterials } from '@katib/core/deleteForGood'

/** The list's name in the writer's view state. */
export const DELETED_ON_THIS_DEVICE = 'katib.deletedMaterials'

const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [])

export function deletedOnThisDevice(viewState: { get: (key: string) => string | null }): GoneMaterials {
  try {
    const { ids, files } = JSON.parse(viewState.get(DELETED_ON_THIS_DEVICE) ?? '{}') as { ids?: unknown; files?: unknown }
    return { ids: new Set(strings(ids)), files: new Set(strings(files)) }
  } catch {
    return { ids: new Set(), files: new Set() }
  }
}
