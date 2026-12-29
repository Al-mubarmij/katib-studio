/**
 * THIS DEVICE'S COPIES, READ LIVE (ACCT-3; `reference/sync-mechanisms-grounding-2026-09-28.md`,
 * Part 1 A and Part 2 A): what the library shows of each copy of a project on the account (its
 * type, what it holds, whether work waits in it, and the listing it keeps for a card with no
 * connection), read from the copies store and read again after each write to it (`watch`), as
 * Replicache's subscriptions and PowerSync's watch queries re-run against their local store. So
 * a copy written after the list was read, by whatever wrote it (the move at sign-in, a project
 * kept here for the first time, a project open in another tab), is on its card at once, and no
 * writer of a copy has to say why.
 *
 * One read at a time, each begun after the change that asked for it was written, so what is
 * shown is never older than the last write. A change to one copy reads that copy alone; a change
 * to many reads them all. Only copies with a snapshot are here: a copy with none has nothing to
 * show.
 */
import { useEffect, useState } from 'react'
import { projectTypeIdOf } from '@katib/core'
import type { ProjectContents } from '@katib/core/sharedProject'
import { projectTypeFor } from '@katib/packs'
import { copyIsPast, holdsUnsentWork } from '@/shared/persistence/sharedCopiesStore'
import type { SharedCopy, SharedCopyListing, StudioStorage } from '@/shared/persistence/studioStorage'

/** What the library shows of one copy. */
export interface CopyHere {
  /** The project as the person's list last named it, for its card with no connection. */
  listing: SharedCopyListing | null
  /** The type its own record names, for a project the server's list names no type for. */
  typeLabel: string | null
  /** What it holds, for its card's facts. */
  contents: ProjectContents | null
  /** It holds work the server does not have yet (S-12b's banner). */
  unsent: boolean
}

const NONE: ReadonlyMap<string, CopyHere> = new Map()

/** A shared project's type, from this device's copy of its own record, read as the writer's own
 *  cards read theirs: the card's type for a project shared before the server's list named it,
 *  or `null` for such a project never open here, whose card then shows none. */
function typeLabelOfCopy(copy: SharedCopy): string | null {
  const record = copy.snapshot ? Object.values(copy.snapshot.records.collections.project ?? {})[0] : undefined
  if (!record) return null
  const metadata = typeof record.metadata === 'object' && record.metadata !== null ? (record.metadata as Record<string, unknown>) : undefined
  return projectTypeFor(projectTypeIdOf({ metadata })).label
}

function shown(copy: SharedCopy | undefined): CopyHere | null {
  if (!copy?.snapshot || copyIsPast(copy)) return null
  return { listing: copy.listing, typeLabel: typeLabelOfCopy(copy), contents: copy.contents ?? null, unsent: holdsUnsentWork(copy) }
}

const same = (a: CopyHere, b: CopyHere) => JSON.stringify(a) === JSON.stringify(b)

/** This person's copies as the library shows them, by the project's id on the account. */
export function useCopiesHere({ sharedCopies: copies, live }: Pick<StudioStorage, 'sharedCopies' | 'live'>, userId: string | null): ReadonlyMap<string, CopyHere> {
  const [here, setHere] = useState<ReadonlyMap<string, CopyHere>>(NONE)
  useEffect(() => {
    if (userId === null) {
      setHere(NONE)
      return
    }
    let gone = false
    let whole = true
    const changed = new Set<string>()
    let reading = false
    const read = async () => {
      if (reading) return
      reading = true
      try {
        while (!gone && (whole || changed.size > 0)) {
          if (whole) {
            whole = false
            changed.clear()
            const all = await copies.list(userId).catch((): SharedCopy[] => [])
            if (gone) return
            const next = new Map<string, CopyHere>()
            for (const copy of [...all].sort((a, b) => a.sharedId.localeCompare(b.sharedId))) {
              const one = shown(copy)
              if (one) next.set(copy.sharedId, one)
              // Its last day passed while the studio was closed: it leaves this device.
              else if (copyIsPast(copy)) void live.forget(copy.sharedId, userId, true).catch(() => {})
            }
            setHere((known) => (known.size === next.size && [...next].every(([id, one]) => known.has(id) && same(known.get(id)!, one)) ? known : next))
            continue
          }
          const ids = [...changed]
          changed.clear()
          const found = await Promise.all(ids.map((id) => copies.get(userId, id).catch(() => undefined)))
          if (gone) return
          setHere((known) => {
            let next: Map<string, CopyHere> | null = null
            ids.forEach((id, index) => {
              const one = shown(found[index])
              const had = known.get(id)
              if (one === null ? had === undefined : had !== undefined && same(had, one)) return
              next ??= new Map(known)
              if (one === null) next.delete(id)
              else next.set(id, one)
            })
            return next ?? known
          })
        }
      } finally {
        reading = false
      }
    }
    const stop = copies.watch((change) => {
      if (change.userId !== userId) return
      if (change.sharedId === null) whole = true
      else changed.add(change.sharedId)
      void read()
    })
    void read()
    return () => {
      gone = true
      stop()
    }
  }, [copies, live, userId])
  return here
}
