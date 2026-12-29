/**
 * WHERE SHE IS IN A GIG, kept on this device (ADR 0262 SU-3): a phone that locked and lost the page comes back
 * to the gig, at the joke she had got to.
 */
import type { StudioDocument } from '@katib/core'
import type { KeyValueStore } from '@/shared/persistence/studioStorage'

const KEY = 'katib.gig.v1'
/** Past this it is another day. */
const NIGHT = 3 * 60 * 60 * 1000

export interface GigPlace {
  gig: string
  at: number
  /** The row touched last. */
  row: string | null
}

export function gigPlaceOf(store: KeyValueStore, gig: string, now = Date.now()): GigPlace | null {
  try {
    const held = JSON.parse(store.get(KEY) ?? 'null') as Partial<GigPlace> | null
    return held?.gig === gig && typeof held.at === 'number' && now - held.at < NIGHT ? { gig, at: held.at, row: typeof held.row === 'string' ? held.row : null } : null
  } catch {
    return null
  }
}

/** Null when she leaves the page herself. */
export function keepGigPlace(store: KeyValueStore, place: GigPlace | null) {
  try {
    store.set(KEY, JSON.stringify(place))
  } catch {
    // A full device: the page itself still has the place.
  }
}

/** Still the night it was told, in the dark: made in the last hours, and it is late. */
export function isTonight({ createdAt }: Pick<StudioDocument, 'createdAt'>, now = new Date()): boolean {
  const since = now.getTime() - Date.parse(createdAt)
  return since < NIGHT && (now.getHours() >= 18 || now.getHours() < 6)
}
