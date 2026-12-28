/**
 * WHERE SHE IS ON STAGE, kept on this device, so that a phone that closed the page, or a thumb that closed the
 * screen, comes back to the same place with the clock still right (ADR 0262 SU-2). One set at a time: nobody
 * is on two stages.
 */
import type { KeyValueStore } from '@/shared/persistence/studioStorage'

const KEY = 'katib.onStage.v1'
/** Past this it is another night. */
const NIGHT = 3 * 60 * 60 * 1000

export interface StagePlace {
  set: string
  /** When the first joke was begun. */
  began: number
  /** The joke that comes next, by its id. */
  next: string
  /** The screen was up, and not closed by her. */
  up: boolean
  /** Come back to, with no joke begun since: beginning again is offered. */
  back?: boolean
}

export function placeOf(store: KeyValueStore, set: string, now = Date.now()): StagePlace | null {
  try {
    const held = JSON.parse(store.get(KEY) ?? 'null') as Partial<StagePlace> | null
    return held?.set === set && typeof held.began === 'number' && typeof held.next === 'string' && now - held.began < NIGHT ? { set, began: held.began, next: held.next, up: held.up === true, back: held.back === true } : null
  } catch {
    return null
  }
}

export function keepPlace(store: KeyValueStore, place: StagePlace | null) {
  try {
    store.set(KEY, JSON.stringify(place))
  } catch {
    // A full device: the screen itself still has the place.
  }
}
