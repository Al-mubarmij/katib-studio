/**
 * What the project's object remembers while somebody comes back from offline (C9-1; ADR 0259
 * point 1): the page it kept for that return, until the steps it was kept for are applied, and
 * who has still to be told. Both are rows of `meta`, written in the transactions they belong to,
 * so a crash or a lost connection between the keeping and the applying finds them again. The acts
 * themselves are `ProjectRoomCore`'s (`projectRoom.ts`, `keepBefore` and `tellReturned`).
 */
import { isolateAuto } from '@katib/core/bidiIsolate'
import { MAX_VERSION_NAME_LENGTH, type ReturnedFrame } from '@katib/core/sharedProject'

/** A page kept for one return: the document's version it stands at, and the version of the
 *  history that holds it. */
export interface KeptForReturn {
  /** The version the returning person wrote on: with their client, what makes it that return. */
  readonly since: number
  readonly version: number
  readonly before: ReturnedFrame['before']
  /** The people whose words the return takes out. */
  readonly people: readonly string[]
}

/** Where the page kept for a client's return to a document is remembered. */
export const keptForReturnKey = (documentId: string, clientId: string) => `kept_for_return:${JSON.stringify([documentId, clientId])}`

/** Where what a person has still to be told is remembered. */
export const toTellKey = (userId: string) => `returned:${userId}`

/** At most this many wait for one person: the newest, each a version in the history either way. */
export const MOST_TO_TELL = 20

/** The name of the version kept before somebody's offline changes: theirs, as everyone in the
 *  project sees it, or no name where the account has none. */
export function beforeReturnName(name: string): string {
  const who = name.trim()
  const room = MAX_VERSION_NAME_LENGTH - "Before 's offline changes".length - 2
  return who === '' ? 'Before offline changes' : `Before ${isolateAuto(who.slice(0, room))}'s offline changes`
}
